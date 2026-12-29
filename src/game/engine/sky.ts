import * as THREE from 'three';
import type { SkyId } from '@/shared/types/world';
import { hash, hex, mix } from '../objects/voxel';

const W = 384, H = 240;

/** Low-resolution painted backdrops in the room's own background colour. */
export function paintSky(id: SkyId, background: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d')!, base = hex(background);
  const css = (c: number) => `#${(c & 0xffffff).toString(16).padStart(6, '0')}`;
  const fill = (c: number, x: number, y: number, w: number, h: number) => { g.fillStyle = css(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  fill(base, 0, 0, W, H);

  if (id === 'clouds') {
    const top = mix(base, 0xffffff, 0.62), under = mix(base, 0xffffff, 0.36);
    const cell = 2;
    for (let i = 0; i < 12; i++) {
      const cx = Math.round((((i * 0.618 + 0.04) % 1) * W) / cell), foot = Math.round((24 + ((i * 0.377 + 0.12) % 1) * (H - 44)) / cell);
      // A few puffs of different sizes sitting on one flat base.
      const puffs = [-9, -4, 2, 7, 11].map((x, k) => ({ x: x * (0.7 + hash(i, 9) * 0.5), r: [2.6, 4.4, 5.6, 4, 2.4][k] * (0.75 + hash(i, k) * 0.5) }));
      for (let x = -16; x <= 18; x++) {
        const height = Math.max(...puffs.map((p) => (Math.abs(x - p.x) < p.r ? p.r * 0.35 + Math.sqrt(p.r ** 2 - (x - p.x) ** 2) : 0)));
        if (height < 1) continue;
        fill(top, (cx + x) * cell, (foot - Math.round(height)) * cell, cell, Math.round(height) * cell);
        fill(under, (cx + x) * cell, (foot - 1) * cell, cell, cell);
      }
    }
  } else if (id === 'stars') {
    const star = mix(base, 0xfff6d8, 0.9), faint = mix(base, 0xffffff, 0.42);
    for (let i = 0; i < 190; i++) {
      const x = Math.floor(hash(i, 1) * W), y = Math.floor(hash(i, 2) * H), big = hash(i, 3) > 0.9;
      fill(big ? star : faint, x, y, 1, 1);
      if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) fill(faint, x + dx, y + dy, 1, 1);
    }
  } else if (id === 'sunset') {
    const steps = 9, low = mix(base, 0xff8a4c, 0.72);
    for (let i = 0; i < steps; i++) {
      const y = (i / steps) * H, c = mix(base, low, i / (steps - 1));
      for (let x = 0; x < W; x += 6) fill(c, x, y + Math.floor(hash(Math.floor(x / 18), i) * 3) * 3, 6, H);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

/** Fills the view without stretching, like CSS `cover`. */
export function fitSky(texture: THREE.Texture, aspect: number) {
  const own = W / H, x = Math.min(1, aspect / own), y = Math.min(1, own / aspect);
  texture.repeat.set(x, y);
  texture.offset.set((1 - x) / 2, (1 - y) / 2);
  texture.matrixAutoUpdate = true;
}
