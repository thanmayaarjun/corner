import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loading } from '@/shared/components/Loading';
import { createWorld } from '@/shared/storage/projects';
import '../styles/editor.css';

/** Creates the world, then hands over to /editor/:id so going back never makes a second one. */
export function Component() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const get = (k: string) => params.get(k) ?? undefined;
    navigate(`/editor/${createWorld({ from: get('from'), name: get('name'), themeId: get('theme') }).id}`, { replace: true });
  }, [navigate, params]);
  return <main className="editor"><Loading label="Making your world" /></main>;
}
