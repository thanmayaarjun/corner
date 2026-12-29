import * as THREE from 'three';
import type { Vec3, WorldObject } from '@/shared/types/world';
import { roomRay } from '../engine/layers';
import { HALF, WALL_H, type ShellPart } from '../engine/roomShell';
import { assetGeometry, getAsset } from '../objects/registry';

/** Where things may go. Pure geometry: no rendering, no state. */
export type Pose = Pick<WorldObject, 'assetId' | 'position' | 'rotation' | 'scale' | 'colors'>;
export const TURN_ORDER = 'YXZ' as const;

export function poseMatrix(o: Pick<Pose, 'position' | 'rotation' | 'scale'>) {
  const [x, y, z] = o.rotation.map(THREE.MathUtils.degToRad);
  return new THREE.Matrix4().compose(new THREE.Vector3(...o.position), new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, TURN_ORDER)), new THREE.Vector3(...o.scale));
}

/** World-space box of an object. Empty for assets this version doesn't know. */
export function boundsOf(o: Pose): THREE.Box3 {
  const def = getAsset(o.assetId);
  return def ? assetGeometry(def, o.colors).boundingBox!.clone().applyMatrix4(poseMatrix(o)) : new THREE.Box3();
}

export const tidy = (n: number) => Math.round(n * 1000) / 1000 + 0;
const snapTo = (n: number, step: number) => Math.round(n / step) * step;
/** Shift that brings [min, max] inside [low, high]; centres anything too big to fit. */
const pullIn = (min: number, max: number, low: number, high: number) => (max - min > high - low ? (low + high - min - max) / 2 : min < low ? low - min : max > high ? high - max : 0);

/** Nearest position to `position` at which the object is inside the room. */
export function keepInside(o: Pose, position: Vec3): Vec3 {
  const box = boundsOf({ ...o, position });
  if (box.isEmpty()) return position;
  const wall = getAsset(o.assetId)?.mount === 'wall';
  return [
    tidy(position[0] + pullIn(box.min.x, box.max.x, -HALF, HALF)),
    tidy(position[1] + (wall ? pullIn(box.min.y, box.max.y, 0, WALL_H) : Math.max(0, -box.min.y))),
    tidy(position[2] + pullIn(box.min.z, box.max.z, -HALF, HALF)),
  ];
}

export interface Surroundings { shell: { part: ShellPart; mesh: THREE.Mesh }[]; objects: { mesh: THREE.Mesh; assetId: string }[] }

/** Works out where an object lands when the pointer ray points at the room. */
export function solvePlacement(o: Pose, ray: THREE.Raycaster, around: Surroundings, step: number): Pick<Pose, 'position' | 'rotation'> | null {
  const def = getAsset(o.assetId);
  if (!def) return null;
  const box = boundsOf({ ...o, position: [0, 0, 0] }), height = box.max.y - box.min.y;
  const walls = around.shell.filter((s) => s.part !== 'floor');

  if (def.mount === 'wall' && walls.length) {
    let best: { off: number; position: Vec3; rotation: Vec3 } | undefined;
    for (const { part } of walls) {
      const left = part === 'left', axis = left ? 0 : 2;
      const t = (-HALF - ray.ray.origin.getComponent(axis)) / ray.ray.direction.getComponent(axis);
      if (!(t > 0)) continue;
      const p = ray.ray.at(t, new THREE.Vector3()), along = left ? p.z : p.x;
      const onThisWall = left ? o.position[0] <= -HALF + 1 : o.position[2] <= -HALF + 1 && o.position[0] > -HALF + 1;
      const rotation: Vec3 = onThisWall ? o.rotation : [0, left ? 90 : 0, 0];
      const off = Math.max(0, Math.abs(along) - HALF) + Math.max(0, -p.y, p.y - WALL_H);
      if (best && off >= best.off) continue;
      const y = def.grounded ? 0 : snapTo(p.y - height / 2, step), a = snapTo(along, step);
      const position = keepInside({ ...o, rotation }, left ? [-HALF, y, a] : [a, y, -HALF]);
      best = { off, position, rotation };
    }
    if (best) return { position: best.position, rotation: best.rotation };
  }

  // Flat things such as rugs lie on the floor or each other, never on furniture.
  const flat = height <= 1;
  const floor = around.shell.filter((s) => s.part === 'floor').map((s) => s.mesh);
  const tops = around.objects.filter((x) => { const d = getAsset(x.assetId); return d && (d.mount === 'floor' || d.holds); }).map((x) => x.mesh);
  const targets = [...floor, ...tops];
  const normalOf = (h: THREE.Intersection) => h.face!.normal.clone().transformDirection(h.object.matrixWorld);
  const supports = (h: THREE.Intersection) => normalOf(h).y > 0.9 && h.point.y > -0.5 && (!flat || h.point.y < 3);
  const hits = ray.intersectObjects(targets, false);
  let hit = flat ? hits.find(supports) : hits[0];
  if (hit && !supports(hit)) {
    // Pointing at the side of something: stand in front of it, on whatever is below.
    const out = normalOf(hit).setY(0);
    if (out.lengthSq() < 0.01) out.copy(ray.ray.direction).negate().setY(0);
    out.normalize();
    const reach = (Math.abs(out.x) * (box.max.x - box.min.x) + Math.abs(out.z) * (box.max.z - box.min.z)) / 2 + 0.5;
    const from = hit.point.clone().addScaledVector(out, reach);
    const below = roomRay(from, new THREE.Vector3(0, -1, 0)).intersectObjects(targets, false).find(supports);
    hit = below ?? { ...hit, point: from.setY(0) };
  }
  const point = hit?.point ?? ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
  if (!point) return null;
  const y = tidy(Math.max(0, point.y));
  return { position: keepInside(o, [snapTo(point.x, step), y - Math.min(0, box.min.y), snapTo(point.z, step)]), rotation: o.rotation };
}
