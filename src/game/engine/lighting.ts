import type { LightingId, LightTuning, WorldEnvironment } from '@/shared/types/world';

export interface LightingPreset {
  sky: number; ground: number; ambient: number;
  sun: number; sunIntensity: number; sunAt: [number, number, number];
  /** Multiplier for lamps and other light-emitting objects. */
  lamps: number;
  /** Brightness of glowing voxels. */
  glow: number;
  bloom: number;
}

export const PRESETS: Record<LightingId, LightingPreset> = {
  bright: { sky: 0xffffff, ground: 0xd9cdbf, ambient: 2.0, sun: 0xfff3e0, sunIntensity: 1.75, sunAt: [70, 150, 105], lamps: 0.35, glow: 1, bloom: 0.05 },
  golden: { sky: 0xffe6cf, ground: 0xc79a80, ambient: 1.65, sun: 0xffc98a, sunIntensity: 2.3, sunAt: [135, 95, 60], lamps: 0.5, glow: 1.05, bloom: 0.1 },
  overcast: { sky: 0xe8eff5, ground: 0xb9bec4, ambient: 2.5, sun: 0xf2f6ff, sunIntensity: 0.7, sunAt: [40, 170, 60], lamps: 0.45, glow: 1, bloom: 0.05 },
  dusk: { sky: 0xd8b4c4, ground: 0x6b4a55, ambient: 1.0, sun: 0xff9d76, sunIntensity: 0.95, sunAt: [150, 80, 40], lamps: 1.15, glow: 1.25, bloom: 0.3 },
  night: { sky: 0x8d9be0, ground: 0x4a4670, ambient: 1.25, sun: 0x93a6ff, sunIntensity: 0.75, sunAt: [60, 150, 110], lamps: 2.1, glow: 1.35, bloom: 0.42 },
};

const DEG = Math.PI / 180;
/** Compass direction and height of a preset's sun, in whole degrees. */
export function sunAngles([x, y, z]: [number, number, number]) {
  return { sunAngle: (Math.round(Math.atan2(x, z) / DEG) + 360) % 360, sunHeight: Math.round(Math.atan2(y, Math.hypot(x, z)) / DEG) };
}

/** Every light setting filled in, for the inspector's controls. */
export function tuningOf(env: WorldEnvironment): Required<LightTuning> {
  const p = PRESETS[env.lighting];
  return { ambient: 1, sun: 1, lamps: 1, glow: 1, sunColor: `#${p.sun.toString(16).padStart(6, '0')}`, ...sunAngles(p.sunAt), shadows: true, shadowBlur: 3, ...env.light };
}

/** The preset with the world's own adjustments applied. */
export function resolveLighting(env: WorldEnvironment) {
  const p = PRESETS[env.lighting], t = tuningOf(env), distance = Math.hypot(...p.sunAt);
  const flat = Math.cos(t.sunHeight * DEG) * distance;
  const moved = env.light?.sunAngle !== undefined || env.light?.sunHeight !== undefined;
  return {
    ...p,
    ambient: p.ambient * t.ambient, sunIntensity: p.sunIntensity * t.sun, sun: parseInt(t.sunColor.slice(1), 16),
    sunAt: moved ? [Math.sin(t.sunAngle * DEG) * flat, Math.sin(t.sunHeight * DEG) * distance, Math.cos(t.sunAngle * DEG) * flat] as [number, number, number] : p.sunAt,
    lamps: p.lamps * t.lamps, glow: p.glow * (0.4 + 0.6 * t.glow), bloom: p.bloom * t.glow, shadows: t.shadows, shadowBlur: t.shadowBlur,
  };
}
