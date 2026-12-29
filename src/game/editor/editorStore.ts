import { create } from 'zustand';
import type { Vec3, World, WorldEnvironment, WorldObject } from '@/shared/types/world';
import { copyObjects } from '@/shared/utilities/copyObjects';
import { getAsset } from '../objects/registry';
import { keepInside } from './placement';

/**
 * Holds the open document, its undo history, and what the editor is doing.
 * Documents are immutable, so a history entry is just a reference and
 * unchanged parts are shared. Selection and tools are not part of history.
 */
/** Whether the picture shown in My Worlds is up to date. */
type PictureState = 'fresh' | 'stale';
export type Tool = 'select' | 'move' | 'rotate' | 'scale';
export interface Placing { assetId: string; /** Began as a drag out of the library, so releasing places it. */ dragged: boolean }

interface EditorState {
  world: World | null;
  past: World[];
  future: World[];
  pictureState: PictureState;
  selection: string[];
  tool: Tool;
  snap: boolean;
  placing: Placing | null;
  /** Waiting for a click on the object a rule should act on. */
  linking: { from: string; use: (id: string) => void } | null;
  open: (world: World) => void;
  close: () => void;
  /**
   * `group` merges rapid edits of one control (dragging a colour) into one undo
   * step. Groups starting "gesture:" merge however long the gesture takes.
   */
  edit: (group: string, change: (world: World) => World) => void;
  editEnvironment: (group: string, patch: Partial<WorldEnvironment>) => void;
  undo: () => void;
  redo: () => void;
  setPictureState: (s: PictureState) => void;

  select: (ids: string[]) => void;
  setTool: (tool: Tool) => void;
  setLinking: (linking: EditorState['linking']) => void;
  setSnap: (snap: boolean) => void;
  setPlacing: (placing: Placing | null) => void;
  addObject: (assetId: string, position: Vec3, rotation: Vec3) => void;
  editObjects: (group: string, ids: string[], change: (o: WorldObject) => WorldObject) => void;
  duplicate: () => void;
  remove: () => void;
}
const LIMIT = 100, MERGE_MS = 700;
let lastGroup = '', lastAt = 0;
const existing = (world: World, ids: string[]) => { const kept = ids.filter((id) => world.objects.some((o) => o.id === id)); return kept.length === ids.length ? ids : kept; };

export const useEditor = create<EditorState>((set, get) => ({
  world: null, past: [], future: [], pictureState: 'fresh',
  selection: [], tool: 'move', snap: false, placing: null, linking: null,

  open: (world) => { lastGroup = ''; set({ world, past: [], future: [], pictureState: 'fresh', selection: [], placing: null, linking: null, tool: 'move' }); },
  close: () => set({ world: null, past: [], future: [], selection: [], placing: null, linking: null }),
  edit: (group, change) => {
    const { world, past } = get();
    if (!world) return;
    const next = change(world);
    if (next === world) return;
    const now = Date.now(), merge = group === lastGroup && past.length > 0 && (group.startsWith('gesture:') || now - lastAt < MERGE_MS);
    lastGroup = group; lastAt = now;
    set({ world: { ...next, modifiedAt: now }, past: merge ? past : [...past.slice(1 - LIMIT), world], future: [], pictureState: 'stale' });
  },
  editEnvironment: (group, patch) => get().edit(group, (w) => ({ ...w, environment: { ...w.environment, ...patch } })),
  undo: () => {
    const { world, past, future, selection } = get();
    if (!world || !past.length) return;
    lastGroup = '';
    const target = past[past.length - 1];
    set({ world: { ...target, modifiedAt: Date.now() }, past: past.slice(0, -1), future: [world, ...future], pictureState: 'stale', selection: existing(target, selection) });
  },
  redo: () => {
    const { world, past, future, selection } = get();
    if (!world || !future.length) return;
    lastGroup = '';
    set({ world: { ...future[0], modifiedAt: Date.now() }, past: [...past, world], future: future.slice(1), pictureState: 'stale', selection: existing(future[0], selection) });
  },
  setPictureState: (pictureState) => set({ pictureState }),

  select: (selection) => set({ selection, linking: null }),
  setTool: (tool) => set({ tool, placing: null }),
  setLinking: (linking) => set({ linking, placing: null }),
  setSnap: (snap) => set({ snap }),
  setPlacing: (placing) => set(placing ? { placing, selection: [], linking: null } : { placing }),
  addObject: (assetId, position, rotation) => {
    const id = crypto.randomUUID();
    get().edit(`add:${id}`, (w) => ({ ...w, objects: [...w.objects, { id, assetId, position, rotation, scale: [1, 1, 1] }] }));
    set({ selection: [id] });
  },
  editObjects: (group, ids, change) => get().edit(group, (w) => {
    let changed = false;
    const objects = w.objects.map((o) => { if (!ids.includes(o.id)) return o; const n = change(o); if (n !== o) changed = true; return n; });
    return changed ? { ...w, objects } : w;
  }),
  duplicate: () => {
    const { world, selection } = get();
    if (!world || !selection.length) return;
    // Links among the copies follow the copies, so a button and its door can be duplicated as a pair.
    const copies = copyObjects(world.objects.filter((o) => selection.includes(o.id))).map((o): WorldObject => {
      const { locked: _, ...copy } = o;
      const wall = getAsset(o.assetId)?.mount === 'wall', [x, y, z] = o.position;
      const shifted = (d: number): Vec3 => (wall && x <= -47 ? [x, y, z + d] : wall ? [x + d, y, z] : [x + d, y, z + d]);
      // Step the other way when there is no room, so a copy never hides inside its original.
      const ahead = keepInside(o, shifted(6)), position = ahead.some((v, i) => v !== shifted(6)[i]) ? keepInside(o, shifted(-6)) : ahead;
      return { ...copy, position };
    });
    get().edit(`duplicate:${copies[0].id}`, (w) => ({ ...w, objects: [...w.objects, ...copies] }));
    set({ selection: copies.map((c) => c.id) });
  },
  remove: () => {
    const { world, selection } = get();
    const doomed = world?.objects.filter((o) => selection.includes(o.id) && !o.locked).map((o) => o.id) ?? [];
    if (!doomed.length) return;
    get().edit(`remove:${doomed[0]}`, (w) => ({ ...w, objects: w.objects.filter((o) => !doomed.includes(o.id)) }));
    set({ selection: selection.filter((id) => !doomed.includes(id)) });
  },
}));
