import { copyObjects } from '../utilities/copyObjects';
import { environmentFromTheme } from '../data/environments';
import { getSample } from '../data/samples';
import { SCHEMA_VERSION, type World } from '../types/world';

/**
 * The worlds made on this visit. They live in this page's memory and nowhere
 * else: closing or reloading the tab clears them. Downloading keeps a copy.
 */
const worlds = new Map<string, World>(), thumbnails = new Map<string, Blob>();
/** Worlds with changes that haven't been downloaded. */
const unkept = new Set<string>();

export const hasUnkeptWork = () => unkept.size > 0;
export const markKept = (id: string) => { unkept.delete(id); };

// The browser's own "leave site?" question. It has fixed wording and only appears when there is work to lose.
if (typeof window !== 'undefined') window.addEventListener('beforeunload', (e) => { if (hasUnkeptWork()) e.preventDefault(); });

export interface ProjectSummary { id: string; name: string; createdAt: number; modifiedAt: number; objectCount: number; background: string; thumbnail?: Blob }

export const listProjects = (): ProjectSummary[] => [...worlds.values()]
  .map((w) => ({ id: w.id, name: w.name, createdAt: w.createdAt, modifiedAt: w.modifiedAt, objectCount: w.objects.length, background: w.environment.background, thumbnail: thumbnails.get(w.id) }))
  .sort((a, b) => b.modifiedAt - a.modifiedAt);

/** Finds a sample or a world from this visit. */
export const loadWorld = (id: string): World | undefined => getSample(id)?.world ?? worlds.get(id);

export function keepWorld(world: World, thumbnail?: Blob | null) {
  const before = worlds.get(world.id);
  if (before && before !== world) unkept.add(world.id);
  worlds.set(world.id, world);
  if (thumbnail) thumbnails.set(world.id, thumbnail);
}

export interface NewWorldOptions { from?: string; name?: string; themeId?: string }

/** Makes a world: furnished starter by default, `from: 'empty'`, or a copy of any world. */
export function createWorld({ from = 'sample-clover-bedroom', name, themeId }: NewWorldOptions = {}): World {
  const source = from === 'empty' ? undefined : loadWorld(from);
  const now = Date.now();
  const world: World = {
    schemaVersion: SCHEMA_VERSION,
    id: crypto.randomUUID(),
    name: (name ?? (source && from !== 'sample-clover-bedroom' ? `${source.name} remix` : 'Untitled world')).slice(0, 60),
    createdAt: now, modifiedAt: now,
    environment: themeId || !source ? environmentFromTheme(themeId ?? 'clover') : structuredClone(source.environment),
    ...(source?.play && { play: { ...source.play } }),
    objects: copyObjects(source?.objects ?? []),
  };
  keepWorld(world);
  return world;
}

export function renameWorld(id: string, name: string) {
  const world = worlds.get(id);
  if (world) keepWorld({ ...world, name: name.trim().slice(0, 60) || world.name, modifiedAt: Date.now() });
}

export function duplicateWorld(id: string) {
  const world = worlds.get(id);
  if (!world) return;
  const now = Date.now(), copy = { ...structuredClone(world), id: crypto.randomUUID(), name: `${world.name.slice(0, 55)} copy`, createdAt: now, modifiedAt: now };
  keepWorld(copy, thumbnails.get(id));
  if (unkept.has(id)) unkept.add(copy.id);
}

export function deleteWorld(id: string) { worlds.delete(id); thumbnails.delete(id); unkept.delete(id); }
