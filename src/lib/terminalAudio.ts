// Web Audio API Synthesizer for Star Wars Holo-Terminal Effects & Ambient Sound
let audioCtx: AudioContext | null = null;
let ambientOsc: OscillatorNode | null = null;
let ambientGain: GainNode | null = null;
let ambientSubOsc: OscillatorNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundType = 'beep' | 'click' | 'chime' | 'warning' | 'holo' | 'power';

export function playTerminalSfx(action: 'click' | 'select' | 'confirm' | 'reward' | 'error' | 'success') {
  if (action === 'click' || action === 'select') {
    playTerminalSound('click', 0.4);
  } else if (action === 'confirm') {
    playTerminalSound('beep', 0.6);
  } else if (action === 'reward' || action === 'success') {
    playTerminalSound('chime', 0.7);
  } else if (action === 'error') {
    playTerminalSound('warning', 0.6);
  }
}

export function playTerminalSound(type: SoundType, volume: number = 0.5) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume * 0.3)), now);
    masterGain.connect(ctx.destination);

    switch (type) {
      case 'click': {
        // High-tech tactile switch click
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.03);
        gain.gain.setValueAtTime(1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.03);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.03);
        break;
      }

      case 'beep': {
        // Crisp datapad confirmation tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(960, now);
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }

      case 'chime': {
        // Ascending harmonic chime (transmission received)
        const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const delay = now + idx * 0.04;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, delay);
          gain.gain.setValueAtTime(0.6 / (idx + 1), delay);
          gain.gain.exponentialRampToValueAtTime(0.001, delay + 0.3);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(delay);
          osc.stop(delay + 0.35);
        });
        break;
      }

      case 'holo': {
        // Holographic projector hum flicker
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.15);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(800, now);
        filter.Q.setValueAtTime(4, now);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }

      case 'warning': {
        // Red alert pulsing tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(370, now + 0.08);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }

      case 'power': {
        // Reactor cycle down/up
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.4);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.4);
        break;
      }
    }
  } catch (e) {
    // Audio playback error handled gracefully
  }
}

export function setAmbientHum(enabled: boolean, volume: number = 0.2) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (!enabled) {
      if (ambientGain) {
        ambientGain.gain.setValueAtTime(0, ctx.currentTime);
      }
      if (ambientOsc) {
        ambientOsc.stop();
        ambientOsc.disconnect();
        ambientOsc = null;
      }
      if (ambientSubOsc) {
        ambientSubOsc.stop();
        ambientSubOsc.disconnect();
        ambientSubOsc = null;
      }
      ambientGain = null;
      return;
    }

    if (!ambientOsc) {
      const now = ctx.currentTime;
      ambientGain = ctx.createGain();
      ambientGain.gain.setValueAtTime(0.001, now);
      ambientGain.gain.exponentialRampToValueAtTime(volume * 0.1, now + 0.5);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(180, now);

      ambientOsc = ctx.createOscillator();
      ambientOsc.type = 'sine';
      ambientOsc.frequency.setValueAtTime(55, now); // 55Hz starship room tone

      ambientSubOsc = ctx.createOscillator();
      ambientSubOsc.type = 'triangle';
      ambientSubOsc.frequency.setValueAtTime(110, now);

      ambientOsc.connect(filter);
      ambientSubOsc.connect(filter);
      filter.connect(ambientGain);
      ambientGain.connect(ctx.destination);

      ambientOsc.start();
      ambientSubOsc.start();
    } else if (ambientGain) {
      ambientGain.gain.setValueAtTime(volume * 0.1, ctx.currentTime);
    }
  } catch (e) {
    // Graceful fallback
  }
}
