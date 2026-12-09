// Web Audio sintezi — heç bir səs faylı yüklənmir. Səs yalnız istifadəçi açanda işləyir.
import type { InstrumentSlug } from "@/types";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let comp: DynamicsCompressorNode | null = null;
const ksCache = new Map<string, AudioBuffer>();

export function ensureAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function out() { return master!; }

// Karplus–Strong simli alət
function ksBuffer(freq: number, decay: number, bright: number): AudioBuffer {
  const key = `${freq.toFixed(1)}-${decay}-${bright}`;
  const hit = ksCache.get(key);
  if (hit) return hit;
  const c = ctx!;
  const sr = c.sampleRate;
  const len = Math.floor(sr * 2.2);
  const buf = c.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const N = Math.max(2, Math.round(sr / freq));
  const ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
  let idx = 0;
  for (let i = 0; i < len; i++) {
    const cur = ring[idx];
    const nxt = ring[(idx + 1) % N];
    ring[idx] = decay * (bright * cur + (1 - bright) * 0.5 * (cur + nxt));
    d[i] = cur;
    idx = (idx + 1) % N;
  }
  ksCache.set(key, buf);
  return buf;
}

function pluck(freq: number, decay: number, bright: number, gain: number, lp: number) {
  const c = ctx!;
  const src = c.createBufferSource();
  src.buffer = ksBuffer(freq, decay, bright);
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = lp;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(out());
  src.start();
}

function bowed(freq: number, gain: number, formants?: number[]) {
  const c = ctx!;
  const t = c.currentTime;
  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = freq;
  const lfo = c.createOscillator();
  const lfoG = c.createGain();
  lfo.frequency.value = 5.4;
  lfoG.gain.setValueAtTime(0, t);
  lfoG.gain.linearRampToValueAtTime(freq * 0.012, t + 0.35);
  lfo.connect(lfoG).connect(osc.frequency);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.14);
  g.gain.setValueAtTime(gain, t + 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
  if (formants) {
    const sum = c.createGain();
    formants.forEach((fr, i) => {
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = fr;
      bp.Q.value = 8;
      const fg = c.createGain();
      fg.gain.value = i === 0 ? 1.4 : 0.9;
      osc.connect(bp).connect(fg).connect(sum);
    });
    sum.connect(g);
  } else {
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2200;
    lp.Q.value = 1.2;
    osc.connect(lp).connect(g);
  }
  g.connect(out());
  osc.start(t);
  lfo.start(t);
  osc.stop(t + 1.6);
  lfo.stop(t + 1.6);
}

function piano(freq: number, gain: number) {
  const c = ctx!;
  const t = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(gain * 0.3, t + 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
  g.connect(out());
  [1, 2, 3, 4.01].forEach((m, i) => {
    const o = c.createOscillator();
    o.type = i === 0 ? "triangle" : "sine";
    o.frequency.value = freq * m;
    const pg = c.createGain();
    pg.gain.value = [1, 0.42, 0.18, 0.08][i];
    o.connect(pg).connect(g);
    o.start(t);
    o.stop(t + 2.5);
  });
}

function drum(freq: number, gain: number) {
  const c = ctx!;
  const t = c.currentTime;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(freq * 2.2, t);
  o.frequency.exponentialRampToValueAtTime(freq, t + 0.12);
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  o.connect(g).connect(out());
  o.start(t);
  o.stop(t + 0.65);
  // dəri səsi
  const len = Math.floor(c.sampleRate * 0.08);
  const nb = c.createBuffer(1, len, c.sampleRate);
  const nd = nb.getChannelData(0);
  for (let i = 0; i < len; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const n = c.createBufferSource();
  n.buffer = nb;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1800;
  const ng = c.createGain();
  ng.gain.value = gain * 0.5;
  n.connect(bp).connect(ng).connect(out());
  n.start(t);
}

function soft(freq: number, gain: number) {
  const c = ctx!;
  const t = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  g.connect(out());
  [1, 2.01].forEach((m, i) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = freq * m;
    const pg = c.createGain();
    pg.gain.value = i ? 0.25 : 1;
    o.connect(pg).connect(g);
    o.start(t);
    o.stop(t + 1.7);
  });
}

export type SoundKind = InstrumentSlug | "soft";

export function playNote(kind: SoundKind, freq: number, velocity = 1) {
  const c = ensureAudio();
  if (!c) return;
  const v = Math.max(0.2, Math.min(1, velocity));
  switch (kind) {
    case "guitar": return pluck(freq, 0.996, 0.0, 0.7 * v, 3200);
    case "tar": return pluck(freq, 0.9975, 0.12, 0.6 * v, 6000);
    case "kamancha": return bowed(freq, 0.2 * v);
    case "violin": return bowed(freq * 2, 0.16 * v);
    case "piano": return piano(freq, 0.32 * v);
    case "nagara": return drum(freq, 0.7 * v);
    case "vocal": return bowed(freq, 0.35 * v, [700, 1150, 2600]);
    default: return soft(freq, 0.16 * v);
  }
}

// Pentatonik — hər not xoş səslənir, "səhv not" yoxdur
export const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

export const SIGNATURE: Record<InstrumentSlug, number> = {
  piano: 392, guitar: 196, tar: 293.66, kamancha: 329.63, violin: 440, nagara: 110, vocal: 261.63,
};
