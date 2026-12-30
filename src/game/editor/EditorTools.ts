import * as THREE from 'three';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import type { Vec3, WorldObject } from '@/shared/types/world';
import { playSound } from '../audio/sounds';
import { roomRay } from '../engine/layers';
import type { RoomEngine } from '../engine/RoomEngine';
import { HALF } from '../engine/roomShell';
import { acquireGeometry, getAsset, releaseGeometry } from '../objects/registry';
import { useEditor } from './editorStore';
import { boundsOf, poseMatrix, solvePlacement, tidy, TURN_ORDER, type Pose } from './placement';

const CLICK_SLOP = 5;
const EDGE = 0x441910, SELECTED = 0xa6c9dd, HOVERED = 0xfff8d5, LINKED = 0xe098ac;

interface Down { x: number; y: number; id?: string; moved: boolean; draggable: boolean; shift: boolean }
interface Drag { start: WorldObject[]; lead: WorldObject; offset: THREE.Vector2; box: THREE.Box3; group: string; plane?: THREE.Plane; grab?: THREE.Vector3 }

/**
 * Pointer editing on top of a RoomEngine: placement preview, picking,
 * dragging and transform handles. Every change goes through the editor store,
 * so undo and the inspector all follow without extra wiring.
 *
 * Dragging something already selected moves it; any other drag turns the camera.
 */
/** How much of an object always stays above the floor. */
const SHOWING = 2;

export class EditorTools {
  readonly scene = new THREE.Scene();
  private gizmo: TransformControls;
  /** Handles act on this stand-in; its change is then applied to every selected object. */
  private pivot = new THREE.Object3D();
  private ray = roomRay();
  private pointer = new THREE.Vector2();
  private pointerSeen = false;
  private boxGeometry: LineSegmentsGeometry;
  /** A wider dark line runs under the pale ones, so they show on any wall. */
  private lines = { edge: this.lineMaterial(EDGE, 6), selected: this.lineMaterial(SELECTED, 2.5), hovered: this.lineMaterial(HOVERED, 1.5), links: this.lineMaterial(LINKED, 3) };
  private links?: LineSegments2;
  private linkKey = '';
  private outlines: LineSegments2[] = [];
  private hovered?: string;
  private down?: Down;
  private drag?: Drag;
  private handle?: { start: WorldObject[]; inverse: THREE.Matrix4; group: string };
  private ghost?: { pose: Pose; mesh: THREE.Mesh; key: string; valid: boolean };
  private gestures = 0;
  private cleanup: (() => void)[] = [];

  constructor(private engine: RoomEngine) {
    const cube = new THREE.BoxGeometry(1, 1, 1), edges = new THREE.EdgesGeometry(cube);
    this.boxGeometry = new LineSegmentsGeometry().fromEdgesGeometry(edges);
    cube.dispose(); edges.dispose();

    this.gizmo = new TransformControls(engine.camera, engine.canvas);
    this.gizmo.setColors(0xff5a4a, 0x1fe07a, 0x4d8dff, 0xfff8d5);
    this.gizmo.setSize(0.85);
    this.pivot.rotation.order = TURN_ORDER;
    this.scene.add(this.pivot, this.gizmo.getHelper());
    this.gizmo.addEventListener('change', engine.invalidate);
    this.gizmo.addEventListener('mouseDown', this.onHandleStart);
    this.gizmo.addEventListener('objectChange', this.onHandleMove);
    this.gizmo.addEventListener('mouseUp', this.onHandleEnd);

    const canvas = engine.canvas, host = canvas.parentElement!;
    const on = <K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void, capture = false) => {
      target.addEventListener(type, fn as EventListener, capture);
      this.cleanup.push(() => target.removeEventListener(type, fn as EventListener, capture));
    };
    // Capture on the parent runs before OrbitControls sees the event on the canvas.
    on(host, 'pointerdown', this.onDown, true);
    on(window, 'pointermove', this.onMove);
    on(window, 'pointerup', this.onUp);
    on(window, 'pointercancel', this.onCancel);

