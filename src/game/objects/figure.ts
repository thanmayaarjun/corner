import { DEFAULT_CHARACTER, type Character, type CharacterStyle } from '@/shared/data/character';
import { glow, hash, hex, mix, shade, VoxelModel } from './voxel';

/** The walking character. Drawn in pieces so Play can swing the limbs; the Start Point draws it whole. */
const { hair, skin, shirt, trousers } = DEFAULT_CHARACTER;
/** The colors a Start Point can set. */
export const FIGURE_COLORS = { hair, skin, shirt, trousers };
export type FigurePart = 'body' | 'head' | 'armLeft' | 'armRight' | 'legLeft' | 'legRight';
export const FIGURE_PARTS: { part: FigurePart; pivot: [number, number, number] }[] = [
  { part: 'body', pivot: [0, 9, 0] }, { part: 'head', pivot: [0, 18, 0] },
  { part: 'armLeft', pivot: [4, 17, 0] }, { part: 'armRight', pivot: [-4, 17, 0] },
  { part: 'legLeft', pivot: [2, 9, 0] }, { part: 'legRight', pivot: [-2, 9, 0] },
];

type Colors = Record<string, number>;
const COLOR_KEYS = ['skin', 'hair', 'shirt', 'trousers', 'shoes', 'hatColor', 'backColor'] as const;
const DARK = 0x2a2430, GOLD = 0xe9b949;
export const paintsOf = (who: Character): Colors => Object.fromEntries(COLOR_KEYS.map((k) => [k, hex(who[k])]));

/** Faces +Z, feet at Y=0. */
export function drawFigure(m: VoxelModel, part: FigurePart, colors: Colors, style: CharacterStyle = DEFAULT_CHARACTER) {
  const c = { shoes: hex(DEFAULT_CHARACTER.shoes), hatColor: 0, backColor: 0, ...colors } as Colors;
  switch (part) {
    case 'legLeft': leg(m, 1, c, style); break;
    case 'legRight': leg(m, -4, c, style); break;
    case 'armLeft': arm(m, 4, c, style); break;
    case 'armRight': arm(m, -6, c, style); break;
    case 'body': drawBody(m, c, style); drawBack(m, c, style); break;
    case 'head': drawHead(m, c, style);
  }
}

function leg(m: VoxelModel, x: number, c: Colors, { bottom }: CharacterStyle) {
  m.box(x, 2, -2, 3, 7, 4, bottom === 'skirt' ? c.skin : c.trousers).box(x, 0, -2, 3, 2, 5, c.shoes);
  if (bottom === 'shorts') m.box(x, 2, -2, 3, 4, 4, c.skin);
  if (bottom !== 'trousers') m.box(x, 2, -2, 3, 1, 4, 0xf4eee0);
}

function arm(m: VoxelModel, x: number, c: Colors, { top }: CharacterStyle) {
  const sleeve = top === 'overalls' ? 3 : 6, cloth = shade(c.shirt, 0.92);
  m.box(x, 9, -1, 2, 8, 3, c.skin).box(x, 17 - sleeve, -1, 2, sleeve, 3, top === 'striped' ? (_, y) => (y % 3 === 0 ? 0xf6efe0 : cloth) : cloth);
}

function drawBody(m: VoxelModel, c: Colors, { top, bottom }: CharacterStyle) {
  m.box(-4, 9, -2, 8, 9, 4, top === 'striped' ? (_, y) => (y % 3 === 0 ? 0xf6efe0 : c.shirt) : c.shirt).box(-4, 9, -2, 8, 1, 4, shade(c.trousers, 0.8)).box(-1, 17, 1, 2, 1, 1, c.skin);
  switch (top) {
    case 'heart': m.sprite(-3, 11, 1, ['.## ##', '######', ' #### ', '  ##  '].map((r) => r.replace('.', ' ')), { '#': mix(c.shirt, 0xffffff, 0.72) }); break;
    case 'hoodie': m.soft(-5, 15, -5, 10, 4, 4, shade(c.shirt, 0.9)).box(-3, 10, 2, 6, 3, 1, shade(c.shirt, 0.86)).box(-2, 14, 2, 1, 3, 1, 0xf6efe0).box(1, 14, 2, 1, 3, 1, 0xf6efe0); break;
    case 'jacket': m.box(-1, 10, 1, 2, 7, 1, 0xf6efe0).box(-4, 9, 2, 3, 9, 1, shade(c.shirt, 0.94)).box(1, 9, 2, 3, 9, 1, shade(c.shirt, 0.94)).box(-2, 14, 2, 1, 4, 1, shade(c.shirt, 0.78)).box(1, 14, 2, 1, 4, 1, shade(c.shirt, 0.78)); break;
    case 'overalls': m.box(-4, 9, -2, 8, 3, 4, c.trousers).box(-3, 11, 2, 6, 5, 1, c.trousers).box(-3, 16, 2, 1, 2, 1, c.trousers).box(2, 16, 2, 1, 2, 1, c.trousers).box(-3, 11, -3, 6, 7, 1, c.trousers).box(-1, 12, 3, 2, 2, 1, shade(c.trousers, 0.8)).set(-3, 15, 3, GOLD).set(2, 15, 3, GOLD); break;
    case 'dress': m.box(-4, 9, -2, 8, 1, 4, shade(c.shirt, 0.84)).box(-5, 6, -3, 10, 3, 6, c.shirt).box(-6, 4, -4, 12, 2, 8, (x, y, z) => (y === 4 && (x + z) % 2 === 0 ? shade(c.shirt, 1.25) : c.shirt)); break;
  }
  if (bottom === 'skirt' && top !== 'dress') m.box(-5, 5, -3, 10, 4, 6, (x, y) => (y === 5 ? shade(c.trousers, 1.2) : x % 3 === 0 ? shade(c.trousers, 0.86) : c.trousers));
}

