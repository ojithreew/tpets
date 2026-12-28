import { clamp } from '../utils/pixel.js';

let audioCtx = null;
let masterGain = null;
let compressor = null;
let noiseBuffer = null;
let lastPurrTime = 0;
let lastStepTime = 0;
let musicInterval = null;
let musicStep = 0;
let radioState = null;

const MASTER_VOLUME = 3.0;

export function setRadioState(state) {
  radioState = state;
}

export function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = MASTER_VOLUME;

      compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 8;
      compressor.ratio.value = 14;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.18;

      masterGain.connect(compressor);
      compressor.connect(audioCtx.destination);

      const len = Math.floor(audioCtx.sampleRate * 0.4);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function out() {
  return masterGain || audioCtx.destination;
}

function tone(freq1, freq2, dur, type = 'triangle', vol = 0.06, delay = 0, withDelay = false) {
  ensureAudio();
  if (!audioCtx) return;
  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq1, now);
  if (freq2 !== freq1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq2), now + dur);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.015, dur * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  if (withDelay) {
    const dly = audioCtx.createDelay(0.5);
    dly.delayTime.value = 0.12;
    const fb = audioCtx.createGain();
    fb.gain.value = 0.22;
    const wet = audioCtx.createGain();
    wet.gain.value = 0.28;
    gain.connect(dly);
    dly.connect(fb);
    fb.connect(dly);
    dly.connect(wet);
    wet.connect(out());
  }
  gain.connect(out());
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function noiseBurst(dur, filterFreq, q = 1.5, vol = 0.035, delay = 0) {
  ensureAudio();
  if (!audioCtx || !noiseBuffer) return;
  const now = audioCtx.currentTime + delay;
  const src = audioCtx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, now);
  filter.Q.setValueAtTime(q, now);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(out());
  src.start(now);
  src.stop(now + dur + 0.02);
}

export const sfx = {
  call(pitch = 1) {
    sfx.meow(pitch);
    if (pitch < 0.8) {
      tone(180 * pitch + 120, 90 * pitch + 60, 0.14, 'sawtooth', 0.09, 0.02);
    } else if (pitch > 1.2) {
      tone(880 * pitch, 1180 * pitch, 0.08, 'sine', 0.12, 0.03);
    }
  },
  meow(pitch = 1) {
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    osc.type = 'triangle';
    const base = 470 * pitch + Math.random() * 50;
    osc.frequency.setValueAtTime(base * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(base * 0.78, now + 0.28);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 * pitch, now);
    filter.Q.setValueAtTime(2.5, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out());
    osc.start(now);
    osc.stop(now + 0.32);
  },
  purr() {
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    if (now - lastPurrTime < 0.24) return;
    lastPurrTime = now;
    const osc = audioCtx.createOscillator();
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(52, now);
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(0.07, now);
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(175, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.10, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(out());
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.26);
    lfo.stop(now + 0.26);
  },
  chirp() { tone(560, 920, 0.11, 'sine', 0.18); },
  yawn() {
    tone(520, 290, 0.34, 'triangle', 0.18);
    tone(660, 410, 0.20, 'sine', 0.09, 0.05);
  },
  step() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    if (now - lastStepTime < 0.17) return;
    lastStepTime = now;
    noiseBurst(0.04, 380 + Math.random() * 120, 1.2, 0.06);
  },
  jump() { tone(260, 560, 0.14, 'triangle', 0.20); },
  land() { tone(135, 65, 0.08, 'sine', 0.18); },
  munch() {
    tone(210 + Math.random() * 90, 110, 0.06, 'square', 0.10);
    noiseBurst(0.045, 1300, 1.6, 0.07);
  },
  slurp() {
    noiseBurst(0.11, 950, 2.2, 0.09);
    tone(340, 520, 0.11, 'sine', 0.10);
  },
  pop(f = 380) { tone(f, f * 1.4, 0.08, 'triangle', 0.18); },
  click(f = 520) { tone(f, f * 0.78, 0.05, 'square', 0.10); },
  fridgeOpen() {
    tone(280, 480, 0.13, 'triangle', 0.18);
    noiseBurst(0.09, 1400, 1.0, 0.07);
  },
  fridgeClose() { tone(220, 95, 0.10, 'triangle', 0.18); },
  yarnBounce(strength = 0.5) {
    tone(140, 75, 0.08, 'sine', clamp(strength * 0.18, 0.06, 0.18));
    noiseBurst(0.05, 600, 1.5, 0.06);
  },
  ballBounce(strength = 0.6) {
    tone(180 + strength * 80, 340 + strength * 90, 0.09, 'sine', clamp(strength * 0.22, 0.08, 0.22));
  },
  mouseWind() {
    for (let i = 0; i < 4; i++) {
      tone(760 + i * 80, 620 + i * 60, 0.03, 'square', 0.08, i * 0.048);
    }
  },
  squeak() {
    tone(980, 1450, 0.07, 'sine', 0.18);
    tone(1420, 880, 0.09, 'sine', 0.15, 0.055);
  },
  duckQuack() {
    tone(680, 520, 0.09, 'sawtooth', 0.10);
    tone(760, 490, 0.11, 'sawtooth', 0.09, 0.11);
  },
  dig() {
    noiseBurst(0.14, 1750, 0.9, 0.10);
    noiseBurst(0.12, 1400, 1.1, 0.08, 0.16);
  },
  plop() {
    tone(320, 150, 0.09, 'sine', 0.18);
    tone(220, 410, 0.10, 'sine', 0.14, 0.07);
  },
  cleanChime() {
    tone(523, 523, 0.11, 'triangle', 0.18, 0);
    tone(659, 659, 0.11, 'triangle', 0.18, 0.08);
    tone(784, 784, 0.18, 'triangle', 0.18, 0.16);
  },
  leaf() { noiseBurst(0.12, 2200, 1.2, 0.07); },
  shh() { noiseBurst(0.14, 2800, 2.0, 0.07); },
  radioClick() {
    tone(420, 180, 0.045, 'square', 0.16);
    tone(920, 1180, 0.045, 'triangle', 0.11, 0.035);
  },
  danceSwitch() {
    tone(587, 587, 0.07, 'triangle', 0.18);
    tone(880, 880, 0.11, 'triangle', 0.18, 0.05);
  },
  chimeTime(mode) {
    if (mode === 'day') {
      tone(523, 659, 0.12, 'sine', 0.18);
      tone(784, 1046, 0.17, 'sine', 0.14, 0.08);
    } else if (mode === 'sunset') {
      tone(440, 392, 0.14, 'triangle', 0.18);
      tone(349, 294, 0.19, 'sine', 0.14, 0.10);
    } else {
      tone(392, 330, 0.14, 'sine', 0.16);
      tone(262, 247, 0.22, 'sine', 0.14, 0.10);
    }
  }
};

