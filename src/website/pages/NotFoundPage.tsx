import { Link } from 'react-router-dom';
import { assetThumbnail } from '@/shared/data/samples';
import { useTitle } from '@/shared/hooks';
export function Component() {
  useTitle('Page not found');
  return <div className="page"><div className="empty empty--art"><img src={assetThumbnail('door-arch')} alt="" width={160} height={160} /><h1>This door doesn’t go anywhere</h1><p>The page may have moved, or the address has a typo.</p><Link viewTransition className="button button--main soft" to="/">Back to the homepage</Link></div></div>;
}
