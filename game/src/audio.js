// audio.js — every sound is synthesized with WebAudio: find chimes that climb
// with the combo, a soft wrong buzz, a hint shimmer, a win fanfare and a
// barely-there evening pad. Nothing loads; audio starts on a user gesture.

let ctx = null;
let master = null;
let padNodes = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startPad();
  return ctx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.03);
  return muted;
}

function tone(freq, start, dur, type, gain, slideTo) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function playFind(combo) {
  if (!ensureAudio()) return;
  const step = Math.min(combo - 1, PENTATONIC.length - 3);
  tone(PENTATONIC[step], 0, 0.35, "sine", 0.28);
  tone(PENTATONIC[step + 2], 0.07, 0.42, "sine", 0.24);
  tone(PENTATONIC[step] * 2, 0.02, 0.2, "triangle", 0.08);
}

export function playWrong() {
  if (!ensureAudio()) return;
  tone(196, 0, 0.28, "sawtooth", 0.1, 147);
  tone(185, 0.02, 0.28, "square", 0.05, 139);
}

export function playHint() {
  if (!ensureAudio()) return;
  for (let i = 0; i < 5; i++) tone(1567.98 + i * 220, i * 0.06, 0.3, "sine", 0.09);
}

export function playTick() {
  if (!ensureAudio()) return;
  tone(1174.66, 0, 0.07, "square", 0.05);
}

export function playClick() {
  if (!ensureAudio()) return;
  tone(783.99, 0, 0.09, "triangle", 0.12);
}

export function playWin() {
  if (!ensureAudio()) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
  notes.forEach((f, i) => {
    tone(f, i * 0.13, 0.55, "triangle", 0.22);
    tone(f / 2, i * 0.13, 0.55, "sine", 0.12);
  });
}

export function playLose() {
  if (!ensureAudio()) return;
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.22, 0.5, "triangle", 0.18));
}

function startPad() {
  if (!ctx || padNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.028;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 640;
  const oscs = [130.81, 196.0, 261.63].map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i === 2 ? "sine" : "triangle";
    o.frequency.value = f;
    o.detune.value = i * 4 - 4;
    o.connect(filter);
    o.start();
    return o;
  });
  filter.connect(gain).connect(master);
  padNodes = { oscs, gain };
}