    this.cleanup.push(useEditor.subscribe((s, before) => {
      if (s.placing !== before.placing) this.syncGhost();
      if (s.selection !== before.selection || s.tool !== before.tool || s.placing !== before.placing || s.snap !== before.snap || s.linking !== before.linking) engine.invalidate();
    }));
    engine.setOverlay(this);
    this.syncGhost();
  }

  /** True while a drag is under way; the My Worlds picture waits for it to finish. */
  get busy() { return !!this.drag || !!this.handle; }

  private lineMaterial(color: number, linewidth: number) { return new LineMaterial({ color, linewidth, depthTest: false, transparent: true }); }
  private get step() { const s = useEditor.getState(); return s.snap ? s.world!.environment.grid.size : 1; }
  private get selected() { const { world, selection } = useEditor.getState(); return world?.objects.filter((o) => selection.includes(o.id)) ?? []; }

  // ---- drawing -----------------------------------------------------------

  /** Called by the engine just before it draws this overlay. */
  update() {
    const { selection, tool, placing } = useEditor.getState();
    const boxes: [THREE.Mesh, LineMaterial][] = [];
    for (const id of selection) { const mesh = this.engine.meshOf(id); if (mesh) boxes.push([mesh, this.lines.selected]); }
    const hover = this.hovered && !selection.includes(this.hovered) && !placing ? this.engine.meshOf(this.hovered) : undefined;
    if (hover) boxes.push([hover, this.lines.hovered]);
    if (this.ghost?.mesh.visible) boxes.push([this.ghost.mesh, this.lines.selected]);

    boxes.unshift(...boxes.map(([mesh]): [THREE.Mesh, LineMaterial] => [mesh, this.lines.edge]));
    while (this.outlines.length < boxes.length) { const l = new LineSegments2(this.boxGeometry, this.lines.selected); l.matrixAutoUpdate = false; l.frustumCulled = false; this.outlines.push(l); this.scene.add(l); }
    const size = new THREE.Vector3(), center = new THREE.Vector3();
    this.outlines.forEach((line, i) => {
      line.visible = i < boxes.length;
      if (!line.visible) return;
      const [mesh, material] = boxes[i], box = mesh.geometry.boundingBox!;
      mesh.updateMatrixWorld();
      line.material = material;
      line.renderOrder = i;
      line.matrix.makeTranslation(box.getCenter(center)).scale(box.getSize(size)).premultiply(mesh.matrixWorld);
    });

    this.drawLinks();
    if (this.handle) return;
    const movable = this.selected.filter((o) => !o.locked && getAsset(o.assetId));
    if (tool === 'select' || placing || useEditor.getState().linking || !movable.length || this.drag) { if (this.gizmo.object) this.gizmo.detach(); return; }
    if (movable.length === 1) {
      this.pivot.position.set(...movable[0].position);
      this.pivot.rotation.set(...(movable[0].rotation.map(THREE.MathUtils.degToRad) as Vec3), TURN_ORDER);
    } else {
      const box = this.boxOf(movable);
      this.pivot.position.set(Math.round((box.min.x + box.max.x) / 2), box.min.y, Math.round((box.min.z + box.max.z) / 2));
      this.pivot.rotation.set(0, 0, 0, TURN_ORDER);
    }
    this.pivot.scale.set(1, 1, 1);
    this.pivot.updateMatrixWorld();
    const mode = tool === 'move' ? 'translate' : tool;
    if (this.gizmo.mode !== mode) this.gizmo.setMode(mode);
    this.gizmo.setSpace(tool === 'move' ? 'world' : 'local');
    this.gizmo.setTranslationSnap(this.step);
    this.gizmo.setRotationSnap(THREE.MathUtils.degToRad(15));
    this.gizmo.setScaleSnap(0.1);
    if (this.gizmo.object !== this.pivot) this.gizmo.attach(this.pivot);
  }

  /** Lines from the selected object to whatever its rules act on. */
  private drawLinks() {
    const { world, selection } = useEditor.getState();
    const owner = selection.length === 1 ? world?.objects.find((o) => o.id === selection[0]) : undefined;
    const targets = new Set((owner?.play?.rules ?? []).flatMap((r) => [r.target, ...(r.needs ?? [])]).filter((id) => id && id !== owner?.id));
    const from = owner && this.centerOf(owner.id), points: number[] = [];
    if (from) for (const id of targets) { const to = this.centerOf(id!); if (to) points.push(...from.toArray(), ...to.toArray()); }
    const key = points.join();
    if (key !== this.linkKey) {
      this.linkKey = key;
      if (this.links) { this.scene.remove(this.links); this.links.geometry.dispose(); this.links = undefined; }
      if (points.length) { this.links = new LineSegments2(new LineSegmentsGeometry().setPositions(points), this.lines.links); this.links.frustumCulled = false; this.scene.add(this.links); }
    }
  }
  private centerOf(id: string) { const mesh = this.engine.meshOf(id); mesh?.updateMatrixWorld(); return mesh?.geometry.boundingBox!.getCenter(new THREE.Vector3()).applyMatrix4(mesh.matrixWorld); }

  private boxOf(objects: Pose[]) { return objects.reduce((b, o) => b.union(boundsOf(o)), new THREE.Box3()); }

  // ---- transform handles -------------------------------------------------

  private onHandleStart = () => {
    this.pivot.updateMatrixWorld();
    this.handle = { start: this.selected.filter((o) => !o.locked), inverse: this.pivot.matrixWorld.clone().invert(), group: `gesture:${++this.gestures}` };
    this.engine.controls.enabled = false;
  };

  private onHandleMove = () => {
    const h = this.handle;
    if (!h) return;
    // Uneven scaling of a rotated group would shear it, so groups scale evenly.
    if (this.gizmo.mode === 'scale') {
      const s = this.pivot.scale;
      if (h.start.length > 1) { const v = [s.x, s.y, s.z].reduce((a, b) => (Math.abs(b - 1) > Math.abs(a - 1) ? b : a)); s.setScalar(v); }
      s.set(Math.max(0.1, s.x), Math.max(0.1, s.y), Math.max(0.1, s.z));
    }
    this.pivot.updateMatrixWorld();
    const delta = this.pivot.matrixWorld.clone().multiply(h.inverse);
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler();
    const next = new Map(h.start.map((o) => {
      delta.clone().multiply(poseMatrix(o)).decompose(p, q, s);
      e.setFromQuaternion(q, TURN_ORDER);
      const deg = (r: number) => tidy(Math.round(THREE.MathUtils.radToDeg(r) * 100) / 100);
      return [o.id, {
        position: this.gizmo.mode === 'rotate' && h.start.length === 1 ? o.position : p.toArray().map(tidy) as Vec3,
        rotation: this.gizmo.mode === 'rotate' ? [deg(e.x), deg(e.y), deg(e.z)] as Vec3 : o.rotation,
        scale: this.gizmo.mode === 'scale' ? s.toArray().map((v) => tidy(Math.min(20, Math.max(0.1, v)))) as Vec3 : o.scale,
      }] as const;
    }));
    // Sinking things into the floor is fine; losing them under it is not.
    const top = this.boxOf(h.start.map((o) => ({ ...o, ...next.get(o.id)! })));
    const lift = top.isEmpty() ? 0 : Math.max(0, SHOWING - top.max.y);
    if (lift) for (const n of next.values()) n.position[1] = tidy(n.position[1] + lift);
    useEditor.getState().editObjects(h.group, [...next.keys()], (o) => ({ ...o, ...next.get(o.id)! }));
  };

  private onHandleEnd = () => { this.handle = undefined; this.engine.controls.enabled = true; this.engine.invalidate(); };

  // ---- pointer -----------------------------------------------------------

  private aim(x: number, y: number) {
    const r = this.engine.canvas.getBoundingClientRect();
    this.pointer.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2);
    this.ray.setFromCamera(this.pointer, this.engine.camera);
    return this.pointer;
  }

  private pick(): string | undefined {
    const walls = this.engine.visibleShell().map((s) => s.mesh);
    const hit = this.ray.intersectObjects([...walls, ...this.engine.visibleObjects()], false)[0];
    return hit?.object.name || undefined;
  }

  private onDown = (e: PointerEvent) => {
    if (e.target !== this.engine.canvas) return;
    if (!e.isPrimary) { if (this.down) this.down.moved = true; return; }
    if (e.button !== 0) return;
    (document.activeElement as HTMLElement | null)?.blur?.();
    this.pointerSeen = true;
    const ndc = this.aim(e.clientX, e.clientY).clone(), { placing, selection } = useEditor.getState();
    if (placing) { this.moveGhost(); this.down = { x: e.clientX, y: e.clientY, moved: false, draggable: false, shift: e.shiftKey }; return; }
    if (this.gizmo.object) {
      // Touch has no hover, so ask the handles directly.
      this.gizmo.pointerHover({ x: ndc.x, y: ndc.y, button: 0 } as unknown as PointerEvent);
      if (this.gizmo.axis) { this.engine.controls.enabled = false; return; }
    }
    const id = this.pick(), object = this.selected.find((o) => o.id === id);
    const draggable = !!object && !useEditor.getState().linking && !object.locked && selection.includes(object.id) && !e.shiftKey;
    this.down = { x: e.clientX, y: e.clientY, id, moved: false, draggable, shift: e.shiftKey };
    if (draggable) this.engine.controls.enabled = false;
  };

  private onMove = (e: PointerEvent) => {
    if (!e.isPrimary || this.handle) return;
    const { placing } = useEditor.getState(), d = this.down;
    if (d && !d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > CLICK_SLOP) {
      d.moved = true;
      if (d.draggable) this.startDrag(d);
    }
    this.aim(e.clientX, e.clientY);
    if (this.drag) { this.moveDrag(); return; }
    if (placing) {
      const over = document.elementFromPoint(e.clientX, e.clientY) === this.engine.canvas;
      this.pointerSeen = over;
      if (!d?.moved && this.ghost) { if (over) this.moveGhost(); else { this.ghost.mesh.visible = false; this.engine.invalidate(); } }
      return;
    }
    const hovered = !e.buttons && e.pointerType === 'mouse' && e.target === this.engine.canvas ? this.pick() : undefined;
    if (hovered !== this.hovered) { this.hovered = hovered; this.engine.canvas.style.cursor = hovered ? 'pointer' : ''; this.engine.invalidate(); }
  };

  private onUp = (e: PointerEvent) => {
    if (!e.isPrimary) return;
    const d = this.down, store = useEditor.getState();
    this.down = undefined;
    if (this.drag) { this.drag = undefined; playSound('set'); this.engine.controls.enabled = true; this.engine.invalidate(); return; }
    if (!this.handle) this.engine.controls.enabled = true;
    if (store.placing) {
      if (store.placing.dragged && !d) {
        // Released a drag that began in the library.
        if (document.elementFromPoint(e.clientX, e.clientY) === this.engine.canvas) { this.aim(e.clientX, e.clientY); this.moveGhost(); this.confirmGhost(false); }
        else store.setPlacing(null);
      } else if (d && !d.moved) this.confirmGhost(e.shiftKey);
      return;
    }
    if (!d || d.moved) return;
    if (store.linking) { if (d.id) { store.linking.use(d.id); store.setLinking(null); } return; }
    if (!d.id) { if (!d.shift) store.select([]); }
    else if (d.shift) store.select(store.selection.includes(d.id) ? store.selection.filter((x) => x !== d.id) : [...store.selection, d.id]);
    else store.select([d.id]);
  };

  private onCancel = () => { this.down = this.drag = undefined; if (!this.handle) this.engine.controls.enabled = true; this.engine.invalidate(); };

  // ---- dragging selected objects -----------------------------------------

  private startDrag(d: Down) {
    const start = this.selected.filter((o) => !o.locked && getAsset(o.assetId)), lead = start.find((o) => o.id === d.id);
    if (!lead) return;
    const ndc = this.aim(d.x, d.y).clone(), box = this.boxOf(start), own = boundsOf(lead);
    const wall = getAsset(lead.assetId)!.mount === 'wall';
    // Drag by the object's own anchor, so it doesn't jump to the pointer.
    const anchor = wall ? own.getCenter(new THREE.Vector3()).setComponent(lead.position[0] <= -HALF + 1 ? 0 : 2, -HALF) : new THREE.Vector3(...lead.position);
    this.drag = { start, lead, box, offset: new THREE.Vector2().copy(anchor.project(this.engine.camera) as unknown as THREE.Vector2).sub(ndc), group: `gesture:${++this.gestures}` };
    if (start.length > 1) {
      const normal = !wall ? new THREE.Vector3(0, 1, 0) : lead.position[0] <= -HALF + 1 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
      const at = new THREE.Vector3(...lead.position);
      this.drag.plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, at);
      this.drag.grab = this.ray.ray.intersectPlane(this.drag.plane, new THREE.Vector3()) ?? undefined;
    }
  }

  private moveDrag() {
    const g = this.drag!, store = useEditor.getState();
    if (g.plane) {
      const p = g.grab && this.ray.ray.intersectPlane(g.plane, new THREE.Vector3());
      if (!p) return;
      const limits: [number, number][] = [[-HALF, HALF], [0, Infinity], [-HALF, HALF]];
      const by = [0, 1, 2].map((i) => {
        const want = Math.round((p.getComponent(i) - g.grab!.getComponent(i)) / this.step) * this.step;
        const low = limits[i][0] - g.box.min.getComponent(i), high = limits[i][1] - g.box.max.getComponent(i);
        return low > high ? 0 : Math.min(Math.max(want, low), high);
      });
      const from = new Map(g.start.map((o) => [o.id, o.position]));
      store.editObjects(g.group, [...from.keys()], (o) => ({ ...o, position: from.get(o.id)!.map((v, i) => tidy(v + by[i])) as Vec3 }));
      return;
    }
    this.ray.setFromCamera(this.pointer.clone().add(g.offset), this.engine.camera);
    const current = this.selected.find((o) => o.id === g.lead.id);
    const to = current && solvePlacement(current, this.ray, this.surroundings(g.lead.id), this.step);
    if (to) store.editObjects(g.group, [g.lead.id], (o) => (o.position.every((v, i) => v === to.position[i]) && o.rotation === to.rotation ? o : { ...o, ...to }));
  }

  private surroundings(except?: string) {
    const byId = new Map(useEditor.getState().world!.objects.map((o) => [o.id, o.assetId]));
    return { shell: this.engine.visibleShell(), objects: this.engine.visibleObjects().filter((m) => m.name !== except).map((mesh) => ({ mesh, assetId: byId.get(mesh.name) ?? '' })) };
  }

  // ---- placing from the library ------------------------------------------

  private syncGhost() {
    if (this.ghost) { this.engine.scene.remove(this.ghost.mesh); releaseGeometry(this.ghost.key); this.ghost = undefined; }
    const { placing } = useEditor.getState(), def = placing && getAsset(placing.assetId);
    this.engine.canvas.style.cursor = def ? 'crosshair' : '';
    this.hovered = undefined;
    if (def) {
      const { key, geometry } = acquireGeometry(def), mesh = this.engine.mesh(geometry);
      mesh.visible = false;
      mesh.rotation.order = TURN_ORDER;
      this.engine.scene.add(mesh);
      this.ghost = { mesh, key, valid: false, pose: { assetId: def.id, position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] } };
      if (this.pointerSeen) this.moveGhost();
    }
    this.engine.invalidate();
  }

  private moveGhost() {
    const g = this.ghost;
    if (!g) return;
    this.ray.setFromCamera(this.pointer, this.engine.camera);
    const to = solvePlacement(g.pose, this.ray, this.surroundings(), this.step);
    g.valid = !!to;
    g.mesh.visible = !!to;
    if (to) {
      Object.assign(g.pose, to);
      g.mesh.position.set(...to.position);
      g.mesh.rotation.set(...(to.rotation.map(THREE.MathUtils.degToRad) as Vec3), TURN_ORDER);
    }
    this.engine.invalidate();
  }

  private confirmGhost(another: boolean) {
    const g = this.ghost, store = useEditor.getState();
    if (!g?.valid) return;
    const { assetId, position, rotation } = g.pose;
    store.addObject(assetId, position, rotation);
    if (another) store.select([]); else store.setPlacing(null);
  }

  // ---- keyboard and toolbar ----------------------------------------------

  /** Quarter turn for whatever is being placed or is selected. */
  turn() {
    if (this.ghost) {
      if (getAsset(this.ghost.pose.assetId)?.mount === 'wall' && this.engine.visibleShell().length > 1) return;
      const [x, y, z] = this.ghost.pose.rotation;
      this.ghost.pose.rotation = [x, (y + 90) % 360, z];
      if (this.pointerSeen) this.moveGhost();
      return;
    }
    this.transformSelection((o) => ({ ...o, rotation: [o.rotation[0], (((o.rotation[1] + 90 + 180) % 360) + 360) % 360 - 180, o.rotation[2]] }));
  }

  /** Arrow keys: along the floor, or across the wall for things that hang. */
  nudge(across: number, up: number, height = 0) {
    const k = this.step, box = this.boxOf(this.selected);
    if (height < 0 && box.max.y + height * k < SHOWING) height = 0;
    this.transformSelection((o) => {
      const [x, y, z] = o.position, wall = getAsset(o.assetId)?.mount === 'wall';
      const position: Vec3 = !wall ? [x + across * k, y + height * k, z - up * k] : x <= -HALF + 1 ? [x, y + (up + height) * k, z - across * k] : [x + across * k, y + (up + height) * k, z];
      return { ...o, position: position.map(tidy) as Vec3 };
    }, 'nudge');
  }

  private transformSelection(change: (o: WorldObject) => WorldObject, group = `turn:${++this.gestures}`) {
    const ids = this.selected.filter((o) => !o.locked).map((o) => o.id);
    if (ids.length) useEditor.getState().editObjects(group, ids, change);
  }

  /** Lets selected objects fall onto whatever is below them. */
  drop() {
    this.transformSelection((o) => {
      const box = boundsOf(o), center = box.getCenter(new THREE.Vector3());
      if (box.isEmpty()) return o;
      this.ray.set(new THREE.Vector3(center.x, box.min.y + 0.5, center.z), new THREE.Vector3(0, -1, 0));
      const meshes = [...this.engine.visibleShell().map((s) => s.mesh), ...this.surroundings(o.id).objects.filter((x) => !useEditor.getState().selection.includes(x.mesh.name)).map((x) => x.mesh)];
      const top = Math.max(0, this.ray.intersectObjects(meshes, false)[0]?.point.y ?? 0);
      return { ...o, position: [o.position[0], tidy(o.position[1] + top - box.min.y), o.position[2]] };
    });
  }

  /** Frames the selection; false when nothing is selected. */
  focus() {
    const box = this.boxOf(this.selected);
    if (box.isEmpty()) return false;
    this.engine.focusOn(box);
    return true;
  }

  dispose() {
    this.cleanup.forEach((f) => f());
    this.engine.setOverlay(undefined);
    if (this.ghost) { this.engine.scene.remove(this.ghost.mesh); releaseGeometry(this.ghost.key); }
    this.gizmo.detach();
    this.gizmo.dispose();
    this.boxGeometry.dispose();
    this.lines.edge.dispose();
    this.lines.selected.dispose();
    this.lines.hovered.dispose();
    this.lines.links.dispose();
    this.links?.geometry.dispose();
  }
}
