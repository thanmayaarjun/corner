import type { AssetDef } from '../types';
import { glow, hash, mix, shade, wood, type Paint, type VoxelModel } from '../voxel';

type Sky = (u: number, v: number) => number;
const daySky: Sky = (u, v) => {
  const puff = (cu: number, cv: number, r: number) => v > cv - r * 0.35 && ((u - cu) / 1.5) ** 2 + (v - cv) ** 2 < r * r;
  const cloud = puff(0.24, 0.72, 0.075) || puff(0.33, 0.74, 0.09) || puff(0.7, 0.5, 0.06) || puff(0.78, 0.52, 0.075);
  return glow(v < 0.16 + Math.abs(Math.sin(u * 14)) * 0.07 ? 0x7fae78 : cloud ? 0xf8fcff : mix(0xcfe8f6, 0x8fc4ea, v));
};
const nightSky: Sky = (u, v) => {
  const x = Math.floor(u * 40), y = Math.floor(v * 40);
  const roof = 0.14 + Math.floor(hash(Math.floor(u * 7), 3) * 4) * 0.07;
  if (v < roof) return glow(hash(x >> 1, y >> 1) > 0.8 ? 0xf3b95c : 0x141a30);
  return glow(hash(x, y, 8) > 0.965 ? 0xf4f1cf : mix(0x33457f, 0x18204a, v));
};

function windowPane(m: VoxelModel, w: number, h: number, frame: number, cols: number, rows: number, sky: Sky) {
  m.box(0, 0, 0, w, h, 1, (x, y) => sky(x / w, y / h));
  m.box(0, 0, 0, 2, h, 3, frame).box(w - 2, 0, 0, 2, h, 3, frame).box(0, h - 2, 0, w, 2, 3, frame).box(-2, -1, 0, w + 4, 2, 5, frame);
  for (let i = 1; i < cols; i++) m.box(Math.round((i * w) / cols) - 1, 0, 0, 2, h, 2, frame);
  for (let i = 1; i < rows; i++) m.box(0, Math.round((i * h) / rows), 0, w, 1, 2, frame);
}

function archedWindow(m: VoxelModel, frame: number, sky: Sky) {
  for (let x = 0; x < 26; x++) for (let y = 0; y < 50; y++) {
    const dy = y - 36, d = dy > 0 ? Math.hypot(x - 12.5, dy) : Math.abs(x - 12.5);
    if (d > 13) continue;
    const edge = d > 11 || y < 2 || Math.abs(x - 12.5) < 1 || y === 18 || y === 35;
    if (edge) m.box(x, y, 0, 1, 1, d > 11 ? 3 : 2, frame); else m.set(x, y, 0, sky(x / 26, y / 50));
  }
  m.box(-1, 0, 0, 28, 2, 5, frame);
}

/** What shows behind an open door on a wall: a corridor, drawn in perspective. */
const hallway = (middle: number, w: number, h: number): Paint => (x, y) => {
  const side = Math.abs(x + 0.5 - middle) / (w / 2), up = y / h;
  if (side < 0.42 && up > 0.17 && up < 0.76) return up > 0.62 || side > 0.34 ? 0x3a3346 : 0x4a4157;
  if (up < 0.17 && side < 0.42 + (0.17 - up) * 3.4) return Math.floor(x / 2) % 2 ? 0x6b4a3a : 0x5f4134;
  return up > 0.76 + (side - 0.42) * 0.4 ? 0x1f1b28 : 0x2b2636;
};

