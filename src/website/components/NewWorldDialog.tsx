import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '@/shared/components/Dialog';
import { THEMES } from '@/shared/data/environments';
import { worldThumbnail } from '@/shared/data/samples';
import { EmptyRoom } from './EmptyRoom';

export function NewWorldDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [start, setStart] = useState<'furnished' | 'empty'>('furnished');
  const [theme, setTheme] = useState('clover');
  const t = THEMES.find((x) => x.id === theme)!;
  return (
    <Dialog title="Create a new world" onClose={onClose}>
      <form className="new-world" onSubmit={(e) => {
        e.preventDefault();
        const q = new URLSearchParams({ theme, ...(name.trim() && { name: name.trim() }), ...(start === 'empty' && { from: 'empty' }) });
        void navigate(`/editor/new?${q}`, { viewTransition: true });
      }}>
        <label className="field">Name<input className="input" value={name} maxLength={60} placeholder="Untitled world" autoFocus onChange={(e) => setName(e.target.value)} /></label>
        <fieldset className="starts"><legend>Start with</legend>
          <label><input type="radio" name="start" checked={start === 'furnished'} onChange={() => setStart('furnished')} /><span><img src={worldThumbnail('sample-clover-bedroom')} alt="" />A furnished room</span></label>
          <label><input type="radio" name="start" checked={start === 'empty'} onChange={() => setStart('empty')} /><span><EmptyRoom theme={t} />An empty room</span></label>
        </fieldset>
        <label className="field">Color theme<select className="input" value={theme} onChange={(e) => setTheme(e.target.value)}>{THEMES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <div className="dialog__actions"><button type="button" className="button button--plain soft" onClick={onClose}>Cancel</button><button className="button button--main soft">Create world</button></div>
      </form>
    </Dialog>
  );
}
