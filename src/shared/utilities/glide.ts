import { flushSync } from 'react-dom';

/** Cross-fades the whole screen from before a change to after it, where the browser can. */
export function glide(change: () => void) {
  const calm = document.documentElement.dataset.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !document.startViewTransition) { change(); return; }
  // Skipped, for example in a background tab: the change still happens.
  document.startViewTransition(() => flushSync(change)).ready.catch(() => {});
}
