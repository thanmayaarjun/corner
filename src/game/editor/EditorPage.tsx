import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon, type IconName } from '@/shared/components/Icon';
import { Loading } from '@/shared/components/Loading';
import { useMedia, useReducedMotion, useTitle } from '@/shared/hooks';
import { usePreferences } from '@/shared/storage/preferences';
import { keepWorld, loadWorld } from '@/shared/storage/projects';
import { download, downloadWorld } from '@/shared/storage/worldFile';
import type { RoomEngine } from '../engine/RoomEngine';
import RoomView from '../engine/RoomView';
import { EditorFeedback } from './EditorFeedback';
import { EditorSettings } from './EditorSettings';
import { EditorTools } from './EditorTools';
import { useEditor, type Tool } from './editorStore';
import { ObjectInspector } from './ObjectInspector';
import { ObjectLibrary } from './ObjectLibrary';
import { getAsset } from '../objects/registry';
import { panelTheme } from './panelTheme';
import { RoomInspector } from './RoomInspector';
import '../styles/editor.css';

const PANEL_SPACE = 316;
const TOOLS: [IconName, string, Tool, string][] = [['select', 'Select', 'select', 'V'], ['move', 'Move', 'move', 'M'], ['rotate', 'Rotate', 'rotate', 'R'], ['scale', 'Scale', 'scale', 'S']];

