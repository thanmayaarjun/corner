import { usePreferences } from '../storage/preferences';

/** One slider for all sound: the far left is silent. */
export function SoundField() {
  const { muted, volume, set } = usePreferences(), level = muted ? 0 : Math.round(volume * 100);
  return (
    <label className="field">Sound
      <span className="range"><input type="range" min={0} max={100} step={5} value={level} aria-valuetext={level ? `${level}%` : 'Off'} onChange={(e) => { const v = Number(e.target.value); set(v ? { muted: false, volume: v / 100 } : { muted: true }); }} /><output>{level ? `${level}%` : 'Off'}</output></span>
    </label>
  );
}
