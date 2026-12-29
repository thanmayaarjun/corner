import type * as THREE from 'three';
import { HALF } from '../engine/roomShell';

/**
 * Solid space for the walking character: a grid of one-voxel cells filled from
 * the real models, so archways, table legs and stairs work without any setup.
 */
const SPAN = 64, SIZE = SPAN * 2, TALL = 96;
/** The character's size, and how high a step it can climb. */
export const RADIUS = 4.5, BODY = 28, STEP = 9;
const CORNER = 10;

const FOOT: [number, number][] = [];
for (let x = -5; x < 5; x++) for (let z = -5; z < 5; z++) if (Math.hypot(x + 0.5, z + 0.5) <= RADIUS) FOOT.push([x, z]);

export class Solids {
  /** How many objects fill each cell, so removing one never opens a hole in another. */
  private cells = new Uint16Array(SIZE * SIZE * TALL);
  /** Cells that can't be stood on. Foliage bulges a voxel at a time, which would otherwise be a staircase. */
  private slippery = new Uint16Array(SIZE * SIZE * TALL);
  private owned = new Map<string, { list: Int32Array; slippery: boolean }>();

  constructor(private walls: boolean) {}

  set(id: string, points: Float32Array, matrix: THREE.Matrix4, slippery = false) {
    this.remove(id);
    const e = matrix.elements, found = new Set<number>();
    // Enlarged voxels cover several cells.
    const grow = Math.min(6, Math.max(1, Math.ceil(Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])) - 0.01)));
    for (let i = 0; i < points.length; i += 3) {
      for (let a = 0; a < grow; a++) for (let b = 0; b < grow; b++) for (let c = 0; c < grow; c++) {
        const px = points[i] + (a + 0.5) / grow - 0.5, py = points[i + 1] + (b + 0.5) / grow - 0.5, pz = points[i + 2] + (c + 0.5) / grow - 0.5;
        const x = Math.floor(e[0] * px + e[4] * py + e[8] * pz + e[12] + 1e-4) + SPAN;
        const y = Math.floor(e[1] * px + e[5] * py + e[9] * pz + e[13] + 1e-4);
        const z = Math.floor(e[2] * px + e[6] * py + e[10] * pz + e[14] + 1e-4) + SPAN;
        if (x >= 0 && x < SIZE && z >= 0 && z < SIZE && y >= 0 && y < TALL) found.add((x * SIZE + z) * TALL + y);
      }
    }
    const list = Int32Array.from(found);
    for (const i of list) { this.cells[i]++; if (slippery) this.slippery[i]++; }
    this.owned.set(id, { list, slippery });
  }

  remove(id: string) {
    const owned = this.owned.get(id);
    if (!owned) return;
    for (const i of owned.list) { this.cells[i]--; if (owned.slippery) this.slippery[i]--; }
    this.owned.delete(id);
  }

  /** Whether this spot is on the floor and not inside a wall. */
  private inRoom(x: number, z: number) {
    const edge = HALF - RADIUS;
    if (Math.abs(x) > edge || Math.abs(z) > edge) return false;
    const cx = Math.abs(x) - (HALF - CORNER), cz = Math.abs(z) - (HALF - CORNER);
    return !(cx > 0 && cz > 0 && Math.hypot(cx, cz) > CORNER - RADIUS + 1 && (!this.walls || (x > 0 && z > 0)));
  }

  /** Highest surface within one step of `y` under the character. */
  ground(x: number, z: number, y: number) {
    let top = 0;
    const from = Math.min(TALL, Math.floor(y + STEP));
    for (const [fx, fz] of FOOT) {
      const column = this.column(x + fx + 0.5, z + fz + 0.5);
      if (column < 0) continue;
      for (let h = from; h > top; h--) if (this.cells[column + h - 1]) { top = h; break; }
    }
    return top;
  }

  /** The height to stand at, or null when something is in the way. */
  stand(x: number, z: number, y: number): number | null {
    if (!this.inRoom(x, z)) return null;
    const ground = this.ground(x, z, y), low = Math.ceil(ground), high = Math.min(TALL, Math.floor(Math.max(ground, y) + BODY));
    for (const [fx, fz] of FOOT) {
      const column = this.column(x + fx + 0.5, z + fz + 0.5);
      if (column < 0) continue;
      if (low > 0 && this.slippery[column + low - 1]) return null;
      for (let h = low; h < high; h++) if (this.cells[column + h]) return null;
    }
    return ground;
  }

  private column(x: number, z: number) {
    const i = Math.floor(x) + SPAN, k = Math.floor(z) + SPAN;
    return i >= 0 && i < SIZE && k >= 0 && k < SIZE ? (i * SIZE + k) * TALL : -1;
  }

  /** A walkable route to the reachable place that scores lowest, as corner points. */
  route(from: { x: number; y: number; z: number }, score: (x: number, y: number, z: number) => number, avoid?: (x: number, z: number) => boolean): { path: { x: number; z: number }[]; score: number } {
    const GAP = 2, N = 45, at = (i: number) => (i - 22) * GAP;
    interface Node { x: number; z: number; y: number; cost: number; back?: Node; done?: boolean }
    const nodes = new Map<number, Node>();
    // Places still to look at, filed by how far away they are.
    const open: Node[][] = [], file = (n: Node) => { (open[Math.floor(n.cost)] ??= []).push(n); };
    const start: Node = { x: from.x, z: from.z, y: from.y, cost: 0 };
    let best = start, bestScore = score(from.x, from.y, from.z);
    const visit = (i: number, k: number, back: Node) => {
      if (i < 0 || k < 0 || i >= N || k >= N) return;
      const known = nodes.get(i * N + k), x = at(i), z = at(k), cost = back.cost + Math.hypot(x - back.x, z - back.z);
      if (known?.done || (known && known.cost <= cost)) return;
      const y = this.walk(back, { x, z }, avoid);
      if (y === null) return;
      const node = known ?? { x, z, y, cost };
      Object.assign(node, { y, cost, back });
      nodes.set(i * N + k, node); file(node);
    };
    const near = (v: number) => Math.round(v / GAP) + 22;
    for (let i = near(from.x) - 1; i <= near(from.x) + 1; i++) for (let k = near(from.z) - 1; k <= near(from.z) + 1; k++) visit(i, k, start);
    for (let far = 0; far < open.length; far++) while (open[far]?.length) {
      const node = open[far].pop()!;
      if (node.done) continue;
      node.done = true;
      // Among equally good places, prefer the nearest one.
      const s = score(node.x, node.y, node.z);
      if (s < bestScore - 0.01) { best = node; bestScore = s; }
      const i = near(node.x), k = near(node.z);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) visit(i + a, k + b, node);
    }
    const steps: Node[] = [];
    for (let n: Node | undefined = best; n; n = n.back) steps.unshift(n);
    // Cut corners wherever a straight walk works too.
    const path: { x: number; z: number }[] = [];
    for (let i = 0; i < steps.length - 1;) {
      let j = steps.length - 1;
      while (j > i + 1 && this.walk(steps[i], steps[j], avoid) !== steps[j].y) j--;
      path.push({ x: steps[j].x, z: steps[j].z });
      i = j;
    }
    return { path, score: bestScore };
  }

  /** Height after walking straight there, or null if something blocks the way. */
  private walk(from: { x: number; y: number; z: number }, to: { x: number; z: number }, avoid?: (x: number, z: number) => boolean): number | null {
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z)));
    let y = from.y;
    for (let i = 1; i <= steps; i++) {
      const x = from.x + ((to.x - from.x) * i) / steps, z = from.z + ((to.z - from.z) * i) / steps, next = this.stand(x, z, y);
      if (next === null || avoid?.(x, z)) return null;
      y = next;
    }
    return y;
  }
}
