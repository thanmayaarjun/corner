import type { WorldObject } from '../types/world';

/**
 * Copies objects under new ids. Links between the copied objects follow the
 * copies; links to anything outside the set still point at the original.
 */
export function copyObjects(objects: WorldObject[]): WorldObject[] {
  const renamed = new Map(objects.map((o) => [o.id, crypto.randomUUID() as string]));
  const follow = (id: string) => renamed.get(id) ?? id;
  return objects.map((o) => {
    const copy = structuredClone(o);
    copy.id = renamed.get(o.id)!;
    for (const r of copy.play?.rules ?? []) {
      if (r.target) r.target = follow(r.target);
      if (r.needs) r.needs = r.needs.map(follow);
    }
    return copy;
  });
}
