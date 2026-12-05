import './style.css';
import { demoSignal, mono } from './analyse.js';
import { bars, bestClips } from './extraits.js';

const $ = (id) => document.getElementById(id);
const g = $('view').getContext('2d');
const W = 720, H = 1280, N = 48;
let audio, buffer, signal, clips = [], chosen = 0, heights = [], playing = null, busy = false;

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const status = (t) => ($('status').textContent = t);

function fit(text, y, size, weight) {
  g.font = `${weight} ${size}px "Arial Narrow", "Roboto Condensed", Arial, sans-serif`;
  while (g.measureText(text).width > W - 160 && size > 24) g.font = g.font.replace(`${size}px`, `${--size}px`);
  g.fillText(text, 64, y);
}

function draw(progress = 0, guides = $('zones').checked) {
  g.fillStyle = '#ece6da';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#17171c';
  fit(($('title').value || ' ').toUpperCase(), 230, 100, 800);
  fit($('artist').value, 300, 46, 400);
  const step = (W - 128) / N;
  for (let i = 0; i < N; i++) {
    const h = 8 + (heights[i] ?? 0.04) * 460;
    g.fillStyle = i / N < progress ? '#d8442b' : '#17171c';
    g.fillRect(64 + i * step, 660 - h / 2, step - 5, h);
  }
  g.fillStyle = '#d8442b';
  g.fillRect(64, 940, (W - 128) * progress, 8);
  if (guides) {
    // Zones approximatives souvent couvertes par les boutons et la légende.
    g.fillStyle = 'rgba(23,23,28,0.14)';
    g.fillRect(0, 0, W, 110);
    g.fillRect(0, 1000, W, 280);
    g.fillRect(W - 96, 520, 96, 480);
  }
}

function choose(i) {
  chosen = i;
  stop();
  heights = clips[i] ? bars(signal, buffer.sampleRate, clips[i], N) : [];
  [...$('clips').children].forEach((b, k) => b.setAttribute('aria-checked', String(k === i)));
  draw();
}

function propose() {
  if (!buffer) return;
  clips = bestClips(signal, buffer.sampleRate, Number($('length').value));
  $('clips').replaceChildren(
    ...clips.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.textContent = `${clock(c.start)} → ${clock(c.start + c.duration)}`;
      b.onclick = () => !busy && choose(i);
      return b;
    }),
  );
  $('play').disabled = $('render').disabled = !clips.length;
  choose(0);
}

function load(b) {
  buffer = b;
  signal = mono(Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i)));
  propose();
  status('Passages classés du plus énergique au moins énergique.');
}

async function open(file) {
  if (!file || busy) return;
  if (file.size > 80 * 1024 * 1024) return status('Fichier trop lourd (80 Mo au maximum).');
  audio ??= new AudioContext();
  status('Lecture du fichier…');
  try {
    load(await audio.decodeAudioData(await file.arrayBuffer()));
    $('title').value = file.name.replace(/\.[^.]+$/, '').slice(0, 40);
    draw();
  } catch {
    status('Ce fichier n’a pas pu être lu comme de l’audio.');
  }
}

function stop() {
  if (!playing) return;
  const p = playing;
  playing = null;
  cancelAnimationFrame(p.frame);
  p.source.onended = null;
  p.source.stop();
  $('play').textContent = 'Écouter';
  draw();
}

/** Lit l'extrait en animant le visuel. `extra` reçoit aussi le son (pour l'enregistrement). */
function start(onEnd, extra, guides) {
  const clip = clips[chosen];
  audio.resume();
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  if (extra) source.connect(extra);
  const t0 = audio.currentTime;
  source.start(0, clip.start, clip.duration);
  playing = { source };
  const tick = () => {
    if (!playing) return;
    draw(Math.min(1, (audio.currentTime - t0) / clip.duration), guides ?? $('zones').checked);
    playing.frame = requestAnimationFrame(tick);
  };
  tick();
  source.onended = () => {
    cancelAnimationFrame(playing.frame);
    playing = null;
    onEnd();
  };
}

function render() {
  const type = ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) => window.MediaRecorder?.isTypeSupported(t));
  if (!type) return status('Ce navigateur ne sait pas enregistrer de vidéo.');
  stop();
  busy = true;
  $('render').disabled = $('play').disabled = true;
  $('result').replaceChildren();
  status('Création en cours…');
  const sound = audio.createMediaStreamDestination();
  const stream = new MediaStream([...$('view').captureStream(30).getVideoTracks(), ...sound.stream.getAudioTracks()]);
  const recorder = new MediaRecorder(stream, { mimeType: type });
  const chunks = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type });
    const ext = type.startsWith('video/mp4') ? 'mp4' : 'webm';
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob), download: `extrait.${ext}`, textContent: `Télécharger la vidéo (${ext.toUpperCase()}, ${(blob.size / 1e6).toFixed(1)} Mo)`,
    });
    $('result').replaceChildren(a);
    stream.getTracks().forEach((t) => t.stop());
    busy = false;
    $('render').disabled = $('play').disabled = false;
    status('Vidéo prête.');
    draw();
  };
  draw(0, false);
  recorder.start();
  start(() => recorder.stop(), sound, false);
}

$('file').onchange = (e) => open(e.target.files[0]);
$('demo').onclick = () => {
  if (busy) return;
  audio ??= new AudioContext();
  const data = demoSignal(22050);
  const b = audio.createBuffer(1, data.length, 22050);
  b.copyToChannel(data, 0);
  load(b);
};
$('length').onchange = () => !busy && propose();
for (const id of ['title', 'artist', 'zones']) $(id).addEventListener('input', () => !playing && draw());
$('play').onclick = () => {
  if (playing) return stop();
  start(() => { $('play').textContent = 'Écouter'; draw(); });
  $('play').textContent = 'Arrêter';
};
$('render').onclick = render;
draw();
