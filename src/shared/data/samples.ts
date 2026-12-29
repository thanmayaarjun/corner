import { SCHEMA_VERSION, type ObjectPlay, type Rule, type World, type WorldEnvironment, type WorldObject, type WorldPlay } from '../types/world';
import { environmentFromTheme, FINISHES } from './environments';

export type WorldCategory =
  | 'Cozy Rooms' | 'Fantasy Worlds' | 'Nature' | 'Architecture' | 'Interactive Games'
  | 'Art and Experiments' | 'Mystery and Adventure' | 'Miniature Worlds';

export interface SampleWorld { world: World; category: WorldCategory; blurb: string }

type Colors = Record<string, string>;
let n = 0;
const obj = (assetId: string, position: WorldObject['position'], ry: number, colors?: Colors): WorldObject => ({
  id: `s${n++}`, assetId, position, rotation: [0, ry, 0], scale: [1, 1, 1], ...(colors ? { colors } : {}),
});
/** Standing at x,z; optionally raised to y (on furniture). */
const at = (id: string, x: number, z: number, ry = 0, y = 0, c?: Colors) => obj(id, [x, y, z], ry, c);
/** Hung on the left wall at height y, z along the wall. */
const left = (id: string, z: number, y: number, c?: Colors) => obj(id, [-48, y, z], 90, c);
/** Hung on the right wall at height y, x along the wall. */
const right = (id: string, x: number, y: number, c?: Colors) => obj(id, [x, y, -48], 0, c);

/** The same object with a finish applied. */
const finish = (o: WorldObject, id: string): WorldObject => ({ ...o, material: FINISHES.find((f) => f.id === id)!.material });

const make = (id: string, name: string, category: WorldCategory, blurb: string, environment: WorldEnvironment, objects: WorldObject[], play?: WorldPlay): SampleWorld => ({
  category, blurb,
  world: { schemaVersion: SCHEMA_VERSION, id: `sample-${id}`, name, description: blurb, createdAt: 0, modifiedAt: 0, environment, objects, ...(play && { play }) },
});

/** The same object with behaviour for Play. */
const acts = (o: WorldObject, play: ObjectPlay): WorldObject => ({ ...o, play });
let r = 0;
const when = (trigger: Rule['when'], act: Rule['do'], rest: Omit<Rule, 'id' | 'when' | 'do'> = {}): Rule => ({ id: `r${r++}`, when: trigger, do: act, ...rest });

/** Each switch flips its own crystal and its neighbours. All five lit opens the way out. */
function fiveSwitches() {
  const crystals = [-36, -18, 0, 18, 36].map((z, i) => ({ ...at('glow-crystal', -38, z, 20 * i, 0, { crystal: i % 2 ? '#7fd8e6' : '#b79cf0' }), light: { on: false, color: i % 2 ? '#7fd8e6' : '#b79cf0', brightness: 1 }, play: { rules: [] } }));
  const lit = crystals.map((c) => c.id);
  const door = acts(right('door-arch', 20, 0), { rules: [when('click', 'say', { text: 'It won’t budge. Five dark crystals are watching you.' }), when('all', 'on', { needs: lit }), when('on', 'say', { text: 'All five are awake. The door swings open.' })] });
  const switches = crystals.map((_, i) => {
    const lever = i % 2 === 0, z = crystals[i].position[2], flips = [i - 1, i, i + 1].filter((k) => lit[k]);
    const model = lever ? at('lever', -14, z, 90, 0, { handle: ['#d23f3a', '', '#f0b93a', '', '#4f9d8d'][i] }) : at('button-floor', -14, z, 0, 0, { button: i === 1 ? '#e8843c' : '#5a8fd6' });
    return acts(model, { rules: [when('click', lever ? 'toggle' : 'on'), ...flips.map((k) => when('click', 'toggle', { target: lit[k] }))] });
  });
  return make('five-switches', 'Five Switches', 'Interactive Games', 'Five crystals, five switches, one door. Nothing here minds its own business.',
    environmentFromTheme('slate', { lighting: 'dusk', leftWall: { color: '#7d7a90', pattern: 'brick' }, rightWall: { color: '#8f8aa3', pattern: 'brick' }, floor: { color: '#8a8798', pattern: 'tiles' } }), [
      ...crystals, ...switches, door,
      acts({ ...at('trigger-zone', 20, -38), scale: [1, 1.5, 0.8] }, { rules: [when('enter', 'finish', { needs: [door.id], text: 'You’re out!' })] }),
      acts(at('bell', 36, 14, -60), { rules: [when('click', 'on'), when('click', 'say', { text: 'A voice in the bell: “Every switch bothers its neighbours, too.”' })] }),
      right('window-arch-night', -20, 14), at('rug-moon', 16, 12), at('column', -40, -42), at('player-start', 18, 34, -150, 0, { shirt: '#f0b93a', trousers: '#4a4c6a' }),
    ], { reach: 'near' });
}

