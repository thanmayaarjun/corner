import type { ObjectPlay, Rule, WorldObject } from '@/shared/types/world';
import { getAsset } from '../objects/registry';
import type { AssetDef } from '../objects/types';

const rule = (id: string, when: Rule['when'], act: Rule['do']): Rule => ({ id, when, do: act });
const part = (seconds: number) => ({ kind: 'part' as const, amount: 0, seconds });
const click = [rule('click', 'click', 'toggle')];
const pickUp = [rule('step', 'enter', 'collect'), rule('click', 'click', 'collect')];
const door: ObjectPlay = { motion: part(0.7), rules: click };

/** What objects do without any setup, so a door opens the moment it is placed. */
const DEFAULTS: Record<string, ObjectPlay> = {
  'door-panel': door, 'door-arch': door, 'wall-door': door, chest: { motion: part(0.8), rules: click },
  'gate-bars': { motion: part(1.1) },
  lever: { motion: part(0.35), rules: click },
  'switch-wall': { motion: part(0.12), rules: click },
  'button-floor': { motion: part(0.12), resetAfter: 0.5, rules: [rule('click', 'click', 'on'), rule('step', 'enter', 'on')] },
  'pressure-plate': { motion: part(0.15), rules: [rule('step', 'enter', 'on'), rule('off', 'leave', 'off')] },
  bell: { motion: part(1.4), resetAfter: 1.4, rules: [rule('click', 'click', 'on')] },
  coin: { loop: { kind: 'spin', speed: 1, amount: 0.5 }, solid: false, rules: pickUp },
  key: { loop: { kind: 'spin', speed: 0.7, amount: 0.5 }, solid: false, rules: pickUp },
  gem: { loop: { kind: 'bob', speed: 1, amount: 0.4 }, solid: false, rules: pickUp },
  teleporter: { loop: { kind: 'flicker', speed: 0.4, amount: 0.3 }, solid: false, rules: [] },
  campfire: { loop: { kind: 'flicker', speed: 1.4, amount: 0.5, whileOn: true }, rules: click },
  fireplace: { loop: { kind: 'flicker', speed: 1.2, amount: 0.4, whileOn: true }, rules: click },
  candles: { loop: { kind: 'flicker', speed: 0.9, amount: 0.3, whileOn: true }, rules: click },
  'trigger-zone': { solid: false }, 'player-start': { solid: false },
  'flowers-wild': { solid: false }, 'grass-tuft': { solid: false }, 'ivy-curtain': { solid: false }, 'garland-stars': { solid: false }, 'fairy-lights': { solid: false },
};

export function defaultPlay(def: AssetDef): ObjectPlay {
  // Anything that gives off light can be switched on and off.
  return DEFAULTS[def.id] ?? (def.light ? { rules: click } : {});
}

/** An object's behaviour: its asset's defaults with the person's changes on top. */
export function playOf(o: WorldObject): ObjectPlay {
  const def = getAsset(o.assetId);
  return def ? { ...defaultPlay(def), ...o.play } : { ...o.play };
}

/** Lamps are on when they shine; everything else starts off or closed. */
export const startsOn = (o: WorldObject) => o.play?.startOn ?? (o.light ? o.light.on : !!getAsset(o.assetId)?.light);
