import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/shared/components/Icon';
import { assetThumbnail } from '@/shared/data/samples';
import { ASSET_CATEGORIES, ASSETS } from '../objects/registry';
import { FURNITURE_GROUPS, type AssetCategory, type FurnitureGroup } from '../objects/types';
import { useEditor } from './editorStore';

/** Searchable catalogue. Click a thing to pick it up, or drag it straight into the room. */
export const ObjectLibrary = memo(function ObjectLibrary({ onClose, onPick }: { onClose: () => void; onPick: () => void }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AssetCategory | 'All'>('All');
  const [group, setGroup] = useState<FurnitureGroup | null>(null);
  const picked = useEditor((s) => s.placing?.assetId);
  const { setPlacing, addObject } = useEditor.getState();
  /** The one object Tab stops at; arrow keys reach the rest. */
  const [stop, setStop] = useState('');
  const press = useRef<{ id: string; x: number; y: number } | null>(null);
  const [tip, setTip] = useState<{ name: string; x: number; y: number }>();
  const q = useDeferredValue(query.trim().toLowerCase());
  const results = useMemo(() => ASSETS.filter((a) => (category === 'All' || a.category === category) && (category !== 'Furniture' || !group || a.group === group) && q.split(/\s+/).every((word) => `${a.name} ${a.tags} ${a.category} ${a.group ?? ''}`.toLowerCase().includes(word))), [q, category, group]);
  // A new list starts at its top, not wherever the last one was scrolled to.
  const things = useRef<HTMLDivElement>(null);
  useEffect(() => { things.current?.scrollTo(0, 0); }, [results]);

  const at = Math.max(0, results.findIndex((a) => a.id === stop));
  const onArrow = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const things = [...e.currentTarget.querySelectorAll<HTMLElement>('.thing')], columns = things.findIndex((t) => t.offsetTop > things[0].offsetTop);
    const from = things.indexOf(document.activeElement as HTMLElement), row = columns < 0 ? things.length : columns;
    const to = ({ ArrowRight: from + 1, ArrowLeft: from - 1, ArrowDown: from + row, ArrowUp: from - row, Home: 0, End: things.length - 1 } as Record<string, number>)[e.key];
    if (from < 0 || to === undefined) return;
    // Otherwise the arrows would move the selected object instead.
    e.preventDefault(); e.stopPropagation();
    things[to]?.focus();
  };

  return (
    <aside className="panel panel--left soft" aria-label="Things">
      <header className="panel__head"><h2>Things</h2><button className="icon-button" aria-label="Close things panel" onClick={onClose}><Icon name="close" /></button></header>
      <div className="search">
        <Icon name="search" size={18} />
        <input aria-label="Search things" placeholder="Search things" value={query} onChange={(e) => setQuery(e.target.value)} />
        {query && <button aria-label="Clear search" onClick={() => setQuery('')}><Icon name="close" size={16} /></button>}
      </div>
      <div className="chips" role="group" aria-label="Category">
        {(['All', ...ASSET_CATEGORIES] as const).map((c) => <button key={c} aria-pressed={category === c} onClick={() => { setCategory(c); setGroup(null); }}>{c}</button>)}
      </div>
      {category === 'Furniture' && <div className="chips chips--groups" role="group" aria-label="Kind of furniture">
        {FURNITURE_GROUPS.map((g) => <button key={g} aria-pressed={group === g} onClick={() => setGroup(group === g ? null : g)}>{g}</button>)}
      </div>}
      <p className="sr-only" role="status">{q || category !== 'All' ? `${results.length} things` : ''}</p>
      <div ref={things} className="things" role="group" aria-label="Things. Use the arrow keys to look around and Enter to add one." onScroll={() => setTip(undefined)} onKeyDown={onArrow}>
        {results.map((a, i) => (
          <button key={a.id} className="thing" aria-label={a.name} tabIndex={i === at ? 0 : -1} onFocus={() => setStop(a.id)} aria-pressed={picked === a.id} onClick={(e) => {
              setTip(undefined);
              // Keyboard users can't point, so the object goes to the middle of the room.
              if (e.detail === 0) addObject(a.id, a.mount === 'wall' ? [0, a.grounded ? 0 : 24, -48] : [0, 0, 0], [0, 0, 0]);
              else if (picked === a.id) setPlacing(null);
              else { setPlacing({ assetId: a.id, dragged: false }); onPick(); }
            }}
            onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button === 0) press.current = { id: a.id, x: e.clientX, y: e.clientY }; }}
            onPointerMove={(e) => { const p = press.current; if (p && e.buttons === 1 && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) { press.current = null; setTip(undefined); setPlacing({ assetId: p.id, dragged: true }); } }}
            onPointerUp={() => { press.current = null; }}
            onPointerEnter={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setTip({ name: a.name, x: r.left + r.width / 2, y: r.top }); }}
            onPointerLeave={(e) => { setTip(undefined); const p = press.current; if (p && e.buttons === 1) setPlacing({ assetId: p.id, dragged: true }); press.current = null; }}>
            <img src={assetThumbnail(a.id)} alt="" width={64} height={64} loading="lazy" draggable={false} />
          </button>
        ))}
        {!results.length && <p className="things__none">Nothing called “{query}” yet. Try “lamp”, “rug” or “plant”.</p>}
      </div>
      {tip && createPortal(<span className="tip" style={{ left: tip.x, top: tip.y }}>{tip.name}</span>, document.body)}
    </aside>
  );
});