/** A coin hunt: stairs, a bridge, a lift and a teleporter each guard one. */
function pocketChange() {
  const coins = [at('coin', 34, -34, 0, 37), at('coin', -19, 14, 0, 12), at('coin', -36, -38, 0, 37), at('coin', 35, 14, 0, 44), at('coin', -38, 38), at('coin', -8, -39)];
  const all = coins.map((c) => c.id), tower = { ...at('crate', -36, -38), scale: [2, 2, 1.1] as WorldObject['scale'] };
  return make('pocket-change', 'Pocket Change', 'Interactive Games', 'Six coins got away. The chest would like them back.',
    environmentFromTheme('meadow', { showWalls: false, lighting: 'bright', sky: 'clouds' }), [
      ...coins, tower, at('stairs', 34, -18), at('pond', -18, 14), { ...at('bridge', -19, 14, 0), scale: [0.8, 1, 1] },
      acts({ ...at('platform', 35, 14, 0, 0, { top: '#f0c65a', sides: '#c98f4a' }), scale: [0.6, 1, 0.7] }, { motion: { kind: 'rise', amount: 32, seconds: 1.8 }, rules: [when('enter', 'on', { delay: 0.4 }), when('leave', 'off', { delay: 0.8 })] }),
      acts(at('teleporter', -4, -9), { rules: [when('enter', 'teleport', { target: tower.id })] }),
      acts({ ...at('chest', 32, 38, 0), scale: [0.9, 0.9, 0.9] }, { rules: [when('click', 'on', { needs: all, otherwise: 'Locked. The lid has six coin-shaped slots.' }), when('on', 'finish', { delay: 1.3, text: 'Every coin accounted for!' })] }),
      at('tree-oak', -34, 24), { ...at('tree-blossom', 11, -34), scale: [0.8, 1, 0.8] }, at('flowers-wild', -8, 42, 20), at('flowers-wild', -30, -8, 60, 0, { petals: '#c7b4ee' }), at('grass-tuft', 16, 6), at('mushroom-cluster', -42, 4),
      at('player-start', 14, 24, 30),
    ]);
}

