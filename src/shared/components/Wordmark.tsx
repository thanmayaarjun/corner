/** The logotype, drawn from pixels. The o is a window. */
const LETTERS: Record<string, string[]> = {
  r: ['....', 'X.XX', 'XX..', 'X...', 'X...', 'X...'],
  o: ['.....', 'XXXXX', 'XWWWX', 'XWWWX', 'XWWWX', 'XXXXX'],
  c: ['....', 'XXXX', 'X...', 'X...', 'X...', 'XXXX'],
  n: ['....', 'XXXX', 'X..X', 'X..X', 'X..X', 'X..X'],
  e: ['....', 'XXXX', 'X..X', 'XXXX', 'X...', 'XXXX'],
};
let width = 0;
const ink: string[] = [], panes: string[] = [];
for (const ch of 'corner') {
  const rows = LETTERS[ch];
  rows.forEach((row, y) => [...row].forEach((p, x) => {
    if (p === 'X') ink.push(`M${width + x} ${y}h1v1h-1z`);
    if (p === 'W') panes.push(`M${width + x} ${y}h1v1h-1z`);
  }));
  width += rows[0].length + 1;
}
export function Wordmark({ height = 24 }: { height?: number }) {
  return (
    <svg className="wordmark" viewBox={`0 1 ${width - 1} 6`} height={height} role="img" aria-label="corner" shapeRendering="crispEdges">
      <path d={ink.join('')} fill="currentColor" /><path d={panes.join('')} fill="var(--pink)" />
    </svg>
  );
}
