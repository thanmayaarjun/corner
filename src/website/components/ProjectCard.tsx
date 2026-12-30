import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/Icon';
import { useBlobUrl } from '@/shared/hooks';
import type { ProjectSummary } from '@/shared/storage/projects';
import { timeAgo } from '@/shared/utilities/time';

export function ProjectCard({ project: p, onRename, onDuplicate, onDownload, onDelete }: { project: ProjectSummary; onRename?: () => void; onDuplicate?: () => void; onDownload?: () => void; onDelete?: () => void }) {
  const url = useBlobUrl(p.thumbnail);
  const image = url ? <img src={url} alt="" width={800} height={600} /> : <span className="world__blank" />;
  return (
    <article className="world">
      <Link viewTransition className="world__view soft" to={`/editor/${p.id}`} style={{ background: p.background }} aria-label={`Edit ${p.name}`}>{image}<span className="world__go">Edit</span></Link>
      <div className="world__text">
        <h3>{p.name}</h3>
        <p className="world__meta"><span>Edited {timeAgo(p.modifiedAt)}</span><span>{p.objectCount} {p.objectCount === 1 ? 'object' : 'objects'}</span></p>
        <div className="world__actions">
          <Link viewTransition className="button button--small soft" to={`/editor/${p.id}`}>Edit</Link><Link viewTransition className="button button--small button--plain soft" to={`/play/${p.id}`}>Play</Link>
          {onRename && <button className="icon-button" aria-label={`Rename ${p.name}`} title="Rename" onClick={onRename}><Icon name="edit" /></button>}
          {onDuplicate && <button className="icon-button" aria-label={`Duplicate ${p.name}`} title="Duplicate" onClick={onDuplicate}><Icon name="copy" /></button>}
          {onDownload && <button className="icon-button" aria-label={`Download ${p.name}`} title="Download" onClick={onDownload}><Icon name="download" /></button>}
          {onDelete && <button className="icon-button" aria-label={`Delete ${p.name}`} title="Delete" onClick={onDelete}><Icon name="trash" /></button>}
        </div>
      </div>
    </article>
  );
}
