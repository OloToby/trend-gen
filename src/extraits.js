import { envelope } from './analyse.js';

/**
 * Propose les passages les plus énergiques d'un morceau, sans chevauchement.
 * Résolution : une demi-seconde.
 */
export function bestClips(signal, sampleRate, length = 15, count = 3) {
  const hop = Math.round(sampleRate / 2);
  const env = envelope(signal, hop);
  const size = Math.min(env.length, Math.round(length * 2));
  if (!size) return [];
  const scores = [];
  for (let i = 0; i + size <= env.length; i++) {
    let s = 0;
    for (let k = i; k < i + size; k++) s += env[k];
    // Prime à l'attaque : un extrait qui démarre sur une montée accroche mieux.
    const rise = Math.max(0, env[i] - (env[i - 1] ?? env[i]));
    scores.push({ i, score: s / size + rise * 0.5 });
  }
  scores.sort((a, b) => b.score - a.score);
  const picked = [];
  for (const c of scores) {
    if (picked.length === count) break;
    if (picked.every((p) => Math.abs(p.i - c.i) >= size)) picked.push(c);
  }
  return picked.map((c) => ({ start: (c.i * hop) / sampleRate, duration: (size * hop) / sampleRate }));
}

/** Hauteurs (0 à 1) des barres du visuel pour un extrait. */
export function bars(signal, sampleRate, clip, n) {
  const part = signal.subarray(Math.floor(clip.start * sampleRate), Math.floor((clip.start + clip.duration) * sampleRate));
  const env = envelope(part, Math.max(1, Math.floor(part.length / n))).slice(0, n);
  const max = env.reduce((a, b) => Math.max(a, b), 1e-9);
  return Array.from(env, (v) => v / max);
}
