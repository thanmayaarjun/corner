import type { CameraId, FloorPattern, LightingId, ObjectMaterial, SkyId, WallPattern, WorldEnvironment } from '../types/world';

export interface Theme {
  id: string;
  name: string;
  background: string;
  leftWall: WorldEnvironment['leftWall'];
  rightWall: WorldEnvironment['rightWall'];
  floor: WorldEnvironment['floor'];
}

const theme = (id: string, name: string, background: string, l: [string, WallPattern], r: [string, WallPattern], f: [string, FloorPattern]): Theme => ({
  id, name, background, leftWall: { color: l[0], pattern: l[1] }, rightWall: { color: r[0], pattern: r[1] }, floor: { color: f[0], pattern: f[1] },
});

export const THEMES: Theme[] = [
  theme('clover', 'Clover Morning', '#a6c9dd', ['#f1e6d2', 'panel'], ['#f6ecd9', 'plain'], ['#c79b69', 'planks']),
  theme('sherbet', 'Sherbet', '#bfe0dc', ['#f7bfae', 'plain'], ['#fbdc9c', 'plain'], ['#f4eadb', 'checker']),
  theme('botanist', 'Botanist', '#dfe7ee', ['#e9e0cd', 'botanical'], ['#e9e0cd', 'botanical'], ['#d4ac7a', 'planks']),
  theme('ember', 'Ember', '#1d1416', ['#c8622f', 'plain'], ['#e0a441', 'plain'], ['#5e2f28', 'planks']),
  theme('midnight', 'Midnight', '#2a2140', ['#2f4a3c', 'panel'], ['#45304f', 'plain'], ['#2f2c3b', 'planks']),
  theme('rosewater', 'Rosewater', '#6b3036', ['#efae94', 'plain'], ['#f3bb9f', 'stripes'], ['#dd9a72', 'planks']),
  theme('workshop', 'Workshop', '#cfcac6', ['#eeeae2', 'dots'], ['#f6f2ea', 'dots'], ['#6a4434', 'planks']),
  theme('pool', 'Pool Tile', '#4a86b8', ['#e9f3f5', 'tiles'], ['#f7c9d3', 'tiles'], ['#dfe9ee', 'tiles']),
  theme('meadow', 'Meadow', '#a8d6cf', ['#dfeccb', 'plain'], ['#e9f1d6', 'plain'], ['#7fb35a', 'grass']),
  theme('slate', 'Slate', '#4a4858', ['#a4a3b2', 'plain'], ['#d9d4da', 'plain'], ['#e39a35', 'plain']),
];

export const LIGHTING: { id: LightingId; name: string }[] = [
  { id: 'bright', name: 'Bright' },
  { id: 'golden', name: 'Golden hour' },
  { id: 'overcast', name: 'Overcast' },
  { id: 'dusk', name: 'Dusk' },
  { id: 'night', name: 'Night' },
];

export const CAMERAS: { id: CameraId; name: string }[] = [
  { id: 'standard', name: 'Standard' },
  { id: 'wide', name: 'Wide lens' },
  { id: 'low', name: 'Low angle' },
  { id: 'top', name: 'Top down' },
];

export const SKIES: { id: SkyId; name: string }[] = [
  { id: 'plain', name: 'Plain' },
  { id: 'clouds', name: 'Clouds' },
  { id: 'stars', name: 'Stars' },
  { id: 'sunset', name: 'Sunset' },
];

export const PLAIN_MATERIAL: ObjectMaterial = { roughness: 1, metalness: 0, opacity: 1, glow: 0 };
/** Starting points for the finish sliders. */
export const FINISHES: { id: string; name: string; material: ObjectMaterial }[] = [
  { id: 'matte', name: 'Matte', material: PLAIN_MATERIAL },
  { id: 'satin', name: 'Satin', material: { roughness: 0.45, metalness: 0, opacity: 1, glow: 0 } },
  { id: 'glazed', name: 'Glazed', material: { roughness: 0.1, metalness: 0, opacity: 1, glow: 0 } },
  { id: 'brushed', name: 'Brushed metal', material: { roughness: 0.45, metalness: 1, opacity: 1, glow: 0 } },
  { id: 'polished', name: 'Polished metal', material: { roughness: 0.12, metalness: 1, opacity: 1, glow: 0 } },
  { id: 'glass', name: 'Glass', material: { roughness: 0.05, metalness: 0, opacity: 0.35, glow: 0 } },
  { id: 'glowing', name: 'Glowing', material: { roughness: 0.8, metalness: 0, opacity: 1, glow: 1 } },
];

export const WALL_PATTERNS: WallPattern[] = ['plain', 'stripes', 'panel', 'tiles', 'dots', 'brick', 'botanical'];
export const FLOOR_PATTERNS: FloorPattern[] = ['plain', 'planks', 'checker', 'tiles', 'grass'];

export function environmentFromTheme(id: string, extra: Partial<WorldEnvironment> = {}): WorldEnvironment {
  const t = THEMES.find((x) => x.id === id) ?? THEMES[0];
  return {
    themeId: t.id, background: t.background, leftWall: { ...t.leftWall }, rightWall: { ...t.rightWall }, floor: { ...t.floor },
    lighting: 'bright', camera: 'standard', showWalls: true, grid: { visible: false, size: 8 }, ...extra,
  };
}
