import { useSearchParams } from 'react-router-dom';
import { Icon } from '@/shared/components/Icon';
import { CATEGORIES, SAMPLES, type SampleWorld } from '@/shared/data/samples';
import { useTitle } from '@/shared/hooks';
import { WorldCard } from '../components/WorldCard';

const LEAD = ['toadstool-hollow', 'pocket-change', 'train-loft', 'ember-den', 'five-switches'].map((id) => `sample-${id}`);
const rank = (s: SampleWorld) => (LEAD.includes(s.world.id) ? LEAD.indexOf(s.world.id) : LEAD.length);
const ORDERS = {
  Featured: (a, b) => rank(a) - rank(b),
  'A to Z': (a, b) => a.world.name.localeCompare(b.world.name),
  'Most objects': (a, b) => b.world.objects.length - a.world.objects.length,
} satisfies Record<string, (a: SampleWorld, b: SampleWorld) => number>;
type Order = keyof typeof ORDERS;

export function Component() {
  useTitle('Explore');
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '', category = params.get('category') ?? '';
  const order = (params.get('sort') ?? 'Featured') as Order;
  const update = (key: string, value: string) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true, preventScrollReset: true });
  const words = query.toLowerCase().split(/\s+/);
  const results = [...SAMPLES].sort(ORDERS[order] ?? ORDERS.Featured).filter((s) => (!category || s.category === category) && words.every((w) => `${s.world.name} ${s.blurb} ${s.category} ${s.world.objects.map((o) => o.assetId).join(' ')}`.toLowerCase().includes(w)));
  const browsing = !query && !category;

  return (
    <div className="page">
      <header className="page__head"><h1>Explore</h1>
        <label className="page__search"><Icon name="search" /><span className="sr-only">Search worlds</span><input type="search" placeholder="Search worlds, or things inside them" value={query} onChange={(e) => update('q', e.target.value)} /></label>
      </header>
      <div className="filters">
        <div className="tabs" role="group" aria-label="Order">{(Object.keys(ORDERS) as Order[]).map((o) => <button key={o} aria-pressed={o === order} onClick={() => update('sort', o === 'Featured' ? '' : o)}>{o}</button>)}</div>
        <label className="filters__category"><span>Category</span><select className="input" value={category} onChange={(e) => update('category', e.target.value)}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <h2 className="sr-only">Worlds</h2>
      <p className="sr-only" role="status">{results.length} worlds</p>
      {results.length
        ? <div className={browsing ? 'grid grid--lead' : 'grid'}>{results.map((s, i) => <WorldCard key={s.world.id} sample={s} large={browsing && i === 0} />)}</div>
        : <div className="empty"><h2>No worlds match that</h2><p>Try a thing you’d find in a room, like “cat” or “train”.</p><button className="button stepped" onClick={() => setParams({}, { replace: true })}>Clear search</button></div>}
    </div>
  );
}
