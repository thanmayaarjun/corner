import { Dialog } from '@/shared/components/Dialog';
import { Icon } from '@/shared/components/Icon';
import { ShortcutField } from '@/shared/components/ShortcutField';
import { SoundField } from '@/shared/components/SoundField';
import { usePreferences } from '@/shared/storage/preferences';

const KEYS = [['Click', 'Select'], ['Shift-click', 'Add to the selection'], ['Drag a selected object', 'Move it'], ['V, M, R, S', 'Select, move, rotate, scale'], ['T', 'Quarter turn'], ['Arrows, Page Up / Down', 'Nudge'], ['⌘D', 'Duplicate'], ['Delete', 'Delete'], ['⌘A / Esc', 'Select all / none'], ['Drag', 'Turn the room'], ['Right-drag, or Shift-drag', 'Pan'], ['Scroll or pinch', 'Zoom'], ['Q / E', 'Turn 45°'], ['+ / −', 'Zoom in or out'], ['F', 'Focus the selection, or reset the camera'], ['G', 'Show or hide the grid'], ['⌘Z / ⇧⌘Z', 'Undo / redo'], ['⌘S', 'Download this world']];

export function EditorSettings({ onClose, onDownload, onPicture }: { onClose: () => void; onDownload: () => void; onPicture: () => void }) {
  const { quality, set } = usePreferences();
  return (
    <Dialog title="Editor settings" onClose={onClose}>
      <label className="field">Graphics<select className="input" value={quality} onChange={(e) => set({ quality: e.target.value as typeof quality })}><option value="auto">Automatic</option><option value="high">High: soft shadows and glow</option><option value="low">Low: fastest</option></select><small>Automatic steps down if the view starts to stutter.</small></label>
      <SoundField />
      <ShortcutField />
      <div className="field">Keep a copy<div className="copies"><button className="button button--plain stepped" onClick={onDownload}><Icon name="download" />Download world</button><button className="button button--plain stepped" onClick={onPicture}><Icon name="picture" />Save a picture</button></div><small>Worlds aren’t saved when you leave. A downloaded one can be opened again from My Worlds, in any browser.</small></div>
      <div><h3 className="keys__title">Controls</h3><dl className="keys">{KEYS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
    </Dialog>
  );
}