function drawBack(m: VoxelModel, c: Colors, { back }: CharacterStyle) {
  const b = c.backColor;
  switch (back) {
    case 'backpack':
      m.soft(-4, 9, -7, 8, 9, 5, b).box(-3, 10, -8, 6, 4, 1, shade(b, 0.82)).box(-1, 13, -9, 2, 1, 1, GOLD).box(-4, 15, -7, 8, 1, 5, shade(b, 0.88));
      for (const x of [-4, 3]) m.box(x, 11, 2, 1, 7, 1, shade(b, 0.78));
      break;
    case 'cape': {
      for (let y = 2; y < 18; y++) { const w = 4 + Math.round((18 - y) / 5); for (let x = -w; x < w; x++) m.set(x, y, -4 - Math.round((18 - y) / 7), Math.abs(x) % 3 === 2 ? shade(b, 0.84) : b); }
      m.box(-5, 16, -3, 10, 2, 1, b).box(-4, 17, 1, 8, 1, 1, shade(b, 1.2)).box(-1, 16, 2, 2, 2, 1, GOLD);
      break;
    }
    case 'wings': {
      const rows = ['  ####   ', ' ######  ', '########.', '#######..', ' ######..', '   ###.. ', '  ####.  ', ' ####    ', '  ##     '];
      const paint = { '#': mix(b, 0xffffff, 0.55), '.': b };
      m.sprite(-11, 8, -4, rows, paint).sprite(2, 8, -4, rows.map((r) => [...r].reverse().join('')), paint).box(-1, 12, -3, 2, 3, 1, b);
      break;
    }
    case 'tail': m.line([0, 10, -3], [0, 8, -7], b).line([1, 10, -3], [1, 8, -7], b).line([0, 8, -7], [0, 14, -10], b).line([1, 8, -7], [1, 14, -10], b).box(0, 14, -11, 2, 3, 2, shade(b, 1.3));
  }
}

function drawHead(m: VoxelModel, c: Colors, style: CharacterStyle) {
  m.soft(-5, 18, -5, 10, 10, 10, c.skin);
  for (const x of [-3, 2]) m.box(x, 21, 4, 1, 2, 1, DARK);
  const cheek = style.face === 'blush' ? mix(c.skin, 0xe0566a, 0.5) : shade(c.skin, 0.88), wide = style.face === 'blush' ? 2 : 1;
  m.box(-4, 20, 4, wide, 1, 1, cheek).box(5 - wide - 1, 20, 4, wide, 1, 1, cheek);
  drawHair(m, c, style.hairStyle);
  drawFace(m, c, style.face);
  drawHat(m, c, style.hat);
}