export function Component() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { world, past, future, pictureState, selection, tool, snap, placing, linking } = useEditor();
  const { open, close, edit, editEnvironment, undo, redo, setTool, setSnap, setPlacing, duplicate, remove, select } = useEditor.getState();
  const [problem, setProblem] = useState<string>();
  const [settings, setSettings] = useState(false);
  const compact = useMedia('(max-width: 900px)');
  const sideways = useMedia('(max-width: 900px) and (max-height: 480px)');
  const [panels, setPanels] = useState(() => (window.innerWidth > 900 ? { left: true, right: true } : { left: false, right: false }));
  const engine = useRef<RoomEngine | null>(null);
  const tools = useRef<EditorTools | null>(null);
  const quality = usePreferences((p) => p.quality);
  const reducedMotion = useReducedMotion();
  useTitle(world ? `Editing ${world.name}` : 'Editor');

  useEffect(() => {
    if (id.startsWith('sample-')) { navigate(`/editor/new?from=${id}`, { replace: true }); return; }
    const found = loadWorld(id);
    if (found) open(found); else setProblem('Worlds last until you close or reload the tab. If you downloaded this one, open its file from My Worlds.');
  }, [id, navigate, open]);

  const picture = useCallback(async () => {
    const doc = useEditor.getState().world;
    if (!doc) return;
    keepWorld(doc, await engine.current?.snapshot(800, 600).catch((e) => { console.error(e); return null; }));
    if (useEditor.getState().world === doc) useEditor.getState().setPictureState('fresh');
  }, []);

  // Every change is kept for this visit straight away. The picture for My Worlds follows once things settle.
  useEffect(() => {
    if (!world || world.id !== id || pictureState !== 'stale') return;
    keepWorld(world);
    // Hold off while something is mid-drag: taking a picture would interrupt it.
    const attempt = () => { if (tools.current?.busy) timer = setTimeout(attempt, 400); else void picture(); };
    let timer = setTimeout(attempt, 1200);
    return () => clearTimeout(timer);
  }, [world, id, pictureState, picture]);

  useEffect(() => close, [close]);
  const downloadNow = useCallback(() => { const w = useEditor.getState().world; if (w) { keepWorld(w); downloadWorld(w); } }, []);

  const toggleGrid = useCallback(() => {
    const w = useEditor.getState().world;
    if (w) editEnvironment('grid', { grid: { ...w.environment.grid, visible: !w.environment.grid.visible } });
  }, [editEnvironment]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      // Text fields keep every key, including their own undo. Menus and sliders keep only the plain keys they use.
      const typing = target.closest('input:not([type=checkbox], [type=color], [type=range]), textarea, dialog');
      const control = target.closest('select') || (target.closest('input[type=range]') && /^(arrow|page|home|end)/i.test(e.key));
      const key = e.key.toLowerCase();
      if (e.metaKey || e.ctrlKey) {
        if (key === 's') { e.preventDefault(); downloadNow(); }
        else if (typing) return;
        else if (key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
        else if (key === 'y') { e.preventDefault(); redo(); }
        else if (key === 'd') { e.preventDefault(); duplicate(); }
        else if (key === 'a') { e.preventDefault(); select(useEditor.getState().world?.objects.filter((o) => o.visible !== false).map((o) => o.id) ?? []); }
        return;
      }
      if (typing || control || e.altKey || (key.length === 1 && !usePreferences.getState().letterKeys)) return;
      const actions: Record<string, () => void> = { q: () => engine.current?.orbitBy(-45), e: () => engine.current?.orbitBy(45), f: () => { if (!tools.current?.focus()) engine.current?.resetCamera(); }, g: toggleGrid,
        v: () => setTool('select'), m: () => setTool('move'), s: () => setTool('scale'), t: () => tools.current?.turn(),
        r: () => { if (useEditor.getState().placing) tools.current?.turn(); else setTool('rotate'); },
        delete: remove, backspace: remove, escape: () => { const s = useEditor.getState(); if (s.placing) setPlacing(null); else if (s.linking) s.setLinking(null); else select([]); },
        ...(useEditor.getState().selection.length > 0 && {
          arrowleft: () => tools.current?.nudge(-1, 0), arrowright: () => tools.current?.nudge(1, 0), arrowup: () => tools.current?.nudge(0, 1), arrowdown: () => tools.current?.nudge(0, -1),
          pageup: () => tools.current?.nudge(0, 0, 1), pagedown: () => tools.current?.nudge(0, 0, -1),
        }), '+': () => engine.current?.zoomBy(0.8), '=': () => engine.current?.zoomBy(0.8), '-': () => engine.current?.zoomBy(1.25) };
      if (actions[key]) { e.preventDefault(); actions[key](); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [downloadNow, undo, redo, toggleGrid, setTool, setPlacing, select, duplicate, remove]);

  const background = world?.environment.background ?? '#68002c';
  const theme = useMemo(() => panelTheme(background), [background]);
  // Focus moves to the button that brings the panel back.
  const closed = (side: string) => requestAnimationFrame(() => document.querySelector<HTMLElement>(`.opener--${side}`)?.focus());
  // Two panels only fit side by side on a wide screen. Turning a tablet can change that.
  useEffect(() => { if (compact) setPanels((p) => (p.left && p.right ? { left: false, right: false } : p)); }, [compact]);
  const closeLeft = useCallback(() => { setPanels((p) => ({ ...p, left: false })); closed('left'); }, []);
  const closeRight = useCallback(() => { setPanels((p) => ({ ...p, right: false })); closed('right'); }, []);
  const show = (side: 'left' | 'right') => setPanels(compact ? { left: side === 'left', right: side === 'right' } : (p) => ({ ...p, [side]: true }));

  const onReady = useCallback((e: RoomEngine | null) => {
    engine.current = e;
    tools.current?.dispose();
    tools.current = e && new EditorTools(e);
    // First thumbnail for a brand-new world, before any edits.
    if (e) setTimeout(async () => { const s = useEditor.getState(); if (engine.current === e && s.world && s.pictureState === 'fresh') keepWorld(s.world, await e.snapshot(800, 600).catch(() => null)); }, 700);
  }, []);

  const closeForPlacing = useCallback(() => { if (compact) setPanels({ left: false, right: false }); }, [compact]);
  const getTools = useCallback(() => tools.current, []);
  const getEngine = useCallback(() => engine.current, []);

  const leave = async (to: string) => { if (useEditor.getState().pictureState !== 'fresh') await picture(); navigate(to, { viewTransition: true }); };

  if (problem) return (
    <main className="editor editor--message"><h1>This world is gone</h1><p>{problem}</p><div className="dialog__actions"><Link viewTransition className="button button--main soft" to="/worlds">Go to My Worlds</Link></div></main>
  );
  if (!world || world.id !== id) return <main className="editor"><Loading label="Opening your world" /></main>;

  const chosen = world.objects.filter((o) => selection.includes(o.id));
  const item = placing && getAsset(placing.assetId);
  const handleTools = TOOLS.map(([icon, name, id, key]) => <button key={id} aria-label={name} data-tip={`${name} (${key})`} aria-pressed={tool === id} onClick={() => setTool(id)}><Icon name={icon} /></button>);

  return (
    <main className="editor" style={theme}>
      <header className="topbar">
        <div className="topbar__side">
          <button className="topbar__back" onClick={() => void leave('/worlds')} aria-label="Back to website" title="Back to website"><Icon name="back" /><span>Website</span></button>
          <input className="topbar__name" aria-label="World name" value={world.name} maxLength={60} onChange={(e) => edit('name', (w) => ({ ...w, name: e.target.value }))} onBlur={(e) => { if (!e.target.value.trim()) edit('name', (w) => ({ ...w, name: 'Untitled world' })); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
          <button className="icon-button" aria-label="Editor settings" title="Editor settings" onClick={() => setSettings(true)}><Icon name="settings" /></button>
        </div>
        <div className="mode soft" role="group" aria-label="Mode"><button aria-pressed="true" aria-label="Edit"><Icon name="edit" size={16} /><span>Edit</span></button><button aria-pressed="false" aria-label="Play" onClick={() => void leave(`/play/${world.id}`)}><Icon name="play" size={16} /><span>Play</span></button></div>
        <div className="topbar__side topbar__side--end">
          <button className="icon-button" aria-label="Undo" title="Undo" disabled={!past.length} onClick={undo}><Icon name="undo" /></button>
          <button className="icon-button" aria-label="Redo" title="Redo" disabled={!future.length} onClick={redo}><Icon name="redo" /></button>
          <button className="button button--main button--small soft topbar__save" title="Download this world (⌘S)" aria-label="Download this world" onClick={downloadNow}><Icon name="download" size={18} /><span>Download</span></button>
        </div>
      </header>

      <h1 className="sr-only">Editing {world.name}</h1>
      <EditorFeedback engine={getEngine} />
      <div className="stage" tabIndex={-1}>
        <RoomView world={world} quality={quality} reducedMotion={reducedMotion} onReady={onReady} label={`3D view of ${world.name}. Click to select, drag to turn the room, or press Q and E.`} inset={compact ? 0 : (panels.left ? PANEL_SPACE : 0) + (panels.right ? PANEL_SPACE : 0)} insetBottom={!compact ? 64 : sideways ? (panels.left || panels.right ? 0 : 64) : panels.left || (panels.right && !linking) ? window.innerHeight * 0.54 : 120} />
        {panels.left && <ObjectLibrary onClose={closeLeft} onPick={closeForPlacing} />}
        {panels.right && !(compact && linking) && (chosen.length ? <ObjectInspector objects={chosen} tools={getTools} onClose={closeRight} /> : <RoomInspector world={world} onClose={closeRight} />)}
        {item && <div className="placing" role="status"><span><strong>{item.name}</strong> {compact ? 'Tap where it should go.' : `Click to place it.${item.mount === 'floor' ? ' R turns it.' : ''} Hold Shift to place several.`}</span><button className="icon-button" aria-label="Stop placing" title="Stop placing (Esc)" onClick={() => setPlacing(null)}><Icon name="close" /></button></div>}
        {linking && <div className="placing" role="status"><span>{compact ? 'Tap' : 'Click'} the object this should act on.</span><button className="icon-button" aria-label="Stop choosing" title="Stop choosing (Esc)" onClick={() => useEditor.getState().setLinking(null)}><Icon name="close" /></button></div>}
        {!panels.left && !(compact && panels.right) && <button className="opener opener--left soft" onClick={() => show('left')}><Icon name="plus" /><span>Things</span></button>}
        {!panels.right && !(compact && panels.left) && <button className="opener opener--right soft" onClick={() => show('right')}><Icon name={chosen.length ? 'settings' : 'room'} /><span>{chosen.length ? 'Details' : 'Room'}</span></button>}

        {!(compact && (panels.left || panels.right)) && (
          <div className="dock soft" role="toolbar" aria-label="Tools">
            {!compact && <>
              {handleTools}
              <button aria-label="Snap to grid" data-tip="Snap to grid" aria-pressed={snap} onClick={() => setSnap(!snap)}><Icon name="snap" /></button>
              <i />
              <button aria-label="Walls" data-tip="Walls" aria-pressed={world.environment.showWalls} onClick={() => editEnvironment('walls', { showWalls: !world.environment.showWalls })}><Icon name="walls" /></button>
              <button aria-label="Grid" data-tip="Grid (G)" aria-pressed={world.environment.grid.visible} onClick={toggleGrid}><Icon name="grid" /></button>
              <i />
            </>}
            {compact && chosen.length > 0 ? <>
              {handleTools.slice(1)}
              <i />
              <button aria-label="Quarter turn" onClick={() => tools.current?.turn()}><Icon name="turn" /></button>
              <button aria-label="Duplicate" onClick={duplicate}><Icon name="copy" /></button>
              <button aria-label="Delete" onClick={remove}><Icon name="trash" /></button>
            </> : <>
            <button aria-label="Turn left" data-tip="Turn left (Q)" onClick={() => engine.current?.orbitBy(-45)}><Icon name="orbitLeft" /></button>
            <button aria-label="Turn right" data-tip="Turn right (E)" onClick={() => engine.current?.orbitBy(45)}><Icon name="orbitRight" /></button>
            <button aria-label="Zoom out" data-tip="Zoom out (−)" onClick={() => engine.current?.zoomBy(1.25)}><Icon name="minus" /></button>
            <button aria-label="Zoom in" data-tip="Zoom in (+)" onClick={() => engine.current?.zoomBy(0.8)}><Icon name="plus" /></button>
            <button aria-label="Reset camera" data-tip="Reset camera (F)" onClick={() => engine.current?.resetCamera()}><Icon name="frame" /></button>
            {compact && <button aria-label="Editor settings" onClick={() => setSettings(true)}><Icon name="settings" /></button>}
            </>}
          </div>
        )}
      </div>
      {settings && <EditorSettings onClose={() => setSettings(false)} onDownload={downloadNow} onPicture={() => void engine.current?.snapshot(1920, 1440, 'image/png').then((b) => { if (b) download(b, world.name, 'png'); })} />}
    </main>
  );
}
