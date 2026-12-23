// Procedural Web Audio synthesizer for subtle holographic interface feedback.
// Zero external audio files required.

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playHoloChime(kind: 'select' | 'hover' | 'layer' | 'open', enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === 'hover') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(820, now + 0.055);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    if (kind === 'select') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(432, now);
      osc.frequency.exponentialRampToValueAtTime(648, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);

      // Soft harmonic overtone
      const overtone = ctx.createOscillator();
      const overGain = ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(864, now + 0.02);
      overtone.frequency.exponentialRampToValueAtTime(1080, now + 0.18);
      overGain.gain.setValueAtTime(0.0001, now + 0.02);
      overGain.gain.linearRampToValueAtTime(0.018, now + 0.04);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      overtone.connect(overGain);
      overGain.connect(ctx.destination);
      overtone.start(now + 0.02);
      overtone.stop(now + 0.3);
      return;
    }

    if (kind === 'layer') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      return;
    }

    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, now);
    osc.frequency.exponentialRampToValueAtTime(792, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch {
    // Ignore audio context autoplay restrictions silently.
  }
}

// Gentle synthesized Om / Tanpura (Sa-Pa) ambient soundscape
interface DroneNodes {
  master: GainNode;
  oscillators: OscillatorNode[];
  filter: BiquadFilterNode;
}

let droneNodes: DroneNodes | null = null;

export function setAmbientDrone(active: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (!active) {
      if (!droneNodes || !audioCtx) return;
      const nodes = droneNodes;
      droneNodes = null;
      const now = audioCtx.currentTime;
      nodes.master.gain.cancelScheduledValues(now);
      nodes.master.gain.setValueAtTime(nodes.master.gain.value, now);
      nodes.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      window.setTimeout(() => {
        nodes.oscillators.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // Already stopped
          }
        });
        try {
          nodes.filter.disconnect();
          nodes.master.disconnect();
        } catch {
          // Ignore
        }
      }, 750);
      return;
    }

    if (droneNodes) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(0.8, now);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.042, now + 1.4);

    filter.connect(master);
    master.connect(ctx.destination);

    // Classic 136.1 Hz OM tonic (Sa) + gentle fifth (Pa) + soft octave + subtle shimmer
    const voices: Array<{ freq: number; type: OscillatorType; vol: number }> = [
      { freq: 136.1, type: 'sine', vol: 0.55 },
      { freq: 204.15, type: 'triangle', vol: 0.16 },
      { freq: 272.2, type: 'sine', vol: 0.18 },
      { freq: 68.05, type: 'sine', vol: 0.3 },
    ];

    const oscillators = voices.map((v) => {
      const osc = ctx.createOscillator();
      const vGain = ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, now);
      vGain.gain.setValueAtTime(v.vol, now);
      osc.connect(vGain);
      vGain.connect(filter);
      osc.start(now);
      return osc;
    });

    droneNodes = { master, oscillators, filter };
  } catch {
    // Ignore Web Audio errors silently.
  }
}

// ── Story Cartoon Music & SFX Engine (100% offline procedural Web Audio) ────

export type StoryMoodKey =
  | 'cosmic'
  | 'battle'
  | 'devotion'
  | 'forest'
  | 'ocean'
  | 'wisdom'
  | 'palace'
  | 'storm';

// Raga-inspired pentatonic frequencies (Hz) around Sa = 261.63 (C4) / 293.66 (D4)
const MOOD_SCALES: Record<StoryMoodKey, { drone: number; notes: number[]; tempoMs: number; bell: boolean; drum: boolean }> = {
  cosmic: { drone: 130.81, notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25], tempoMs: 1350, bell: true, drum: false },
  devotion: { drone: 146.83, notes: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33], tempoMs: 1200, bell: true, drum: false },
  wisdom: { drone: 136.1, notes: [272.2, 306.2, 340.2, 408.3, 453.6, 544.4], tempoMs: 1500, bell: false, drum: false },
  forest: { drone: 130.81, notes: [261.63, 329.63, 392.0, 440.0, 523.25], tempoMs: 1100, bell: false, drum: false },
  ocean: { drone: 110.0, notes: [220.0, 261.63, 293.66, 329.63, 392.0], tempoMs: 1450, bell: false, drum: false },
  palace: { drone: 146.83, notes: [293.66, 369.99, 440.0, 554.37, 587.33], tempoMs: 980, bell: true, drum: true },
  battle: { drone: 110.0, notes: [220.0, 261.63, 293.66, 329.63, 392.0], tempoMs: 560, bell: false, drum: true },
  storm: { drone: 123.47, notes: [246.94, 293.66, 329.63, 369.99, 440.0], tempoMs: 780, bell: false, drum: true },
};

