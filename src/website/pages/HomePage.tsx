import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wordmark } from '@/shared/components/Wordmark';
import { useTitle } from '@/shared/hooks';
import { glide } from '@/shared/utilities/glide';
import { Ombre } from '../components/Ombre';
import { HeroRoom, HOURS, OPENING_HOUR } from '../components/HeroRoom';

/** One screen: the room, the name, and the way in. */
export function Component() {
  useTitle();
  const [hour, setHour] = useState(OPENING_HOUR);
  return (
    <div className="landing" data-dark={hour.dark} data-hour={hour.id} style={{ backgroundColor: hour.background }}>
      <Ombre hour={hour.id} />
      <fieldset className="hours soft"><legend className="sr-only">Time of day in the room</legend>
        {HOURS.map((h) => <label key={h.id}><input type="radio" name="hour" checked={h === hour} onChange={() => glide(() => setHour(h))} /><span>{h.name}</span></label>)}
      </fieldset>
      <HeroRoom hour={hour} />
      <div className="landing__card">
        <h1><Wordmark height={84} /></h1>
        <p>Build a tiny world and walk around inside.</p>
        <div className="landing__actions"><Link viewTransition className="button button--main button--large soft" to="/start">Start building</Link><Link viewTransition className="button button--quiet button--large soft" to="/explore">Explore worlds</Link></div>
        <nav className="landing__links" aria-label="More"><Link viewTransition to="/worlds">My Worlds</Link><Link viewTransition to="/settings">Settings</Link><Link viewTransition to="/privacy">Privacy</Link><Link viewTransition to="/terms">Terms</Link><Link viewTransition to="/accessibility">Accessibility</Link></nav>
      </div>
    </div>
  );
}
