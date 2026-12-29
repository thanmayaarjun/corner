/** Square-cornered 20px icon set, drawn for this site. */
const PATHS = {
  back: 'M12 4 6 10l6 6M6 10h11', undo: 'M7 4 3 8l4 4M3 8h9a5 5 0 0 1 0 10H8', redo: 'm13 4 4 4-4 4M17 8H8a5 5 0 0 0 0 10h4',
  close: 'm5 5 10 10M15 5 5 15', plus: 'M10 4v12M4 10h12', minus: 'M4 10h12', search: 'M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM13 13l4 4',
  play: 'M6 3.5v13l10-6.5z', edit: 'M4 16v-3L13 4l3 3-9 9zM11 6l3 3', settings: 'M3 6h7M14 6h3M3 14h3M10 14h7M10 4v4h4V4zM6 12v4h4v-4z',
  select: 'M5 3v13l3.5-3.5L11 17l2-1-2.4-4.5H15z', move: 'M10 2v16M2 10h16M7.5 4.5 10 2l2.5 2.5M7.5 15.5 10 18l2.5-2.5M4.5 7.5 2 10l2.5 2.5M15.5 7.5 18 10l-2.5 2.5',
  rotate: 'M16.5 10A6.5 6.5 0 1 1 13 4.2M13 1v4H9', scale: 'M3 11v6h6M17 9V3h-6M17 3l-6 6M3 17l6-6',
  orbitLeft: 'M4 9c0-2 3-3.500 6-3.500s6 1.500 6 3.500-3 3.500-6 3.500H5M8 9.500 5 12.500l3 3', orbitRight: 'M16 9c0-2-3-3.500-6-3.500S4 7 4 9s3 3.500 6 3.500h5M12 9.500l3 3-3 3',
  frame: 'M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4M7.500 7.500h5v5h-5z', grid: 'M3 3h14v14H3zM3 7.700h14M3 12.300h14M7.700 3v14M12.300 3v14',
  walls: 'M3 6l7-3v9l-7 4zM10 3l7 3v10l-7-4z', things: 'M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h5v5h-5z', room: 'M10 3l7 3.500v7L10 17l-7-3.500v-7zM10 3v7M10 10l7 3.500M10 10l-7 3.500',
  copy: 'M7 7h10v10H7zM13 7V3H3v10h4', trash: 'M3 5h14M8 5V3h4v2M5 5l1 12h8l1-12M8.500 8v6M11.500 8v6', chevron: 'm8 5 5 5-5 5', check: 'm4 10 4 4 8-9', menu: 'M3 6h14M3 14h14', user: 'M10 3a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7ZM3.500 17c.5-3 3-4.500 6.500-4.500s6 1.500 6.500 4.500',
  turn: 'M4 16V9h9M9.500 5.500 13 9l-3.500 3.500M16 16V9', drop: 'M10 2v10M6 8.500l4 4 4-4M3 17h14', focus: 'M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4M10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  snap: 'M4 3h4v7a2 2 0 0 0 4 0V3h4v7a6 6 0 0 1-12 0zM4 6.500h4M12 6.500h4', eye: 'M2 10c2-3.500 4.700-5 8-5s6 1.500 8 5c-2 3.500-4.700 5-8 5s-6-1.500-8-5ZM10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', eyeOff: 'M2 10c2-3.500 4.700-5 8-5s6 1.500 8 5c-2 3.500-4.700 5-8 5s-6-1.500-8-5ZM4 17 16 3',
  lock: 'M4 9h12v8H4zM6.500 9V6.500a3.500 3.500 0 0 1 7 0V9', unlock: 'M4 9h12v8H4zM6.500 9V5.500a3.500 3.500 0 0 1 6.500-1.500',
  download: 'M10 3v10M6 9l4 4 4-4M3 17h14', upload: 'M10 13V3M6 7l4-4 4 4M3 17h14', picture: 'M3 4h14v12H3zM3 13l4-4 3 3 3-3 4 4M12.500 7h1',
  link: 'M8 12l4-4M9 6l2-2a3.500 3.500 0 0 1 5 5l-2 2M11 14l-2 2a3.500 3.500 0 0 1-5-5l2-2', restart: 'M4 10a6 6 0 1 0 2-4.500L4 7.500M4 3v4.500h4.500', person: 'M7.500 3h5v5h-5zM6 9.500h8v5H6zM7.500 14.500V18M12.500 14.500V18',
  shirt: 'M7 3 2.500 5.500 4 9l2-1v9h8V8l2 1 1.500-3.500L13 3c-.5 1.500-1.500 2-3 2s-2.500-.5-3-2Z',
  sound: 'M3 8h3l4-4v12l-4-4H3zM13 7.500v5M16 5v10', soundOff: 'M3 8h3l4-4v12l-4-4H3zM13 8l4 4M17 8l-4 4',
  shuffle: 'M3 6h3l8 8h3M3 14h3l2-2M12 8l2-2h3M15 4l2 2-2 2M15 12l2 2-2 2',
};
export type IconName = keyof typeof PATHS;
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="miter" aria-hidden="true"><path d={PATHS[name]} /></svg>
);
