import { test } from 'node:test';
import assert from 'node:assert';
import { rankMatches, tokenize, adfToText } from '../src/core/similarity.js';
import { SEED_RESOLUTIONS } from '../src/core/seed.js';

test('paraphrased VPN ticket matches VPN resolution first and is reusable', () => {
  const m = rankMatches({ summary: 'VPN keeps dropping on home wifi, reconnects repeatedly' }, SEED_RESOLUTIONS);
  assert.equal(m[0].key, 'DEMO-101');
  assert.equal(m[0].reusable, true);
});

test('password reset email matches auth resolution', () => {
  const m = rankMatches({ summary: 'Reset password email not received, checked spam' }, SEED_RESOLUTIONS);
  assert.equal(m[0].key, 'DEMO-102');
});

test('unrelated ticket gets no reusable match (precision gate)', () => {
  const m = rankMatches({ summary: 'Office chair armrest broken, need replacement' }, SEED_RESOLUTIONS);
  assert.ok(m.every(x => !x.reusable));
});

test('tokenize drops stopwords and punctuation', () => {
  assert.deepEqual(tokenize('The VPN, is DOWN!'), ['vpn', 'down']);
});

test('adfToText flattens nested ADF', () => {
  const adf = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello' }, { type: 'text', text: 'world' }] }] };
  assert.match(adfToText(adf), /hello\s+world/);
});

test('empty query returns no matches', () => {
  assert.deepEqual(rankMatches({ summary: '' }, SEED_RESOLUTIONS), []);
});
