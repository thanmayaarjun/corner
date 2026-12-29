import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/shared/components/Icon';
import type { Vec3, WorldObject } from '@/shared/types/world';
import { getAsset } from '../objects/registry';
import { LightFields, MaterialFields } from './AppearanceFields';
import type { EditorTools } from './EditorTools';
import { useEditor } from './editorStore';
import { PlayFields } from './PlayFields';
import { Color, NumberField, Section, Toggle } from './fields';

const AXES = ['x', 'y', 'z'] as const;
const TRANSFORMS = [
  { key: 'position', label: 'Position', step: 1, min: -500, max: 500 },
  { key: 'rotation', label: 'Rotation', step: 15, min: -360, max: 360 },
  { key: 'scale', label: 'Scale', step: 0.1, min: 0.1, max: 20 },
] as const;
const words = (slot: string) => slot[0].toUpperCase() + slot.slice(1);
export const objectName = (o: WorldObject) => o.name || getAsset(o.assetId)?.name || 'Unknown object';

const Action = ({ icon, label, ...rest }: { icon: IconName; label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) => <button className="icon-button" aria-label={label} title={label} {...rest}><Icon name={icon} /></button>;

/** Shown in place of the room settings while anything is selected. */
export function ObjectInspector({ objects, tools, onClose }: { objects: WorldObject[]; tools: () => EditorTools | null; onClose: () => void }) {
  const { editObjects, duplicate, remove, select } = useEditor.getState();
  const ids = objects.map((o) => o.id), one = objects.length === 1 ? objects[0] : undefined;
  const def = one && getAsset(one.assetId);
  const allLocked = objects.every((o) => o.locked), allVisible = objects.every((o) => o.visible !== false);
  const edit = (group: string, patch: (o: WorldObject) => Partial<WorldObject>) => editObjects(`${group}:${ids[0]}`, ids, (o) => ({ ...o, ...patch(o) }));
  let body: ReactNode;

  if (one) {
    body = <>
      {TRANSFORMS.map(({ key, label, ...range }) => (
        <div className="triple" key={key} role="group" aria-label={label}><span>{label}</span>
          {AXES.map((axis, i) => <NumberField key={`${one.id}${axis}`} label={label} axis={axis} value={one[key][i]} disabled={one.locked} {...range} onChange={(n) => edit(`${key}${i}`, (o) => ({ [key]: o[key].map((v, j) => (j === i ? n : v)) as Vec3 }))} />)}
        </div>
      ))}
      <hr />
      {def && <Section title="Colors" open>
        {Object.entries(def.colors).map(([slot, base]) => <Color key={slot} label={words(slot)} value={one.colors?.[slot] ?? base} disabled={one.locked} onChange={(c) => edit(`color-${slot}`, (o) => ({ colors: { ...o.colors, [slot]: c } }))} />)}
        {one.colors && !one.locked && <button className="text-button" onClick={() => edit(`colors-${Date.now()}`, () => ({ colors: undefined }))}>Use original colors</button>}
      </Section>}
      {def && <MaterialFields objects={objects} />}
      {def && <LightFields key={one.id} object={one} />}
      {def && <PlayFields key={`play-${one.id}`} object={one} />}
    </>;
  } else {
    body = <><ul className="object-list">{objects.map((o) => <li key={o.id}><button className="object-list__name" onClick={() => select([o.id])}>{objectName(o)}</button></li>)}</ul><hr /><MaterialFields objects={objects} /></>;
  }

  return (
    <aside className="panel panel--right panel--object stepped" aria-label="Selection">
      <header className="panel__head">
        {one
          ? <div className="panel__title"><input aria-label="Object name" value={one.name ?? def?.name ?? ''} maxLength={60} onChange={(e) => edit('name', () => ({ name: e.target.value }))} onBlur={(e) => { if (!e.target.value.trim()) edit('name', () => ({ name: undefined })); }} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /><small>{def ? `${def.category}${one.name && one.name !== def.name ? `, based on ${def.name}` : ''}` : 'Made with a newer version, so it can’t be drawn here'}</small></div>
          : <h2>{objects.length} selected</h2>}
        <button className="icon-button" aria-label="Close panel" onClick={onClose}><Icon name="close" /></button>
      </header>
      <div className="panel__scroll">
        {body}
        <hr />
        <Toggle label="Visible" checked={allVisible} onChange={(v) => edit(`visible-${Date.now()}`, () => ({ visible: v ? undefined : false }))} />
        <Toggle label="Locked" checked={allLocked} onChange={(v) => edit(`locked-${Date.now()}`, () => ({ locked: v ? true : undefined }))} />
        <button className="text-button" onClick={() => select([])}>Back to room settings</button>
      </div>
      <div className="panel__actions" role="toolbar" aria-label="Object actions">
        <Action icon="turn" label="Quarter turn (T)" disabled={allLocked} onClick={() => tools()?.turn()} />
        <Action icon="drop" label="Drop onto what’s below" disabled={allLocked} onClick={() => tools()?.drop()} />
        <Action icon="focus" label="Focus (F)" onClick={() => tools()?.focus()} />
        <Action icon="copy" label="Duplicate (⌘D)" onClick={duplicate} />
        <Action icon="trash" label={allLocked ? 'Unlock to delete' : 'Delete'} disabled={allLocked} onClick={remove} />
      </div>
    </aside>
  );
}
