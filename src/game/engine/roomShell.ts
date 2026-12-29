import type * as THREE from 'three';
import type { FloorSurface, WallSurface, WorldEnvironment } from '@/shared/types/world';
import { meshVoxels } from '../objects/mesher';
import { hash, hex, mix, shade, VoxelModel } from '../objects/voxel';

/** Half the interior width, wall height and wall thickness, in voxels. */
export const HALF = 48, WALL_H = 76, THICK = 4;
const CORNER = 10;
const ORIGIN: [number, number, number] = [0, 0, 0];
const SPRIG = ['   x   ', '  xox  ', ' x x x ', '  xx   ', ' x x x ', '   x   ', '   x   '];

function wallPaint({ color, pattern }: WallSurface) {
  const c = hex(color);
  return (u: number, y: number): number => {
    switch (pattern) {
      case 'stripes': return Math.floor((u + 96) / 6) % 2 ? shade(c, 0.95) : c;
      case 'panel': return y < 24 ? ((u + 96) % 7 === 0 && y > 4 && y < 21 ? shade(c, 0.86) : mix(c, 0xffffff, 0.22)) : y < 26 ? mix(c, 0xffffff, 0.45) : c;
      case 'tiles': return (u + 96) % 8 === 0 || y % 8 === 0 ? mix(c, 0xffffff, 0.55) : shade(c, 0.97 + hash((u + 96) >> 3, y >> 3) * 0.05);
      case 'dots': return (u + 96) % 4 === 0 && y % 4 === 0 ? shade(c, 0.9) : c;
      case 'brick': { const r = Math.floor(y / 5), o = r % 2 ? 6 : 0; return y % 5 === 4 || (u + 96 + o) % 12 === 11 ? shade(c, 0.82) : shade(c, 0.95 + Math.floor(hash(Math.floor((u + 96 + o) / 12), r) * 3) * 0.05); }
      case 'botanical': {
        const row = Math.floor(y / 13), uu = u + 96 + (row % 2 ? 8 : 0), s = SPRIG[6 - (y % 13)]?.[uu % 16];
        return s === 'x' ? mix(c, 0x6f8f7a, 0.5) : s === 'o' ? mix(c, 0xb9907a, 0.5) : c;
      }
      default: return c;
    }
  };
}

function floorPaint({ color, pattern }: FloorSurface) {
  const c = hex(color);
  return (x: number, z: number): number => {
    const a = x + 96, b = z + 96;
    switch (pattern) {
      case 'planks': { const row = Math.floor(b / 7), o = Math.floor(hash(row, 5) * 24), plank = Math.floor((a + o) / 28); return b % 7 === 6 || (a + o) % 28 === 0 ? shade(c, 0.86) : shade(c, 0.94 + Math.floor(hash(plank, row) * 4) * 0.035 + (hash(a >> 3, b) > 0.86 ? -0.035 : 0)); }
      case 'checker': return ((a >> 3) + (b >> 3)) % 2 ? c : shade(c, 0.76);
      case 'tiles': return a % 12 === 0 || b % 12 === 0 ? shade(c, 0.83) : shade(c, 0.97 + Math.floor(hash(Math.floor(a / 12), Math.floor(b / 12)) * 3) * 0.03);
      case 'grass': return hash(x, z, 9) > 0.988 ? 0xf8efc8 : shade(c, 0.93 + Math.floor(hash(x >> 1, z >> 1) * 4) * 0.045);
      default: return c;
    }
  };
}

const cutCorner = (a: number, b: number) => a > 0 && b > 0 && a * a + b * b > CORNER * CORNER;

export type ShellPart = 'floor' | 'left' | 'right';

/** Changes only when that part needs rebuilding. */
export const shellKey = (part: ShellPart, e: WorldEnvironment) =>
  part === 'floor' ? `${e.floor.color}${e.floor.pattern}${e.showWalls}` : part === 'left' ? `${e.leftWall.color}${e.leftWall.pattern}` : `${e.rightWall.color}${e.rightWall.pattern}`;

export function buildShell(part: ShellPart, e: WorldEnvironment): THREE.BufferGeometry {
  const m = new VoxelModel();
  if (part === 'floor') {
    const paint = floorPaint(e.floor), base = hex(e.floor.color), grass = e.floor.pattern === 'grass';
    const start = e.showWalls ? -HALF - THICK : -HALF;
    const depth = grass ? 9 : 5;
    for (let x = start; x < HALF; x++) for (let z = start; z < HALF; z++) {
      const ox = Math.abs(x + 0.5) - (HALF - CORNER), oz = Math.abs(z + 0.5) - (HALF - CORNER);
      if (cutCorner(ox, oz) && (!e.showWalls || (x > 0 && z > 0))) continue;
      // Only the skin is ever visible, so skip the interior voxels.
      const rim = x === start || z === start || x > HALF - CORNER || z > HALF - CORNER || x < start + CORNER || z < start + CORNER;
      m.set(x, -1, z, paint(x, z));
      for (let y = 2; y <= depth; y++) if (rim || y === depth) {
        m.set(x, -y, z, grass ? (y < 3 + hash(x >> 1, z >> 1) * 2 ? shade(base, 0.85) : shade(0x8a5f43, 0.88 + hash(x >> 1, y >> 1, z >> 1) * 0.2)) : shade(base, e.floor.pattern === 'planks' ? 0.8 + hash(x + z, 3) * 0.08 : 0.84));
      }
    }
  } else {
    const surface = part === 'left' ? e.leftWall : e.rightWall;
    const paint = wallPaint(surface), trim = mix(hex(surface.color), 0xffffff, 0.35), skirting = mix(hex(surface.color), 0xffffff, 0.5);
    const from = part === 'left' ? -HALF - THICK : -HALF;
    for (let u = from; u < HALF; u++) for (let y = 0; y < WALL_H + THICK; y++) {
      if (cutCorner(u + 0.5 - (HALF - CORNER), y + 0.5 - (WALL_H + THICK - CORNER))) continue;
      for (let t = 0; t < THICK; t++) {
        const inner = t === THICK - 1;
        const c = inner ? (y < 4 && surface.pattern !== 'tiles' && surface.pattern !== 'brick' ? skirting : paint(u, y)) : trim;
        if (part === 'left') m.set(-HALF - THICK + t, y, u, c); else m.set(u, y, -HALF - THICK + t, c);
      }
    }
  }
  return meshVoxels(m, ORIGIN);
}