export const SAMPLES: SampleWorld[] = [
  make('clover-bedroom', 'Clover Bedroom', 'Cozy Rooms', 'A slow morning with the window open and the ivy getting ideas.',
    environmentFromTheme('clover'), [
      left('door-panel', 30, 0), left('painting-hills', -4, 42), left('shelf-wall', -30, 46),
      at('desk', -38, -12, 90), at('desk-monitor', -38, -14, 90, 19), at('lamp-mushroom', -40, -29, 0, 19), at('chair-office', -20, -12, -90),
      right('window-day', -14, 26), right('ivy-curtain', 24, 27), right('fairy-lights', 6, 67),
      at('nightstand', -7, -39), at('lamp-table', -7, -40, 0, 17), at('bed-single', 24, -21),
      at('rug-clover', 4, 21), at('plant-monstera', 41, 14), at('pouf', 32, 33), at('book-stack', -27, 38, 20), at('cat', 4, 24, -50, 1),
      at('plant-snake', -41, 10),
    ]),
  make('midnight-study', 'The Midnight Study', 'Mystery and Adventure', 'Every book here has been moved exactly one shelf to the left.',
    environmentFromTheme('midnight', { lighting: 'night' }), [
      left('window-night', 14, 30, { frame: '#e4dccb' }), left('portrait', -20, 34), left('poster-flower', -40, 38), left('garland-stars', 14, 34),
      at('desk-dark', -37, 12, 90), at('candles', -40, 28, 0, 20), at('book-stack', -38, 8, 30, 20), at('lamp-table', -40, -5, 0, 20, { shade: '#ffc37a' }), at('chair-wood', -17, 12, -90, 0, { wood: '#5b2f42', cushion: '#8a5a78' }),
      right('tapestry-sun', -20, 34), at('bookcase', 28, -41), right('ivy-curtain', 27, 37, { leaves: '#4c6d45' }), right('fairy-lights', 6, 66),
      at('chest', -22, -36), at('armchair', 30, -4, -90), at('rug-moon', 6, 16), at('table-round', 36, 22), at('candles', 36, 22, 0, 16), at('cat', 4, 20, 30, 1, { fur: '#3b3844', belly: '#c9c4d0' }), at('plant-snake', -40, 38),
    ]),
  make('ember-den', 'Ember Den', 'Cozy Rooms', 'Records on, lamps low, nobody checking the time.',
    environmentFromTheme('ember', { lighting: 'dusk' }), [
      left('door-arch', 26, 0), left('fairy-lights', 4, 62), left('mirror-arch', -8, 10), left('poster-flower', -32, 36),
      at('cabinet', -39, -30, 90), at('record-player', -39, -34, 90, 22), at('lamp-lava', -39, -19, 0, 22, { fluid: '#ff8a4a' }),
      right('window-night', -4, 30), at('sofa', 0, -34, 0, 0, { fabric: '#8f4a3a' }), at('shelf-open', 32, -40), at('plant-bonsai', 32, -40, 0, 42),
      at('rug-marigold', -2, 8), at('table-round', -2, 4), at('candles', -2, 4, 0, 16), at('lamp-floor', 36, -18), at('guitar', 40, 12, -70), at('pouf', 24, 24, 0, 0, { fabric: '#b8792f' }), at('book-stack', -26, 30, 12), at('plant-lily', -39, 4, 0, 0),
    ]),
  make('copper-kitchen', 'Copper Kitchen', 'Cozy Rooms', 'Something is simmering and the tea is already poured.',
    environmentFromTheme('sherbet', { lighting: 'golden', leftWall: { color: '#f4ead8', pattern: 'tiles' }, rightWall: { color: '#e3a58c', pattern: 'plain' }, floor: { color: '#d9c3a0', pattern: 'checker' }, background: '#8fb8b0' }), [
      right('window-day', -14, 30, { frame: '#f4ead8' }), right('cupboard-wall', 26, 38), left('shelf-wall', 10, 42), left('clock', 38, 46),
      at('counter-sink', -14, -38), at('counter', 16, -38), finish(at('stove', 34, -38, 0, 0, { pot: '#d98a5a' }), 'glazed'), finish(at('fridge', -37, -36, 0, 0, { body: '#d98a5a' }), 'brushed'),
      at('counter', -38, 6, 90), at('radio', -39, 6, 90, 22), at('rug-checker', 8, 14, 0, 0, { dark: '#7fa08c' }), at('table-dining', 8, 12, 0, 1), at('teapot', 2, 12, 20, 20), at('vase', 20, 12, 0, 20),
      at('chair-wood', 8, 34, 180, 1), at('chair-wood', 37, 12, -90, 0), at('plant-lily', -39, 32), at('cat', -16, 30, 60, 0),
    ]),
  make('mosswater', 'Mosswater', 'Nature', 'A pond, a few old trees, and a rock that is probably not asleep.',
    environmentFromTheme('meadow', { showWalls: false, lighting: 'golden' }), [
      at('tree-oak', -28, -26), at('tree-pine', 8, -34), at('tree-pine', 30, -28, 40, 0, { leaves: '#3c7a55' }), at('tree-blossom', -30, 14),
      at('pond', 14, 8), at('rock-mossy', 38, -4), at('rock-mossy', -8, 26, 130), at('mushroom-cluster', -12, -18), at('mushroom-cluster', 37, 30, 90, 0, { cap: '#e09a3c' }),
      at('flowers-wild', -36, 36), at('flowers-wild', 2, 36, 60), at('flowers-wild', 22, -14, 20, 0, { petals: '#c7b4ee' }), at('grass-tuft', 38, 14), at('grass-tuft', -14, 4), at('grass-tuft', 22, 36), at('bush', -10, -38), at('grass-tuft', -40, -4),
    ]),
  make('sunday-conservatory', 'Sunday Conservatory', 'Architecture', 'Four columns, one staircase and a lot of borrowed light.',
    environmentFromTheme('sherbet', { lighting: 'bright' }), [
      left('window-arch', -24, 14), left('window-arch', 8, 14), right('window-arch', -26, 14), right('window-arch', 6, 14),
      at('stairs', 34, -24), at('platform', 0, -30, 0, 0, { top: '#f2dfc4', sides: '#e4a48f' }),
      at('column', -40, 34), at('column', -12, 34), at('column', -40, -8, 0, 0), at('column', 40, 20),
      at('plant-monstera', -12, -32, 0, 8), at('plant-lily', 10, -32, 0, 8), at('tree-blossom', 12, 18), at('plant-bonsai', -38, 13), at('wall-half', -14, 8, 0, 0, { brick: '#e6a08b' }), at('cat', -14, 8, 0, 24),
    ]),
  make('train-loft', 'Train Loft', 'Miniature Worlds', 'The 4:15 from Rug to Rug, calling at Bookcase and Dinosaur.',
    environmentFromTheme('workshop'), [
      at('bed-loft', -20, -31, 0, 0, { blanket: '#3f78b0', sheet: '#eef3f7' }), at('shelf-low', -30, -41), at('plush-dino', -30, -41, 15, 20), at('trophy', -18, -41, 0, 20),
      left('window-day', 16, 28, { frame: '#5b3527' }), left('clock', 40, 48), at('desk', -38, 18, 90, 0, { body: '#33333b', top: '#8d5b3c' }), at('desk-monitor', -39, 18, 90, 19), at('chair-office', -21, 18, -90, 0, { seat: '#3c3e4a' }),
      right('painting-hills', 20, 46), right('poster-flower', 40, 44), at('bookcase', 28, -41, 0, 0, { wood: '#2b2c36' }), at('trophy', 20, -41, 0, 56), at('trophy', 30, -41, 0, 56), at('plush-dino', 38, -40, -20, 56, { body: '#e58f6b', spikes: '#5a7fc4' }),
      at('rug-stripe', 10, 20), at('train-set', 10, 20, 0, 1), at('plush-dino', 40, -10, -60), at('lamp-floor', -40, 40),
    ]),
  fiveSwitches(),
  pocketChange(),
  make('shape-study', 'Shape Study No. 3', 'Art and Experiments', 'Eight solids, arranged until they looked like they were talking.',
    environmentFromTheme('sherbet', { background: '#f0c65a', leftWall: { color: '#f3efe6', pattern: 'plain' }, rightWall: { color: '#ef8f6f', pattern: 'plain' }, floor: { color: '#f3efe6', pattern: 'plain' }, lighting: 'golden' }), [
      at('platform', -14, -26, 0, 0, { top: '#4f9d8d', sides: '#3d7f72' }), at('shape-cylinder', -24, -28, 0, 8), at('shape-sphere', -24, -28, 0, 26), at('shape-ring', -4, -26, 20, 8),
      at('shape-cube', 22, -22, 0), at('shape-cube', 22, -22, 0, 16, { color: '#f3efe6' }), at('shape-cone', 22, -22, 0, 32), at('shape-pyramid', -26, 18), at('shape-wedge', 6, 12, 90), at('shape-sphere', 30, 22, 0, 0, { color: '#d98aa3' }), at('shape-slab', 34, 2, 90), at('shape-cylinder', 2, 34, 0, 0, { color: '#5a7fc4' }),
      right('clock', 40, 46), left('painting-hills', 18, 38, { frame: '#ef8f6f' }),
    ]),
  make('toadstool-hollow', 'Toadstool Hollow', 'Fantasy Worlds', 'Someone very small has excellent taste in lighting.',
    environmentFromTheme('meadow', { background: '#40222e', lighting: 'night', leftWall: { color: '#4c7a63', pattern: 'plain' }, rightWall: { color: '#5a876b', pattern: 'botanical' }, floor: { color: '#5b9150', pattern: 'grass' } }), [
      left('door-arch', 24, 0, { door: '#a8683f', frame: '#7f8f6a' }), left('ivy-curtain', -16, 38), right('ivy-curtain', 20, 38), right('window-arch-night', -18, 16, { frame: '#b9c39a' }), right('fairy-lights', 0, 66), left('fairy-lights', 6, 66),
      at('desk-mushroom', -22, -24), at('lamp-mushroom', -23, -25, 0, 17), at('book-stack', -6, -30, 20), at('mushroom-cluster', 34, -34), at('mushroom-cluster', 40, 22, 0, 0, { cap: '#7fa6e0' }), at('glow-crystal', 14, -38), at('lamp-lily', -40, -2),
      at('rug-leaf', 6, 10, -40), at('pouf', 24, 6, 0, 0, { fabric: '#c9566a' }), at('flowers-wild', -20, 34), at('flowers-wild', 26, 36), at('rock-mossy', -40, 42, 40), at('tree-blossom', 37, -4), at('cat', 4, 10, -20, 1, { fur: '#8f8798' }),
    ]),
];

export const getSample = (id: string) => SAMPLES.find((s) => s.world.id === id);
export const worldThumbnail = (id: string) => `/thumbnails/worlds/${id}.webp`;
export const assetThumbnail = (id: string) => `/thumbnails/assets/${id}.webp`;

export const CATEGORIES: WorldCategory[] = ['Cozy Rooms', 'Fantasy Worlds', 'Nature', 'Architecture', 'Interactive Games', 'Art and Experiments', 'Mystery and Adventure', 'Miniature Worlds'];
