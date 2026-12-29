import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_CHARACTER, randomCharacter, readCharacter } from '../src/shared/data/character.ts';

test('nobody has a character until they make one', () => {
  for (const nothing of [undefined, null, 'hat', 7]) assert.equal(readCharacter(nothing), null);
});

test('damaged choices fall back one at a time', () => {
  const who = readCharacter({ hat: 'crown', top: 'armor', skin: 'red', hair: '#123abc', extra: true });
  assert.deepEqual(who, { ...DEFAULT_CHARACTER, hat: 'crown', hair: '#123abc' });
});

test('every surprise is a character that can be kept', () => {
  for (let i = 0; i < 200; i++) { const who = randomCharacter(); assert.deepEqual(readCharacter(JSON.parse(JSON.stringify(who))), who); }
});
