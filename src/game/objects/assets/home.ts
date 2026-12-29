import type { AssetDef } from '../types';
import { glass, glow, hash, shade, speckle, wood, type VoxelModel } from '../voxel';

const legs = (m: VoxelModel, w: number, d: number, h: number, paint: Parameters<VoxelModel['box']>[6], t = 2) => {
  for (const x of [0, w - t]) for (const z of [0, d - t]) m.box(x, 0, z, t, h, t, paint);
};

/** Kitchen, living room and storage. */
export const home: AssetDef[] = [
  {
    id: 'bed-canopy', name: 'Canopy Bed', category: 'Furniture', group: 'Beds', tags: 'sleep four poster curtain bedroom', mount: 'floor', colors: { wood: '#7a4a34', drape: '#e8b7bd', blanket: '#b85c6c', pillow: '#fbf3e6' },
    build(m, c) {
      for (const x of [0, 31]) for (const z of [0, 43]) m.box(x, 0, z, 3, 52, 3, wood(c.wood, 'y')).box(x, 52, z, 3, 2, 3, shade(c.wood, 1.25));
      m.box(0, 5, 0, 34, 6, 46, wood(c.wood, 'z')).box(3, 11, 1, 28, 14, 2, wood(c.wood)).box(3, 25, 1, 28, 1, 2, shade(c.wood, 1.2));
      m.soft(2, 9, 3, 30, 6, 41, 0xf6efe2).box(1, 10, 18, 32, 6, 26, (x, _, z) => ((x + z) % 8 === 0 || (x - z + 64) % 8 === 0 ? shade(c.blanket, 0.88) : c.blanket)).box(1, 14, 16, 32, 3, 4, shade(c.blanket, 1.18));
      m.soft(4, 15, 4, 12, 4, 9, c.pillow).soft(18, 15, 4, 12, 4, 9, c.pillow);
      for (const z of [0, 44]) m.box(3, 49, z, 28, 2, 2, wood(c.wood));
      for (const x of [0, 32]) m.box(x, 49, 3, 2, 2, 40, wood(c.wood, 'z'));
      // Swagged drapes, gathered at the posts.
      for (let i = 0; i < 28; i++) { const drop = Math.round(3 + 4 * Math.sin((i / 27) * Math.PI)); for (const z of [0, 45]) m.box(3 + i, 51 - drop, z, 1, drop, 1, i % 4 === 0 ? shade(c.drape, 0.87) : c.drape); }
      for (const [x, z] of [[-1, 3], [-1, 38], [34, 3], [34, 38]]) for (let i = 0; i < 6; i++) m.box(x, 12 + (i % 2), z + i, 1, 38, 1, i % 2 ? c.drape : shade(c.drape, 0.88));
    },
  },
  {
    id: 'sofa-corner', name: 'Corner Sofa', category: 'Furniture', group: 'Seating', tags: 'couch sectional living seat', mount: 'floor', colors: { fabric: '#d98f5c', cushion: '#f3d9a4', leg: '#4a3026' },
    build(m, c) {
      for (const [x, z] of [[1, 1], [45, 1], [1, 38], [16, 38], [45, 17]]) m.box(x, 0, z, 2, 3, 2, c.leg);
      const f = c.fabric;
      m.soft(0, 3, 0, 48, 7, 20, f).soft(0, 3, 14, 20, 7, 27, f).soft(0, 9, 0, 48, 13, 6, shade(f, 0.95)).soft(0, 9, 0, 6, 13, 41, shade(f, 0.95)).soft(43, 9, 0, 5, 8, 20, shade(f, 0.92));
      m.soft(6, 9, 6, 13, 4, 13, shade(f, 1.08)).soft(19, 9, 6, 12, 4, 14, shade(f, 1.08)).soft(31, 9, 6, 12, 4, 14, shade(f, 1.08)).soft(6, 9, 19, 14, 4, 22, shade(f, 1.08));
      m.soft(33, 13, 6, 9, 9, 4, c.cushion).soft(6, 13, 30, 4, 9, 9, shade(c.cushion, 0.86)).box(35, 17, 9, 5, 1, 1, shade(c.cushion, 0.8));
    },
  },
  {
    id: 'table-dining', name: 'Dining Table', category: 'Furniture', group: 'Tables', tags: 'eat kitchen wood', mount: 'floor', colors: { wood: '#b57c4d', runner: '#e9dcc2' },
    build(m, c) {
      m.box(3, 0, 3, 3, 17, 3, wood(c.wood, 'y')).box(38, 0, 3, 3, 17, 3, wood(c.wood, 'y')).box(3, 0, 18, 3, 17, 3, wood(c.wood, 'y')).box(38, 0, 18, 3, 17, 3, wood(c.wood, 'y'));
      m.box(4, 13, 4, 36, 3, 16, shade(c.wood, 0.85)).box(0, 16, 0, 44, 2, 24, wood(c.wood)).box(0, 18, 9, 44, 1, 6, (x, _, z) => (x < 2 || x > 41 ? shade(c.runner, 0.8) : z === 9 || z === 14 ? shade(c.runner, 0.9) : c.runner));
    },
  },
  {
    id: 'table-coffee', name: 'Glass Coffee Table', category: 'Furniture', group: 'Tables', tags: 'low living room', mount: 'floor', colors: { frame: '#3a3a44', glass: '#bfe3ea', book: '#e2705a' },
    build(m, c) {
      legs(m, 32, 18, 10, c.frame);
      m.box(0, 9, 0, 32, 2, 2, c.frame).box(0, 9, 16, 32, 2, 2, c.frame).box(0, 9, 2, 2, 2, 14, c.frame).box(30, 9, 2, 2, 2, 14, c.frame).box(2, 10, 2, 28, 1, 14, glass(c.glass));
      m.box(1, 3, 1, 30, 1, 16, wood(shade(c.frame, 1.3))).box(6, 4, 5, 9, 2, 7, c.book).box(7, 6, 5, 8, 1, 6, 0xf4ecda);
    },
  },
  {
    id: 'bench-window', name: 'Cushioned Bench', category: 'Furniture', group: 'Seating', tags: 'seat hall storage', mount: 'floor', colors: { wood: '#f1e8d8', cushion: '#6f9a86' },
    build(m, c) {
      m.box(0, 0, 0, 40, 10, 14, c.wood);
      for (const x of [2, 15, 28]) m.box(x, 2, 14, 10, 6, 1, shade(c.wood, 0.93)).box(x + 4, 5, 15, 2, 1, 1, 0xc99a45);
      m.soft(0, 10, 0, 40, 4, 14, (_, y) => (y === 12 ? shade(c.cushion, 0.85) : c.cushion)).soft(2, 14, 1, 9, 9, 4, shade(c.cushion, 1.25)).soft(29, 14, 1, 9, 9, 4, 0xf3d9a4);
    },
  },
  {
    id: 'wardrobe', name: 'Carved Wardrobe', category: 'Furniture', group: 'Storage', tags: 'closet clothes storage bedroom', mount: 'floor', colors: { wood: '#8a5238', knob: '#d9a441' },
    build(m, c) {
      const w = wood(c.wood, 'y'), d = shade(c.wood, 0.78);
      for (const x of [1, 28]) for (const z of [1, 14]) m.box(x, 0, z, 3, 3, 3, d);
      m.box(0, 3, 0, 32, 50, 18, w).box(-1, 53, -1, 34, 2, 20, shade(c.wood, 1.15)).box(2, 55, 2, 28, 1, 14, d);
      for (let i = 0; i < 20; i++) m.box(6 + i, 55, 17, 1, Math.round(4 * Math.sin((i / 19) * Math.PI)) + 1, 1, shade(c.wood, 1.15));
      for (const x of [2, 17]) { m.box(x, 14, 18, 13, 37, 1, w); for (const [y, h] of [[17, 13], [33, 15]]) m.box(x + 2, y, 19, 9, h, 1, d).box(x + 3, y + 1, 19, 7, h - 2, 1, shade(c.wood, 1.08)); }
      m.box(2, 5, 18, 28, 7, 1, shade(c.wood, 1.08)).box(8, 8, 19, 3, 1, 1, c.knob).box(21, 8, 19, 3, 1, 1, c.knob).box(13, 30, 19, 1, 4, 2, c.knob).box(18, 30, 19, 1, 4, 2, c.knob);
    },
  },
  {
    id: 'piano', name: 'Upright Piano', category: 'Furniture', group: 'Leisure', tags: 'music instrument keys', mount: 'floor', colors: { body: '#3b2a2c', trim: '#d6a443' },
    build(m, c) {
      m.box(0, 0, 0, 42, 38, 10, wood(c.body, 'y')).box(-1, 38, -1, 44, 2, 13, shade(c.body, 1.35)).box(0, 14, 10, 42, 4, 10, c.body).box(0, 0, 17, 3, 14, 3, c.body).box(39, 0, 17, 3, 14, 3, c.body).box(0, 18, 10, 2, 3, 10, c.body).box(40, 18, 10, 2, 3, 10, c.body);
      m.box(2, 18, 11, 38, 1, 8, (x) => (x % 2 ? 0xe9e1d2 : 0xfaf6ec));
      for (let i = 0; i < 38; i++) if (i % 2 && ![5, 13, 19, 27, 33].includes(i)) m.box(2 + i, 19, 11, 1, 1, 5, 0x1c1a20);
      m.box(12, 23, 10, 18, 11, 1, 0xf7f0df).box(11, 22, 10, 20, 1, 3, c.trim);
      for (const y of [26, 29, 32]) m.box(14, y, 11, 14, 1, 1, (x) => (hash(x, y) > 0.55 ? 0x55505a : 0xf7f0df));
      m.box(18, 1, 10, 2, 1, 3, c.trim).box(22, 1, 10, 2, 1, 3, c.trim).box(2, 32, 10, 6, 1, 1, c.trim).box(34, 32, 10, 6, 1, 1, c.trim);
    },
  },
  {
    id: 'fireplace', name: 'Brick Fireplace', category: 'Furniture', group: 'Leisure', tags: 'fire hearth warm mantel', mount: 'floor', colors: { brick: '#b5654d', mantel: '#6b4231', fire: '#ff9a3c' },
    light: { color: '#ff9a4c', intensity: 1100, at: [0, 12, 14] },
    build(m, c) {
      const brick = (x: number, y: number, z: number) => (y % 4 === 3 || (x + z + (Math.floor(y / 4) % 2) * 4) % 8 === 7 ? shade(c.brick, 0.76) : shade(c.brick, 0.93 + hash(Math.floor((x + (Math.floor(y / 4) % 2) * 4) / 8), Math.floor(y / 4)) * 0.16));
      m.box(0, 0, 0, 44, 36, 14, brick).box(-3, 0, 0, 50, 2, 21, speckle([0x7d7a80, 0x86838a, 0x74717a])).box(-2, 36, -0, 48, 3, 17, wood(c.mantel)).box(6, 39, 0, 32, 30, 9, brick);
      m.remove(10, 2, 3, 24, 21, 12).box(10, 2, 3, 24, 21, 1, 0x2a2024);
      for (let i = 0; i < 24; i++) { const drop = Math.round(6 * Math.abs((i - 11.5) / 12) ** 2.2); m.box(10 + i, 23 - drop, 4, 1, drop, 10, brick); }
      m.box(13, 2, 6, 18, 3, 3, wood(0x5a3a2a)).box(15, 5, 8, 14, 3, 3, wood(0x6c4630));
      for (let x = 14; x < 30; x++) { const h = Math.round(4 + 8 * Math.sin(((x - 13) / 17) * Math.PI) * (0.6 + hash(x, 5) * 0.55)); for (let y = 0; y < h; y++) m.set(x, 6 + y, 7 + (x % 2), glow(y < h * 0.35 ? 0xffe9a0 : y < h * 0.7 ? c.fire : shade(c.fire, 0.78))); }
      m.box(3, 39, 5, 3, 6, 3, 0xf4ecda).box(4, 45, 6, 1, 1, 1, glow(0xffd27a));
    },
  },
  {
    id: 'fridge', name: 'Retro Fridge', category: 'Furniture', group: 'Kitchen', tags: 'kitchen refrigerator cold food', mount: 'floor', colors: { body: '#8fc7bd', handle: '#e9e6e0' },
    build(m, c) {
      m.box(1, 0, 1, 20, 2, 16, 0x34343c).soft(0, 2, 0, 22, 46, 18, c.body).box(0, 32, 17, 22, 1, 2, shade(c.body, 0.72)).box(1, 4, 18, 20, 28, 1, shade(c.body, 1.04)).box(1, 34, 18, 20, 12, 1, shade(c.body, 1.04));
      m.box(3, 20, 19, 2, 10, 2, c.handle).box(3, 35, 19, 2, 7, 2, c.handle).box(14, 41, 19, 5, 2, 1, c.handle).box(12, 22, 19, 5, 6, 1, 0xfaf4e4).box(13, 26, 20, 1, 1, 1, 0xe5554d).box(13, 24, 20, 3, 1, 1, 0x9aa0a8).box(9, 14, 19, 3, 3, 1, 0xf3b73f);
    },
  },
  {
    id: 'stove', name: 'Range Cooker', category: 'Furniture', group: 'Kitchen', tags: 'kitchen oven cook hob', mount: 'floor', colors: { body: '#f2ead9', top: '#33343d', pot: '#d9594c' },
    build(m, c) {
      m.box(1, 0, 1, 24, 2, 16, 0x2c2c34).box(0, 2, 0, 26, 19, 18, c.body).box(0, 21, 0, 26, 2, 19, c.top).box(0, 23, 0, 26, 7, 2, c.body).box(3, 4, 18, 20, 11, 1, shade(c.body, 0.9)).box(6, 6, 19, 14, 6, 1, 0x3a2a2a).box(7, 7, 19, 12, 2, 1, glow(0xd9793a)).box(4, 14, 19, 18, 1, 2, 0xb9bcc4);
      for (const x of [3, 8, 13, 18, 22]) m.box(x, 18, 18, 2, 2, 1, 0x5a5c66);
      for (const [x, z] of [[7, 6], [19, 6], [7, 14], [19, 14]]) m.tube(x, 23, z, 3, 1, 0x55565f);
      m.tube(7, 24, 13, 4, 6, c.pot).tube(7, 30, 13, 4.3, 1, shade(c.pot, 1.2)).box(6, 31, 12, 2, 1, 2, 0x33343d).box(2, 27, 12, 1, 1, 3, 0x33343d).box(12, 27, 12, 1, 1, 3, 0x33343d);
    },
  },
  {
    id: 'counter-sink', name: 'Kitchen Sink', category: 'Furniture', group: 'Kitchen', tags: 'kitchen counter tap wash', mount: 'floor', colors: { cabinet: '#7fa08c', top: '#d8b48a' },
    build(m, c) {
      m.box(1, 0, 1, 34, 2, 15, 0x33343d).box(0, 2, 0, 36, 18, 17, c.cabinet).box(-1, 20, -1, 38, 2, 20, wood(c.top)).remove(9, 17, 4, 18, 5, 11).box(8, 16, 3, 20, 1, 13, 0xf6f6f2);
      m.box(8, 17, 3, 20, 6, 1, 0xf6f6f2).box(8, 17, 15, 20, 6, 4, 0xf6f6f2).box(8, 17, 4, 1, 6, 11, 0xe8e8e4).box(27, 17, 4, 1, 6, 11, 0xe8e8e4).box(9, 17, 4, 18, 2, 11, glass(0x9fd3e2));
      m.box(17, 22, 1, 2, 8, 2, 0xc9a24a).box(17, 29, 2, 2, 2, 6, 0xc9a24a).box(17, 27, 7, 2, 2, 1, 0xc9a24a).box(13, 22, 1, 2, 2, 2, 0xc9a24a).box(21, 22, 1, 2, 2, 2, 0xc9a24a);
      for (const x of [2, 13, 24]) m.box(x, 4, 17, 10, 11, 1, shade(c.cabinet, 1.09)).box(x + 1, 5, 18, 8, 9, 1, shade(c.cabinet, 0.95)).box(x + 4, 13, 19, 2, 1, 1, 0xc9a24a);
    },
  },
  {
    id: 'counter', name: 'Kitchen Counter', category: 'Furniture', group: 'Kitchen', tags: 'kitchen cabinet worktop drawers', mount: 'floor', colors: { cabinet: '#7fa08c', top: '#d8b48a' },
    build(m, c) {
      m.box(1, 0, 1, 22, 2, 15, 0x33343d).box(0, 2, 0, 24, 18, 17, c.cabinet).box(0, 20, -1, 24, 2, 20, wood(c.top));
      for (const [y, h] of [[4, 5], [10, 4], [15, 4]]) m.box(2, y, 17, 20, h, 1, shade(c.cabinet, 1.09)).box(10, y + h - 2, 18, 4, 1, 1, 0xc9a24a);
    },
  },
  {
    id: 'cupboard-wall', name: 'Glass Cupboard', category: 'Furniture', group: 'Kitchen', tags: 'kitchen wall cabinet dishes', mount: 'wall', colors: { cabinet: '#7fa08c', plates: '#f5efe2' },
    build(m, c) {
      m.box(0, 0, 0, 30, 22, 10, c.cabinet).remove(2, 2, 2, 26, 18, 8).box(2, 10, 2, 26, 1, 7, shade(c.cabinet, 0.85)).box(-1, 22, 0, 32, 2, 11, shade(c.cabinet, 1.12));
      for (const x of [4, 10, 17, 23]) m.tube(x + 1, 2, 5, 2, 2 + (x % 3), x % 2 ? c.plates : 0xe2896f);
      for (const x of [5, 12, 19]) m.tube(x + 1, 11, 5, 2, 4, x === 12 ? 0x8fb7c9 : c.plates);
      m.box(2, 2, 9, 26, 18, 1, glass(0xd6eef0)).box(14, 0, 9, 2, 22, 2, c.cabinet).box(0, 0, 9, 2, 22, 1, c.cabinet).box(28, 0, 9, 2, 22, 1, c.cabinet).box(0, 0, 9, 30, 2, 1, c.cabinet).box(0, 20, 9, 30, 2, 1, c.cabinet).box(12, 8, 11, 1, 3, 1, 0xc9a24a).box(17, 8, 11, 1, 3, 1, 0xc9a24a);
    },
  },
  {
    id: 'arcade', name: 'Arcade Cabinet', category: 'Furniture', group: 'Leisure', tags: 'game retro machine play', mount: 'floor', colors: { body: '#31406b', accent: '#f0b43c', screen: '#5fd0c4' },
    light: { color: '#6fd6cc', intensity: 420, at: [0, 32, 14] },
    build(m, c) {
      m.box(0, 0, 0, 22, 52, 14, c.body).box(0, 0, 14, 22, 20, 6, c.body).box(0, 20, 14, 2, 26, 3, c.accent).box(20, 20, 14, 2, 26, 3, c.accent).box(0, 45, 14, 22, 7, 5, c.accent);
      m.box(2, 46, 19, 18, 5, 1, (x, y) => glow((x + y) % 5 < 2 ? 0xfff0b8 : 0xf27a4e)).box(2, 22, 14, 18, 1, 1, 0x1a1c28).box(2, 23, 14, 18, 21, 1, 0x1a1c28);
      m.sprite(4, 26, 15, ['..............', '..XX......XX..', '...XX....XX...', '..XXXXXXXXXX..', '.XX.XXXXXX.XX.', 'XXXXXXXXXXXXXX', 'X.XXXXXXXXXX.X', 'X.XX......XX.X', '...XXX..XXX...', '..............', '......oo......', '......oo......', '..............', '....oooooo....'], { X: glow(c.screen), '.': glow(0x18304a), o: glow(0xffe08a) });
      m.box(1, 20, 14, 20, 2, 9, 0x23253a).box(6, 22, 18, 1, 3, 1, 0xd8d8de).box(5, 25, 17, 3, 2, 3, 0xe5484d).box(12, 22, 17, 2, 1, 2, glow(0xf2c744)).box(15, 22, 19, 2, 1, 2, glow(0x5fd0c4)).box(17, 22, 16, 2, 1, 2, glow(0xf27a4e)).box(8, 7, 20, 6, 8, 1, 0x1a1c28).box(10, 11, 21, 2, 1, 1, c.accent);
    },
  },
  {
    id: 'tv-retro', name: 'Retro Television', category: 'Furniture', group: 'Leisure', tags: 'screen living room old', mount: 'floor', colors: { body: '#c9713f', screen: '#a8d8d0' },
    light: { color: '#a8e0d8', intensity: 320, at: [0, 16, 14] },
    build(m, c) {
      for (const [x, z] of [[2, 2], [24, 2], [2, 11], [24, 11]]) m.box(x, 0, z, 2, 6, 2, 0x5a3a2a);
      m.soft(0, 6, 0, 28, 20, 15, c.body).box(2, 8, 15, 18, 16, 1, 0x2a2a32).box(3, 9, 16, 16, 14, 1, (x, y) => glow(y < 13 ? shade(c.screen, 0.62) : (x - 14) ** 2 + (y - 18) ** 2 < 6 ? 0xffe9a8 : y % 3 === 0 ? shade(c.screen, 0.9) : c.screen));
      m.box(22, 18, 15, 4, 4, 1, 0xf0e2c0).box(22, 13, 15, 4, 4, 1, 0xf0e2c0).box(22, 9, 15, 4, 1, 1, 0x5a3a2a).box(22, 11, 15, 4, 1, 1, 0x5a3a2a).line([13, 26, 7], [6, 38, 5], 0xb9bcc4).line([14, 26, 7], [22, 37, 5], 0xb9bcc4);
    },
  },
];
