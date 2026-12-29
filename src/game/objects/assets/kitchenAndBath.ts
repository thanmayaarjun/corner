import { glass, glow, hash, shade, speckle, wood } from '../voxel';
import { feet, front, piece } from './kit';

const kitchen = piece('Kitchen'), bath = piece('Bathroom');
const STEEL = 0xc4c8d0, BRASS = 0xc9a24a, DARK = 0x2c2c34;

const forKitchen = [
  kitchen('fridge-modern', 'Double-Door Fridge', 'refrigerator steel cold food big', { body: '#c9ced6' }, (m, c) => {
    m.box(1, 0, 1, 30, 2, 17, DARK).box(0, 2, 0, 32, 54, 18, c.body); for (const x of [1, 17]) m.box(x, 18, 18, 14, 37, 1, shade(c.body, 1.08)); m.box(1, 3, 18, 30, 13, 1, shade(c.body, 1.08)).box(13, 24, 19, 1, 22, 2, 0x7d838e).box(18, 24, 19, 1, 22, 2, 0x7d838e).box(6, 13, 19, 20, 1, 2, 0x7d838e).box(3, 33, 19, 7, 10, 1, DARK).box(4, 40, 20, 5, 2, 1, glow(0x8fd6e8)).box(5, 33, 20, 3, 4, 1, 0x4a4c56);
    m.box(22, 44, 19, 5, 6, 1, 0xfaf4e4).box(23, 49, 20, 2, 1, 1, 0xd8434a).box(23, 46, 20, 3, 1, 1, 0x7fae6f).box(25, 36, 19, 3, 3, 1, 0xf2c14e);
  }),
  kitchen('kitchen-island', 'Kitchen Island', 'counter breakfast bar prep stools', { cabinet: '#3f5a68', top: '#f1ece2' }, (m, c) => {
    m.box(2, 0, 2, 48, 2, 18, DARK).box(1, 2, 1, 50, 18, 20, c.cabinet).box(-1, 20, -1, 54, 2, 28, speckle([c.top, c.top, c.top, shade(c.top, 0.93)])); for (const x of [3, 19, 35]) m.box(x, 4, 21, 14, 14, 1, shade(c.cabinet, 1.18)).box(x + 2, 6, 22, 10, 10, 1, c.cabinet);
    m.box(6, 22, 6, 14, 1, 9, wood(0xc98f57)).ball(10, 24, 10, 2, 2, 2, 0xd8434a).ball(14, 24, 9, 2, 2, 2, 0xd8434a).box(16, 23, 8, 1, 1, 6, STEEL).tube(40, 22, 11, 5, 2, 0x5f8f8b, 6); for (const [x, z, col] of [[38, 10, 0xf2c14e], [42, 11, 0xf09a35], [40, 13, 0x8fbf5f], [40, 9, 0xd8434a]]) m.ball(x, 25, z, 2, 2, 2, col); m.tube(29, 22, 8, 2, 6, 0xf4eee0).box(28, 28, 7, 1, 5, 1, 0xa8683f).box(30, 28, 8, 1, 6, 1, 0xa8683f).box(29, 28, 9, 1, 4, 1, STEEL);
  }),
  kitchen('counter-corner', 'Corner Counter', 'kitchen cabinet worktop l-shaped', { cabinet: '#7fa08c', top: '#d8b48a' }, (m, c) => {
    m.box(1, 0, 1, 34, 2, 15, DARK).box(1, 0, 1, 15, 2, 34, DARK).box(0, 2, 0, 36, 18, 17, c.cabinet).box(0, 2, 17, 17, 18, 19, c.cabinet).box(0, 20, 0, 36, 2, 19, wood(c.top)).box(0, 20, 19, 19, 2, 17, wood(c.top)); front(m, 19, 4, 17, 15, 14, shade(c.cabinet, 1.09), BRASS, 'left'); m.box(17, 4, 19, 1, 14, 15, shade(c.cabinet, 1.09)).box(18, 9, 21, 1, 4, 1, BRASS).box(4, 22, 4, 9, 11, 9, 0xd9584a).box(6, 24, 13, 5, 6, 1, 0xf6f1e4).box(5, 33, 5, 7, 1, 7, shade(0xd9584a, 1.2));
  }),
  kitchen('dishwasher', 'Dishwasher', 'kitchen plates appliance clean', { body: '#e9ecef', top: '#d8b48a' }, (m, c) => {
    m.box(1, 0, 1, 20, 2, 15, DARK).box(0, 2, 0, 22, 18, 17, c.body).box(0, 20, -1, 22, 2, 20, wood(c.top)).box(1, 3, 17, 20, 13, 1, shade(c.body, 1.05)).box(1, 16, 17, 20, 3, 1, 0x3a3c46).box(4, 14, 18, 14, 1, 1, 0x8b8f99).box(15, 17, 18, 1, 1, 1, glow(0x7fe08a)).box(17, 17, 18, 2, 1, 1, glow(0x8fd6e8)).box(3, 17, 18, 2, 1, 1, STEEL);
  }),
  kitchen('washing-machine', 'Washing Machine', 'laundry clothes appliance utility', { body: '#f3f4f6', water: '#8fd0e4' }, (m, c) => {
    m.box(1, 0, 1, 22, 1, 18, DARK).box(0, 1, 0, 24, 27, 20, c.body).box(0, 23, 20, 24, 5, 1, shade(c.body, 0.92)).box(2, 24, 21, 7, 3, 1, 0xffffff); for (let x = -9; x <= 9; x++) for (let y = -9; y <= 9; y++) { const d = Math.hypot(x, y); if (d < 9.2) m.box(12 + x - (x > 8 ? 1 : 0), 12 + y, 20, 1, 1, d > 7 ? 2 : 1, d > 7 ? 0xaab0ba : y < -1 + Math.sin(x * 0.7) ? (hash(x >> 1, y >> 1) > 0.7 ? 0xe5784d : c.water) : 0x3a4654); } m.box(19, 24, 21, 3, 3, 1, 0x5a5c66).box(12, 25, 21, 4, 1, 1, glow(0x7fe08a)).box(3, 28, 4, 7, 9, 5, 0x5f8fd0).box(5, 37, 5, 3, 2, 3, 0xf2c14e).soft(13, 28, 4, 9, 5, 10, 0xf4ead2);
  }),
  kitchen('microwave', 'Microwave', 'kitchen counter appliance heat food', { body: '#d8595a' }, (m, c) => {
    m.soft(0, 0, 0, 18, 11, 11, c.body).box(1, 1, 11, 12, 9, 1, 0x23242b).box(2, 2, 12, 9, 7, 1, (x, y) => glow(y < 4 ? 0x8a5a2f : (x + y) % 4 ? 0xe9a94b : 0xf6c76f)).box(12, 2, 12, 1, 7, 1, STEEL).box(14, 7, 11, 3, 2, 1, glow(0x7fe08a)); for (const y of [2, 4]) for (const x of [14, 16]) m.box(x, y, 11, 1, 1, 1, 0xf6f1e4);
  }),
  kitchen('coffee-machine', 'Espresso Machine', 'coffee cafe barista cup counter', { body: '#b7423c', metal: '#c9ced6' }, (m, c) => {
    m.box(0, 0, 0, 18, 2, 14, c.metal).soft(0, 2, 0, 18, 17, 7, c.body).soft(0, 13, 0, 18, 6, 13, c.body).box(1, 19, 1, 16, 1, 11, c.metal).box(3, 11, 9, 4, 2, 3, c.metal).box(11, 11, 9, 4, 2, 3, c.metal).box(4, 11, 12, 2, 1, 4, DARK).box(12, 11, 12, 2, 1, 4, DARK).tube(5, 2, 10, 1.5, 3, 0xf6f1e4).tube(13, 2, 10, 1.5, 3, 0xf6f1e4).box(7, 15, 13, 4, 3, 1, 0xf6f1e4).box(8, 16, 14, 1, 1, 1, 0xd8434a); for (const x of [3, 8, 13]) m.tube(x, 20, 6, 1.6, 2, 0xf6f1e4); m.line([17, 13, 8], [18, 5, 11], c.metal);
  }),
  kitchen('stand-mixer', 'Stand Mixer', 'baking cake kitchen bowl', { body: '#8fcabf' }, (m, c) => {
    m.soft(0, 0, 0, 8, 2, 15, c.body).box(2, 2, 0, 4, 9, 4, c.body).soft(1, 10, 0, 6, 5, 14, c.body).box(1, 12, 0, 1, 1, 13, STEEL).box(6, 12, 0, 1, 1, 13, STEEL).box(3, 7, 10, 2, 3, 2, STEEL).tube(3.5, 2, 10.5, 3, 5, STEEL, 4).tube(3.5, 6, 10.5, 3, 1, 0xf6ecd0).box(3, 6, 10, 2, 2, 2, STEEL).box(7, 11, 3, 1, 1, 1, 0xd8434a);
  }),
  kitchen('pantry', 'Pantry Shelf', 'food jars storage kitchen groceries', { wood: '#e0c194' }, (m, c) => {
    m.box(0, 0, 0, 34, 56, 1, shade(c.wood, 0.84)); for (const x of [0, 32]) m.box(x, 0, 0, 2, 56, 13, wood(c.wood, 'y')); for (const y of [0, 14, 26, 37, 47]) m.box(0, y, 0, 34, 2, 13, wood(c.wood)); m.box(-1, 56, -1, 36, 2, 15, shade(c.wood, 1.08)).soft(3, 2, 3, 13, 10, 9, 0xd8b98a).box(5, 8, 12, 9, 1, 1, 0x8f6b42).box(18, 2, 3, 12, 7, 9, 0xa87d4a); for (let i = 0; i < 6; i++) m.ball(19 + (i % 3) * 5, 10 + (i > 2 ? 2 : 0), 5 + (i > 2 ? 3 : 1), 2.2, 2.2, 2.2, i % 2 ? 0xd8434a : 0xe9a23b);
    const goods = [0xf2c14e, 0xd8434a, 0x7fae4f, 0xe58a58, 0x8b5a3c, 0xf4ead2, 0x6f94b8]; for (const [k, y] of [16, 28, 39, 49].entries()) for (let i = 0; i < 5; i++) { const x = 5 + i * 6, col = goods[(i * 3 + k * 2) % 7]; if (k === 3 && i > 3) continue; if ((i + k) % 3 === 0) m.box(x - 2, y, 3, 5, 6, 6, col).box(x - 1, y + 2, 9, 3, 2, 1, 0xf6f1e4); else m.tube(x, y, 6, 2, 5, k % 2 ? glass(0xdcecee) : col).tube(x, y, 6, 1.4, 4, col).tube(x, y + 5, 6, 2, 1, 0xa8683f); }
  }),
  kitchen('range-hood', 'Range Hood', 'kitchen extractor steel wall cooker', { metal: '#b9bec8' }, (m, c) => {
    for (let i = 0; i < 9; i++) m.box(Math.round(i * 1.1), 4 + i, 0, 28 - Math.round(i * 1.1) * 2, 1, 16 - i, c.metal); m.box(0, 0, 0, 28, 4, 17, shade(c.metal, 1.08)).box(9, 13, 0, 10, 22, 8, c.metal).box(9, 23, 0, 10, 1, 9, shade(c.metal, 0.82)).box(4, 0, 4, 6, 1, 6, glow(0xffeebc)).box(18, 0, 4, 6, 1, 6, glow(0xffeebc)); for (const x of [11, 13, 15]) m.box(x, 1, 17, 1, 1, 1, DARK);
  }, { mount: 'wall', light: { color: '#ffeebc', intensity: 240, at: [0, 0, 10] } }),
  kitchen('pot-rack', 'Pot Rail', 'pans hanging wall copper utensils', { copper: '#c97a45', rail: '#3a3c46' }, (m, c) => {
    m.box(0, 19, 0, 40, 2, 5, wood(0xb98050)).box(0, 15, 3, 40, 1, 1, c.rail).box(1, 15, 0, 1, 4, 4, c.rail).box(38, 15, 0, 1, 4, 4, c.rail); for (const [x, r] of [[6, 5], [17, 4], [26, 3]]) { m.box(x, 13, 3, 1, 2, 1, c.rail).box(x, 7, 3, 1, 6, 1, shade(c.copper, 0.75)); for (let i = -r; i <= r; i++) for (let k = -r; k <= r; k++) if (Math.hypot(i, k) <= r + 0.3) m.box(x + i, 6 - r + k + 1, 1, 1, 1, 3, Math.hypot(i, k) > r - 1 ? c.copper : shade(c.copper, 0.8)); } m.box(32, 6, 3, 1, 9, 1, 0xa8683f).box(31, 2, 3, 3, 4, 1, 0xa8683f).box(36, 5, 3, 1, 10, 1, STEEL).box(35, 2, 3, 3, 4, 1, STEEL).tube(8, 21, 2, 2, 3, 0xf4eee0).tube(15, 21, 2, 2, 4, 0x5f8f8b).ball(31, 23, 2, 4, 3, 2, speckle([0x5f9b57, 0x7fb56a]));
  }, { mount: 'wall' }),
  kitchen('shelf-mugs', 'Mug Shelf', 'cups wall kitchen tea coffee', { wood: '#a9713f' }, (m, c) => {
    m.box(0, 9, 0, 34, 2, 8, wood(c.wood)).box(0, 4, 0, 34, 3, 1, c.wood); for (const x of [2, 30]) m.box(x, 5, 0, 2, 4, 6, shade(c.wood, 0.8)); const tones = [0xd8595a, 0xf4ead2, 0x5f8f8b, 0xe8b23f, 0x7fb2d8]; tones.forEach((col, i) => { const x = 5 + i * 6; m.box(x, 4, 1, 1, 1, 3, 0x3a3038).tube(x, 0, 4, 1.6, 4, col).box(x + 2, 1, 4, 1, 2, 1, col); }); for (const [x, col] of [[5, 0xf4ead2], [11, 0xf4ead2], [27, 0x7fb2d8]]) m.tube(x, 11, 4, 2.5, 5, col).tube(x, 16, 4, 1.5, 1, 0xa8683f); m.tube(19, 11, 4, 3, 4, 0xc9724a).ball(19, 18, 4, 4, 4, 3, speckle([0x4f8f4a, 0x7fb56a]));
  }, { mount: 'wall' }),
  kitchen('bar-cart', 'Bar Cart', 'trolley drinks wheels gold party', { frame: '#d9a441', shelf: '#dcecee' }, (m, c) => {
    for (const x of [0, 26]) for (const z of [0, 13]) m.box(x, 2, z, 1, 24, 1, c.frame).box(x, 0, z, 1, 2, 1, DARK); for (const y of [6, 20]) { for (const z of [0, 13]) m.box(0, y, z, 27, 1, 1, c.frame).box(0, y + 3, z, 27, 1, 1, c.frame); for (const x of [0, 26]) m.box(x, y, 0, 1, 1, 14, c.frame).box(x, y + 3, 0, 1, 1, 14, c.frame); m.box(1, y, 1, 25, 1, 12, glass(c.shelf)); } m.box(-3, 25, 0, 4, 1, 1, c.frame).box(-3, 25, 13, 4, 1, 1, c.frame).box(-3, 25, 0, 1, 1, 14, c.frame);
    for (const [x, z, col, h] of [[4, 4, 0x3f7f56, 7], [8, 7, 0xb5653a, 6], [12, 4, 0xa93f4f, 8]]) m.tube(x, 21, z, 1.5, h, glass(col)).tube(x, 21, z, 0.6, h - 1, col).box(x, 21 + h, z, 1, 3, 1, col); m.tube(20, 21, 6, 3, 5, STEEL, 4); for (const [x, z] of [[19, 5], [21, 7], [20, 7]]) m.box(x, 25, z, 2, 2, 2, glass(0xdff4fa)); for (const x of [5, 10, 15, 20]) m.tube(x, 7, 6, 1.6, 4, x % 10 ? 0xf09a35 : 0xd8595a);
  }),
  kitchen('pizza-oven', 'Brick Pizza Oven', 'fire dome outdoor bake kitchen', { brick: '#c4714e', fire: '#ff9a3c' }, (m, c) => {
    const brick = (x: number, y: number, z: number) => (y % 3 === 2 || (x + z + (Math.floor(y / 3) % 2) * 3 + 60) % 6 === 5 ? shade(c.brick, 0.76) : shade(c.brick, 0.95 + hash(x >> 2, y, z >> 2) * 0.12)); m.box(-17, 0, -14, 35, 18, 30, brick).box(-19, 18, -16, 39, 2, 36, 0xd8d0c0).remove(-10, 0, 8, 21, 13, 8).box(-10, 0, 7, 21, 13, 1, 0x2a2024); for (let i = 0; i < 9; i++) m.box(-8 + (i % 5) * 4, Math.floor(i / 5) * 3, 8, 3, 3, 6, (x, y) => ((x + y) % 3 ? 0xa87d4a : 0x7d5a38));
    m.ball(0, 20, 0, 16, 18, 14, (x, y, z) => (y < 20 ? 0xd8d0c0 : brick(x, y, z))).remove(-7, 20, 7, 15, 10, 9).box(-7, 20, 6, 15, 10, 1, 0x2a1c1c); for (let i = 0; i <= 16; i++) { const a = (i / 16) * 3.14; m.box(Math.round(Math.cos(a) * 8), 22 + Math.round(Math.sin(a) * 9), 11, 2, 2, 4, 0xe9dcc8); } for (let x = -6; x < 7; x++) { const h = 2 + Math.round(5 * hash(x, 3)); m.box(x, 20, 7, 1, h, 1, (_, y) => glow(y < 22 ? 0xffe9a0 : c.fire)); } m.tube(0, 20, 13, 4, 1, 0xe9b76a).tube(0, 21, 13, 3, 1, (x, _, z) => ((x + z) % 3 ? 0xf2cf6a : 0xc9402f)).box(-2, 36, -4, 5, 12, 5, brick).box(-3, 48, -5, 7, 1, 7, 0xd8d0c0);
  }, { light: { color: '#ff9a4c', intensity: 700, at: [0, 26, 18] } }),
  kitchen('ice-cream-cart', 'Ice Cream Cart', 'shop sweets summer umbrella stall', { body: '#f6c6cf', stripe: '#ffffff' }, (m, c) => {
    for (const x of [2, 27]) for (let y = 0; y < 11; y++) for (let k = 0; k < 11; k++) { const d = Math.hypot(y - 5, k - 5); if (d < 5.6) if (d > 4 || y === 5 || k === 5) m.box(x, y, 4 + k, 2, 1, 1, d > 4 ? 0x3a3038 : BRASS); } m.box(0, 9, 0, 31, 14, 18, c.body).box(0, 9, 18, 31, 14, 1, (x) => (x % 6 < 3 ? c.stripe : c.body)).box(-1, 23, -1, 33, 2, 21, 0xf6f1e4); const tubs = [0x8b5a3c, 0xf6b0bf, 0xbfe3b0, 0xf6ecc8]; tubs.forEach((col, i) => m.ball(6 + i * 7, 25, 9, 2.8, 2.4, 4, col));
    m.tube(15, 25, 2, 0.6, 30, 0xf6f1e4); for (let y = 0; y < 8; y++) m.tube(15, 47 + y, 4, 20 * Math.sqrt(1 - (y / 8.4) ** 2), 1, (x, _, z) => (Math.floor(((Math.atan2(z - 4, x - 15) + 4) * 10) / 6.283) % 2 ? c.stripe : c.body)); m.box(27, 25, 14, 2, 3, 2, 0xd8a45a).ball(28, 30, 15, 2, 2, 2, 0xf6b0bf).box(28, 32, 15, 1, 1, 1, 0xd8434a);
  }),
  kitchen('vending-machine', 'Vending Machine', 'drinks snacks soda shop lights', { body: '#c9403f', screen: '#dff2f6' }, (m, c) => {
    m.box(0, 0, 0, 26, 56, 18, c.body).box(2, 14, 18, 17, 38, 1, glow(c.screen)); const tones = [0xd8434a, 0x3f8fd0, 0xf2a53a, 0x5fae5f, 0x8b5fb0]; for (let k = 0; k < 4; k++) { m.box(2, 14 + k * 9, 19, 17, 1, 1, 0x8b8f99); for (let i = 0; i < 5; i++) m.box(3 + i * 3, 15 + k * 9, 19, 2, 5, 1, tones[(i + k * 2) % 5]).box(3 + i * 3, 17 + k * 9, 20, 2, 1, 1, 0xf6f1e4); } m.box(20, 32, 18, 4, 8, 1, DARK).box(21, 37, 19, 2, 2, 1, glow(0x7fe08a)).box(21, 33, 19, 2, 1, 1, STEEL).box(4, 4, 18, 14, 6, 1, DARK).box(0, 52, 18, 26, 4, 1, 0xf6f1e4); for (let x = 3; x < 23; x += 4) m.box(x, 53, 19, 2, 2, 1, c.body);
  }, { light: { color: '#dff2f6', intensity: 380, at: [0, 34, 16] } }),
  kitchen('water-cooler', 'Water Cooler', 'office drink bottle', { body: '#eef0f3', water: '#8fcbe8' }, (m, c) => {
    m.box(0, 0, 0, 12, 24, 12, c.body).box(2, 13, 12, 8, 8, 1, 0xc4c8d0).box(3, 17, 13, 2, 2, 2, 0x3f8fd0).box(7, 17, 13, 2, 2, 2, 0xd8434a).box(2, 12, 12, 8, 1, 3, 0x8b8f99).tube(5.5, 24, 5.5, 2, 2, 0xc4c8d0).tube(5.5, 26, 5.5, 5, 13, (_, y) => glass(y === 30 || y === 35 ? shade(c.water, 0.8) : c.water)).tube(5.5, 39, 5.5, 4, 1, glass(c.water)).box(-3, 14, 4, 3, 9, 3, 0xf6f1e4);
  }),
  kitchen('trash-bin', 'Pedal Bin', 'trash garbage rubbish kitchen', { body: '#8fa7b5' }, (m, c) => {
    m.tube(0, 0, 0, 6, 1, DARK).tube(0, 1, 0, 6, 14, c.body).tube(0, 15, 0, 6.4, 1, shade(c.body, 0.75)).tube(0, 16, 0, 6, 1, shade(c.body, 1.15)).tube(0, 17, 0, 4, 1, shade(c.body, 1.15)).box(-1, 0, 6, 3, 1, 3, DARK);
  }),
];

