import { Icon } from '@/shared/components/Icon';
import { ACTIONS, LOOPS, MOTIONS, TRIGGERS } from '@/shared/data/interactions';
import { MAX_RULES } from '@/shared/storage/worldSchema';
import type { Loop, Motion, ObjectPlay, Rule, WorldObject } from '@/shared/types/world';
import { playOf, startsOn } from '../interactions/behavior';
import { getAsset } from '../objects/registry';
import { useEditor } from './editorStore';
import { Choice, Section, Slider, Toggle } from './fields';

const SELF = 'self', seconds = (v: number) => `${Math.round(v * 100) / 100}s`;

/** Names that tell twins apart: "Big Button", "Big Button 2". */
function labelsOf(objects: WorldObject[]) {
  const seen = new Map<string, number>();
  return new Map(objects.map((o) => { const name = o.name || getAsset(o.assetId)?.name || 'Unknown object', n = (seen.get(name) ?? 0) + 1; seen.set(name, n); return [o.id, n > 1 ? `${name} ${n}` : name]; }));
}

/** What an object does in Play. Rules read as sentences: when this, do that, to those. */
export function PlayFields({ object: o }: { object: WorldObject }) {
  const world = useEditor((s) => s.world)!, linking = useEditor((s) => s.linking);
  const def = getAsset(o.assetId)!, play = playOf(o), rules = play.rules ?? [];
  const labels = labelsOf(world.objects), walks = world.play?.walk !== false, disabled = o.locked;
  const apply = (group: string, patch: ObjectPlay) => useEditor.getState().editObjects(group, [o.id], (x) => ({ ...x, play: { ...x.play, ...patch } }));
  const now = (name: string) => `${name}-${Date.now()}`;
  const editRule = (id: string, patch: Partial<Rule>, group = now('rule')) => {
    // Read fresh: picking a target in the room happens after other edits.
    const current = useEditor.getState().world?.objects.find((x) => x.id === o.id);
    if (current) apply(group, { rules: (playOf(current).rules ?? []).map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  };
  const addRule = () => {
    const works = rules.some((r) => !r.target && (r.do === 'toggle' || r.do === 'on'));
    const id = crypto.randomUUID();
    apply(now('rule'), { rules: [...rules, { id, when: works ? 'on' : 'click', do: works ? 'toggle' : 'say', ...(!works && { text: 'Hello!' }) }] });
    // A switch acting on itself is pointless, so go straight to choosing what it works.
    if (works && world.objects.length > 1) pick((target) => editRule(id, { target: target === o.id ? undefined : target }));
  };
  const pick = (use: (id: string) => void) => useEditor.getState().setLinking({ from: o.id, use });
  const everything = [{ id: SELF, name: 'Itself' }, ...world.objects.filter((x) => x.id !== o.id).map((x) => ({ id: x.id, name: labels.get(x.id)! }))];
  const motion = play.motion ?? { kind: 'none', amount: 0, seconds: 0.6 }, loop = play.loop ?? { kind: 'none', speed: 1, amount: 0.5 };
  const setMotion = (patch: Partial<Motion>, group: string) => apply(group, { motion: { ...motion, ...patch } });
  const setLoop = (patch: Partial<Loop>, group: string) => apply(group, { loop: { ...loop, ...patch } });
  const range = MOTIONS.find((m) => m.id === motion.kind)?.amount;
  const lights = !!(def.light || o.light);
  const turnsOn = motion.kind !== 'none' || lights;

  return <>
    <Section title="Actions" open={!!o.play?.rules}>
      {rules.length === 0 && <p className="section__note">Nothing happens yet.</p>}
      {rules.map((r) => {
        const act = ACTIONS.find((a) => a.id === r.do)!, needy = r.when === 'all', needs = r.needs ?? [];
        const spare = world.objects.filter((x) => !needs.includes(x.id) && (needy || x.id !== o.id));
        const cannot = !walks && (TRIGGERS.find((t) => t.id === r.when)!.walker || r.do === 'teleport');
        return (
          <fieldset className="rule" key={r.id} disabled={disabled}>
            <legend className="sr-only">Action</legend>
            <label className="rule__line"><span>When</span><Pick value={r.when} options={TRIGGERS} onChange={(when) => editRule(r.id, { when })} /></label>
            {(needy || needs.length > 0) && <div className="rule__line rule__line--top"><span>{needy ? 'Needs' : 'Only if'}</span><div className="needs">
              {needs.map((id) => <span className="need" key={id}>{labels.get(id) ?? 'Deleted object'}<button aria-label={`Stop needing ${labels.get(id) ?? 'deleted object'}`} onClick={() => editRule(r.id, { needs: needs.filter((n) => n !== id) })}><Icon name="close" size={12} /></button></span>)}
              <Pick value="" options={[{ id: '', name: needs.length ? 'Add another' : 'Choose an object' }, ...spare.map((x) => ({ id: x.id, name: labels.get(x.id)! }))]} onChange={(id) => { if (id) editRule(r.id, { needs: [...needs, id] }); }} />
              <small>on, open or collected</small></div></div>}
            <label className="rule__line"><span>Do</span><Pick value={r.do} options={ACTIONS} onChange={(id) => editRule(r.id, { do: id, text: ACTIONS.find((a) => a.id === id)!.text ? r.text ?? (id === 'finish' ? 'You did it!' : 'Hello!') : undefined })} /></label>
            {act.target !== 'none' && <div className="rule__line"><span>{act.target === 'place' ? 'Place' : 'To'}</span>
              <Pick label="Target" value={r.target && labels.has(r.target) ? r.target : r.target ? 'gone' : SELF} options={r.target && !labels.has(r.target) ? [{ id: 'gone', name: 'Deleted object' }, ...everything] : everything} onChange={(id) => editRule(r.id, { target: id === SELF ? undefined : id })} />
              <button className="icon-button" aria-label="Choose in the room" title="Choose in the room" aria-pressed={!!linking} onClick={() => pick((id) => editRule(r.id, { target: id === o.id ? undefined : id }))}><Icon name="link" size={18} /></button></div>}
            {act.text && <textarea className="rule__text" aria-label="Message" rows={2} maxLength={240} placeholder={act.text} value={r.text ?? ''} onChange={(e) => editRule(r.id, { text: e.target.value }, `text:${r.id}`)} />}
            <details className="rule__more"><summary>More</summary><div>
              {!needy && needs.length === 0 && <label className="rule__line"><span>Only if</span><Pick value="" options={[{ id: '', name: 'Always' }, ...spare.map((x) => ({ id: x.id, name: `${labels.get(x.id)!} is on` }))]} onChange={(id) => { if (id) editRule(r.id, { needs: [id] }); }} /></label>}
              {!needy && needs.length > 0 && <textarea className="rule__text" aria-label="Message when it can’t happen yet" rows={2} maxLength={240} placeholder="If not, say…" value={r.otherwise ?? ''} onChange={(e) => editRule(r.id, { otherwise: e.target.value || undefined }, `else:${r.id}`)} />}
              <Slider label="Wait" value={r.delay ?? 0} max={10} step={0.5} show={seconds} group={`delay:${r.id}`} onChange={(delay, g) => editRule(r.id, { delay: delay || undefined }, g)} />
              <Toggle label="Only once" checked={!!r.once} onChange={(once) => editRule(r.id, { once: once || undefined })} />
              <button className="text-button" onClick={() => apply(now('rule'), { rules: rules.filter((x) => x.id !== r.id) })}>Remove this action</button>
            </div></details>
            {cannot && <p className="section__note">This needs a character. Turn on Walk around in the Room panel, under Play.</p>}
          </fieldset>
        );
      })}
      {!disabled && rules.length < MAX_RULES && <button className="button button--small rule__add" onClick={addRule}><Icon name="plus" size={16} />Add an action</button>}
      {o.play?.rules && !disabled && <button className="text-button" onClick={() => apply(now('rules'), { rules: undefined })}>Use original actions</button>}
    </Section>
    <Section title="Movement">
      <Choice label="When on" value={motion.kind} disabled={disabled} options={MOTIONS.filter((m) => m.id !== 'part' || def.moving)} onChange={(kind) => setMotion({ kind, amount: MOTIONS.find((m) => m.id === kind)?.amount?.start ?? 0 }, now('motion'))} />
      {range && <Slider label={range.label} value={motion.amount} min={range.min} max={range.max} step={range.step} show={(v) => `${v}${range.unit}`} disabled={disabled} group={`mota:${o.id}`} onChange={(amount, g) => setMotion({ amount }, g)} />}
      {motion.kind !== 'none' && <Slider label="Takes" value={motion.seconds} min={0.1} max={6} step={0.1} show={seconds} disabled={disabled} group={`mots:${o.id}`} onChange={(s, g) => setMotion({ seconds: s }, g)} />}
      {turnsOn && <>
        <Toggle label="Starts on or open" checked={startsOn(o)} disabled={disabled} onChange={(startOn) => apply(now('start'), { startOn })} />
        <Slider label="Resets after" value={play.resetAfter ?? 0} max={10} step={0.5} show={(v) => (v ? seconds(v) : 'Never')} disabled={disabled} group={`reset:${o.id}`} onChange={(resetAfter, g) => apply(g, { resetAfter })} />
      </>}
      <Choice label="Always" value={loop.kind} disabled={disabled} options={LOOPS.filter((l) => l.id !== 'flicker' || lights || loop.kind === 'flicker')} onChange={(kind) => setLoop({ kind }, now('loop'))} />
      {loop.kind !== 'none' && <>
        <Slider label="Speed" value={loop.speed} min={0.1} max={3} step={0.1} show={(v) => `${Math.round(v * 10) / 10}×`} disabled={disabled} group={`loops:${o.id}`} onChange={(speed, g) => setLoop({ speed }, g)} />
        {loop.kind !== 'spin' && <Slider label="Strength" value={loop.amount} min={0.05} disabled={disabled} group={`loopa:${o.id}`} onChange={(amount, g) => setLoop({ amount }, g)} />}
        {turnsOn && loop.kind !== 'spin' && <Toggle label="Only while on" checked={!!loop.whileOn} disabled={disabled} onChange={(whileOn) => setLoop({ whileOn: whileOn || undefined }, now('loop'))} />}
      </>}
      {!def.helper && <Toggle label="Blocks the way" checked={play.solid !== false} disabled={disabled} onChange={(solid) => apply(now('solid'), { solid })} />}
      <p className="section__note">Press Play to see it move.</p>
    </Section>
  </>;
}

function Pick<T extends string>({ value, options, label, onChange }: { value: T; options: { id: T; name: string }[]; label?: string; onChange: (v: T) => void }) {
  return <span className="select"><select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select><Icon name="chevron" size={14} /></span>;
}
