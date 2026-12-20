import { RadioTrack } from '../data/tracks';

export function parseDurationSeconds(duration: string): number {
  const parts = String(duration || '3:20').split(':').map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return Math.max(45, parts[0] * 60 + parts[1]);
  }
  return 200;
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

type GenreStyle =
  | 'trance'
  | 'synthwave'
  | 'rock'
  | 'metal'
  | 'orchestral'
  | 'lofi'
  | 'funk'
  | 'trap'
  | 'tribal'
  | 'desert'
  | 'ambient';

interface TrackProfile {
  style: GenreStyle;
  bpm: number;
  rootMidi: number;
  scale: number[];
  progression: number[];
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  padWave: OscillatorType;
  hasDrums: boolean;
  drumIntensity: number;
  swing: number;
  reverbMix: number;
  leadFilterHz: number;
  melodyPatternA: (number | null)[];
  melodyPatternB: (number | null)[];
  bassPattern: number[];
  arpPattern: number[];
}

function detectStyle(genreRaw: string): GenreStyle {
  const g = genreRaw.toLowerCase();
  if (g.includes('metal') || g.includes('punk') || g.includes('scream')) return 'metal';
  if (g.includes('industrial') || g.includes('glitch')) return 'synthwave';
  if (g.includes('trance') || g.includes('euphoria')) return 'trance';
  if (g.includes('synth') || g.includes('electro-swing') || g.includes('dream-pop')) return 'synthwave';
  if (g.includes('trap')) return 'trap';
  if (g.includes('funk') || g.includes('cantina') || g.includes('jazz') || g.includes('lounge') || g.includes('groove')) return 'funk';
  if (g.includes('tribal') || g.includes('mandalorian')) return 'tribal';
  if (g.includes('desert')) return 'desert';
  if (g.includes('orchestral') || g.includes('choral') || g.includes('liturgy') || g.includes('symphonic') || g.includes('march')) return 'orchestral';
  if (g.includes('lo-fi') || g.includes('ballad') || g.includes('folk') || g.includes('chill')) return 'lofi';
  if (g.includes('rock')) return 'rock';
  return 'ambient';
}

const SCALES: Record<string, number[]> = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  hijaz: [0, 1, 4, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  pentatonicMinor: [0, 3, 5, 7, 10],
};

