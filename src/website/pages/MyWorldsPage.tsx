import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '@/shared/components/Dialog';
import { Icon } from '@/shared/components/Icon';
import { assetThumbnail } from '@/shared/data/samples';
import { useProjects, useTitle } from '@/shared/hooks';
import { deleteWorld, duplicateWorld, renameWorld, type ProjectSummary } from '@/shared/storage/projects';
import { downloadWorldById, importWorld, WORLD_FILE_TYPES } from '@/shared/storage/worldFile';
import { WorldFormatError } from '@/shared/storage/worldSchema';
import { NewWorldDialog } from '../components/NewWorldDialog';
import { ProjectCard } from '../components/ProjectCard';

const SORTS = {
  edited: { name: 'Last edited', by: (a: ProjectSummary, b: ProjectSummary) => b.modifiedAt - a.modifiedAt },
  created: { name: 'Newest', by: (a: ProjectSummary, b: ProjectSummary) => b.createdAt - a.createdAt },
  name: { name: 'Name', by: (a: ProjectSummary, b: ProjectSummary) => a.name.localeCompare(b.name) },
  size: { name: 'Most objects', by: (a: ProjectSummary, b: ProjectSummary) => b.objectCount - a.objectCount },
};
type Open = { kind: 'new' } | { kind: 'rename' | 'delete'; project: ProjectSummary };

export function Component() {
  useTitle('My Worlds');
  const { projects, refresh } = useProjects();
  const [open, setOpen] = useState<Open>();
  const [failure, setFailure] = useState('');
  const navigate = useNavigate();
  const picker = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<keyof typeof SORTS>('edited');
  const shown = useMemo(() => projects.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())).sort(SORTS[sort].by), [projects, query, sort]);
  const bring = async (file: File | undefined) => {
    if (!file) return;
    try { navigate(`/editor/${(await importWorld(file)).id}`, { viewTransition: true }); }
    catch (e) { console.warn(e); setFailure(e instanceof WorldFormatError ? e.message : 'That file couldn’t be opened.'); }
  };
  const importButton = <button className="button button--plain soft" onClick={() => picker.current?.click()}><Icon name="upload" />Open a world file</button>;
  const close = () => setOpen(undefined);
  const act = (work: () => void) => { work(); setFailure(''); close(); refresh(); };
  return (
    <div className="page">
      <header className="page__head"><h1>My Worlds</h1>{!!projects.length && <div className="page__actions">{importButton}<button className="button button--main soft" onClick={() => setOpen({ kind: 'new' })}><Icon name="plus" />Create New World</button></div>}</header>
      {!!projects.length && <h2 className="sr-only">Your worlds</h2>}
      <input ref={picker} type="file" accept={WORLD_FILE_TYPES} hidden onChange={(e) => { void bring(e.target.files?.[0]); e.target.value = ''; }} />
      {projects.length > 3 && <div className="sorter"><input className="input" type="search" placeholder="Search your worlds" aria-label="Search your worlds" value={query} onChange={(e) => setQuery(e.target.value)} /><select className="input" aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>{Object.entries(SORTS).map(([id, s]) => <option key={id} value={id}>{s.name}</option>)}</select></div>}
      {!!projects.length && <p className="notice">These last until you close or reload this tab. Download any you want to keep.</p>}
      {failure && <p className="notice notice--bad" role="alert">{failure}</p>}
      {projects.length ? !shown.length ? <p>No worlds called “{query.trim()}”.</p> : <div className="grid">{shown.map((p) => <ProjectCard key={p.id} project={p} onRename={() => setOpen({ kind: 'rename', project: p })} onDuplicate={() => act(() => duplicateWorld(p.id))} onDownload={() => downloadWorldById(p.id)} onDelete={() => setOpen({ kind: 'delete', project: p })} />)}</div>
        : <div className="empty empty--art"><img src={assetThumbnail('door-panel')} alt="" width={160} height={160} /><h2>Nothing built yet</h2><p>Start from a furnished room or four bare walls. Worlds stay here until you close the tab, and you can download the ones you like.</p><button className="button button--main button--large soft" onClick={() => setOpen({ kind: 'new' })}>Create New World</button>{importButton}</div>}

      {open?.kind === 'new' && <NewWorldDialog onClose={close} />}
      {open?.kind === 'rename' && <Dialog title="Rename world" onClose={close}><form onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get('name')); act(() => renameWorld(open.project.id, name)); }}><label className="field">Name<input className="input" name="name" defaultValue={open.project.name} maxLength={60} required autoFocus onFocus={(e) => e.target.select()} /></label><div className="dialog__actions" style={{ marginTop: 18 }}><button type="button" className="button button--plain soft" onClick={close}>Cancel</button><button className="button button--main soft">Rename</button></div></form></Dialog>}
      {open?.kind === 'delete' && <Dialog title={`Delete “${open.project.name}”?`} onClose={close}><p>This can’t be undone. Download it first if you might want it back.</p><div className="dialog__actions"><button className="button button--plain soft" autoFocus onClick={close}>Keep it</button><button className="button button--danger soft" onClick={() => act(() => deleteWorld(open.project.id))}>Delete world</button></div></Dialog>}
    </div>
  );
}
