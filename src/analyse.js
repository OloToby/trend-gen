// Mesures sur le signal, sans dépendance au navigateur.

const HOP = 512;
const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);

/** Crête, niveau moyen (RMS) et échantillons à pleine échelle, sur tous les canaux. */
export function levels(channels) {
  let peak = 0, sum = 0, n = 0, clipped = 0;
  for (const c of channels) {
    for (let i = 0; i < c.length; i++) {
      const a = Math.abs(c[i]);
      if (a > peak) peak = a;
      if (a >= 0.999) clipped++;
      sum += c[i] * c[i];
    }
    n += c.length;
  }
  const rms = Math.sqrt(sum / Math.max(1, n));
  return { peakDb: db(peak), rmsDb: db(rms), crestDb: peak > 0 ? db(peak / rms) : 0, clipped };
}

export function mono(channels) {
  if (channels.length === 1) return channels[0];
  const out = new Float32Array(channels[0].length);
  for (const c of channels) for (let i = 0; i < out.length; i++) out[i] += c[i] / channels.length;
  return out;
}

export function envelope(signal, hop = HOP) {
  const out = new Float32Array(Math.floor(signal.length / hop));
  for (let f = 0; f < out.length; f++) {
    let s = 0;
    for (let i = f * hop; i < (f + 1) * hop; i++) s += signal[i] * signal[i];
    out[f] = Math.sqrt(s / hop);
  }
  return out;
}

/**
 * Tempo par autocorrélation des montées d'énergie, entre 70 et 180 BPM.
 * Peut renvoyer la moitié ou le double du tempo ressenti. `confidence` va de 0 à 1.
 */
export function tempo(signal, sampleRate) {
  const env = envelope(signal);
  const onset = new Float32Array(env.length);
  for (let i = 1; i < env.length; i++) onset[i] = Math.max(0, env[i] - env[i - 1]);
  const mean = onset.reduce((a, b) => a + b, 0) / Math.max(1, onset.length);
  for (let i = 0; i < onset.length; i++) onset[i] -= mean;

  const fps = sampleRate / HOP;
  const corr = (lag) => {
    let s = 0;
    for (let i = lag; i < onset.length; i++) s += onset[i] * onset[i - lag];
    return s / Math.max(1, onset.length - lag);
  };
  const zero = corr(0);
  const min = Math.floor((fps * 60) / 180), max = Math.ceil((fps * 60) / 70);
  if (onset.length < max * 4 || zero <= 1e-12) return null;

  let best = min, score = -Infinity;
  for (let lag = min; lag <= max; lag++) {
    const s = corr(lag) + 0.5 * corr(lag * 2);
    if (s > score) [best, score] = [lag, s];
  }
  // Interpolation parabolique pour dépasser la résolution d'une trame.
  const [a, b, c] = [corr(best - 1), corr(best), corr(best + 1)];
  const shift = a - 2 * b + c === 0 ? 0 : (0.5 * (a - c)) / (a - 2 * b + c);
  const confidence = Math.max(0, Math.min(1, b / zero));
  return confidence < 0.05 ? null : { bpm: (60 * fps) / (best + Math.max(-1, Math.min(1, shift))), confidence };
}

/** Découpe le morceau là où le niveau change nettement (fenêtres d'une seconde). */
export function sections(signal, sampleRate, step = 3, minLength = 6) {
  const sec = envelope(signal, sampleRate);
  const out = [];
  let start = 0;
  const avg = (from, to) => sec.slice(from, to).reduce((a, b) => a + b, 0) / (to - from);
  for (let i = minLength; i <= sec.length - minLength; i++) {
    if (i - start < minLength) continue;
    const change = (k) => Math.abs(db(avg(k, k + minLength) + 1e-6) - db(avg(k - minLength, k) + 1e-6));
    const here = change(i);
    if (here >= step && here >= change(i - 1) && (i + 1 > sec.length - minLength || here >= change(i + 1))) {
      out.push({ start, end: i, rmsDb: db(avg(start, i)) });
      start = i;
    }
  }
  if (sec.length > start) out.push({ start, end: sec.length, rmsDb: db(avg(start, sec.length)) });
  return out;
}

export function analyse(channels, sampleRate) {
  const m = mono(channels);
  return {
    duration: m.length / sampleRate,
    ...levels(channels),
    tempo: tempo(m, sampleRate),
    sections: sections(m, sampleRate),
  };
}

/** Extrait de synthèse : 48 s à 100 BPM, couplet discret, refrain fort, retour au calme. */
export function demoSignal(sampleRate = 22050, bpm = 100) {
  const out = new Float32Array(sampleRate * 48);
  const beat = (60 / bpm) * sampleRate;
  for (let i = 0; i < out.length; i++) {
    const t = i / sampleRate;
    const gain = t >= 16 && t < 32 ? 0.8 : 0.25;
    const since = (i % beat) / sampleRate;
    out[i] = gain * (0.8 * Math.exp(-since * 18) * Math.sin(2 * Math.PI * 70 * t) + 0.12 * Math.sin(2 * Math.PI * 220 * t));
  }
  return out;
}
