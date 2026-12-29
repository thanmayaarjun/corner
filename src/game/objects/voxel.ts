/**
 * Voxel modelling kit. Assets are small functions that draw into a VoxelModel;
 * nothing here depends on Three.js.
 *
 * A stored voxel is `kind << 24 | rgb`. A plain 0xRRGGBB number means solid.
 */
export const SOLID = 1;
export const GLOW = 2;
export const GLASS = 3;

export type Paint = number | ((x: number, y: number, z: number) => number);

export const glow = (rgb: number) => (GLOW << 24) | rgb;
export const glass = (rgb: number) => (GLASS << 24) | rgb;

/** Deterministic 0..1 noise, so models look identical on every load. */
export function hash(x: number, y = 0, z = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647 ^ 0x5bd1e995);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const clamp = (n: number) => (n < 0 ? 0 : n > 255 ? 255 : Math.round(n));

export function shade(rgb: number, f: number): number {
  const kind = rgb & 0xff000000;
  return kind | (clamp(((rgb >> 16) & 255) * f) << 16) | (clamp(((rgb >> 8) & 255) * f) << 8) | clamp((rgb & 255) * f);
}

export function mix(a: number, b: number, t: number): number {
  const ch = (s: number) => clamp(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

export const hex = (css: string) => parseInt(css.slice(1), 16);

/** Wood grain running along an axis, with quantised steps so faces still merge. */
export function wood(rgb: number, axis: 'x' | 'y' | 'z' = 'x'): Paint {
  return (x, y, z) => {
    const [along, a, b] = axis === 'x' ? [x, y, z] : axis === 'y' ? [y, x, z] : [z, x, y];
    const n = hash(Math.floor(along / 7) + a * 3, a, b);
    return shade(rgb, n > 0.8 ? 0.9 : n < 0.15 ? 1.07 : 1);
  };
}

/** Speckled organic surface: leaves, stone, fabric. */
export const speckle = (colors: number[]): Paint => (x, y, z) =>
  colors[Math.floor(hash(x, y, z) * colors.length)];

export class VoxelModel {
  readonly voxels = new Map<number, number>();

  private key(x: number, y: number, z: number) {
    return ((x + 512) << 20) | ((y + 512) << 10) | (z + 512);
  }

  get(x: number, y: number, z: number) {
    return this.voxels.get(this.key(x, y, z)) ?? 0;
  }

  set(x: number, y: number, z: number, paint: Paint) {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    const c = typeof paint === 'function' ? paint(x, y, z) : paint;
    this.voxels.set(this.key(x, y, z), c >>> 24 === 0 ? (SOLID << 24) | c : c);
    return this;
  }

  remove(x: number, y: number, z: number, w = 1, h = 1, d = 1) {
    for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) for (let k = z; k < z + d; k++) this.voxels.delete(this.key(i, j, k));
    return this;
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, paint: Paint) {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, paint);
    return this;
  }

  /** Box with chipped edges; reads as soft furnishings. */
  soft(x: number, y: number, z: number, w: number, h: number, d: number, paint: Paint) {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) {
      const ends = +(i === 0 || i === w - 1) + +(j === 0 || j === h - 1) + +(k === 0 || k === d - 1);
      if (ends < 2) this.set(x + i, y + j, z + k, paint);
    }
    return this;
  }

  ball(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, paint: Paint) {
    for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let z = Math.ceil(cz - rz); z <= cz + rz; z++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1.02) this.set(x, y, z, paint);
    }
    return this;
  }

  /** Upright cylinder; pass r2 to taper toward the top. */
  tube(cx: number, y: number, cz: number, r: number, h: number, paint: Paint, r2 = r) {
    for (let j = 0; j < h; j++) {
      const rr = r + (r2 - r) * (h > 1 ? j / (h - 1) : 0);
      for (let x = Math.ceil(cx - rr); x <= cx + rr; x++) for (let z = Math.ceil(cz - rr); z <= cz + rr; z++) {
        if ((x - cx) ** 2 + (z - cz) ** 2 <= rr * rr + 0.4) this.set(x, y + j, z, paint);
      }
    }
    return this;
  }

  line(a: [number, number, number], b: [number, number, number], paint: Paint) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]), 1);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      this.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, paint);
    }
    return this;
  }

  /** Pixel art. Rows read top to bottom; spaces are empty. */
  sprite(x: number, y: number, z: number, rows: string[], palette: Record<string, number>, plane: 'front' | 'floor' = 'front') {
    rows.forEach((row, r) => [...row].forEach((ch, i) => {
      const c = palette[ch];
      if (c === undefined) return;
      if (plane === 'front') this.set(x + i, y + rows.length - 1 - r, z, c);
      else this.set(x + i, y, z + r, c);
    }));
    return this;
  }

  /** Stamps another model in, offset. */
  add(other: VoxelModel, dx: number, dy: number, dz: number) {
    other.each((x, y, z, c) => this.set(x + dx, y + dy, z + dz, c));
    return this;
  }

  each(fn: (x: number, y: number, z: number, c: number) => void) {
    for (const [k, c] of this.voxels) fn(((k >>> 20) & 1023) - 512, ((k >>> 10) & 1023) - 512, (k & 1023) - 512, c);
  }

  bounds() {
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    this.each((x, y, z) => {
      min[0] = Math.min(min[0], x); min[1] = Math.min(min[1], y); min[2] = Math.min(min[2], z);
      max[0] = Math.max(max[0], x + 1); max[1] = Math.max(max[1], y + 1); max[2] = Math.max(max[2], z + 1);
    });
    return { min: min as [number, number, number], max: max as [number, number, number] };
  }
}
