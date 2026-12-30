import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { World } from '@/shared/types/world';
import { RoomEngine, type EngineOptions } from './RoomEngine';

interface Props extends EngineOptions {
  world: World;
  label: string;
  onReady?: (engine: RoomEngine | null) => void;
}

/** React wrapper around RoomEngine. Safe under StrictMode's double mount. */
export default function RoomView({ world, label, onReady, quality = 'auto', showcase, reducedMotion, transparent, play, inset = 0, insetBottom = 0 }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<RoomEngine | null>(null);
  const [failed, setFailed] = useState(false);
  /** Goes up when the graphics driver drops the view, which starts a new one. */
  const [attempt, setAttempt] = useState(0);

  const start = useEffectEvent(() => {
    const e = new RoomEngine(host.current!, { quality, showcase, reducedMotion, transparent, play, inset, insetBottom, onLost: () => { if (attempt < 3) setTimeout(() => setAttempt(attempt + 1), 300); else setFailed(true); } });
    e.setWorld(world);
    return e;
  });
  const ready = useEffectEvent((e: RoomEngine | null) => onReady?.(e));

  useEffect(() => {
    let e: RoomEngine;
    try {
      e = start();
    } catch (error) {
      console.error('Could not start the 3D view', error);
      setFailed(true);
      return;
    }
    engine.current = e;
    ready(e);
    return () => { ready(null); engine.current = null; e.dispose(); };
  }, [attempt]);

  useEffect(() => { engine.current?.setWorld(world); }, [world]);
  useEffect(() => { engine.current?.setQuality(quality); }, [quality]);
  useEffect(() => { engine.current?.setInsets(inset, insetBottom); }, [inset, insetBottom]);
  useEffect(() => { engine.current?.canvas.setAttribute('aria-label', label); }, [label]);

  return (
    <div ref={host} className="room-view">
      {failed && <div className="room-view__error" role="alert"><p>The 3D view couldn’t start. Check that WebGL and hardware acceleration are turned on in this browser.</p><button className="button soft" onClick={() => { setFailed(false); setAttempt((a) => a + 1); }}>Try again</button></div>}
    </div>
  );
}
