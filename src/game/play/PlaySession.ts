import { DEFAULT_CHARACTER, type Character } from '@/shared/data/character';
import { usePreferences } from '@/shared/storage/preferences';
import * as THREE from 'three';
import type { ObjectPlay, World, WorldObject } from '@/shared/types/world';
import { ambienceOf, pickupSound, playSound, setAmbience, soundOf, stopAmbience, type AmbienceId } from '../audio/sounds';
import { roomRay } from '../engine/layers';
import type { RoomEngine } from '../engine/RoomEngine';
import { HALF } from '../engine/roomShell';
import { Logic, type LogicEvent } from '../interactions/logic';
import { playOf, startsOn } from '../interactions/behavior';
import { assetGeometry, assetVoxels, getAsset, splitAsset, type AssetVoxels } from '../objects/registry';
import type { AssetDef } from '../objects/types';
import { BODY, Solids, STEP } from './collision';
import { applyPart, applyPose, flickerAt, type Pose } from './motion';
import { Walker } from './Walker';

/** What the screen around the room needs to know. */
export interface PlayView {
  message?: { id: number; text: string };
  collected: number;
  total: number;
  /** Something the player could use right now. */
  prompt?: string;
  finished?: { text: string; seconds: number };
  walking: boolean;
  /** Everything that can be used now, for people who don't point at the room. */
  usable: { id: string; name: string }[];
  /** True from the first step, click or key. */
  started: boolean;
}

interface Actor extends Pose {
  id: string;
  def: AssetDef;
  play: ObjectPlay;
  /** 0 is off or closed, 1 is on or open. */
  at: number;
  part?: { mesh: THREE.Mesh; rest: THREE.BufferGeometry; whole: THREE.BufferGeometry; offset: [number, number, number] };
  /** 0 is gone, 1 is fully there. */
  shown: number;
  wasOn: boolean;
  moves: boolean;
  solid: boolean;
  touching: boolean;
  close: boolean;
}

