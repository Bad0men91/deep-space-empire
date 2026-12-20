import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, FastForward } from 'lucide-react';

export default function Crawl({ onComplete }: { onComplete: () => void }) {
  const [hasStarted, setHasStarted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopSynthAudio = useCallback(() => {
    try {
      if (masterGainRef.current && audioCtxRef.current) {
        const now = audioCtxRef.current.currentTime;
        masterGainRef.current.gain.cancelScheduledValues(now);
        masterGainRef.current.gain.setTargetAtTime(0.0001, now, 0.12);
      }
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      masterGainRef.current = null;
      if (ctx) {
        setTimeout(() => {
          ctx.close().catch(() => {});
        }, 250);
      }
    } catch {
      // Ignore audio teardown errors
    }
  }, []);

  const startSynthFanfare = useCallback(() => {
    try {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.6);
      master.connect(ctx.destination);
      masterGainRef.current = master;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, ctx.currentTime);
      filter.connect(master);

      // Cinematic space-opera chord progression (zero external media files)
      const chords: { start: number; dur: number; freqs: number[] }[] = [
        { start: 0.0, dur: 4.5, freqs: [146.83, 220.0, 293.66, 440.0] },
        { start: 4.4, dur: 4.5, freqs: [130.81, 196.0, 261.63, 392.0] },
        { start: 8.8, dur: 5.0, freqs: [116.54, 174.61, 233.08, 349.23] },
        { start: 13.6, dur: 6.0, freqs: [146.83, 220.0, 293.66, 369.99] },
      ];

      const now = ctx.currentTime;
      for (const chord of chords) {
        for (const freq of chord.freqs) {
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + chord.start);

          noteGain.gain.setValueAtTime(0.0001, now + chord.start);
          noteGain.gain.exponentialRampToValueAtTime(0.12, now + chord.start + 0.45);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + chord.start + chord.dur);

          osc.connect(noteGain);
          noteGain.connect(filter);
          osc.start(now + chord.start);
          osc.stop(now + chord.start + chord.dur + 0.1);
        }
      }
    } catch {
      // Silently continue visual crawl if Web Audio is unavailable
    }
  }, []);

  const handleComplete = useCallback(() => {
    stopSynthAudio();
    if (timerRef.current) clearTimeout(timerRef.current);
    onComplete();
  }, [onComplete, stopSynthAudio]);

  const handleStart = useCallback(() => {
    setHasStarted(true);
    startSynthFanfare();

    timerRef.current = setTimeout(() => {
      handleComplete();
    }, 60000);
  }, [handleComplete, startSynthFanfare]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      stopSynthAudio();
    };
  }, [stopSynthAudio]);

  // Keyboard + Gamepad start/skip support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!hasStarted && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleStart();
      } else if (e.key === 'Escape' || (hasStarted && (e.key === 'Enter' || e.key === ' '))) {
        e.preventDefault();
        handleComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let prevPressed = false;
    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let actionPressed = false;
      let skipPressed = false;

      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed) actionPressed = true;
        if (pad.buttons[1]?.pressed || pad.buttons[9]?.pressed) skipPressed = true;
      }

      const anyPressed = actionPressed || skipPressed;
      if (anyPressed && !prevPressed) {
        if (skipPressed || hasStarted) {
          handleComplete();
        } else if (actionPressed) {
          handleStart();
        }
      }
      prevPressed = anyPressed;
      rafId = requestAnimationFrame(pollGamepad);
    };
    rafId = requestAnimationFrame(pollGamepad);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(rafId);
    };
  }, [hasStarted, handleStart, handleComplete]);

  return (
    <div className="fixed inset-0 bg-[#05070b] overflow-hidden perspective-[400px] z-50">
      {!hasStarted ? (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 relative z-50 bg-[#05070b] px-4">
          <button
            type="button"
            onClick={handleStart}
            className="text-[#FFE81F] text-lg sm:text-xl font-bold tracking-wide border border-[#FFE81F]/60 bg-black/80 px-6 py-3.5 hover:bg-[#FFE81F] hover:text-black transition-colors flex items-center gap-3"
          >
            <Play size={18} />
            <span>Beyond the charted rim, in an age of fractured stars...</span>
          </button>
          <button
            type="button"
            onClick={handleComplete}
            className="text-xs font-mono uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
          >
            Skip Intro (Esc / B)
          </button>
        </div>
      ) : (
        <>
          <div className="absolute top-4 right-4 z-50">
            <button
              type="button"
              onClick={handleComplete}
              className="flex items-center gap-1.5 text-slate-200 hover:text-white text-xs font-semibold uppercase tracking-wider bg-[#0c1118]/90 px-3 py-1.5 border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-colors"
            >
              <FastForward size={13} />
              <span>Skip Intro</span>
            </button>
          </div>
          <div className="absolute top-0 w-full h-32 bg-gradient-to-b from-[#05070b] to-transparent z-10" />
          <div className="flex justify-center items-center h-full transform-3d">
            <div className="w-full max-w-3xl text-center crawl-text origin-bottom px-6">
              <h1 className="text-4xl md:text-6xl font-bold text-[#FFE81F] mb-8 tracking-widest">
                DEEP SPACE<br />EMPIRE
              </h1>
              <div className="text-xl md:text-3xl text-[#FFE81F] text-justify font-bold leading-relaxed space-y-8">
                <p>
                  Four millennia have passed since the collapse of Sovereign Kaelen Vane&apos;s dynasty. The Aegis Order, long thought extinct and lost to the ashes of history, remained nothing more than a myth across the modern starlanes.
                </p>
                <p>
                  That was until whispers reached the throne of the ruthless Obsidian Warlord, Vexar Gatto. He learned of a lone survivor named Archivist Ruu, a Keeper who had been secretly training a new generation of Aegis guardians in the shadows.
                </p>
                <p>
                  The hunt began. Gatto tore across the core sectors, leaving a wake of ruin to find Ruu and extinguish the Lumen forever. Meanwhile, the Free Star Coalition, the Iron Vanguard of Valdris, and the fledgling Aegis rearmed—emboldened by the sudden disappearance of the Obsidian Dominion&apos;s supreme commander, High Warlord Vaelrorn, following a brutal Vanguard ambush.
                </p>
                <p>
                  For five years, an uneasy silence reigned. Worlds began to rebuild, believing the war was finally over. Yet they were deceived. Gatto survived his fateful clash with Ruu, returning with a dreadnought armada that threatened to shatter the fragile peace.
                </p>
                <p>
                  Still, fate had other designs. On the frozen wastes of Cryos IV, the ancient Archon Magnus awoke from centuries of stasis. In a cataclysmic clash of dark titans, Magnus broke Gatto&apos;s fleet, freed the captive Sovereign Queen of Valdris, and vanished into the deep void.
                </p>
                <p>
                  The Obsidian Dominion has retreated beyond the rim. The Deep Space Empire breathes a fleeting sigh of relief, savoring a hard-won freedom. Yet the Aether remains unbalanced, and a new era of commanders, outlaws, and legends is about to rise...
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        .perspective-\\[400px\\] {
          perspective: 400px;
        }
        .transform-3d {
          transform-style: preserve-3d;
        }
        .crawl-text {
          transform: rotateX(25deg) translateY(100vh);
          animation: crawl 60s linear forwards;
        }
        @keyframes crawl {
          0% {
            transform: rotateX(25deg) translateY(100vh);
          }
          100% {
            transform: rotateX(25deg) translateY(-300vh);
          }
        }
      `}</style>
    </div>
  );
}