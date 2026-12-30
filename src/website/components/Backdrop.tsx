/** Left %, top %, width in vmin, color. */
const GLOWS = [[-6, -10, 46, 'pink'], [80, 6, 26, 'sky'], [88, 52, 40, 'pink'], [4, 60, 34, 'wine'], [66, 76, 24, 'sky']] as const;

/** Soft patches of color behind the pages you read, so the glass has something to show. */
export function Backdrop() {
  return <div className="backdrop" aria-hidden="true">{GLOWS.map(([x, y, size, tone]) => <i key={`${x}-${y}`} style={{ left: `${x}%`, top: `${y}%`, width: `${size}vmin`, background: `var(--${tone})` }} />)}</div>;
}