const APPEAR = 0.24, REACH = 18, NEAR = 14, CLICK_SLOP = 6;
const KEYS: Record<string, [number, number]> = { arrowup: [0, 1], w: [0, 1], arrowdown: [0, -1], s: [0, -1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };

/**
 * One playthrough of a world. Reads the same document the editor writes and
 * never changes it: everything that happens lives here and in Logic, and ends
 * with dispose().
 */
export class PlaySession {
  private logic: Logic;
  private actors = new Map<string, Actor>();
  private solids: Solids;
  private walker?: Walker;
  private marker: THREE.Mesh;
  private overlay = new THREE.Scene();
  private view: PlayView;
  private live: World;
  private stale = false;
  private time = 0;
  private elapsed = 0;
  private last = 0;
  private messages = 0;
  private sinceCheck = 1;
  private names = new Map<string, string>();
  private held = new Set<string>();
  private running = false;
  private following = false;
  private paused = false;
  private focus?: string;
  private down?: { x: number; y: number };
  private ray = roomRay();
  private cleanup: (() => void)[] = [];

  constructor(private engine: RoomEngine, private world: World, private options: { reducedMotion: boolean; onChange: (view: PlayView) => void }) {
    this.live = world;
    this.solids = new Solids(world.environment.showWalls);
    const voxels = new Map<string, AssetVoxels>();
    this.voxels = (def) => { let v = voxels.get(def.id); if (!v) voxels.set(def.id, (v = assetVoxels(def))); return v; };

    for (const o of world.objects) {
      const def = getAsset(o.assetId), mesh = engine.meshOf(o.id);
      if (def && mesh) this.actors.set(o.id, this.actor(o, def, mesh));
    }
    this.logic = new Logic(world.objects.map((o) => ({ id: o.id, play: playOf(o), on: startsOn(o), visible: o.visible !== false })), this.onEvent);
    this.view = { collected: 0, total: this.logic.collectable.size, walking: world.play?.walk !== false, usable: [], started: false };
    this.nameThings();

    for (const a of this.actors.values()) { const s = this.logic.states.get(a.id)!; a.wasOn = s.on; a.at = s.on ? 1 : 0; a.shown = s.visible ? 1 : 0; this.pose(a); this.solidify(a); }
    engine.keepApart(this.restless());
    if (this.view.walking) this.addWalker();

    this.marker = new THREE.Mesh(markerShape(), new THREE.MeshBasicMaterial({ color: 0xfefae0 }));
    this.marker.visible = false;
    this.overlay.add(this.marker);
    engine.setOverlay({ scene: this.overlay, update: () => {} });

    this.listen();
    this.stale = true; // Objects that start switched on or off may differ from how they are drawn when editing.
    this.logic.start();
    engine.onFrame = this.frame;
    options.onChange(this.view);
    engine.invalidate();
  }

  private voxels: (def: AssetDef) => AssetVoxels;

  // ---- setup -------------------------------------------------------------

  private actor(o: WorldObject, def: AssetDef, mesh: THREE.Mesh): Actor {
    const play = playOf(o), motion = play.motion;
    const loop = play.loop && play.loop.kind !== 'none' && !this.options.reducedMotion ? play.loop : undefined;
    const a: Actor = {
      id: o.id, def, play, object: o, mesh, motion, loop, box: assetGeometry(def, o.colors).boundingBox!, at: 0, shown: 1, wasOn: false,
      moves: !!motion && motion.kind !== 'none', solid: play.solid !== false && !def.helper, touching: false, close: false,
    };
    if (motion?.kind === 'part' && def.moving) {
      const split = splitAsset(def, o.colors)!, part = new THREE.Mesh(split.part, mesh.material);
      part.name = o.id;
      part.castShadow = part.receiveShadow = true;
      a.part = { mesh: part, rest: split.rest, whole: mesh.geometry, offset: split.at };
      mesh.geometry = split.rest;
      mesh.add(part);
    }
    return a;
  }

  private addWalker() {
    const start = this.world.objects.find((o) => o.assetId === 'player-start' && o.visible !== false);
    const at = start ? new THREE.Vector3(...start.position) : new THREE.Vector3(26, 0, 26);
    this.walker = new Walker(this.solids, at, start ? THREE.MathUtils.degToRad(start.rotation[1]) : -Math.PI * 0.75, this.wears(usePreferences.getState().character), this.engine.mesh(new THREE.BufferGeometry()).material);
    this.walker.onStep = () => playSound(this.footing(), this.panOf(this.walker!.position));
    this.engine.scene.add(this.walker.body);
    // Standing on something at the start is not the same as stepping on it.
    for (const a of this.actors.values()) { a.touching = this.touches(a); a.close = this.distance(a) <= NEAR; }
  }

  /** People's own character comes first. Anyone who hasn't made one wears the Start Point's colors. */
  private wears(own: Character | null): Character {
    return own ?? { ...DEFAULT_CHARACTER, ...this.world.objects.find((o) => o.assetId === 'player-start' && o.visible !== false)?.colors };
  }
  dress(own: Character | null) {
    this.walker?.dress(this.wears(own));
    this.engine.invalidate();
  }
  /** The clock and timed rules wait while a dialog is open. */
  setPaused(paused: boolean) { this.paused = paused; this.held.clear(); this.walker?.stop(); }

  /** "Big Button", "Big Button 2". */
  private nameThings() {
    const seen = new Map<string, number>();
    for (const a of this.actors.values()) { const name = a.object.name || a.def.name, n = (seen.get(name) ?? 0) + 1; seen.set(name, n); this.names.set(a.id, n > 1 ? `${name} ${n}` : name); }
  }

  /** Things that will move or come and go can't be drawn in a batch with their twins. */
  private restless() {
    const ids = new Set<string>();
    for (const a of this.actors.values()) {
      if (a.moves || a.loop) ids.add(a.id);
      for (const r of a.play.rules ?? []) if (r.do === 'show' || r.do === 'hide' || r.do === 'collect') ids.add(r.target ?? a.id);
    }
    return ids;
  }

  private pose(a: Actor) {
    applyPose(a, a.at, a.loop ? this.time : 0);
    if (a.shown < 1) {
      // Grows a touch past its size as it arrives; a pickup floats up as it leaves.
      const k = a.shown * (1 + 0.5 * (1 - a.shown));
      a.mesh.scale.multiplyScalar(Math.max(0.001, k));
      if (this.logic.states.get(a.id)!.collected) a.mesh.position.y += (1 - a.shown) * 14;
    }
    if (a.part) { applyPart(a.part.mesh, a.def.moving!, a.part.offset, a.at); a.part.mesh.material = a.mesh.material; a.part.mesh.castShadow = a.mesh.castShadow; }
    if (a.loop?.kind === 'flicker') this.engine.setFlicker(a.id, flickerAt(a.loop, this.time));
  }

  /** Refreshes what an object blocks. Loops and fades are ignored: they are decoration. */
  private solidify(a: Actor) {
    const state = this.logic.states.get(a.id)!;
    if (!a.solid || !state.visible) { this.solids.remove(a.id); this.solids.remove(`${a.id}/part`); return; }
    if (a.loop || a.shown < 1) applyPose(a, a.at, 0);
    a.mesh.updateMatrixWorld(true);
    const { rest, part } = this.voxels(a.def);
    this.solids.set(a.id, rest, a.mesh.matrixWorld, a.def.category === 'Nature' && (a.box.max.y - a.box.min.y) * a.mesh.scale.y > STEP);
    if (part) {
      // A part that doesn't move in this world is still solid, in its closed place.
      this.solids.set(`${a.id}/part`, part.points, a.part?.mesh.matrixWorld ?? a.mesh.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(...part.at)));
    }
    if (a.loop || a.shown < 1) this.pose(a);
  }
  // ---- what happens ------------------------------------------------------

  private onEvent = (e: LogicEvent) => {
    switch (e.type) {
      case 'changed': {
        this.stale = true;
        const a = this.actors.get(e.id);
        if (a) this.sound(a);
        // Without a motion there is nothing to wait for.
        if (a && !a.moves) { a.at = this.logic.states.get(e.id)!.on ? 1 : 0; this.solidify(a); }
        else if (a) this.solidify(a);
        break;
      }
      case 'collected': playSound(pickupSound(this.actors.get(e.id)?.def.id ?? ''), this.panOf(e.id)); this.update({ collected: this.logic.collected }); break;
      case 'say': playSound('message'); this.say(e.text); break;
      case 'teleport': if (this.walker) playSound('teleport'); this.teleport(e.id); break;
      case 'finish':
        playSound('finish');
        this.walker?.stop();
        this.held.clear();
        this.update({ finished: { text: e.text || 'You did it!', seconds: Math.round(this.elapsed) }, prompt: undefined, message: undefined });
        break;
    }
  };

  private sound(a: Actor) {
    const s = this.logic.states.get(a.id)!;
    if (s.on !== a.wasOn) {
      a.wasOn = s.on;
      const id = s.visible ? soundOf(a.def.id, s.on, { moves: a.moves, lights: !!(a.def.light || a.object.light) }) : undefined;
      if (id) playSound(id, this.panOf(a.id));
    } else if (!s.collected) playSound(s.visible ? 'appear' : 'vanish', this.panOf(a.id));
  }
  /** Where something is on screen, from left to right. */
  private panOf(at: string | THREE.Vector3) {
    const p = typeof at === 'string' ? this.engine.meshOf(at)?.position : at;
    return p ? p.clone().project(this.engine.camera).x * 0.6 : 0;
  }
  private footing() {
    const y = this.walker!.position.y, pattern = this.world.environment.floor.pattern;
    if (y > 3) return 'stepWood' as const;
    if (y > 0.5) return 'stepSoft' as const;
    return pattern === 'grass' ? 'stepGrass' as const : pattern === 'planks' ? 'stepWood' as const : pattern === 'plain' ? 'stepSoft' as const : 'stepTile' as const;
  }
  /** Fires and water are louder the closer the character is. */
  private listenAround() {
    const level: Record<AmbienceId, number> = { fire: 0, water: 0 };
    for (const a of this.actors.values()) {
      const kind = ambienceOf(a.def.id), s = this.logic.states.get(a.id)!;
      if (!kind || !s.visible || (kind === 'fire' && !s.on)) continue;
      level[kind] = Math.max(level[kind], this.walker ? Math.max(0.12, 1 - this.distance(a) / 80) : 0.5);
    }
    setAmbience('fire', level.fire); setAmbience('water', level.water);
  }
  private listUsable() {
    const ids = this.view.finished ? [] : [...this.actors.keys()].filter((id) => this.logic.usable(id)), was = this.view.usable;
    if (ids.length !== was.length || ids.some((id, i) => was[i].id !== id)) this.update({ usable: ids.map((id) => ({ id, name: this.names.get(id)! })) });
  }

  private say(text: string) { this.update({ message: { id: ++this.messages, text } }); }
  dismiss() { this.update({ message: undefined }); }
  private update(patch: Partial<PlayView>) {
    if (Object.entries(patch).every(([k, v]) => this.view[k as keyof PlayView] === v)) return;
    this.view = { ...this.view, ...patch };
    this.options.onChange(this.view);
    this.engine.invalidate();
  }

  private teleport(id: string) {
    const a = this.actors.get(id);
    if (!a || !this.walker) return;
    a.mesh.updateMatrixWorld();
    const at = a.mesh.localToWorld(new THREE.Vector3(0, 0, a.def.mount === 'wall' ? a.box.max.z + 8 : 0));
    if (a.def.mount === 'wall') at.y = 0;
    // Something solid is stood on top of.
    else if (a.solid) at.y = a.box.clone().applyMatrix4(a.mesh.matrixWorld).max.y;
    this.walker.place(at, a.mesh.rotation.y);
    // Arriving on a teleporter doesn't use it, or two linked ones would bounce forever.
    for (const x of this.actors.values()) if (x === a || x.play.rules?.some((r) => r.do === 'teleport')) { x.touching = this.touches(x); x.close = this.distance(x) <= NEAR; }
  }

  /** Discrete changes go through the engine's normal document diff; motion is applied on top. */
  private syncDocument() {
    this.stale = false;
    const objects = this.world.objects.map((o, i) => {
      const s = this.logic.states.get(o.id)!, own = getAsset(o.assetId)?.light, old = this.live.objects[i];
      // Something on its way out is still drawn.
      const visible = s.visible || (this.actors.get(o.id)?.shown ?? 0) > 0, lit = s.on, hasLight = !!(o.light || own);
      if ((old.visible !== false) === visible && (!hasLight || (old.light ? old.light.on : !!own) === lit)) return old;
      return { ...o, visible: visible ? undefined : false, ...(hasLight && { light: { color: own?.color ?? '#ffd9a0', brightness: 1, ...o.light, on: lit } }) };
    });
    this.live = { ...this.live, objects };
    this.engine.setWorld(this.live);
    for (const a of this.actors.values()) this.pose(a);
  }

  // ---- every frame -------------------------------------------------------

  private frame = (dt: number): boolean => {
    let changed = false;
    // Slow frames are shortened for movement but still count as real time; time in another tab does not.
    const now = performance.now(), real = this.last ? Math.min(2, (now - this.last) / 1000) : 0;
    this.last = now;
    if (!this.view.finished && !this.paused) { this.elapsed += real; this.logic.tick(real); }
    this.time += dt;
    if (this.stale) { this.syncDocument(); changed = true; }
    for (const a of this.actors.values()) {
      const s = this.logic.states.get(a.id)!, goal = s.on ? 1 : 0, there = s.visible ? 1 : 0;
      if (a.shown !== there) {
        const by = this.options.reducedMotion ? 1 : dt / APPEAR;
        a.shown = there ? Math.min(1, a.shown + by) : Math.max(0, a.shown - by);
        this.pose(a);
        if (!a.shown) this.stale = true;
        changed = true;
      }
      if (a.at !== goal) {
        const step = this.options.reducedMotion ? 1 : dt / (a.motion?.seconds ?? 0.4);
        a.at = goal > a.at ? Math.min(goal, a.at + step) : Math.max(goal, a.at - step);
        this.pose(a);
        if (a.moves) this.solidify(a);
        changed = true;
      } else if (a.loop && s.visible && (!a.loop.whileOn || s.on)) { this.pose(a); changed = true; }
    }
    if (this.walker && !this.view.finished) {
      const from = this.walker.position.clone();
      if (this.walker.update(dt, this.wish(), this.running)) changed = true;
      if (!from.equals(this.walker.position)) this.start();
      this.sense();
      this.follow(dt);
    }
    if (this.point()) changed = true;
    this.sinceCheck += real;
    if (this.sinceCheck > 0.25) { this.sinceCheck = 0; this.listenAround(); this.listUsable(); }
    return changed;
  };

  /** Held keys, turned to match the camera, so up is always away from the viewer. */
  private wish() {
    let right = 0, ahead = 0;
    for (const k of this.held) { right += KEYS[k][0]; ahead += KEYS[k][1]; }
    if (!right && !ahead) return { x: 0, z: 0 };
    const view = new THREE.Vector3().subVectors(this.engine.controls.target, this.engine.camera.position).setY(0).normalize();
    const x = view.x * ahead - view.z * right, z = view.z * ahead + view.x * right, length = Math.hypot(x, z) || 1;
    return { x: x / length, z: z / length };
  }

  /** The character standing on, inside, or beside things. */
  private sense() {
    for (const a of this.actors.values()) {
      if (!this.logic.has(a.id, 'enter') && !this.logic.has(a.id, 'leave') && !this.logic.has(a.id, 'near')) continue;
      const touching = this.touches(a), close = this.distance(a) <= NEAR;
      if (touching !== a.touching) { a.touching = touching; this.logic.trigger(a.id, touching ? 'enter' : 'leave'); }
      if (close !== a.close) { a.close = close; if (close) this.logic.trigger(a.id, 'near'); }
    }
  }

  private local(a: Actor) { a.mesh.updateMatrixWorld(); return a.mesh.worldToLocal(this.walker!.position.clone()); }
  private touches(a: Actor) {
    if (!this.walker) return false;
    const p = this.local(a), { min, max } = a.box, s = a.mesh.scale, reach = 2;
    return p.x > min.x - reach / s.x && p.x < max.x + reach / s.x && p.z > min.z - reach / s.z && p.z < max.z + reach / s.z && p.y > min.y - BODY / s.y && p.y < max.y + 3 / s.y;
  }
  /** Along the floor, from the character to the nearest edge. */
  private distance(a: Actor, at = this.walker!.position) {
    a.mesh.updateMatrixWorld();
    const p = a.mesh.worldToLocal(at.clone()), q = a.box.clampPoint(p, new THREE.Vector3());
    a.mesh.localToWorld(q);
    return Math.hypot(q.x - at.x, q.z - at.z) + Math.max(0, q.y - at.y - BODY - 14) + Math.max(0, at.y - q.y - 8);
  }

  private follow(dt: number) {
    if (!this.following || this.engine.gliding) return;
    const by = this.walker!.position.clone().setY(this.walker!.position.y + 18).sub(this.engine.controls.target);
    if (by.lengthSq() < 0.01) return;
    this.engine.carryCamera(by.multiplyScalar(Math.min(1, 5 * dt)));
  }

  setFollowing(on: boolean) {
    this.following = on && !!this.walker;
    if (this.following) this.engine.focusOn(new THREE.Box3().setFromCenterAndSize(this.walker!.position.clone().setY(this.walker!.position.y + 18), new THREE.Vector3(56, 56, 56)));
    else this.engine.resetCamera();
  }

  /** Floats an arrow over whatever E would use. */
  private point(): boolean {
    let target: Actor | undefined;
    if (!this.view.finished) {
      if (this.walker) {
        let best = REACH;
        for (const a of this.actors.values()) { if (!this.logic.usable(a.id)) continue; const d = this.distance(a); if (d < best) { best = d; target = a; } }
      } else if (this.focus && this.logic.usable(this.focus)) target = this.actors.get(this.focus);
    }
    this.focus = target?.id;
    const shown = this.marker.visible;
    this.marker.visible = !!target;
    this.update({ prompt: target && this.names.get(target.id) });
    if (!target) return shown;
    const box = target.box.clone().applyMatrix4(target.mesh.matrixWorld), center = box.getCenter(new THREE.Vector3());
    const y = box.max.y + 7 + (this.options.reducedMotion ? 0 : Math.round(Math.sin(this.time * 5)));
    if (this.coversWalker(center.x, y, center.z)) { this.marker.visible = false; return shown; }
    const moved = !shown || this.marker.position.x !== center.x || this.marker.position.y !== y || this.marker.position.z !== center.z;
    this.marker.position.set(center.x, y, center.z);
    return moved;
  }

  /** The arrow is drawn over everything, so in front of the character it would look like part of them. */
  private coversWalker(x: number, y: number, z: number) {
    if (!this.walker) return false;
    const { x: wx, y: wy, z: wz } = this.walker.position, { elements: e } = this.engine.camera.matrixWorld;
    const dx = x - wx, dy = y - (wy + BODY / 2), dz = z - wz;
    return Math.abs(dx * e[0] + dy * e[1] + dz * e[2]) < 12 && Math.abs(dx * e[4] + dy * e[5] + dz * e[6]) < BODY / 2 + 6;
  }

  // ---- input -------------------------------------------------------------

  private listen() {
    const canvas = this.engine.canvas, host = canvas.parentElement!;
    const on = <K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void, capture = false) => {
      target.addEventListener(type, fn as EventListener, capture);
      this.cleanup.push(() => target.removeEventListener(type, fn as EventListener, capture));
    };
    on(host, 'pointerdown', (e) => {
      if (e.target !== canvas) return;
      (document.activeElement as HTMLElement | null)?.blur?.();
      this.down = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : undefined;
    }, true);
    on(window, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      const id = e.target === canvas ? this.pick(e.clientX, e.clientY)?.id : undefined;
      canvas.style.cursor = id && this.logic.usable(id) ? 'pointer' : '';
    });
    on(window, 'pointerup', (e) => {
      const d = this.down;
      this.down = undefined;
      if (d && e.isPrimary && Math.hypot(e.clientX - d.x, e.clientY - d.y) <= CLICK_SLOP) this.tap(e.clientX, e.clientY);
    });
    on(window, 'keydown', this.onKey);
    on(window, 'keyup', (e) => { this.held.delete(e.key.toLowerCase()); this.running = e.shiftKey; });
    on(window, 'blur', () => this.held.clear());
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || this.view.finished || this.paused) return;
    const key = e.key.toLowerCase(), control = e.target instanceof Element && e.target.closest('button, a');
    this.running = e.shiftKey;
    if (/^[a-z]$/.test(key) && !usePreferences.getState().letterKeys) return;
    if (key === 'e' || ((key === ' ' || key === 'enter') && !control)) {
      e.preventDefault();
      if (e.repeat) return;
      if (this.view.message && !this.focus) this.dismiss();
      else if (this.focus) this.use(this.focus);
    } else if (KEYS[key]) {
      e.preventDefault();
      if (this.walker) this.held.add(key);
      else if (!e.repeat) this.step(KEYS[key][0] + KEYS[key][1] > 0 ? 1 : -1);
    }
  };

  /** Without a character, arrow keys go through the things that can be used. */
  private step(by: number) {
    const ids = [...this.actors.keys()].filter((id) => this.logic.usable(id));
    if (ids.length) this.focus = ids[(ids.indexOf(this.focus ?? '') + by + ids.length + (this.focus ? 0 : by < 0 ? 1 : 0)) % ids.length];
    this.engine.invalidate();
  }

  private pick(x: number, y: number) {
    const r = this.engine.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), this.engine.camera);
    const hit = this.ray.intersectObjects([...this.engine.visibleShell().map((s) => s.mesh), ...this.engine.visibleObjects()], true)[0];
    return hit && { id: hit.object.name || undefined, point: hit.point };
  }

  private tap(x: number, y: number) {
    if (this.view.finished) return;
    if (this.view.message) this.dismiss();
    const hit = this.pick(x, y);
    if (!hit) return;
    this.start();
    if (hit.id && this.logic.usable(hit.id)) this.act(hit.id);
    else if (this.walker) {
      const { x: px, z: pz } = hit.point, limit = HALF;
      const to = { x: THREE.MathUtils.clamp(px, -limit, limit), z: THREE.MathUtils.clamp(pz, -limit, limit) };
      this.walker.follow(this.routeTo((a, _, b) => Math.hypot(a - to.x, b - to.z)));
    }
  }

  /** Uses something, walking over first where the world asks for that. */
  act(id: string) {
    if (this.view.finished || !this.logic.usable(id)) return;
    if (this.view.message) this.dismiss();
    if (!this.walker || this.world.play?.reach !== 'near') this.use(id); else this.approach(id);
  }

  /** Goes around teleporters, unless that is the only way or the point of the trip. */
  private routeTo(score: (x: number, y: number, z: number) => number) {
    const from = this.walker!.position;
    const spots = [...this.actors.values()].filter((a) => !a.touching && this.logic.states.get(a.id)!.visible && a.play.rules?.some((r) => r.when === 'enter' && r.do === 'teleport'))
      .map((a) => new THREE.Box3().copy(a.box).applyMatrix4(a.mesh.matrixWorld).expandByScalar(3));
    const straight = this.solids.route(from, score);
    if (!spots.length) return straight.path;
    const around = this.solids.route(from, score, (x, z) => spots.some((b) => x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z));
    return around.score <= straight.score + 3 ? around.path : straight.path;
  }

  /** Walks over first, for worlds where things must be in reach. */
  private approach(id: string) {
    const a = this.actors.get(id)!, walker = this.walker!;
    const far = (x: number, y: number, z: number) => Math.max(0, this.distance(a, new THREE.Vector3(x, y, z)) - REACH + 6);
    const arrive = () => { if (this.distance(a) <= REACH) this.use(id); else this.say('You can’t reach that from here.'); };
    walker.follow(this.routeTo(far), arrive);
  }

  private use(id: string) {
    this.start();
    const a = this.actors.get(id);
    if (this.walker && a && !this.walker.walking) {
      const box = a.box.clone().applyMatrix4(a.mesh.matrixWorld).getCenter(new THREE.Vector3());
      if (this.distance(a) <= REACH) this.walker.body.rotation.y = Math.atan2(box.x - this.walker.position.x, box.z - this.walker.position.z);
    }
    this.logic.trigger(id, 'click');
  }

  private start() { if (!this.view.started) this.update({ started: true }); }

  /** Puts the engine back exactly as the document describes it. */
  dispose() {
    this.cleanup.forEach((f) => f());
    stopAmbience();
    this.engine.onFrame = undefined;
    this.engine.setOverlay(undefined);
    this.engine.canvas.style.cursor = '';
    for (const a of this.actors.values()) {
      if (a.part) { a.mesh.remove(a.part.mesh); a.mesh.geometry = a.part.whole; a.part.rest.dispose(); a.part.mesh.geometry.dispose(); }
      a.at = 0;
      applyPose({ ...a, loop: undefined, motion: undefined }, 0, 0);
      this.engine.setFlicker(a.id, 1);
    }
    if (this.walker) { this.engine.scene.remove(this.walker.body); this.walker.dispose(); }
    this.marker.geometry.dispose();
    (this.marker.material as THREE.Material).dispose();
    this.engine.keepApart([]);
    this.engine.setWorld(this.world);
  }
}

/** A blocky arrow pointing down. */
function markerShape() {
  const shape = new THREE.Shape();
  const steps: [number, number][] = [[-1, -4], [1, -4], [1, -2], [3, -2], [3, 0], [5, 0], [5, 2], [-5, 2], [-5, 0], [-3, 0], [-3, -2], [-1, -2]];
  steps.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: 2, bevelEnabled: false });
  g.translate(0, 0, -1); g.scale(0.8, 0.8, 0.8); g.rotateY(Math.PI / 4);
  return g;
}
