import type { AssetDef } from '../types';
import { glass, glow, hash, shade, speckle, wood } from '../voxel';

const leafy = (c: number) => speckle([c, shade(c, 0.88), shade(c, 1.1), c]);
const stone = (c: number) => speckle([c, shade(c, 0.93), shade(c, 1.06), c]);

/** Garden plants, water features and structures. */
export const outdoors: AssetDef[] = [
  {
    id: 'tree-palm', name: 'Bent Palm', category: 'Nature', tags: 'tropical beach coconut', mount: 'floor', colors: { leaves: '#4f9d58', trunk: '#a87b52' },
    build(m, c) {
      let x = 0;
      for (let y = 0; y < 44; y++) { x = 9 * (y / 44) ** 2; m.tube(Math.round(x), y, 0, y < 4 ? 3 : 2, 1, y % 4 === 0 ? shade(c.trunk, 0.78) : c.trunk); }
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (let t = 0; t <= 20; t++) { const r = t, y = 45 + Math.sin((t / 20) * Math.PI * 0.95) * 6 - (t / 20) ** 2 * 11, px = 9 + Math.cos(a) * r, pz = Math.sin(a) * r, w = t < 3 ? 0 : t < 15 ? 2 : 1; for (let k = -w; k <= w; k++) m.set(px - Math.sin(a) * k, y - Math.abs(k) * 0.6, pz + Math.cos(a) * k, k === 0 ? shade(c.leaves, 0.84) : (t + k) % 3 ? c.leaves : shade(c.leaves, 1.14)); } }
      m.ball(7, 43, 2, 1.8, 1.8, 1.8, 0x6b4a32).ball(11, 42, 1, 1.8, 1.8, 1.8, 0x7a5638).ball(9, 43, -3, 1.8, 1.8, 1.8, 0x6b4a32);
    },
  },
  {
    id: 'tree-willow', name: 'Weeping Willow', category: 'Nature', tags: 'garden branches', mount: 'floor', colors: { leaves: '#9bbf5e', trunk: '#7d6048' },
    build(m, c) {
      m.tube(0, 0, 0, 4, 26, wood(c.trunk, 'y'), 2.6).line([3, 0, 2], [6, 0, 4], c.trunk).line([-3, 0, 2], [-6, 0, 3], c.trunk).ball(0, 38, 0, 15, 9, 15, leafy(c.leaves));
      for (let i = 0; i < 64; i++) { const a = i * 2.4, r = 9 + hash(i, 1) * 8, x = Math.cos(a) * r, z = Math.sin(a) * r, len = 14 + Math.floor(hash(i, 2) * 14); for (let k = 0; k < len; k++) m.set(x + Math.cos(a) * Math.min(3, k * 0.2), 37 - k, z + Math.sin(a) * Math.min(3, k * 0.2), hash(i, k) > 0.7 ? shade(c.leaves, 1.16) : k % 5 === 0 ? shade(c.leaves, 0.84) : c.leaves); }
    },
  },
  {
    id: 'sunflowers', name: 'Sunflowers', category: 'Nature', tags: 'flower garden yellow', mount: 'floor', colors: { petals: '#f6c038', middle: '#6b4227' },
    build(m, c) {
      for (const [x, z, h] of [[-7, 1, 24], [1, -3, 32], [8, 2, 27]]) {
        m.box(x, 0, z, 1, h, 1, 0x5f9a4f).line([x, 9, z], [x - 4, 13, z + 1], 0x74b060).line([x, 14, z], [x + 4, 18, z + 1], 0x74b060);
        for (let u = -5; u <= 5; u++) for (let v = -5; v <= 5; v++) { const d = Math.hypot(u, v); if (d <= 5.2 && (d < 4 || (u + v) % 2 === 0)) m.set(x + u, h + 3 + v, z + 1, d < 2.4 ? c.middle : d < 3 ? shade(c.petals, 0.85) : c.petals); }
        m.box(x - 1, h + 2, z + 2, 3, 3, 1, shade(c.middle, 0.85));
      }
    },
  },
  {
    id: 'pumpkins', name: 'Pumpkin Patch', category: 'Nature', tags: 'autumn harvest halloween', mount: 'floor', colors: { pumpkin: '#e8843a', vine: '#5f8f45' },
    build(m, c) {
      for (const [x, z, r] of [[0, 0, 8], [13, 5, 5], [-10, 8, 4]]) { m.ball(x, r * 0.75, z, r, r * 0.78, r, (px, _, pz) => (Math.floor((Math.atan2(pz - z, px - x) / Math.PI) * 6 + 12) % 2 ? c.pumpkin : shade(c.pumpkin, 0.87))).box(x, Math.round(r * 1.5), z, 2, 3, 2, 0x6d7a3c); }
      m.line([4, 0, 8], [12, 0, 12], c.vine).line([-4, 0, 10], [4, 0, 12], c.vine);
      for (const [x, z] of [[6, 10], [1, 12], [-4, 12], [16, 11]]) m.box(x, 0, z, 3, 1, 3, c.vine).set(x + 1, 1, z + 1, shade(c.vine, 1.2));
    },
  },
  {
    id: 'log-mossy', name: 'Fallen Log', category: 'Nature', tags: 'forest wood moss', mount: 'floor', colors: { bark: '#7a5a42', moss: '#7fa050' },
    build(m, c) {
      for (let x = 0; x < 36; x++) for (let y = -6; y <= 6; y++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(y, z); if (d > 6.2 || (d < 3.6 && (x < 9 || x > 30))) continue; const end = x === 0 || x === 35; m.set(x, y + 6, z, end ? (Math.floor(d) % 2 ? 0xd8b88a : 0xc4a070) : y > 3 && hash(x >> 1, z >> 1, 3) > 0.35 ? shade(c.moss, 0.92 + hash(x, z) * 0.2) : (z + y + (x >> 3)) % 4 === 0 ? shade(c.bark, 0.82) : c.bark); }
      for (const [x, z] of [[10, 7], [13, 6], [27, 7]]) m.tube(x, 5, z, 0.8, 3, 0xf0e2c8).tube(x, 8, z, 2, 1, 0xd9694f).set(x, 9, z, 0xd9694f);
    },
  },
  {
    id: 'fountain', name: 'Stone Fountain', category: 'Nature', tags: 'water feature garden plaza', mount: 'floor', colors: { stone: '#c9c3b8', water: '#7cc8dc' },
    build(m, c) {
      m.tube(0, 0, 0, 18, 6, stone(c.stone)).tube(0, 6, 0, 18.6, 1, shade(c.stone, 1.1)).tube(0, 5, 0, 15.5, 2, stone(shade(c.stone, 0.85)));
      const ripple = (x: number, _: number, z: number) => (Math.floor(Math.hypot(x, z)) % 4 === 0 ? shade(c.water, 1.18) : c.water);
      m.remove(-13, 6, -13, 27, 1, 27).tube(0, 6, 0, 15.5, 1, ripple).tube(0, 7, 0, 3, 9, stone(c.stone), 2.2).tube(0, 16, 0, 4, 1, c.stone).tube(0, 17, 0, 9, 2, stone(c.stone)).tube(0, 18, 0, 7.5, 1, ripple).tube(0, 19, 0, 1.8, 6, c.stone).ball(0, 26, 0, 2.4, 2.4, 2.4, shade(c.stone, 1.1));
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; m.box(Math.round(Math.cos(a) * 9.6), 7, Math.round(Math.sin(a) * 9.6), 1, 11, 1, glass(shade(c.water, 1.2))); }
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; for (let t = 0; t < 8; t++) m.set(Math.cos(a) * t * 0.7, 28 + Math.sin((t / 7) * Math.PI) * 3 - t * 0.9, Math.sin(a) * t * 0.7, glass(0xdaf2f7)); }
    },
  },
  {
    id: 'waterfall', name: 'Rock Waterfall', category: 'Nature', tags: 'water feature cliff stream', mount: 'floor', colors: { rock: '#8a8a94', water: '#7cc8dc', moss: '#7fa050' },
    build(m, c) {
      for (let x = -18; x <= 18; x++) for (let z = -10; z <= 12; z++) {
        const channel = Math.abs(x) < 5, ledge = z < -3 ? 34 : z < 2 ? 22 : z < 6 ? 10 : 3;
        const side = 1 - (Math.abs(x) / 20) ** 2 * 0.65, h = Math.max(1, Math.round((ledge * side + (hash(x >> 2, z >> 2) - 0.5) * 7) / 2) * 2 - (channel ? 3 : 0));
        if (Math.hypot(x / 19, z / 14) > 1) continue;
        m.box(x, 0, z, 1, h, 1, (px, y, pz) => (y >= h - 1 && !channel && hash(px >> 1, pz >> 1, 9) > 0.45 ? c.moss : shade(c.rock, 0.86 + hash(px >> 1, y >> 1, pz >> 1) * 0.24)));
        if (channel) m.set(x, h, z, (x + z) % 4 === 0 ? shade(c.water, 1.2) : c.water);
      }
      const fall = (y: number, z: number, h: number) => { for (let x = -4; x <= 4; x++) for (let i = 0; i < h; i++) m.set(x, y + i, z, (x * 3 + i) % 7 < 2 ? 0xe6f6fa : hash(x, i >> 2) > 0.6 ? shade(c.water, 1.2) : c.water); };
      fall(20, -2, 13); fall(8, 3, 13); fall(1, 7, 8);
      for (let x = -9; x <= 9; x++) for (let z = 8; z <= 15; z++) if (Math.hypot(x / 9.5, (z - 9) / 6.5) <= 1) m.set(x, 0, z, c.water).set(x, 1, z, z < 10 && hash(x, z) > 0.4 ? 0xf2fbfd : shade(c.water, 1.08));
    },
  },
  {
    id: 'flower-bed', name: 'Tulip Bed', category: 'Nature', tags: 'garden flowers planter', mount: 'floor', colors: { petals: '#ef7f8b', second: '#f8d468', box: '#a87b52' },
    build(m, c) {
      m.box(0, 0, 0, 36, 5, 12, wood(c.box)).box(1, 4, 1, 34, 1, 10, speckle([0x5a4032, 0x4e372b]));
      for (let i = 0; i < 27; i++) { const x = 2 + (i % 9) * 4 - (Math.floor(i / 9) % 2), z = 2 + Math.floor(i / 9) * 4, h = 5 + Math.floor(hash(i, 7) * 4), p = (i + Math.floor(i / 9)) % 3 ? c.petals : c.second; m.box(x, 5, z, 1, h, 1, 0x5f9a4f).box(x - 1, 5, z, 1, 3, 1, 0x74b060).box(x - 1, 5 + h, z, 3, 2, 1, p).box(x, 5 + h, z - 1, 1, 2, 3, p).set(x - 1, 7 + h, z, shade(p, 1.12)).set(x + 1, 7 + h, z, shade(p, 1.12)); }
    },
  },
  {
    id: 'campfire', name: 'Campfire', category: 'Nature', tags: 'fire camp logs warm', mount: 'floor', colors: { fire: '#ff9a3c', stone: '#8a8a94' },
    light: { color: '#ff9a4c', intensity: 1000, at: [0, 12, 0] },
    build(m, c) {
      for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; m.ball(Math.cos(a) * 9, 1, Math.sin(a) * 9, 2.4, 2, 2.4, shade(c.stone, 0.85 + hash(i) * 0.3)); }
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; for (const o of [0, 1]) m.line([Math.cos(a) * 7, o, Math.sin(a) * 7], [Math.cos(a), 7 + o, Math.sin(a)], i % 2 ? 0x6c4630 : 0x7d5338); }
      for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(x, z); if (d > 4.3) continue; const h = Math.round((1 - d / 5.5) * 17 * (0.65 + hash(x, z) * 0.5)); for (let y = 0; y < h; y++) m.set(x, 3 + y, z, glow(y < h * 0.4 ? 0xffe9a0 : y < h * 0.72 ? c.fire : shade(c.fire, 0.8))); }
    },
  },
  {
    id: 'wall-panel', name: 'Plaster Wall', category: 'Architecture', tags: 'divider partition build', mount: 'floor', colors: { wall: '#f1e6d2', trim: '#d8c5a4' },
    build(m, c) { m.box(0, 0, 0, 48, 56, 4, c.wall).box(0, 0, -1, 48, 5, 6, c.trim).box(0, 54, -1, 48, 2, 6, c.trim); },
  },
  {
    id: 'wall-doorway', name: 'Wall with Doorway', category: 'Architecture', tags: 'divider partition build opening', mount: 'floor', colors: { wall: '#f1e6d2', trim: '#d8c5a4' },
    build(m, c) { m.box(0, 0, 0, 48, 56, 4, c.wall).box(0, 0, -1, 48, 5, 6, c.trim).box(0, 54, -1, 48, 2, 6, c.trim).box(11, 0, -1, 26, 45, 6, c.trim).remove(14, 0, -1, 20, 42, 6); },
  },
  {
    id: 'wall-window', name: 'Wall with Window', category: 'Architecture', tags: 'divider partition build glass', mount: 'floor', colors: { wall: '#f1e6d2', trim: '#d8c5a4' },
    build(m, c) { m.box(0, 0, 0, 48, 56, 4, c.wall).box(0, 0, -1, 48, 5, 6, c.trim).box(0, 54, -1, 48, 2, 6, c.trim).box(11, 17, -1, 26, 30, 6, c.trim).remove(13, 19, -1, 22, 26, 6).box(13, 19, 1, 22, 26, 1, glass(0xcfe8f2)).box(23, 19, 1, 2, 26, 2, c.trim).box(13, 31, 1, 22, 2, 2, c.trim); },
  },
  {
    id: 'archway', name: 'Stone Archway', category: 'Architecture', tags: 'ruin gate entrance castle', mount: 'floor', colors: { stone: '#b9b2a6', ivy: '#5f9150' },
    build(m, c) {
      const block = (x: number, y: number, z: number) => (y % 6 === 5 || (x + (Math.floor(y / 6) % 2) * 4) % 8 === 7 ? shade(c.stone, 0.8) : shade(c.stone, 0.94 + hash(x >> 3, Math.floor(y / 6), z >> 3) * 0.14));
      for (let x = -20; x <= 20; x++) for (let y = 0; y < 52; y++) { const d = Math.hypot(x, Math.max(0, y - 30)); if (d < 12 || (y > 46 && Math.abs(x) > 18)) continue; m.box(x, y, 0, 1, 1, 9, d < 15 && y > 28 ? shade(c.stone, Math.floor(Math.atan2(y - 30, x) * 5) % 2 ? 1.12 : 0.98) : block); }
      m.box(-2, 41, -1, 5, 7, 11, shade(c.stone, 1.18));
      for (let i = 0; i < 90; i++) { const y = Math.floor(hash(i, 1) * 46), x = -20 + Math.floor(hash(i, 2) * (9 - y / 9)); m.set(x, y, 9, shade(c.ivy, 0.88 + hash(i, 3) * 0.3)); if (hash(i, 4) > 0.5) m.set(x + 1, y, 9, c.ivy); }
    },
  },
  {
    id: 'bridge', name: 'Garden Bridge', category: 'Architecture', tags: 'path crossing wood', mount: 'floor', colors: { wood: '#b5533f', deck: '#c79b69' },
    build(m, c) {
      const rise = (x: number) => Math.round(9 * Math.sin((x / 55) * Math.PI));
      for (let x = 0; x < 56; x++) { const y = rise(x); m.box(x, y, 0, 1, 2, 20, x % 4 === 3 ? shade(c.deck, 0.76) : wood(c.deck, 'z')).box(x, y, -1, 1, 3, 1, c.wood).box(x, y, 20, 1, 3, 1, c.wood).box(x, y + 13, -1, 1, 2, 1, c.wood).box(x, y + 13, 20, 1, 2, 1, c.wood); }
      for (const x of [0, 11, 22, 32, 43, 54]) for (const z of [-2, 20]) m.box(x, rise(x), z, 2, 16, 2, shade(c.wood, 0.88)).box(x, rise(x) + 16, z, 2, 1, 2, 0xd6a443);
    },
  },
  {
    id: 'ladder', name: 'Wooden Ladder', category: 'Architecture', tags: 'climb loft', mount: 'floor', colors: { wood: '#b98a5a' },
    build(m, c) { for (const x of [0, 12]) for (const o of [0, 1]) m.line([x + o, 0, 12], [x + o, 50, 0], c.wood).line([x + o, 0, 13], [x + o, 50, 1], shade(c.wood, 0.88)); for (let y = 6; y < 50; y += 7) m.box(2, y, Math.round(12 - (y / 50) * 12), 10, 2, 2, wood(shade(c.wood, 1.1))); },
  },
  {
    id: 'stairs-spiral', name: 'Spiral Stairs', category: 'Architecture', tags: 'steps tower climb', mount: 'floor', colors: { step: '#c79b69', metal: '#3a3c48' },
    build(m, c) {
      const steps = 18;
      m.tube(0, 0, 0, 2, 70, c.metal).ball(0, 71, 0, 2.6, 2.6, 2.6, 0xd6a443);
      for (let x = -17; x <= 17; x++) for (let z = -17; z <= 17; z++) { const d = Math.hypot(x, z); if (d > 16.5 || d < 2) continue; const a = (Math.atan2(z, x) + Math.PI) / (Math.PI * 2), i = Math.floor(a * 13); for (let s = i; s < steps; s += 13) { m.box(x, 3 + s * 3, z, 1, 2, 1, s % 2 ? c.step : shade(c.step, 0.92)); if (d > 15.4) m.box(x, 5 + s * 3, z, 1, 1, 1, c.metal).box(x, 16 + s * 3, z, 1, 1, 1, c.metal); } }
      for (let s = 0; s < steps; s++) { const a = ((s + 0.5) / 13) * Math.PI * 2 - Math.PI; m.box(Math.round(Math.cos(a) * 15.6), 5 + s * 3, Math.round(Math.sin(a) * 15.6), 1, 12, 1, c.metal); }
    },
  },
  {
    id: 'lamp-post', name: 'Street Lamp', category: 'Architecture', tags: 'light outdoor path victorian', mount: 'floor', colors: { metal: '#2f3b3c', light: '#ffd98a' },
    light: { color: '#ffd08a', intensity: 1100, at: [0, 54, 0] },
    build(m, c) {
      m.tube(0, 0, 0, 5, 3, c.metal).tube(0, 3, 0, 3.4, 4, c.metal, 2).tube(0, 7, 0, 1.2, 40, c.metal).tube(0, 20, 0, 2, 1, shade(c.metal, 1.4)).tube(0, 42, 0, 2, 1, shade(c.metal, 1.4)).box(-6, 40, 0, 13, 1, 1, c.metal).tube(0, 47, 0, 4, 2, c.metal);
      m.tube(0, 49, 0, 3, 9, glow(c.light));
      for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) m.box(x, 48, z, 1, 11, 1, c.metal);
      m.box(-5, 59, -5, 11, 1, 11, c.metal).box(-4, 60, -4, 9, 1, 9, c.metal).box(-2, 61, -2, 5, 2, 5, c.metal).box(0, 63, 0, 1, 3, 1, 0xd6a443);
    },
  },
  {
    id: 'path-stones', name: 'Stepping Stones', category: 'Architecture', tags: 'path garden floor walk', mount: 'floor', colors: { stone: '#b3adb0' },
    build(m, c) { [[0, 0, 7], [13, 5, 6], [27, 1, 7], [40, 6, 6]].forEach(([cx, cz, r], i) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const d = Math.hypot(x, z * 1.15) + (hash(x >> 1, z >> 1, i) - 0.5) * 1.6; if (d < r) m.box(cx + x, 0, cz + z, 1, d < r - 1.6 ? 2 : 1, 1, shade(c.stone, 0.92 + hash(x >> 1, z >> 1, i + 5) * 0.14)); } }); },
  },
  {
    id: 'crate', name: 'Wooden Crate', category: 'Interactive', tags: 'box push puzzle storage', mount: 'floor', colors: { wood: '#c08a52' },
    build(m, c) {
      m.box(1, 1, 1, 16, 16, 16, (x, _, z) => ((x + z) % 4 === 0 ? shade(c.wood, 0.72) : shade(c.wood, 0.92 + hash(x >> 2, 0, z >> 2) * 0.1)));
      const e = wood(shade(c.wood, 1.1));
      for (const y of [0, 15]) m.box(0, y, 0, 18, 3, 3, e).box(0, y, 15, 18, 3, 3, e).box(0, y, 0, 3, 3, 18, e).box(15, y, 0, 3, 3, 18, e);
      for (const x of [0, 15]) for (const z of [0, 15]) m.box(x, 0, z, 3, 18, 3, e);
      for (let i = 0; i < 12; i++) for (const w of [0, 1]) m.set(3 + i, Math.min(14, 3 + i + w), 17, e).set(17, Math.min(14, 3 + i + w), 3 + i, e);
    },
  },
  {
    id: 'coin', name: 'Star Coin', category: 'Interactive', tags: 'collect gold treasure', mount: 'floor', colors: { gold: '#f3bd3c' },
    build(m, c) { for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) { const d = Math.hypot(x, y); if (d <= 7.3) m.box(x, y + 8, 0, 1, 1, 3, d > 5.8 ? shade(c.gold, 0.84) : c.gold); } for (const side of [3, -1]) m.sprite(-4, 4, side, ['    X    ', '   XXX   ', 'XXXXXXXXX', ' XXXXXXX ', '  XXXXX  ', '  XX XX  ', ' XX   XX '], { X: shade(c.gold, 1.2) }); },
  },
  {
    id: 'bell', name: 'Standing Bell', category: 'Interactive', tags: 'ring sound signal', mount: 'floor', colors: { bell: '#d6a443', frame: '#7a4a34' },
    build(m, c) {
      m.box(-12, 0, -5, 4, 2, 11, wood(c.frame, 'z')).box(9, 0, -5, 4, 2, 11, wood(c.frame, 'z')).box(-11, 2, -1, 2, 26, 3, wood(c.frame, 'y')).box(10, 2, -1, 2, 26, 3, wood(c.frame, 'y')).box(-13, 28, -1, 27, 3, 3, wood(c.frame));
    },
    moving: {
      pivot: [0.5, 28, 0.5], turn: [26, 0, 0], ring: true,
      build(m, c) {
        for (let y = 0; y < 14; y++) m.tube(0, 10 + y, 0, 7 - 4 * (y / 13) ** 0.7 + (y < 2 ? 1 : 0), 1, y === 3 ? shade(c.bell, 1.25) : c.bell);
        m.box(0, 24, 0, 1, 4, 1, 0x5a5c66).ball(0, 8, 0, 1.6, 1.6, 1.6, shade(c.bell, 0.7));
      },
    },
  },
  {
    id: 'gem', name: 'Floating Gem', category: 'Interactive', tags: 'collect jewel crystal treasure', mount: 'floor', colors: { gem: '#5fc9a8', base: '#5a5768' },
    light: { color: '#7fe8c8', intensity: 320, at: [0, 15, 0] },
    build(m, c) {
      m.tube(0, 0, 0, 6, 2, stone(c.base)).tube(0, 2, 0, 4, 1, shade(c.base, 1.25));
      for (let y = -8; y <= 6; y++) { const r = y > 2 ? 5.5 - (y - 2) * 0.6 : 5.5 * ((y + 9) / 11); for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (Math.abs(x) + Math.abs(z) <= r * 1.25) m.set(x, y + 15, z, glow(shade(c.gem, 0.72 + 0.2 * +(x > 0) + 0.16 * +(z > 0) + (y > 2 ? 0.16 : 0)))); }
    },
  },
  {
    id: 'shape-arch', name: 'Arch', category: 'Shapes', tags: 'primitive basic block', mount: 'floor', colors: { color: '#e9a08f' },
    build(m, c) { for (let x = -12; x < 12; x++) for (let y = 0; y < 24; y++) if (Math.hypot(x + 0.5, Math.max(0, y - 11)) >= 7 && Math.hypot(x + 0.5, Math.max(0, y - 11)) <= 12.6) m.box(x, y, 0, 1, 1, 8, c.color); },
  },
  {
    id: 'shape-dome', name: 'Dome', category: 'Shapes', tags: 'primitive basic half sphere', mount: 'floor', colors: { color: '#7fb0c9' },
    build(m, c) { for (let x = -11; x <= 11; x++) for (let y = 0; y <= 11; y++) for (let z = -11; z <= 11; z++) if (Math.hypot(x, y, z) <= 11.3) m.set(x, y, z, c.color); },
  },
  {
    id: 'shape-star', name: 'Star', category: 'Shapes', tags: 'primitive basic', mount: 'floor', colors: { color: '#f2b53c' },
    build(m, c) { for (let x = -13; x <= 13; x++) for (let y = -12; y <= 14; y++) { const a = Math.atan2(x, y), k = ((a / (Math.PI * 2)) * 5 + 5.5) % 1, r = 13 - 13.5 * Math.min(k, 1 - k) * -1 - 6.7; if (Math.hypot(x, y) <= r + 0.4) m.box(x, y + 12, 0, 1, 1, 6, c.color); } },
  },
  {
    id: 'shape-heart', name: 'Heart', category: 'Shapes', tags: 'primitive basic love', mount: 'floor', colors: { color: '#e5677a' },
    build(m, c) { for (let x = -11; x <= 11; x++) for (let y = 0; y < 21; y++) { const u = x / 9.5, v = (y - 11) / 9.5; if ((u * u + v * v - 0.85) ** 3 - u * u * v ** 3 <= 0) m.box(x, y, 0, 1, 1, 7, c.color); } },
  },
  {
    id: 'shape-steps', name: 'Steps', category: 'Shapes', tags: 'primitive basic stairs', mount: 'floor', colors: { color: '#a8b87c' },
    build(m, c) { for (let i = 0; i < 4; i++) m.box(0, 0, i * 5, 20, 20 - i * 5, 5, c.color); },
  },
  {
    id: 'shape-hex', name: 'Hexagon', category: 'Shapes', tags: 'primitive basic prism', mount: 'floor', colors: { color: '#c98ab0' },
    build(m, c) { for (let x = -10; x <= 10; x++) for (let z = -9; z <= 9; z++) if (Math.abs(z) <= 8.7 && Math.abs(x) * 0.866 + Math.abs(z) * 0.5 <= 8.8) m.box(x, 0, z, 1, 10, 1, c.color); },
  },
];
