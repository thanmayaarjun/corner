import * as THREE from 'three';
import type { Loop, Motion, WorldObject } from '@/shared/types/world';
import { TURN_ORDER } from '../editor/placement';
import type { MovingPart } from '../objects/types';

/** Turns "how far on" and "how long playing" into a pose. Always starts from the saved pose, so nothing drifts. */
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const { degToRad } = THREE.MathUtils;

export interface Pose { object: WorldObject; box: THREE.Box3; mesh: THREE.Mesh; motion?: Motion; loop?: Loop }

export function applyPose({ object: o, box, mesh, motion, loop }: Pose, on: number, time: number) {
  mesh.position.set(...o.position);
  mesh.rotation.set(degToRad(o.rotation[0]), degToRad(o.rotation[1]), degToRad(o.rotation[2]), TURN_ORDER);
  mesh.scale.set(...o.scale);
  const k = ease(on), amount = motion?.amount ?? 0;
  switch (motion?.kind) {
    case 'turn': mesh.rotation.y += degToRad(amount) * k; break;
    case 'swing': {
      // Hinged on its left edge.
      const hinge = new THREE.Vector3(box.min.x, 0, (box.min.z + box.max.z) / 2).multiply(mesh.scale);
      const before = hinge.clone().applyQuaternion(mesh.quaternion);
      mesh.rotation.y -= degToRad(amount) * k;
      mesh.position.add(before).sub(hinge.applyQuaternion(mesh.quaternion));
      break;
    }
    case 'slide': mesh.position.add(new THREE.Vector3(amount * k, 0, 0).applyQuaternion(mesh.quaternion)); break;
    case 'rise': mesh.position.y += amount * k; break;
  }
  if (!loop || time === 0) return;
  const strength = loop.amount * (loop.whileOn ? on : 1), wave = Math.sin(time * loop.speed * 2.6);
  switch (loop.kind) {
    // A one-way spin has no size, only a speed.
    case 'spin': mesh.rotation.y += time * loop.speed * 1.8; break;
    case 'bob': mesh.position.y += (wave + 1) * 5 * strength; break;
    case 'sway': mesh.rotation.z += wave * degToRad(24) * strength; break;
    case 'pulse': mesh.scale.multiplyScalar(1 + wave * 0.24 * strength); break;
  }
}

export function applyPart(part: THREE.Object3D, spec: MovingPart, at: [number, number, number], on: number) {
  // A bell swings out and dies away; everything else travels once.
  const k = spec.ring ? (on > 0 && on < 1 ? Math.sin(on * Math.PI * 5) * (1 - on) : 0) : ease(on);
  part.position.set(...at);
  if (spec.shift) part.position.add(new THREE.Vector3(...spec.shift).multiplyScalar(k));
  if (spec.turn) part.rotation.set(degToRad(spec.turn[0] * k), degToRad(spec.turn[1] * k), degToRad(spec.turn[2] * k));
  if (spec.scale) part.scale.set(...(spec.scale.map((s) => 1 + (s - 1) * k) as [number, number, number]));
}

/** Uneven, like a flame. */
export const flickerAt = (loop: Loop, time: number) => 1 - loop.amount * (0.5 + 0.5 * Math.sin(time * loop.speed * 9) * Math.sin(time * loop.speed * 5.3 + 1.7) * Math.sin(time * loop.speed * 2.1 + 0.6));
