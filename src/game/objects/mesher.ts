import * as THREE from 'three';
import { GLASS, type VoxelModel } from './voxel';

/** One geometry with three groups: 0 solid, 1 glow, 2 glass. */
const AO = [0.66, 0.8, 0.92, 1];

const linear = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  linear[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

interface Bucket { pos: number[]; nor: number[]; col: number[]; idx: number[] }
const bucket = (): Bucket => ({ pos: [], nor: [], col: [], idx: [] });

/**
 * Culls hidden faces, bakes corner occlusion, then greedily merges equal
 * neighbours. Faces only merge along directions in which their occlusion is
 * constant, so merging never changes the shading.
 */
export function meshVoxels(model: VoxelModel, origin: [number, number, number]): THREE.BufferGeometry {
  const { min, max } = model.bounds();
  const size = [max[0] - min[0] + 2, max[1] - min[1] + 2, max[2] - min[2] + 2];
  const grid = new Int32Array(size[0] * size[1] * size[2]);
  const stride = [1, size[0], size[0] * size[1]];
  model.each((x, y, z, c) => {
    grid[x - min[0] + 1 + (y - min[1] + 1) * stride[1] + (z - min[2] + 1) * stride[2]] = c;
  });
  const opaque = (i: number) => { const c = grid[i]; return c !== 0 && c >>> 24 !== GLASS; };
  const buckets = [bucket(), bucket(), bucket()];

  for (let axis = 0; axis < 3; axis++) {
    const u = (axis + 1) % 3, v = (axis + 2) % 3;
    const nu = size[u], nv = size[v];
    const color = new Int32Array(nu * nv), ao = new Uint8Array(nu * nv);

    for (const dir of [1, -1]) {
      for (let s = 1; s < size[axis] - 1; s++) {
        color.fill(0);
        let any = false;
        for (let b = 1; b < nv - 1; b++) for (let a = 1; a < nu - 1; a++) {
          const i = s * stride[axis] + a * stride[u] + b * stride[v];
          const c = grid[i];
          if (!c) continue;
          const n = i + dir * stride[axis];
          if (opaque(n) || (grid[n] && c >>> 24 === GLASS)) continue;
          any = true;
          color[a + b * nu] = c;
          let code = 0;
          for (let q = 0; q < 4; q++) {
            const du = q === 0 || q === 3 ? -1 : 1, dv = q < 2 ? -1 : 1;
            const s1 = opaque(n + du * stride[u]), s2 = opaque(n + dv * stride[v]);
            const corner = opaque(n + du * stride[u] + dv * stride[v]);
            code |= (s1 && s2 ? 0 : 3 - (+s1 + +s2 + +corner)) << (q * 2);
          }
          ao[a + b * nu] = code;
        }
        if (!any) continue;

        for (let b = 1; b < nv - 1; b++) for (let a = 1; a < nu - 1; a++) {
          const at = a + b * nu, c = color[at];
          if (!c) continue;
          const code = ao[at];
          const q0 = code & 3, q1 = (code >> 2) & 3, q2 = (code >> 4) & 3, q3 = (code >> 6) & 3;
          const same = (i: number) => color[i] === c && ao[i] === code;
          let w = 1, h = 1;
          if (q0 === q1 && q3 === q2) while (a + w < nu - 1 && same(at + w)) w++;
          if (q0 === q3 && q1 === q2) {
            grow: while (b + h < nv - 1) {
              for (let k = 0; k < w; k++) if (!same(at + k + h * nu)) break grow;
              h++;
            }
          }
          for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) color[at + k + j * nu] = 0;

          const out = buckets[(c >>> 24) - 1], base = out.pos.length / 3;
          const r = linear[(c >> 16) & 255], g = linear[(c >> 8) & 255], bl = linear[c & 255];
          const corners = [[a, b, q0], [a + w, b, q1], [a + w, b + h, q2], [a, b + h, q3]];
          for (const [pu, pv, q] of corners) {
            const p = [0, 0, 0];
            p[axis] = s + (dir > 0 ? 1 : 0); p[u] = pu; p[v] = pv;
            out.pos.push(p[0] - 1 + min[0] - origin[0], p[1] - 1 + min[1] - origin[1], p[2] - 1 + min[2] - origin[2]);
            out.nor.push(axis === 0 ? dir : 0, axis === 1 ? dir : 0, axis === 2 ? dir : 0);
            const f = c >>> 24 === 1 ? AO[q] : 1;
            out.col.push(r * f, g * f, bl * f);
          }
          // Flip the diagonal where needed so occlusion interpolates evenly.
          const tris = q0 + q2 > q1 + q3 ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0];
          if (dir < 0) tris.reverse();
          for (const t of tris) out.idx.push(base + t);
        }
      }
    }
  }

  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  const geometry = new THREE.BufferGeometry();
  buckets.forEach((b, material) => {
    if (!b.idx.length) return;
    const base = pos.length / 3;
    geometry.addGroup(idx.length, b.idx.length, material);
    for (const n of b.pos) pos.push(n);
    for (const n of b.nor) nor.push(n);
    for (const n of b.col) col.push(n);
    for (const n of b.idx) idx.push(n + base);
  });
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geometry.setIndex(idx);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}
