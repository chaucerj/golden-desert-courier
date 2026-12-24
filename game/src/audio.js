// audio.js — tiny WebAudio synth: engine hum, desert wind, pickup &
// delivery chimes. Everything starts after the first user input.

let ctx = null;
let master = null;
let engineOsc = null;
let engineGain = null;
let windGain = null;
let muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);

  // Engine: low sawtooth through a muffling low-pass filter.
  engineOsc = ctx.createOscillator();
  engineOsc.type = "sawtooth";
  engineOsc.frequency.value = 55;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  engineGain = ctx.createGain();
  engineGain.gain.value = 0;
  engineOsc.connect(lp).connect(engineGain).connect(master);
  engineOsc.start();

  // Wind: looping filtered noise.
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brownish
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 480;
  bp.Q.value = 0.6;
  windGain = ctx.createGain();
  windGain.gain.value = 0.05;
  src.connect(bp).connect(windGain).connect(master);
  src.start();
}

// speed01: 0..1 of top speed; storm: 0..1 sandstorm intensity.
export function updateAudio(speed01, storm) {
  if (!ctx) return;
  const t = ctx.currentTime;
  engineOsc.frequency.setTargetAtTime(52 + speed01 * 95, t, 0.08);
  engineGain.gain.setTargetAtTime(0.015 + speed01 * 0.05, t, 0.1);
  windGain.gain.setTargetAtTime(0.04 + speed01 * 0.05 + storm * 0.22, t, 0.25);
}

function tone(freq, at, dur, type = "sine", vol = 0.16) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = ctx.currentTime + at;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export function sfxPickup() { tone(880, 0, 0.16); tone(1318, 0.09, 0.22); }
export function sfxParcel() { tone(1046, 0, 0.14, "triangle"); tone(1568, 0.07, 0.18, "triangle"); }
export function sfxDeliver() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.4, "triangle", 0.18));
}
export function sfxThud() { tone(90, 0, 0.18, "sine", 0.22); }
export function sfxFail() { tone(392, 0, 0.35, "triangle"); tone(311, 0.22, 0.5, "triangle"); }

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;
