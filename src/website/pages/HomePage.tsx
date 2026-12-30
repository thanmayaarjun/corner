import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wordmark } from '@/shared/components/Wordmark';
import { useTitle } from '@/shared/hooks';
import { HeroRoom, HOURS, OPENING_HOUR } from '../components/HeroRoom';

/** Left %, top %, size in pixels. */
const STARS = [[7, 16, 4], [15, 44, 3], [21, 9, 3], [11, 72, 3], [30, 26, 2], [88, 30, 4], [80, 12, 3], [93, 58, 3], [72, 22, 2], [84, 78, 2], [5, 90, 2], [95, 88, 3]];

/** One screen: the room, the name, and the way in. */
export function Component() {
  useTitle();
  const [hour, setHour] = useState(OPENING_HOUR);
  return (
    <div className="landing" data-dark={hour.dark} data-hour={hour.id} style={{ background: hour.background }}>
      {hour.id === 'night' && <svg className="landing__stars" aria-hidden="true" shapeRendering="crispEdges">{STARS.map(([x, y, s]) => <svg key={`${x}-${y}`} x={`${x}%`} y={`${y}%`} width={s * 5} height={s * 5} viewBox="0 0 5 5"><path d="M2 0h1v2h2v1H3v2H2V3H0V2h2z" fill="currentColor" /></svg>)}</svg>}
      <fieldset className="hours stepped"><legend className="sr-only">Time of day in the room</legend>
        {HOURS.map((h) => <label key={h.id}><input type="radio" name="hour" checked={h === hour} onChange={() => setHour(h)} /><span>{h.name}</span></label>)}
      </fieldset>
      <HeroRoom hour={hour} />
      <h1><Wordmark height={84} /></h1>
      <p>Build a tiny world and walk around inside.</p>
      <div className="landing__actions"><Link className="button button--main button--large stepped" to="/start">Start building</Link><Link className="button button--quiet button--large stepped" to="/explore">Explore worlds</Link></div>
      <nav className="landing__links" aria-label="More"><Link to="/worlds">My Worlds</Link><Link to="/settings">Settings</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/accessibility">Accessibility</Link></nav>
    </div>
  );
}
