// Tiny WebAudio synth: every sound is generated, nothing is loaded.
// A soft pentatonic chime rewards a find (rising with the streak), a low
// wooden knock punishes a wrong click, and a little arpeggio closes a level.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** Create/resume the context; must be called from a user gesture at least once. */
export function wakeAudio() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** Found one: a bell note that climbs the scale with the current streak. */
export function playFound(streak = 0) {
  const note = PENTA[Math.min(streak, PENTA.length - 1)];
  tone(note, 0, 0.45, 'sine', 0.2);
  tone(note * 2, 0.02, 0.3, 'sine', 0.07);
  tone(note * 1.5, 0.07, 0.35, 'triangle', 0.08);
}

/** Wrong click: a dull knock plus a falling buzz. */
export function playWrong() {
  tone(140, 0, 0.16, 'square', 0.07);
  tone(98, 0.03, 0.22, 'triangle', 0.14);
}

/** Hint used: a questioning two-note shimmer. */
export function playHint() {
  tone(987.77, 0, 0.25, 'sine', 0.1);
  tone(1318.51, 0.12, 0.35, 'sine', 0.1);
}

/** Level cleared: a rising lantern-festival arpeggio. */
export function playLevelClear() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.55, 'triangle', 0.16));
}

/** Game over: three descending notes. */
export function playGameOver() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.22, 0.6, 'triangle', 0.15));
}

/** UI click. */
export function playClick() {
  tone(740, 0, 0.08, 'triangle', 0.08);
}

/** Last-seconds tick. */
export function playTick() {
  tone(1174.66, 0, 0.06, 'sine', 0.06);
}
