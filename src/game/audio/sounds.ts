import { usePreferences } from '@/shared/storage/preferences';

/**
 * Every sound is synthesised here from tones and filtered noise, so there are
 * no audio files. Sound only ever repeats what the screen already shows.
 */
export type SoundId =
  | 'place' | 'set' | 'remove' | 'tick'
  | 'open' | 'close' | 'gate' | 'lidOpen' | 'lidClose' | 'lever' | 'switchOn' | 'switchOff' | 'press' | 'release' | 'lampOn' | 'lampOff' | 'ignite' | 'douse' | 'move' | 'bell'
  | 'coin' | 'key' | 'gem' | 'pickup' | 'appear' | 'vanish' | 'teleport' | 'message' | 'finish'
  | 'stepSoft' | 'stepWood' | 'stepTile' | 'stepGrass';
export type AmbienceId = 'fire' | 'water';

interface Tone { f: number; to?: number; at?: number; for: number; gain: number; type?: OscillatorType }
interface Noise { f: number; to?: number; q?: number; at?: number; for: number; gain: number; type?: BiquadFilterType }
interface Kit { tone(o: Tone): void; noise(o: Noise): void; vary: number }

const notes = (k: Kit, list: number[], gap: number, length: number, gain: number, type: OscillatorType = 'triangle') => list.forEach((f, i) => k.tone({ f, at: i * gap, for: length, gain, type }));
const step = (f: number, q: number, gain: number) => (k: Kit) => { k.noise({ f: f * k.vary, q, for: 0.07, gain }); k.tone({ f: 95 * k.vary, to: 60, for: 0.06, gain: gain * 0.5, type: 'sine' }); };

const SOUNDS: Record<SoundId, (k: Kit) => void> = {
  place: (k) => { k.tone({ f: 210 * k.vary, to: 95, for: 0.12, gain: 0.34 }); k.noise({ f: 1400, for: 0.04, gain: 0.16 }); },
  set: (k) => { k.tone({ f: 170 * k.vary, to: 100, for: 0.08, gain: 0.22 }); k.noise({ f: 1100, for: 0.03, gain: 0.08 }); },
  remove: (k) => { k.tone({ f: 330, to: 130, for: 0.13, gain: 0.16, type: 'square' }); k.noise({ f: 900, to: 300, for: 0.12, gain: 0.12 }); },
  tick: (k) => k.tone({ f: 900 * k.vary, to: 700, for: 0.025, gain: 0.09, type: 'square' }),
  open: (k) => { k.tone({ f: 620, to: 480, for: 0.03, gain: 0.12, type: 'square' }); k.noise({ f: 420, to: 780, q: 5, at: 0.05, for: 0.5, gain: 0.2 }); k.tone({ f: 88, to: 124, at: 0.05, for: 0.45, gain: 0.07, type: 'sawtooth' }); },
  close: (k) => { k.noise({ f: 700, to: 360, q: 5, for: 0.45, gain: 0.16 }); k.tone({ f: 130, to: 62, at: 0.52, for: 0.16, gain: 0.42 }); k.noise({ f: 500, at: 0.52, for: 0.06, gain: 0.22 }); },
  gate: (k) => { for (let i = 0; i < 7; i++) { k.tone({ f: 340 + (i % 2) * 90, to: 240, at: i * 0.13, for: 0.06, gain: 0.05, type: 'square' }); k.noise({ f: 2600, q: 3, at: i * 0.13, for: 0.05, gain: 0.07 }); } },
  lidOpen: (k) => { k.noise({ f: 300, to: 620, q: 6, for: 0.5, gain: 0.2 }); notes(k, [523, 659, 784], 0.09, 0.22, 0.1); },
  lidClose: (k) => { k.noise({ f: 600, to: 300, q: 6, for: 0.5, gain: 0.14 }); k.tone({ f: 120, to: 60, at: 0.62, for: 0.15, gain: 0.4 }); },
  lever: (k) => { k.noise({ f: 1800, q: 2, for: 0.03, gain: 0.2 }); k.tone({ f: 260, to: 150, at: 0.18, for: 0.09, gain: 0.18 }); k.noise({ f: 1200, at: 0.18, for: 0.04, gain: 0.14 }); },
  switchOn: (k) => { k.noise({ f: 3200, q: 2, for: 0.018, gain: 0.26 }); k.tone({ f: 740, for: 0.03, gain: 0.08, type: 'square' }); },
  switchOff: (k) => { k.noise({ f: 2200, q: 2, for: 0.018, gain: 0.24 }); k.tone({ f: 520, for: 0.03, gain: 0.08, type: 'square' }); },
  press: (k) => { k.tone({ f: 300, to: 190, for: 0.07, gain: 0.26 }); k.noise({ f: 1500, for: 0.03, gain: 0.14 }); },
  release: (k) => k.tone({ f: 200, to: 280, for: 0.06, gain: 0.14 }),
  lampOn: (k) => { k.noise({ f: 2800, q: 2, for: 0.015, gain: 0.18 }); k.tone({ f: 660, to: 880, at: 0.01, for: 0.12, gain: 0.08 }); },
  lampOff: (k) => { k.noise({ f: 2000, q: 2, for: 0.015, gain: 0.18 }); k.tone({ f: 660, to: 440, at: 0.01, for: 0.12, gain: 0.07 }); },
  ignite: (k) => { k.noise({ f: 300, to: 1500, q: 0.8, for: 0.4, gain: 0.3 }); },
  douse: (k) => k.noise({ f: 3800, to: 900, q: 0.8, for: 0.5, gain: 0.14 }),
  move: (k) => k.noise({ f: 260, to: 340, q: 3, for: 0.4, gain: 0.6 }),
  bell: (k) => { for (const [f, g, d] of [[880, 0.2, 1.6], [1318, 0.1, 1.2], [1774, 0.07, 0.8], [2637, 0.04, 0.4]]) k.tone({ f, for: d, gain: g, type: 'sine' }); },
  coin: (k) => { k.tone({ f: 988, for: 0.07, gain: 0.12, type: 'square' }); k.tone({ f: 1319, at: 0.07, for: 0.28, gain: 0.12, type: 'square' }); },
  key: (k) => notes(k, [1175, 1568, 1175, 1760], 0.055, 0.12, 0.13),
  gem: (k) => notes(k, [784, 988, 1175, 1568], 0.06, 0.25, 0.13),
  pickup: (k) => notes(k, [523, 784], 0.07, 0.15, 0.17),
  appear: (k) => k.tone({ f: 280, to: 620, for: 0.15, gain: 0.18 }),
  vanish: (k) => k.tone({ f: 560, to: 200, for: 0.15, gain: 0.16 }),
  teleport: (k) => { k.tone({ f: 220, to: 1300, for: 0.35, gain: 0.13 }); k.tone({ f: 1300, to: 520, at: 0.3, for: 0.35, gain: 0.1 }); k.noise({ f: 700, to: 3600, q: 3, for: 0.5, gain: 0.12 }); },
  message: (k) => notes(k, [494, 587], 0.06, 0.08, 0.13),
  finish: (k) => { notes(k, [523, 659, 784, 1047, 784, 1047], 0.11, 0.3, 0.16); for (const f of [523, 659, 784]) k.tone({ f, at: 0.7, for: 0.9, gain: 0.07 }); },
  stepSoft: step(320, 1, 0.09), stepWood: step(620, 1.6, 0.11), stepTile: step(1500, 1.4, 0.07), stepGrass: step(2600, 0.7, 0.05),
};

