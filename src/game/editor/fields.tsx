import { useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/shared/components/Icon';

/** Inspector controls shared by the room and object panels. */
export function Choice<T extends string>({ label, value, options, disabled, onChange }: { label: string; value: T; options: { id: T; name: string }[]; disabled?: boolean; onChange: (v: T) => void }) {
  return (
    <label className="row"><span>{label}</span>
      <span className="select"><select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as T)}>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select><Icon name="chevron" size={14} /></span>
    </label>
  );
}
export const Color = ({ label = 'Color', value, disabled, onChange }: { label?: string; value: string; disabled?: boolean; onChange: (v: string) => void }) => (
  <label className="row"><span>{label}</span><span className="swatch"><input type="color" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} /><code>{value}</code></span></label>
);
export const Toggle = ({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) => (
  <label className="row"><span>{label}</span><input className="toggle" type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /></label>
);
export const Section = ({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) => (
  <details className="section" open={open}><summary>{title}<Icon name="chevron" size={16} /></summary><div className="section__body">{children}</div></details>
);

let strokes = 0;
interface SliderProps { label: string; value: number; min?: number; max?: number; step?: number; show?: (v: number) => string; group: string; disabled?: boolean; onChange: (v: number, group: string) => void }
/** One drag is one undo step, however long it lasts: pass the group it hands back to `edit`. */
export function Slider({ label, value, min = 0, max = 1, step = 0.05, show = (v) => `${Math.round(v * 100)}%`, group, disabled, onChange }: SliderProps) {
  const stroke = useRef('');
  return (
    <label className="row slider"><span>{label}</span>
      <span className="slider__track"><input type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-valuetext={show(value)} style={{ '--at': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
        onPointerDown={() => { stroke.current = `gesture:${group}:${++strokes}`; }} onPointerUp={() => { stroke.current = ''; }} onPointerCancel={() => { stroke.current = ''; }}
        onChange={(e) => onChange(Number(e.target.value), stroke.current || group)} /><output>{show(value)}</output></span>
    </label>
  );
}

interface NumberProps { label: string; axis: string; value: number; step: number; min: number; max: number; disabled?: boolean; onChange: (v: number) => void }
/** Applies as you type when the text is a number, and falls back to the real value when it isn't. */
export function NumberField({ label, axis, value, step, min, max, disabled, onChange }: NumberProps) {
  const [draft, setDraft] = useState<string>();
  const shown = draft ?? String(Math.round(value * 100) / 100);
  const commit = (n: number) => onChange(Math.min(max, Math.max(min, n)));
  return (
    <label className="number"><span aria-hidden="true">{axis}</span>
      <input type="text" inputMode="decimal" aria-label={`${label} ${axis}`} value={shown} disabled={disabled}
        onFocus={(e) => e.target.select()}
        onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (e.target.value.trim() && Number.isFinite(n) && n >= min && n <= max) commit(n); }}
        onBlur={() => setDraft(undefined)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur();
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          setDraft(undefined);
          commit(Math.round((value + (e.key === 'ArrowUp' ? step : -step) * (e.shiftKey ? 10 : 1)) * 1000) / 1000);
        }} />
    </label>
  );
}
