import type { AssetDef, AssetLight } from '../types';
import { glow, hash, mix, shade, speckle, wood, type VoxelModel } from '../voxel';
import { books } from './furniture';
import { strand } from './nature';

const warm = (intensity: number, at: AssetLight['at'], color = '#ffb35c'): AssetLight => ({ color, intensity, at });

function framed(m: VoxelModel, w: number, h: number, frame: number, art: (u: number, v: number, x: number, y: number) => number, ornate = false) {
  m.box(0, 0, 0, w, h, 2, frame).box(2, 2, 1, w - 4, h - 4, 1, (x, y) => art((x - 2) / (w - 5), (y - 2) / (h - 5), x, y));
  if (ornate) for (let i = 0; i < w; i += 3) for (const y of [-1, h]) m.set(i, y, 1, shade(frame, 1.15));
  if (ornate) for (let i = 0; i < h; i += 3) for (const x of [-1, w]) m.set(x, i, 1, shade(frame, 1.15));
}

function rug(m: VoxelModel, rx: number, rz: number, inside: (x: number, z: number) => boolean, paint: (x: number, z: number) => number) {
  for (let x = -rx; x <= rx; x++) for (let z = -rz; z <= rz; z++) if (inside(x, z)) m.set(x, 0, z, paint(x, z));
}

const disc = (r: number) => (x: number, z: number) => x * x + z * z <= r * r;

function lampShade(m: VoxelModel, y: number, r: number, h: number, c: number) {
  m.tube(0, y, 0, r, h, (x, yy) => glow(mix(c, 0xfff0c4, 0.35 + 0.3 * (1 - Math.abs((yy - y) / h - 0.4)) + ((x + 40) % 2) * 0.04)), r * 0.72);
}

