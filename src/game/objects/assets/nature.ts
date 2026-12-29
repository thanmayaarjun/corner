import type { AssetDef } from '../types';
import { glow, hash, shade, speckle, wood, type VoxelModel } from '../voxel';

const leaves = (c: number) => speckle([c, c, shade(c, 0.85), shade(c, 1.15)]);

function pot(m: VoxelModel, r: number, h: number, c: number) {
  m.tube(0, 0, 0, r - 1, h, (x, y, z) => shade(c, hash(x, y, z) > 0.85 ? 0.92 : 1), r).tube(0, h, 0, r + 1, 2, shade(c, 1.08)).tube(0, h + 1, 0, r - 0.5, 1, 0x4a3226);
}

/** Leafy strand hanging down from (x, top, z). */
export function strand(m: VoxelModel, x: number, top: number, z: number, len: number, c: number, seed: number) {
  let dx = 0;
  for (let i = 0; i < len; i++) {
    const n = hash(x, i, seed);
    if (n > 0.8) dx += n > 0.9 ? 1 : -1;
    const col = shade(c, 0.75 + hash(x, i, seed + 1) * 0.5);
    m.set(x + dx, top - i, z, col);
    if (n < 0.6) m.set(x + dx + (n < 0.3 ? 1 : -1), top - i, z + (n < 0.45 ? 1 : 0), shade(col, 1.12));
    if (n < 0.2) m.set(x + dx, top - i, z + 1, shade(col, 1.2));
  }
}

const flowerHead = (m: VoxelModel, x: number, y: number, z: number, c: number) => {
  m.set(x, y, z, 0xf4c542);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m.set(x + a, y, z + b, c);
};

