// WebAudio synth: no samples, everything is oscillators. The find chime
// climbs a pentatonic ladder with your streak, so a hot run sounds like one.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98];

export const sfx = {
  unlock() { ensure(); },
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  find(streak) {
    const base = LADDER[Math.min(streak, LADDER.length - 1)];
    tone(base, 0, 0.32, 'sine', 0.18);
    tone(base * 1.5, 0.06, 0.36, 'sine', 0.13);
    tone(base * 2, 0.12, 0.4, 'triangle', 0.09);
  },
  wrong() {
    tone(196, 0, 0.22, 'sawtooth', 0.07);
    tone(185, 0.05, 0.26, 'sawtooth', 0.06);
  },
  hint() {
    tone(1318.51, 0, 0.3, 'sine', 0.1);
    tone(1760, 0.1, 0.34, 'sine', 0.08);
    tone(2093, 0.2, 0.4, 'sine', 0.06);
  },
  tick() { tone(1046.5, 0, 0.05, 'square', 0.035); },
  complete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.55, 'triangle', 0.15));
  },
  fail() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.12));
  },
};
