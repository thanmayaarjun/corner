import type { VoxelModel } from '../voxel';
import { glass, glow, hash, mix, shade, speckle, wood } from '../voxel';
import { feet, front, piece, tufted } from './kit';

const bed = piece('Beds'), table = piece('Tables');

/** Mattress, folded blanket and pillows, head end at z. */
function bedding(m: VoxelModel, x: number, y: number, z: number, w: number, d: number, sheet: number, blanket: number, pattern: (x: number, z: number) => number = () => 1) {
  m.soft(x, y, z, w, 6, d, sheet).box(x - 1, y + 1, z + 15, w + 2, 6, d - 15, (i, _, k) => shade(blanket, pattern(i, k))).box(x - 1, y + 6, z + 14, w + 2, 2, 5, shade(blanket, 1.2));
  const pillows = w > 34 ? 2 : 1, pw = Math.floor((w - 4) / pillows) - 1;
  for (let i = 0; i < pillows; i++) m.soft(x + 2 + i * (pw + 2), y + 5, z + 2, pw, 4, 9, shade(sheet, 1.04));
}

const beds = [
  bed('bed-double', 'Velvet Double Bed', 'sleep queen king upholstered bedroom headboard', { frame: '#3f5a78', blanket: '#e9dfcb', sheet: '#fbf7ee', throw: '#d98f5c' }, (m, c) => {
    feet(m, 1, 2, 46, 54, 3, 0x4a3026, 3); m.box(0, 3, 2, 48, 7, 55, shade(c.frame, 0.92)).soft(-2, 3, 0, 52, 32, 5, tufted(c.frame));
    bedding(m, 2, 9, 5, 44, 50, c.sheet, c.blanket, (x) => (x % 6 === 0 ? 0.95 : 1)); m.box(0, 15, 40, 48, 2, 9, (x, _, z) => ((x + z) % 4 === 0 ? shade(c.throw, 0.85) : c.throw)).soft(12, 17, 14, 10, 7, 3, c.throw).soft(26, 17, 14, 10, 7, 3, shade(c.frame, 1.35));
  }),
  bed('bed-bunk', 'Bunk Bed', 'sleep kids double two ladder', { frame: '#e8c79a', lower: '#6fa3c7', upper: '#e58a78', sheet: '#faf5ea' }, (m, c) => {
    for (const x of [0, 32]) for (const z of [0, 47]) m.box(x, 0, z, 3, 54, 3, wood(c.frame, 'y'));
    for (const [y, col] of [[5, c.lower], [31, c.upper]]) { m.box(0, y, 0, 35, 3, 50, wood(c.frame, 'z')); bedding(m, 3, y + 3, 3, 29, 44, c.sheet, col, (x) => (Math.floor(x / 4) % 2 ? 1.1 : 0.96)); for (const z of [0, 48]) m.box(3, y + 12, z, 29, 2, 2, wood(c.frame)); }
    for (const y of [44, 49]) m.box(0, y, 3, 2, 2, 44, wood(c.frame, 'z')).box(33, y, 3, 2, 2, 28, wood(c.frame, 'z'));
    for (const z of [33, 43]) m.box(35, 0, z, 2, 50, 2, wood(c.frame, 'y')); for (let y = 6; y < 48; y += 7) m.box(35, y, 35, 2, 2, 8, c.frame);
  }),
  bed('bed-round', 'Round Bed', 'sleep circle glamour bedroom', { base: '#5a3a5f', blanket: '#d8a9cf', sheet: '#fbf3f7' }, (m, c) => {
    m.tube(0, 0, 0, 25, 6, tufted(c.base)).tube(0, 6, 0, 24, 5, c.sheet);
    for (let x = -24; x <= 24; x++) for (let z = -6; z <= 24; z++) if (Math.hypot(x, z) < 24.6) m.box(x, 6, z, 1, z < -2 ? 8 : 7, 1, z < -2 ? shade(c.blanket, 1.15) : (x + z + 60) % 8 === 0 || (x - z + 60) % 8 === 0 ? shade(c.blanket, 0.9) : c.blanket);
    for (let x = -25; x <= 25; x++) for (let z = -27; z < -4; z++) { const r = Math.hypot(x, z); if (r > 24 && r < 28) m.box(x, 0, z, 1, 22 + Math.round((-z / 27) * 6), 1, tufted(c.base)); }
    for (const x of [-15, 1]) m.soft(x, 11, -18, 14, 5, 9, c.sheet); m.soft(-5, 13, -11, 10, 7, 3, 0xe9c15a);
  }),
  bed('bed-sleigh', 'Sleigh Bed', 'sleep antique curved wood bedroom', { wood: '#6e3a26', blanket: '#7e8f5a', sheet: '#f7f0e0' }, (m, c) => {
    const curl = (z: number, dir: number, h: number) => { for (let y = 0; y < h; y++) m.box(0, y, z + dir * Math.round((y / h) ** 2 * 6), 38, 1, 3, wood(c.wood)); m.box(0, h, z + dir * 7, 38, 3, 3, shade(c.wood, 1.2)); };
    curl(7, -1, 30); curl(55, 1, 19); m.box(1, 4, 9, 36, 6, 47, wood(c.wood, 'z')); bedding(m, 3, 9, 10, 32, 44, c.sheet, c.blanket, (x, z) => ((x % 7 === 0) !== (z % 7 === 0) ? 0.88 : 1));
  }),
  bed('bed-iron', 'Iron Bed', 'sleep metal frame vintage bedroom', { iron: '#2b2d35', blanket: '#b9657a', sheet: '#fbf5ea' }, (m, c) => {
    for (const [z, h] of [[0, 34], [50, 22]]) { for (const x of [0, 34]) m.box(x, 0, z, 2, h, 2, c.iron).ball(x + 0.5, h + 1, z + 0.5, 1.6, 1.6, 1.6, 0xd9a441); for (let x = 5; x < 34; x += 5) m.box(x, 8, z, 1, h - 8 + Math.round(4 * Math.sin((x / 35) * 3.14)), 1, c.iron); for (let x = 1; x < 35; x++) m.box(x, h - 1 + Math.round(5 * Math.sin((x / 35) * 3.14)), z, 1, 1, 2, c.iron); m.box(1, 12, z, 34, 1, 1, c.iron); }
    m.box(1, 6, 2, 34, 2, 48, c.iron); bedding(m, 2, 8, 3, 32, 46, c.sheet, c.blanket, (x, z) => (hash(x >> 2, z >> 2) > 0.72 ? 1.3 : 1));
  }),
  bed('bed-crib', 'Baby Crib', 'nursery cot sleep mobile', { wood: '#f4efe4', blanket: '#a9cfe0', stars: '#f2c14e' }, (m, c) => {
    for (const x of [0, 32]) for (const z of [0, 19]) m.box(x, 0, z, 2, 28, 2, c.wood);
    m.box(0, 8, 0, 34, 2, 21, c.wood).box(2, 10, 2, 30, 4, 17, 0xfbf7ee).box(14, 11, 2, 18, 4, 17, (x, _, z) => (x % 5 === 0 && z % 5 === 0 ? c.stars : c.blanket)).soft(4, 13, 6, 7, 3, 9, 0xffffff);
    for (const z of [0, 20]) { m.box(0, 26, z, 34, 2, 1, c.wood); for (let x = 4; x < 32; x += 3) m.box(x, 10, z, 1, 16, 1, c.wood); } for (const x of [0, 33]) { m.box(x, 26, 0, 1, 2, 21, c.wood); for (let z = 4; z < 19; z += 3) m.box(x, 10, z, 1, 16, 1, c.wood); }
    m.box(0, 28, 9, 1, 18, 1, c.wood).box(0, 45, 9, 14, 1, 1, c.wood); for (const [x, z, y] of [[8, 9, 38], [13, 6, 40], [13, 13, 36]]) m.line([13, 45, 9], [x, y + 3, z], 0xd8d2c4).box(x - 1, y, z, 3, 2, 1, c.stars).box(x, y - 1, z, 1, 4, 1, c.stars);
  }),
  bed('bed-futon', 'Floor Futon', 'sleep japanese low tatami mat', { mat: '#cdbb7f', blanket: '#d9584a', sheet: '#f6f1e4' }, (m, c) => {
    m.box(0, 0, 0, 40, 2, 56, (x, _, z) => (x < 2 || x > 37 ? 0x4b6a4a : (x + z) % 2 ? c.mat : shade(c.mat, 0.94))).soft(4, 2, 4, 32, 4, 48, c.sheet).box(3, 4, 22, 34, 4, 31, (x, _, z) => { const i = x % 8, k = z % 8; return Math.abs(i - 3.5) + Math.abs(k - 3.5) < 3 ? shade(c.blanket, 1.35) : c.blanket; }).box(3, 7, 20, 34, 2, 5, 0xf6f1e4).soft(11, 6, 6, 18, 4, 9, shade(c.blanket, 1.1));
  }),
  bed('bed-car', 'Race Car Bed', 'kids sleep vehicle toy', { body: '#d8353f', stripe: '#f6f1e4', blanket: '#3f6fb0' }, (m, c) => {
    for (const x of [-3, 32]) for (const z of [6, 42]) for (let y = 0; y < 12; y++) for (let k = 0; k < 12; k++) { const d = Math.hypot(y - 5.5, k - 5.5); if (d < 6) m.box(x, y, z + k, 4, 1, 1, d < 2.6 ? 0xd3d7de : 0x23242b); }
    m.box(0, 3, 0, 33, 10, 60, c.body).box(1, 13, 0, 31, 4, 6, c.body).box(0, 16, 0, 33, 3, 3, shade(c.body, 0.82)).box(-1, 3, 58, 35, 4, 4, 0x2b2d35).remove(3, 9, 6, 27, 6, 42).box(3, 5, 6, 27, 4, 42, c.body);
    m.box(13, 13, 48, 7, 1, 12, c.stripe).box(13, 3, 60, 7, 10, 1, c.stripe); for (const x of [3, 25]) m.box(x, 8, 60, 5, 3, 1, glow(0xffe9a8));
    m.soft(3, 9, 6, 27, 4, 42, 0xf6f1e4).box(3, 11, 20, 27, 3, 28, (x, _, z) => ((x >> 2) + (z >> 2)) % 2 ? c.blanket : shade(c.blanket, 1.25)).soft(8, 13, 8, 17, 4, 8, 0xffffff);
  }),
  bed('bed-house', 'House Frame Bed', 'kids sleep montessori roof', { wood: '#d9ab74', blanket: '#8fb79a', sheet: '#fbf7ec' }, (m, c) => {
    for (const x of [0, 32]) for (const z of [0, 48]) m.box(x, 0, z, 2, 38, 2, wood(c.wood, 'y'));
    for (const z of [0, 48]) { for (let i = 0; i <= 17; i++) m.box(i, 38 + i, z, 2, 2, 2, c.wood).box(32 - i, 38 + i, z, 2, 2, 2, c.wood); m.box(0, 37, z, 34, 2, 2, wood(c.wood)); }
    m.box(16, 55, 0, 2, 2, 50, wood(c.wood, 'z')).box(0, 37, 0, 2, 2, 50, wood(c.wood, 'z')).box(32, 37, 0, 2, 2, 50, wood(c.wood, 'z')).box(0, 3, 0, 34, 4, 50, wood(c.wood, 'z')); bedding(m, 3, 7, 3, 28, 44, c.sheet, c.blanket, (x, z) => (x % 6 === 2 && z % 6 === 2 ? 1.4 : 1));
    for (let z = 4; z < 47; z++) m.set(32, 35 - Math.round(3 * Math.sin((((z - 4) % 14) / 14) * 3.14)), z, 0x6b5a4a); for (let z = 5; z < 47; z += 5) m.box(31, 32, z, 2, 2, 2, glow(0xffd98a));
  }),
  bed('bed-mushroom', 'Mushroom Bed', 'fantasy fairy toadstool sleep canopy', { cap: '#d1443f', stem: '#f2e8d4', blanket: '#7faa6a' }, (m, c) => {
    m.soft(0, 0, 0, 36, 9, 50, (x, y, z) => (hash(x >> 1, y, z >> 1) > 0.8 ? shade(c.stem, 0.92) : c.stem)); bedding(m, 3, 8, 4, 30, 44, 0xfbf5e6, c.blanket, (x, z) => (hash(x, z) > 0.85 ? 1.2 : 1));
    m.tube(18, 0, -2, 5, 38, c.stem, 4);
    for (let y = 0; y < 11; y++) { const r = 24 * Math.sqrt(1 - (y / 11.5) ** 2); m.tube(18, 38 + y, 4, r, 1, y === 0 ? (x, _, z) => (Math.floor(((Math.atan2(z - 4, x - 18) + 4) * 30) / 6.283) % 2 ? shade(c.stem, 0.85) : c.stem) : (x, yy, z) => (hash(Math.floor((x + 1) / 5), Math.floor(yy / 4), Math.floor(z / 5)) > 0.76 ? 0xfff6e8 : c.cap)); }
  }),
  bed('bed-pallet', 'Pallet Bed', 'sleep wood crate loft rustic lights', { wood: '#c69a63', blanket: '#5f6f86', sheet: '#f3ede0' }, (m, c) => {
    for (const z of [0, 26, 52]) m.box(0, 0, z, 46, 4, 4, wood(shade(c.wood, 0.8))); for (let x = 0; x < 46; x += 6) m.box(x, 4, 0, 5, 2, 56, wood(c.wood, 'z')); for (let y = 8; y < 32; y += 6) m.box(0, y, 0, 46, 5, 2, wood(c.wood)); for (const x of [2, 41]) m.box(x, 4, -1, 3, 28, 1, shade(c.wood, 0.8));
    for (let x = 2; x < 44; x += 4) m.box(x, 5, 56, 1, 1, 1, glow(0xffdf9a)); bedding(m, 3, 6, 3, 40, 48, c.sheet, c.blanket, (x, z) => ((x + z) % 3 === 0 ? 1.12 : 1));
  }),
  bed('sleeping-bag', 'Sleeping Bag', 'camping tent sleepover floor', { outside: '#e0793a', inside: '#f3dba8' }, (m, c) => {
    for (let z = 0; z < 48; z++) { const w = z < 6 ? 8 + Math.round(z / 2) : 12 - Math.round(((z - 6) / 42) * 3); for (let x = -w; x <= w; x++) { const h = Math.max(1, Math.round(5 * Math.sqrt(Math.max(0, 1 - (x / (w + 1)) ** 2)))); m.box(x, 0, z, 1, z < 15 ? 2 : h + 1, 1, z < 15 ? (Math.abs(x) > w - 2 || z < 2 ? c.outside : c.inside) : z % 7 === 0 ? shade(c.outside, 0.84) : x === w - 3 ? 0xd8dbe2 : c.outside); } }
    m.soft(-6, 2, 3, 13, 3, 8, 0xf6f1e4).box(-11, 3, 15, 10, 3, 5, c.inside);
  }),
  bed('pet-bed', 'Pet Bed', 'dog cat basket puppy sleep', { cushion: '#e8d3b0', rim: '#7d8fa6' }, (m, c) => {
    for (let x = -14; x <= 14; x++) for (let z = -11; z <= 11; z++) { const d = (x / 14) ** 2 + (z / 11) ** 2; if (d <= 1.02) m.box(x, 0, z, 1, d > 0.58 ? (z > 7 && Math.abs(x) < 6 ? 3 : 7) : 3, 1, d > 0.58 ? ((x + z) % 5 === 0 ? shade(c.rim, 0.86) : c.rim) : shade(c.cushion, (x + z) % 4 ? 1 : 0.94)); }
    m.box(-3, 3, 0, 5, 1, 1, 0xf6f1e4).box(-4, 3, -1, 1, 1, 3, 0xf6f1e4).box(2, 3, -1, 1, 1, 3, 0xf6f1e4);
  }),
];