function drawHair(m: VoxelModel, c: Colors, style: CharacterStyle['hairStyle']) {
  if (style === 'bald') return;
  const hair = (x: number, y: number, z: number) => shade(c.hair, 0.92 + hash(x, y >> 1, z) * 0.16);
  if (style === 'cropped') { m.soft(-6, 26, -6, 12, 3, 11, hair).box(-5, 22, -6, 10, 4, 1, hair); return; }
  if (style === 'mohawk') { m.box(-1, 26, -6, 2, 7, 11, (x, y, z) => ((z + 32) % 3 === 0 && y > 31 ? shade(c.hair, 1.2) : hair(x, y, z))).box(-1, 21, -6, 2, 6, 2, hair); return; }
  if (style === 'curly') {
    // Kept clear of the face.
    new VoxelModel().ball(-0.5, 26, -1, 8.5, 7, 8, 1).each((x, y, z) => { if (z < 3 || y > 24) if (hash(x, y, z) > 0.1 || Math.abs(x) < 7) m.set(x, y, z, shade(c.hair, hash(x >> 1, y >> 1, z >> 1) > 0.5 ? 1.12 : 0.9)); });
    return;
  }
  m.soft(-6, 25, -6, 12, 5, 12, hair).box(-5, 20, -6, 10, 6, 3, hair).box(-6, 21, -5, 1, 5, 7, hair).box(5, 21, -5, 1, 5, 7, hair).box(-5, 24, 5, 6, 2, 1, hair);
  switch (style) {
    case 'bob': m.box(-6, 18, -6, 1, 8, 10, hair).box(5, 18, -6, 1, 8, 10, hair).box(-5, 18, -7, 10, 9, 2, hair).box(1, 24, 5, 4, 2, 1, hair); break;
    case 'long': m.box(-6, 18, -6, 1, 8, 9, hair).box(5, 18, -6, 1, 8, 9, hair).box(-6, 10, -7, 12, 17, 2, hair).box(-5, 8, -7, 10, 2, 2, hair); break;
    case 'ponytail': m.box(-2, 24, -8, 4, 3, 3, shade(c.hair, 1.5)).box(-2, 22, -10, 4, 5, 3, hair).box(-2, 13, -10, 3, 9, 2, hair); break;
    case 'pigtails': for (const x of [-9, 6]) m.box(x < 0 ? -7 : 6, 22, -3, 1, 2, 2, 0xf0b0bc).box(x, 20, -4, 3, 5, 4, hair).box(x + (x < 0 ? 0 : 1), 14, -3, 2, 6, 3, hair); break;
    case 'bun': m.ball(-0.5, 32, -3, 3.4, 3, 3.4, hair).box(-3, 29, -5, 5, 1, 5, shade(c.hair, 0.7)); break;
    case 'spiky': for (const [x, z, h] of [[-5, 2, 3], [-2, 4, 4], [2, 3, 5], [4, 0, 3], [-4, -2, 5], [0, -1, 6], [3, -4, 4], [-3, -5, 3]]) m.box(x, 29, z, 2, h, 2, hair).set(x, 29 + h, z, hair); break;
  }
}

function drawFace(m: VoxelModel, c: Colors, face: CharacterStyle['face']) {
  switch (face) {
    case 'glasses': for (const x of [-5, 1]) m.box(x, 20, 5, 4, 1, 1, DARK).box(x, 23, 5, 4, 1, 1, DARK).box(x, 21, 5, 1, 2, 1, DARK).box(x + 3, 21, 5, 1, 2, 1, DARK); m.box(-1, 22, 5, 2, 1, 1, DARK).box(-6, 22, 0, 1, 1, 6, DARK).box(5, 22, 0, 1, 1, 6, DARK); break;
    case 'sunglasses': m.box(-5, 23, 5, 10, 1, 1, 0x1a1820).box(-5, 21, 5, 4, 2, 1, 0x1a1820).box(1, 21, 5, 4, 2, 1, 0x1a1820).set(-4, 22, 5, 0x6b7fa6).set(2, 22, 5, 0x6b7fa6).box(-6, 23, 0, 1, 1, 6, 0x1a1820).box(5, 23, 0, 1, 1, 6, 0x1a1820); break;
    case 'freckles': for (const [x, y] of [[-4, 20], [-2, 20], [-3, 19], [1, 20], [3, 20], [2, 19]]) m.set(x, y, 4, shade(c.skin, 0.74)); break;
    case 'moustache': m.box(-3, 19, 5, 6, 1, 1, c.hair).set(-4, 20, 5, c.hair).set(3, 20, 5, c.hair).box(-1, 20, 5, 2, 1, 1, c.hair); break;
    case 'beard': m.box(-5, 18, 5, 10, 2, 1, c.hair).box(-3, 20, 5, 6, 1, 1, c.hair).box(-1, 19, 5, 2, 1, 1, shade(c.skin, 0.8)).box(-4, 16, 2, 8, 2, 4, shade(c.hair, 0.92)).box(-6, 18, 1, 1, 5, 4, c.hair).box(5, 18, 1, 1, 5, 4, c.hair); break;
  }
}

