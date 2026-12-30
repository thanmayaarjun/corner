import { Link } from 'react-router-dom';
import { OPTIONAL_SCRIPTS } from './consent';
import { useConsent } from './useConsent';

/** Yes and no look the same and take one click each. Closing it isn't an option, because silence isn't consent. */
export function ConsentBanner() {
  const { asking, choose } = useConsent();
  if (!asking) return null;
  return (
    <section className="consent" aria-label="Cookie choices">
      <div><h2>May we use optional cookies?</h2><p>{OPTIONAL_SCRIPTS.map((s) => s.purpose).join(' ')} The site works the same either way. <Link viewTransition to="/privacy">Privacy Policy</Link></p></div>
      <div className="consent__actions"><button className="button button--plain soft" onClick={() => choose([])}>No, thanks</button><button className="button button--plain soft" onClick={() => choose(OPTIONAL_SCRIPTS.map((s) => s.id))}>Yes, allow</button><Link viewTransition className="consent__more" to="/settings#privacy">Choose one by one</Link></div>
    </section>
  );
}

/** The same choices in Settings, where they can be changed at any time. */
export function ConsentFields() {
  const { consent, needsReload, choose } = useConsent();
  const allowed = consent?.allowed ?? [];
  if (!OPTIONAL_SCRIPTS.length) return <p>This site has no tracking, ads or optional cookies, so there is nothing to switch off. If that changes, it will ask you first.</p>;
  return (
    <>
      {OPTIONAL_SCRIPTS.map((s) => <label key={s.id} className="check"><input type="checkbox" checked={allowed.includes(s.id)} onChange={(e) => choose(e.target.checked ? [...allowed, s.id] : allowed.filter((x) => x !== s.id))} /><span>{s.name}<small>{s.purpose} From {s.provider}.</small></span></label>)}
      {needsReload && <p role="status">Switched off. It stops fully once you reload the page. Download any worlds you want to keep first.</p>}
    </>
  );
}
