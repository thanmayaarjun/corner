import type { AssetDef } from '../types';
import { glow, hash, mix, shade, wood, type VoxelModel } from '../voxel';

const BOOKS = [0x8c2f2b, 0xc98d3c, 0x2f5d50, 0x31456e, 0xe8dcc0, 0x6b3f5b, 0xd9693f, 0x4d6b3c];

/** A run of book spines along X, facing +Z. */
export function books(m: VoxelModel, x: number, y: number, z: number, w: number, maxH: number, d: number, seed = 0) {
  let i = x, n = 0;
  while (i < x + w) {
    const t = Math.min(1 + Math.floor(hash(i, seed, 1) * 2), x + w - i);
    const h = maxH - Math.floor(hash(i, seed, 2) * 3);
    const c = BOOKS[Math.floor(hash(n++, seed, 3) * BOOKS.length)];
    if (hash(i, seed, 4) > 0.1) m.box(i, y, z, t, h, d, (_, yy) => (yy === y + h - 2 ? mix(c, 0xf3dca0, 0.55) : c));
    i += t;
  }
}

const quilt = (base: number) => (x: number, y: number, z: number) => ((x + z) % 8 === 0 && y > 10 ? shade(base, 0.92) : base);

function mattress(m: VoxelModel, w: number, y: number, z0: number, z1: number, sheet: number, blanket: number) {
  m.soft(1, y, z0, w - 2, 5, z1 - z0, sheet);
  const start = z0 + 14;
  m.box(0, y - 1, start, w, 6, z1 - start, quilt(blanket)).box(1, y + 5, start, w - 2, 1, z1 - start - 1, quilt(blanket));
  m.box(0, y - 1, start, w, 6, 5, shade(blanket, 1.18)).box(1, y + 5, start, w - 2, 2, 5, shade(blanket, 1.18));
  const p = Math.floor((w - 6) / 2);
  m.soft(2, y + 4, z0 + 2, p, 4, 9, shade(sheet, 0.97)).soft(w - 2 - p, y + 4, z0 + 2, p, 4, 9, shade(sheet, 0.97));
}

function sofa(m: VoxelModel, w: number, c: Record<string, number>) {
  const f = c.fabric;
  for (const x of [2, w - 4]) for (const z of [2, 16]) m.box(x, 0, z, 2, 3, 2, c.legs);
  m.soft(0, 3, 0, w, 7, 20, shade(f, 0.93)).soft(0, 7, 0, w, 14, 6, f).soft(0, 5, 0, 5, 11, 20, f).soft(w - 5, 5, 0, 5, 11, 20, f);
  const seats = Math.round((w - 10) / 16), sw = Math.floor((w - 10) / seats);
  for (let i = 0; i < seats; i++) m.soft(5 + i * sw, 9, 5, sw, 4, 15, shade(f, 1.08)).soft(5 + i * sw, 12, 4, sw, 9, 4, shade(f, 1.04));
}

