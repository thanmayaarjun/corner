import type { AssetDef } from '../types';
import { glass, glow, hash, mix, shade, wood } from '../voxel';

/** Small decorative objects. */
export const curios: AssetDef[] = [
  {
    id: 'aquarium', name: 'Aquarium', category: 'Decor', tags: 'fish tank water pet', mount: 'floor', colors: { frame: '#3b3d49', water: '#7cc8dc', fish: '#f58a3c' },
    light: { color: '#9be4f2', intensity: 420, at: [0, 16, 10] },
    build(m, c) {
      m.box(0, 0, 0, 28, 2, 14, c.frame).box(0, 18, 0, 28, 2, 14, c.frame);
      for (const x of [0, 27]) for (const z of [0, 13]) m.box(x, 2, z, 1, 16, 1, c.frame);
      m.box(1, 2, 1, 26, 2, 12, (x, y, z) => (hash(x, y, z) > 0.6 ? 0xe9d6a8 : 0xdcc48e)).box(1, 4, 1, 26, 12, 1, glow(shade(c.water, 0.8)));
      for (const [x, z, h] of [[4, 4, 9], [6, 6, 6], [21, 4, 10], [23, 7, 7]]) for (let i = 0; i < h; i++) m.set(x + (i % 4 < 2 ? 0 : 1), 4 + i, z, i % 3 ? 0x4f9d5a : 0x66b86c);
      m.ball(14, 5, 6, 4, 2.4, 3, 0x8a8794).box(13, 4, 8, 3, 2, 2, 0x33343f);
      for (const [x, y, z] of [[9, 11, 7], [17, 13, 5]]) m.box(x, y, z, 4, 2, 1, c.fish).box(x + 4, y - 1, z, 1, 4, 1, shade(c.fish, 1.2)).set(x, y + 1, z, 0x22222a);
      m.box(1, 4, 13, 26, 12, 1, glass(c.water)).box(0, 4, 1, 1, 12, 12, glass(c.water)).box(27, 4, 1, 1, 12, 12, glass(c.water));
    },
  },
  {
    id: 'globe', name: 'Desk Globe', category: 'Decor', tags: 'world map study travel', mount: 'floor', colors: { sea: '#5b9bc2', land: '#8bb562', stand: '#b88a3e' },
    build(m, c) {
      m.tube(0, 0, 0, 5, 1, c.stand).tube(0, 1, 0, 3, 1, shade(c.stand, 1.15)).box(0, 2, 0, 1, 3, 1, c.stand);
      m.ball(0, 12, 0, 7, 7, 7, (x, y, z) => (Math.sin(x * 0.55 + 1.3) + Math.cos(y * 0.6 + z * 0.35) + Math.sin(z * 0.5 - y * 0.2) > 0.75 ? c.land : Math.abs(y - 12) > 6 ? 0xf5f8f8 : c.sea));
      for (let a = -100; a <= 100; a += 5) { const r = (a * Math.PI) / 180; m.set(8.4 * Math.cos(r), 12 + 8.4 * Math.sin(r), 0, c.stand); }
    },
  },
  {
    id: 'telescope', name: 'Brass Telescope', category: 'Decor', tags: 'stars space astronomy', mount: 'floor', colors: { brass: '#d6a443', leg: '#6b4231' },
    build(m, c) {
      for (const [x, z] of [[-9, 7], [9, 7], [0, -10]] as const) for (const o of [0, 1]) m.line([o, 26, 0], [x + o, 0, z], c.leg);
      m.box(-1, 25, -1, 4, 4, 4, shade(c.brass, 0.8));
      for (let i = 0; i <= 30; i++) { const t = i / 30, r = i > 20 ? 3.2 : i > 8 ? 2.5 : 1.7; m.ball(1, 24 + t * 18, 12 - t * 30, r, r, 1, i === 30 ? 0xbfe3ea : i === 21 || i === 9 || i === 29 ? shade(c.brass, 1.25) : c.brass); }
    },
  },
  {
    id: 'easel', name: 'Painter’s Easel', category: 'Decor', tags: 'art canvas paint studio', mount: 'floor', colors: { wood: '#b98a5a', paint: '#e2705a', field: '#7fb0a0' },
    build(m, c) {
      m.line([-10, 0, 4], [-1, 46, 0], c.wood).line([-9, 0, 4], [0, 46, 0], c.wood).line([12, 0, 4], [3, 46, 0], c.wood).line([11, 0, 4], [2, 46, 0], c.wood).line([1, 0, -12], [1, 40, -1], wood(c.wood, 'y')).box(-11, 14, 3, 25, 2, 4, wood(c.wood));
      m.box(-10, 16, 3, 23, 25, 2, 0xf7f1e4).box(-9, 17, 5, 21, 23, 1, (x, y) => ((x - 5) ** 2 + (y - 33) ** 2 < 17 ? c.paint : y < 22 + Math.sin(x * 0.5) * 2 ? shade(c.field, 0.75) : y < 26 + Math.cos(x * 0.4) * 2 ? c.field : x < -7 || y > 38 ? 0xf7f1e4 : 0xf6d9a8));
      m.box(-6, 16, 5, 2, 1, 2, c.paint).box(-2, 16, 5, 2, 1, 2, c.field).box(4, 16, 5, 6, 1, 1, 0x8a5a3a);
    },
  },
  {
    id: 'teapot', name: 'Tea Set', category: 'Decor', tags: 'tea cup kitchen drink', mount: 'floor', colors: { china: '#f3ede0', pattern: '#4f7fae' },
    build(m, c) {
      m.tube(0, 0, 0, 11, 1, wood(0x9a6a44)).ball(-3, 5, 0, 4.6, 4, 4.6, (x, y) => (y === 5 && (x + 20) % 3 ? c.pattern : c.china)).box(-4, 9, -1, 3, 1, 3, c.china).box(-3, 10, 0, 1, 1, 1, c.pattern).line([1, 4, 0], [4, 8, 0], c.china).box(-10, 4, 0, 1, 4, 1, c.china).box(-9, 7, 0, 2, 1, 1, c.china).box(-9, 3, 0, 2, 1, 1, c.china);
      for (const [x, z] of [[6, 5], [6, -5]]) m.tube(x, 1, z, 2.6, 1, c.china).tube(x, 2, z, 1.7, 3, c.pattern).box(x, 4, z, 1, 1, 1, 0xa5672f);
    },
  },
  {
    id: 'vase', name: 'Tulip Vase', category: 'Decor', tags: 'flowers table ceramic', mount: 'floor', colors: { vase: '#4f9d8d', petals: '#f08a7a' },
    build(m, c) {
      for (let y = 0; y < 12; y++) m.tube(0, y, 0, 2.4 + 2.2 * Math.sin((y / 11) * Math.PI * 0.95 + 0.3), 1, y === 6 || y === 8 ? shade(c.vase, 1.35) : c.vase);
      for (const [x, z, h] of [[-3, 1, 21], [0, -2, 25], [3, 1, 22], [1, 3, 18], [-1, -1, 19]]) m.line([0, 11, 0], [x, h, z], 0x5f9a4f).ball(x, h + 2, z, 1.6, 2, 1.6, c.petals).set(x, h + 4, z, shade(c.petals, 1.2));
      m.line([0, 11, 0], [-5, 17, 2], 0x74b060).line([0, 11, 0], [5, 16, -1], 0x74b060);
    },
  },
  {
    id: 'radio', name: 'Tabletop Radio', category: 'Decor', tags: 'music retro speaker', mount: 'floor', colors: { body: '#d9594c', dial: '#f5e6c0' },
    build(m, c) {
      m.soft(0, 1, 0, 20, 12, 7, c.body).box(2, 0, 1, 3, 1, 5, 0x33343d).box(15, 0, 1, 3, 1, 5, 0x33343d).box(2, 3, 7, 9, 8, 1, (x, y) => ((x + y) % 2 ? 0x7a5a42 : 0xa07a56)).box(12, 7, 7, 6, 4, 1, glow(c.dial)).box(15, 7, 8, 1, 4, 1, 0xd23f3a).tube(13, 4, 7, 0.8, 1, 0xf0e2c0).box(12, 3, 7, 2, 2, 2, 0xf0e2c0).box(16, 3, 7, 2, 2, 2, 0xf0e2c0).line([18, 12, 2], [23, 24, 2], 0xc4c7cf);
    },
  },
  {
    id: 'neon-heart', name: 'Neon Heart', category: 'Decor', tags: 'sign light wall love', mount: 'wall', colors: { neon: '#ff5f7e' },
    light: { color: '#ff6f8c', intensity: 620, at: [0, 10, 8] },
    build(m, c) {
      m.sprite(0, 0, 1, ['   XXXX     XXXX   ', '  XX  XX   XX  XX  ', ' XX    XX XX    XX ', 'XX      XXX      XX', 'X        X        X', 'X                 X', 'XX               XX', ' XX             XX ', '  XX           XX  ', '   XX         XX   ', '    XX       XX    ', '     XX     XX     ', '      XX   XX      ', '       XX XX       ', '        XXX        ', '         X         '], { X: glow(c.neon) });
      m.box(4, 12, 0, 1, 1, 1, 0x33343d).box(14, 12, 0, 1, 1, 1, 0x33343d).box(9, 1, 0, 1, 1, 1, 0x33343d);
    },
  },
  {
    id: 'gift-boxes', name: 'Wrapped Gifts', category: 'Decor', tags: 'present party birthday holiday', mount: 'floor', colors: { paper: '#6f9ed0', ribbon: '#f7e3a0', small: '#e2705a' },
    build(m, c) {
      m.box(0, 0, 0, 14, 11, 14, (x, y, z) => ((x + y + z) % 5 === 0 ? shade(c.paper, 1.18) : c.paper)).box(-1, 11, -1, 16, 3, 16, shade(c.paper, 0.9)).box(6, 0, -1, 3, 14, 16, c.ribbon).box(-1, 0, 6, 16, 14, 3, c.ribbon).ball(4, 16, 7, 3, 2, 1.4, c.ribbon).ball(11, 16, 7, 3, 2, 1.4, c.ribbon).box(7, 14, 6, 2, 3, 3, shade(c.ribbon, 0.85));
      m.box(16, 0, 6, 9, 7, 9, c.small).box(20, 0, 5, 2, 8, 11, 0xf7f1e4).box(15, 0, 10, 11, 8, 2, 0xf7f1e4).ball(19, 9, 10, 2, 1.3, 1, 0xf7f1e4).ball(23, 9, 10, 2, 1.3, 1, 0xf7f1e4);
    },
  },
  {
    id: 'snow-globe', name: 'Snow Globe', category: 'Decor', tags: 'winter glass souvenir', mount: 'floor', colors: { base: '#7a4a34', roof: '#d9594c' },
    build(m, c) {
      m.tube(0, 0, 0, 7, 3, wood(c.base)).tube(0, 3, 0, 6, 1, shade(c.base, 1.3)).tube(0, 4, 0, 5.4, 1, 0xf6fafc);
      m.box(-3, 5, -2, 5, 4, 5, 0xf1dfc0).box(-1, 5, 3, 2, 3, 1, 0x7a4a34).box(-4, 9, -3, 7, 1, 7, c.roof).box(-3, 10, -2, 5, 1, 5, c.roof).box(-2, 11, -1, 3, 1, 3, 0xf6fafc);
      for (let i = 0; i < 4; i++) m.tube(4, 5 + i * 2, 1, 1.8 - i * 0.45, 2, i % 2 ? 0x4f9460 : 0x3f7f52);
      for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) for (let z = -8; z <= 8; z++) { const d = Math.hypot(x, y, z); if (d <= 7.4 && d > 6.4 && y > -6) m.set(x, y + 10, z, glass(0xdcf0f6)); else if (d < 6 && y > -3 && hash(x, y, z) > 0.975 && !m.get(x, y + 10, z)) m.set(x, y + 10, z, 0xffffff); }
    },
  },
  {
    id: 'umbrella-stand', name: 'Umbrella Stand', category: 'Decor', tags: 'hall rain entry', mount: 'floor', colors: { pot: '#5a7f8f', umbrella: '#f0b43c' },
    build(m, c) {
      m.tube(0, 0, 0, 5, 14, (_, y) => (y === 3 || y === 11 ? shade(c.pot, 1.3) : c.pot)).tube(0, 13, 0, 3.8, 1, 0x26262e);
      m.line([-1, 8, 0], [-4, 30, 1], c.umbrella).tube(-2, 14, 0, 1.6, 10, c.umbrella, 0.8).box(-5, 29, 1, 1, 4, 1, 0x6b4231).box(-7, 33, 1, 3, 1, 1, 0x6b4231).box(-7, 31, 1, 1, 2, 1, 0x6b4231).line([2, 8, 0], [5, 28, -1], 0x3b3d49).tube(3, 14, 0, 1.5, 9, 0xd9594c, 0.8).ball(5, 29, -1, 1.4, 1.4, 1.4, 0x3b3d49);
    },
  },
  {
    id: 'jar-fireflies', name: 'Firefly Jar', category: 'Decor', tags: 'light magic glass night', mount: 'floor', colors: { light: '#ffe27a', lid: '#b88a3e' },
    light: { color: '#ffe08a', intensity: 380, at: [0, 7, 0] },
    build(m, c) {
      m.tube(0, 0, 0, 5, 1, 0xbcd8d8);
      for (let y = 1; y < 13; y++) for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) { const d = Math.hypot(x, z), r = y > 10 ? 4 : 5; if (d <= r + 0.3 && d > r - 0.8) m.set(x, y, z, glass(0xd4ecec)); }
      m.tube(0, 13, 0, 4.4, 2, c.lid).line([-2, 1, 1], [1, 8, -1], 0x7a9a55).line([1, 1, 0], [2, 6, 2], 0x8fb562);
      for (const [x, y, z] of [[-2, 9, 1], [2, 8, -2], [0, 5, 2], [-1, 3, -2], [2, 11, 1], [3, 4, 0]]) m.set(x, y, z, glow(c.light));
    },
  },
  {
    id: 'rug-checker', name: 'Checker Rug', category: 'Decor', tags: 'carpet floor squares', mount: 'floor', colors: { light: '#f3ead8', dark: '#d98a72' },
    build(m, c) { m.box(0, 0, 0, 48, 1, 32, (x, _, z) => (x < 2 || x > 45 || z < 2 || z > 29 ? shade(c.dark, 0.85) : (Math.floor((x - 2) / 4) + Math.floor((z - 2) / 4)) % 2 ? c.dark : c.light)); },
  },
  {
    id: 'rug-round', name: 'Braided Rug', category: 'Decor', tags: 'carpet circle floor', mount: 'floor', colors: { inner: '#e8b45c', outer: '#4f7f86' },
    build(m, c) { for (let x = -20; x <= 20; x++) for (let z = -20; z <= 20; z++) { const d = Math.hypot(x, z); if (d <= 20.4) m.set(x, 0, z, shade(mix(c.inner, c.outer, Math.floor(d / 4) / 5), Math.floor(Math.atan2(z, x) * d * 0.5 + 200) % 2 ? 1 : 0.9)); } },
  },
];
