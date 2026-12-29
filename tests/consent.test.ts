import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allowedScripts, mustAsk, readConsent, type OptionalScript } from '../src/shared/consent/consent.ts';

const script = (id: string): OptionalScript => ({ id, name: id, provider: 'x', purpose: 'x', src: `https://example.com/${id}.js` });
const now = Date.parse('2027-01-01'), a = script('a'), b = script('b');
const answer = (allowed: string[], asked: string[], at = '2026-12-01') => readConsent(JSON.stringify({ allowed, asked, at }), now);

test('nothing loads without a recorded yes', () => {
  assert.deepEqual(allowedScripts([a, b], null), []);
  assert.deepEqual(allowedScripts([a, b], answer([], ['a', 'b'])), []);
  assert.deepEqual(allowedScripts([a, b], answer(['a'], ['a', 'b'])), [a]);
});
test('asks only when there is something new to ask about', () => {
  assert.equal(mustAsk([], null), false);
  assert.equal(mustAsk([a], null), true);
  assert.equal(mustAsk([a], answer([], ['a'])), false);
  assert.equal(mustAsk([a, b], answer(['a'], ['a'])), true);
});
test('old or damaged answers count as no answer', () => {
  assert.equal(answer(['a'], ['a'], '2025-06-01'), null);
  assert.equal(readConsent('{"allowed":"a"}', now), null);
  assert.equal(readConsent('oops', now), null);
});
