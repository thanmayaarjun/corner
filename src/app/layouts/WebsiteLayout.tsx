import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router-dom';
import { Icon } from '@/shared/components/Icon';
import { Wordmark } from '@/shared/components/Wordmark';
import { ConsentBanner } from '@/shared/consent/ConsentBanner';
import { LEGAL } from '@/shared/data/legal';
import { Backdrop } from '@/website/components/Backdrop';
import '@/website/styles/website.css';

const LINKS = [['/', 'Home'], ['/explore', 'Explore'], ['/worlds', 'My Worlds']] as const;

export function WebsiteLayout() {
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  // The homepage and the steps into the editor fill the screen and carry their own links.
  const bare = pathname === '/' || pathname.startsWith('/start');
  const busy = useNavigation().state !== 'idle';
  const content = useRef<HTMLElement>(null), shown = useRef(pathname);
  const [arrived, setArrived] = useState('');
  useEffect(() => {
    setMenu(false);
    if (shown.current === pathname) return;
    shown.current = pathname;
    // A page change without a reload is silent, so say where we are and start reading from the top.
    setArrived(document.title);
    content.current?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <div className="site">
      {!bare && <Backdrop still />}
      {!bare && <><a className="skip" href="#content">Skip to content</a>
      <header className="nav">
        <Link viewTransition className="nav__logo" to="/" aria-label="corner home"><Wordmark height={22} /></Link>
        <button className="icon-button nav__toggle" aria-expanded={menu} aria-controls="nav-links" aria-label="Menu" onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'} /></button>
        <nav id="nav-links" className="nav__links" data-open={menu} aria-label="Main">
          {LINKS.map(([to, label]) => <NavLink viewTransition key={to} to={to} end={to === '/'}>{label}</NavLink>)}
          <NavLink viewTransition to="/settings"><Icon name="settings" size={18} />Settings</NavLink>
        </nav>
        <Link viewTransition className="button button--main button--small soft nav__create" to="/start">Create</Link>
      </header></>}
      {busy && <div className="nav__busy" role="progressbar" aria-label="Loading page" />}
      <p className="sr-only" role="status">{arrived}</p>
      <main id="content" ref={content} tabIndex={-1}><Outlet /></main>
      {!bare && <footer className="footer">
        <Wordmark height={30} />
        <nav aria-label="Footer"><Link viewTransition to="/explore">Explore</Link><Link viewTransition to="/worlds">My Worlds</Link><Link viewTransition to="/privacy">Privacy</Link><Link viewTransition to="/terms">Terms</Link><Link viewTransition to="/accessibility">Accessibility</Link><Link viewTransition to="/settings#privacy">Privacy choices</Link><a href="/licenses.txt" target="_blank" rel="noopener">Licenses<span className="sr-only"> (opens in a new tab)</span></a></nav>
        <div className="footer__notes"><p>No accounts, nothing saved. Download a world to keep it.</p><p>© {LEGAL.since} {LEGAL.operator || 'corner'}. All rights reserved.</p></div>
      </footer>}
      <ConsentBanner />
      <ScrollRestoration />
    </div>
  );
}
