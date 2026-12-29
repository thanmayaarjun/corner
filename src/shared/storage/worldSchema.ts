import { CAMERAS, environmentFromTheme, FLOOR_PATTERNS, LIGHTING, SKIES, WALL_PATTERNS } from '../data/environments';
import { ACTIONS, LOOPS, MOTIONS, TRIGGERS } from '../data/interactions';
import { SCHEMA_VERSION, type LightTuning, type ObjectPlay, type Rule, type Vec3, type World, type WorldEnvironment, type WorldObject } from '../types/world';

export class WorldFormatError extends Error {}

type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const color = (v: unknown, fallback: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback);
const one = <T>(v: unknown, allowed: readonly T[], fallback: T) => (allowed.includes(v as T) ? (v as T) : fallback);
const isColor = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const num = (v: unknown, low: number, high: number, fallback: number) => (isNumber(v) ? clamp(v, low, high) : fallback);
const vec = (v: unknown, fallback: Vec3, low: number, high: number): Vec3 => (Array.isArray(v) && v.length === 3 && v.every(isNumber) ? (v.map((n: number) => clamp(n, low, high)) as Vec3) : fallback);

/** Limits for a single world, so a damaged or hostile file can't lock up the browser. */
export const MAX_OBJECTS = 4000;

/** Upgrades documents one version at a time: MIGRATIONS[1] turns v1 into v2. */
const MIGRATIONS: Record<number, (w: Raw) => Raw> = {};

const TUNING_RANGES = { ambient: [0, 2], sun: [0, 2], lamps: [0, 2], glow: [0, 2], sunAngle: [0, 360], sunHeight: [10, 90], shadowBlur: [0, 8] } as const;
function parseTuning(v: unknown): LightTuning | undefined {
  if (!isObject(v)) return undefined;
  const out: LightTuning = {};
  for (const [key, [low, high]] of Object.entries(TUNING_RANGES)) if (isNumber(v[key])) out[key as keyof typeof TUNING_RANGES] = clamp(v[key], low, high);
  if (isColor(v.sunColor)) out.sunColor = v.sunColor;
  if (typeof v.shadows === 'boolean') out.shadows = v.shadows;
  return Object.keys(out).length ? out : undefined;
}

function parseEnvironment(v: unknown): WorldEnvironment {
  const base = environmentFromTheme('clover');
  if (!isObject(v)) return base;
  const wall = (raw: unknown, d: WorldEnvironment['leftWall']) => (isObject(raw) ? { color: color(raw.color, d.color), pattern: one(raw.pattern, WALL_PATTERNS, d.pattern) } : d);
  const light = parseTuning(v.light), sky = one(v.sky, SKIES.map((s) => s.id), 'plain');
  const floor = isObject(v.floor) ? v.floor : {}, grid = isObject(v.grid) ? v.grid : {};
  return {
    themeId: typeof v.themeId === 'string' ? v.themeId : null,
    background: color(v.background, base.background),
    lighting: one(v.lighting, LIGHTING.map((l) => l.id), base.lighting),
    ...(light && { light }), ...(sky !== 'plain' && { sky }),
    camera: one(v.camera, CAMERAS.map((c) => c.id), base.camera),
    showWalls: v.showWalls !== false,
    leftWall: wall(v.leftWall, base.leftWall),
    rightWall: wall(v.rightWall, base.rightWall),
    floor: { color: color(floor.color, base.floor.color), pattern: one(floor.pattern, FLOOR_PATTERNS, base.floor.pattern) },
    grid: { visible: grid.visible === true, size: one(grid.size, [4, 8, 16], 8) },
  };
}

/** Most rules one object may have, and most things one rule may wait for. */
export const MAX_RULES = 24, MAX_NEEDS = 24;
const ids = <T extends string>(options: { id: T }[]) => options.map((o) => o.id);
const text = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.slice(0, max) : undefined);

function parseRule(v: unknown): Rule | null {
  if (!isObject(v) || !ids(TRIGGERS).includes(v.when as Rule['when']) || !ids(ACTIONS).includes(v.do as Rule['do'])) return null;
  const said = text(v.text, 240), otherwise = text(v.otherwise, 240);
  const needs = Array.isArray(v.needs) ? [...new Set(v.needs.filter((n) => typeof n === 'string'))].slice(0, MAX_NEEDS) : [];
  return {
    id: typeof v.id === 'string' ? v.id : crypto.randomUUID(), when: v.when as Rule['when'], do: v.do as Rule['do'],
    ...(typeof v.target === 'string' && { target: v.target }), ...(said && { text: said }), ...(needs.length && { needs }), ...(otherwise && { otherwise }),
    ...(isNumber(v.delay) && v.delay > 0 && { delay: clamp(v.delay, 0, 60) }), ...(v.once === true && { once: true }),
  };
}

