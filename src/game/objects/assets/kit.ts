import type { AssetDef, FurnitureGroup } from '../types';
import { shade, type Paint, type VoxelModel } from '../voxel';

type Extra = Partial<Pick<AssetDef, 'mount' | 'light' | 'holds' | 'moving'>>;
/** Shorthand for a file full of furniture. */
export const piece = (group: FurnitureGroup) => (id: string, name: string, tags: string, colors: Record<string, string>, build: AssetDef['build'], extra: Extra = {}): AssetDef =>
  ({ id, name, category: 'Furniture', group, tags, mount: 'floor', colors, build, ...extra });

/** Four legs. `w` and `d` are measured to the outside of the legs. */
export function feet(m: VoxelModel, x: number, z: number, w: number, d: number, h: number, paint: Paint, t = 2) {
  for (const i of [x, x + w - t]) for (const k of [z, z + d - t]) m.box(i, 0, k, t, h, t, paint);
  return m;
}

/** Buttoned upholstery. */
export const tufted = (rgb: number): Paint => (x, y) => { const row = Math.floor(y / 4); return y % 4 === 1 && (x + (row % 2) * 3 + 60) % 6 === 0 ? shade(rgb, 0.6) : (x + y + 60) % 6 === 0 || (x - y + 120) % 6 === 0 ? shade(rgb, 0.93) : rgb; };

/** A drawer or door front, raised by one, with a centred handle. */
export function front(m: VoxelModel, x: number, y: number, z: number, w: number, h: number, paint: Paint, handle: number, pull: 'wide' | 'knob' | 'left' | 'right' = 'wide') {
  m.box(x, y, z, w, h, 1, paint);
  const mid = x + Math.floor(w / 2);
  if (pull === 'wide') m.box(mid - 2, y + Math.floor(h / 2), z + 1, 4, 1, 1, handle);
  else if (pull === 'knob') m.box(mid - 1, y + Math.floor(h / 2), z + 1, 2, 1, 1, handle);
  else m.box(pull === 'left' ? x + 1 : x + w - 2, y + Math.floor(h / 2) - 2, z + 1, 1, 4, 1, handle);
  return m;
}
