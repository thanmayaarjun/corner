import { Link, Navigate, useParams } from 'react-router-dom';
import { THEMES } from '@/shared/data/environments';
import { worldThumbnail } from '@/shared/data/samples';
import { useTitle } from '@/shared/hooks';
import { EmptyRoom } from '../components/EmptyRoom';
import { Ombre } from '../components/Ombre';

/** Two quick picks between the homepage and the editor. Every choice is a link, so one click moves on and Back works. */
export function Component() {
  const { room } = useParams();
  useTitle(room ? 'Choose your colors' : 'Choose your room');
  if (room && room !== 'furnished' && room !== 'empty') return <Navigate to="/start" replace />;
  return (
    <div className="start">
      <Ombre hour="night" />
      <Link viewTransition className="start__back button button--small soft" to={room ? '/start' : '/'}>Back</Link>
      <header className="start__label"><p>Step {room ? 2 : 1} of 2</p>
      <h1>{room ? 'Choose your colors' : 'Choose your room'}</h1></header>
      {room ? (
        <ul className="start__colors">{THEMES.map((t) => <li key={t.id}><Link viewTransition className="pick" to={`/editor/new?theme=${t.id}${room === 'empty' ? '&from=empty' : ''}`}><EmptyRoom theme={t} />{t.name}</Link></li>)}</ul>
      ) : (
        <ul className="start__rooms">
          <li><Link viewTransition className="pick" to="/start/furnished"><img src={worldThumbnail('sample-clover-bedroom')} alt="" width={1200} height={900} />Furnished room</Link></li>
          <li><Link viewTransition className="pick" to="/start/empty"><EmptyRoom theme={THEMES[0]} />Empty room</Link></li>
        </ul>
      )}
      <p className="start__note">{room ? 'You can change the colors later.' : 'Nothing is saved online. Download your world to keep it.'}</p>
    </div>
  );
}
