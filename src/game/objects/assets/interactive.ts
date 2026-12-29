import type { AssetDef } from '../types';
import { glow, shade, speckle } from '../voxel';

/** Their behaviour is in game/interactions/behavior.ts. */
export const interactive: AssetDef[] = [
  {
    id: 'button-floor', name: 'Big Button', category: 'Interactive', tags: 'press switch trigger', mount: 'floor', colors: { button: '#e5484d', base: '#4a4c5a' },
    build(m, c) { m.soft(-7, 0, -7, 15, 6, 15, c.base); },
    moving: { pivot: [0, 6, 0], shift: [0, -1.7, 0], build: (m, c) => m.tube(0, 6, 0, 5, 2, shade(c.button, 0.85)).tube(0, 8, 0, 4.4, 1, shade(c.button, 1.12)) },
  },
  {
    id: 'switch-wall', name: 'Light Switch', category: 'Interactive', tags: 'toggle wall light', mount: 'wall', colors: { plate: '#f4efe4' },
    build(m, c) { m.soft(0, 0, 0, 9, 12, 2, c.plate).box(3, 3, 2, 3, 6, 1, shade(c.plate, 0.85)); },
    moving: { pivot: [3, 6, 2], shift: [0, -3, 0], build: (m) => m.box(3, 6, 2, 3, 3, 2, 0xffffff) },
  },
  {
    id: 'lever', name: 'Brass Lever', category: 'Interactive', tags: 'pull switch mechanism', mount: 'floor', colors: { handle: '#d23f3a', base: '#6d7080' },
    build(m, c) { m.box(-6, 0, -5, 13, 5, 11, speckle([c.base, shade(c.base, 0.92)])).box(-4, 5, -1, 9, 1, 3, 0x2b2c36); },
    moving: { pivot: [0.5, 5, 0.5], turn: [0, 0, 54], build: (m, c) => m.line([0, 5, 0], [6, 18, 0], 0xd3a03a).line([1, 5, 0], [7, 18, 0], 0xd3a03a).ball(7, 20, 0, 2.6, 2.6, 2.6, c.handle) },
  },
  {
    id: 'pressure-plate', name: 'Pressure Plate', category: 'Interactive', tags: 'step trigger floor', mount: 'floor', colors: { plate: '#7fc4b8', base: '#4a4c5a' },
    build(m, c) { m.box(-10, 0, -10, 20, 1, 20, c.base); },
    moving: { pivot: [0, 1, 0], shift: [0, -0.7, 0], build: (m, c) => m.box(-8, 1, -8, 16, 1, 16, (x, _, z) => (Math.abs(x + 0.5) + Math.abs(z + 0.5) === 6 ? 0xf7f3e6 : c.plate)) },
  },
  {
    id: 'teleporter', name: 'Teleporter Ring', category: 'Interactive', tags: 'portal warp magic', mount: 'floor', colors: { portal: '#5fd8d2', stone: '#5a5768' },
    light: { color: '#5fd8d2', intensity: 700, at: [0, 20, 8] },
    build(m, c) {
      m.box(-14, 0, -6, 29, 3, 13, speckle([c.stone, shade(c.stone, 0.9), shade(c.stone, 1.1)]));
      for (let x = -15; x <= 15; x++) for (let y = -18; y <= 18; y++) {
        const d = Math.hypot(x / 15, y / 18), a = Math.atan2(y, x);
        if (d <= 1.02 && d > 0.8) m.box(x, 21 + y, -2, 1, 1, 5, shade(c.stone, 0.9 + ((x * 7 + y * 3) & 3) * 0.07));
        else if (d <= 0.8) m.set(x, 21 + y, 0, glow(shade(c.portal, 0.62 + 0.38 * Math.abs(Math.sin(d * 9 + a * 2)))));
      }
    },
  },
  {
    id: 'key', name: 'Golden Key', category: 'Interactive', tags: 'collect unlock puzzle', mount: 'floor', colors: { gold: '#f0b93a' },
    build(m, c) { m.sprite(-4, 0, 0, ['  XXXXX  ', ' XX   XX ', ' X     X ', ' XX   XX ', '  XXXXX  ', '    X    ', '    X    ', '    X    ', '    XXX  ', '    X    ', '    XXXX ', '    X    '], { X: c.gold }).sprite(-4, 0, 1, ['  XXXXX  ', ' X     X ', ' X     X ', ' X     X ', '  XXXXX  ', '    X    ', '    X    ', '    X    ', '    XXX  ', '    X    ', '    XXXX ', '    X    '], { X: shade(c.gold, 1.12) }); },
  },
];
