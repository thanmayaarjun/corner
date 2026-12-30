import type { Theme } from '@/shared/data/environments';

/** A bare room in a theme's colors. */
export const EmptyRoom = ({ theme: t }: { theme: Theme }) => (
  <svg viewBox="0 0 120 90" aria-hidden="true" style={{ background: t.background }}><path d="M22 28 60 10v36L22 64z" fill={t.leftWall.color} /><path d="M98 28 60 10v36l38 18z" fill={t.rightWall.color} style={{ filter: 'brightness(.94)' }} /><path d="M22 64 60 46l38 18-38 19z" fill={t.floor.color} /></svg>
);