const PORCELAIN = 0xf6f6f2;
const forBathroom = [
  bath('toilet', 'Toilet', 'bathroom loo wc', { seat: '#d8a870' }, (m, c) => {
    m.box(3, 0, 6, 8, 7, 11, PORCELAIN).box(4, 0, 4, 6, 8, 4, PORCELAIN); for (let x = 0; x < 14; x++) for (let z = 6; z < 22; z++) { const d = ((x - 6.5) / 7) ** 2 + ((z - 13) / 8.6) ** 2; if (d <= 1) m.box(x, 7, z, 1, 4, 1, PORCELAIN).box(x, 11, z, 1, 1, 1, d > 0.4 ? wood(c.seat) : 0xa9d6e4); } m.soft(0, 10, 0, 14, 14, 5, PORCELAIN).box(-1, 24, 0, 16, 1, 6, 0xffffff).box(6, 25, 2, 2, 1, 2, STEEL).box(1, 12, 5, 12, 12, 1, wood(c.seat)).tube(4, 25, 3, 1.6, 3, 0xffffff);
  }),
  bath('sink-pedestal', 'Pedestal Sink', 'bathroom basin wash tap', { basin: '#f6f6f2', tap: '#d9a441' }, (m, c) => {
    m.box(6, 0, 3, 8, 2, 8, c.basin).box(7, 2, 4, 6, 14, 6, c.basin).soft(0, 16, 0, 20, 6, 15, c.basin).remove(3, 18, 4, 14, 4, 9).box(3, 18, 4, 14, 1, 9, 0xa9d6e4).box(9, 22, 1, 2, 5, 2, c.tap).box(9, 26, 2, 2, 1, 5, c.tap).box(5, 22, 1, 2, 2, 2, c.tap).box(13, 22, 1, 2, 2, 2, c.tap).box(1, 22, 9, 3, 2, 2, 0xf6b0bf);
  }),
  bath('sink-vanity', 'Bathroom Vanity', 'sink cabinet mirror basin', { wood: '#8a5a3e', tap: '#33343c' }, (m, c) => {
    m.box(1, 0, 1, 38, 2, 15, DARK).box(0, 2, 0, 40, 16, 17, wood(c.wood)).box(-1, 18, 0, 42, 2, 19, PORCELAIN).tube(20, 20, 9, 7, 4, PORCELAIN, 8).tube(20, 22, 9, 6, 2, 0xa9d6e4).tube(20, 23, 9, 6.6, 1, PORCELAIN).tube(20, 23, 9, 5.6, 1, 0xa9d6e4); front(m, 2, 4, 17, 17, 12, shade(c.wood, 1.18), BRASS, 'right'); front(m, 21, 4, 17, 17, 12, shade(c.wood, 1.18), BRASS, 'left');
    m.box(19, 20, 1, 2, 9, 2, c.tap).box(19, 28, 2, 2, 1, 6, c.tap); for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) { const d = Math.hypot(x, y); if (d < 12.4) m.set(20 + x, 44 + y, 0, d > 10.6 ? BRASS : (x + y + 40) % 11 < 3 ? 0xeaf4f7 : 0xc6dde6); } m.box(18, 20, 0, 4, 13, 1, BRASS).box(4, 20, 6, 3, 5, 3, 0x8fbfa8).box(5, 25, 7, 1, 2, 1, STEEL).tube(34, 20, 8, 2, 4, 0xf6b0bf).box(33, 24, 8, 1, 4, 1, 0x3f8fd0).box(35, 24, 8, 1, 4, 1, 0xd8434a);
  }),
  bath('shower', 'Glass Shower', 'bathroom water wash rain', { tile: '#9cc4bf', metal: '#d9a441' }, (m, c) => {
    const tile = (x: number, y: number, z: number) => ((x + z) % 5 === 0 || y % 5 === 0 ? 0xf6f6f2 : shade(c.tile, 0.95 + hash(Math.floor((x + z) / 5), Math.floor(y / 5)) * 0.12)); m.box(0, 0, 0, 32, 3, 32, PORCELAIN).box(3, 2, 3, 26, 1, 26, 0xe2e8e8).box(0, 3, 0, 32, 56, 2, tile).box(0, 3, 2, 2, 56, 30, tile).box(30, 3, 2, 1, 50, 29, glass(0xd6eef0)).box(30, 53, 2, 1, 1, 30, c.metal).box(2, 53, 31, 28, 1, 1, c.metal).box(2, 3, 31, 12, 50, 1, glass(0xd6eef0)).box(30, 3, 31, 1, 51, 1, c.metal);
    m.box(15, 22, 2, 2, 28, 1, c.metal).box(15, 49, 2, 2, 2, 10, c.metal).tube(16, 48, 12, 4, 1, c.metal).box(13, 22, 3, 6, 2, 1, c.metal).box(15, 2, 15, 3, 1, 3, 0x8b8f99); for (let i = 0; i < 22; i++) m.box(13 + Math.floor(hash(i, 1) * 7), 6 + Math.floor(hash(i, 2) * 38), 9 + Math.floor(hash(i, 3) * 7), 1, 3, 1, glass(0x9fd9ee)); m.box(2, 24, 10, 4, 1, 9, 0xf6f6f2).box(3, 25, 11, 2, 5, 2, 0xe58a78).box(3, 25, 15, 2, 4, 2, 0x5f8f6b);
  }),
  bath('bathtub-claw', 'Clawfoot Tub', 'bath bathroom vintage bubbles', { tub: '#5f7f96', feet: '#d9a441' }, (m, c) => {
    for (const x of [8, 37]) for (const z of [5, 17]) m.box(x, 0, z, 3, 4, 3, c.feet); for (let x = 0; x < 48; x++) for (let z = 0; z < 25; z++) { const d = ((x - 23.5) / 24) ** 4 + ((z - 12) / 12.6) ** 2; if (d > 1) continue; const lift = Math.round(Math.max(0, Math.abs(x - 23.5) - 14) * 0.5), inner = ((x - 23.5) / 21.5) ** 4 + ((z - 12) / 10) ** 2 < 1; m.box(x, 3 + Math.round(d * 5), z, 1, 14 - Math.round(d * 5) + (inner ? -3 : lift), 1, inner ? 0xa9dcea : c.tub); if (!inner) m.box(x, 17 + lift, z, 1, 2, 1, PORCELAIN); }
    for (let i = 0; i < 26; i++) m.ball(8 + hash(i, 1) * 26, 15 + hash(i, 2), 6 + hash(i, 3) * 12, 1.8, 1.6, 1.8, i % 5 === 0 ? 0xf3d9ea : 0xffffff); m.box(44, 0, 11, 2, 28, 2, c.feet).box(38, 27, 11, 7, 2, 2, c.feet).box(12, 17, 15, 4, 3, 3, 0xf2c14e).box(13, 20, 16, 2, 2, 2, 0xf2c14e).set(13, 20, 18, 0xe5784d);
  }),
  bath('hot-tub', 'Hot Tub', 'spa jacuzzi wood outdoor steam', { wood: '#a9713f', water: '#7fd0dc' }, (m, c) => {
    m.tube(0, 0, 0, 22, 18, (x, y, z) => (y === 3 || y === 14 ? 0x3a3c46 : Math.floor(Math.atan2(z, x) * 12) % 2 ? c.wood : shade(c.wood, 0.86))).tube(0, 16, 0, 19, 2, 0x4f9fb0); for (let x = -19; x <= 19; x++) for (let z = -19; z <= 19; z++) if (Math.hypot(x, z) < 19.3) m.remove(x, 16, z, 1, 3, 1).set(x, 15, z, hash(x, z) > 0.86 ? 0xffffff : hash(x >> 1, z >> 1) > 0.6 ? shade(c.water, 1.14) : c.water); m.box(-8, 0, 22, 16, 5, 9, wood(c.wood)).box(-8, 5, 22, 16, 5, 5, wood(c.wood)).soft(-21, 18, -5, 5, 3, 10, 0xf6f1e4); for (const [x, y, z] of [[-6, 21, 2], [5, 24, -4], [1, 28, 1], [-3, 32, -3]]) m.ball(x, y, z, 2.5, 1.5, 2, glass(0xf4fafa));
  }),
  bath('towel-rail', 'Towel Ladder', 'bathroom towels drying rack', { wood: '#d0a06a', towel: '#e58a78' }, (m, c) => {
    for (const x of [0, 18]) for (const o of [0, 1]) m.line([x + o, 0, 9], [x + o, 46, 0], c.wood).line([x + o, 1, 9], [x + o, 47, 0], c.wood); for (const y of [8, 18, 28, 38, 45]) m.box(1, y, 9 - Math.round((y / 46) * 9), 18, 1, 1, c.wood); m.box(3, 13, 6, 13, 16, 1, (_, y) => (y === 15 || y === 17 ? 0xf6f1e4 : c.towel)).box(3, 28, 2, 13, 1, 5, c.towel).box(4, 30, 4, 11, 9, 1, 0xf6f1e4).box(4, 39, 0, 11, 1, 5, 0xf6f1e4);
  }),
  bath('laundry-hamper', 'Laundry Hamper', 'basket clothes bathroom wash', { cloth: '#f1e7d3', wood: '#b98050' }, (m, c) => {
    for (const z of [0, 13]) m.line([0, 0, z], [17, 26, z], c.wood).line([17, 0, z], [0, 26, z], c.wood); m.box(1, 4, 1, 16, 20, 12, (x, y) => (y === 18 || y === 16 ? 0x7f9fb8 : x % 6 === 0 ? shade(c.cloth, 0.93) : c.cloth)).soft(3, 23, 2, 8, 4, 8, 0xd8595a).soft(8, 22, 4, 8, 4, 8, 0x5f8f8b).box(12, 14, 13, 3, 11, 1, 0xe8b23f);
  }),
  bath('cabinet-mirror', 'Mirror Cabinet', 'bathroom wall medicine light', { frame: '#f3ede0', light: '#fff0c8' }, (m, c) => {
    m.box(0, 0, 0, 28, 22, 6, c.frame).box(2, 2, 6, 11, 18, 1, (x, y) => ((x + y) % 11 < 3 ? 0xeaf4f7 : 0xc6dde6)).box(15, 2, 6, 11, 18, 1, (x, y) => ((x + y) % 11 < 3 ? 0xeaf4f7 : 0xc6dde6)).box(12, 9, 7, 1, 3, 1, BRASS).box(15, 9, 7, 1, 3, 1, BRASS).box(3, 24, 0, 22, 1, 3, STEEL); for (const x of [5, 13, 21]) m.ball(x, 25, 4, 2, 2, 2, glow(c.light));
  }, { mount: 'wall', light: { color: '#fff0c8', intensity: 320, at: [0, 24, 8] } }),
  bath('bath-mat-stool', 'Teak Bath Stool', 'bathroom shower seat spa', { wood: '#a9713f' }, (m, c) => {
    feet(m, 1, 1, 16, 11, 11, wood(c.wood, 'y')); for (let z = 0; z < 13; z += 3) m.box(0, 11, z, 18, 2, 2, wood(c.wood)); m.box(2, 4, 2, 14, 1, 9, wood(shade(c.wood, 0.85))).soft(4, 13, 2, 10, 3, 9, 0xf6f1e4).box(6, 16, 4, 5, 2, 4, 0x8fbfa8);
  }),
];

export const kitchenAndBath = [...forKitchen, ...forBathroom];
