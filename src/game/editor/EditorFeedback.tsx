import { useEffect, useState } from 'react';
import type { WorldObject } from '@/shared/types/world';
import { playSound } from '../audio/sounds';
import type { RoomEngine } from '../engine/RoomEngine';
import { useEditor } from './editorStore';
import { objectName } from './ObjectInspector';

const list = (objects: WorldObject[]) => (objects.length === 1 ? objectName(objects[0]) : `${objects.length} objects`);
const place = (o: WorldObject) => { const [x, y, z] = o.position.map(Math.round); return `${objectName(o)} at ${x}, ${y}, ${z}, turned ${Math.round(o.rotation[1])}°`; };

/** Answers edits with a sound, a small bounce, and words for screen readers. */
export function EditorFeedback({ engine }: { engine: () => RoomEngine | null }) {
  const [said, setSaid] = useState('');
  useEffect(() => {
    let timer = 0, busyUntil = 0;
    // The trailing space makes a repeated sentence count as new.
    const say = (text: string, wait = 0) => { clearTimeout(timer); timer = window.setTimeout(() => setSaid((was) => (was === text ? `${text} ` : text)), wait); };
    const stop = useEditor.subscribe((s, was) => {
      const now = s.world, before = was.world;
      if (!now || !before || now.id !== before.id) return;
      if (now === before) {
        // New objects are selected right away, which would talk over "Added".
        if (s.selection !== was.selection && s.selection.length && performance.now() > busyUntil) say(`Selected ${list(now.objects.filter((o) => s.selection.includes(o.id)))}`, 60);
        if (s.placing !== was.placing && !s.placing && was.placing) (document.activeElement as HTMLElement | null)?.blur?.();
        return;
      }
      const undone = s.future.length > was.future.length, redone = !undone && was.future[0]?.objects === now.objects && was.future[0]?.environment === now.environment;
      const old = new Map(before.objects.map((o) => [o.id, o])), ids = new Set(now.objects.map((o) => o.id));
      const added = now.objects.filter((o) => !old.has(o.id)), removed = before.objects.filter((o) => !ids.has(o.id));
      busyUntil = performance.now() + 50;
      if (added.length) { playSound('place'); if (added.length <= 6) requestAnimationFrame(() => added.forEach((o) => engine()?.pop(o.id))); }
      else if (removed.length) playSound('remove');
      else if (undone || redone) playSound('tick');
      if (undone || redone) say(undone ? 'Undone' : 'Redone');
      else if (added.length) say(`Added ${list(added)}`, 80);
      else if (removed.length) {
        say(`Deleted ${list(removed)}`);
        // The button that was pressed may have gone with the object's panel.
        requestAnimationFrame(() => { if (document.activeElement === document.body) document.querySelector<HTMLElement>('.stage')?.focus({ preventScroll: true }); });
      } else if (s.selection.length) {
        const changed = now.objects.filter((o) => s.selection.includes(o.id) && old.get(o.id) !== o), first = changed[0], from = first && old.get(first.id)!;
        if (!from) return;
        if (from.rotation.some((v, i) => Math.abs(v - first.rotation[i]) >= 14)) playSound('tick');
        if (from.position !== first.position || from.rotation !== first.rotation) say(changed.length === 1 ? place(first) : `Moved ${list(changed)}`, 500);
      }
    });
    return () => { stop(); clearTimeout(timer); };
  }, [engine]);
  return <p className="sr-only" role="status">{said}</p>;
}