function buildTrackProfile(track: RadioTrack): TrackProfile {
  const rng = createRng(hashString(`${track.id}:${track.title}:${track.genre}`));
  const style = detectStyle(track.genre);

  const roots = [45, 47, 48, 50, 52, 53, 55, 57]; // A2..A3
  const rootMidi = roots[Math.floor(rng() * roots.length)];

  let bpm = 112;
  let scale = SCALES.minor;
  let leadWave: OscillatorType = 'sawtooth';
  let bassWave: OscillatorType = 'triangle';
  let padWave: OscillatorType = 'sine';
  let hasDrums = true;
  let drumIntensity = 0.7;
  let swing = 0;
  let reverbMix = 0.28;
  let leadFilterHz = 2200;

  switch (style) {
    case 'trance':
      bpm = 128 + Math.floor(rng() * 10);
      scale = rng() > 0.4 ? SCALES.minor : SCALES.hijaz;
      leadWave = 'sawtooth';
      bassWave = 'sawtooth';
      padWave = 'triangle';
      drumIntensity = 0.85;
      reverbMix = 0.34;
      leadFilterHz = 2800;
      break;
    case 'synthwave':
      bpm = 114 + Math.floor(rng() * 14);
      scale = rng() > 0.5 ? SCALES.minor : SCALES.dorian;
      leadWave = 'sawtooth';
      bassWave = 'sawtooth';
      padWave = 'triangle';
      drumIntensity = 0.8;
      reverbMix = 0.36;
      leadFilterHz = 2400;
      break;
    case 'rock':
      bpm = 116 + Math.floor(rng() * 14);
      scale = SCALES.pentatonicMinor;
      leadWave = 'sawtooth';
      bassWave = 'square';
      padWave = 'triangle';
      drumIntensity = 0.85;
      reverbMix = 0.22;
      leadFilterHz = 1900;
      break;
    case 'metal':
      bpm = 132 + Math.floor(rng() * 14);
      scale = SCALES.phrygian;
      leadWave = 'sawtooth';
      bassWave = 'sawtooth';
      padWave = 'square';
      drumIntensity = 0.95;
      reverbMix = 0.2;
      leadFilterHz = 2100;
      break;
    case 'orchestral':
      bpm = 84 + Math.floor(rng() * 16);
      scale = rng() > 0.5 ? SCALES.minor : SCALES.phrygian;
      leadWave = 'triangle';
      bassWave = 'sawtooth';
      padWave = 'sawtooth';
      hasDrums = true;
      drumIntensity = 0.45;
      reverbMix = 0.48;
      leadFilterHz = 1500;
      break;
    case 'lofi':
      bpm = 78 + Math.floor(rng() * 14);
      scale = rng() > 0.5 ? SCALES.dorian : SCALES.major;
      leadWave = 'sine';
      bassWave = 'triangle';
      padWave = 'sine';
      drumIntensity = 0.48;
      swing = 0.08;
      reverbMix = 0.42;
      leadFilterHz = 1400;
      break;
    case 'funk':
      bpm = 104 + Math.floor(rng() * 12);
      scale = SCALES.dorian;
      leadWave = 'square';
      bassWave = 'triangle';
      padWave = 'sine';
      drumIntensity = 0.78;
      swing = 0.1;
      reverbMix = 0.25;
      leadFilterHz = 2200;
      break;
    case 'trap':
      bpm = 126 + Math.floor(rng() * 12);
      scale = SCALES.phrygian;
      leadWave = 'triangle';
      bassWave = 'sine';
      padWave = 'sine';
      drumIntensity = 0.88;
      reverbMix = 0.32;
      leadFilterHz = 2000;
      break;
    case 'tribal':
      bpm = 108 + Math.floor(rng() * 12);
      scale = SCALES.pentatonicMinor;
      leadWave = 'triangle';
      bassWave = 'sine';
      padWave = 'triangle';
      drumIntensity = 0.95;
      reverbMix = 0.38;
      leadFilterHz = 1700;
      break;
    case 'desert':
      bpm = 90 + Math.floor(rng() * 12);
      scale = SCALES.hijaz;
      leadWave = 'sine';
      bassWave = 'triangle';
      padWave = 'sine';
      drumIntensity = 0.42;
      reverbMix = 0.46;
      leadFilterHz = 1800;
      break;
    case 'ambient':
    default:
      bpm = 74 + Math.floor(rng() * 12);
      scale = rng() > 0.5 ? SCALES.dorian : SCALES.minor;
      leadWave = 'sine';
      bassWave = 'sine';
      padWave = 'sine';
      hasDrums = false;
      drumIntensity = 0;
      reverbMix = 0.55;
      leadFilterHz = 1300;
      break;
  }

  const progressions = [
    [0, 5, 3, 4],
    [0, 3, 5, 4],
    [0, 6, 5, 4],
    [0, 2, 5, 3],
    [0, 4, 5, 3],
  ];
  const progression = progressions[Math.floor(rng() * progressions.length)];

  const makeMelody = (density: number): (number | null)[] => {
    const pat: (number | null)[] = [];
    let lastDeg = Math.floor(rng() * scale.length);
    for (let i = 0; i < 16; i++) {
      const strongBeat = i % 4 === 0;
      if (rng() < (strongBeat ? density + 0.2 : density)) {
        const jump = Math.floor(rng() * 5) - 2;
        lastDeg = Math.max(0, Math.min(scale.length + 3, lastDeg + jump));
        pat.push(lastDeg);
      } else {
        pat.push(null);
      }
    }
    return pat;
  };

  const melodyPatternA = makeMelody(style === 'ambient' ? 0.35 : 0.52);
  const melodyPatternB = makeMelody(style === 'ambient' ? 0.45 : 0.65);

  const bassPattern = Array.from({ length: 16 }, (_, i) => {
    if (style === 'trance' || style === 'synthwave' || style === 'metal') {
      return i % 2 === 0 ? 1 : 0.55;
    }
    if (style === 'funk' || style === 'trap') {
      return i === 0 || i === 3 || i === 6 || i === 10 || i === 14 ? 1 : 0;
    }
    if (style === 'ambient' || style === 'orchestral') {
      return i === 0 ? 1 : 0;
    }
    return i % 4 === 0 || i === 10 ? 1 : 0;
  });

  const arpPattern = [0, 2, 4, 2, 0, 4, 2, 5].map((d) => d % scale.length);

  return {
    style,
    bpm,
    rootMidi,
    scale,
    progression,
    leadWave,
    bassWave,
    padWave,
    hasDrums,
    drumIntensity,
    swing,
    reverbMix,
    leadFilterHz,
    melodyPatternA,
    melodyPatternB,
    bassPattern,
    arpPattern,
  };
}

class HolonetRadioSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayWet: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private volume = 0.6;
  private muted = false;
  private isPlaying = false;
  private isPaused = false;

  private profile: TrackProfile | null = null;
  private trackDurationSec = 200;
  private elapsedSec = 0;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private lastTickPerf = 0;

  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private progressTimer: ReturnType<typeof setInterval> | null = null;
  private onProgressCb: ((elapsed: number, duration: number) => void) | null = null;
  private onEndedCb: (() => void) | null = null;

  private ensureContext(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.2;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.42;

      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.32;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.3;
      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.value = 0.28;

      this.delayNode.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayNode.connect(this.delayWet);
      this.delayWet.connect(compressor);

      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);

      // Shared white noise buffer for snare, hi-hat, and radio tuning static
      const len = this.ctx.sampleRate * 1.0;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public playTuningStatic() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.09);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.19);
    filter.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.21);
  }

  public playTrack(
    track: RadioTrack,
    onProgress: (elapsed: number, duration: number) => void,
    onEnded: () => void,
    withTuningStatic = true
  ) {
    this.stop();

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const profile = buildTrackProfile(track);
    this.profile = profile;
    this.trackDurationSec = parseDurationSeconds(track.duration);
    this.elapsedSec = 0;
    this.stepIndex = 0;
    this.onProgressCb = onProgress;
    this.onEndedCb = onEnded;
    this.isPlaying = true;
    this.isPaused = false;

    if (this.delayNode && this.delayWet) {
      const eighthSec = 30 / profile.bpm;
      this.delayNode.delayTime.setValueAtTime(Math.min(0.6, eighthSec * 1.5), ctx.currentTime);
      this.delayWet.gain.setValueAtTime(profile.reverbMix, ctx.currentTime);
    }

    this.applyGain();

    if (withTuningStatic) {
      this.playTuningStatic();
    }

    this.nextNoteTime = ctx.currentTime + (withTuningStatic ? 0.16 : 0.04);
    this.lastTickPerf = performance.now();
    this.onProgressCb?.(0, this.trackDurationSec);

    this.startTimers();
  }

  public pause() {
    if (!this.isPlaying || this.isPaused) return;
    this.isPaused = true;
    this.clearTimers();
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  public resume() {
    if (!this.isPlaying || !this.isPaused) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isPaused = false;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.lastTickPerf = performance.now();
    this.startTimers();
  }

  public stop() {
    this.isPlaying = false;
    this.isPaused = false;
    this.clearTimers();
    this.onProgressCb = null;
    this.onEndedCb = null;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.applyGain();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.applyGain();
  }

  private applyGain() {
    if (this.ctx && this.masterGain) {
      const target = this.muted ? 0 : this.volume * 0.42;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
  }

  private clearTimers() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.progressTimer) {
      clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
  }

  private startTimers() {
    this.clearTimers();

    this.schedulerTimer = setInterval(() => {
      if (!this.isPlaying || this.isPaused || !this.ctx || !this.profile) return;
      const lookaheadSec = 0.16;
      const stepDuration = 60 / this.profile.bpm / 4; // 16th note

      while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
        const swingOffset = this.stepIndex % 2 === 1 ? stepDuration * this.profile.swing : 0;
        this.scheduleStep(this.stepIndex, this.nextNoteTime + swingOffset, stepDuration);
        this.nextNoteTime += stepDuration;
        this.stepIndex += 1;
      }
    }, 45);

    this.progressTimer = setInterval(() => {
      if (!this.isPlaying || this.isPaused) return;
      const now = performance.now();
      const delta = (now - this.lastTickPerf) / 1000;
      this.lastTickPerf = now;
      this.elapsedSec += delta;

      if (this.elapsedSec >= this.trackDurationSec) {
        const endedCb = this.onEndedCb;
        this.stop();
        endedCb?.();
        return;
      }

      this.onProgressCb?.(this.elapsedSec, this.trackDurationSec);
    }, 250);
  }

  private scaleDegreeToMidi(profile: TrackProfile, degree: number, octaveOffset = 0): number {
    const len = profile.scale.length;
    const oct = Math.floor(degree / len) + octaveOffset;
    const idx = ((degree % len) + len) % len;
    return profile.rootMidi + oct * 12 + profile.scale[idx];
  }

  private scheduleStep(step: number, time: number, stepDur: number) {
    const ctx = this.ctx;
    const profile = this.profile;
    if (!ctx || !profile || !this.masterGain) return;

    const stepInBar = step % 16;
    const barIndex = Math.floor(step / 16);
    const chordDegree = profile.progression[barIndex % profile.progression.length];

    // Section arrangement: 0-1 Intro, 2-5 Verse, 6-9 Chorus, 10-11 Bridge, repeat
    const sectionBar = barIndex % 12;
    const isIntro = sectionBar < 2;
    const isChorus = sectionBar >= 6 && sectionBar < 10;
    const isBridge = sectionBar >= 10;

    // 1. Pad chord on bar start
    if (stepInBar === 0) {
      const chordDur = stepDur * 16;
      const notes = [
        this.scaleDegreeToMidi(profile, chordDegree, 0),
        this.scaleDegreeToMidi(profile, chordDegree + 2, 0),
        this.scaleDegreeToMidi(profile, chordDegree + 4, 0),
      ];
      notes.forEach((midi, idx) => {
        this.playTone({
          freq: midiToFreq(midi),
          time,
          dur: chordDur,
          wave: profile.padWave,
          gain: (isChorus ? 0.11 : 0.085) * (idx === 0 ? 1.1 : 0.85),
          attack: 0.25,
          release: 0.35,
          filterHz: profile.style === 'orchestral' ? 1200 : 1600,
          sendDelay: true,
          detune: idx === 1 ? 6 : idx === 2 ? -6 : 0,
        });
      });
    }

    // 2. Bassline
    const bassVel = profile.bassPattern[stepInBar];
    if (bassVel > 0 && (!isIntro || stepInBar === 0)) {
      const bassMidi = this.scaleDegreeToMidi(profile, chordDegree, -1);
      this.playTone({
        freq: midiToFreq(bassMidi),
        time,
        dur: profile.style === 'ambient' || profile.style === 'orchestral' ? stepDur * 14 : stepDur * 1.75,
        wave: profile.bassWave,
        gain: 0.24 * bassVel * (isChorus ? 1.15 : 0.95),
        attack: 0.012,
        release: 0.08,
        filterHz: profile.style === 'metal' || profile.style === 'synthwave' ? 680 : 420,
        sendDelay: false,
      });
    }

    // 3. Arpeggio texture in Chorus & Trance/Synthwave
    if ((isChorus || profile.style === 'trance' || profile.style === 'synthwave') && stepInBar % 2 === 0 && !isBridge) {
      const arpDeg = chordDegree + profile.arpPattern[(stepInBar / 2) % profile.arpPattern.length];
      const arpMidi = this.scaleDegreeToMidi(profile, arpDeg, 1);
      this.playTone({
        freq: midiToFreq(arpMidi),
        time,
        dur: stepDur * 1.4,
        wave: 'triangle',
        gain: 0.085,
        attack: 0.01,
        release: 0.12,
        filterHz: profile.leadFilterHz,
        sendDelay: true,
      });
    }

    // 4. Lead melody
    if (!isIntro) {
      const pattern = isChorus ? profile.melodyPatternB : profile.melodyPatternA;
      const deg = pattern[stepInBar];
      if (deg !== null) {
        const leadMidi = this.scaleDegreeToMidi(profile, deg, isChorus ? 2 : 1);
        this.playTone({
          freq: midiToFreq(leadMidi),
          time,
          dur: stepDur * (profile.style === 'lofi' || profile.style === 'desert' ? 3.2 : 1.9),
          wave: profile.leadWave,
          gain: isChorus ? 0.145 : 0.115,
          attack: profile.style === 'desert' || profile.style === 'ambient' ? 0.06 : 0.015,
          release: 0.18,
          filterHz: profile.leadFilterHz,
          sendDelay: true,
        });
      }
    }

    // 5. Drums
    if (profile.hasDrums && profile.drumIntensity > 0) {
      const intensity = profile.drumIntensity * (isIntro ? 0.55 : isBridge ? 0.45 : isChorus ? 1.0 : 0.85);
      // Kick
      const isKick =
        profile.style === 'trance' || profile.style === 'synthwave'
          ? stepInBar % 4 === 0
          : profile.style === 'trap'
          ? stepInBar === 0 || stepInBar === 6 || stepInBar === 10
          : profile.style === 'tribal'
          ? stepInBar === 0 || stepInBar === 3 || stepInBar === 8 || stepInBar === 11
          : stepInBar === 0 || stepInBar === 8 || (isChorus && stepInBar === 10);

      if (isKick) {
        this.playKick(time, 0.34 * intensity);
      }

      // Snare / Clap
      const isSnare =
        profile.style === 'tribal'
          ? stepInBar === 4 || stepInBar === 12 || stepInBar === 14
          : stepInBar === 4 || stepInBar === 12;
      if (isSnare && !isIntro) {
        this.playSnare(time, 0.17 * intensity);
      }

      // Hi-hat
      const isHat =
        profile.style === 'trap'
          ? stepInBar % 1 === 0 && (stepInBar % 2 === 0 || (isChorus && stepInBar >= 12))
          : stepInBar % 2 === 0;
      if (isHat) {
        this.playHiHat(time, 0.065 * intensity * (stepInBar % 4 === 2 ? 1.3 : 0.7));
      }
    }
  }

  private playTone(opts: {
    freq: number;
    time: number;
    dur: number;
    wave: OscillatorType;
    gain: number;
    attack: number;
    release: number;
    filterHz: number;
    sendDelay: boolean;
    detune?: number;
  }) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const osc = ctx.createOscillator();
    osc.type = opts.wave;
    osc.frequency.setValueAtTime(opts.freq, opts.time);
    if (opts.detune) osc.detune.setValueAtTime(opts.detune, opts.time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(opts.filterHz, opts.time);
    filter.Q.value = 1.2;

    const env = ctx.createGain();
    const peakTime = opts.time + Math.min(opts.attack, opts.dur * 0.45);
    const endTime = opts.time + opts.dur + opts.release;
    env.gain.setValueAtTime(0.0001, opts.time);
    env.gain.linearRampToValueAtTime(opts.gain, peakTime);
    env.gain.exponentialRampToValueAtTime(0.0001, endTime);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    if (opts.sendDelay && this.delayNode) {
      env.connect(this.delayNode);
    }

    osc.start(opts.time);
    osc.stop(endTime + 0.03);
  }

  private playKick(time: number, gainAmount: number) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);

    const env = ctx.createGain();
    env.gain.setValueAtTime(gainAmount, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.26);
  }

  private playSnare(time: number, gainAmount: number) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, time);
    filter.Q.value = 0.9;

    const env = ctx.createGain();
    env.gain.setValueAtTime(gainAmount, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    src.start(time);
    src.stop(time + 0.17);
  }

  private playHiHat(time: number, gainAmount: number) {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6800, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(gainAmount, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);
    src.start(time);
    src.stop(time + 0.07);
  }
}

export const radioSynth = new HolonetRadioSynthEngine();
