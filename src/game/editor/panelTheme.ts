import type { CSSProperties } from 'react';
import { contrast } from '@/shared/utilities/color';

const CREAM = '#fff8d5', COCOA = '#441910';

/**
 * A world's background can be any color, so whatever sits straight on it (the
 * play title, the 3D view's focus ring) uses whichever brand color reads better.
 * If neither reaches 4.5:1, black or white does.
 */
export function panelTheme(background: string): CSSProperties {
  const best = (colors: string[]) => colors.reduce((a, b) => (contrast(b, background) > contrast(a, background) ? b : a));
  const brand = best([CREAM, COCOA]), ink = contrast(brand, background) >= 4.5 ? brand : best(['#000000', '#ffffff']);
  return { '--stage': background, '--stage-ink': ink, '--stage-focus': ink } as CSSProperties;
}
