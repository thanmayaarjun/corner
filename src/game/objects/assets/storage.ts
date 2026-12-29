import { glass, glow, hash, shade, speckle, wood } from '../voxel';
import { books } from './furniture';
import { feet, front, piece } from './kit';

const store = piece('Storage');
const BRASS = 0xd9a441;

export const storage = [
  store('bookcase-ladder', 'Library Wall', 'books shelf ladder tall big study', { wood: '#7a4630' }, (m, c) => {
    m.box(0, 0, 0, 58, 66, 1, shade(c.wood, 0.7)); for (const x of [0, 19, 37, 56]) m.box(x, 0, 0, 2, 66, 13, wood(c.wood, 'y')); for (const y of [0, 14, 27, 40, 53, 65]) m.box(0, y, 0, 58, 2, 13, wood(c.wood)); m.box(-1, 67, -1, 60, 3, 16, shade(c.wood, 1.2));
    for (const [i, x] of [2, 21, 39].entries()) for (const [k, y] of [2, 16, 29, 42, 55].entries()) if (!(i === 1 && k === 2)) books(m, x, y, 2, i === 1 ? 16 : 17, 9, 8, i * 7 + k); m.tube(29, 29, 6, 4, 1, BRASS).ball(29, 34, 6, 4, 4, 4, (x, y, z) => (hash(x >> 1, y >> 1, z >> 1) > 0.5 ? 0x5f9b6a : 0x5a9ac4));
    for (const x of [42, 51]) m.line([x, 0, 24], [x, 60, 13], BRASS).line([x + 1, 0, 24], [x + 1, 60, 13], BRASS); for (let y = 5; y < 58; y += 6) m.box(43, y, 23 - Math.round((y / 60) * 11), 9, 1, 2, wood(shade(c.wood, 1.4))); m.box(1, 60, 13, 56, 1, 1, BRASS);
  }),
  store('bookcase-rainbow', 'Rainbow Bookcase', 'books kids colorful shelf low', { frame: '#fbf6ea' }, (m, c) => {
    m.box(0, 0, 0, 44, 32, 1, shade(c.frame, 0.88)); for (const x of [0, 42]) m.box(x, 0, 0, 2, 32, 12, c.frame); for (const y of [0, 15, 30]) m.box(0, y, 0, 44, 2, 12, c.frame); const tones = [0xe5484d, 0xf0913a, 0xf4cf4b, 0x61b15a, 0x3f8fd0, 0x7b61c4]; for (const [k, y] of [2, 17].entries()) for (let i = 0; i < 38; i++) { const h = 9 + Math.floor(hash(i >> 1, k) * 4); m.box(3 + i, y, 2, 1, h, 8, shade(tones[Math.min(5, Math.floor(i / 6.4))], i % 2 ? 1 : 0.92)); }
    m.soft(5, 32, 3, 7, 6, 6, 0xf0c9a8).soft(5, 37, 3, 7, 6, 6, 0xf0c9a8).box(5, 43, 5, 2, 2, 2, 0xf0c9a8).box(10, 43, 5, 2, 2, 2, 0xf0c9a8).set(7, 40, 9, 0x2a2028).set(9, 40, 9, 0x2a2028).tube(34, 32, 6, 3, 4, 0x7fb2d8).ball(34, 38, 6, 4, 3, 4, speckle([0x5f9b57, 0x7fb56a]));
  }),
  store('bookcase-tree', 'Tree Bookshelf', 'books kids nature branch cute', { wood: '#a06a42', leaves: '#7fb56a' }, (m, c) => {
    m.box(9, 0, 0, 16, 2, 11, wood(c.wood)).box(15, 2, 0, 4, 50, 4, wood(c.wood, 'y')); for (const [x, y, w] of [[0, 10, 16], [18, 17, 16], [2, 25, 14], [18, 32, 14], [5, 40, 11]]) { m.box(x, y, 0, w, 2, 10, wood(c.wood)); books(m, x + 1, y + 2, 1, w - 3, 7, 7, x + y); }
    for (const [x, y, r] of [[17, 55, 9], [8, 51, 6], [27, 50, 7]]) m.ball(x, y, 4, r, r * 0.7, 4, speckle([c.leaves, shade(c.leaves, 0.86), shade(c.leaves, 1.12)])); m.ball(11, 48, 8, 1.6, 1.6, 1.6, 0xd8434a).ball(25, 47, 8, 1.6, 1.6, 1.6, 0xd8434a);
  }),
  store('shelf-cubes', 'Cube Organizer', 'storage boxes tall grid baskets', { frame: '#f4eee2', box: '#d98f5c', accent: '#5f8f8b' }, (m, c) => {
    m.box(0, 0, 0, 41, 41, 13, c.frame); for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const x = 2 + i * 13, y = 2 + k * 13; m.remove(x, y, 2, 11, 11, 11); const kind = (i * 2 + k) % 3; if (kind === 0) m.box(x + 1, y, 3, 9, 8, 9, k ? c.accent : c.box).box(x + 4, y + 5, 12, 3, 1, 1, 0x3a2f2a); else if (kind === 1) books(m, x, y, 3, 11, 9, 8, i + k * 3); else if (k === 2) m.tube(x + 5, y, 7, 3, 3, 0xf0b0bc).ball(x + 5, y + 6, 7, 4, 3, 4, 0x5f9b57); else m.tube(x + 5, y, 7, 3, 7, BRASS, 1.5); }
  }),
  store('shelf-leaning', 'Leaning Ladder Shelf', 'plants display steps modern', { wood: '#c98f57' }, (m, c) => {
    for (const x of [0, 26]) for (const o of [0, 1]) m.line([x + o, 0, 18], [x + o, 52, 0], c.wood).line([x + o, 1, 18], [x + o, 53, 0], c.wood); for (const [y, d] of [[6, 16], [19, 12], [32, 9], [44, 6]]) m.box(0, y, 0, 28, 2, d, wood(shade(c.wood, 1.08)));
    m.box(4, 8, 3, 10, 7, 9, (x, y) => ((x + y) % 2 ? 0xc9a36b : 0xa9824e)); books(m, 16, 8, 3, 9, 8, 8, 40); m.tube(7, 21, 5, 3, 4, 0xe9e1d0).ball(7, 28, 5, 4, 4, 4, speckle([0x4f8f4a, 0x67a85c])).box(16, 21, 3, 8, 3, 6, 0x3f6f96).tube(20, 34, 4, 2, 5, 0xd9584a, 1).tube(8, 34, 4, 3, 2, 0x8fb7c9).tube(14, 46, 3, 2, 3, 0xf4eee0); for (let i = 0; i < 5; i++) m.box(10 + i * 2, 44 - i, 4 + (i % 2), 1, 5 + i, 1, 0x6fa35a);
  }),
  store('shelf-hex', 'Honeycomb Shelves', 'wall hexagon display modern', { wood: '#d8a15f', back: '#f7ecd2' }, (m, c) => {
    const cell = (cx: number, cy: number, fill: number) => { for (let x = -9; x <= 9; x++) for (let y = -8; y <= 8; y++) { const inside = (r: number) => Math.abs(y) <= r * 0.87 && Math.abs(x) + Math.abs(y) * 0.577 <= r; if (!inside(9)) continue; m.set(cx + x, cy + y, 0, c.back); if (!inside(7.4)) m.box(cx + x, cy + y, 1, 1, 1, 7, c.wood); } if (fill === 0) m.tube(cx, cy - 6, 4, 2, 3, 0xe58a78).ball(cx, cy - 1, 4, 3, 3, 3, 0x6fa35a); if (fill === 1) m.box(cx - 3, cy - 6, 2, 2, 7, 5, 0x3f6f96).box(cx - 1, cy - 6, 2, 2, 6, 5, 0xd9a441).box(cx + 1, cy - 6, 2, 2, 8, 5, 0x9a3d34); if (fill === 2) m.ball(cx, cy - 4, 4, 2.4, 2.4, 2.4, glow(0xffdf9a)); };
    cell(0, 9, 0); cell(14, 17, 1); cell(28, 9, 2); cell(0, 25, 1); cell(28, 25, 0);
  }, { mount: 'wall' }),
  store('shelf-house', 'Little House Shelf', 'wall dollhouse display kids cute', { frame: '#8fb0c4', back: '#f6efe0' }, (m, c) => {
    m.box(0, 0, 0, 24, 22, 1, c.back); for (let i = 0; i < 13; i++) m.box(i, 22 + i, 0, 24 - i * 2, 1, 1, c.back).box(i - 1, 21 + i, 0, 2, 2, 7, c.frame).box(23 - i, 21 + i, 0, 2, 2, 7, c.frame); m.box(0, 0, 0, 2, 22, 7, c.frame).box(22, 0, 0, 2, 22, 7, c.frame).box(0, 0, 0, 24, 2, 7, c.frame).box(2, 11, 0, 20, 1, 7, c.frame).box(12, 2, 0, 1, 9, 7, c.frame).box(17, 32, 1, 3, 6, 4, c.frame);
    m.tube(6, 2, 4, 2, 3, 0xe58a78).ball(6, 7, 4, 2, 2, 2, 0x6fa35a).box(15, 2, 2, 2, 6, 4, 0xd9a441).box(17, 2, 2, 2, 7, 4, 0x9a3d34).soft(5, 12, 2, 5, 4, 4, 0xf0c9a8).box(5, 16, 3, 1, 1, 1, 0xf0c9a8).box(9, 16, 3, 1, 1, 1, 0xf0c9a8).box(15, 12, 3, 3, 4, 3, 0x5f8f8b).box(16, 16, 4, 1, 1, 1, glow(0xffc766));
  }, { mount: 'wall' }),
  store('dresser-tall', 'Tall Dresser', 'chest of drawers bedroom clothes', { body: '#7f9f8c', top: '#e3c090' }, (m, c) => {
    feet(m, 1, 1, 26, 15, 4, wood(shade(c.top, 0.8), 'y')); m.box(0, 4, 0, 28, 38, 17, c.body).box(-1, 42, -1, 30, 2, 19, wood(c.top)); for (let i = 0; i < 5; i++) { if (i === 4) { front(m, 2, 35, 17, 11, 5, shade(c.body, 1.12), BRASS, 'knob'); front(m, 15, 35, 17, 11, 5, shade(c.body, 1.12), BRASS, 'knob'); } else front(m, 2, 6 + i * 7, 17, 24, 6, shade(c.body, 1.12), BRASS); }
    m.box(4, 44, 5, 8, 10, 2, 0xd9a441).box(5, 45, 7, 6, 8, 1, 0xbfd8e0).tube(20, 44, 8, 3, 5, 0xf4eee0, 2).ball(20, 51, 8, 3, 3, 3, speckle([0xf2a7b5, 0xf6d1d8]));
  }),
  store('dresser-wide', 'Six-Drawer Dresser', 'bedroom low chest clothes modern', { wood: '#b67d4b', front: '#f5efe3' }, (m, c) => {
    feet(m, 2, 2, 44, 14, 5, wood(c.wood, 'y')); m.box(0, 5, 0, 48, 22, 18, wood(c.wood)); for (const x of [2, 25]) for (const y of [7, 14, 21]) front(m, x, y, 18, 21, 5, c.front, 0x3a3038); m.box(6, 27, 5, 7, 2, 6, 0x9a3d34).box(7, 29, 5, 6, 2, 6, 0xe2b65b).tube(38, 27, 8, 3, 6, 0x3f7f86, 2); for (let i = 0; i < 5; i++) m.line([38, 33, 8], [34 + i * 2, 42 - Math.abs(i - 2), 7 + (i % 2) * 3], 0xd8b57c);
  }),
  store('sideboard', 'Midcentury Sideboard', 'cabinet living room credenza buffet', { wood: '#a5653a', doors: '#e9dcc2' }, (m, c) => {
    for (const x of [3, 45]) m.line([x, 0, 3], [x + (x < 9 ? 2 : -2), 8, 4], 0x3a2a22).line([x, 0, 14], [x + (x < 9 ? 2 : -2), 8, 13], 0x3a2a22).line([x + 1, 0, 3], [x + (x < 9 ? 3 : -1), 8, 4], 0x3a2a22).line([x + 1, 0, 14], [x + (x < 9 ? 3 : -1), 8, 13], 0x3a2a22); m.box(0, 8, 0, 50, 16, 17, wood(c.wood)).remove(2, 10, 15, 46, 12, 2); for (const x of [2, 33]) m.box(x, 10, 15, 15, 12, 1, (i) => (i % 2 ? c.doors : shade(c.doors, 0.86))).box(x + 7, 15, 16, 1, 3, 1, BRASS); for (const y of [10, 14, 18]) front(m, 18, y, 15, 14, 4, wood(shade(c.wood, 1.18)), BRASS, 'knob');
    m.tube(9, 24, 8, 3, 1, BRASS).tube(9, 25, 8, 1, 6, BRASS).tube(9, 31, 8, 5, 7, 0xf6ecd4, 3).box(28, 24, 6, 14, 3, 9, 0x6b4231).tube(33, 27, 10, 3, 1, 0x1c1a20);
  }),
  store('cabinet-china', 'China Cabinet', 'hutch dishes plates glass dining', { wood: '#e9e2d0', plates: '#6f94b8' }, (m, c) => {
    m.box(0, 0, 0, 38, 20, 16, c.wood).box(-1, 20, -1, 40, 2, 18, wood(0xb98050)).box(0, 22, 0, 38, 32, 10, c.wood).remove(2, 24, 2, 34, 28, 8).box(-1, 54, -1, 40, 2, 13, shade(c.wood, 0.92)); for (const y of [33, 42]) m.box(2, y, 2, 34, 1, 7, shade(c.wood, 0.9)); for (const x of [2, 20]) front(m, x, 2, 16, 16, 16, shade(c.wood, 0.94), BRASS, x < 9 ? 'right' : 'left');
    for (const y of [24, 34, 43]) for (const x of [6, 14, 24, 32]) { if ((x + y) % 3) for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) { const d = Math.hypot(i, k); if (d < 3.6) m.set(x + i, y + 3 + k, 3, d > 2.4 ? c.plates : 0xffffff); } else m.tube(x, y, 5, 2, 4, c.plates, 2.6); } m.box(2, 24, 9, 34, 28, 1, glass(0xdcecee)).box(18, 24, 9, 2, 28, 1, c.wood);
  }),
  store('cabinet-apothecary', 'Apothecary Cabinet', 'drawers small potions herbs many', { wood: '#5f4a38', labels: '#f2e6c8' }, (m, c) => {
    m.box(0, 0, 0, 42, 3, 15, shade(c.wood, 0.7)).box(0, 3, 0, 42, 32, 15, wood(c.wood)).box(-1, 35, -1, 44, 2, 17, shade(c.wood, 1.3)); for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) m.box(2 + i * 8, 5 + k * 7 + (k > 3 ? 1 : 0), 15, 6, 6, 1, shade(c.wood, hash(i, k) > 0.5 ? 1.35 : 1.22)).box(3 + i * 8, 8 + k * 7, 16, 4, 2, 1, c.labels).box(4 + i * 8, 6 + k * 7, 16, 2, 1, 1, BRASS);
    for (const [x, col, h] of [[5, 0x7fc4a0, 6], [11, 0xc77fd0, 4], [17, 0xe9a23b, 7], [31, 0x6fb0d8, 5]]) m.tube(x, 37, 7, 2, h, glass(col)).tube(x, 37, 7, 1, h - 2, col).box(x, 37 + h, 7, 1, 2, 1, 0xa87d4a); m.box(22, 37, 5, 6, 2, 6, 0xe8e0cc).line([26, 39, 8], [29, 44, 6], 0xe8e0cc);
  }),
  store('locker', 'School Lockers', 'metal gym storage hallway', { metal: '#5f8fae' }, (m, c) => {
    m.box(0, 0, 0, 36, 50, 13, shade(c.metal, 0.82)); for (let i = 0; i < 3; i++) { const x = 1 + i * 12; m.box(x, 2, 13, 10, 46, 1, i === 1 ? shade(c.metal, 1.12) : c.metal).box(x + 8, 22, 14, 1, 5, 1, 0xd3d7de); for (const y of [5, 7, 9, 39, 41, 43]) m.box(x + 2, y, 14, 6, 1, 1, shade(c.metal, 0.6)); } m.box(15, 30, 14, 5, 5, 1, 0xf2c14e).box(16, 32, 15, 3, 1, 1, 0xd8434a).box(26, 28, 14, 4, 4, 1, 0xe58a9a);
  }),
  store('filing-cabinet', 'Filing Cabinet', 'office drawers paper metal', { metal: '#8a9a7a' }, (m, c) => {
    m.box(0, 0, 0, 18, 36, 18, c.metal); for (let i = 0; i < 3; i++) m.box(1, 2 + i * 11, 18, 16, 10, 1, shade(c.metal, 1.12)).box(6, 7 + i * 11, 19, 6, 1, 1, 0xd3d7de).box(6, 9 + i * 11, 19, 6, 2, 1, 0xf6f1e4); m.tube(9, 36, 8, 3, 5, 0xc9724a).box(8, 41, 7, 3, 8, 3, 0x5f9b57).box(5, 44, 8, 3, 2, 1, 0x5f9b57).box(5, 45, 8, 1, 3, 1, 0x5f9b57);
  }),
  store('wardrobe-rail', 'Clothes Rail', 'closet open hanger fashion dressing', { frame: '#33343c', shoes: '#d8434a' }, (m, c) => {
    for (const x of [0, 38]) m.box(x, 2, 7, 2, 46, 2, c.frame).box(x, 1, 0, 2, 2, 16, c.frame).box(x, 0, 0, 2, 1, 2, 0x15161c).box(x, 0, 14, 2, 1, 2, 0x15161c); m.box(0, 47, 7, 40, 2, 2, c.frame).box(2, 4, 1, 36, 1, 14, wood(0xc98f57));
    const clothes = [0xe5784d, 0xf4ead2, 0x3f5a78, 0x5f8f6b, 0xe8b23f, 0xa78bc8, 0x8c2f4f, 0x7fb2d8]; clothes.forEach((col, i) => { const x = 4 + i * 4, h = [18, 26, 16, 28, 18, 22, 30, 17][i]; m.box(x, 45, 7, 1, 3, 1, 0xc4c8d0).box(x, 43 - h, 3, 3, h, 10, (_, y) => (i % 3 === 1 && y % 4 === 0 ? shade(col, 0.8) : col)).box(x, 42, 2, 3, 2, 12, col); }); for (const x of [6, 11]) m.box(x, 5, 4, 3, 3, 8, c.shoes).box(x, 8, 4, 3, 2, 3, c.shoes); m.box(22, 5, 3, 12, 6, 9, 0xe9dcc0).box(21, 10, 2, 14, 2, 11, 0xd8c39a);
  }),
  store('coat-stand', 'Coat Stand', 'hall hat hooks umbrella entry', { wood: '#6b4231', coat: '#d9a441' }, (m, c) => {
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78; m.line([0, 5, 0], [Math.cos(a) * 9, 0, Math.sin(a) * 9], c.wood).line([0, 6, 0], [Math.cos(a) * 9, 1, Math.sin(a) * 9], c.wood).line([0, 44, 0], [Math.cos(a) * 7, 48, Math.sin(a) * 7], c.wood); } m.tube(0, 3, 0, 1, 48, wood(c.wood, 'y')).ball(0, 52, 0, 2, 2, 2, shade(c.wood, 1.3)); m.soft(-10, 18, 2, 11, 27, 5, c.coat).box(-5, 20, 7, 1, 24, 1, shade(c.coat, 0.75)).box(-9, 24, 7, 3, 1, 1, shade(c.coat, 0.75)).soft(-3, 42, 2, 5, 3, 4, shade(c.coat, 0.85)).tube(6, 47, -4, 6, 1, 0x7d5a44).tube(6, 48, -4, 3.5, 3, 0x7d5a44).box(4, 24, 3, 3, 20, 2, (_, y) => (y % 6 < 3 ? 0xc9503f : 0xf6efe0));
  }),
  store('shoe-rack', 'Shoe Rack', 'hall entry sneakers boots', { wood: '#d0a06a' }, (m, c) => {
    for (const x of [0, 32]) m.box(x, 0, 0, 2, 20, 13, wood(c.wood, 'y')); for (const y of [3, 11]) for (const z of [1, 5, 9]) m.box(2, y, z, 30, 1, 3, wood(shade(c.wood, 1.1))); m.box(-1, 20, -1, 36, 2, 15, wood(c.wood)).box(3, 22, 1, 28, 2, 11, 0x7f9fb8); const tones = [0xd8434a, 0xf4eee0, 0x3f5a78, 0xe8b23f, 0x5f8f6b, 0x33303c]; for (let i = 0; i < 6; i++) for (const o of [0, 3]) m.box(4 + (i % 3) * 10 + o, i < 3 ? 4 : 12, 2, 2, 2, 9, tones[i]).box(4 + (i % 3) * 10 + o, i < 3 ? 6 : 14, 2, 2, 2, 3, tones[i]);
  }),
  store('toy-box', 'Toy Box', 'kids chest toys playroom', { box: '#7fb8c9', trim: '#f2c14e' }, (m, c) => {
    m.box(0, 0, 0, 32, 16, 18, c.box).remove(2, 3, 2, 28, 13, 14).box(0, 14, 0, 32, 2, 1, c.trim).box(0, 14, 17, 32, 2, 1, c.trim).box(0, 0, 18, 32, 2, 1, c.trim).box(-1, 16, -3, 34, 20, 2, c.box).box(1, 18, -1, 30, 16, 1, shade(c.box, 1.15)); m.sprite(5, 4, 18, ['   #   ', '   #   ', '#######', ' ##### ', ' ##### ', ' ## ## '], { '#': c.trim }).box(18, 5, 18, 7, 7, 1, 0xe5784d); m.soft(4, 11, 4, 8, 9, 8, 0xc99566).soft(4, 19, 4, 8, 7, 7, 0xc99566).box(4, 25, 6, 2, 2, 2, 0xc99566).box(10, 25, 6, 2, 2, 2, 0xc99566).set(6, 22, 11, 0x20202a).set(9, 22, 11, 0x20202a).ball(20, 16, 8, 5, 5, 5, (x) => (x % 5 < 2 ? 0xd8434a : 0xf6efe0)).box(25, 10, 9, 3, 12, 3, 0xf2c14e).box(24, 21, 8, 5, 4, 5, 0x5f8f6b).box(3, 3, 3, 26, 9, 12, 0xe79aa6);
  }),
  store('suitcases', 'Suitcase Stack', 'travel trunks vintage luggage table', { bottom: '#7a4a34', middle: '#3f6f73', top: '#c98d4a' }, (m, c) => {
    let y = 0; for (const [x, w, h, d, col] of [[0, 34, 11, 20, c.bottom], [3, 28, 9, 17, c.middle], [7, 21, 8, 14, c.top]]) { m.soft(x, y, 1, w, h, d, col).box(x, y + Math.floor(h / 2), 1, w, 1, d, shade(col, 0.7)); for (const i of [x + 4, x + w - 6]) m.box(i, y, d + 1, 2, h, 1, shade(col, 1.45)).box(i, y + Math.floor(h / 2), d + 2, 2, 2, 1, BRASS); m.box(x + Math.floor(w / 2) - 3, y + Math.floor(h / 2) + 1, d + 1, 6, 1, 2, 0x3a2a22); y += h; } m.box(10, 23, 15, 4, 3, 1, 0xf6f1e4).box(4, 13, 18, 1, 1, 1, 0xf6f1e4);
  }),
  store('wine-rack', 'Wine Rack', 'bottles cellar kitchen grid', { wood: '#7d5136' }, (m, c) => {
    m.box(0, 0, 0, 30, 34, 14, wood(c.wood)).box(-1, 34, -1, 32, 2, 16, shade(c.wood, 1.25)); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const x = 2 + i * 7, y = 2 + k * 8; m.remove(x, y, 3, 5, 6, 11).box(x, y, 3, 5, 6, 1, shade(c.wood, 0.55)); if (hash(i, k, 5) > 0.22) { const col = hash(i, k) > 0.5 ? 0x2f5d3f : 0x5a2030; m.box(x + 1, y, 4, 3, 3, 8, col).box(x + 2, y + 1, 12, 1, 1, 4, col).box(x + 2, y + 1, 15, 1, 1, 1, hash(k, i) > 0.5 ? BRASS : 0xc23b3b); } } m.tube(8, 36, 6, 2, 1, glass(0xdff0f2)).tube(8, 37, 6, 0, 3, glass(0xdff0f2)).tube(8, 40, 6, 2, 4, glass(0xc9405a)).tube(21, 36, 6, 2, 7, 0x2f5d3f).tube(21, 43, 6, 0.5, 4, 0x2f5d3f);
  }),
  store('pegboard', 'Pegboard', 'wall craft tools organizer hooks', { board: '#f0c98c', shelf: '#5f8f8b' }, (m, c) => {
    m.box(0, 0, 0, 38, 28, 1, c.board); for (let x = 2; x < 38; x += 3) for (let y = 2; y < 28; y += 3) m.set(x, y, 0, shade(c.board, 0.72)); m.box(3, 5, 1, 15, 1, 5, c.shelf).box(20, 15, 1, 15, 1, 5, c.shelf).tube(6, 6, 3, 1.5, 4, 0xd9584a).box(5, 10, 3, 1, 3, 1, 0xf2c14e).box(7, 10, 3, 1, 4, 1, 0x3f6f96).box(11, 6, 2, 5, 4, 3, 0xf6f1e4).tube(24, 16, 3, 2, 3, 0xe9e1d0).ball(24, 21, 3, 2.6, 2.6, 2, 0x5f9b57).box(29, 16, 2, 2, 6, 3, 0x9a3d34).box(31, 16, 2, 2, 5, 3, 0xe2b65b);
    m.box(6, 15, 1, 1, 9, 1, 0xa8683f).box(5, 22, 1, 3, 3, 1, 0x8b8d95).box(11, 15, 1, 1, 8, 1, 0xc4c8d0).box(14, 15, 1, 1, 8, 1, 0xc4c8d0).box(10, 23, 1, 3, 2, 1, 0xd8434a).box(13, 23, 1, 3, 2, 1, 0xd8434a); for (let a = 0; a < 20; a++) m.set(28 + Math.cos(a * 0.314) * 4, 7 + Math.sin(a * 0.314) * 4, 1, 0xa78bc8);
  }, { mount: 'wall' }),
  store('basket-blankets', 'Blanket Basket', 'wicker laundry cozy throw', { wicker: '#c09459', blanket: '#e58a78' }, (m, c) => {
    m.tube(0, 0, 0, 9, 13, (x, y, z) => ((Math.floor(Math.atan2(z, x) * 6) + y) % 2 ? c.wicker : shade(c.wicker, 0.82)), 11).tube(0, 12, 0, 11.4, 2, shade(c.wicker, 1.12)).ball(-3, 14, -1, 7, 5, 7, (x) => (x % 3 === 0 ? shade(c.blanket, 0.86) : c.blanket)).ball(5, 14, 2, 5, 4, 6, 0xf4ead2).box(4, 6, 10, 5, 9, 2, 0xf4ead2); for (let x = 4; x < 9; x += 2) m.box(x, 4, 11, 1, 2, 1, 0xf4ead2);
  }),
  store('display-case', 'Glass Display Case', 'museum shop collection cabinet', { frame: '#2f2a33', light: '#ffe2a6' }, (m, c) => {
    m.box(0, 0, 0, 24, 10, 16, c.frame).box(0, 48, 0, 24, 4, 16, c.frame).box(1, 47, 1, 22, 1, 14, glow(c.light)); for (const x of [0, 23]) for (const z of [0, 15]) m.box(x, 10, z, 1, 38, 1, c.frame); m.box(1, 10, 0, 22, 37, 1, glass(0xdcecee)).box(1, 10, 15, 22, 37, 1, glass(0xdcecee)).box(0, 10, 1, 1, 37, 14, glass(0xdcecee)).box(23, 10, 1, 1, 37, 14, glass(0xdcecee)); for (const y of [22, 34]) m.box(1, y, 1, 22, 1, 14, glass(0xb9d6dc));
    m.tube(7, 10, 8, 3, 2, 0x4a4450).ball(7, 15, 8, 3, 3, 3, 0x7fd0b8).box(14, 10, 6, 6, 5, 5, BRASS).tube(8, 23, 8, 2, 3, BRASS, 4).tube(17, 23, 8, 1, 6, 0xd8657a, 3).box(5, 35, 6, 6, 4, 4, 0xe9e1d0).box(9, 37, 7, 5, 3, 2, 0xe9e1d0).ball(18, 37, 8, 2, 2, 2, 0xa78bc8);
  }, { light: { color: '#ffe2a6', intensity: 260, at: [0, 44, 10] } }),
];
