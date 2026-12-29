import { FINISHES, PLAIN_MATERIAL } from '@/shared/data/environments';
import type { ObjectLight, ObjectMaterial, WorldObject } from '@/shared/types/world';
import { MAX_LAMPS, lightOf } from '../engine/RoomEngine';
import { getAsset } from '../objects/registry';
import { useEditor } from './editorStore';
import { Choice, Color, Section, Slider, Toggle } from './fields';

const KEYS = ['roughness', 'metalness', 'opacity', 'glow'] as const;
const same = (a: ObjectMaterial, b: ObjectMaterial) => KEYS.every((k) => Math.abs(a[k] - b[k]) < 0.001);
const finishOf = (m: ObjectMaterial) => FINISHES.find((f) => same(f.material, m))?.id ?? 'custom';

/** Finish controls for one object or several. Several start from the first one's values. */
export function MaterialFields({ objects }: { objects: WorldObject[] }) {
  const ids = objects.map((o) => o.id), current = objects[0].material ?? PLAIN_MATERIAL;
  const mixed = objects.some((o) => !same(o.material ?? PLAIN_MATERIAL, current));
  const disabled = objects.every((o) => o.locked);
  const apply = (group: string, patch: Partial<ObjectMaterial>) => useEditor.getState().editObjects(group, ids, (o) => {
    if (o.locked) return o;
    const material = { ...(o.material ?? PLAIN_MATERIAL), ...patch };
    return { ...o, material: same(material, PLAIN_MATERIAL) ? undefined : material };
  });
  const finish = mixed ? 'mixed' : finishOf(current);
  const extra = finish === 'mixed' ? [{ id: 'mixed', name: 'Mixed' }] : finish === 'custom' ? [{ id: 'custom', name: 'Custom' }] : [];
  return (
    <Section title="Material" open>
      <Choice label="Finish" value={finish} options={[...extra, ...FINISHES]} disabled={disabled} onChange={(id) => { const f = FINISHES.find((x) => x.id === id); if (f) apply(`finish-${Date.now()}`, f.material); }} />
      <Slider label="Roughness" value={current.roughness} disabled={disabled} group={`rough:${ids[0]}`} onChange={(roughness, g) => apply(g, { roughness })} />
      <Slider label="Metalness" value={current.metalness} disabled={disabled} group={`metal:${ids[0]}`} onChange={(metalness, g) => apply(g, { metalness })} />
      <Slider label="Transparency" value={1 - current.opacity} max={0.95} disabled={disabled} group={`clear:${ids[0]}`} onChange={(v, g) => apply(g, { opacity: Math.round((1 - v) * 100) / 100 })} />
      <Slider label="Glow" value={current.glow} max={2} disabled={disabled} group={`glow:${ids[0]}`} onChange={(glow, g) => apply(g, { glow })} />
    </Section>
  );
}

/** Any object can give off light; lamps simply start switched on. */
export function LightFields({ object: o }: { object: WorldObject }) {
  const own = getAsset(o.assetId)?.light;
  const light: ObjectLight = o.light ?? { on: !!own, color: own?.color ?? '#ffd9a0', brightness: 1 };
  const apply = (group: string, patch: Partial<ObjectLight>) => useEditor.getState().editObjects(group, [o.id], (x) => ({ ...x, light: { ...light, ...patch } }));
  const lit = useEditor((s) => s.world?.objects)?.filter(lightOf) ?? [];
  const crowded = lit.findIndex((x) => x.id === o.id) >= MAX_LAMPS;
  return (
    <Section title="Light" open={!!own}>
      <Toggle label="Gives off light" checked={light.on} disabled={o.locked} onChange={(on) => apply(`light-${Date.now()}`, { on })} />
      {light.on && <>
        <Color label="Color" value={light.color} disabled={o.locked} onChange={(color) => apply(`lightc:${o.id}`, { color })} />
        <Slider label="Brightness" value={light.brightness} max={2} disabled={o.locked} group={`lightb:${o.id}`} onChange={(brightness, g) => apply(g, { brightness })} />
      </>}
      {light.on && crowded && <p className="section__note">Only the first {MAX_LAMPS} lights in a world shine. Switch another one off to use this one.</p>}
    </Section>
  );
}
