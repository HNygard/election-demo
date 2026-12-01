import test from 'node:test';
import assert from 'node:assert/strict';
import { Cloud, normalise } from './words.js';

test('normalise trims, lowercases, collapses space', () => {
  assert.equal(normalise('  Better   Code Review '), 'better code review');
});
test('normalise rejects empty, too short, too long, non-string', () => {
  assert.equal(normalise(''), null);
  assert.equal(normalise('a'), null);
  assert.equal(normalise('x'.repeat(41)), null);
  assert.equal(normalise(42), null);
});
test('cloud counts same word case-insensitively and sorts by count', () => {
  const c = new Cloud('q');
  c.add('Tests'); c.add('tests'); c.add('docs');
  assert.deepEqual(c.snapshot().words, [{ text: 'tests', count: 2 }, { text: 'docs', count: 1 }]);
  assert.equal(c.snapshot().total, 3);
});
test('a vote on an existing item is just another add of the same text', () => {
  const c = new Cloud('q');
  c.add('docs');
  c.add('Docs ');   // what a tap on the "docs" item sends, or someone typing it
  assert.deepEqual(c.snapshot().words, [{ text: 'docs', count: 2 }]);
});
