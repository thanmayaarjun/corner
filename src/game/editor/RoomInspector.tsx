import { lazy, Suspense, useState } from 'react';
import { Icon } from '@/shared/components/Icon';
import { CAMERAS, environmentFromTheme, FLOOR_PATTERNS, LIGHTING, SKIES, THEMES, WALL_PATTERNS } from '@/shared/data/environments';
import type { LightTuning, World, WorldPlay } from '@/shared/types/world';
import { tuningOf } from '../engine/lighting';
import { useEditor } from './editorStore';
import { Choice, Color, Section, Slider, Toggle } from './fields';
import { objectName } from './ObjectInspector';

const CharacterDialog = lazy(() => import('../play/CharacterDialog'));
const title = (s: string) => s[0].toUpperCase() + s.slice(1);
const named = <T extends string>(ids: T[]) => ids.map((id) => ({ id, name: title(id) }));

export function RoomInspector({ world, onClose }: { world: World; onClose: () => void }) {
  const env = world.environment, [dressing, setDressing] = useState(false);
  const change = useEditor((s) => s.editEnvironment);
  const { select, editObjects } = useEditor.getState();
  const flip = (id: string, key: 'visible' | 'locked') => editObjects(`${key}-${Date.now()}`, [id], (o) => (key === 'visible' ? { ...o, visible: o.visible === false ? undefined : false } : { ...o, locked: o.locked ? undefined : true }));
  const walks = world.play?.walk !== false;
  const play = (patch: WorldPlay) => useEditor.getState().edit(`play-${Date.now()}`, (w) => ({ ...w, play: { ...w.play, ...patch } }));
  const light = tuningOf(env);
  const tune = (group: string, patch: LightTuning) => change(group, { light: { ...env.light, ...patch } });
  const degrees = (v: number) => `${Math.round(v)}°`;
  const applyTheme = (id: string) => {
    if (id === 'custom') return;
    const { background, leftWall, rightWall, floor } = environmentFromTheme(id);
    change('theme', { themeId: id, background, leftWall, rightWall, floor });
  };
  return (
    <aside className="panel panel--right stepped" aria-label="Room settings">
      <header className="panel__head"><h2>Room</h2><button className="icon-button" aria-label="Close room panel" onClick={onClose}><Icon name="close" /></button></header>
      <div className="panel__scroll">
        <Choice label="Color theme" value={env.themeId ?? 'custom'} onChange={applyTheme} options={[...(env.themeId ? [] : [{ id: 'custom', name: 'Custom' }]), ...THEMES]} />
        <Choice label="Lighting" value={env.lighting} options={LIGHTING} onChange={(lighting) => change('lighting', { lighting, light: undefined })} />
        <Choice label="Camera" value={env.camera} options={CAMERAS} onChange={(camera) => change('camera', { camera })} />
        <hr />
        <Section title="Background"><Color value={env.background} onChange={(background) => change('background', { background, themeId: null })} />
          <Choice label="Sky" value={env.sky ?? 'plain'} options={SKIES} onChange={(sky) => change('sky', { sky: sky === 'plain' ? undefined : sky })} />
        </Section>
        <Section title="Light and shadow">
          <Slider label="Daylight" value={light.ambient} max={2} group="ambient" onChange={(ambient, g) => tune(g, { ambient })} />
          <Slider label="Sun" value={light.sun} max={2} group="sun" onChange={(sun, g) => tune(g, { sun })} />
          <Color label="Sun color" value={light.sunColor} onChange={(sunColor) => tune('sunColor', { sunColor })} />
          <Slider label="Direction" value={light.sunAngle} max={360} step={5} show={degrees} group="sunAngle" onChange={(sunAngle, g) => tune(g, { sunAngle })} />
          <Slider label="Height" value={light.sunHeight} min={10} max={90} step={5} show={degrees} group="sunHeight" onChange={(sunHeight, g) => tune(g, { sunHeight })} />
          <Slider label="Lamps" value={light.lamps} max={2} group="lamps" onChange={(lamps, g) => tune(g, { lamps })} />
          <Slider label="Glow" value={light.glow} max={2} group="glow" onChange={(glow, g) => tune(g, { glow })} />
          <Toggle label="Shadows" checked={light.shadows} onChange={(shadows) => tune('shadows', { shadows })} />
          {light.shadows && <Slider label="Softness" value={light.shadowBlur} max={8} step={1} show={(v) => String(v)} group="blur" onChange={(shadowBlur, g) => tune(g, { shadowBlur })} />}
          {env.light && <button className="text-button" onClick={() => change('light-reset', { light: undefined })}>Undo my light changes</button>}
        </Section>
        <Section title="Left wall">
          <Color value={env.leftWall.color} onChange={(color) => change('left', { leftWall: { ...env.leftWall, color }, themeId: null })} />
          <Choice label="Pattern" value={env.leftWall.pattern} options={named(WALL_PATTERNS)} onChange={(pattern) => change('leftp', { leftWall: { ...env.leftWall, pattern }, themeId: null })} />
        </Section>
        <Section title="Right wall">
          <Color value={env.rightWall.color} onChange={(color) => change('right', { rightWall: { ...env.rightWall, color }, themeId: null })} />
          <Choice label="Pattern" value={env.rightWall.pattern} options={named(WALL_PATTERNS)} onChange={(pattern) => change('rightp', { rightWall: { ...env.rightWall, pattern }, themeId: null })} />
        </Section>
        <Section title="Floor">
          <Color value={env.floor.color} onChange={(color) => change('floor', { floor: { ...env.floor, color }, themeId: null })} />
          <Choice label="Pattern" value={env.floor.pattern} options={named(FLOOR_PATTERNS)} onChange={(pattern) => change('floorp', { floor: { ...env.floor, pattern }, themeId: null })} />
        </Section>
        <Section title="Walls and grid">
          <Toggle label="Show walls" checked={env.showWalls} onChange={(showWalls) => change('walls', { showWalls })} />
          <Toggle label="Show grid" checked={env.grid.visible} onChange={(visible) => change('grid', { grid: { ...env.grid, visible } })} />
          <Choice label="Grid size" value={String(env.grid.size)} options={[{ id: '4', name: 'Fine' }, { id: '8', name: 'Medium' }, { id: '16', name: 'Large' }]} onChange={(size) => change('grid', { grid: { ...env.grid, size: Number(size) } })} />
        </Section>
        <Section title="Play">
          <Toggle label="Walk around" checked={walks} onChange={(walk) => play({ walk: walk ? undefined : false })} />
          {walks && <Choice label="Use things" value={world.play?.reach ?? 'any'} options={[{ id: 'any', name: 'From anywhere' }, { id: 'near', name: 'Up close' }]} onChange={(reach) => play({ reach: reach === 'near' ? 'near' : undefined })} />}
          {walks && <p className="section__note">Place a Start Point to choose where the character begins. Its colors are worn by anyone who hasn’t made their own character.</p>}
          {walks && <button className="text-button" aria-haspopup="dialog" onClick={() => setDressing(true)}>Change your character</button>}
        </Section>
        <Section title={`Objects (${world.objects.length})`}>
          {world.objects.length ? <ul className="object-list">{world.objects.map((o) => { const name = objectName(o), hidden = o.visible === false; return (
            <li key={o.id} data-hidden={hidden}><button className="object-list__name" onClick={() => select([o.id])}>{name}</button>
              <button aria-label={`${o.locked ? 'Unlock' : 'Lock'} ${name}`} title={o.locked ? 'Unlock' : 'Lock'} aria-pressed={!!o.locked} onClick={() => flip(o.id, 'locked')}><Icon name={o.locked ? 'lock' : 'unlock'} size={16} /></button>
              <button aria-label={`${hidden ? 'Show' : 'Hide'} ${name}`} title={hidden ? 'Show' : 'Hide'} aria-pressed={hidden} onClick={() => flip(o.id, 'visible')}><Icon name={hidden ? 'eyeOff' : 'eye'} size={16} /></button></li>); })}</ul>
            : <p className="section__empty">Nothing here yet. Pick something from Things.</p>}
        </Section>
      </div>
      {dressing && <Suspense fallback={null}><CharacterDialog onClose={() => setDressing(false)} /></Suspense>}
    </aside>
  );
}