export const TRACKS = [
  {
    name: 'Ceria',
    tempo: 190,
    lead: [
      523, 659, 784, 659, 880, 784, 659, 587,
      523, 587, 659, 523, 659, 784, 880, 0
    ],
    bass: [
      262, 0, 262, 0, 349, 0, 349, 0,
      392, 0, 392, 0, 262, 0, 392, 0
    ],
    arp: [
      0, 523, 0, 659, 0, 523, 0, 659,
      0, 659, 0, 784, 0, 659, 0, 523
    ],
    wave: 'triangle',
    arpWave: 'sine'
  },
  {
    name: 'Santai',
    tempo: 260,
    lead: [
      349, 440, 523, 0, 440, 523, 659, 0,
      587, 523, 440, 0, 392, 440, 349, 0
    ],
    bass: [
      175, 0, 0, 175, 220, 0, 0, 220,
      233, 0, 0, 233, 196, 0, 0, 175
    ],
    arp: [
      0, 440, 0, 523, 0, 440, 0, 523,
      0, 523, 0, 659, 0, 523, 0, 440
    ],
    wave: 'sine',
    arpWave: 'triangle'
  },
  {
    name: 'Disko',
    tempo: 150,
    lead: [
      440, 440, 523, 587, 659, 587, 523, 392,
      440, 523, 659, 784, 659, 587, 523, 440
    ],
    bass: [
      110, 220, 110, 220, 131, 262, 131, 262,
      147, 294, 147, 294, 165, 330, 165, 196
    ],
    arp: [
      0, 880, 0, 1046, 0, 880, 0, 1046,
      0, 1046, 0, 1174, 0, 1046, 0, 880
    ],
    wave: 'square',
    arpWave: 'triangle'
  }
];

export function stopMusic() {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
}

export function startMusic(trackIdx) {
  stopMusic();
  const tr = TRACKS[trackIdx];
  musicStep = 0;
  const playStep = () => {
    if (!audioCtx || !radioState || !radioState.on) return;
    const i = musicStep % tr.lead.length;
    const l = tr.lead[i];
    const b = tr.bass[i];
    const a = tr.arp ? tr.arp[i] : 0;
    const dur = (tr.tempo / 1000) * 0.85;
    if (l > 0) tone(l, l, dur, tr.wave, tr.wave === 'square' ? 0.08 : 0.16);
    if (b > 0) tone(b, b, dur * 1.6, 'triangle', 0.11);
    if (a > 0) tone(a, a, dur * 0.9, tr.arpWave, 0.06, 0, true);
    musicStep++;
  };
  playStep();
  musicInterval = setInterval(playStep, tr.tempo);
}