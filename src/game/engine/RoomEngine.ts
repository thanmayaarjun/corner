import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { CameraId, World, WorldEnvironment, WorldObject } from '@/shared/types/world';
import { lightness } from '@/shared/utilities/color';
import { acquireGeometry, assetGeometry, disposeAssetCache, geometryKey, getAsset, releaseGeometry } from '../objects/registry';
import { Finishes } from './finishes';
import { BATCHED } from './layers';
import { ScenePass } from './ScenePass';
import { resolveLighting } from './lighting';
import { fitSky, paintSky } from './sky';
import { buildShell, HALF, shellKey, THICK, WALL_H, type ShellPart } from './roomShell';

export type Quality = 'auto' | 'high' | 'low';

export interface EngineOptions {
  quality?: Quality;
  /** Hero mode: gentle idle sway, no zoom or pan, page scrolling stays intact. */
  showcase?: boolean;
  reducedMotion?: boolean;
  /** Leaves the background empty, so the page shows around the room. */
  transparent?: boolean;
  /** Play view: editor aids such as the grid are never drawn. */
  play?: boolean;
  /** Pixels covered by side panels, so the room is framed in the free space. */
  inset?: number;
  /** Pixels covered by a bottom toolbar. */
  insetBottom?: number;
  onLost?: () => void;
}

const CAMERA_ANGLES: Record<CameraId, { azimuth: number; polar: number; fov: number }> = {
  standard: { azimuth: 45, polar: 60, fov: 18 },
  wide: { azimuth: 45, polar: 64, fov: 48 },
  low: { azimuth: 45, polar: 78, fov: 24 },
  top: { azimuth: 45, polar: 2, fov: 18 },
};
/** More lights than this would cost every pixel in the room, so later ones stay dark. */
export const MAX_LAMPS = 8;

/** The light an object gives off right now, if any. */
export function lightOf(o: WorldObject): { color: string; intensity: number } | undefined {
  const own = getAsset(o.assetId)?.light;
  if (o.visible === false || (o.light ? !o.light.on : !own)) return undefined;
  return { color: o.light?.color ?? own!.color, intensity: (own?.intensity ?? 700) * (o.light?.brightness ?? 1) };
}

/** Repeats of one object at least this many times are drawn together. */
const BATCH_FROM = 3;
/** Corner shading is soft, so sharp screens can work it out at half size. */
const aoScale = (ratio: number) => (ratio > 1 ? 0.5 : 1);
const POP_SECONDS = 0.24;

interface Placed { mesh: THREE.Mesh; source: World['objects'][number]; geometryKey: string; finishKey: string; wall?: 'left' | 'right' }

/** Something drawn over the finished frame, such as handles and outlines. Never in thumbnails. */
export interface Overlay { scene: THREE.Scene; update(): void }
let liveEngines = 0;

/**
 * Owns one WebGL view of a World. Framework-agnostic: React components create
 * it, pass documents in with setWorld(), and call dispose() on unmount.
 * Frames are drawn only when something changed.
 */
export class RoomEngine {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(18, 1, 10, 4000);
  readonly controls: OrbitControls;
  private composer?: EffectComposer;
  private ao?: GTAOPass;
  private bloom?: UnrealBloomPass;
  private hemi = new THREE.HemisphereLight();
  private sun = new THREE.DirectionalLight();
  private lamps: { light: THREE.PointLight; base: number; id: string; at: THREE.Vector3 }[] = [];
  private lampScale = 1;
  private flicker = new Map<string, number>();
  /** Runs before each frame while the view is on screen. Return true when something moved. */
  onFrame?: (seconds: number) => boolean;
  private objects = new Map<string, Placed>();
  private batches = new Map<string, THREE.InstancedMesh>();
  /** Objects that something else moves, so they can't be part of a batch. */
  private apart: ReadonlySet<string> = new Set();
  private pops = new Map<string, number>();
  private shadowsStale = true;
  private overlay?: Overlay;
  private shell = new Map<ShellPart, { mesh: THREE.Mesh; key: string }>();
  private grid?: THREE.GridHelper;
  private gridKey = '';
  private finishes: Finishes;
  private sky?: THREE.Texture;
  private skyKey = '';
  private world?: World;
  private cameraId: CameraId = 'standard';
  private frame = 0;
  private dirty = true;
  private visible = true;
  private quality: 'high' | 'low';
  private auto: boolean;
  /** Automatic quality gives up sharpness first, then effects. */
  private sharp = true;
  private slowFrames = 0;
  private lastTime = 0;
  private touched = false;
  private sway = 0;
  private tween?: { from: THREE.Spherical; to: THREE.Spherical; target0: THREE.Vector3; target1: THREE.Vector3; t: number };
  private resizeObserver: ResizeObserver;
  private intersection: IntersectionObserver;

