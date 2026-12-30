import { useState } from 'react';
import { Link, useRouteError } from 'react-router-dom';
import { hasUnkeptWork, listProjects } from '@/shared/storage/projects';
import { downloadWorldById } from '@/shared/storage/worldFile';
import '@/shared/styles/base.css';

/** Worlds live in memory, so a crash must offer them back before anything reloads. */
export function ErrorPage() {
  console.error(useRouteError());
  const [unkept, setUnkept] = useState(hasUnkeptWork);
  const worlds = listProjects(), offline = !navigator.onLine;
  return (
    <main className="error-page">
      <h1>{offline ? 'You’re offline' : 'Something broke on this page'}</h1>
      <p>{offline ? 'Connect to the internet, then try again.' : 'Going back to the homepage usually fixes it.'}{unkept && ' Your worlds are still here for now. Download them before you reload.'}</p>
      {unkept && <ul className="dialog__actions">{worlds.map((w) => <li key={w.id}><button className="button soft" onClick={() => { downloadWorldById(w.id); setUnkept(hasUnkeptWork()); }}>Download {w.name}</button></li>)}</ul>}
      <div className="dialog__actions"><Link viewTransition className="button button--main soft" to="/">Homepage</Link><button className="button button--plain soft" onClick={() => location.reload()}>Reload</button></div>
    </main>
  );
}
