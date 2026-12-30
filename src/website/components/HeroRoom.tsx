import { lazy, Suspense, useMemo, useState } from 'react';
import { getSample, worldThumbnail } from '@/shared/data/samples';
import { useReducedMotion } from '@/shared/hooks';
import { usePreferences } from '@/shared/storage/preferences';
import type { LightingId, World } from '@/shared/types/world';

const RoomView = lazy(() => import('@/game/engine/RoomView'));
const base = getSample('sample-clover-bedroom')!.world;
const poster = worldThumbnail('home-night');

/** The page's light switch: changing the hour changes the room and the page around it. */
export const HOURS = [
  { id: 'bright', name: 'Morning', background: '#a6c9dd', dark: false },
  { id: 'golden', name: 'Evening', background: '#e098ac', dark: false },
  { id: 'night', name: 'Night', background: '#68002c', dark: true },
] satisfies { id: LightingId; name: string; background: string; dark: boolean }[];
export type Hour = (typeof HOURS)[number];
/** What visitors see first. The picture shown while the 3D loads is of this hour. */
export const OPENING_HOUR = HOURS[2];

export const roomAt = (hour: Hour): World => ({
  ...base,
  objects: hour.id === 'night' ? base.objects.map((o) => (o.assetId === 'window-day' ? { ...o, assetId: 'window-night', colors: { frame: '#f6f1e6' } } : o)) : base.objects,
  environment: { ...base.environment, lighting: hour.id, background: hour.background },
});

export function HeroRoom({ hour }: { hour: Hour }) {
  const [ready, setReady] = useState(false);
  const reducedMotion = useReducedMotion();
  const quality = usePreferences((p) => p.quality);
  const world = useMemo(() => roomAt(hour), [hour]);
  return (
    <div className="hero__room">
      {!ready && <img src={poster} alt="" width={1200} height={900} fetchPriority="high" />}
      <Suspense fallback={null}><RoomView world={world} showcase transparent quality={quality} reducedMotion={reducedMotion} onReady={(e) => setReady(!!e)} label="A small voxel bedroom with a clover rug, ivy and a sleeping cat. Drag to turn it." /></Suspense>
    </div>
  );
}
