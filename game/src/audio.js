// Tiny WebAudio synth: no audio files, every sound is a few oscillators.

let context = null;

function ensureContext() {
  if (!context && typeof window !== 'undefined' && window.AudioContext) {
    context = new window.AudioContext();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, start, length, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  const at = ctx.currentTime + start;
  gain.gain.setValueAtTime(gainValue, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(at);
  oscillator.stop(at + length + 0.02);
}

export function playFound(combo) {
  const base = 620 + Math.min(combo, 8) * 60;
  tone(base, 0, 0.16, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.2, 'sine', 0.14);
}

export function playWrong() {
  tone(180, 0, 0.22, 'sawtooth', 0.07);
  tone(140, 0.08, 0.24, 'sawtooth', 0.06);
}

export function playHint() {
  tone(880, 0, 0.14, 'triangle', 0.12);
  tone(1174, 0.1, 0.18, 'triangle', 0.1);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((note, index) => tone(note, index * 0.13, 0.34, 'triangle', 0.15));
}

export function playClick() {
  tone(440, 0, 0.07, 'triangle', 0.08);
}
