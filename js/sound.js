// Tiny Web Audio synth: every UI sound is generated from layered tones + filtered noise.
const TAIL = 0.05;
const MASTER_BOOST = 4;
const STORAGE = 'portfolio.sound';

const noise = (f, peak = 0.13) => ({ kind: 'noise', filterType: 'bandpass', filterFrequency: f, filterQ: 1.4, attack: 0.001, decay: 0.022, peak });
const btn = (f) => ({ masterGain: 0.85, layers: [noise(1700), { kind: 'tone', waveform: 'square', frequency: f, attack: 0.002, decay: 0.055, peak: 0.03 }] });
const keyDown = (lp, f, g, bp) => ({ masterGain: 0.55, layers: [
  { kind: 'noise', filterType: 'lowpass', filterFrequency: lp, filterQ: 0.9, attack: 0.001, decay: 0.05, peak: 0.2 },
  { kind: 'tone', waveform: 'sine', frequency: f, glideTo: g, glideTime: 0.035, attack: 0.001, decay: 0.07, peak: 0.07 },
  { kind: 'noise', filterType: 'bandpass', filterFrequency: bp, filterQ: 3, attack: 0.001, decay: 0.012, peak: 0.07 },
] });

export const presets = {
  'ui-tick': { masterGain: 1.1, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 2600, filterQ: 1.8, attack: 0.001, decay: 0.012, peak: 0.07 },
    { kind: 'tone', waveform: 'sine', frequency: 1500, attack: 0.001, decay: 0.012, peak: 0.008 }] },
  'ui-hover': { masterGain: 0.9, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 5600, filterQ: 2.2, attack: 0.001, decay: 0.014, peak: 0.05 },
    { kind: 'tone', waveform: 'sine', frequency: 3100, attack: 0.001, decay: 0.02, peak: 0.008 }] },
  'ui-press': { masterGain: 0.45, layers: [
    { kind: 'tone', waveform: 'sine', frequency: 880, glideTo: 1760, glideTime: 0.07, attack: 0.003, decay: 0.16, peak: 0.055 },
    { kind: 'tone', waveform: 'sine', frequency: 2637, offset: 0.06, attack: 0.002, decay: 0.1, peak: 0.015 }],
    shimmer: { delay: 0.09, feedback: 0.24, wet: 0.16, lowpass: 5200 } },
  'scroll-down': { masterGain: 1.8, layers: [{ kind: 'noise', filterType: 'bandpass', filterFrequency: 1046.5 * 3.1, filterQ: 2.2, attack: 0.002, decay: 0.006, peak: 0.06 }] },
  'scroll-up': { masterGain: 1.8, layers: [{ kind: 'noise', filterType: 'bandpass', filterFrequency: 1396.91 * 3.1, filterQ: 2.2, attack: 0.002, decay: 0.006, peak: 0.06 }] },
  'ui-select': { masterGain: 0.42, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 3244, filterQ: 3.5, attack: 0.001, decay: 0.006, peak: 0.05 },
    { kind: 'tone', waveform: 'sine', frequency: 1567.98, glideTo: 1318.51, glideTime: 0.03, attack: 0.002, decay: 0.05, peak: 0.03 },
    { kind: 'tone', waveform: 'sine', frequency: 783.99, attack: 0.002, decay: 0.04, peak: 0.012 }] },
  flap: { masterGain: 1.4, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 1900, filterQ: 1.4, attack: 0.001, decay: 0.009, peak: 0.06 },
    { kind: 'tone', waveform: 'sine', frequency: 210, glideTo: 150, glideTime: 0.02, attack: 0.001, decay: 0.022, peak: 0.012 }] },
  'ui-chime': { masterGain: 0.38, layers: [
    { kind: 'tone', waveform: 'sine', frequency: 659.25, attack: 0.006, decay: 0.22, peak: 0.035 },
    { kind: 'tone', waveform: 'sine', frequency: 987.77, offset: 0.07, attack: 0.006, decay: 0.28, peak: 0.03 },
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 5200, filterQ: 2, attack: 0.002, decay: 0.02, peak: 0.02 }],
    shimmer: { delay: 0.12, feedback: 0.22, wet: 0.14, lowpass: 4200 } },
  ready: { masterGain: 0.48, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 3600, filterQ: 1.8, attack: 0.001, decay: 0.02, peak: 0.11 },
    { kind: 'tone', waveform: 'triangle', frequency: 330, glideTo: 660, glideTime: 0.12, offset: 0.012, attack: 0.004, decay: 0.16, peak: 0.055 },
    { kind: 'tone', waveform: 'sine', frequency: 990, offset: 0.13, attack: 0.004, decay: 0.22, peak: 0.06 }],
    shimmer: { delay: 0.1, feedback: 0.16, wet: 0.1, lowpass: 4200 } },
  arrival: { masterGain: 0.44, layers: [
    { kind: 'noise', filterType: 'lowpass', filterFrequency: 900, filterQ: 0.8, attack: 0.05, decay: 0.24, peak: 0.035 },
    { kind: 'tone', waveform: 'sine', frequency: 220, glideTo: 440, glideTime: 0.32, attack: 0.04, decay: 0.34, peak: 0.055 },
    { kind: 'tone', waveform: 'sine', frequency: 659.25, offset: 0.12, attack: 0.045, decay: 0.32, peak: 0.04 },
    { kind: 'tone', waveform: 'sine', frequency: 987.77, offset: 0.19, attack: 0.045, decay: 0.34, peak: 0.032 }],
    shimmer: { delay: 0.16, feedback: 0.28, wet: 0.18, lowpass: 3200 } },
  page: { masterGain: 0.38, layers: [
    { kind: 'noise', filterType: 'lowpass', filterFrequency: 1800, filterQ: 0.7, attack: 0.006, decay: 0.08, peak: 0.11 },
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 4200, filterQ: 1.2, offset: 0.04, attack: 0.004, decay: 0.065, peak: 0.08 },
    { kind: 'tone', waveform: 'sine', frequency: 2400, offset: 0.075, attack: 0.002, decay: 0.045, peak: 0.02 }] },
  success: { masterGain: 0.5, layers: [
    { kind: 'tone', waveform: 'sine', frequency: 880, attack: 0.004, decay: 0.09, peak: 0.06 },
    { kind: 'tone', waveform: 'sine', frequency: 1108.73, offset: 0.06, attack: 0.004, decay: 0.1, peak: 0.06 },
    { kind: 'tone', waveform: 'sine', frequency: 1318.51, offset: 0.12, attack: 0.004, decay: 0.18, peak: 0.07 }],
    shimmer: { delay: 0.1, feedback: 0.22, wet: 0.16, lowpass: 4500 } },
  // Pocket-pet buttons
  'btn-feed': btn(523.25), 'btn-pet': btn(659.25), 'btn-sleep': btn(783.99),
  nom: { masterGain: 0.7, layers: [
    { kind: 'noise', filterType: 'lowpass', filterFrequency: 900, filterQ: 1, attack: 0.004, decay: 0.07, peak: 0.1 },
    { kind: 'tone', waveform: 'triangle', frequency: 280, glideTo: 170, glideTime: 0.08, attack: 0.004, decay: 0.08, peak: 0.05 }] },
  yum: { masterGain: 0.31, layers: [
    { kind: 'tone', waveform: 'square', frequency: 659.25, attack: 0.004, decay: 0.08, peak: 0.038 },
    { kind: 'tone', waveform: 'square', frequency: 880, offset: 0.08, attack: 0.004, decay: 0.08, peak: 0.038 },
    { kind: 'tone', waveform: 'square', frequency: 1318.51, offset: 0.16, attack: 0.004, decay: 0.17, peak: 0.042 }],
    shimmer: { delay: 0.1, feedback: 0.22, wet: 0.16, lowpass: 5000 } },
  purr: { masterGain: 0.5, layers: [
    { kind: 'tone', waveform: 'triangle', frequency: 523.25, glideTo: 784, glideTime: 0.1, attack: 0.012, decay: 0.15, peak: 0.05 },
    { kind: 'tone', waveform: 'triangle', frequency: 784, glideTo: 659.25, glideTime: 0.1, offset: 0.15, attack: 0.012, decay: 0.18, peak: 0.045 }],
    shimmer: { delay: 0.12, feedback: 0.2, wet: 0.14, lowpass: 3500 } },
  blip: { masterGain: 0.71, layers: [
    { kind: 'tone', waveform: 'square', frequency: 1174.66, glideTo: 1567.98, glideTime: 0.07, attack: 0.003, decay: 0.09, peak: 0.028 }],
    shimmer: { delay: 0.08, feedback: 0.24, wet: 0.18, lowpass: 6000 } },
  yawn: { masterGain: 0.25, layers: [
    { kind: 'tone', waveform: 'triangle', frequency: 660, glideTo: 220, glideTime: 0.45, attack: 0.03, decay: 0.5, peak: 0.06 },
    { kind: 'noise', filterType: 'lowpass', filterFrequency: 1200, filterQ: 0.7, attack: 0.08, decay: 0.42, peak: 0.028 }],
    shimmer: { delay: 0.16, feedback: 0.22, wet: 0.14, lowpass: 2000 } },
  wake: { masterGain: 0.42, layers: [
    { kind: 'tone', waveform: 'square', frequency: 440, glideTo: 880, glideTime: 0.12, attack: 0.005, decay: 0.15, peak: 0.042 },
    { kind: 'tone', waveform: 'square', frequency: 1318.51, offset: 0.14, attack: 0.004, decay: 0.13, peak: 0.032 }],
    shimmer: { delay: 0.1, feedback: 0.24, wet: 0.16, lowpass: 5200 } },
  // Keyboard
  'key-down-0': keyDown(1400, 170, 110, 3800),
  'key-down-1': keyDown(1250, 160, 104, 3500),
  'key-down-2': keyDown(1550, 182, 118, 4100),
  'key-down-big': { masterGain: 0.6, layers: [
    { kind: 'noise', filterType: 'lowpass', filterFrequency: 950, filterQ: 0.9, attack: 0.001, decay: 0.06, peak: 0.22 },
    { kind: 'tone', waveform: 'sine', frequency: 125, glideTo: 80, glideTime: 0.04, attack: 0.001, decay: 0.09, peak: 0.08 },
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 1900, filterQ: 4, offset: 0.014, attack: 0.001, decay: 0.03, peak: 0.05 }] },
  'key-up': { masterGain: 0.45, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 2700, filterQ: 2, attack: 0.001, decay: 0.018, peak: 0.08 },
    { kind: 'noise', filterType: 'lowpass', filterFrequency: 900, filterQ: 0.8, attack: 0.001, decay: 0.03, peak: 0.05 }] },
  'power-on': { masterGain: 0.4, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 2400, filterQ: 2, attack: 0.001, decay: 0.02, peak: 0.08 },
    { kind: 'tone', waveform: 'sine', frequency: 180, glideTo: 540, glideTime: 0.5, attack: 0.04, decay: 0.55, peak: 0.05 },
    { kind: 'tone', waveform: 'triangle', frequency: 360, glideTo: 1080, glideTime: 0.5, attack: 0.06, decay: 0.45, peak: 0.018 }] },
  'keychain-catch': { masterGain: 0.41, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 6200, filterQ: 2, attack: 0.001, decay: 0.03, peak: 0.05 },
    { kind: 'tone', waveform: 'sine', frequency: 2637, attack: 0.002, decay: 0.22, peak: 0.03 },
    { kind: 'tone', waveform: 'sine', frequency: 3951, offset: 0.004, attack: 0.002, decay: 0.16, peak: 0.018 },
    { kind: 'tone', waveform: 'sine', frequency: 3136, offset: 0.06, attack: 0.002, decay: 0.2, peak: 0.022 },
    { kind: 'tone', waveform: 'sine', frequency: 4699, offset: 0.064, attack: 0.002, decay: 0.12, peak: 0.012 }],
    shimmer: { delay: 0.05, feedback: 0.18, wet: 0.12, lowpass: 7000 } },
};
// Typing bubbles (pentatonic)
[1046.5, 1174.66, 1318.51, 1567.98, 1760].forEach((f, i) => {
  presets[`type-bubble-${i}`] = { masterGain: 0.65, layers: [
    { kind: 'noise', filterType: 'bandpass', filterFrequency: 3800, filterQ: 2.5, attack: 0.001, decay: 0.008, peak: 0.05 },
    { kind: 'tone', waveform: 'sine', frequency: f * 0.75, glideTo: f * 1.5, glideTime: 0.025, offset: 0.004, attack: 0.002, decay: 0.06, peak: 0.028 }],
    shimmer: { delay: 0.07, feedback: 0.18, wet: 0.12, lowpass: 6000 } };
});