let storyTimer: number | null = null;
let storyDroneGain: GainNode | null = null;
let storyDroneOscs: OscillatorNode[] = [];
let storyStep = 0;
let currentStoryMood: StoryMoodKey | null = null;

function triggerFluteNote(ctx: AudioContext, freq: number, durationSec: number, vol: number): void {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  // Subtle bansuri-like vibrato
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.setValueAtTime(4.8, now);
  lfoGain.gain.setValueAtTime(2.6, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(1800, freq * 3.1), now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.14);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  lfo.start(now);
  osc.stop(now + durationSec + 0.05);
  lfo.stop(now + durationSec + 0.05);
}

function triggerSoftDrum(ctx: AudioContext, vol = 0.06): void {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(118, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.26);
}

export function playStorySfx(
  kind: 'bell' | 'hop' | 'sparkle' | 'scene' | 'correct' | 'wrong' | 'badge',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    if (kind === 'bell') {
      [587.33, 1174.66, 1760].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.028 / (i + 1), now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4 - i * 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.5);
      });
      return;
    }
    if (kind === 'hop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.024, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
      return;
    }
    if (kind === 'sparkle' || kind === 'scene') {
      const notes = kind === 'scene' ? [392, 523.25] : [587.33, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.02, now + idx * 0.06 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.4);
      });
      return;
    }
    if (kind === 'correct' || kind === 'badge') {
      const chord = kind === 'badge' ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
      chord.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.08);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.032, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.6);
      });
      return;
    }
    if (kind === 'wrong') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(185, now);
      osc.frequency.linearRampToValueAtTime(145, now + 0.18);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.02, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  } catch {
    // Ignore autoplay restrictions
  }
}

export function stopStoryMusic(): void {
  if (storyTimer !== null) {
    window.clearInterval(storyTimer);
    storyTimer = null;
  }
  currentStoryMood = null;
  if (storyDroneGain && audioCtx) {
    const g = storyDroneGain;
    const oscs = storyDroneOscs;
    storyDroneGain = null;
    storyDroneOscs = [];
    try {
      const now = audioCtx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // Already stopped
          }
        });
        try {
          g.disconnect();
        } catch {
          // Ignore
        }
      }, 520);
    } catch {
      // Ignore cleanup errors
    }
  }
}

export function startStoryMusic(mood: StoryMoodKey, active: boolean): void {
  if (typeof window === 'undefined') return;
  if (!active) {
    stopStoryMusic();
    return;
  }
  if (currentStoryMood === mood && storyTimer !== null) return;
  stopStoryMusic();

  const ctx = getCtx();
  if (!ctx) return;
  currentStoryMood = mood;
  storyStep = 0;

  const cfg = MOOD_SCALES[mood] || MOOD_SCALES.wisdom;

  try {
    // Soft tanpura bed under narration
    const now = ctx.currentTime;
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, now);
    droneGain.gain.exponentialRampToValueAtTime(0.018, now + 0.9);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);
    filter.connect(droneGain);
    droneGain.connect(ctx.destination);

    const oscs = [cfg.drone, cfg.drone * 1.5].map((freq, idx) => {
      const o = ctx.createOscillator();
      const vg = ctx.createGain();
      o.type = idx === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(freq, now);
      vg.gain.setValueAtTime(idx === 0 ? 0.6 : 0.2, now);
      o.connect(vg);
      vg.connect(filter);
      o.start(now);
      return o;
    });

    storyDroneGain = droneGain;
    storyDroneOscs = oscs;

    // Schedule melodic flute/bell/drum pattern gently
    const playStep = () => {
      const c = getCtx();
      if (!c) return;
      const pattern = [0, 2, 1, 3, 4, 2, 3, 0];
      const noteIdx = pattern[storyStep % pattern.length] % cfg.notes.length;
      const freq = cfg.notes[noteIdx];
      triggerFluteNote(c, freq, Math.max(0.55, cfg.tempoMs / 950), 0.017);
      if (cfg.drum && storyStep % 2 === 0) {
        triggerSoftDrum(c, mood === 'battle' ? 0.055 : 0.032);
      }
      if (cfg.bell && storyStep % 4 === 0) {
        playStorySfx('bell', true);
      }
      storyStep += 1;
    };

    playStep();
    storyTimer = window.setInterval(playStep, cfg.tempoMs);
  } catch {
    // Ignore Web Audio errors silently
  }
}


