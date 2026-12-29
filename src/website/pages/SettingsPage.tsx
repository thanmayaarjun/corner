import { lazy, Suspense, useState } from 'react';
import { ConsentFields } from '@/shared/consent/ConsentBanner';
import { Icon } from '@/shared/components/Icon';
import { ShortcutField } from '@/shared/components/ShortcutField';
import { SoundField } from '@/shared/components/SoundField';
import { useTitle } from '@/shared/hooks';
import { usePreferences } from '@/shared/storage/preferences';

const CharacterDialog = lazy(() => import('@/game/play/CharacterDialog'));

export function Component() {
  useTitle('Settings');
  const { quality, motion, set } = usePreferences();
  const [dressing, setDressing] = useState(false);
  return (
    <div className="page page--narrow">
      <header className="page__head"><h1>Settings</h1></header>
      <p className="notice">This browser remembers these choices. It doesn’t keep your worlds.</p>
      <div className="settings">
        <label className="field">3D graphics<select className="input" value={quality} onChange={(e) => set({ quality: e.target.value as typeof quality })}><option value="auto">Automatic</option><option value="high">High: soft shadows and glow</option><option value="low">Low: fastest</option></select></label>
        <label className="field">Motion<select className="input" value={motion} onChange={(e) => set({ motion: e.target.value as typeof motion })}><option value="system">Match my device</option><option value="reduced">Reduced</option></select><small>Reduced stops the homepage room from swaying and makes camera moves instant.</small></label>
        <div className="field">Your character<div><button className="button button--plain stepped" aria-haspopup="dialog" onClick={() => setDressing(true)}><Icon name="shirt" />Change your character</button></div><small>This is who walks around when you play a world.</small></div>
        <SoundField />
        <ShortcutField />
        <section id="privacy" className="settings__privacy"><h2>Privacy choices</h2><ConsentFields /></section>
      </div>
      {dressing && <Suspense fallback={null}><CharacterDialog onClose={() => setDressing(false)} /></Suspense>}
    </div>
  );
}