  constructor(private host: HTMLElement, private options: EngineOptions = {}) {
    liveEngines++;
    this.auto = (options.quality ?? 'auto') === 'auto';
    this.quality = options.quality === 'low' || (this.auto && window.innerWidth < 720) ? 'low' : 'high';

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: !!options.transparent, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // Turning the camera doesn't change any shadow, so they are redrawn only when something in the room does.
    this.renderer.shadowMap.autoUpdate = false;
    // Colours stay exactly as authored, so the canvas blends into the page behind it.
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.canvas = this.renderer.domElement;
    this.canvas.setAttribute('role', 'img');
    this.canvas.addEventListener('webglcontextlost', this.onLost);
    host.appendChild(this.canvas);

    this.finishes = new Finishes(this.renderer);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.6;
    this.sun.shadow.radius = 3;
    const s = this.sun.shadow.camera;
    s.left = s.bottom = -105; s.right = s.top = 105; s.near = 10; s.far = 420;
    this.sun.target.position.set(0, 24, 0);
    this.scene.add(this.hemi, this.sun, this.sun.target);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.09;
    this.controls.maxPolarAngle = THREE.MathUtils.degToRad(94);
    this.controls.zoomToCursor = true;
    if (options.showcase) {
      this.controls.enableZoom = this.controls.enablePan = false;
      this.controls.minPolarAngle = THREE.MathUtils.degToRad(40);
      this.controls.maxPolarAngle = THREE.MathUtils.degToRad(80);
      this.controls.minAzimuthAngle = THREE.MathUtils.degToRad(5);
      this.controls.maxAzimuthAngle = THREE.MathUtils.degToRad(85);
      this.canvas.style.touchAction = 'pan-y';
    }
    this.controls.addEventListener('change', this.redraw);
    this.controls.addEventListener('start', this.onTouch);
    this.controls.addEventListener('change', this.onTurned);
    this.controls.addEventListener('end', this.onRelease);

    this.hideHelpers = !!options.play;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.intersection = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.lastTime = 0; });
    this.intersection.observe(host);
    this.setupComposer();
    this.resize();
    this.frame = requestAnimationFrame(this.tick);
  }

  /** The graphics driver took the view away. The owner decides whether to build a new one. */
  private onLost = () => { cancelAnimationFrame(this.frame); this.lost = true; this.options.onLost?.(); };
  private lost = false;
  /** Something in the room changed. */
  invalidate = () => { this.dirty = this.shadowsStale = true; };
  /** Only the view of it changed. */
  private redraw = () => { this.dirty = true; };
  private pressing = false;
  private interrupted = false;
  /** A press only counts as moving the camera once the camera actually moves; a tap must not stop reframing. */
  private onTouch = () => { this.pressing = true; this.interrupted = !!this.tween; this.tween = undefined; if (this.options.showcase) this.touched = true; };
  private onTurned = () => { if (this.pressing) this.touched = true; };
  private onRelease = () => { this.pressing = false; if (this.interrupted && !this.touched) this.frameRoom(true); this.interrupted = false; };

  // ---- world -------------------------------------------------------------

  /** Reconciles the scene with a document, rebuilding only what changed. */
  setWorld(world: World) {
    const first = !this.world, previous = this.world;
    this.world = world;
    const env = world.environment;

    for (const part of ['floor', 'left', 'right'] as const) {
      const wanted = part === 'floor' || env.showWalls, current = this.shell.get(part);
      const key = shellKey(part, env);
      if (current && (!wanted || current.key !== key)) {
        this.scene.remove(current.mesh);
        current.mesh.geometry.dispose();
        this.shell.delete(part);
      }
      if (wanted && !this.shell.has(part)) {
        const mesh = this.mesh(buildShell(part, env));
        this.scene.add(mesh);
        this.shell.set(part, { mesh, key });
      }
    }

    if (previous?.objects !== world.objects) this.syncObjects(world);
    this.applyLighting(env);
    this.applySky(env);

    const lines = lightness(env.floor.color) > 0.5 && env.lighting !== 'night' ? 0x16161d : 0xffffff;
    const gridKey = env.grid.visible && !this.options.play ? `${env.grid.size}/${lines}` : '';
    if (gridKey !== this.gridKey) {
      this.gridKey = gridKey;
      if (this.grid) { this.scene.remove(this.grid); this.grid.geometry.dispose(); (this.grid.material as THREE.Material).dispose(); this.grid = undefined; }
      if (gridKey) {
        this.grid = new THREE.GridHelper(HALF * 2, Math.round((HALF * 2) / env.grid.size), lines, lines);
        const m = this.grid.material as THREE.LineBasicMaterial;
        m.transparent = true; m.opacity = 0.28; m.depthWrite = false;
        this.grid.position.y = 0.15;
        this.scene.add(this.grid);
      }
    }
    if (first) { this.cameraId = env.camera; this.frameRoom(false); }
    else if (previous!.environment.camera !== env.camera) this.setCamera(env.camera);
    else if (previous!.environment.showWalls !== env.showWalls) this.frameRoom(true);
    this.invalidate();
  }

  mesh(geometry: THREE.BufferGeometry) {
    const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material[]>(geometry, this.finishes.plain);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }

  private syncObjects(world: World) {
    const seen = new Set<string>();
    for (const o of world.objects) {
      const def = getAsset(o.assetId);
      if (!def) continue; // Unknown assets stay in the document but are not drawn.
      seen.add(o.id);
      let entry = this.objects.get(o.id);
      if (entry?.source === o) continue;
      const key = geometryKey(def, o.colors);
      if (!entry || entry.geometryKey !== key) {
        const { geometry } = acquireGeometry(def, o.colors);
        if (entry) { releaseGeometry(entry.geometryKey); entry.mesh.geometry = geometry; entry.geometryKey = key; }
        else entry = this.addMesh(o, geometry, key);
      }
      const off = !!def.light && o.light?.on === false, finishKey = Finishes.key(o.material, off);
      if (entry.finishKey !== finishKey) {
        entry.mesh.material = this.finishes.acquire(o.material, off);
        this.finishes.release(entry.finishKey);
        entry.finishKey = finishKey;
      }
      entry.mesh.castShadow = (o.material?.opacity ?? 1) > 0.6;
      entry.source = o;
      entry.wall = def.mount !== 'wall' ? undefined : o.position[0] <= -HALF + 1 ? 'left' : o.position[2] <= -HALF + 1 ? 'right' : undefined;
      entry.mesh.position.set(...o.position);
      // YXZ keeps a plain turn around the upright axis readable at any angle.
      entry.mesh.rotation.set(...(o.rotation.map(THREE.MathUtils.degToRad) as [number, number, number]), 'YXZ');
      entry.mesh.scale.set(...o.scale);
      entry.mesh.visible = this.shown(o);
    }
    for (const [id, entry] of this.objects) if (!seen.has(id)) { this.scene.remove(entry.mesh); releaseGeometry(entry.geometryKey); this.finishes.release(entry.finishKey); this.objects.delete(id); }
    this.syncBatches();
    this.syncLamps(world);
  }

  /** Draws repeated objects in one go. The separate meshes stay in place for picking, outlines and measuring. */
  private syncBatches() {
    const groups = new Map<string, Placed[]>();
    for (const [id, p] of this.objects) {
      const { source: o, mesh } = p;
      mesh.layers.set(0);
      // See-through things must be sorted one by one, and helpers come and go.
      if (o.visible === false || this.apart.has(id) || this.pops.has(id) || (o.material?.opacity ?? 1) < 1 || getAsset(o.assetId)?.helper || mesh.geometry.groups.some((g) => g.materialIndex === 2)) continue;
      const key = `${p.geometryKey}#${p.finishKey}#${p.wall ?? ''}`, group = groups.get(key);
      if (group) group.push(p); else groups.set(key, [p]);
    }
    for (const [key, group] of groups) if (group.length < BATCH_FROM) groups.delete(key);
    for (const [key, batch] of this.batches) if (!groups.has(key) || batch.instanceMatrix.count < groups.get(key)!.length) { this.scene.remove(batch); batch.dispose(); this.batches.delete(key); }
    for (const [key, group] of groups) {
      const { geometry, material } = group[0].mesh;
      let batch = this.batches.get(key);
      if (!batch) {
        batch = new THREE.InstancedMesh(geometry, material, Math.ceil(group.length * 1.5));
        batch.castShadow = batch.receiveShadow = true;
        batch.frustumCulled = false;
        this.scene.add(batch);
        this.batches.set(key, batch);
      }
      batch.geometry = geometry; batch.material = material; batch.count = group.length;
      batch.userData.wall = group[0].wall;
      group.forEach(({ mesh }, i) => { mesh.layers.set(BATCHED); mesh.updateMatrix(); batch.setMatrixAt(i, mesh.matrix); });
      batch.instanceMatrix.needsUpdate = true;
    }
  }

  /** Play names the objects it is going to move, so they are drawn on their own. */
  keepApart(ids: Iterable<string>) { this.apart = new Set(ids); this.syncBatches(); this.invalidate(); }

  /** A little squash as something lands. */
  pop(id: string) { if (this.options.reducedMotion || !this.objects.has(id)) return; this.pops.set(id, 0); this.syncBatches(); }

  private stepPops(dt: number) {
    if (!this.pops.size) return;
    for (const [id, t] of this.pops) {
      const entry = this.objects.get(id), next = t + dt / POP_SECONDS;
      if (entry) {
        const [x, y, z] = entry.source.scale, k = next >= 1 ? 0 : Math.sin(next * Math.PI * 2) * (1 - next) * 0.16;
        entry.mesh.scale.set(x * (1 + k * 0.6), y * (1 - k), z * (1 + k * 0.6));
      }
      if (entry && next < 1) this.pops.set(id, next); else this.pops.delete(id);
    }
    if (!this.pops.size) this.syncBatches();
    this.invalidate();
  }

  /** Editing aids such as trigger zones exist in Play but are never drawn. */
  private shown(o: WorldObject) { return o.visible !== false && !(this.hideHelpers && getAsset(o.assetId)?.helper); }
  private hideHelpers = false;

  private addMesh(source: World['objects'][number], geometry: THREE.BufferGeometry, key: string): Placed {
    const entry: Placed = { mesh: this.mesh(geometry), source, geometryKey: key, finishKey: '' };
    entry.mesh.name = source.id;
    this.scene.add(entry.mesh);
    this.objects.set(source.id, entry);
    return entry;
  }

  /** Reuses lights while objects move; changing the number of lights recompiles shaders. */
  private syncLamps(world: World) {
    let lit = world.objects.filter((o) => lightOf(o) && this.objects.has(o.id));
    // In Play, lamps that are off keep a dark light ready: changing the count recompiles every shader.
    if (this.options.play) lit = [...lit, ...world.objects.filter((o) => (o.light || getAsset(o.assetId)?.light) && !lightOf(o) && this.objects.has(o.id))];
    lit = lit.slice(0, MAX_LAMPS);
    while (this.lamps.length > lit.length) { const { light } = this.lamps.pop()!; this.scene.remove(light); light.dispose(); }
    while (this.lamps.length < lit.length) { const light = new THREE.PointLight(0xffffff, 1, 95, 1.7); this.scene.add(light); this.lamps.push({ light, base: 0, id: '', at: new THREE.Vector3() }); }
    lit.forEach((o, i) => {
      const spec = lightOf(o), def = getAsset(o.assetId)!, lamp = this.lamps[i];
      lamp.id = o.id;
      if (spec) lamp.light.color.set(spec.color);
      if (def.light) lamp.at.set(...def.light.at); else assetGeometry(def, o.colors).boundingBox!.getCenter(lamp.at);
      lamp.base = (spec?.intensity ?? 0) * 0.42;
    });
    this.followLamps();
  }

  /** Puts each light back on its object, and applies flicker. */
  private followLamps() {
    for (const l of this.lamps) {
      const mesh = this.objects.get(l.id)?.mesh;
      if (!mesh) continue;
      mesh.updateMatrixWorld();
      l.light.position.copy(l.at).applyMatrix4(mesh.matrixWorld);
      l.light.intensity = l.base * this.lampScale * (this.flicker.get(l.id) ?? 1);
    }
  }

  /** 1 is the lamp's own brightness. */
  setFlicker(id: string, strength: number) { this.flicker.set(id, strength); }

  // ---- editing hooks -----------------------------------------------------

  meshOf(id: string) { return this.objects.get(id)?.mesh; }
  /** What the pointer can touch right now: visible objects and visible walls. */
  visibleObjects() { return [...this.objects.values()].filter((o) => o.mesh.visible).map((o) => o.mesh); }
  visibleShell() { return [...this.shell.entries()].filter(([, s]) => s.mesh.visible).map(([part, s]) => ({ part, mesh: s.mesh })); }
  setOverlay(overlay?: Overlay) { this.overlay = overlay; this.invalidate(); }

  /** Brings a box to the middle of the view without changing the viewing angle. */
  focusOn(box: THREE.Box3) {
    const s = this.spherical(), size = box.getSize(new THREE.Vector3()).length();
    s.radius = THREE.MathUtils.clamp((Math.max(size, 24) * 1.1) / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) / 1.4, this.controls.minDistance, this.controls.maxDistance);
    this.touched = true;
    this.moveTo(s, box.getCenter(new THREE.Vector3()));
  }

  /** True while the camera is gliding somewhere on its own. */
  get gliding() { return !!this.tween; }
  /** Moves the camera sideways with something it follows. */
  carryCamera(by: THREE.Vector3) { this.controls.target.add(by); this.camera.position.add(by); }

  private applyLighting(env: WorldEnvironment) {
    const p = resolveLighting(env);
    this.hemi.color.set(p.sky); this.hemi.groundColor.set(p.ground); this.hemi.intensity = p.ambient;
    this.sun.color.set(p.sun); this.sun.intensity = p.sunIntensity; this.sun.position.set(...p.sunAt);
    this.lampScale = p.lamps;
    this.followLamps();
    this.sun.castShadow = p.shadows && p.sunIntensity > 0; this.sun.shadow.radius = p.shadowBlur;
    // Reflections come from a neutral studio, so they are dimmed to match how bright the room really is.
    const luma = (c: THREE.Color) => c.r * 0.21 + c.g * 0.72 + c.b * 0.07;
    this.finishes.setLight(Math.min(1.2, ((p.ambient * luma(this.hemi.color) + p.sunIntensity * luma(this.sun.color)) / 3.5) ** 0.7), p.glow);
    if (this.bloom) { this.bloom.strength = p.bloom; this.bloom.enabled = p.bloom > 0.06; }
  }

  private applySky(env: WorldEnvironment) {
    const id = env.sky ?? 'plain', key = `${id}/${env.background}`;
    if (key === this.skyKey) return;
    this.skyKey = key;
    this.sky?.dispose();
    this.sky = id === 'plain' ? undefined : paintSky(id, env.background);
    if (this.sky) fitSky(this.sky, this.camera.aspect);
    this.scene.background = this.options.transparent ? null : this.sky ?? new THREE.Color(env.background);
  }

  // ---- camera ------------------------------------------------------------

  setCamera(id: CameraId) { this.cameraId = id; this.frameRoom(true); }
  resetCamera() { this.touched = false; this.frameRoom(true); }

  /** Rotates the view around the room in degrees. */
  orbitBy(degrees: number) {
    const { s, target } = this.heading();
    s.theta += THREE.MathUtils.degToRad(degrees);
    this.moveTo(s, target);
  }

  zoomBy(factor: number) {
    const { s, target } = this.heading();
    s.radius = THREE.MathUtils.clamp(s.radius * factor, this.controls.minDistance, this.controls.maxDistance);
    this.moveTo(s, target);
  }

  setInsets(sides: number, bottom: number) {
    if (this.options.inset === sides && this.options.insetBottom === bottom) return;
    this.options.inset = sides;
    this.options.insetBottom = bottom;
    if (this.world && !this.touched) this.frameRoom(true);
  }

  /** Where the camera is going, or where it is: quick presses add up. */
  private heading() { return this.tween ? { s: this.tween.to.clone(), target: this.tween.target1.clone() } : { s: this.spherical(), target: this.controls.target.clone() }; }
  private spherical() { return new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target)); }

  private moveTo(to: THREE.Spherical, target: THREE.Vector3, animate = true) {
    if (!animate || this.options.reducedMotion) {
      this.tween = undefined;
      this.controls.target.copy(target);
      this.camera.position.setFromSpherical(to).add(target);
      this.controls.update();
    } else {
      this.tween = { from: this.spherical(), to, target0: this.controls.target.clone(), target1: target, t: 0 };
    }
    this.invalidate();
  }

  /** Fits the room to the space not covered by panels. */
  private frameRoom(animate: boolean) {
    const view = CAMERA_ANGLES[this.cameraId];
    this.camera.fov = view.fov;
    this.camera.updateProjectionMatrix();
    const width = this.host.clientWidth || 1, height = this.host.clientHeight || 1;
    const free = Math.max(0.35, (width - (this.options.inset ?? 0)) / width);
    const covered = Math.min(0.6, (this.options.insetBottom ?? 0) / height);
    const full = Math.tan(THREE.MathUtils.degToRad(view.fov / 2)), tanV = full * 0.93 * (1 - covered), tanH = full * 0.93 * (width / height) * free;

    const top = this.world?.environment.showWalls === false ? 52 : WALL_H + THICK, edge = this.world?.environment.showWalls === false ? HALF : HALF + THICK;
    const direction = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(view.polar), THREE.MathUtils.degToRad(view.azimuth));
    const basis = new THREE.Matrix4().lookAt(direction, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
    const right = new THREE.Vector3().setFromMatrixColumn(basis, 0), up = new THREE.Vector3().setFromMatrixColumn(basis, 1);
    // The front corner has no wall above it, so it is measured at floor level only.
    const points: THREE.Vector3[] = [];
    for (const x of [-edge, HALF]) for (const z of [-edge, HALF]) for (const y of [-6, top]) if (!(x > 0 && z > 0 && y > 0)) points.push(new THREE.Vector3(x, y, z));
    const ups = points.map((p) => p.dot(up));
    const target = up.clone().multiplyScalar((Math.max(...ups) + Math.min(...ups)) / 2);
    let distance = 0;
    for (const p of points) {
      const q = p.clone().sub(target), toward = q.dot(direction);
      distance = Math.max(distance, Math.abs(q.dot(right)) / tanH + toward, Math.abs(q.dot(up)) / tanV + toward);
    }
    target.addScaledVector(up, -covered * distance * full);
    this.controls.minDistance = distance * 0.18;
    this.controls.maxDistance = distance * 2.2;
    this.moveTo(new THREE.Spherical(distance, THREE.MathUtils.degToRad(view.polar), THREE.MathUtils.degToRad(view.azimuth)), target, animate);
  }

  // ---- rendering ---------------------------------------------------------

  private dropComposer() { this.composer?.passes.forEach((p) => p.dispose()); this.composer?.dispose(); this.ao?.dispose(); }

  private setupComposer() {
    this.dropComposer();
    this.composer = this.ao = this.bloom = undefined;
    if (this.quality === 'low') return;
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
    this.composer = new EffectComposer(this.renderer, target);
    this.ao = new GTAOPass(this.scene, this.camera, 1, 1);
    this.ao.blendIntensity = 0.85;
    this.ao.updateGtaoMaterial({ radius: 13, distanceExponent: 1.4, thickness: 9, scale: 1.15, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
    this.ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1.5, rings: 2, samples: 16 });
    this.composer.addPass(new ScenePass(this.scene, this.camera, this.ao));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.55, 0.98);
    // The glow normally makes the whole picture solid. Adding only its color keeps an empty background empty.
    if (this.options.transparent) Object.assign(this.bloom.blendMaterial, { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    if (this.world) this.applyLighting(this.world.environment);
  }

  setQuality(q: Quality) {
    this.auto = q === 'auto';
    const blurry = !this.sharp;
    this.sharp = true;
    const next = q === 'low' ? 'low' : 'high';
    if (next === this.quality) { if (blurry) this.resize(); return; }
    this.quality = next;
    this.setupComposer();
    this.resize();
  }

  private setSize(w: number, h: number, ratio: number) {
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.composer?.setPixelRatio(ratio);
    this.composer?.setSize(w, h);
    this.ao?.setSize(Math.ceil(w * ratio * aoScale(ratio)), Math.ceil(h * ratio * aoScale(ratio)));
    this.camera.aspect = w / h;
    if (this.sky) fitSky(this.sky, w / h);
    this.camera.updateProjectionMatrix();
  }

  private get pixelRatio() { return Math.min(window.devicePixelRatio, !this.sharp ? 1 : this.quality === 'high' ? 2 : 1.5); }

  private resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.setSize(w, h, this.pixelRatio);
    if (this.world && !this.touched) this.frameRoom(false);
    this.draw();
  }

  /** Walls between the camera and the room are hidden, like a doll's house. */
  private updateWalls() {
    const show = { left: this.camera.position.x > -HALF - THICK, right: this.camera.position.z > -HALF - THICK };
    for (const side of ['left', 'right'] as const) { const wall = this.shell.get(side); if (wall && wall.mesh.visible !== show[side]) { wall.mesh.visible = show[side]; this.shadowsStale = true; } }
    for (const { mesh, source, wall } of this.objects.values()) if (wall) mesh.visible = this.shown(source) && show[wall];
    for (const batch of this.batches.values()) if (batch.userData.wall) batch.visible = show[batch.userData.wall as 'left' | 'right'];
  }

  private draw(overlay = true) {
    this.updateWalls();
    if (this.shadowsStale) { this.renderer.shadowMap.needsUpdate = true; this.shadowsStale = false; }
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
    this.dirty = false;
    if (!overlay || !this.overlay) return;
    this.overlay.update();
    this.renderer.setRenderTarget(null);
    this.renderer.autoClear = false;
    this.renderer.clearDepth();
    this.renderer.render(this.overlay.scene, this.camera);
    this.renderer.autoClear = true;
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    if (!this.visible || !this.world) return;
    const dt = this.lastTime ? Math.min((now - this.lastTime) / 1000, 0.1) : 0;
    const gap = this.lastTime ? now - this.lastTime : 0;
    this.lastTime = now;
    if (this.onFrame?.(dt)) { this.followLamps(); this.invalidate(); }
    this.stepPops(dt);

    if (this.tween) {
      const w = this.tween;
      w.t = Math.min(1, w.t + dt / 0.55);
      const k = 1 - (1 - w.t) ** 3, s = new THREE.Spherical(
        THREE.MathUtils.lerp(w.from.radius, w.to.radius, k), THREE.MathUtils.lerp(w.from.phi, w.to.phi, k), THREE.MathUtils.lerp(w.from.theta, w.to.theta, k));
      this.controls.target.lerpVectors(w.target0, w.target1, k);
      this.camera.position.setFromSpherical(s).add(this.controls.target);
      if (w.t === 1) this.tween = undefined;
      this.dirty = true;
    } else if (this.options.showcase && !this.touched && !this.options.reducedMotion) {
      const before = Math.sin(this.sway * 0.35) * 0.2;
      this.sway += dt;
      const s = this.spherical();
      s.theta += Math.sin(this.sway * 0.35) * 0.2 - before;
      this.camera.position.setFromSpherical(s).add(this.controls.target);
      this.dirty = true;
    }
    this.controls.update();
    if (!this.dirty) { this.slowFrames = 0; return; }
    this.draw();

    // Drop post-processing on devices that cannot sustain ~25fps with it.
    if (this.auto && this.quality === 'high' && !document.hidden) {
      this.slowFrames = gap > 40 && gap < 500 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
      if (this.slowFrames > 45) {
        this.slowFrames = 0;
        if (this.pixelRatio > 1) this.sharp = false; else { this.sharp = true; this.quality = 'low'; this.setupComposer(); }
        this.resize();
      }
    }
  };

  private showHelpers(show: boolean) {
    this.hideHelpers = !show;
    for (const { mesh, source } of this.objects.values()) if (getAsset(source.assetId)?.helper) mesh.visible = this.shown(source);
    this.shadowsStale = true;
  }

  /** Renders the default framing to an image without disturbing the live view. */
  snapshot(width = 960, height = 720, type = 'image/webp'): Promise<Blob | null> {
    const position = this.camera.position.clone(), target = this.controls.target.clone(), fov = this.camera.fov;
    const { inset, insetBottom } = this.options, tween = this.tween;
    const [min, max] = [this.controls.minDistance, this.controls.maxDistance];
    this.options.inset = this.options.insetBottom = 0;
    this.setSize(width, height, 1);
    const host = this.host;
    this.host = { clientWidth: width, clientHeight: height } as HTMLElement;
    this.frameRoom(false);
    this.host = host;
    const gridVisible = this.grid?.visible;
    if (this.grid) this.grid.visible = false;
    this.showHelpers(false);
    this.draw(false);
    const blob = new Promise<Blob | null>((done) => this.canvas.toBlob(done, type, 0.88));
    if (this.grid) this.grid.visible = gridVisible!;
    this.showHelpers(!this.options.play);
    this.options.inset = inset; this.options.insetBottom = insetBottom; this.tween = tween;
    this.controls.minDistance = min; this.controls.maxDistance = max;
    this.camera.fov = fov;
    this.camera.position.copy(position); this.controls.target.copy(target);
    this.setSize(host.clientWidth || 1, host.clientHeight || 1, this.pixelRatio);
    this.controls.update();
    this.draw();
    return blob;
  }

  dispose() {
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.intersection.disconnect();
    // OrbitControls finds the page through the canvas to remove its key listener. React has usually detached the
    // canvas by now, and a listener left behind would keep this whole engine in memory.
    if (!this.canvas.isConnected) document.body.appendChild(this.canvas);
    this.controls.dispose();
    for (const { mesh } of this.shell.values()) mesh.geometry.dispose();
    for (const o of this.objects.values()) releaseGeometry(o.geometryKey);
    for (const batch of this.batches.values()) batch.dispose();
    for (const { light } of this.lamps) light.dispose();
    if (this.grid) { this.grid.geometry.dispose(); (this.grid.material as THREE.Material).dispose(); }
    this.finishes.dispose();
    this.sky?.dispose();
    this.sun.shadow.dispose();
    this.dropComposer();
    this.renderer.dispose();
    if (!this.lost) this.renderer.forceContextLoss();
    this.canvas.remove();
    if (--liveEngines === 0) disposeAssetCache();
  }
}
