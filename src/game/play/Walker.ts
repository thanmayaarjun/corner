import * as THREE from 'three';
import { meshVoxels } from '../objects/mesher';
import type { Character } from '@/shared/data/character';
import { drawFigure, FIGURE_PARTS, paintsOf, type FigurePart } from '../objects/figure';
import { VoxelModel } from '../objects/voxel';
import type { Solids } from './collision';

const SPEED = 40, FALL = 260, TURN = 14;

/** The character: its body, its walk, and moving it through solid space. */
export class Walker {
  readonly body = new THREE.Group();
  private limbs = new Map<FigurePart, THREE.Mesh>();
  private path: { x: number; z: number }[] = [];
  private onArrive?: () => void;
  private stuck = 0;
  private stride = 0;
  private swing = 0;
  private falling = 0;
  /** Seen through furniture, so the character never gets lost. */
  private outline = new THREE.MeshBasicMaterial({ color: 0xc0d6ed, depthFunc: THREE.GreaterDepth, depthWrite: false });
  onStep?: () => void;

  constructor(private solids: Solids, start: THREE.Vector3, facing: number, who: Character, material: THREE.Material[]) {
    // Every other little square is left out, which reads as see-through.
    this.outline.onBeforeCompile = (shader) => { shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'void main() {\n  vec2 square = floor(gl_FragCoord.xy / 3.0);\n  if (mod(square.x + square.y, 2.0) < 0.5) discard;'); };
    for (const { part, pivot } of FIGURE_PARTS) {
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
      mesh.position.set(...pivot);
      mesh.castShadow = mesh.receiveShadow = true;
      // Drawn after the room but before the body, so it only survives where something stands in front.
      const ghost = new THREE.Mesh(mesh.geometry, this.outline);
      ghost.renderOrder = 1; mesh.renderOrder = 2;
      mesh.add(ghost);
      this.limbs.set(part, mesh);
      this.body.add(mesh);
    }
    this.dress(who);
    this.place(start, facing);
  }

  /** Can be called at any time, even mid-step. */
  dress(who: Character) {
    const paints = paintsOf(who);
    for (const { part, pivot } of FIGURE_PARTS) {
      const model = new VoxelModel(), mesh = this.limbs.get(part)!, old = mesh.geometry;
      drawFigure(model, part, paints, who);
      mesh.geometry = meshVoxels(model, pivot);
      for (const ghost of mesh.children) (ghost as THREE.Mesh).geometry = mesh.geometry;
      old.dispose();
    }
  }

  get position() { return this.body.position; }
  get walking() { return this.path.length > 0; }

  /** Stands at the nearest free spot. */
  place(at: THREE.Vector3, facing?: number) {
    this.stop();
    let best = at.clone(), found = false;
    for (let r = 0; r <= 60 && !found; r += 2) for (let a = 0; a < (r ? 16 : 1) && !found; a++) {
      const x = at.x + Math.cos((a * Math.PI) / 8) * r, z = at.z + Math.sin((a * Math.PI) / 8) * r, y = this.solids.stand(x, z, Math.max(0, at.y));
      if (y !== null) { best = new THREE.Vector3(x, y, z); found = true; }
    }
    this.position.copy(best);
    this.falling = 0;
    if (facing !== undefined) this.body.rotation.y = facing;
  }

  follow(path: { x: number; z: number }[], onArrive?: () => void) {
    this.path = [...path]; this.onArrive = onArrive; this.stuck = 0;
    if (!path.length) this.arrive();
  }
  stop() { this.path = []; this.onArrive = undefined; }
  private arrive() { const done = this.onArrive; this.stop(); done?.(); }

  /** Returns true while anything about the character is changing. */
  update(dt: number, wish: { x: number; z: number }, running: boolean): boolean {
    let dx = wish.x, dz = wish.z;
    const before = this.position.clone();
    if (dx || dz) this.stop();
    else if (this.path.length) {
      const to = this.path[0], x = to.x - this.position.x, z = to.z - this.position.z, d = Math.hypot(x, z);
      if (d < 1) { this.path.shift(); if (!this.path.length) this.arrive(); }
      else { const slow = Math.min(1, d / (SPEED * dt || 1)); dx = (x / d) * slow; dz = (z / d) * slow; }
    }
    const moving = Math.hypot(dx, dz) > 0.001;
    if (moving) {
      const distance = SPEED * (running ? 1.6 : 1) * dt, pieces = Math.max(1, Math.ceil(distance));
      for (let i = 0; i < pieces; i++) this.push((dx * distance) / pieces, (dz * distance) / pieces);
      const turn = Math.atan2(dx, dz) - this.body.rotation.y;
      this.body.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, TURN * dt);
    }
    const ground = this.solids.ground(this.position.x, this.position.z, this.position.y);
    if (this.position.y > ground + 0.01) { this.falling += FALL * dt; this.position.y = Math.max(ground, this.position.y - this.falling * dt); }
    else { this.falling = 0; this.position.y += (ground - this.position.y) * Math.min(1, 22 * dt); if (Math.abs(ground - this.position.y) < 0.02) this.position.y = ground; }

    const went = Math.hypot(this.position.x - before.x, this.position.z - before.z);
    // Something closed in the way: give up rather than walk into it forever.
    if (this.path.length) { this.stuck = went < 0.05 ? this.stuck + dt : 0; if (this.stuck > 0.5) this.arrive(); }
    const target = went > 0.02 ? 1 : 0;
    this.swing += (target - this.swing) * Math.min(1, 12 * dt);
    if (this.swing < 0.01) this.swing = this.stride = 0;
    const stepsBefore = Math.floor(this.stride / Math.PI);
    this.stride += dt * (running ? 15 : 10.5);
    if (this.swing > 0.4 && !this.falling && Math.floor(this.stride / Math.PI) !== stepsBefore) this.onStep?.();
    const angle = Math.sin(this.stride) * 0.75 * this.swing;
    this.limbs.get('legLeft')!.rotation.x = angle; this.limbs.get('legRight')!.rotation.x = -angle;
    this.limbs.get('armLeft')!.rotation.x = -angle; this.limbs.get('armRight')!.rotation.x = angle;
    const lift = Math.abs(Math.cos(this.stride)) * 0.8 * this.swing;
    this.limbs.get('body')!.position.y = 9 + lift; this.limbs.get('head')!.position.y = 18 + lift;
    return moving || this.swing > 0 || !this.position.equals(before);
  }

  /** Slides along whatever is in the way. */
  private push(dx: number, dz: number) {
    const p = this.position, trapped = this.solids.stand(p.x, p.z, p.y) === null;
    for (const [x, z] of [[dx, dz], [dx, 0], [0, dz]]) {
      if (!x && !z) continue;
      const y = this.solids.stand(p.x + x, p.z + z, p.y);
      // If a door closed on the character, let it walk out.
      if (y === null && !(trapped && Math.abs(p.x + x) < 43 && Math.abs(p.z + z) < 43)) continue;
      p.x += x; p.z += z;
      return;
    }
  }

  dispose() { for (const m of this.limbs.values()) m.geometry.dispose(); this.outline.dispose(); }
}