export const decor: AssetDef[] = [
  {
    id: 'rug-clover', name: 'Clover Rug', category: 'Decor', tags: 'carpet floor green flowers', mount: 'floor', colors: { base: '#5c8a4e', petals: '#fbf7e6' },
    build(m, c) {
      const inside = (x: number, z: number) => { const a = Math.atan2(z, x), r = 25 + Math.sin(a * 3 + 1) * 3.5 + Math.sin(a * 5) * 2; return (x / 1.25) ** 2 + z * z <= r * r; };
      rug(m, 36, 32, inside, (x, z) => shade(c.base, 0.92 + Math.floor(hash(x >> 1, z >> 1) * 3) * 0.07));
      for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
        const x = i * 6 + Math.round(hash(i, j, 1) * 4), z = j * 5 + Math.round(hash(i, j, 2) * 3);
        if (hash(i, j, 3) < 0.22 || ![-2, 2].every((d) => inside(x + d, z + d) && inside(x - d, z + d))) continue;
        for (const [a, b] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) m.set(x + a, 0, z + b, c.petals);
        m.set(x, 0, z, 0xf0cf57);
      }
    },
  },
  {
    id: 'rug-moon', name: 'Moon Rug', category: 'Decor', tags: 'carpet floor night stars round', mount: 'floor', colors: { base: '#23202e', moon: '#efe8d6' },
    build(m, c) {
      rug(m, 27, 27, disc(27), (x, z) => {
        const crescent = x * x + z * z < 23 ** 2 && (x - 9) ** 2 + (z + 5) ** 2 > 19 ** 2;
        const star = [[8, -9, 5], [14, 5, 3], [2, 4, 3], [4, -18, 2]].some(([a, b, r]) => (x === a && Math.abs(z - b) <= r) || (z === b && Math.abs(x - a) <= r) || (Math.abs(x - a) <= 1 && Math.abs(z - b) <= 1));
        return x * x + z * z > 25.5 ** 2 ? c.moon : crescent ? shade(c.moon, 0.93 + hash(x >> 2, z >> 2) * 0.07) : star ? c.moon : c.base;
      });
    },
  },
  {
    id: 'rug-marigold', name: 'Marigold Rug', category: 'Decor', tags: 'carpet floor flower round orange', mount: 'floor', colors: { petals: '#e08a2e', center: '#6b3a1e' },
    build(m, c) {
      const petal = (x: number, z: number) => Math.abs(Math.sin(Math.atan2(z, x) * 8));
      rug(m, 25, 25, (x, z) => Math.hypot(x, z) <= 20 + petal(x, z) * 5, (x, z) => { const d = Math.hypot(x, z); return d < 6 ? c.center : shade(c.petals, petal(x, z) < 0.3 ? 0.72 : d > 14 ? 1.1 : 0.95); });
    },
  },
  {
    id: 'rug-leaf', name: 'Leaf Rug', category: 'Decor', tags: 'carpet floor green nature', mount: 'floor', colors: { leaf: '#6f9f6a' },
    build(m, c) {
      const inside = (x: number, z: number) => Math.abs(x) <= 17 * Math.sin(Math.PI * Math.min(1, Math.max(0, (z + 24) / 48)) ** 0.8);
      rug(m, 18, 24, inside, (x, z) => (!inside(x + 1, z) || !inside(x - 1, z) ? shade(c.leaf, 0.55) : x === 0 || (z + Math.abs(x)) % 9 === 0 ? shade(c.leaf, 1.35) : shade(c.leaf, 0.95 + hash(x >> 1, z >> 1) * 0.1)));
      m.box(0, 0, 24, 2, 1, 8, shade(c.leaf, 0.6));
    },
  },
  {
    id: 'rug-stripe', name: 'Tasselled Stripe Rug', category: 'Decor', tags: 'carpet floor woven blue', mount: 'floor', colors: { main: '#3f6f9c', accent: '#a9cbe0' },
    build(m, c) {
      rug(m, 30, 20, () => true, (x) => { const s = ((x + 60) % 8 + 8) % 8; return s < 1 ? c.accent : shade(c.main, 1.15 - s * 0.06); });
      for (let z = -20; z <= 20; z += 2) m.box(-33, 0, z, 3, 1, 1, c.accent).box(31, 0, z, 3, 1, 1, c.accent);
    },
  },
  {
    id: 'rug-lattice', name: 'Lattice Rug', category: 'Decor', tags: 'carpet floor diamond emerald', mount: 'floor', colors: { main: '#1f7f64', accent: '#62cfa0' },
    build(m, c) { rug(m, 28, 18, () => true, (x, z) => (Math.abs(x) > 26 || Math.abs(z) > 16 ? shade(c.main, 0.7) : ((x + z + 80) % 10 === 0 || (x - z + 80) % 10 === 0) && x % 3 ? c.accent : c.main)); },
  },
  {
    id: 'rug-mandala', name: 'Mandala Mat', category: 'Decor', tags: 'carpet floor round gold', mount: 'floor', colors: { gold: '#d29d3e', ink: '#38281c' },
    build(m, c) { rug(m, 16, 16, disc(16), (x, z) => { const d = Math.hypot(x, z); return d > 14.5 || (d > 10.5 && d < 12) ? c.ink : d < 9 && Math.abs(Math.cos(Math.atan2(z, x) * 4)) * 8 > d - 0.5 && d > 3 && (x + z) % 2 === 0 ? shade(c.ink, 1.5) : c.gold; }); },
  },
  {
    id: 'train-set', name: 'Toy Train Set', category: 'Decor', tags: 'toy railway kids track', mount: 'floor', colors: { train: '#d8342f', track: '#2b2b33' },
    build(m, c) {
      for (let x = -20; x <= 20; x++) for (let z = -12; z <= 12; z++) {
        const dx = Math.max(0, Math.abs(x) - 14), dz = Math.max(0, Math.abs(z) - 6), d = Math.hypot(dx, dz);
        const ring = dx && dz ? d : Math.max(dx, dz);
        if (ring >= 3.6 && ring <= 6.2) m.set(x, 0, z, (x + z) % 3 === 0 ? 0x6b5140 : c.track);
      }
      for (const [x, w] of [[-12, 9], [-2, 9], [8, 10]]) {
        m.box(x, 1, 9, w, 1, 4, 0x1f1f26).soft(x, 2, 9, w, 5, 4, (_, y) => (y === 4 ? 0xf6f2e8 : c.train));
        for (let i = x + 2; i < x + w - 1; i += 3) m.set(i, 5, 12, 0x9fd3e8).set(i + 1, 5, 12, 0x9fd3e8);
      }
      m.box(17, 3, 10, 1, 2, 2, glow(0xffe08a));
    },
  },
  {
    id: 'portrait', name: 'Gilded Portrait', category: 'Decor', tags: 'painting picture frame art gold', mount: 'wall', colors: { frame: '#d19a35' },
    build: (m, c) => framed(m, 22, 30, c.frame, (u, v) => {
      const head = ((u - 0.5) / 0.2) ** 2 + ((v - 0.66) / 0.16) ** 2, hair = ((u - 0.5) / 0.28) ** 2 + ((v - 0.68) / 0.24) ** 2;
      if (head < 1) return v > 0.76 ? 0x3a2418 : 0xe0b089;
      if (hair < 1) return 0x3a2418;
      if (v < 0.48 && Math.abs(u - 0.5) < 0.16 + (0.48 - v) * 0.8) return Math.abs(u - 0.5) < 0.05 ? 0xf0e6d0 : 0x8e2f33;
      return mix(0x24332b, 0x465a43, v);
    }, true),
  },
  {
    id: 'painting-hills', name: 'Hillside Painting', category: 'Decor', tags: 'picture frame art landscape', mount: 'wall', colors: { frame: '#5b3527' },
    build: (m, c) => framed(m, 30, 22, c.frame, (u, v) => {
      if (Math.hypot((u - 0.74) * 1.4, v - 0.74) < 0.11) return 0xfbe7a6;
      if (v < 0.24 + Math.sin(u * 5) * 0.08) return 0x3f6b45;
      if (v < 0.42 + Math.sin(u * 7 + 2) * 0.09) return 0x7ba35c;
      return mix(0xf4b47c, 0x7fb1c9, Math.min(1, (v - 0.35) * 1.6));
    }),
  },
  {
    id: 'poster-flower', name: 'Record Poster', category: 'Decor', tags: 'picture frame art vinyl flower', mount: 'wall', colors: { frame: '#6b432c', flower: '#e79a34' },
    build: (m, c) => framed(m, 18, 24, c.frame, (u, v) => {
      const x = (u - 0.5) * 14, y = (v - 0.56) * 20, d = Math.hypot(x, y);
      return d < 1.2 ? 0x2a1c14 : d < 3.4 ? c.flower : d < 6.2 ? (Math.round(d * 2) % 3 ? 0x25232a : 0x3b3842) : v < 0.14 && Math.abs(u - 0.5) < 0.3 ? 0x8a7b68 : 0xf1e9d8;
    }),
  },
  {
    id: 'tapestry-sun', name: 'Sun Tapestry', category: 'Decor', tags: 'wall hanging celestial moon', mount: 'wall', colors: { cloth: '#3b2438', gold: '#e8b04a' },
    build(m, c) {
      m.box(0, 2, 0, 44, 28, 1, (x, y) => {
        const dx = x - 21.5, dy = y - 16, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        if (d < 5 || (d < 10.5 && Math.abs(Math.sin(a * 6)) > 0.72 && d > 6)) return c.gold;
        for (const [mx, my] of [[5, 7], [5, 16], [5, 25], [38, 7], [38, 16], [38, 25]]) { const e = Math.hypot(x - mx, y - my); if (e < 3 && Math.hypot(x - mx - 1.6, y - my) > 2.2) return c.gold; }
        return x < 1 || x > 42 || y < 3 || y > 28 ? shade(c.gold, 0.7) : hash(x, y) > 0.985 ? c.gold : c.cloth;
      });
      for (let x = 0; x < 44; x += 2) m.box(x, 0, 0, 1, 2, 1, shade(c.gold, 0.8));
      m.box(-2, 30, 0, 48, 1, 2, 0x6b432c);
    },
  },
  {
    id: 'mirror-arch', name: 'Arched Mirror', category: 'Decor', tags: 'reflection ornate gothic', mount: 'wall', colors: { frame: '#4a3022' },
    build(m, c) {
      for (let x = 0; x < 24; x++) for (let y = 0; y < 50; y++) {
        const dy = y - 36, d = dy > 0 ? Math.hypot(x - 11.5, dy) : Math.abs(x - 11.5);
        if (d > 12.4) continue;
        if (d > 9 || y < 4) m.box(x, y, 0, 1, 1, 3, shade(c.frame, (x + y) % 4 === 0 ? 1.4 : 1)); else m.box(x, y, 0, 1, 1, 1, (x + y) % 17 < 3 ? 0xdfeef2 : mix(0x8fb0ba, 0xbfd6dc, y / 50));
      }
      m.box(10, 48, 0, 4, 4, 3, 0xd19a35);
    },
  },
  {
    id: 'clock', name: 'Wall Clock', category: 'Decor', tags: 'time round', mount: 'wall', colors: { rim: '#3a3036', face: '#f5efe1' },
    build(m, c) {
      for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) { const d = Math.hypot(x, y); if (d <= 9.3) m.box(x, y, 0, 1, 1, d > 7.4 ? 3 : 2, d > 7.4 ? c.rim : c.face); }
      for (const [x, y] of [[0, 6], [0, -6], [6, 0], [-6, 0]]) m.set(x, y, 1, c.rim);
      m.line([0, 0, 2], [0, 5, 2], c.rim).line([0, 0, 2], [3, -2, 2], 0xc5362f);
    },
  },
  {
    id: 'sign-open', name: 'Hello Sign', category: 'Decor', tags: 'text board neon', mount: 'wall', colors: { board: '#26222e', text: '#ff9f7a' },
    light: { color: '#ff9f7a', intensity: 260, at: [0, 6, 8] },
    build(m, c) {
      const L: Record<string, string[]> = { h: ['X X', 'X X', 'XXX', 'X X', 'X X'], e: ['XXX', 'X  ', 'XX ', 'X  ', 'XXX'], l: ['X  ', 'X  ', 'X  ', 'X  ', 'XXX'], o: ['XXX', 'X X', 'X X', 'X X', 'XXX'] };
      m.soft(0, 0, 0, 27, 11, 2, c.board);
      [...'hello'].forEach((ch, i) => m.sprite(4 + i * 4, 3, 2, L[ch], { X: glow(c.text) }));
    },
  },
  {
    id: 'shelf-wall', name: 'Floating Shelf', category: 'Decor', tags: 'wall display ledge plants', mount: 'wall', holds: true, colors: { wood: '#a8683f' },
    build(m, c) {
      m.box(0, 0, 0, 32, 2, 9, wood(c.wood, 'x')).box(4, -4, 0, 2, 4, 5, c.wood).box(26, -4, 0, 2, 4, 5, c.wood);
      m.box(3, 2, 2, 6, 5, 6, 0xf3efe6).soft(4, 7, 3, 4, 8, 4, (x) => (x % 2 ? 0x4f9a5b : 0x3f8a4c));
      books(m, 12, 2, 2, 8, 9, 6, 33);
      m.tube(26, 2, 5, 3, 5, 0xc98d5a, 2.4).ball(26, 10, 5, 4, 3, 3, speckle([0x4f8f4a, 0x3a7040]));
      strand(m, 29, 8, 8, 13, 0x4f8f4a, 4);
    },
  },
  {
    id: 'fairy-lights', name: 'Fairy Lights', category: 'Decor', tags: 'string bulbs garland glow', mount: 'wall', colors: { bulbs: '#ffc65a', wire: '#3a4a34' },
    light: warm(520, [0, 4, 8]),
    build(m, c) {
      for (let x = 0; x < 72; x++) {
        const y = Math.round(Math.abs(Math.cos((x / 24) * Math.PI)) * 7);
        m.set(x, y, 0, c.wire);
        if (x % 5 === 2) m.box(x, y - 2, 0, 2, 2, 2, glow(c.bulbs));
      }
    },
  },
  {
    id: 'garland-stars', name: 'Star Garland', category: 'Decor', tags: 'hanging moon stars string glow', mount: 'wall', colors: { glow: '#ffdf6b', cord: '#2e2e38' },
    light: warm(300, [0, 18, 8], '#ffdf8b'),
    build(m, c) {
      m.box(-1, 34, 0, 42, 1, 1, c.cord);
      for (let i = 0; i < 9; i++) {
        const x = i * 5, len = 10 + Math.floor(hash(i, 4) * 18);
        m.box(x, 34 - len, 0, 1, len, 1, c.cord);
        for (let k = 3; k < len; k += 5) m.set(x + (k % 2 ? 1 : -1), 34 - k, 0, glow(i % 3 ? c.glow : 0xfff7e0));
        const y = 30 - len;
        if (i % 2) for (const [a, b] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) m.set(x + a, y + b + 2, 0, glow(0xfff7e0));
        else m.sprite(x - 1, y, 0, [' XX', 'XX ', 'X  ', 'XX ', ' XX'], { X: glow(c.glow) });
      }
    },
  },
  {
    id: 'lamp-mushroom', name: 'Mushroom Lamp', category: 'Decor', tags: 'light table toadstool glow', mount: 'floor', colors: { cap: '#e2453a', stem: '#f6eede' },
    light: warm(420, [0, 8, 6], '#ff9a6b'),
    build(m, c) {
      m.tube(0, 0, 0, 3.4, 2, shade(c.stem, 0.9)).tube(0, 2, 0, 2.6, 6, c.stem, 2);
      for (let i = 0; i < 6; i++) m.tube(0, 8 + i, 0, Math.sqrt(36 - (i * 0.95) ** 2), 1, (x, y, z) => glow(hash(Math.floor((x + 1) / 2), Math.floor(y / 2), Math.floor(z / 2)) > 0.78 ? 0xfff2dd : i === 0 ? mix(c.cap, 0xffd9a0, 0.45) : c.cap));
    },
  },
  {
    id: 'lamp-table', name: 'Table Lamp', category: 'Decor', tags: 'light bedside glow', mount: 'floor', colors: { shade: '#ffd9a0', base: '#8c6a4f' },
    light: warm(480, [0, 12, 4]),
    build(m, c) { m.tube(0, 0, 0, 3.6, 1, c.base).ball(0, 3, 0, 2.6, 3, 2.6, c.base).box(0, 5, 0, 1, 4, 1, c.base); lampShade(m, 9, 6, 8, c.shade); },
  },
  {
    id: 'lamp-floor', name: 'Floor Lamp', category: 'Decor', tags: 'light standing glow', mount: 'floor', colors: { shade: '#ffdca8', base: '#a87a4a' },
    light: warm(900, [0, 42, 0]),
    build(m, c) {
      for (const [x, z] of [[6, 0], [-3, 5], [-3, -5]]) m.line([0, 9, 0], [x, 0, z], wood(c.base, 'y'));
      m.box(0, 8, 0, 1, 28, 1, c.base); lampShade(m, 35, 8, 12, c.shade);
    },
  },
  {
    id: 'lamp-lily', name: 'Lily Floor Lamp', category: 'Decor', tags: 'light standing flower glow', mount: 'floor', colors: { petals: '#f6c9c9', stem: '#6f9f4f' },
    light: warm(700, [0, 40, 0], '#ffc7a6'),
    build(m, c) {
      m.tube(0, 0, 0, 7, 2, (x, _, z) => shade(c.stem, (x * z) % 3 ? 1 : 0.85)).box(0, 2, 0, 1, 40, 1, c.stem);
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) m.line([0, 46, 0], [x * 8, 43, z * 8], c.stem).line([0, 45, 0], [x * 6, 41, z * 6], glow(c.petals));
      m.ball(0, 41, 0, 5, 4, 5, (x, _, z) => glow(shade(c.petals, (x + z) % 2 ? 1 : 0.92)));
    },
  },
  {
    id: 'lamp-lava', name: 'Bubble Lamp', category: 'Decor', tags: 'light retro glow', mount: 'floor', colors: { fluid: '#ff7aa8', metal: '#a9adb8' },
    light: warm(300, [0, 9, 5], '#ff7aa8'),
    build(m, c) {
      m.tube(0, 0, 0, 4, 4, c.metal, 2.4).tube(0, 4, 0, 3.2, 12, (x, y, z) => glow(hash(x >> 1, y >> 1, z >> 1) > 0.62 ? mix(c.fluid, 0xffffff, 0.35) : c.fluid), 2).tube(0, 16, 0, 2, 3, c.metal, 1);
    },
  },
  {
    id: 'candles', name: 'Melted Candles', category: 'Decor', tags: 'light flame wax glow', mount: 'floor', colors: { wax: '#f3e6c8' },
    light: warm(260, [0, 14, 2], '#ffa24a'),
    build(m, c) {
      for (const [x, z, h] of [[0, 0, 9], [5, 1, 6], [-4, 2, 4]]) m.tube(x, 0, z, 2, h, (a, y, b) => shade(c.wax, 0.93 + hash(a, y >> 1, b) * 0.09)).set(x, h, z, 0x33251d).set(x, h + 1, z, glow(0xffb23f)).set(x, h + 2, z, glow(0xffe9a8));
    },
  },
  {
    id: 'book-stack', name: 'Book Stack', category: 'Decor', tags: 'books reading pile', mount: 'floor', colors: { top: '#6f8f3f' },
    build(m, c) {
      [0x8e2f33, 0xe6d8b4, 0x4b2f2a, 0xc98d3c, c.top].forEach((col, i) => { const o = i % 2; m.box(-6 + o, i * 3, -5 + o, 12, 3, 9, col).box(-5 + o, i * 3 + 1, -5 + o, 12, 1, 10, 0xf5edd8); });
    },
  },
  {
    id: 'plush-dino', name: 'Dino Plush', category: 'Decor', tags: 'toy stuffed animal kids', mount: 'floor', colors: { body: '#8dbf7a', spikes: '#e9a24c' },
    build(m, c) {
      m.soft(-4, 0, -4, 9, 9, 9, c.body).soft(-4, 8, -1, 9, 8, 10, c.body).box(-4, 0, 4, 3, 2, 4, c.body).box(2, 0, 4, 3, 2, 4, c.body).box(-1, 1, -9, 3, 3, 5, c.body);
      for (const [y, z] of [[16, 1], [15, -2], [10, -5], [6, -5], [4, -8]]) m.box(0, y, z, 1, 2, 2, c.spikes);
      m.box(-3, 12, 9, 1, 2, 1, 0x20242a).box(3, 12, 9, 1, 2, 1, 0x20242a).box(-2, 2, 5, 5, 5, 1, mix(c.body, 0xffffff, 0.45));
    },
  },
  {
    id: 'cat', name: 'Sleepy Cat', category: 'Decor', tags: 'animal pet kitten', mount: 'floor', colors: { fur: '#e0954f', belly: '#fbf0de' },
    build(m, c) {
      const fur = (x: number, y: number) => shade(c.fur, (x + 40) % 4 === 0 && y > 4 ? 0.76 : 1);
      m.soft(-9, 0, -5, 17, 8, 10, fur).soft(5, 3, -4, 8, 8, 9, fur).box(6, 11, -3, 2, 2, 2, c.fur).box(10, 11, -3, 2, 2, 2, c.fur).box(6, 11, 2, 2, 2, 2, c.fur).box(10, 11, 2, 2, 2, 2, c.fur).remove(8, 11, -4, 5, 2, 9);
      m.box(13, 5, -1, 1, 2, 3, c.belly).set(13, 7, -2, 0x2b2020).set(13, 7, 2, 0x2b2020).set(13, 6, 0, 0xe58a93);
      m.box(-11, 0, -4, 3, 3, 9, fur).box(-9, 0, 5, 12, 3, 2, fur).box(3, 0, 5, 2, 3, 2, c.belly);
    },
  },
  {
    id: 'trophy', name: 'Gold Trophy', category: 'Decor', tags: 'award cup winner', mount: 'floor', colors: { gold: '#edb33c' },
    build(m, c) { m.box(-3, 0, -3, 7, 3, 7, 0x33303a).tube(0, 3, 0, 1, 3, c.gold).tube(0, 6, 0, 2, 7, (x) => shade(c.gold, x < 0 ? 1.12 : 1), 4).box(-6, 8, 0, 1, 4, 1, c.gold).box(6, 8, 0, 1, 4, 1, c.gold).box(-6, 12, 0, 3, 1, 1, c.gold).box(4, 12, 0, 3, 1, 1, c.gold); },
  },
  {
    id: 'guitar', name: 'Folk Guitar', category: 'Decor', tags: 'music instrument', mount: 'floor', colors: { body: '#c9803d' },
    build(m, c) {
      for (let x = -8; x <= 8; x++) for (let y = 0; y < 23; y++) { const a = (x / 8) ** 2 + ((y - 7) / 7.4) ** 2, b = (x / 6) ** 2 + ((y - 16) / 6.5) ** 2; if (a <= 1 || b <= 1) m.box(x, y, 0, 1, 1, 4, Math.hypot(x, y - 13) < 2.8 ? 0x2a1c14 : shade(c.body, (a > 0.8 && b > 1) || (b > 0.8 && a > 1) ? 0.6 : 1)); }
      m.box(-1, 20, 3, 3, 24, 2, 0x4b2f22).box(-2, 44, 3, 5, 6, 2, 0x5c3b2a).box(0, 6, 4, 1, 40, 1, 0xe9e2d0).box(-3, 5, 4, 7, 1, 1, 0x2a1c14);
    },
  },
  {
    id: 'record-player', name: 'Record Player', category: 'Decor', tags: 'music vinyl turntable', mount: 'floor', colors: { case: '#b0573f' },
    build(m, c) { m.box(0, 0, 0, 20, 5, 16, c.case).box(1, 5, 1, 18, 1, 14, 0xeadfc8); for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) { const d = Math.hypot(x, z); if (d <= 6.3) m.set(8 + x, 6, 8 + z, d < 1.8 ? 0xe79a34 : Math.round(d) % 2 ? 0x1d1c22 : 0x2c2a33); } m.box(17, 6, 3, 1, 2, 1, 0xb9bcc6).line([17, 7, 3], [12, 7, 10], 0xb9bcc6); },
  },
];
