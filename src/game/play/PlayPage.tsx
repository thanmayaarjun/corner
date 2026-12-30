import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '@/shared/components/Icon';
import { Loading } from '@/shared/components/Loading';
import { useMedia, useReducedMotion, useTitle } from '@/shared/hooks';
import { usePreferences } from '@/shared/storage/preferences';
import { loadWorld } from '@/shared/storage/projects';
import type { World } from '@/shared/types/world';
import { panelTheme } from '../editor/panelTheme';
import type { RoomEngine } from '../engine/RoomEngine';
import RoomView from '../engine/RoomView';
import { PlaySession, type PlayView } from './PlaySession';
import '../styles/editor.css';

const CharacterDialog = lazy(() => import('./CharacterDialog'));

const clock = (s: number) => (s < 60 ? `${s} second${s === 1 ? '' : 's'}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

/** Same document, same engine as the editor. A PlaySession brings it to life. */
export function Component() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [world, setWorld] = useState<World>();
  const [problem, setProblem] = useState<string>();
  const [view, setView] = useState<PlayView>();
  const [following, setFollowing] = useState(false);
  const engine = useRef<RoomEngine | null>(null), session = useRef<PlaySession | null>(null);
  const { quality, muted, letterKeys, character, set } = usePreferences(), reducedMotion = useReducedMotion(), touch = useMedia('(pointer: coarse)');
  const sample = id.startsWith('sample-');
  useTitle(world?.name);
  useEffect(() => {
    const found = loadWorld(id);
    setWorld(found); setProblem(found ? undefined : 'Worlds last until you close or reload the tab. If you downloaded this one, open its file from My Worlds.');
  }, [id]);

  const begin = useCallback(() => {
    session.current?.dispose();
    session.current = engine.current && world ? new PlaySession(engine.current, world, { reducedMotion, onChange: setView }) : null;
    setFollowing(false);
    if (import.meta.env.DEV) Object.assign(window, { cornerPlay: session.current });
  }, [world, reducedMotion]);
  const onReady = useCallback((e: RoomEngine | null) => { if (!e) { session.current?.dispose(); session.current = null; } engine.current = e; if (e) begin(); }, [begin]);

  // Using something can take it off the list, along with the keyboard focus.
  const list = useRef<HTMLElement>(null), usedFromList = useRef(false);
  useEffect(() => {
    if (!usedFromList.current) return;
    usedFromList.current = false;
    if (document.activeElement === document.body) list.current?.querySelector('button')?.focus();
  }, [view?.usable]);

  const [dressing, setDressing] = useState(false);
  useEffect(() => { session.current?.dress(character); }, [character]);
  useEffect(() => { session.current?.setPaused(dressing); }, [dressing]);

  const message = view?.message;
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => session.current?.dismiss(), 2500 + message.text.length * 65);
    return () => clearTimeout(timer);
  }, [message]);

  if (problem) return <main className="editor editor--message"><h1>This world is gone</h1><p>{problem}</p><div className="dialog__actions"><Link viewTransition className="button button--main soft" to="/worlds">Go to My Worlds</Link></div></main>;
  if (!world) return <main className="editor"><Loading label="Opening world" /></main>;
  // location.key is "default" on a direct visit, when there is nothing to go back to.
  const exit = () => { if (location.key === 'default') navigate(sample ? '/explore' : '/worlds', { viewTransition: true }); else navigate(-1); };
  const follow = () => { session.current?.setFollowing(!following); setFollowing(!following); };
  const again = () => { begin(); engine.current?.resetCamera(); };
  const useKey = letterKeys ? 'E' : 'Enter';
  const hint = view?.walking ? (touch ? 'Tap the floor to walk. Tap things to use them.' : `Arrow keys or a click to walk. ${useKey} or a click to use things.`) : (touch ? 'Tap things to use them. Drag to look around.' : 'Click things to use them. Drag to look around.');
  return (
    <main className="editor editor--play" style={panelTheme(world.environment.background)}>
      <RoomView play key={world.id} world={world} quality={quality} reducedMotion={reducedMotion} onReady={onReady} label={`${world.name}. ${hint}`} />
      <header className="playbar">
        <button className="button button--small soft" title="Exit" onClick={exit}><Icon name="back" size={18} /><span>Exit</span></button>
        <div className="playbar__end">
          {view && view.total > 0 && <p className="tally soft" aria-live="polite"><span className="sr-only">Collected </span>{view.collected}<span aria-hidden="true"> / </span><span className="sr-only"> of </span>{view.total}</p>}
          {view?.walking && <button className="button button--small soft" aria-pressed={following} title={following ? 'See the whole room' : 'Follow the character'} onClick={follow}><Icon name={following ? 'room' : 'person'} size={18} /><span>{following ? 'Whole room' : 'Follow'}</span></button>}
          {view?.walking && <button className="button button--small soft" aria-haspopup="dialog" title="Change your character" onClick={() => setDressing(true)}><Icon name="shirt" size={18} /><span>Character</span></button>}
          <button className="button button--small soft" title="Start again" onClick={again}><Icon name="restart" size={18} /><span>Start again</span></button>
          <button className="button button--small soft" aria-pressed={!muted} aria-label="Sound" title={muted ? 'Turn sound on' : 'Turn sound off'} onClick={() => set({ muted: !muted })}><Icon name={muted ? 'soundOff' : 'sound'} size={18} /></button>
          {sample
            ? <Link viewTransition className="button button--main button--small soft" to={`/editor/new?from=${world.id}`}>Remix<span> this world</span></Link>
            : <Link viewTransition className="button button--main button--small soft" to={`/editor/${world.id}`} replace><Icon name="edit" size={18} />Edit</Link>}
        </div>
      </header>
      {view && view.usable.length > 0 && <nav ref={list} className="usable soft" aria-label="Things you can use"><h2>Things you can use</h2><ul>{view.usable.map((u) => <li key={u.id}><button onClick={() => { usedFromList.current = true; session.current?.act(u.id); }}>{u.name}</button></li>)}</ul></nav>}
      {view?.started && <h1 className="sr-only">{world.name}</h1>}
      {!view?.started && <footer className="playinfo"><h1>{world.name}</h1>{world.description && <p>{world.description}</p>}<p className="playinfo__hint">{hint}</p></footer>}
      <div className="speech" aria-live="polite">
        {message ? <button key={message.id} className="speech__box soft" title="Close" onClick={() => session.current?.dismiss()}>{message.text}</button>
          : view?.prompt && !view.finished && !touch && <p className="speech__prompt"><kbd>{useKey}</kbd>{view.prompt}</p>}
      </div>
      {view?.finished && <section className="finish soft" role="dialog" aria-label="Finished">
        <h2>{view.finished.text}</h2>
        <p>{clock(view.finished.seconds)}{view.total > 0 && `, ${view.collected} of ${view.total} collected`}</p>
        <div><button className="button button--main soft" autoFocus onClick={again}>Play again</button><button className="button soft" onClick={exit}>Exit</button></div>
      </section>}
      {dressing && <Suspense fallback={null}><CharacterDialog onClose={() => setDressing(false)} /></Suspense>}
    </main>
  );
}
