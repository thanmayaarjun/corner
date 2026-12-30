import { Link } from 'react-router-dom';
import { worldThumbnail, type SampleWorld } from '@/shared/data/samples';

/** The room's own background colour runs behind the caption, so each card is a little stage. */
export function WorldCard({ sample, large = false }: { sample: SampleWorld; large?: boolean }) {
  const { world, category, blurb } = sample;
  return (
    <article className={`world ${large ? 'world--large' : ''}`}>
      <Link viewTransition className="world__view soft" to={`/play/${world.id}`} style={{ background: world.environment.background }} aria-label={`View ${world.name}`}>
        <img src={worldThumbnail(world.id)} alt="" width={1200} height={900} loading="lazy" />
        <span className="world__go">View</span>
      </Link>
      <div className="world__text">
        <h3><Link viewTransition to={`/play/${world.id}`}>{world.name}</Link></h3>
        <p className="world__meta"><span>{category}</span><span>{world.objects.length} objects</span></p>
        <p className="world__blurb">{blurb}</p>
        <Link viewTransition className="world__remix" to={`/editor/new?from=${world.id}`}>Remix it</Link>
      </div>
    </article>
  );
}
