import { useId, useState } from 'react';
import { Dialog } from '@/shared/components/Dialog';
import { Icon } from '@/shared/components/Icon';
import { BACKS, BOTTOMS, CLOTHES, DEFAULT_CHARACTER, FACES, HAIR_STYLES, HAIRS, HATS, randomCharacter, SKINS, TOPS, type Character, type CharacterColors, type CharacterStyle, type Swatch } from '@/shared/data/character';
import { usePreferences } from '@/shared/storage/preferences';
import { CharacterPreview } from './CharacterPreview';
import '../styles/wardrobe.css';

const NAMES: Record<string, string> = { plain: 'Plain top', heart: 'Heart top', striped: 'Striped top', sunhat: 'Sun hat', tophat: 'Top hat', wizard: 'Wizard hat', flowers: 'Flower crown', cat: 'Cat ears', frog: 'Frog hood', tail: 'Cat tail' };
const nameOf = (id: string) => NAMES[id] ?? id[0].toUpperCase() + id.slice(1);
const TABS = ['Body', 'Clothes', 'Extras'] as const;

/** Changes show straight away, here and in the world behind. */
export default function CharacterDialog({ onClose }: { onClose: () => void }) {
  const saved = usePreferences((p) => p.character), set = usePreferences((p) => p.set);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Body'), [turn, setTurn] = useState(-25);
  const who = saved ?? DEFAULT_CHARACTER;
  const change = (patch: Partial<Character>) => set({ character: { ...who, ...patch } });
  const style = <K extends keyof CharacterStyle>(label: string, key: K, options: readonly CharacterStyle[K][]) => <Styles label={label} value={who[key]} options={options} onChange={(v) => change({ [key]: v })} />;
  const color = (label: string, key: keyof CharacterColors, options: Swatch[]) => <Colors label={label} value={who[key]} options={options} onChange={(v) => change({ [key]: v })} />;
  return (
    <Dialog title="Your character" onClose={onClose} wide>
      <div className="wardrobe">
        <div className="wardrobe__side">
          <CharacterPreview character={who} turn={turn} onTurn={setTurn} />
          <div className="wardrobe__turn">
            <button className="icon-button" aria-label="Turn left" title="Turn left" onClick={() => setTurn(turn - 45)}><Icon name="orbitLeft" /></button>
            <button className="button button--plain button--small stepped" onClick={() => set({ character: randomCharacter() })}><Icon name="shuffle" size={18} />Surprise me</button>
            <button className="icon-button" aria-label="Turn right" title="Turn right" onClick={() => setTurn(turn + 45)}><Icon name="orbitRight" /></button>
          </div>
        </div>
        <div className="wardrobe__choices">
          <div className="tabs" role="group" aria-label="What to change">{TABS.map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
          <div className="wardrobe__options" key={tab}>
            {tab === 'Body' && <>{color('Skin', 'skin', SKINS)}{style('Hair', 'hairStyle', HAIR_STYLES)}{color('Hair color', 'hair', HAIRS)}{style('Face', 'face', FACES)}</>}
            {tab === 'Clothes' && <>{style('Top', 'top', TOPS)}{color('Top color', 'shirt', CLOTHES)}{style('Bottom', 'bottom', BOTTOMS)}{color('Bottom color', 'trousers', CLOTHES)}{color('Shoes', 'shoes', CLOTHES)}</>}
            {tab === 'Extras' && <>{style('Hat', 'hat', HATS)}{who.hat !== 'none' && who.hat !== 'halo' && color('Hat color', 'hatColor', CLOTHES)}{style('On the back', 'back', BACKS)}{who.back !== 'none' && color('Back color', 'backColor', CLOTHES)}</>}
          </div>
        </div>
      </div>
      <div className="dialog__actions">
        <button className="button button--quiet stepped" disabled={!saved} onClick={() => set({ character: null })}>Reset</button>
        <button className="button button--main stepped" onClick={onClose}>Done</button>
      </div>
    </Dialog>
  );
}

function Styles<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <fieldset className="styles"><legend>{label}</legend>
      <div>{options.map((o) => <label key={o}><input type="radio" name={name} checked={o === value} onChange={() => onChange(o)} /><span>{nameOf(o)}</span></label>)}</div>
    </fieldset>
  );
}

function Colors({ label, value, options, onChange }: { label: string; value: string; options: Swatch[]; onChange: (v: string) => void }) {
  const name = useId(), own = !options.some((o) => o.color === value);
  return (
    <fieldset className="styles styles--colors"><legend>{label}</legend>
      <div>
        {options.map((o) => <label key={o.color} title={o.name}><input type="radio" name={name} aria-label={o.name} checked={o.color === value} onChange={() => onChange(o.color)} /><span style={{ background: o.color }} /></label>)}
        <label className="styles__own" data-on={own} title="Any color"><input type="color" aria-label={`${label}: any color`} value={value} onChange={(e) => onChange(e.target.value)} /><Icon name="plus" size={16} /></label>
      </div>
    </fieldset>
  );
}
