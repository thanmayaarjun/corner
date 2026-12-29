/** The visitor's own walking character. Kept with their settings, never inside a world. */
export const HAIR_STYLES = ['short', 'cropped', 'bob', 'long', 'ponytail', 'pigtails', 'bun', 'curly', 'spiky', 'mohawk', 'bald'] as const;
export const TOPS = ['plain', 'striped', 'heart', 'hoodie', 'jacket', 'overalls', 'dress'] as const;
export const BOTTOMS = ['trousers', 'shorts', 'skirt'] as const;
export const HATS = ['none', 'cap', 'beanie', 'sunhat', 'tophat', 'wizard', 'crown', 'flowers', 'cat', 'frog', 'headphones', 'halo'] as const;
export const FACES = ['none', 'glasses', 'sunglasses', 'freckles', 'blush', 'moustache', 'beard'] as const;
export const BACKS = ['none', 'backpack', 'cape', 'wings', 'tail'] as const;

export interface CharacterStyle {
  hairStyle: (typeof HAIR_STYLES)[number];
  top: (typeof TOPS)[number];
  bottom: (typeof BOTTOMS)[number];
  hat: (typeof HATS)[number];
  face: (typeof FACES)[number];
  back: (typeof BACKS)[number];
}
export interface CharacterColors { skin: string; hair: string; shirt: string; trousers: string; shoes: string; hatColor: string; backColor: string }
export type Character = CharacterStyle & CharacterColors;

export const DEFAULT_CHARACTER: Character = {
  skin: '#e8b48e', hair: '#5a3a2e', shirt: '#e5784d', trousers: '#3f5a78', shoes: '#33303c', hatColor: '#8c2f4f', backColor: '#5f8f6b',
  hairStyle: 'short', top: 'plain', bottom: 'trousers', hat: 'none', face: 'none', back: 'none',
};

const STYLES = { hairStyle: HAIR_STYLES, top: TOPS, bottom: BOTTOMS, hat: HATS, face: FACES, back: BACKS } as const;
const COLOR_KEYS = ['skin', 'hair', 'shirt', 'trousers', 'shoes', 'hatColor', 'backColor'] as const;

/** Browser storage can be edited or damaged, so nothing is trusted: bad values fall back to the default. */
export function readCharacter(raw: unknown): Character | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const from = raw as Record<string, unknown>, out: Record<string, string> = { ...DEFAULT_CHARACTER };
  for (const [key, allowed] of Object.entries(STYLES)) if ((allowed as readonly unknown[]).includes(from[key])) out[key] = from[key] as string;
  for (const key of COLOR_KEYS) { const v = from[key]; if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) out[key] = v; }
  return out as unknown as Character;
}

export interface Swatch { name: string; color: string }
const swatches = (list: string) => list.split(', ').map((s): Swatch => { const at = s.lastIndexOf(' '); return { name: s.slice(0, at), color: s.slice(at + 1) }; });
export const SKINS = swatches('Porcelain #f8d9c4, Peach #e8b48e, Honey #d39a6a, Amber #b57a4c, Chestnut #8e5a38, Cocoa #67402b, Espresso #48291d, Moss #8fb573, Moonlight #a9b8e0');
export const HAIRS = swatches('Black #26202a, Brown #5a3a2e, Chestnut #8b4a2f, Ginger #c8632f, Blond #e3b860, Silver #cfd0d8, Pink #e58aa6, Blue #4f7fc4, Green #5f9b6a');
export const CLOTHES = swatches('Coral #e5784d, Rose #8c2f4f, Marigold #e8b23f, Leaf #5f8f6b, Sky #7fb2d8, Denim #3f5a78, Lilac #a78bc8, Cream #f4ead2, Charcoal #33303c');

const any = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
/** Something plain comes up often enough that a hat or a pair of wings stays special. */
const maybe = <T,>(list: readonly T[], odds: number) => (Math.random() < odds ? any(list) : list[0]);
export const randomCharacter = (): Character => ({
  skin: any(SKINS.slice(0, 7)).color, hair: any(HAIRS).color, shirt: any(CLOTHES).color, trousers: any(CLOTHES).color, shoes: any(CLOTHES).color, hatColor: any(CLOTHES).color, backColor: any(CLOTHES).color,
  hairStyle: any(HAIR_STYLES), top: any(TOPS), bottom: any(BOTTOMS), hat: maybe(HATS, 0.6), face: maybe(FACES, 0.5), back: maybe(BACKS, 0.4),
});
