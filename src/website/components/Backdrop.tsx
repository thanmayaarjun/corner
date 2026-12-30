/** Left %, top %, width in vmin, color, blur in pixels. Kept off the middle, where the 3D room is. */
const ORBS = [
  [-6, -10, 46, 'pink', 0], [80, 6, 26, 'sky', 0], [88, 52, 40, 'pink', 0], [4, 60, 34, 'wine', 0],
  [24, 66, 20, 'pink', 0], [16, 38, 11, 'sky', 3], [66, 76, 24, 'sky', 0], [70, 40, 7, 'cream', 2],
] as const;

/** Glossy spheres for the glass to blur. `still` keeps them quiet behind pages you read. */
export function Backdrop({ still = false }: { still?: boolean }) {
  return (
    <div className="backdrop" data-still={still} aria-hidden="true">
      {ORBS.map(([x, y, size, tone, blur], i) => <i key={i} className={`orb orb--${tone}`} style={{ left: `${x}%`, top: `${y}%`, width: `${size}vmin`, animationDelay: `${i * -2.7}s`, ...(blur && { filter: `blur(${blur}px)` }) }} />)}
    </div>
  );
}
