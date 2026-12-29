import { useState } from 'react';
import { Link } from 'react-router-dom';
import { assetThumbnail, getSample, worldThumbnail, type SampleWorld } from '@/shared/data/samples';
import { useTitle } from '@/shared/hooks';
import { HeroRoom, HOURS, OPENING_HOUR } from '../components/HeroRoom';
import { WorldCard } from '../components/WorldCard';

const pick = (...ids: string[]) => ids.map((id) => getSample(`sample-${id}`)!);
const FEATURED = pick('toadstool-hollow', 'train-loft', 'ember-den');
const COZY = pick('midnight-study', 'clover-bedroom', 'copper-kitchen');
const CURIOUS = pick('pocket-change', 'five-switches', 'mosswater');
const SHELF = ['lamp-mushroom', 'sofa-loveseat', 'plant-monstera', 'bed-car', 'jukebox', 'record-player', 'cat-tree', 'bookcase-ladder', 'door-arch', 'tree-blossom', 'chest', 'desk-gaming', 'chair-cat', 'pizza-oven', 'teleporter', 'piano-grand', 'claw-machine', 'chair-egg', 'drum-kit', 'glow-crystal', 'bathtub-claw', 'plant-bonsai', 'bed-mushroom', 'throne'];

const Row = ({ sample: { world, category } }: { sample: SampleWorld }) => (
  <li><Link className="mini" to={`/play/${world.id}`}><img className="stepped" src={worldThumbnail(world.id)} alt="" width={132} height={99} loading="lazy" /><span><strong>{world.name}</strong><small>{category}</small></span></Link></li>
);

export function Component() {
  useTitle();
  const [hour, setHour] = useState(OPENING_HOUR);
  return (
    <>
      <section className="hero" data-dark={hour.dark} style={{ background: hour.background }}>
        <HeroRoom hour={hour} />
        <div className="hero__copy">
          <h1>A world of your own.</h1>
          <p>Build tiny worlds, turn them into games, and walk around inside. No sign-up needed.</p>
          <div className="hero__actions"><Link className="button button--main button--large stepped" to="/editor/new">Start Creating</Link><Link className="button button--quiet button--large stepped" to="/explore">Explore Worlds</Link></div>
        </div>
        <fieldset className="hours stepped"><legend className="sr-only">Time of day in the room</legend>
          {HOURS.map((h) => <label key={h.id}><input type="radio" name="hour" checked={h === hour} onChange={() => setHour(h)} /><span>{h.name}</span></label>)}
        </fieldset>
      </section>

      <section className="section-block">
        <header className="heading"><h2>Worlds to explore</h2><Link to="/explore">See every world</Link></header>
        <div className="featured">{FEATURED.map((s, i) => <WorldCard key={s.world.id} sample={s} large={i === 0} />)}</div>
      </section>

      <section className="shelf">
        <div className="shelf__copy"><h2>Beds, bookcases, toadstools, teleporters.</h2><p>Every object is built from the same little cubes, so anything looks right next to anything else.</p><Link className="button button--main stepped" to="/editor/new">Open the collection</Link></div>
        <ul className="shelf__things" aria-hidden="true">{SHELF.map((id) => <li key={id}><img src={assetThumbnail(id)} alt="" width={128} height={128} loading="lazy" /></li>)}</ul>
      </section>

      <section className="section-block">
        <div className="columns">
          <div><h2>Rooms to settle into</h2><ul className="minis">{COZY.map((s) => <Row key={s.world.id} sample={s} />)}</ul></div>
          <div><h2>Places to play</h2><ul className="minis">{CURIOUS.map((s) => <Row key={s.world.id} sample={s} />)}</ul></div>
        </div>
      </section>

      <section className="finale">
        <img src={worldThumbnail('sample-toadstool-hollow')} alt="" width={1200} height={900} loading="lazy" />
        <div><h2>Your imagination has somewhere to go.</h2><Link className="button button--main button--large stepped" to="/editor/new">Create Your First World</Link></div>
      </section>
    </>
  );
}
