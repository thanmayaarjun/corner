import type { AssetDef } from '../types';
import { drawFigure, FIGURE_COLORS, FIGURE_PARTS } from '../figure';
import { glass, glow, hash, shade } from '../voxel';

const EDGE = 24;

/** Pieces for building games. The two walls line up with the other 48-wide wall pieces. */
export const mechanisms: AssetDef[] = [
  {
    id: 'wall-door', name: 'Wall with Door', category: 'Interactive', tags: 'open close entrance divider partition lock', mount: 'floor', colors: { wall: '#f1e6d2', trim: '#d8c5a4', door: '#9a5f3f', knob: '#d9a441' },
    build(m, c) { m.box(0, 0, 0, 48, 56, 4, c.wall).box(0, 0, -1, 48, 5, 6, c.trim).box(0, 54, -1, 48, 2, 6, c.trim).box(11, 0, -1, 26, 45, 6, c.trim).remove(14, 0, -1, 20, 42, 6); },
    moving: {
      pivot: [14, 0, 2], turn: [0, -95, 0],
      build(m, c) {
        m.box(14, 0, 1, 20, 42, 2, (x) => (x % 5 === 3 ? shade(c.door, 0.82) : c.door));
        for (const z of [0, 3]) m.box(14, 8, z, 15, 2, 1, shade(c.door, 0.6)).box(14, 32, z, 15, 2, 1, shade(c.door, 0.6)).box(30, 19, z, 2, 3, 1, c.knob);
      },
    },
  },
  {
    id: 'gate-bars', name: 'Portcullis', category: 'Interactive', tags: 'gate castle bars open lock puzzle', mount: 'floor', colors: { stone: '#a7a3b0', bars: '#4b4d5c' },
    build(m, c) {
      m.box(0, 0, 0, 48, 56, 4, (x, y) => (y % 6 === 5 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 9 ? shade(c.stone, 0.8) : shade(c.stone, 0.95 + hash(Math.floor((x + (Math.floor(y / 6) % 2) * 5) / 10), Math.floor(y / 6)) * 0.12)));
      m.box(0, 52, -1, 48, 4, 6, shade(c.stone, 1.12)).box(11, 0, -1, 26, 45, 6, shade(c.stone, 0.9)).remove(14, 0, -1, 20, 42, 6);
    },
    moving: {
      pivot: [24, 42, 2], scale: [1, 0.12, 1],
      build(m, c) {
        for (let x = 14; x < 34; x += 4) m.box(x + 1, 0, 1, 2, 42, 2, c.bars);
        for (const y of [6, 20, 34]) m.box(14, y, 1, 20, 2, 2, shade(c.bars, 1.25));
      },
    },
  },
  {
    id: 'trigger-zone', name: 'Trigger Zone', category: 'Interactive', tags: 'invisible area sensor walk detect', mount: 'floor', helper: true, colors: { color: '#ffc233' },
    build(m, c) {
      const last = EDGE - 1;
      for (let x = 0; x < EDGE; x++) for (let y = 0; y < EDGE; y++) for (let z = 0; z < EDGE; z++) {
        const edges = +(x === 0 || x === last) + +(y === 0 || y === last) + +(z === 0 || z === last);
        if (edges > 1 && Math.floor((x + y + z) / 3) % 2 === 0) m.set(x, y, z, glow(c.color));
        else if (edges) m.set(x, y, z, glass(c.color));
      }
    },
  },
  {
    id: 'player-start', name: 'Start Point', category: 'Interactive', tags: 'player character person spawn begin', mount: 'floor', helper: true, colors: FIGURE_COLORS,
    build(m, c) {
      for (let x = -10; x < 10; x++) for (let z = -10; z < 10; z++) { const d = Math.hypot(x + 0.5, z + 0.5); if (d < 10 && d > 7.5) m.set(x, 0, z, glow(0xffc233)); }
      for (const { part } of FIGURE_PARTS) drawFigure(m, part, c);
    },
  },
];
