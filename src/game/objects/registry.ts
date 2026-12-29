import type * as THREE from 'three';
import type { AssetCategory, AssetDef } from './types';
import { architecture } from './assets/architecture';
import { bedsAndTables } from './assets/bedsAndTables';
import { curios } from './assets/curios';
import { decor } from './assets/decor';
import { furniture } from './assets/furniture';
import { home } from './assets/home';
import { interactive } from './assets/interactive';
import { kitchenAndBath } from './assets/kitchenAndBath';
import { leisure } from './assets/leisure';
import { mechanisms } from './assets/mechanisms';
import { nature } from './assets/nature';
import { outdoors } from './assets/outdoors';
import { seating } from './assets/seating';
import { shapes } from './assets/shapes';
import { storage } from './assets/storage';
import { meshVoxels } from './mesher';
import { hex, VoxelModel } from './voxel';

export const ASSET_CATEGORIES: AssetCategory[] = ['Furniture', 'Decor', 'Nature', 'Architecture', 'Interactive', 'Shapes'];
export const ASSETS: AssetDef[] = ASSET_CATEGORIES.flatMap((category) =>
  [...furniture, ...home, ...seating, ...bedsAndTables, ...storage, ...kitchenAndBath, ...leisure, ...decor, ...curios, ...nature, ...architecture, ...outdoors, ...interactive, ...mechanisms, ...shapes].filter((a) => a.category === category));
const byId = new Map(ASSETS.map((a) => [a.id, a]));
export const getAsset = (id: string) => byId.get(id);

/** Geometry is shared by every object with the same asset and colours. */
interface CacheEntry { geometry: THREE.BufferGeometry; users: number; keep: boolean }
const cache = new Map<string, CacheEntry>();
const colorsOf = (def: AssetDef, overrides: Record<string, string> = {}) => Object.keys(def.colors).map((k) => overrides[k] ?? def.colors[k]);
export const geometryKey = (def: AssetDef, overrides?: Record<string, string>) => `${def.id}|${colorsOf(def, overrides).join()}`;

function drawAsset(def: AssetDef, overrides?: Record<string, string>) {
  const values = colorsOf(def, overrides), colors = Object.fromEntries(Object.keys(def.colors).map((k, i) => [k, hex(values[i])]));
  const rest = new VoxelModel(), part = def.moving && new VoxelModel();
  def.build(rest, colors);
  if (part) def.moving!.build(part, colors);
  return { rest, part };
}
function originOf(def: AssetDef, whole: VoxelModel): Origin {
  const { min, max } = whole.bounds();
  return [Math.round((min[0] + max[0]) / 2), min[1], def.mount === 'wall' ? min[2] : Math.round((min[2] + max[2]) / 2)];
}
type Origin = [number, number, number];

/** An asset with its moving part kept separate, for Play. The caller owns both geometries. */
export function splitAsset(def: AssetDef, overrides?: Record<string, string>) {
  const { rest, part } = drawAsset(def, overrides);
  if (!part) return undefined;
  const origin = originOf(def, new VoxelModel().add(rest, 0, 0, 0).add(part, 0, 0, 0)), { pivot } = def.moving!;
  return { rest: meshVoxels(rest, origin), part: meshVoxels(part, pivot), at: pivot.map((p, i) => p - origin[i]) as Origin };
}

/** Centres of an asset's voxels around its own origin, for collisions. `part` is relative to its pivot. */
export interface AssetVoxels { rest: Float32Array; part?: { points: Float32Array; at: Origin } }
export function assetVoxels(def: AssetDef): AssetVoxels {
  const { rest, part } = drawAsset(def);
  const origin = originOf(def, part ? new VoxelModel().add(rest, 0, 0, 0).add(part, 0, 0, 0) : rest);
  const points = (m: VoxelModel, from: Origin) => { const out = new Float32Array(m.voxels.size * 3); let i = 0; m.each((x, y, z) => { out[i++] = x + 0.5 - from[0]; out[i++] = y + 0.5 - from[1]; out[i++] = z + 0.5 - from[2]; }); return out; };
  return { rest: points(rest, origin), ...(part && { part: { points: points(part, def.moving!.pivot), at: def.moving!.pivot.map((p, i) => p - origin[i]) as Origin } }) };
}

function entryFor(def: AssetDef, overrides?: Record<string, string>): CacheEntry {
  const key = geometryKey(def, overrides);
  let entry = cache.get(key);
  if (!entry) {
    const { rest, part } = drawAsset(def, overrides);
    if (part) rest.add(part, 0, 0, 0);
    const geometry = meshVoxels(rest, originOf(def, rest));
    entry = { geometry, users: 0, keep: key === geometryKey(def) };
    cache.set(key, entry);
  }
  return entry;
}

/** For measuring or one-off drawing. Use acquire/release for anything kept in a scene. */
export const assetGeometry = (def: AssetDef, overrides?: Record<string, string>) => entryFor(def, overrides).geometry;

export function acquireGeometry(def: AssetDef, overrides?: Record<string, string>) {
  const entry = entryFor(def, overrides);
  entry.users++;
  return { key: geometryKey(def, overrides), geometry: entry.geometry };
}

/** Recoloured geometry is freed with its last user, so dragging a colour picker can't pile up meshes. */
export function releaseGeometry(key: string) {
  const entry = cache.get(key);
  if (entry && --entry.users <= 0 && !entry.keep) { entry.geometry.dispose(); cache.delete(key); }
}

/** Frees all cached geometry. Called when the last engine shuts down. */
export function disposeAssetCache() {
  for (const { geometry } of cache.values()) geometry.dispose();
  cache.clear();
}