const tables = [
  table('desk-gaming', 'Gaming Desk', 'computer pc setup screens esports', { top: '#23242c', light: '#7f6cf0', screen: '#4fc4d8' }, (m, c) => {
    for (const x of [2, 47]) m.box(x, 0, 2, 3, 17, 3, 0x3a3c46).box(x, 0, 17, 3, 17, 3, 0x3a3c46).box(x, 0, 2, 3, 2, 18, 0x3a3c46); m.box(0, 17, 0, 52, 2, 22, c.top).box(0, 17, 22, 52, 1, 1, glow(c.light));
    for (const x of [4, 26]) m.box(x + 8, 19, 4, 5, 1, 4, 0x3a3c46).box(x + 9, 20, 5, 3, 6, 1, 0x3a3c46).box(x, 23, 6, 21, 14, 2, 0x15161c).box(x + 1, 24, 8, 19, 12, 1, (i, y) => glow(x === 4 ? (y < 28 ? 0x2f6b4f : (i + y) % 7 === 0 ? 0xffe08a : c.screen) : y % 3 === 0 && hash(i >> 1, y) > 0.4 ? c.screen : 0x1d2536));
    m.box(12, 19, 14, 18, 1, 6, (x, _, z) => ((x + z) % 2 ? glow(mix(c.light, 0xff6fa0, (x - 12) / 18)) : 0x15161c)).box(34, 19, 13, 9, 1, 8, 0x32343f).soft(37, 20, 15, 3, 2, 4, 0xe8e8ee).box(48, 19, 3, 3, 9, 4, 0x15161c).box(1, 19, 3, 3, 9, 4, 0x15161c);
  }, { light: { color: '#9a8cff', intensity: 260, at: [0, 30, 14] } }),
  table('desk-secretary', 'Secretary Desk', 'writing letters antique bureau', { wood: '#8a4f30', brass: '#dba943' }, (m, c) => {
    feet(m, 0, 0, 34, 16, 14, wood(c.wood, 'y')); m.box(0, 12, 0, 34, 8, 16, wood(c.wood)); front(m, 2, 13, 16, 14, 5, shade(c.wood, 1.15), c.brass, 'knob'); front(m, 18, 13, 16, 14, 5, shade(c.wood, 1.15), c.brass, 'knob');
    m.box(0, 20, 0, 34, 22, 10, wood(c.wood)).remove(2, 22, 2, 30, 16, 8).box(1, 20, 10, 32, 1, 14, wood(shade(c.wood, 1.2))).box(-1, 42, -1, 36, 2, 12, shade(c.wood, 1.2)); for (const x of [11, 22]) m.box(x, 22, 2, 1, 16, 7, c.wood); m.box(2, 30, 2, 30, 1, 7, c.wood);
    m.box(3, 22, 3, 3, 6, 5, 0x7d3b3b).box(6, 22, 3, 2, 5, 5, 0x3f6b5e).box(13, 22, 3, 8, 3, 5, 0xf2e6c8).box(24, 31, 3, 6, 3, 5, 0xf2e6c8).box(4, 31, 3, 5, 2, 5, 0xe0c890).box(12, 21, 13, 9, 1, 8, 0xfaf5e6).line([22, 21, 18], [25, 26, 16], 0x3f5a78).box(27, 21, 12, 3, 3, 3, 0x26304a);
  }),
  table('desk-corner', 'Corner Desk', 'l-shaped work office study computer', { top: '#d3a06c', frame: '#2f3138' }, (m, c) => {
    for (const [x, z] of [[1, 1], [47, 1], [1, 47], [16, 47], [47, 16]]) m.box(x, 0, z, 2, 17, 2, c.frame); m.box(0, 17, 0, 50, 2, 19, wood(c.top)).box(0, 17, 19, 19, 2, 31, wood(c.top)); m.box(33, 5, 2, 13, 12, 15, 0xf0ece2); front(m, 34, 6, 17, 11, 5, 0xfaf7ef, c.frame); front(m, 34, 12, 17, 11, 4, 0xfaf7ef, c.frame);
    m.box(22, 19, 4, 18, 1, 9, 0xc4c8d0).box(22, 20, 3, 18, 12, 1, 0xc4c8d0).box(23, 21, 4, 16, 10, 1, (x, y) => glow(y > 26 ? 0x8fc6e8 : (x + y) % 5 ? 0x5f9b6a : 0x7fb57a)).tube(7, 19, 38, 3, 4, 0xe9e1d0).ball(7, 26, 38, 4, 4, 4, speckle([0x4f8f4a, 0x67a85c, 0x3a7040])).box(4, 19, 24, 9, 2, 7, 0xd9584a).box(5, 21, 25, 8, 2, 6, 0x3f6f96);
  }),
  table('desk-school', 'School Desk', 'classroom kids chair study', { wood: '#dba968', metal: '#4f7f8f' }, (m, c) => {
    feet(m, 0, 0, 26, 17, 15, c.metal, 1); m.box(0, 13, 1, 26, 3, 15, shade(c.metal, 1.2)).remove(1, 14, 2, 24, 2, 15).box(-1, 16, -1, 28, 2, 19, wood(c.wood)).box(1, 18, 1, 24, 1, 1, shade(c.wood, 0.7)).box(3, 18, 5, 9, 1, 11, 0xf6f1e4).box(3, 18, 5, 1, 1, 11, 0xd9584a).line([15, 18, 6], [20, 18, 13], 0xf2c14e).box(17, 18, 2, 4, 4, 3, 0xd8353f).box(18, 22, 3, 1, 2, 1, 0x4f8f4a);
  }),
  table('desk-drafting', 'Drafting Table', 'architect drawing art studio tilt', { wood: '#c08d57', paper: '#dfeaf2' }, (m, c) => {
    for (const x of [2, 33]) m.line([x, 0, 0], [x, 24, 14], c.wood).line([x + 1, 0, 0], [x + 1, 24, 14], c.wood).line([x, 0, 20], [x, 18, 6], c.wood).line([x + 1, 0, 20], [x + 1, 18, 6], c.wood); m.box(2, 6, 9, 33, 2, 2, wood(c.wood));
    for (let z = 0; z < 26; z++) { const y = 31 - Math.round(z * 0.55); m.box(-2, y, z, 42, 2, 1, wood(shade(c.wood, 1.12))); if (z > 2 && z < 23) for (let x = 4; x < 34; x++) { const line = x === 9 || x === 28 || z === 7 || z === 18 || (x > 14 && x < 23 && z === 12) || (x === 18 && z > 12 && z < 18); m.set(x, y + 2, z, line ? 0x4f7fb0 : c.paper); } } m.box(-2, 17, 26, 42, 3, 1, shade(c.wood, 0.8));
    m.box(37, 31, 2, 2, 12, 2, 0x33343d).line([38, 43, 3], [28, 46, 10], 0x33343d).box(25, 43, 9, 5, 3, 4, 0xd9584a).box(26, 42, 10, 3, 1, 2, glow(0xffe3a0));
  }),
  table('workbench', 'Workbench', 'tools garage craft vice maker', { wood: '#b98a56', metal: '#5a6a78' }, (m, c) => {
    feet(m, 0, 0, 46, 20, 18, wood(shade(c.wood, 0.86), 'y'), 4); m.box(1, 5, 1, 44, 2, 18, wood(c.wood)).box(-1, 18, -1, 48, 3, 22, wood(c.wood)).box(0, 21, 0, 46, 20, 1, 0xd8c39a); for (let x = 3; x < 45; x += 4) for (let y = 23; y < 40; y += 4) m.set(x, y, 0, 0xa8946c);
    m.box(5, 27, 1, 1, 9, 1, 0xa8683f).box(3, 35, 1, 5, 3, 2, c.metal).box(13, 26, 1, 2, 5, 1, 0xd8434a).box(13, 31, 1, 1, 7, 1, 0xc4c8d0).box(20, 28, 1, 9, 4, 1, 0xc4c8d0).box(29, 28, 1, 4, 4, 1, 0xa8683f).box(38, 26, 1, 2, 11, 1, c.metal).box(37, 36, 1, 4, 2, 1, c.metal);
    m.box(34, 21, 14, 7, 4, 7, c.metal).box(36, 22, 21, 1, 1, 4, 0xc4c8d0).box(6, 21, 10, 12, 3, 5, wood(0xe0bb84)).box(4, 7, 4, 13, 7, 12, 0xd8434a).box(7, 14, 9, 7, 1, 2, 0x33343d).box(24, 7, 4, 14, 6, 12, wood(0xa8763f));
  }),
  table('table-farmhouse', 'Farmhouse Table', 'dining long kitchen family eat rustic', { wood: '#a9713f', legs: '#efe7d6' }, (m, c) => {
    for (const x of [3, 53]) for (const z of [3, 21]) m.tube(x + 1, 0, z + 1, 2, 17, c.legs, 2.4); m.box(4, 14, 4, 52, 3, 21, shade(c.legs, 0.92)); for (let z = 0; z < 29; z += 5) m.box(0, 17, z, 60, 2, z === 25 ? 4 : 5, wood(shade(c.wood, z % 2 ? 1.06 : 0.97)));
    for (const x of [10, 43]) for (const z of [5, 23]) m.tube(x + 3, 19, z, 4, 1, 0xf8f4ea).tube(x + 3, 20, z, 2, 1, 0x8fb7c9); m.tube(30, 19, 14, 5, 2, 0x8f5b3c, 6).ball(28, 22, 13, 2, 2, 2, 0xd8353f).ball(32, 22, 14, 2, 2, 2, 0xe9a23b).ball(30, 22, 16, 2, 2, 2, 0x7fae4f);
  }),
  table('table-picnic', 'Picnic Table', 'garden outdoor park bench checked', { wood: '#b9804c', cloth: '#d8434a' }, (m, c) => {
    for (const x of [6, 36]) m.line([x, 0, -2], [x, 17, 14], c.wood).line([x + 1, 0, -2], [x + 1, 17, 14], c.wood).line([x, 0, 34], [x, 17, 18], c.wood).line([x + 1, 0, 34], [x + 1, 17, 18], c.wood).box(x, 9, -2, 2, 2, 37, wood(c.wood, 'z')); for (const z of [-4, 29]) m.box(0, 11, z, 44, 2, 8, wood(c.wood));
    m.box(0, 18, 7, 44, 2, 19, wood(c.wood)).box(8, 20, 7, 28, 1, 19, (x, _, z) => { const a = Math.floor(x / 2) % 2, b = Math.floor(z / 2) % 2; return a && b ? c.cloth : a || b ? mix(c.cloth, 0xffffff, 0.5) : 0xfdf8ee; }); m.box(12, 21, 11, 10, 6, 8, (x, y) => ((x + y) % 2 ? 0xb98050 : 0x9c6a40)).box(16, 27, 14, 2, 3, 2, 0x9c6a40).tube(29, 21, 12, 2, 3, 0x7fb2d8).tube(28, 21, 20, 3, 1, 0xf6f1e4);
  }),
  table('table-kotatsu', 'Kotatsu', 'japanese low heated blanket warm tea', { wood: '#7a4a30', quilt: '#c9503f' }, (m, c) => {
    for (let y = 0; y < 9; y++) { const o = Math.round((8 - y) * 0.7); m.box(-o, y, -o, 34 + o * 2, 1, 34 + o * 2, (x, _, z) => (y < 2 ? shade(c.quilt, 0.8) : ((x + 40) % 8 < 4) === ((z + 40) % 8 < 4) ? c.quilt : shade(c.quilt, 1.22))); }
    m.box(0, 9, 0, 34, 2, 34, wood(c.wood)).tube(10, 11, 12, 3, 3, 0x6b8f7a).tube(10, 14, 12, 2, 1, 0x557463).box(13, 12, 12, 2, 1, 1, 0x6b8f7a).tube(20, 11, 10, 1.5, 2, 0xf4eee0).tube(23, 11, 16, 1.5, 2, 0xf4eee0).tube(18, 11, 23, 5, 2, 0xe0c08c, 6); for (const [x, z] of [[16, 22], [20, 22], [18, 25]]) m.ball(x, 14, z, 1.7, 1.7, 1.7, 0xf09a35);
  }),
  table('table-stump', 'Tree Stump Table', 'forest nature side rustic', { bark: '#6a4a34', wood: '#d9b27c' }, (m, c) => {
    m.tube(0, 0, 0, 11, 3, speckle([c.bark, shade(c.bark, 0.85)]), 9).tube(0, 3, 0, 9, 11, (x, y, z) => (hash(Math.round(Math.atan2(z, x) * 5), y >> 2) > 0.55 ? c.bark : shade(c.bark, 0.82))).tube(0, 14, 0, 9, 1, (x, _, z) => (Math.round(Math.hypot(x + 1, z)) % 3 === 0 ? shade(c.wood, 0.82) : c.wood)); m.box(8, 3, 5, 3, 1, 3, 0xe9dcc0).box(9, 1, 6, 1, 2, 1, 0xf4eee0).ball(-7, 3, 7, 3, 2, 2, 0x6f9a4f);
  }),
  table('table-glass-side', 'Brass Side Table', 'end lamp small glass gold modern', { metal: '#d9a441', glass: '#bfe0e6' }, (m, c) => {
    for (const y of [0, 7, 17]) for (let a = 0; a < 60; a++) { const t = (a / 60) * 6.283; m.set(Math.cos(t) * 8, y, Math.sin(t) * 8, c.metal); } for (let i = 0; i < 6; i++) { const t = (i / 6) * 6.283; m.line([Math.cos(t) * 8, 0, Math.sin(t) * 8], [Math.cos(t) * 8, 17, Math.sin(t) * 8], c.metal); } m.tube(0, 17, 0, 7, 1, glass(c.glass)).tube(0, 7, 0, 7, 1, glass(c.glass)).tube(0, 18, 0, 2, 4, 0x3f7f86, 3).ball(0, 25, 0, 4, 3, 4, speckle([0xf2a7b5, 0xf6d1d8, 0x6fa35a])).box(-3, 8, -3, 6, 2, 5, 0xd9584a);
  }),
  table('table-console', 'Hall Console', 'entry hallway narrow sideboard', { wood: '#3f7f76', top: '#e6c08a' }, (m, c) => {
    feet(m, 0, 0, 38, 11, 20, c.wood); m.box(0, 14, 0, 38, 6, 11, c.wood).box(-1, 20, -1, 40, 2, 13, wood(c.top)).box(1, 4, 1, 36, 1, 9, c.wood); front(m, 2, 15, 11, 16, 4, shade(c.wood, 1.18), 0xd9a441); front(m, 20, 15, 11, 16, 4, shade(c.wood, 1.18), 0xd9a441);
    m.soft(4, 5, 2, 11, 8, 7, (x, y) => ((x + y) % 2 ? 0xc99b63 : 0xa87d4a)).soft(21, 5, 2, 11, 8, 7, (x, y) => ((x + y) % 2 ? 0xc99b63 : 0xa87d4a)).tube(6, 22, 5, 2, 7, 0xf4eee0, 3); for (const [x, y] of [[4, 33], [7, 36], [9, 32]]) m.line([6, 28, 5], [x, y, 5], 0x5f8f4f).ball(x, y, 5, 2, 2, 2, 0xe79aa6); m.tube(28, 22, 5, 4, 1, 0xd9a441, 5).box(27, 23, 5, 3, 1, 1, 0xc4c8d0);
  }),
  table('table-nesting', 'Nesting Tables', 'side small set round modern', { big: '#e8a598', small: '#7fae9f', legs: '#2f3138' }, (m, c) => {
    for (const [x, z, r, h, col] of [[0, 0, 11, 16, c.big], [12, 8, 8, 11, c.small]]) { for (const a of [0.6, 2.7, 4.8]) m.line([x + Math.cos(a) * (r - 1), 0, z + Math.sin(a) * (r - 1)], [x + Math.cos(a) * (r - 3), h, z + Math.sin(a) * (r - 3)], c.legs); m.tube(x, h, z, r, 2, col); } m.tube(-3, 18, -2, 2, 3, 0xf6f1e4).box(-1, 19, -2, 2, 1, 1, 0xf6f1e4).box(9, 13, 6, 7, 1, 5, 0x3f5a78);
  }),
  table('table-spool', 'Cable Spool Table', 'round industrial reclaimed rustic', { wood: '#c49a66' }, (m, c) => {
    m.tube(0, 0, 0, 14, 2, wood(c.wood)).tube(0, 2, 0, 7, 12, (x, _, z) => (Math.floor(Math.atan2(z, x) * 4) % 2 ? shade(c.wood, 0.8) : shade(c.wood, 0.9))).tube(0, 14, 0, 14, 2, wood(c.wood)).tube(0, 15, 0, 2, 1, 0x4a3a2c); for (let i = 0; i < 6; i++) m.set(Math.cos(i * 1.047) * 9, 16, Math.sin(i * 1.047) * 9, 0x5a5c66); m.tube(5, 16, -5, 2, 5, 0x5f8f6b, 1).tube(5, 21, -5, 1, 2, 0x5f8f6b).box(5, 23, -5, 1, 3, 1, 0xf6f1e4).box(5, 26, -5, 1, 1, 1, glow(0xffc766));
  }),
  table('table-tea-party', 'Tea Party Table', 'cloth lace cake cups party round', { cloth: '#f7d9df', trim: '#ffffff' }, (m, c) => {
    for (let y = 0; y < 17; y++) { const r = 15 - (y / 17) * 1.5; for (let x = -16; x <= 16; x++) for (let z = -16; z <= 16; z++) { const a = Math.atan2(z, x), rr = r + Math.sin(a * 9) * 0.9, d = Math.hypot(x, z); if (d <= rr && d > rr - 2.4) m.set(x, y, z, y < 2 ? c.trim : Math.sin(a * 9) > 0.3 ? c.cloth : shade(c.cloth, 0.92)); } }
    m.tube(0, 17, 0, 14, 1, (x, _, z) => (Math.round(Math.hypot(x, z)) === 11 ? c.trim : c.cloth)).tube(0, 18, 0, 1, 11, 0xf6f1e4).tube(0, 19, 0, 6, 1, 0xf6f1e4).tube(0, 25, 0, 4, 1, 0xf6f1e4); for (let i = 0; i < 6; i++) m.ball(Math.cos(i * 1.047) * 4, 21, Math.sin(i * 1.047) * 4, 1.3, 1.3, 1.3, i % 2 ? 0xe58a9a : 0xb98050); for (let i = 0; i < 4; i++) m.ball(Math.cos(i * 1.57) * 2.6, 27, Math.sin(i * 1.57) * 2.6, 1.2, 1.2, 1.2, 0xf2c14e); for (const [x, z] of [[-9, 4], [8, 6], [3, -10]]) m.tube(x, 18, z, 2.6, 1, 0xffffff).tube(x, 19, z, 1.4, 2, 0x8fb7c9);
  }),
  table('vanity-hollywood', 'Hollywood Vanity', 'makeup mirror lights dresser star', { body: '#f3e4e4', bulbs: '#ffe6ae' }, (m, c) => {
    for (const x of [0, 28]) { m.box(x, 0, 0, 12, 18, 15, c.body); for (const y of [2, 7, 12]) front(m, x + 1, y, 15, 10, 4, shade(c.body, 0.94), 0xd9a441, 'knob'); } m.box(-1, 18, -1, 42, 2, 17, shade(c.body, 1.05)).box(2, 20, 0, 36, 28, 2, c.body).box(5, 23, 2, 30, 22, 1, (x, y) => ((x + y) % 13 < 3 ? 0xeaf4f7 : 0xc6dde6)); for (let i = 0; i < 6; i++) { const x = 6 + Math.round(i * 5.4); m.box(x, 46, 2, 2, 2, 1, glow(c.bulbs)); } for (const x of [3, 36]) for (let y = 24; y < 46; y += 5) m.box(x - (x > 9 ? 1 : 0), y, 2, 2, 2, 1, glow(c.bulbs));
    m.box(6, 20, 7, 3, 5, 3, 0xd8657a).box(10, 20, 9, 2, 3, 2, 0x8b5fb0).soft(28, 20, 7, 7, 2, 6, 0xf0b0bc).box(30, 20, 5, 1, 6, 1, 0xd9a441);
  }, { light: { color: '#ffe6ae', intensity: 360, at: [0, 34, 14] } }),
];

export const bedsAndTables = [...beds, ...tables];
