import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Logic, type LogicEvent, type LogicObject } from '../src/game/interactions/logic.ts';
import type { Rule } from '../src/shared/types/world.ts';

let n = 0;
const rule = (when: Rule['when'], act: Rule['do'], rest: Partial<Rule> = {}): Rule => ({ id: `r${n++}`, when, do: act, ...rest });
const thing = (id: string, rules: Rule[] = [], rest: Partial<LogicObject> = {}, resetAfter?: number): LogicObject => ({ id, on: false, visible: true, play: { rules, resetAfter }, ...rest });
const play = (...objects: LogicObject[]) => { const events: LogicEvent[] = []; const logic = new Logic(objects, (e) => events.push(e)); logic.start(); return { logic, events, said: () => events.flatMap((e) => (e.type === 'say' ? [e.text] : [])) }; };

test('a button opens a door, then releases itself', () => {
  const { logic } = play(thing('button', [rule('click', 'on'), rule('click', 'toggle', { target: 'door' })], {}, 0.5), thing('door'));
  logic.trigger('button', 'click');
  assert.ok(logic.isOn('door') && logic.isOn('button'));
  logic.tick(0.6);
  assert.ok(logic.isOn('door') && !logic.isOn('button'));
  logic.trigger('button', 'click');
  assert.ok(!logic.isOn('door'));
});

test('a locked chest says so until the key is collected', () => {
  const { logic, said } = play(thing('key', [rule('click', 'collect')]), thing('chest', [rule('click', 'on', { needs: ['key'], otherwise: 'Locked' })]));
  logic.trigger('chest', 'click');
  assert.deepEqual(said(), ['Locked']);
  assert.ok(!logic.isOn('chest'));
  logic.trigger('key', 'click');
  assert.equal(logic.collected, 1);
  logic.trigger('chest', 'click');
  assert.ok(logic.isOn('chest'));
});

test('"all" runs once when the last need is met, and again after one is lost', () => {
  const { logic, said } = play(thing('a', [rule('click', 'toggle')]), thing('b', [rule('click', 'toggle')]), thing('door', [rule('all', 'say', { needs: ['a', 'b'], text: 'open' })]));
  logic.trigger('a', 'click'); assert.equal(said().length, 0);
  logic.trigger('b', 'click'); assert.equal(said().length, 1);
  logic.trigger('a', 'click'); logic.trigger('a', 'click');
  assert.equal(said().length, 2);
});

test('things that trigger each other forever do not hang', () => {
  const { logic } = play(thing('a', [rule('on', 'toggle', { target: 'b' }), rule('off', 'toggle', { target: 'b' }), rule('click', 'toggle')]), thing('b', [rule('on', 'toggle', { target: 'a' }), rule('off', 'toggle', { target: 'a' })]));
  logic.trigger('a', 'click');
  const { logic: blinking } = play(thing('c', [rule('start', 'on'), rule('on', 'off', { delay: 1 }), rule('off', 'on', { delay: 1 })]));
  assert.ok(blinking.isOn('c')); blinking.tick(1); assert.ok(!blinking.isOn('c')); blinking.tick(1); assert.ok(blinking.isOn('c'));
});

test('delay, once, hidden things, missing targets and finishing', () => {
  const { logic, events, said } = play(
    thing('a', [rule('click', 'say', { text: 'late', delay: 2 }), rule('click', 'say', { text: 'first', once: true }), rule('click', 'on', { target: 'deleted' })]),
    thing('ghost', [rule('click', 'say', { text: 'boo' })], { visible: false }), thing('end', [rule('enter', 'finish', { text: 'Done' })]));
  logic.trigger('a', 'click'); logic.trigger('a', 'click'); logic.trigger('ghost', 'click');
  assert.deepEqual(said(), ['first']);
  logic.tick(2);
  assert.deepEqual(said(), ['first', 'late', 'late']);
  logic.trigger('end', 'enter');
  assert.equal(events.at(-1)!.type, 'finish');
  assert.ok(!logic.usable('a'));
});

test('something glowing doesn’t count until it is collected', () => {
  const { logic } = play(thing('gem', [rule('enter', 'collect')], { on: true }), thing('exit', [rule('enter', 'finish', { needs: ['gem'] })]));
  logic.trigger('exit', 'enter');
  assert.equal(logic.finished, false);
  logic.trigger('gem', 'enter');
  logic.trigger('exit', 'enter');
  assert.equal(logic.finished, true);
});
