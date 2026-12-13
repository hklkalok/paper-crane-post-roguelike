// Tiny WebAudio synth: paper flutters, stamp thumps and a victory jingle.
// No audio files, everything is oscillators and filtered noise.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function paperNoise(dur = 0.12, gain = 0.06) {
  const ac = ensureContext();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  playCard() { paperNoise(0.1, 0.05); tone(660, 0.09, 'triangle', 0.05, 880); },
  hit() { tone(180, 0.14, 'square', 0.07, 70); paperNoise(0.08, 0.08); },
  bigHit() { tone(120, 0.25, 'square', 0.12, 45); paperNoise(0.2, 0.12); },
  block() { tone(420, 0.12, 'sine', 0.09, 300); },
  draw() { paperNoise(0.06, 0.03); },
  hurt() { tone(300, 0.18, 'sawtooth', 0.06, 140); },
  coin() { tone(1180, 0.08, 'sine', 0.07); tone(1560, 0.12, 'sine', 0.07, null, 0.07); },
  heal() { tone(520, 0.16, 'sine', 0.07, 780); },
  select() { tone(840, 0.06, 'triangle', 0.05); },
  endTurn() { tone(440, 0.1, 'triangle', 0.06, 330); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, null, i * 0.17)); },
};