function parsePlay(v: unknown): ObjectPlay | undefined {
  if (!isObject(v)) return undefined;
  const out: ObjectPlay = {};
  if (Array.isArray(v.rules)) out.rules = v.rules.slice(0, MAX_RULES).map(parseRule).filter((r) => r !== null);
  if (isObject(v.motion)) out.motion = { kind: one(v.motion.kind, ids(MOTIONS), 'none'), amount: num(v.motion.amount, -360, 360, 90), seconds: num(v.motion.seconds, 0.05, 20, 0.6) };
  if (isObject(v.loop)) out.loop = { kind: one(v.loop.kind, ids(LOOPS), 'none'), speed: num(v.loop.speed, 0.1, 3, 1), amount: num(v.loop.amount, 0.05, 1, 0.5), ...(v.loop.whileOn === true && { whileOn: true }) };
  if (typeof v.startOn === 'boolean') out.startOn = v.startOn;
  if (isNumber(v.resetAfter)) out.resetAfter = clamp(v.resetAfter, 0, 60);
  if (typeof v.solid === 'boolean') out.solid = v.solid;
  return Object.keys(out).length ? out : undefined;
}

function parseObject(v: unknown): WorldObject | null {
  if (!isObject(v) || typeof v.id !== 'string' || typeof v.assetId !== 'string') return null;
  const colors = isObject(v.colors) ? Object.fromEntries(Object.entries(v.colors).slice(0, 32).filter(([, c]) => /^#[0-9a-f]{6}$/i.test(String(c)))) as Record<string, string> : undefined;
  const play = parsePlay(v.play);
  return {
    id: v.id, assetId: v.assetId,
    position: vec(v.position, [0, 0, 0], -2000, 2000), rotation: vec(v.rotation, [0, 0, 0], -3600, 3600), scale: vec(v.scale, [1, 1, 1], 0.05, 50),
    ...(typeof v.name === 'string' && { name: v.name.slice(0, 60) }), ...(colors && { colors }),
    ...(isObject(v.material) && { material: { roughness: num(v.material.roughness, 0, 1, 1), metalness: num(v.material.metalness, 0, 1, 0), opacity: num(v.material.opacity, 0.05, 1, 1), glow: num(v.material.glow, 0, 2, 0) } }),
    ...(isObject(v.light) && { light: { on: v.light.on !== false, color: color(v.light.color, '#ffd9a0'), brightness: num(v.light.brightness, 0, 2, 1) } }),
    ...(play && { play }),
    ...(v.visible === false && { visible: false }), ...(v.locked === true && { locked: true }),
  };
}

/** Validates stored data. Repairs small problems; throws when it isn't a world at all. */
export function parseWorld(raw: unknown): World {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.schemaVersion !== 'number') throw new WorldFormatError('This isn’t a world file.');
  if (raw.schemaVersion > SCHEMA_VERSION) throw new WorldFormatError('This world was made with a newer version of this site.');
  let doc = raw;
  for (let v = raw.schemaVersion; v < SCHEMA_VERSION; v++) {
    const migrate = MIGRATIONS[v];
    if (!migrate) throw new WorldFormatError(`Worlds from format ${v} can’t be opened.`);
    doc = migrate(doc);
  }
  if (!Array.isArray(doc.objects)) throw new WorldFormatError('This world’s object list is damaged.');
  if (doc.objects.length > MAX_OBJECTS) throw new WorldFormatError(`This world has more than ${MAX_OBJECTS} objects, which is too many to open.`);
  // Ids must be unique, or editing one object would change another.
  const seen = new Set<string>();
  const objects = doc.objects.map(parseObject).filter((o) => o !== null).map((o) => { const id = seen.has(o.id) ? crypto.randomUUID() : o.id; seen.add(id); return id === o.id ? o : { ...o, id }; });
  const time = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : Date.now());
  return {
    schemaVersion: SCHEMA_VERSION,
    id: raw.id,
    name: typeof doc.name === 'string' && doc.name.trim() ? doc.name.slice(0, 60) : 'Untitled world',
    ...(typeof doc.description === 'string' && { description: doc.description }),
    createdAt: time(doc.createdAt), modifiedAt: time(doc.modifiedAt),
    environment: parseEnvironment(doc.environment),
    ...(isObject(doc.play) && { play: { ...(doc.play.walk === false && { walk: false }), ...(doc.play.reach === 'near' && { reach: 'near' as const }) } }),
    objects,
  };
}
