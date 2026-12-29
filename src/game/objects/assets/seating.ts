import { glow, hash, mix, shade, speckle, wood } from '../voxel';
import { feet, piece, tufted } from './kit';

const seat = piece('Seating');

export const seating = [
  seat('sofa-chesterfield', 'Chesterfield Sofa', 'couch leather buttoned club', { leather: '#7d3b2c', legs: '#3a2620' }, (m, c) => {
    feet(m, 1, 1, 48, 19, 3, c.legs);
    m.soft(0, 3, 0, 50, 8, 21, shade(c.leather, 0.92)).soft(0, 9, 0, 50, 11, 6, tufted(c.leather)).box(1, 19, 0, 48, 3, 7, shade(c.leather, 1.12)).box(0, 20, 1, 50, 1, 5, shade(c.leather, 1.12));
    for (const x of [0, 44]) m.soft(x, 8, 2, 6, 11, 19, c.leather).soft(x - 1, 16, 1, 8, 5, 21, shade(c.leather, 1.12)).box(x + 2, 18, 22, 2, 1, 1, 0xd9a441);
    for (const x of [6, 19, 32]) m.soft(x, 10, 6, 13, 4, 15, shade(c.leather, 1.06));
  }),
  seat('sofa-loveseat', 'Button Loveseat', 'couch small two modern wood legs', { fabric: '#e3b04b', legs: '#7a4a30', cushion: '#f6efe0' }, (m, c) => {
    feet(m, 2, 2, 32, 15, 6, wood(c.legs, 'y'));
    m.soft(0, 6, 0, 36, 5, 19, shade(c.fabric, 0.9)).soft(0, 9, 0, 36, 15, 5, tufted(c.fabric)).soft(0, 8, 1, 4, 9, 18, c.fabric).soft(32, 8, 1, 4, 9, 18, c.fabric).soft(4, 10, 4, 14, 4, 15, shade(c.fabric, 1.1)).soft(18, 10, 4, 14, 4, 15, shade(c.fabric, 1.1));
    m.soft(5, 14, 5, 8, 8, 3, c.cushion).soft(23, 14, 5, 8, 8, 3, shade(c.cushion, 0.86));
  }),
  seat('sofa-cloud', 'Cloud Sofa', 'couch modular soft white big', { fabric: '#efe8da', blanket: '#a9bfa0' }, (m, c) => {
    const f = c.fabric;
    for (const x of [0, 19, 38]) m.soft(x, 1, 0, 19, 9, 24, shade(f, 0.95)).ball(x + 9, 11, 13, 9, 3.6, 10.5, f).ball(x + 9, 16, 4, 9.4, 7.5, 4.6, shade(f, 1.02));
    m.ball(1, 11, 13, 4.5, 6, 11, shade(f, 0.97)).ball(55, 11, 13, 4.5, 6, 11, shade(f, 0.97));
    for (let z = 4; z < 25; z++) for (let x = 42; x < 51; x++) { const top = z > 23 ? 5 : 15; m.box(x, top, z, 1, z > 23 ? 11 : 1, 1, x % 3 === 0 ? shade(c.blanket, 0.86) : c.blanket); }
  }),
  seat('daybed', 'Daybed', 'sofa bed couch reading trundle', { frame: '#f3ede0', mattress: '#7fa3b8', cushion: '#e58a78' }, (m, c) => {
    for (const x of [0, 50]) { m.box(x, 0, 0, 3, 24, 3, c.frame).box(x, 0, 21, 3, 24, 3, c.frame).box(x, 22, 3, 3, 2, 18, c.frame).box(x, 8, 3, 3, 2, 18, c.frame); for (let z = 5; z < 21; z += 4) m.box(x + 1, 10, z, 1, 12, 1, c.frame); m.box(x, 24, 0, 3, 2, 3, 0xd9a441).box(x, 24, 21, 3, 2, 3, 0xd9a441); }
    m.box(3, 22, 0, 47, 2, 2, c.frame); for (let x = 6; x < 50; x += 4) m.box(x, 8, 0, 1, 14, 1, c.frame);
    m.box(1, 5, 1, 51, 4, 22, shade(c.frame, 0.93)).soft(3, 9, 2, 47, 5, 21, c.mattress).box(12, 7, 24, 27, 1, 1, shade(c.frame, 0.8));
    for (const [x, col] of [[4, c.cushion], [15, 0xf6efe0], [29, 0xf6efe0], [40, c.cushion]] as const) m.soft(x, 14, 3, 9, 9, 4, col);
  }),
  seat('chaise', 'Velvet Chaise', 'lounge couch fainting glamour', { fabric: '#2f6b5e', legs: '#c99b45' }, (m, c) => {
    feet(m, 1, 1, 46, 17, 4, c.legs);
    m.soft(0, 4, 0, 48, 5, 19, shade(c.fabric, 0.9)).soft(0, 8, 1, 48, 4, 17, shade(c.fabric, 1.1));
    for (let i = 0; i < 9; i++) m.box(0, 11 + i, 0, 7 - Math.floor(i / 2), 1, 19, tufted(c.fabric));
    for (let x = 0; x < 32; x++) m.box(x, 11, 0, 1, Math.max(0, Math.round(10 * Math.cos((x / 32) * 1.57))), 4, x % 5 === 0 ? shade(c.fabric, 0.86) : c.fabric);
    m.box(7, 12, 3, 5, 5, 14, shade(c.fabric, 1.25));
  }),
  seat('chair-wingback', 'Wingback Chair', 'armchair fireside reading grand', { fabric: '#a4483f', legs: '#4a3026' }, (m, c) => {
    feet(m, 2, 2, 20, 16, 5, c.legs);
    m.soft(0, 5, 0, 24, 6, 20, shade(c.fabric, 0.92)).soft(1, 9, 0, 22, 25, 5, tufted(c.fabric)).soft(3, 32, 0, 18, 3, 5, c.fabric).soft(4, 10, 4, 16, 5, 16, shade(c.fabric, 1.12));
    for (const x of [0, 20]) m.soft(x, 9, 0, 4, 9, 20, c.fabric).soft(x, 17, 0, 4, 14, 9, shade(c.fabric, 0.96));
  }),
  seat('chair-egg', 'Hanging Egg Chair', 'swing rattan basket nest', { rattan: '#c99b63', cushion: '#f1e6cf', stand: '#3a3a44' }, (m, c) => {
    m.tube(0, 0, 0, 13, 1, c.stand).box(-1, 1, -13, 2, 46, 2, c.stand).box(-1, 47, -12, 2, 2, 13, c.stand).box(0, 42, 0, 1, 5, 1, 0xb9bcc4);
    for (let x = -13; x <= 13; x++) for (let y = 7; y <= 43; y++) for (let z = -11; z <= 11; z++) {
      const d = (x / 12.5) ** 2 + ((y - 25) / 17.5) ** 2 + (z / 10.5) ** 2;
      if (d > 1 || d < 0.78 || (z > 1 && ((x / 9.5) ** 2 + ((y - 26) / 13) ** 2) < 1)) continue;
      if ((x + y + 64) % 4 < 2 || y < 13 || z > 1) m.set(x, y, z, hash(x, y, z) > 0.5 ? c.rattan : shade(c.rattan, 0.84));
    }
    m.ball(0, 13, 0, 9, 3.5, 7.5, c.cushion).ball(0, 22, -5, 8, 8, 3, shade(c.cushion, 0.93));
  }),
  seat('chair-rocking', 'Rocking Chair', 'porch wooden nursery rocker', { wood: '#9a5f3a', cushion: '#c9584c' }, (m, c) => {
    const w = wood(c.wood, 'y');
    for (const x of [0, 17]) { for (let z = -5; z < 25; z++) m.box(x, Math.round(((z - 9) / 15) ** 2 * 3), z, 2, 2, 1, c.wood); m.box(x, 2, 2, 2, 32, 2, w).box(x, 2, 16, 2, 16, 2, w).box(x - 1, 18, 2, 3, 2, 17, wood(shade(c.wood, 1.15), 'z')); }
    m.box(0, 10, 2, 19, 2, 17, wood(c.wood)).soft(2, 12, 4, 15, 3, 14, (x, _, z) => ((x >> 1) + (z >> 1)) % 2 ? c.cushion : 0xf4e6cc).box(0, 31, 1, 19, 4, 2, wood(shade(c.wood, 1.15)));
    for (let x = 4; x < 16; x += 3) m.box(x, 12, 2, 1, 19, 1, w);
  }),
  seat('beanbag', 'Bean Bag', 'pouf slouch kids lounge', { fabric: '#e0673f' }, (m, c) => {
    const p = (x: number, _: number, z: number) => shade(c.fabric, Math.floor(((Math.atan2(z, x) + 4) * 6) / 6.283) % 2 ? 1.08 : 0.94);
    m.ball(0, 6, 0, 14, 8, 13, p).ball(0, 13, -5, 10, 9, 7, p).ball(0, 21, -6, 3, 3, 3, shade(c.fabric, 0.8)).remove(-15, -4, -15, 31, 4, 31).ball(0, 16, 4, 8, 3, 6, shade(c.fabric, 1.16));
    for (let x = -8; x <= 8; x++) for (let z = 0; z <= 11; z++) if ((x / 8) ** 2 + ((z - 5) / 6) ** 2 < 1) m.remove(x, 14, z, 1, 8, 1);
  }),
  seat('chair-papasan', 'Papasan Chair', 'round bowl rattan nest cushion', { rattan: '#b98050', cushion: '#6c8fb0' }, (m, c) => {
    m.tube(0, 0, 0, 9, 2, c.rattan).remove(-6, 0, -6, 13, 2, 13).tube(0, 8, 0, 7, 1, c.rattan);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; m.line([Math.cos(a) * 9, 1, Math.sin(a) * 9], [Math.cos(a + 0.5) * 7, 9, Math.sin(a + 0.5) * 7], shade(c.rattan, 0.85)); }
    for (let x = -17; x <= 17; x++) for (let z = -17; z <= 17; z++) {
      const r = Math.hypot(x, z); if (r > 17) continue;
      const y = Math.round(9 + (r / 17) ** 2 * 7 - z * 0.5 + 3), rim = r > 15.5;
      m.box(x, y, z, 1, 2, 1, c.rattan);
      if (!rim) m.box(x, y + 2, z, 1, 3, 1, r < 2 ? shade(c.cushion, 0.75) : Math.floor(((Math.atan2(z, x) + 4) * 10) / 6.283) % 2 ? c.cushion : shade(c.cushion, 1.12));
    }
  }),
  seat('chair-shell', 'Shell Chair', 'velvet scallop dining pink', { fabric: '#e79aa6', legs: '#d9a441' }, (m, c) => {
    feet(m, 3, 3, 15, 13, 10, c.legs, 1);
    m.soft(0, 10, 0, 20, 5, 18, shade(c.fabric, 1.08));
    for (let x = -11; x <= 11; x++) for (let y = 0; y < 18; y++) if (Math.hypot(x, y * 0.72) < 11.8 - (Math.abs(x) % 4 === 2 ? 1.2 : 0)) m.box(10 + x - (x > 9 ? 1 : 0), 14 + y, Math.abs(x) > 8 ? 2 : 0, 1, 1, 3, Math.abs(Math.round(x * (14 / (y + 8)))) % 4 === 2 ? shade(c.fabric, 0.82) : c.fabric);
  }),
  seat('chair-bistro', 'Bistro Chair', 'metal cafe garden outdoor', { metal: '#3f7d6e', seat: '#e9dcc0' }, (m, c) => {
    feet(m, 0, 0, 14, 14, 12, c.metal, 1);
    m.tube(7, 12, 7, 7.5, 2, (x, _, z) => ((x + z) % 2 ? c.seat : shade(c.seat, 0.8))).box(0, 12, 0, 1, 14, 1, c.metal).box(14, 12, 0, 1, 14, 1, c.metal);
    for (let x = 0; x <= 14; x++) m.set(x, 26 + Math.round(3 * Math.sin((x / 14) * Math.PI)), 0, c.metal).set(x, 18, 0, c.metal);
    for (const [x, y] of [[4, 21], [5, 22], [6, 23], [7, 24], [8, 23], [9, 22], [10, 21], [5, 20], [9, 20], [7, 20], [7, 21], [7, 22], [6, 19], [8, 19]]) m.set(x, y, 0, c.metal);
  }),
  seat('chair-folding', 'Folding Chair', 'event spare metal simple', { frame: '#8d929c', seat: '#4f6f9a' }, (m, c) => {
    for (const x of [0, 14]) m.line([x, 0, 14], [x, 28, 0], c.frame).line([x, 1, 14], [x, 29, 0], c.frame).line([x, 0, 0], [x, 13, 14], c.frame).line([x, 1, 0], [x, 14, 14], c.frame);
    m.box(1, 13, 2, 13, 2, 13, c.seat).box(1, 21, 2, 13, 7, 2, c.seat).box(0, 3, 12, 15, 1, 1, c.frame).box(0, 1, 0, 15, 1, 1, c.frame);
  }),
  seat('chair-gaming', 'Gaming Chair', 'desk racing swivel esports', { body: '#24242c', accent: '#e24b4b' }, (m, c) => {
    for (const [x, z] of [[-8, 0], [8, 0], [0, -8], [0, 8]]) m.line([0, 2, 0], [x, 2, z], 0x3a3a44).line([0, 1, 0], [x, 1, z], 0x3a3a44).box(x - 1, 0, z - 1, 2, 2, 2, 0x111116);
    m.tube(0, 2, 0, 1, 8, 0x8b8d95).soft(-9, 10, -8, 18, 5, 18, c.body).box(-3, 14, -7, 6, 1, 16, c.accent).soft(-9, 13, -6, 3, 4, 15, c.accent).soft(6, 13, -6, 3, 4, 15, c.accent);
    m.soft(-8, 15, -10, 16, 25, 4, c.body).box(-8, 18, -7, 2, 16, 2, c.accent).box(6, 18, -7, 2, 16, 2, c.accent).box(-1, 24, -6, 2, 14, 1, c.accent).soft(-5, 33, -7, 10, 5, 3, shade(c.accent, 1.1)).soft(-6, 16, -7, 12, 5, 3, shade(c.body, 1.4));
    for (const x of [-11, 9]) m.box(x, 12, -2, 2, 6, 2, 0x3a3a44).box(x, 18, -5, 2, 2, 11, c.body);
  }),
  seat('chair-adirondack', 'Adirondack Chair', 'garden outdoor beach deck', { wood: '#d8584a' }, (m, c) => {
    const w = wood(c.wood, 'z');
    for (const x of [0, 21]) m.box(x, 0, 18, 2, 14, 3, c.wood).line([x, 9, 20], [x, 0, 0], c.wood).line([x + 1, 9, 20], [x + 1, 0, 0], c.wood).line([x, 10, 20], [x, 1, 0], c.wood).line([x + 1, 10, 20], [x + 1, 1, 0], c.wood).box(x - 1, 14, 0, 4, 1, 22, w).box(x, 2, 2, 2, 12, 2, c.wood);
    for (let z = 5; z < 22; z += 2) m.box(1, 6 + Math.round(z / 5), z, 21, 1, 1, shade(c.wood, z % 4 === 1 ? 1.08 : 0.95));
    for (let i = 0; i < 5; i++) { const x = 2 + i * 4, top = 33 - Math.abs(i - 2) * 2; for (let y = 6; y < top; y++) m.box(x, y, 5 - Math.floor((y - 6) / 6), 3, 1, 1, shade(c.wood, i % 2 ? 0.96 : 1.08)); }
  }),
  seat('throne', 'Royal Throne', 'king queen castle gold chair fantasy', { gold: '#dca63a', velvet: '#8e2438' }, (m, c) => {
    m.box(-3, 0, -2, 30, 2, 26, 0x86838a).box(0, 2, 0, 24, 9, 20, shade(c.gold, 0.86)).box(2, 4, 20, 20, 5, 1, c.velvet).soft(3, 11, 4, 18, 3, 16, shade(c.velvet, 1.15));
    m.box(0, 11, 0, 24, 30, 3, c.gold).box(4, 14, 3, 16, 24, 1, tufted(c.velvet));
    for (const x of [0, 21]) m.box(x, 11, 3, 3, 8, 17, c.gold).box(x, 19, 2, 3, 2, 20, shade(c.gold, 1.15)).ball(x + 1, 21, 21, 2, 2, 2, shade(c.gold, 1.2)).box(x, 41, 0, 3, 5, 3, c.gold).ball(x + 1, 47, 1, 2, 2, 2, 0xd8455a);
    for (let x = 3; x < 21; x++) m.box(x, 41, 0, 1, Math.round(9 * Math.sin(((x - 2) / 19) * Math.PI)), 3, c.gold);
    m.box(10, 43, 3, 4, 4, 1, glow(0x7fd6e8));
  }),
  seat('stool-bar', 'Bar Stool', 'kitchen counter tall seat', { wood: '#a8683f', metal: '#2c2c34' }, (m, c) => {
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.line([x * 6, 0, z * 6], [x * 3, 20, z * 3], c.metal).line([x * 6, 0, z * 5], [x * 3, 20, z * 2], c.metal);
    for (let i = -5; i <= 5; i++) m.set(i, 7, -5, c.metal).set(i, 7, 5, c.metal).set(-5, 7, i, c.metal).set(5, 7, i, c.metal);
    m.tube(0, 20, 0, 6.5, 3, wood(c.wood));
  }),
  seat('stool-diner', 'Diner Stool', 'bar chrome retro counter', { seat: '#d8434a', chrome: '#cfd3da' }, (m, c) => {
    m.tube(0, 0, 0, 6, 1, c.chrome).tube(0, 1, 0, 3, 1, shade(c.chrome, 0.85)).tube(0, 2, 0, 1.5, 15, c.chrome).tube(0, 17, 0, 7, 1, shade(c.chrome, 0.85)).tube(0, 18, 0, 7.4, 3, (_, y) => (y === 19 ? c.chrome : c.seat)).tube(0, 21, 0, 5.5, 1, shade(c.seat, 1.15));
  }),
  seat('stool-milking', 'Three-Legged Stool', 'small farm wooden low', { wood: '#c08a55' }, (m, c) => {
    for (const a of [0.5, 2.6, 4.7]) for (const o of [0, 1]) m.line([Math.cos(a) * 7 + o, 0, Math.sin(a) * 7], [Math.cos(a) * 3 + o, 9, Math.sin(a) * 3], shade(c.wood, 0.82));
    m.tube(0, 9, 0, 7, 3, (x, y, z) => (y === 11 && Math.round(Math.hypot(x, z)) % 3 === 2 ? shade(c.wood, 0.88) : c.wood));
  }),
  seat('ottoman', 'Tufted Ottoman', 'footstool pouf round storage', { fabric: '#d7b8a4', legs: '#6b4231' }, (m, c) => {
    for (const [x, z] of [[-7, -7], [6, -7], [-7, 6], [6, 6]]) m.box(x, 0, z, 2, 3, 2, c.legs);
    m.tube(0, 3, 0, 12, 7, (x, _, z) => (Math.floor(((Math.atan2(z, x) + 4) * 20) / 6.283) % 2 ? shade(c.fabric, 0.9) : c.fabric)).tube(0, 10, 0, 12.5, 1, shade(c.fabric, 0.8)).tube(0, 11, 0, 12, 2, (x, y, z) => (y === 12 && x % 5 === 0 && z % 5 === 0 ? shade(c.fabric, 0.65) : shade(c.fabric, 1.08)));
  }),
  seat('bench-park', 'Park Bench', 'garden outdoor street iron', { wood: '#a2673c', iron: '#2b2f36' }, (m, c) => {
    for (const x of [2, 37]) m.box(x, 0, 1, 2, 11, 2, c.iron).box(x, 0, 13, 2, 11, 2, c.iron).box(x, 9, 1, 2, 2, 14, c.iron).box(x, 11, 0, 2, 14, 2, c.iron).box(x, 16, 2, 2, 2, 13, c.iron).box(x, 11, 13, 2, 5, 2, c.iron);
    for (const z of [2, 6, 10, 14]) m.box(0, 11, z, 41, 1, 3, wood(c.wood)); for (const y of [15, 19, 23]) m.box(0, y, 2, 41, 3, 1, wood(c.wood));
  }),
  seat('swing-porch', 'Porch Swing', 'garden hanging bench outdoor', { wood: '#e9e2d2', cushion: '#6f94b8' }, (m, c) => {
    for (const x of [0, 49]) m.line([x, 0, -2], [x, 50, 10], c.wood).line([x + 1, 0, -2], [x + 1, 50, 10], c.wood).line([x, 0, 22], [x, 50, 10], c.wood).line([x + 1, 0, 22], [x + 1, 50, 10], c.wood).box(x, 16, 3, 2, 2, 14, c.wood);
    m.box(-2, 50, 9, 55, 3, 3, wood(c.wood));
    for (const x of [8, 42]) for (const z of [4, 17]) m.line([x, 18, z], [x, 50, 10], 0x8b8d95);
    m.box(6, 11, 3, 39, 2, 15, wood(c.wood)).box(6, 24, 2, 39, 2, 2, c.wood); for (let x = 7; x < 45; x += 4) m.box(x, 13, 2, 2, 11, 1, c.wood);
    for (const x of [6, 43]) m.box(x, 13, 3, 2, 6, 2, c.wood).box(x, 18, 3, 2, 1, 15, c.wood).box(x, 13, 16, 2, 5, 2, c.wood);
    m.soft(8, 13, 4, 35, 3, 13, (x) => (x % 6 < 2 ? 0xf6efe0 : c.cushion)).soft(10, 16, 4, 8, 7, 3, 0xe9b56a);
  }),
  seat('hammock', 'Hammock', 'garden sleep swing beach rope', { cloth: '#e2734f', wood: '#9a6440' }, (m, c) => {
    m.box(-34, 0, -1, 68, 2, 3, wood(c.wood));
    for (const s of [-1, 1]) { for (const o of [0, 1]) m.line([s * 26, 2, o], [s * 35, 28, o], c.wood).line([s * 27, 2, o], [s * 36, 28, o], c.wood); m.box(s * 26 - 1, 0, -10, 3, 2, 21, wood(c.wood, 'z')); for (const z of [-8, -4, 0, 4, 8]) m.line([s * 35, 27, 0], [s * 23, 18, z], 0xe9dcc0); }
    for (let x = -23; x <= 23; x++) for (let z = -9; z <= 9; z++) m.set(x, Math.round(9 + (x / 23) ** 2 * 9 + (z / 9) ** 2 * 3), z, [c.cloth, 0xf6e7c8, c.cloth, 0x4f8f8b][Math.floor((x + 24) / 3) % 4]);
  }),
  seat('chair-high', 'High Chair', 'baby kids kitchen feeding', { wood: '#d9b083', tray: '#f6f2e8', cushion: '#8fbf9f' }, (m, c) => {
    for (const x of [0, 14]) for (const [z, t] of [[0, 3], [16, 13]]) m.line([x, 0, z], [x < 7 ? x + 2 : x - 1, 20, t], c.wood).line([x + 1, 0, z], [x < 7 ? x + 3 : x, 20, t], c.wood);
    m.box(1, 7, 13, 14, 1, 3, c.wood).box(2, 19, 2, 12, 2, 12, wood(c.wood)).box(2, 21, 2, 12, 13, 2, c.wood).soft(3, 21, 4, 10, 2, 9, c.cushion).soft(3, 22, 4, 10, 10, 1, c.cushion);
    for (const x of [1, 14]) m.box(x, 21, 3, 1, 6, 1, c.wood).box(x, 26, 3, 1, 1, 12, c.wood);
    m.soft(-1, 27, 9, 18, 2, 10, c.tray).box(3, 29, 13, 4, 2, 4, 0xe9a23b).box(10, 29, 12, 2, 4, 2, 0x7fb2d8);
  }),
  seat('chair-director', 'Director’s Chair', 'film movie canvas folding', { wood: '#3a2a24', canvas: '#c23b3b' }, (m, c) => {
    for (const z of [1, 14]) m.line([0, 1, z], [18, 14, z], c.wood).line([0, 2, z], [18, 15, z], c.wood).line([18, 1, z], [0, 14, z], c.wood).line([18, 2, z], [0, 15, z], c.wood);
    for (const x of [-1, 17]) m.box(x, 0, 0, 3, 1, 17, c.wood).box(x, 14, 0, 3, 1, 17, c.wood).box(x + 1, 15, 14, 1, 7, 2, c.wood).box(x + 1, 15, 1, 1, 20, 2, c.wood).box(x, 22, 1, 3, 1, 16, wood(c.wood, 'z'));
    m.box(1, 14, 1, 17, 1, 15, c.canvas).box(-1, 28, 0, 21, 7, 1, c.canvas).box(4, 31, 1, 11, 1, 1, 0xf6efe0).set(9, 32, 1, 0xf6efe0).set(9, 30, 1, 0xf6efe0);
  }),
  seat('cushion-stack', 'Floor Cushions', 'pillows meditation moroccan pile', { one: '#c9503f', two: '#e2a93c', three: '#3f7f86' }, (m, c) => {
    for (const [i, col] of [c.one, c.two, c.three].entries()) m.soft(-10 + i, i * 4, -10 + i, 21 - i * 2, 4, 21 - i * 2, (x, y, z) => (y === i * 4 + 3 && (Math.abs(x) + Math.abs(z)) % 5 === 0 ? shade(col, 1.35) : col));
    m.soft(12, 0, -4, 5, 14, 15, (_, y, z) => ((y + z) % 4 === 0 ? shade(c.two, 0.8) : c.two));
  }),
  seat('chair-cat', 'Kitty Armchair', 'cat ears cute kids seat', { fabric: '#f0c9a8', inner: '#ee9ba6' }, (m, c) => {
    feet(m, 3, 3, 20, 15, 3, 0x7a4a34);
    m.soft(0, 3, 0, 26, 8, 20, shade(c.fabric, 0.94)).soft(1, 10, 0, 24, 18, 6, c.fabric).soft(0, 9, 3, 5, 8, 17, c.fabric).soft(21, 9, 3, 5, 8, 17, c.fabric).soft(5, 10, 6, 16, 4, 14, shade(c.inner, 1.05));
    for (const [x, s] of [[2, 1], [23, -1]]) for (let i = 0; i < 6; i++) m.box(s > 0 ? x : x - 6 + i, 27 + i, 1, 7 - i, 1, 4, c.fabric).box(s > 0 ? x + 2 : x - 4 + i, 27 + i, 5, Math.max(0, 3 - Math.floor(i / 2)), 1, 1, c.inner);
    for (const x of [7, 17]) m.box(x, 21, 6, 2, 3, 1, 0x3a2a2a); m.box(12, 19, 6, 2, 1, 1, c.inner).box(0, 14, 20, 5, 2, 1, c.inner).box(21, 14, 20, 5, 2, 1, c.inner);
  }),
  seat('chair-flower', 'Petal Chair', 'flower daisy cute garden fairy', { petal: '#f6a8bb', middle: '#f4c84c', stem: '#5f9b57' }, (m, c) => {
    m.tube(0, 0, 0, 8, 1, c.stem).tube(0, 1, 0, 2, 9, c.stem).tube(0, 10, 0, 9, 4, c.middle).tube(0, 13, 0, 7, 2, shade(c.middle, 1.1));
    for (let i = 0; i < 7; i++) { const a = Math.PI * (i / 6); m.ball(Math.round(Math.cos(a) * 11), 17 + Math.round(Math.sin(a) * 12), -7, 5.2, 5.2, 2.2, (x, y) => (hash(x, y) > 0.85 ? shade(c.petal, 0.9) : i % 2 ? c.petal : mix(c.petal, 0xffffff, 0.25))); }
    m.ball(0, 19, -6, 8, 8, 2.4, c.petal).ball(0, 20, -4, 4, 4, 1.2, c.middle);
  }),
  seat('log-bench', 'Log Bench', 'forest camp rustic nature seat', { bark: '#6b4a33', cut: '#d8b07c' }, (m, c) => {
    for (const x of [5, 32]) m.tube(x, 0, 0, 5, 7, speckle([c.bark, shade(c.bark, 0.86), shade(c.bark, 1.12)]));
    for (let x = -2; x < 40; x++) for (let y = -6; y <= 6; y++) for (let z = -6; z <= 6; z++) if (y * y + z * z <= 38 && y < 4) m.set(x, 12 + y, z, y === 3 ? (hash(x >> 3, z) > 0.75 ? shade(c.cut, 0.9) : c.cut) : x === -2 || x === 39 ? (Math.round(Math.hypot(y, z)) % 2 ? c.cut : shade(c.cut, 0.85)) : hash(x >> 2, y, z) > 0.6 ? shade(c.bark, 0.84) : c.bark);
    m.ball(3, 15, -5, 3, 1.5, 2, 0x6f9a4f).ball(35, 10, 6, 3, 2, 1.5, 0x6f9a4f);
  }),
];
