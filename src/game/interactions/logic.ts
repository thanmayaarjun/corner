import type { ObjectPlay, Rule, TriggerId } from '@/shared/types/world';

/**
 * The rules of a playing world, with no rendering and no clock of its own.
 * Each object is a small machine: on or off, visible or not, collected or not.
 * Rules connect them. A visual logic editor can sit on top of the same rules.
 */
export interface LogicObject { id: string; play: ObjectPlay; on: boolean; visible: boolean }
export interface ObjectState { on: boolean; visible: boolean; collected: boolean }
export type LogicEvent =
  | { type: 'changed' | 'collected' | 'teleport'; id: string }
  | { type: 'say' | 'finish'; id: string; text: string };

/** Things that point at each other must not lock up the page. */
const MAX_DEPTH = 24, MAX_PER_STEP = 400, MAX_TIMERS = 500;

interface Timer { left: number; run: () => void; resets?: string }

export class Logic {
  readonly states = new Map<string, ObjectState>();
  /** Ids that some rule collects. */
  readonly collectable: ReadonlySet<string>;
  finished = false;
  private rules = new Map<string, Rule[]>();
  private waiting: { owner: string; rule: Rule; met: boolean }[] = [];
  private used = new Set<Rule>();
  private timers: Timer[] = [];
  private budget = MAX_PER_STEP;
  private resets = new Map<string, number>();
  private emit: (e: LogicEvent) => void;

  constructor(objects: LogicObject[], emit: (e: LogicEvent) => void) {
    this.emit = emit;
    const collectable = new Set<string>();
    for (const o of objects) {
      this.states.set(o.id, { on: o.on, visible: o.visible, collected: false });
      if (o.play.resetAfter) this.resets.set(o.id, o.play.resetAfter);
      const rules = o.play.rules ?? [];
      this.rules.set(o.id, rules);
      for (const rule of rules) {
        if (rule.when === 'all' && rule.needs?.length) this.waiting.push({ owner: o.id, rule, met: false });
      }
    }
    for (const [owner, rules] of this.rules) for (const r of rules) { const id = r.target ?? owner; if (r.do === 'collect' && this.states.has(id)) collectable.add(id); }
    this.collectable = collectable;
  }

  get collected() { let n = 0; for (const id of this.collectable) if (this.states.get(id)!.collected) n++; return n; }

  /** On, open or collected: what `needs` asks about. Something to pick up only counts once it has been, even if it glows. */
  isOn(id: string) { const s = this.states.get(id); return !!s && (this.collectable.has(id) ? s.collected : s.on); }
  has(id: string, when: TriggerId) { return !!this.rules.get(id)?.some((r) => r.when === when); }
  /** Whether clicking this does anything right now. */
  usable(id: string) {
    const s = this.states.get(id);
    return !this.finished && !!s?.visible && !!this.rules.get(id)?.some((r) => r.when === 'click' && !this.used.has(r));
  }

  start() {
    for (const id of this.rules.keys()) this.fire(id, 'start', 0);
    this.checkWaiting(0);
  }

  /** Something happened to an object from outside: a click, a footstep. */
  trigger(id: string, when: 'click' | 'near' | 'enter' | 'leave') {
    if (this.finished || !this.states.get(id)?.visible) return;
    this.budget = MAX_PER_STEP;
    this.fire(id, when, 0);
  }

  tick(seconds: number) {
    if (this.finished || !this.timers.length) return;
    this.budget = MAX_PER_STEP;
    const due: Timer[] = [];
    this.timers = this.timers.filter((t) => { t.left -= seconds; if (t.left > 1e-6) return true; due.push(t); return false; });
    for (const t of due.sort((a, b) => a.left - b.left)) t.run();
  }

  private fire(id: string, when: TriggerId, depth: number) {
    // A snapshot: every rule for this moment runs, whatever the first ones change.
    for (const rule of this.rules.get(id) ?? []) if (rule.when === when) this.consider(id, rule, depth);
  }

  private consider(owner: string, rule: Rule, depth: number) {
    if (this.finished || depth > MAX_DEPTH || this.used.has(rule)) return;
    if (rule.needs && !rule.needs.every((id) => this.isOn(id))) {
      if (rule.otherwise) this.emit({ type: 'say', id: owner, text: rule.otherwise });
      return;
    }
    if (rule.once) this.used.add(rule);
    if (rule.delay) this.later(rule.delay, () => this.run(owner, rule, 0));
    else this.run(owner, rule, depth);
  }

  private later(left: number, run: () => void, resets?: string) { if (this.timers.length < MAX_TIMERS) this.timers.push({ left, run, resets }); }

  private run(owner: string, rule: Rule, depth: number) {
    if (this.finished || --this.budget < 0) return;
    const id = rule.target ?? owner, s = this.states.get(id);
    switch (rule.do) {
      case 'say': if (rule.text) this.emit({ type: 'say', id: owner, text: rule.text }); return;
      case 'finish': this.finished = true; this.timers = []; this.emit({ type: 'finish', id: owner, text: rule.text ?? '' }); return;
    }
    if (!s) return; // The target was deleted.
    switch (rule.do) {
      case 'toggle': this.set(id, !s.on, depth); return;
      case 'on': this.set(id, true, depth); return;
      case 'off': this.set(id, false, depth); return;
      case 'show': case 'hide': {
        const visible = rule.do === 'show';
        if (s.visible === visible || s.collected) return;
        s.visible = visible;
        this.emit({ type: 'changed', id });
        return;
      }
      case 'collect':
        if (s.collected || !s.visible) return;
        s.collected = true; s.visible = false;
        this.emit({ type: 'changed', id });
        this.emit({ type: 'collected', id });
        this.fire(id, 'on', depth + 1);
        this.checkWaiting(depth + 1);
        return;
      case 'teleport': this.emit({ type: 'teleport', id }); return;
    }
  }

  private set(id: string, on: boolean, depth: number) {
    const s = this.states.get(id)!, reset = this.resets.get(id);
    if (reset) {
      this.timers = this.timers.filter((t) => t.resets !== id);
      if (on) this.later(reset, () => this.set(id, false, 0), id);
    }
    if (s.on === on) return;
    s.on = on;
    this.emit({ type: 'changed', id });
    this.fire(id, on ? 'on' : 'off', depth + 1);
    this.checkWaiting(depth + 1);
  }

  /** `all` rules run at the moment their last need is met, and again only after one was lost. */
  private checkWaiting(depth: number) {
    for (const w of this.waiting) {
      const met = w.rule.needs!.every((id) => this.isOn(id));
      if (met === w.met) continue;
      w.met = met;
      if (met) this.consider(w.owner, w.rule, depth);
    }
  }
}
