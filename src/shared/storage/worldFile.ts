import type { World } from '../types/world';
import { keepWorld, loadWorld, markKept } from './projects';
import { parseWorld, WorldFormatError } from './worldSchema';

/** The downloadable world format. Documented in DEVELOPMENT.md, "World files". */
// Files made before the site was renamed say "roomscape" and still open.
const FORMAT = 'corner-world', OLD_FORMAT = 'roomscape-world', FILE_VERSION = 1, MAX_BYTES = 8 * 1024 * 1024;
export const WORLD_FILE_TYPES = '.corner,.roomscape,.json,application/json';

const fileName = (name: string, extension: string) => `${name.replace(/[^\p{L}\p{N} _-]+/gu, '').trim().slice(0, 50) || 'world'}.${extension}`;

export function download(blob: Blob, name: string, extension: string) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url;
  a.download = fileName(name, extension);
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function downloadWorld(world: World) {
  download(new Blob([JSON.stringify({ format: FORMAT, fileVersion: FILE_VERSION, world })], { type: 'application/json' }), world.name, 'corner');
  markKept(world.id);
}

export function downloadWorldById(id: string) { const world = loadWorld(id); if (world) downloadWorld(world); }

/** Checks a file and opens it as a new world, so it never replaces one that is already open. */
export async function importWorld(file: File): Promise<World> {
  if (file.size > MAX_BYTES) throw new WorldFormatError('That file is too big to be a world.');
  let raw: unknown;
  try { raw = JSON.parse(await file.text()); } catch { throw new WorldFormatError('That file isn’t a world, or it’s damaged.'); }
  const wrapper = raw as { format?: unknown; fileVersion?: unknown; world?: unknown } | null;
  if (typeof wrapper !== 'object' || (wrapper?.format !== FORMAT && wrapper?.format !== OLD_FORMAT)) throw new WorldFormatError('That file isn’t a world, or it’s damaged.');
  if (typeof wrapper.fileVersion !== 'number' || wrapper.fileVersion > FILE_VERSION) throw new WorldFormatError('That file was made by a newer version of this site.');
  const now = Date.now(), world: World = { ...parseWorld(wrapper.world), id: crypto.randomUUID(), createdAt: now, modifiedAt: now };
  keepWorld(world);
  return world;
}
