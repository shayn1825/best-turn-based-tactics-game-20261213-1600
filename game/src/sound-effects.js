// sound-effects.js — tiny WebAudio bleeps, no files, started on the first click.
let audioCtx = null;

export function wakeSound() {
  if (audioCtx) return;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioCtx = new Ctor();
  } catch (err) { audioCtx = null; }
}

function blip(freq, seconds, type = 'sine', gain = 0.05, slideTo = null) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + seconds);
}

export const sfx = {
  select() { blip(660, 0.07, 'triangle'); },
  move() { blip(440, 0.09, 'triangle', 0.04, 560); },
  hit() { blip(190, 0.14, 'square', 0.05, 90); },
  crit() { blip(980, 0.18, 'square', 0.05, 1400); },
  miss() { blip(900, 0.16, 'sine', 0.04, 420); },
  heal() { blip(620, 0.22, 'sine', 0.05, 940); },
  fall() { blip(700, 0.5, 'sawtooth', 0.04, 80); },
  phase() { blip(523, 0.12, 'triangle'); setTimeout(() => blip(784, 0.14, 'triangle'), 110); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.25, 'triangle', 0.06), i * 140)); },
  defeat() { [392, 330, 262].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'triangle', 0.05), i * 180)); },
};
