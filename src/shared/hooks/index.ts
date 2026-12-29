import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { listProjects, type ProjectSummary } from '../storage/projects';
import { usePreferences } from '../storage/preferences';

export function useTitle(title?: string) {
  useEffect(() => { document.title = title ? `${title} · corner` : 'corner · A world of your own'; }, [title]);
}

export function useMedia(query: string) {
  return useSyncExternalStore((cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); }, () => matchMedia(query).matches);
}

export function useReducedMotion() {
  const system = useMedia('(prefers-reduced-motion: reduce)');
  return usePreferences((p) => p.motion) === 'reduced' || system;
}

export function useProjects() {
  const [projects, setProjects] = useState<ProjectSummary[]>(listProjects);
  const refresh = useCallback(() => setProjects(listProjects()), []);
  return { projects, refresh };
}

export function useBlobUrl(blob?: Blob) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blob) { setUrl(undefined); return; }
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
}
