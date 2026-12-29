import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ObjectMaterial } from '@/shared/types/world';

type Set3 = [solid: THREE.Material, glow: THREE.Material, glass: THREE.Material];
interface Entry { materials: Set3; own: THREE.Material[]; surface?: THREE.MeshStandardMaterial; users: number }
/** Unused finishes kept warm, so dragging a slider doesn't recompile shaders at every step. */
const SPARE = 16;

/**
 * Materials for one engine. Objects without a finish share the plain set;
 * anything else gets a physically based surface, shared by equal finishes.
 */
export class Finishes {
  readonly plain: Set3;
  private glowing = new THREE.MeshBasicMaterial({ vertexColors: true });
  /** What a lamp's bulb looks like when it is switched off. */
  private unlit = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0x8f8f98 });
  private entries = new Map<string, Entry>();
  private reflections?: THREE.WebGLRenderTarget;
  private brightness = 1;

  constructor(private renderer: THREE.WebGLRenderer) {
    this.plain = [
      new THREE.MeshLambertMaterial({ vertexColors: true }),
      this.glowing,
      new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false }),
    ];
  }

  static key(m: ObjectMaterial | undefined, off: boolean) {
    return m || off ? `${m ? [m.roughness, m.metalness, m.opacity, m.glow].join() : ''}|${off}` : '';
  }

  acquire(m: ObjectMaterial | undefined, off: boolean): Set3 {
    const key = Finishes.key(m, off);
    if (!key) return this.plain;
    let entry = this.entries.get(key);
    if (!entry) { entry = this.create(m, off); this.entries.set(key, entry); }
    entry.users++;
    return entry.materials;
  }

  release(key: string) {
    const entry = this.entries.get(key);
    if (!entry) return;
    entry.users--;
    const spare = [...this.entries].filter(([, e]) => e.users <= 0);
    for (const [k, e] of spare.slice(0, Math.max(0, spare.length - SPARE))) { e.own.forEach((x) => x.dispose()); this.entries.delete(k); }
  }

  private create(m: ObjectMaterial | undefined, off: boolean): Entry {
    const bulb = off ? this.unlit : this.glowing;
    if (!m) return { materials: [this.plain[0], bulb, this.plain[2]], own: [], users: 0 };
    const clear = m.opacity < 1;
    const surface = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: m.roughness, metalness: m.metalness,
      transparent: clear, opacity: m.opacity, envMap: this.environment(), emissive: new THREE.Color(m.glow, m.glow, m.glow),
    });
    // Glow in the voxel's own colour rather than one colour for the whole object.
    surface.onBeforeCompile = (shader) => { shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb;'); };
    surface.customProgramCacheKey = () => 'corner-surface';
    const own: THREE.Material[] = [surface];
    let lit: THREE.Material = bulb, glass = this.plain[2];
    if (clear) {
      lit = bulb.clone(); lit.transparent = true; lit.opacity = m.opacity;
      glass = glass.clone(); glass.opacity *= m.opacity;
      own.push(lit, glass);
    }
    const entry: Entry = { materials: [surface, lit, glass], own, surface, users: 0 };
    this.dim(entry);
    return entry;
  }

  /** A neutral studio, made on first use: most worlds have no shiny objects. */
  private environment() {
    if (!this.reflections) {
      const generator = new THREE.PMREMGenerator(this.renderer), studio = new RoomEnvironment();
      this.reflections = generator.fromScene(studio, 0.03);
      studio.dispose();
      generator.dispose();
    }
    return this.reflections.texture;
  }

  /** Metal has no colour of its own without reflections, so it needs more of them than plastic does. */
  private dim({ surface }: Entry) { if (surface) surface.envMapIntensity = (0.22 + 0.9 * surface.metalness) * this.brightness; }

  setLight(brightness: number, glow: number) {
    this.brightness = brightness;
    this.glowing.color.setScalar(glow);
    for (const e of this.entries.values()) this.dim(e);
  }

  dispose() {
    for (const e of this.entries.values()) e.own.forEach((m) => m.dispose());
    this.entries.clear();
    this.plain.forEach((m) => m.dispose());
    this.unlit.dispose();
    this.reflections?.dispose();
  }
}
