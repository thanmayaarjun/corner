import { usePreferences } from '../storage/preferences';

export function ShortcutField() {
  const { letterKeys, set } = usePreferences();
  return <label className="check"><input type="checkbox" checked={letterKeys} onChange={(e) => set({ letterKeys: e.target.checked })} /><span>Single-key shortcuts<small>Keys such as R, E and +. Turn them off if you use speech control or press keys by accident. Arrows, Enter and Delete keep working.</small></span></label>;
}
