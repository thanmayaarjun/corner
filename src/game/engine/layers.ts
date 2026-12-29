import * as THREE from 'three';

/** Meshes drawn by a batch live on this layer: the camera skips them, but they can still be clicked and measured. */
export const BATCHED = 1;

/** A ray that also finds objects drawn in batches. Use it instead of a plain Raycaster. */
export function roomRay(...args: ConstructorParameters<typeof THREE.Raycaster>) {
  const ray = new THREE.Raycaster(...args);
  ray.layers.enable(BATCHED);
  return ray;
}