function drawHat(m: VoxelModel, c: Colors, hat: CharacterStyle['hat']) {
  const h = c.hatColor, dark = shade(h, 0.78), light = shade(h, 1.25);
  /** Flattens tall hair so it doesn't poke through. */
  const tuck = (y: number) => m.remove(-12, y, -12, 24, 16, 24);
  switch (hat) {
    case 'cap': tuck(27); m.soft(-6, 26, -6, 12, 6, 12, (x) => (x === -1 || x === 0 ? dark : h)).box(-6, 26, -6, 12, 1, 12, dark).box(-5, 26, 6, 10, 1, 4, dark).box(-1, 32, -1, 2, 1, 2, light).box(-2, 28, 6, 4, 2, 1, 0xf6efe0); break;
    case 'beanie': tuck(27); m.soft(-7, 26, -7, 14, 4, 14, (x, _, z) => ((x + z) % 2 ? dark : h)).soft(-6, 29, -6, 12, 4, 12, h).ball(-0.5, 34, -0.5, 2.6, 2.2, 2.6, 0xf6efe0); break;
    case 'sunhat': tuck(27); m.tube(-0.5, 27, -0.5, 11, 1, (x, _, z) => ((x + z) % 3 === 0 ? dark : h)).soft(-6, 27, -6, 12, 6, 12, (x, y) => ((x + y) % 3 === 0 ? shade(h, 0.9) : h)).box(-6, 28, -6, 12, 2, 12, 0xf6efe0).box(4, 28, 5, 3, 3, 2, 0xe2705a); break;
    case 'tophat': tuck(27); m.tube(-0.5, 27, -0.5, 9, 1, dark).tube(-0.5, 28, -0.5, 6, 10, h).tube(-0.5, 28, -0.5, 6.3, 2, 0xf6efe0); break;
    case 'wizard': tuck(27); m.tube(-0.5, 27, -0.5, 10.5, 1, dark).tube(-0.5, 28, -0.5, 6.4, 13, (x, y, z) => (hash(x >> 1, y >> 1, z >> 1) > 0.9 ? 0xf4d774 : h), 1.6).tube(-0.5, 28, -0.5, 6.7, 2, GOLD).box(0, 41, -2, 2, 2, 2, h).box(2, 41, -2, 2, 1, 2, h); break;
    case 'crown': for (let x = -6; x < 6; x++) for (let z = -6; z < 6; z++) if (x === -6 || x === 5 || z === -6 || z === 5) { const i = x === -6 || x === 5 ? z : x; m.box(x, 29, z, 1, (i + 6) % 4 === 1 || (i + 6) % 4 === 2 ? 5 : 3, 1, GOLD); } m.box(-1, 30, 6, 2, 2, 1, h).box(-5, 30, 6, 1, 1, 1, light).box(4, 30, 6, 1, 1, 1, light); break;
    case 'flowers': for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, x = Math.round(-0.5 + Math.cos(a) * 6.8), z = Math.round(-0.5 + Math.sin(a) * 6.8), petal = [h, 0xf6efe0, light, 0xf2c14e][i % 4]; m.box(x, 26, z, 1, 1, 1, 0x4f8a4c); if (i % 2 === 0) m.box(x, 27, z, 2, 2, 2, petal).set(x, 29, z, 0xf2c14e); } break;
    case 'cat': for (const x of [-6, 2]) m.box(x, 30, -1, 4, 3, 2, h).box(x + 1, 33, -1, 2, 2, 2, h).box(x + 1, 30, 1, 2, 3, 1, 0xf3b3bd); m.box(-6, 29, -1, 12, 1, 2, dark); break;
    case 'frog': tuck(27); m.soft(-7, 25, -7, 14, 8, 13, h).box(-7, 17, -7, 14, 9, 2, h).box(-7, 18, -6, 1, 8, 8, h).box(6, 18, -6, 1, 8, 8, h); for (const x of [-6, 2]) m.soft(x, 32, 0, 4, 4, 4, h).box(x + 1, 33, 4, 2, 2, 1, DARK).set(x + 1, 34, 4, 0xffffff); m.box(-3, 28, 6, 6, 1, 1, dark); break;
    case 'headphones': m.box(-7, 25, -1, 1, 6, 2, DARK).box(6, 25, -1, 1, 6, 2, DARK).box(-6, 31, -1, 12, 1, 2, DARK).box(-7, 30, -1, 14, 1, 2, DARK); for (const x of [-8, 6]) m.soft(x, 20, -3, 2, 6, 6, h); break;
    case 'halo': for (let x = -7; x <= 6; x++) for (let z = -7; z <= 6; z++) { const d = Math.hypot(x + 0.5, z + 0.5); if (d > 4.6 && d < 6.6) m.set(x, 36, z, glow(0xffe08a)); }
  }
}
