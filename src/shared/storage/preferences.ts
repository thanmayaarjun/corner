import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { readCharacter, type Character } from '../data/character';

/** Graphics, motion, sound, keyboard and character choices, remembered in this browser. Worlds are never stored. */
interface Preferences {
  quality: 'auto' | 'high' | 'low';
  motion: 'system' | 'reduced';
  muted: boolean;
  /** 0..1 */
  volume: number;
  /** Single-key shortcuts get in the way of speech control, so they can be turned off (WCAG 2.1.4). */
  letterKeys: boolean;
  /** Null until someone changes it; worlds can then suggest their own colors. */
  character: Character | null;
  set: (p: Partial<Omit<Preferences, 'set'>>) => void;
}

const KEY = 'corner-preferences', OLD_KEY = 'roomscape-preferences';
try {
  // Carries choices over from before the site was renamed.
  const old = localStorage.getItem(OLD_KEY);
  if (old && !localStorage.getItem(KEY)) localStorage.setItem(KEY, old);
  localStorage.removeItem(OLD_KEY);
} catch { /* Storage is blocked, so the defaults apply. */ }

export const usePreferences = create<Preferences>()(
  persist((set) => ({ quality: 'auto', motion: 'system', muted: false, volume: 0.6, letterKeys: true, character: null, set: (p) => set(p) }), {
    name: KEY, partialize: ({ set: _, ...kept }) => kept,
    merge: (kept, now) => ({ ...now, ...(kept as Partial<Preferences>), character: readCharacter((kept as Partial<Preferences> | undefined)?.character) }),
  }),
);