export const nature: AssetDef[] = [
  {
    id: 'tree-oak', name: 'Round Oak', category: 'Nature', tags: 'tree forest outdoor', mount: 'floor',
    colors: { leaves: '#5d9a48', trunk: '#75492f' },
    build(m, c) {
      m.tube(0, 0, 0, 4, 24, wood(c.trunk, 'y'), 2.5);
      m.line([0, 16, 0], [9, 26, 3], c.trunk).line([0, 18, 0], [-8, 27, -3], c.trunk);
      const l = leaves(c.leaves);
      m.ball(0, 38, 0, 14, 11, 13, l).ball(10, 31, 4, 9, 7, 9, l).ball(-10, 32, -3, 9, 8, 9, l).ball(1, 32, 9, 9, 7, 7, l);
      for (let i = 0; i < 14; i++) m.ball(Math.round((hash(i, 1) - 0.5) * 24), 30 + Math.round(hash(i, 2) * 14), Math.round((hash(i, 3) - 0.5) * 20), 3, 3, 3, l);
    },
  },
  {
    id: 'tree-pine', name: 'Layered Pine', category: 'Nature', tags: 'tree forest evergreen winter', mount: 'floor',
    colors: { leaves: '#2f6b52', trunk: '#66432e' },
    build(m, c) {
      m.tube(0, 0, 0, 2.5, 12, wood(c.trunk, 'y'));
      for (let t = 0; t < 5; t++) m.tube(0, 9 + t * 9, 0, 14 - t * 2.4, 11, leaves(shade(c.leaves, 0.9 + t * 0.07)), 2.5);
      m.tube(0, 54, 0, 1.5, 5, c.leaves, 0.5);
    },
  },
  {
    id: 'tree-blossom', name: 'Blossom Tree', category: 'Nature', tags: 'cherry pink spring', mount: 'floor',
    colors: { leaves: '#f2a7bd', trunk: '#5c3b34' },
    build(m, c) {
      for (let y = 0; y < 22; y++) m.tube(Math.round(Math.sin(y / 6) * 3), y, 0, 2.6 - y * 0.05, 1, wood(c.trunk, 'y'));
      const l = speckle([c.leaves, shade(c.leaves, 1.1), shade(c.leaves, 0.92), 0xfff0f3]);
      m.ball(-3, 30, 0, 13, 7, 12, l).ball(9, 27, 3, 9, 5, 8, l).ball(-13, 26, -3, 8, 5, 8, l).ball(0, 36, -2, 8, 5, 8, l);
      for (let i = 0; i < 16; i++) m.set(Math.round((hash(i, 8) - 0.5) * 30), 0, Math.round((hash(i, 9) - 0.5) * 26), c.leaves);
    },
  },
  {
    id: 'plant-monstera', name: 'Monstera', category: 'Nature', tags: 'plant pot leaf tropical', mount: 'floor',
    colors: { leaves: '#3f8a4c', pot: '#d8cbb5' },
    build(m, c) {
      pot(m, 6, 9, c.pot);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.3, reach = 7 + (i % 3) * 2, h = 18 + ((i * 5) % 13);
        const x = Math.cos(a) * reach, z = Math.sin(a) * reach;
        m.line([0, 10, 0], [x, h, z], shade(c.leaves, 0.75));
        for (let u = -4; u <= 4; u++) for (let v = -5; v <= 5; v++) {
          if ((u / 4) ** 2 + (v / 5) ** 2 > 1.05 || (Math.abs(u) > 2 && v % 2 === 0)) continue;
          m.set(x + Math.cos(a) * v - Math.sin(a) * u, h + 1 - Math.floor(Math.abs(v - -5) / 5), z + Math.sin(a) * v + Math.cos(a) * u, u === 0 ? shade(c.leaves, 1.3) : shade(c.leaves, 0.9 + (i % 3) * 0.1));
        }
      }
    },
  },
  {
    id: 'plant-snake', name: 'Snake Plant', category: 'Nature', tags: 'plant pot tall', mount: 'floor',
    colors: { leaves: '#4d8757', pot: '#c06a43' },
    build(m, c) {
      pot(m, 5, 8, c.pot);
      [[0, 0, 24], [-3, 1, 17], [3, -1, 20], [1, 3, 14], [-1, -3, 19], [4, 2, 12], [-4, -2, 11]].forEach(([x, z, h]) =>
        m.box(x, 9, z, 2, h, 1, (xx, y) => (xx === x ? 0xc9cf7a : shade(c.leaves, y % 4 < 2 ? 0.82 : 1.08))));
    },
  },
  {
    id: 'plant-lily', name: 'Potted Lilies', category: 'Nature', tags: 'plant pot flower white', mount: 'floor',
    colors: { flowers: '#fbfaf2', leaves: '#35774a', pot: '#a65338' },
    build(m, c) {
      pot(m, 7, 9, c.pot);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4, r = 3 + (i % 4) * 2, h = 16 + ((i * 7) % 12), x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r);
        m.line([Math.round(x / 3), 10, Math.round(z / 3)], [x, h, z], leaves(c.leaves));
        if (i % 2) m.box(x, h, z, 2, 3, 2, c.flowers).set(x, h + 3, z, 0xf4d35e); else m.box(x - 1, h - 3, z, 3, 2, 1, leaves(c.leaves));
      }
    },
  },
  {
    id: 'plant-bonsai', name: 'Bonsai', category: 'Nature', tags: 'plant pot small tree', mount: 'floor',
    colors: { leaves: '#3b7d5b', pot: '#e8ddc6' },
    build(m, c) {
      m.box(-6, 0, -4, 12, 5, 8, c.pot).box(-5, 5, -3, 10, 1, 6, 0x4b5f34);
      m.line([-1, 5, 0], [1, 10, 0], 0x5c3b2c).line([0, 5, 0], [2, 10, 0], 0x5c3b2c).line([1, 10, 0], [-4, 15, 0], 0x5c3b2c).line([1, 10, 0], [5, 13, 0], 0x5c3b2c);
      m.ball(-4, 17, 0, 6, 3, 5, leaves(c.leaves)).ball(6, 14, 0, 5, 2, 4, leaves(c.leaves)).ball(1, 21, -1, 5, 2, 4, leaves(c.leaves));
    },
  },
  {
    id: 'plant-cactus', name: 'Desk Cactus', category: 'Nature', tags: 'plant pot small desert', mount: 'floor',
    colors: { plant: '#4f9a5b', pot: '#f3efe6' },
    build(m, c) {
      const p = (x: number, y: number) => shade(c.plant, (x + 40) % 2 ? 0.88 : y % 4 === 0 ? 1.2 : 1);
      m.box(-3, 0, -3, 7, 6, 7, c.pot).box(-2, 5, -2, 5, 2, 5, 0x6b4a34).soft(-2, 7, -2, 5, 11, 5, p).box(3, 11, 0, 2, 2, 2, p).box(4, 12, 0, 2, 4, 2, p).box(-1, 18, 0, 2, 1, 1, 0xf07f98);
    },
  },
  {
    id: 'ivy-curtain', name: 'Ivy Curtain', category: 'Nature', tags: 'vine hanging plant wall', mount: 'wall',
    colors: { leaves: '#3d8a4a' },
    build(m, c) {
      for (let x = 0; x < 40; x += 2) strand(m, x, 38, x % 4 ? 1 : 0, 10 + Math.floor(hash(x, 7) * 28), c.leaves, 3);
      m.box(-1, 37, 0, 42, 2, 3, leaves(c.leaves));
      m.set(20, 0, 0, shade(c.leaves, 0.9));
    },
  },
  {
    id: 'planter-wall', name: 'Wall Planter', category: 'Nature', tags: 'shelf plants hanging flowers', mount: 'wall',
    colors: { wood: '#6b4030', leaves: '#3f9150' },
    build(m, c) {
      m.box(0, 12, 0, 38, 2, 8, wood(c.wood, 'x')).box(0, 20, 0, 38, 2, 1, wood(c.wood, 'x')).box(1, 9, 0, 2, 13, 1, c.wood).box(35, 9, 0, 2, 13, 1, c.wood);
      [[6, 0xb8643f, 0xe9553e], [18, 0xd9a441, 0xf4cf4b], [30, 0xb8643f, 0xf08fa5]].forEach(([x, p, f], i) => {
        m.box(x - 3, 14, 1, 7, 5, 6, p).ball(x, 21, 4, 5, 3, 3, leaves(c.leaves));
        for (let k = 0; k < 6; k++) m.set(x - 4 + Math.round(hash(k, i) * 8), 22 + Math.round(hash(k, i, 2) * 2), 3 + Math.round(hash(k, i, 3) * 3), f);
        for (const d of [-3, 0, 3]) strand(m, x + d, 13, 8, 5 + Math.floor(hash(x, d) * 8), c.leaves, x);
      });
    },
  },
  {
    id: 'mushroom-cluster', name: 'Toadstools', category: 'Nature', tags: 'mushroom fungi forest fairy', mount: 'floor',
    colors: { cap: '#d1402f', stem: '#f5ecd9' },
    build(m, c) {
      const one = (x: number, z: number, h: number, r: number) => {
        m.tube(x, 0, z, Math.max(1, r / 3), h, c.stem).tube(x, h - 1, z, r - 1, 1, shade(c.stem, 0.85));
        const spots = (a: number, b: number, d: number) => (hash(Math.floor(a / 2), Math.floor(b / 2), Math.floor(d / 2)) > 0.8 ? 0xfff7ea : c.cap);
        for (let i = 0; i < r * 0.8; i++) m.tube(x, h + i, z, Math.sqrt(Math.max(0.5, r * r - (i * 1.25) ** 2)), 1, spots);
      };
      one(0, 0, 14, 8); one(11, 4, 8, 5); one(-8, 7, 5, 4);
    },
  },
  {
    id: 'flowers-wild', name: 'Wildflowers', category: 'Nature', tags: 'flower meadow grass daisy', mount: 'floor',
    colors: { petals: '#fdf6ec', accent: '#f0879d' },
    build(m, c) {
      for (let i = 0; i < 15; i++) {
        const x = Math.round((hash(i, 1) - 0.5) * 18), z = Math.round((hash(i, 2) - 0.5) * 14), h = 3 + Math.round(hash(i, 3) * 6);
        m.box(x, 0, z, 1, h, 1, 0x4f9146).set(x + 1, 1, z, 0x64ab55);
        flowerHead(m, x, h, z, i % 3 ? c.petals : c.accent);
      }
    },
  },
  {
    id: 'grass-tuft', name: 'Tall Grass', category: 'Nature', tags: 'meadow plant', mount: 'floor', colors: { blades: '#6aa84f' },
    build(m, c) { for (let i = 0; i < 26; i++) m.box(Math.round((hash(i, 5) - 0.5) * 14), 0, Math.round((hash(i, 6) - 0.5) * 12), 1, 2 + Math.round(hash(i, 7) * 6), 1, shade(c.blades, 0.8 + hash(i, 8) * 0.4)); },
  },
  {
    id: 'bush', name: 'Clipped Bush', category: 'Nature', tags: 'hedge shrub garden', mount: 'floor', colors: { leaves: '#4a8a45' },
    build(m, c) { m.ball(0, 6, 0, 10, 8, 8, leaves(c.leaves)).ball(8, 4, 3, 6, 6, 6, leaves(c.leaves)).remove(-14, -4, -12, 32, 4, 26); },
  },
  {
    id: 'rock-mossy', name: 'Mossy Rock', category: 'Nature', tags: 'stone boulder', mount: 'floor', colors: { stone: '#8b909b', moss: '#6d9c4d' },
    build(m, c) {
      const s = (x: number, y: number, z: number) => (y > 7 + hash(x, z) * 3 ? shade(c.moss, 0.9 + hash(x, y, z) * 0.2) : shade(c.stone, 0.9 + Math.floor(hash(x >> 1, y >> 1, z >> 1) * 3) * 0.08));
      m.ball(0, 3, 0, 11, 9, 8, s).ball(9, 1, 5, 6, 5, 5, s).remove(-14, -8, -12, 34, 8, 28);
    },
  },
  {
    id: 'pond', name: 'Lily Pond', category: 'Nature', tags: 'water feature lake', mount: 'floor', colors: { water: '#5fb7cf', stone: '#a5a9ae' },
    build(m, c) {
      for (let x = -22; x <= 22; x++) for (let z = -16; z <= 16; z++) {
        const d = (x / 21) ** 2 + (z / 15) ** 2 + Math.sin(x / 4) * 0.06 + Math.cos(z / 3) * 0.05;
        if (d < 0.78) m.set(x, 0, z, shade(c.water, d < 0.4 ? 0.88 : hash(x >> 1, z) > 0.92 ? 1.25 : 1));
        else if (d < 1.05) m.box(x, 0, z, 1, 1 + Math.floor(hash(x >> 1, z >> 1) * 3), 1, shade(c.stone, 0.88 + hash(x >> 1, z >> 1, 2) * 0.22));
      }
      for (const [x, z, r] of [[-8, 3, 4], [7, -5, 3], [3, 6, 3]]) m.tube(x, 1, z, r, 1, 0x5da052).remove(x + 1, 1, z, r, 1, 1);
      m.box(-9, 2, 2, 3, 1, 3, 0xf7a8bf).set(-8, 3, 3, 0xf8d46a);
    },
  },
  {
    id: 'glow-crystal', name: 'Glow Crystal', category: 'Nature', tags: 'gem light magic fantasy', mount: 'floor', colors: { crystal: '#7fe3d4' },
    light: { color: '#7fe3d4', intensity: 420, at: [0, 14, 4] },
    build(m, c) {
      const shard = (x: number, z: number, h: number, r: number) => m.tube(x, 0, z, r, h, (a, y) => glow(shade(c.crystal, 0.6 + (y / h) * 0.4 + ((a + 50) % 2) * 0.06)), 0.6);
      shard(0, 0, 20, 3); shard(5, 2, 12, 2.2); shard(-5, 1, 14, 2.4); shard(1, 5, 8, 2);
      m.tube(0, 0, 1, 7, 2, speckle([0x767b88, 0x666b78]));
    },
  },
];