let ctx = null;
let enabled = true;
let volume = 0.55;
const masters = new WeakMap();
const listeners = new Set();
try { enabled = localStorage.getItem(STORAGE) !== '0'; } catch {}

function getCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ctx = new AC(); } catch { return null; }
  return ctx;
}
function master(c) {
  if (masters.has(c)) return masters.get(c);
  const g = c.createGain();
  g.gain.value = enabled ? MASTER_BOOST : 0;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -8; comp.knee.value = 6; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.08;
  g.connect(comp).connect(c.destination);
  masters.set(c, g);
  return g;
}
function tone(c, out, l, t) {
  const o = c.createOscillator();
  o.type = l.waveform;
  o.frequency.setValueAtTime(l.frequency, t);
  if (l.detune) o.detune.value = l.detune;
  if (l.glideTo !== undefined) o.frequency.exponentialRampToValueAtTime(l.glideTo, t + (l.glideTime ?? l.attack + l.decay));
  const g = c.createGain();
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(l.peak, t + l.attack);
  g.gain.exponentialRampToValueAtTime(1e-4, t + l.attack + l.decay);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + l.attack + l.decay + TAIL);
}
function noiseLayer(c, out, l, t) {
  const dur = l.attack + l.decay + TAIL;
  const len = Math.max(1, Math.floor(dur * c.sampleRate));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = l.filterType; f.frequency.value = l.filterFrequency; if (l.filterQ !== undefined) f.Q.value = l.filterQ;
  const g = c.createGain();
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(l.peak, t + l.attack);
  g.gain.exponentialRampToValueAtTime(1e-4, t + l.attack + l.decay);
  src.connect(f).connect(g).connect(out);
  src.start(t); src.stop(t + dur);
}
function shimmer(c, input, out, s) {
  const d = c.createDelay(1); d.delayTime.value = s.delay;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = s.lowpass;
  const fb = c.createGain(); fb.gain.value = s.feedback;
  const wet = c.createGain(); wet.gain.value = s.wet;
  input.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(out);
  return [d, lp, fb, wet];
}
function render(c, p, vol) {
  const out = master(c);
  const bus = c.createGain(); bus.gain.value = p.masterGain * vol; bus.connect(out);
  const nodes = p.shimmer ? shimmer(c, bus, out, p.shimmer) : [];
  const t0 = c.currentTime;
  for (const l of p.layers) {
    const t = t0 + (l.offset ?? 0);
    l.kind === 'tone' ? tone(c, bus, l, t) : noiseLayer(c, bus, l, t);
  }
  const len = Math.max(...p.layers.map((l) => (l.offset ?? 0) + l.attack + l.decay + TAIL));
  const tail = p.shimmer ? p.shimmer.delay * (1 + Math.ceil(Math.log(0.001) / Math.log(p.shimmer.feedback))) : 0;
  setTimeout(() => { bus.disconnect(); nodes.forEach((n) => n.disconnect()); }, (len + tail + 0.05) * 1000);
}

export function play(name, vol = 1) {
  if (!enabled || !presets[name]) return;
  const v = volume * Math.min(1, Math.max(0, vol));
  if (!v) return;
  const c = getCtx();
  if (!c) return;
  if (c.state === 'running') render(c, presets[name], v);
  else {
    const t = performance.now();
    c.resume().then(() => { if (enabled && performance.now() - t < 250 && c.state === 'running') render(c, presets[name], v); }, () => {});
  }
}
export function unlock() { const c = getCtx(); if (c && c.state !== 'running') c.resume().catch(() => {}); }
export const isOn = () => enabled;
export function setOn(on) {
  enabled = !!on;
  if (ctx) { const g = masters.get(ctx); if (g) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(enabled ? MASTER_BOOST : 0, ctx.currentTime, 0.008); } }
  try { localStorage.setItem(STORAGE, enabled ? '1' : '0'); } catch {}
  listeners.forEach((f) => f(enabled));
}
export const onChange = (f) => (listeners.add(f), () => listeners.delete(f));
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
