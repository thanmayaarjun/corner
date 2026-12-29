import type { AssetDef } from '../types';

const shape = (id: string, name: string, color: string, build: AssetDef['build']): AssetDef => ({ id, name, category: 'Shapes', tags: 'primitive basic block', mount: 'floor', colors: { color }, build });

export const shapes: AssetDef[] = [
  shape('shape-cube', 'Cube', '#e9704f', (m, c) => m.box(0, 0, 0, 16, 16, 16, c.color)),
  shape('shape-sphere', 'Sphere', '#f2b53c', (m, c) => m.ball(0, 8, 0, 8.4, 8.4, 8.4, c.color)),
  shape('shape-cylinder', 'Cylinder', '#4f9d8d', (m, c) => m.tube(0, 0, 0, 8, 18, c.color)),
  shape('shape-cone', 'Cone', '#5a7fc4', (m, c) => m.tube(0, 0, 0, 9, 20, c.color, 0.5)),
  shape('shape-pyramid', 'Pyramid', '#d98aa3', (m, c) => { for (let i = 0; i < 10; i++) m.box(i, i, i, 20 - i * 2, 1, 20 - i * 2, c.color); }),
  shape('shape-ring', 'Ring', '#8b9a4b', (m, c) => { for (let x = -11; x <= 11; x++) for (let y = -11; y <= 11; y++) { const d = Math.hypot(x, y); if (d <= 11.3 && d >= 7) m.box(x, y + 11, 0, 1, 1, 5, c.color); } }),
  shape('shape-wedge', 'Wedge', '#9a7ab0', (m, c) => { for (let i = 0; i < 16; i++) m.box(0, 0, i, 16, 16 - i, 1, c.color); }),
  shape('shape-slab', 'Slab', '#c9c4b6', (m, c) => m.box(0, 0, 0, 32, 3, 16, c.color)),
];