export const architecture: AssetDef[] = [
  {
    id: 'window-day', name: 'Sunny Window', category: 'Architecture', tags: 'glass view sky', mount: 'wall', colors: { frame: '#f6f1e6' },
    build: (m, c) => windowPane(m, 34, 36, c.frame, 2, 2, daySky),
  },
  {
    id: 'window-night', name: 'City Window', category: 'Architecture', tags: 'glass view night skyline', mount: 'wall', colors: { frame: '#4b2f2a' },
    build: (m, c) => windowPane(m, 40, 34, c.frame, 3, 1, nightSky),
  },
  {
    id: 'window-arch', name: 'Arched Window', category: 'Architecture', tags: 'glass view cathedral', mount: 'wall', colors: { frame: '#e9e2d2' },
    build: (m, c) => archedWindow(m, c.frame, daySky),
  },
  {
    id: 'window-arch-night', name: 'Arched Night Window', category: 'Architecture', tags: 'glass view cathedral stars', mount: 'wall', colors: { frame: '#a9a4b8' },
    build: (m, c) => archedWindow(m, c.frame, nightSky),
  },
  {
    id: 'door-panel', name: 'Panel Door', category: 'Architecture', tags: 'entrance exit', mount: 'wall', grounded: true, colors: { door: '#f4eee2', knob: '#d9a441' },
    build(m, c) {
      m.box(-2, 0, 0, 30, 54, 2, shade(c.door, 0.97)).box(-3, 53, 0, 32, 2, 3, c.door).remove(0, 0, 1, 26, 51, 1).box(0, 0, 0, 26, 51, 1, hallway(13, 26, 51));
    },
    moving: {
      pivot: [0, 0, 2], turn: [0, -105, 0],
      build(m, c) {
        m.box(0, 0, 1, 26, 51, 2, c.door);
        for (const [y, h] of [[4, 14], [22, 25]]) m.box(4, y, 3, 18, h, 1, shade(c.door, 0.9)).box(6, y + 2, 3, 14, h - 4, 1, c.door);
        m.box(22, 19, 3, 2, 4, 1, shade(c.knob, 0.8)).box(20, 21, 4, 4, 1, 1, c.knob);
      },
    },
  },
  {
    id: 'door-arch', name: 'Arched Door', category: 'Architecture', tags: 'entrance medieval wood', mount: 'wall', grounded: true, colors: { door: '#6a4029', frame: '#8f8375', knob: '#d9a441' },
    build(m, c) {
      for (let x = -3; x < 29; x++) for (let y = 0; y < 56; y++) {
        const dy = y - 38, d = dy > 0 ? Math.hypot(x - 12.5, dy) : Math.abs(x - 12.5);
        if (d <= 13) m.set(x, y, 0, hallway(12.5, 26, 52));
        else if (d <= 16) m.box(x, y, 0, 1, 1, 3, shade(c.frame, 0.88 + hash(Math.floor(x / 3), Math.floor(y / 4)) * 0.2));
      }
    },
    moving: {
      pivot: [0, 0, 1], turn: [0, -105, 0],
      build(m, c) {
        for (let x = 0; x < 26; x++) for (let y = 0; y < 52; y++) if ((y > 38 ? Math.hypot(x - 12.5, y - 38) : Math.abs(x - 12.5)) <= 13) m.set(x, y, 1, x % 5 === 0 ? shade(c.door, 0.75) : shade(c.door, 0.95 + hash(x, y >> 3) * 0.12));
        for (const y of [10, 34]) m.box(0, y, 2, 20, 2, 1, 0x2f2a2a);
        m.box(21, 21, 2, 2, 3, 2, c.knob);
      },
    },
  },
  {
    id: 'stairs', name: 'Wooden Stairs', category: 'Architecture', tags: 'steps climb', mount: 'floor', colors: { wood: '#b98050', risers: '#efe7d8' },
    build(m, c) { for (let i = 0; i < 9; i++) m.box(0, 0, 45 - i * 5, 22, i * 4 + 3, 5, c.risers).box(-1, i * 4 + 3, 44 - i * 5, 24, 1, 7, wood(c.wood, 'x')); },
  },
  {
    id: 'platform', name: 'Raised Platform', category: 'Architecture', tags: 'stage deck floor', mount: 'floor', colors: { top: '#c79a68', sides: '#8d6242' },
    build(m, c) { m.box(0, 0, 0, 40, 7, 32, wood(c.sides, 'x')).box(-1, 7, -1, 42, 1, 34, (x, y, z) => shade(c.top, x % 6 === 0 ? 0.82 : 0.96 + hash(Math.floor(x / 6), y, z >> 3) * 0.1)); },
  },
  {
    id: 'column', name: 'Fluted Column', category: 'Architecture', tags: 'pillar marble greek', mount: 'floor', colors: { stone: '#f1ece2' },
    build(m, c) {
      m.box(-7, 0, -7, 15, 3, 15, c.stone).box(-6, 3, -6, 13, 2, 13, shade(c.stone, 0.95));
      m.tube(0, 5, 0, 5, 48, (x, _, z) => shade(c.stone, (x + z) & 1 ? 0.9 : 1), 4.4).box(-6, 53, -6, 13, 2, 13, shade(c.stone, 0.95)).box(-7, 55, -7, 15, 3, 15, c.stone);
    },
  },
  {
    id: 'fence', name: 'Picket Fence', category: 'Architecture', tags: 'garden barrier outdoor', mount: 'floor', colors: { wood: '#f7f2e8' },
    build(m, c) { for (let x = 0; x < 40; x += 5) m.box(x, 0, 0, 3, 15, 2, wood(c.wood, 'y')).box(x + 1, 15, 0, 1, 2, 2, c.wood); m.box(0, 4, 1, 39, 2, 2, c.wood).box(0, 10, 1, 39, 2, 2, c.wood); },
  },
  {
    id: 'wall-half', name: 'Low Brick Wall', category: 'Architecture', tags: 'divider partition brick', mount: 'floor', colors: { brick: '#b5614a', cap: '#ece5d8' },
    build(m, c) {
      m.box(0, 0, 0, 40, 22, 5, (x, y, z) => { const r = Math.floor(y / 4), o = r % 2 ? 4 : 0; return y % 4 === 3 || (x + z + o) % 8 === 7 ? 0xd8c9b8 : shade(c.brick, 0.88 + hash(Math.floor((x + z + o) / 8), r) * 0.25); });
      m.box(-1, 22, -1, 42, 2, 7, c.cap);
    },
  },
  {
    id: 'floor-tile', name: 'Checker Floor Tile', category: 'Architecture', tags: 'floor slab tile', mount: 'floor', colors: { light: '#f3eee4', dark: '#3c4b46' },
    build: (m, c) => { m.box(0, 0, 0, 32, 1, 32, (x, _, z) => ((x >> 3) + (z >> 3)) % 2 ? c.light : c.dark); },
  },
  {
    id: 'ceiling-beam', name: 'Ceiling Beam', category: 'Architecture', tags: 'roof ceiling rafter wood', mount: 'wall', colors: { wood: '#5a3a2a' },
    build(m, c) { m.box(0, 0, 0, 5, 5, 60, wood(c.wood, 'z')); for (let i = 0; i < 10; i++) m.box(1, -i - 1, 0, 3, 1, 11 - i, c.wood); },
  },
];