export const furniture: AssetDef[] = [
  {
    id: 'bed-single', name: 'Quilted Bed', category: 'Furniture', group: 'Beds', tags: 'sleep bedroom blanket pillow', mount: 'floor',
    colors: { frame: '#8a5a3a', blanket: '#6f9466', sheet: '#f4eee0' },
    build(m, c) {
      const f = wood(c.frame, 'x');
      m.box(0, 0, 0, 3, 5, 3, f).box(29, 0, 0, 3, 5, 3, f).box(0, 0, 49, 3, 5, 3, f).box(29, 0, 49, 3, 5, 3, f);
      m.box(0, 4, 0, 32, 4, 52, wood(c.frame, 'z')).box(0, 8, 0, 32, 14, 2, f).box(1, 22, 0, 30, 2, 2, f).box(4, 24, 0, 24, 1, 2, f);
      for (let x = 5; x < 28; x += 5) m.remove(x, 14, 0, 3, 6, 2).box(x, 14, 0, 3, 6, 1, shade(c.frame, 0.7));
      m.box(0, 8, 50, 32, 6, 2, f);
      mattress(m, 32, 8, 2, 50, c.sheet, c.blanket);
    },
  },
  {
    id: 'bed-storage', name: 'Drawer Bed', category: 'Furniture', group: 'Beds', tags: 'sleep bedroom storage dark wood', mount: 'floor',
    colors: { frame: '#4b2b24', blanket: '#2f6a43', sheet: '#f1ede4', handles: '#d9a441' },
    build(m, c) {
      m.box(0, 0, 8, 34, 10, 48, wood(c.frame, 'z')).box(0, 0, 0, 34, 28, 8, wood(c.frame, 'x'));
      m.remove(3, 14, 4, 13, 10, 4).remove(18, 14, 4, 13, 10, 4);
      books(m, 4, 14, 4, 9, 8, 3, 5);
      m.soft(20, 14, 4, 7, 7, 4, 0xf2f2ee).set(22, 18, 7, 0x222222).set(25, 18, 7, 0x222222);
      for (const z of [11, 27, 43]) for (const x of [-1, 34]) {
        m.box(x, 2, z, 1, 6, 12, shade(c.frame, 1.18)).box(x + (x < 0 ? -1 : 1), 5, z + 5, 1, 1, 3, c.handles);
      }
      mattress(m, 34, 10, 8, 55, c.sheet, c.blanket);
    },
  },
  {
    id: 'bed-loft', name: 'Loft Bed', category: 'Furniture', group: 'Beds', tags: 'sleep bunk ladder bedroom kids', mount: 'floor',
    colors: { frame: '#b5713f', blanket: '#ef7d86', sheet: '#ffe6d8' },
    build(m, c) {
      const f = wood(c.frame, 'y');
      for (const x of [0, 49]) for (const z of [0, 27]) m.box(x, 0, z, 3, 48, 3, f);
      m.box(0, 34, 0, 52, 4, 30, wood(c.frame, 'x'));
      for (const y of [43, 47]) m.box(0, y, 0, 52, 2, 2, wood(c.frame, 'x')).box(0, y, 28, 36, 2, 2, wood(c.frame, 'x')).box(0, y, 0, 2, 2, 30, f).box(50, y, 0, 2, 2, 30, f);
      m.soft(2, 38, 2, 48, 5, 26, c.sheet).soft(3, 42, 5, 9, 4, 20, shade(c.sheet, 0.96));
      m.box(16, 38, 2, 33, 6, 26, (x) => (Math.floor(x / 8) % 2 ? c.blanket : mix(c.blanket, 0xffffff, 0.35)));
      for (const x of [38, 47]) m.box(x, 0, 30, 2, 48, 2, f);
      for (let y = 6; y < 44; y += 7) m.box(40, y, 30, 7, 2, 2, wood(c.frame, 'x'));
    },
  },
  {
    id: 'sofa', name: 'Puffy Sofa', category: 'Furniture', group: 'Seating', tags: 'couch seat living room', mount: 'floor',
    colors: { fabric: '#e58a93', legs: '#5b3527' }, build: (m, c) => sofa(m, 42, c),
  },
  {
    id: 'armchair', name: 'Reading Chair', category: 'Furniture', group: 'Seating', tags: 'seat velvet couch', mount: 'floor',
    colors: { fabric: '#5b3a73', legs: '#c99b45' }, build: (m, c) => sofa(m, 26, c),
  },
  {
    id: 'desk', name: 'Writing Desk', category: 'Furniture', group: 'Tables', tags: 'table work study drawer', mount: 'floor',
    colors: { body: '#f2ede2', top: '#c9a273', handles: '#a9803f' },
    build(m, c) {
      m.box(0, 17, 0, 42, 2, 18, wood(c.top, 'x')).box(1, 0, 1, 14, 17, 16, c.body);
      m.remove(3, 2, 6, 10, 7, 11).box(3, 11, 17, 10, 4, 1, shade(c.body, 0.95)).box(6, 13, 18, 4, 1, 1, c.handles);
      m.box(39, 0, 1, 2, 17, 2, c.body).box(39, 0, 15, 2, 17, 2, c.body).box(15, 13, 1, 24, 4, 1, c.body);
    },
  },
  {
    id: 'desk-dark', name: 'Carved Desk', category: 'Furniture', group: 'Tables', tags: 'table work study gothic', mount: 'floor',
    colors: { body: '#2b2430', top: '#3a303f', handles: '#c99b45' },
    build(m, c) {
      m.box(0, 18, 0, 48, 2, 19, wood(c.top, 'x')).box(1, 17, 1, 46, 1, 17, shade(c.body, 1.3));
      for (const x of [1, 33]) {
        m.box(x, 0, 1, 14, 17, 17, c.body);
        for (const y of [2, 7, 12]) m.box(x + 1, y, 18, 12, 4, 1, shade(c.body, 1.35)).box(x + 6, y + 2, 19, 2, 1, 1, c.handles);
      }
    },
  },
  {
    id: 'desk-mushroom', name: 'Toadstool Desk', category: 'Furniture', group: 'Tables', tags: 'table mushroom fantasy fairy', mount: 'floor',
    colors: { cap: '#c5362f', stem: '#f0e6d2' },
    build(m, c) {
      m.tube(0, 0, 0, 7, 12, (x, y) => shade(c.stem, (x + y) % 5 === 0 ? 0.92 : 1), 5);
      for (let i = 0; i < 5; i++) m.tube(0, 12 + i, 0, 12 + Math.min(i, 3) * 1.7, 1, i < 2 ? shade(c.stem, 0.9) : (x, _, z) => (hash(Math.floor(x / 3), 1, Math.floor(z / 3)) > 0.82 ? 0xfff6e8 : c.cap));
    },
  },
  {
    id: 'chair-wood', name: 'Spindle Chair', category: 'Furniture', group: 'Seating', tags: 'seat dining', mount: 'floor',
    colors: { wood: '#a5673f', cushion: '#e9dcc0' },
    build(m, c) {
      const f = wood(c.wood, 'y');
      for (const x of [0, 12]) m.box(x, 0, 0, 2, 27, 2, f).box(x, 0, 12, 2, 11, 2, f);
      m.box(0, 11, 0, 14, 2, 14, wood(c.wood, 'z')).soft(1, 13, 2, 12, 2, 12, c.cushion).box(0, 25, 0, 14, 3, 2, wood(c.wood, 'x')).box(0, 5, 6, 14, 1, 1, f);
      for (const x of [4, 7, 10]) m.box(x - 1, 13, 0, 1, 12, 1, f);
    },
  },
  {
    id: 'chair-office', name: 'Swivel Chair', category: 'Furniture', group: 'Seating', tags: 'seat desk work', mount: 'floor',
    colors: { seat: '#cfc3a4', frame: '#26262c' },
    build(m, c) {
      m.line([-7, 1, 0], [7, 1, 0], c.frame).line([0, 1, -7], [0, 1, 7], c.frame).line([-5, 1, -5], [5, 1, 5], c.frame).line([-5, 1, 5], [5, 1, -5], c.frame);
      for (const [x, z] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) m.box(x - 1, 0, z - 1, 2, 2, 2, shade(c.frame, 0.7));
      m.tube(0, 2, 0, 1, 8, 0x8b8d95).soft(-8, 10, -7, 16, 4, 16, c.seat).box(-7, 9, -6, 14, 1, 14, c.frame);
      m.box(-1, 10, -9, 3, 7, 2, c.frame).soft(-7, 16, -10, 14, 17, 3, c.seat).soft(-6, 18, -11, 12, 13, 1, c.frame);
      for (const x of [-10, 8]) m.box(x, 11, -2, 2, 7, 2, c.frame).box(x, 18, -4, 2, 2, 10, c.frame);
    },
  },
  {
    id: 'bookcase', name: 'Tall Bookcase', category: 'Furniture', group: 'Storage', tags: 'shelf books library', mount: 'floor',
    colors: { wood: '#3a2a2b' },
    build(m, c) {
      const f = wood(c.wood, 'x');
      m.box(0, 0, 0, 34, 56, 1, shade(c.wood, 0.8)).box(0, 0, 0, 2, 56, 12, wood(c.wood, 'y')).box(32, 0, 0, 2, 56, 12, wood(c.wood, 'y'));
      for (const y of [0, 13, 26, 39, 54]) m.box(0, y, 0, 34, 2, 12, f);
      books(m, 2, 2, 2, 30, 10, 8, 1); books(m, 2, 15, 2, 18, 10, 8, 2); books(m, 2, 28, 2, 30, 10, 8, 3); books(m, 13, 41, 2, 19, 11, 8, 4);
      m.tube(26, 15, 6, 3, 4, 0xb8643f, 4).ball(26, 21, 6, 4, 3, 4, (x, y, z) => (hash(x, y, z) > 0.4 ? 0x4f8f4a : 0x3a7040));
      m.soft(4, 41, 4, 6, 6, 5, 0xe9c46a);
    },
  },
  {
    id: 'shelf-open', name: 'Oak Shelving', category: 'Furniture', group: 'Storage', tags: 'shelf storage display', mount: 'floor',
    colors: { wood: '#c58a4e', frame: '#33333b' },
    build(m, c) {
      for (const x of [0, 38]) m.box(x, 0, 0, 2, 42, 14, c.frame);
      for (const y of [1, 14, 27, 40]) m.box(0, y, 0, 40, 2, 14, wood(c.wood, 'x'));
      m.box(19, 3, 0, 1, 11, 14, c.frame);
      books(m, 3, 16, 3, 20, 9, 8, 9);
      m.box(3, 3, 3, 14, 8, 9, 0xd8c19a).box(8, 7, 12, 4, 1, 1, 0x8f7650).box(22, 3, 3, 14, 6, 9, 0x5d7f8f).box(27, 6, 12, 4, 1, 1, 0x34505c);
      m.tube(31, 16, 7, 3, 7, 0x7b9e9c, 2).tube(8, 29, 7, 3, 3, 0xe8ddcb, 4).ball(8, 34, 7, 4, 3, 4, 0x5f9b57).box(22, 29, 4, 12, 3, 8, 0x9a3d34).box(23, 32, 4, 10, 2, 7, 0xe2b65b);
    },
  },
  {
    id: 'shelf-arch', name: 'Arched Plush Shelf', category: 'Furniture', group: 'Storage', tags: 'shelf toys kids cute', mount: 'floor',
    colors: { frame: '#f3c3cf' },
    build(m, c) {
      const f = c.frame;
      m.box(0, 0, 0, 3, 44, 10, f).box(29, 0, 0, 3, 44, 10, f);
      for (let a = 0; a <= 40; a++) { const t = (a / 40) * Math.PI; m.box(Math.round(15 + Math.cos(t) * 14.5) - 1, 43 + Math.round(Math.sin(t) * 12), 0, 3, 3, 10, f); }
      for (const y of [4, 17, 30, 42]) m.box(3, y, 0, 26, 2, 10, shade(f, 0.95));
      const toy = (x: number, y: number, col: number) => m.soft(x, y, 3, 6, 5, 5, col).soft(x, y + 4, 3, 6, 5, 5, col).box(x, y + 9, 4, 2, 1, 2, col).box(x + 4, y + 9, 4, 2, 1, 2, col).set(x + 1, y + 6, 8, 0x20202a).set(x + 4, y + 6, 8, 0x20202a);
      toy(5, 6, 0x8fbf7f); toy(13, 6, 0xf0ece2); toy(21, 6, 0xc99566); toy(5, 19, 0x9a9aa6); toy(20, 19, 0xefe3cf); toy(12, 32, 0xe7a6ad); toy(21, 32, 0x7fa6c9);
    },
  },
  {
    id: 'shelf-low', name: 'Cube Shelf', category: 'Furniture', group: 'Storage', tags: 'storage books records low', mount: 'floor',
    colors: { frame: '#2b2c36' },
    build(m, c) {
      m.box(0, 0, 0, 38, 20, 12, c.frame).remove(2, 2, 2, 16, 7, 10).remove(20, 2, 2, 16, 7, 10).remove(2, 11, 2, 16, 7, 10).remove(20, 11, 2, 16, 7, 10);
      const rainbow = [0xe5484d, 0xf0913a, 0xf4cf4b, 0x61b15a, 0x3f8fd0, 0x7b61c4];
      for (let i = 0; i < 16; i++) m.box(2 + i, 11, 2, 1, 5 + (i % 3 === 0 ? 1 : 0), 8, rainbow[Math.floor(i / 2.7) % 6]);
      books(m, 20, 2, 2, 16, 6, 8, 12);
      m.box(21, 11, 3, 14, 5, 8, 0xe48d96).box(3, 2, 3, 14, 4, 8, 0xe7e2d6);
    },
  },
  {
    id: 'cabinet', name: 'Low Cabinet', category: 'Furniture', group: 'Storage', tags: 'dresser storage sideboard', mount: 'floor',
    colors: { wood: '#54302a', handles: '#dfae4c' },
    build(m, c) {
      m.box(1, 0, 1, 34, 2, 14, shade(c.wood, 0.7)).box(0, 2, 0, 36, 18, 16, wood(c.wood, 'x')).box(-1, 20, -1 + 1, 38, 2, 17, wood(shade(c.wood, 1.18), 'x'));
      for (const x of [2, 19]) m.soft(x, 4, 16, 15, 14, 1, shade(c.wood, 1.2));
      m.box(15, 9, 17, 1, 5, 1, c.handles).box(20, 9, 17, 1, 5, 1, c.handles);
    },
  },
  {
    id: 'nightstand', name: 'Nightstand', category: 'Furniture', group: 'Tables', tags: 'bedside table drawer', mount: 'floor',
    colors: { wood: '#8a5a3a', handles: '#dfae4c' },
    build(m, c) {
      m.box(0, 15, 0, 18, 2, 15, wood(c.wood, 'x')).box(1, 9, 1, 16, 6, 13, wood(shade(c.wood, 0.93), 'x')).box(1, 2, 1, 16, 1, 13, c.wood);
      for (const x of [1, 15]) for (const z of [1, 12]) m.box(x, 0, z, 2, 9, 2, c.wood);
      m.box(3, 10, 14, 12, 4, 1, shade(c.wood, 1.15)).box(8, 12, 15, 2, 1, 1, c.handles);
      books(m, 4, 3, 4, 9, 5, 7, 21);
    },
  },
  {
    id: 'table-round', name: 'Round Table', category: 'Furniture', group: 'Tables', tags: 'coffee side cafe', mount: 'floor',
    colors: { wood: '#b98050' },
    build(m, c) { m.tube(0, 0, 0, 6, 1, c.wood).tube(0, 1, 0, 2, 13, wood(c.wood, 'y'), 1.5).tube(0, 14, 0, 11, 2, wood(c.wood, 'x')); },
  },
  {
    id: 'stool', name: 'Plant Stool', category: 'Furniture', group: 'Tables', tags: 'side table small', mount: 'floor',
    colors: { wood: '#a8683f' },
    build(m, c) { for (const x of [0, 8]) for (const z of [0, 8]) m.box(x, 0, z, 2, 16, 2, wood(c.wood, 'y')); m.box(1, 6, 1, 8, 1, 8, c.wood).box(-1, 16, -1, 12, 2, 12, wood(c.wood, 'x')); },
  },
  {
    id: 'pouf', name: 'Floor Pouf', category: 'Furniture', group: 'Seating', tags: 'cushion seat beanbag', mount: 'floor',
    colors: { fabric: '#3f7a45' },
    build(m, c) { m.ball(0, 6, 0, 11, 7, 11, (x, _, z) => shade(c.fabric, Math.floor(((Math.atan2(z, x) + 4) * 16) / 6.283) % 2 ? 1.12 : 0.9)).tube(0, 13, 0, 1.5, 1, shade(c.fabric, 0.7)); m.remove(-12, -2, -12, 25, 2, 25); },
  },
  {
    id: 'vanity', name: 'Vanity Table', category: 'Furniture', group: 'Tables', tags: 'makeup mirror dresser beauty', mount: 'floor',
    colors: { body: '#f6ece4', accent: '#e9a9b4' },
    build(m, c) {
      for (const x of [0, 32]) for (const z of [0, 12]) m.box(x, 0, z, 2, 12, 2, c.body);
      m.box(0, 12, 0, 34, 6, 14, c.body).box(-1, 18, 0, 36, 1, 15, shade(c.body, 1.03));
      for (const x of [2, 13, 24]) m.box(x, 13, 14, 8, 4, 1, c.accent).box(x + 3, 15, 15, 2, 1, 1, 0xd9a441);
      for (let x = -11; x <= 11; x++) for (let y = -14; y <= 14; y++) { const d = (x / 11) ** 2 + (y / 14) ** 2; if (d <= 1.03) m.set(17 + x, 34 + y, 1, d > 0.72 ? 0xe0b257 : (x + y) % 9 < 2 ? 0xe9f3f6 : 0xc4dbe3); }
      m.box(3, 19, 4, 3, 5, 3, 0xe5657a).box(8, 19, 6, 2, 3, 2, 0x8b5fb0).box(26, 19, 5, 5, 2, 4, 0x2a2a33).box(24, 19, 9, 1, 4, 1, 0xc5362f);
    },
  },
  {
    id: 'bathtub', name: 'Soaking Tub', category: 'Furniture', group: 'Bathroom', tags: 'bath bathroom water wash', mount: 'floor',
    colors: { tub: '#f7f6f2', water: '#8fd0e4' },
    build(m, c) {
      m.soft(0, 2, 0, 44, 16, 22, c.tub).box(1, 17, 1, 42, 2, 20, shade(c.tub, 0.97)).remove(3, 6, 3, 38, 14, 16).box(3, 5, 3, 38, 9, 16, (x, _, z) => (hash(x, 0, z) > 0.86 ? 0xffffff : c.water));
      for (const x of [3, 38]) for (const z of [2, 17]) m.box(x, 0, z, 3, 2, 3, 0xd9a441);
      m.box(39, 19, 10, 2, 7, 2, 0xc9ccd4).box(35, 25, 10, 5, 2, 2, 0xc9ccd4);
      for (let i = 0; i < 26; i++) m.set(5 + hash(i, 1) * 14, 14 + hash(i, 2) * 2, 5 + hash(i, 3) * 12, 0xffffff);
    },
  },
  {
    id: 'chest', name: 'Chained Chest', category: 'Furniture', group: 'Storage', tags: 'treasure trunk storage gold', mount: 'floor',
    colors: { wood: '#5a3224', metal: '#d3a03a' },
    build(m, c) {
      m.box(0, 0, 0, 30, 11, 18, wood(c.wood, 'x')).remove(2, 3, 2, 26, 8, 14).box(2, 3, 2, 26, 4, 14, (x, y, z) => (hash(x, y, z) > 0.9 ? 0x5fc9a8 : hash(x, z) > 0.6 ? 0xf7d774 : 0xe0a93a));
      for (const x of [3, 25]) m.box(x, 0, -1, 2, 11, 1, c.metal).box(x, 0, 18, 2, 11, 1, c.metal);
      m.box(0, 10, 18, 30, 1, 1, c.metal);
      for (let x = 5; x < 25; x++) if (x % 3) m.set(x, 5 + Math.round(((x - 15) / 6) ** 2), 18, shade(c.metal, 1.15));
    },
    moving: {
      pivot: [15, 11, 0], turn: [-100, 0, 0],
      build(m, c) {
        m.soft(0, 11, 0, 30, 6, 18, wood(shade(c.wood, 1.15), 'x')).remove(2, 11, 2, 26, 3, 14);
        for (const x of [3, 25]) m.box(x, 11, -1, 2, 5, 1, c.metal).box(x, 11, 18, 2, 5, 1, c.metal).box(x, 16, 1, 2, 1, 16, c.metal);
        m.box(13, 8, 18, 4, 5, 2, c.metal).set(14, 10, 20, 0x2a1a14);
      },
    },
  },
  {
    id: 'desk-monitor', name: 'Desktop Computer', category: 'Furniture', group: 'Leisure', tags: 'monitor screen keyboard pc tech', mount: 'floor',
    colors: { body: '#d9dbe0' },
    build(m, c) {
      m.box(-6, 0, -4, 12, 1, 7, c.body).box(-1, 1, -3, 3, 6, 2, shade(c.body, 0.9)).box(-13, 6, -2, 26, 17, 2, c.body);
      m.box(-12, 9, 0, 24, 13, 1, (x, y) => glow(mix(mix(0xf6906a, 0x5a7fd6, (x + 12) / 24), 0xf7d774, y > 18 ? 0.3 : hash(x, y) > 0.96 ? 0.6 : 0)));
      m.box(-9, 0, 6, 17, 1, 6, (x, _, z) => ((x + z) % 2 ? 0xf1f1f1 : 0xd0d2d8)).soft(10, 0, 7, 3, 2, 4, 0xf4f4f4);
    },
  },
];
