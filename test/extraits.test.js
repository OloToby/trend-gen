import test from 'node:test';
import assert from 'node:assert/strict';
import { demoSignal } from '../src/analyse.js';
import { bars, bestClips } from '../src/extraits.js';

const SR = 22050;
const signal = demoSignal(SR);

test('le premier extrait tombe sur le passage fort (16 s à 32 s)', () => {
  const [best] = bestClips(signal, SR, 15);
  assert.ok(best.start >= 15 && best.start <= 17.5, `début ${best.start}`);
});

test('les extraits ne se chevauchent pas', () => {
  const clips = bestClips(signal, SR, 12).sort((a, b) => a.start - b.start);
  assert.equal(clips.length, 3);
  clips.slice(1).forEach((c, i) => assert.ok(c.start >= clips[i].start + clips[i].duration));
});

test('un morceau plus court que demandé donne un seul extrait entier', () => {
  const clips = bestClips(signal.subarray(0, SR * 8), SR, 15);
  assert.equal(clips.length, 1);
  assert.equal(clips[0].duration, 8);
});

test('les barres sont normalisées', () => {
  const b = bars(signal, SR, { start: 0, duration: 48 }, 40);
  assert.equal(b.length, 40);
  assert.equal(Math.max(...b), 1);
});

test('un signal vide ne plante pas', () => assert.deepEqual(bestClips(new Float32Array(0), SR), []));