let audio: AudioContext | undefined, out: GainNode | undefined, hiss: AudioBuffer | undefined;
const last = new Map<SoundId, number>();
const loudness = () => { const { muted, volume } = usePreferences.getState(); return muted ? 0 : 2.4 * volume ** 1.5; };

/** Browsers allow sound only after a click or key, so nothing is set up before the first one. */
function ready() {
  if (typeof AudioContext === 'undefined' || navigator.userActivation?.hasBeenActive === false) return undefined;
  if (!audio) {
    try { audio = new AudioContext({ latencyHint: 'interactive' }); } catch { return undefined; }
    out = new GainNode(audio, { gain: loudness() });
    out.connect(new DynamicsCompressorNode(audio, { threshold: -14, ratio: 5 })).connect(audio.destination);
    hiss = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    usePreferences.subscribe(() => out!.gain.setTargetAtTime(loudness(), audio!.currentTime, 0.02));
    document.addEventListener('visibilitychange', () => void (document.hidden ? audio!.suspend() : audio!.resume()));
  }
  if (audio.state === 'suspended' && !document.hidden) void audio.resume();
  return audio;
}

/** `pan` runs from -1 at the left edge of the view to 1 at the right. */
export function playSound(id: SoundId, pan = 0) {
  if (!loudness()) return;
  const ctx = ready(), now = performance.now();
  // Ten doors opening at once should sound like one, not ten times as loud.
  if (!ctx || now - (last.get(id) ?? -100) < 45) return;
  last.set(id, now);
  const start = ctx.currentTime + 0.005, to = new StereoPannerNode(ctx, { pan: Math.max(-0.7, Math.min(0.7, pan)) });
  to.connect(out!);
  let end = 0;
  const shape = (source: AudioScheduledSourceNode, node: AudioNode, at: number, length: number, peak: number) => {
    const gain = new GainNode(ctx, { gain: 0 }), t = start + at;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(peak, t + Math.min(0.006, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0008, t + length);
    node.connect(gain).connect(to);
    source.start(t);
    source.stop(t + length + 0.02);
    end = Math.max(end, at + length);
  };
  SOUNDS[id]({
    vary: 0.92 + Math.random() * 0.16,
    tone: ({ f, to: f1, at = 0, for: length, gain, type = 'triangle' }) => {
      const o = new OscillatorNode(ctx, { type, frequency: f });
      if (f1) { o.frequency.setValueAtTime(f, start + at); o.frequency.exponentialRampToValueAtTime(f1, start + at + length); }
      shape(o, o, at, length, gain);
    },
    noise: ({ f, to: f1, q = 1, at = 0, for: length, gain, type = 'bandpass' }) => {
      const s = new AudioBufferSourceNode(ctx, { buffer: hiss!, loop: true, loopStart: Math.random() }), filter = new BiquadFilterNode(ctx, { type, frequency: f, Q: q });
      if (f1) { filter.frequency.setValueAtTime(f, start + at); filter.frequency.exponentialRampToValueAtTime(f1, start + at + length); }
      s.connect(filter);
      shape(s, filter, at, length, gain * 1.8);
    },
  });
  setTimeout(() => to.disconnect(), (end + 0.2) * 1000);
}

const beds = new Map<AmbienceId, { gain: GainNode; stop: () => void }>();
/** A continuous sound of the room. Level 0 stops it. */
export function setAmbience(id: AmbienceId, level: number) {
  let bed = beds.get(id);
  if (level <= 0.01) {
    if (!bed || !audio) return;
    beds.delete(id);
    bed.gain.gain.setTargetAtTime(0, audio.currentTime, 0.12);
    setTimeout(bed.stop, 700);
    return;
  }
  const ctx = ready();
  if (!ctx) return;
  if (!bed) {
    const gain = new GainNode(ctx, { gain: 0 }), source = new AudioBufferSourceNode(ctx, { buffer: hiss!, loop: true });
    const filter = new BiquadFilterNode(ctx, id === 'fire' ? { type: 'lowpass', frequency: 420 } : { type: 'bandpass', frequency: 900, Q: 0.5 });
    source.connect(filter).connect(gain).connect(out!);
    source.start();
    // Embers snap and bubbles rise at uneven moments.
    const timer = setInterval(() => {
      if (document.hidden || !loudness() || Math.random() > 0.45) return;
      const t = ctx.currentTime, blip = new GainNode(ctx, { gain: 0 });
      const o = new OscillatorNode(ctx, { type: id === 'fire' ? 'square' : 'sine', frequency: id === 'fire' ? 900 + Math.random() * 1500 : 380 + Math.random() * 500 });
      const length = id === 'fire' ? 0.012 : 0.09;
      if (id === 'water') o.frequency.exponentialRampToValueAtTime(o.frequency.value * 1.7, t + length);
      blip.gain.setValueAtTime(0.35, t);
      blip.gain.exponentialRampToValueAtTime(0.001, t + length);
      o.connect(blip).connect(gain);
      o.start(t); o.stop(t + length + 0.01);
    }, id === 'fire' ? 90 : 160);
    bed = { gain, stop: () => { clearInterval(timer); source.stop(); gain.disconnect(); } };
    beds.set(id, bed);
  }
  bed.gain.gain.setTargetAtTime(level * (id === 'fire' ? 0.2 : 0.07), ctx.currentTime, 0.25);
}
export function stopAmbience() { for (const id of [...beds.keys()]) setAmbience(id, 0); }

const PAIRS: Record<string, [on: SoundId, off?: SoundId]> = {
  'door-panel': ['open', 'close'], 'door-arch': ['open', 'close'], 'wall-door': ['open', 'close'], chest: ['lidOpen', 'lidClose'], 'gate-bars': ['gate', 'gate'],
  lever: ['lever', 'lever'], 'switch-wall': ['switchOn', 'switchOff'], 'button-floor': ['press', 'release'], 'pressure-plate': ['press', 'release'], bell: ['bell'],
  campfire: ['ignite', 'douse'], fireplace: ['ignite', 'douse'], 'pizza-oven': ['ignite', 'douse'], 'wood-stove': ['ignite', 'douse'], candles: ['ignite', 'douse'],
};
/** What an object sounds like when it turns on or off. */
export function soundOf(assetId: string, on: boolean, traits: { moves: boolean; lights: boolean }): SoundId | undefined {
  const pair = PAIRS[assetId];
  if (pair) return on ? pair[0] : pair[1];
  if (traits.lights) return on ? 'lampOn' : 'lampOff';
  return traits.moves ? 'move' : undefined;
}
export const pickupSound = (assetId: string): SoundId => (assetId === 'coin' || assetId === 'key' || assetId === 'gem' ? assetId : 'pickup');
export const ambienceOf = (assetId: string): AmbienceId | undefined => (/^(campfire|fireplace|pizza-oven|wood-stove)$/.test(assetId) ? 'fire' : /^(fountain|waterfall|pond|aquarium|hot-tub)$/.test(assetId) ? 'water' : undefined);
