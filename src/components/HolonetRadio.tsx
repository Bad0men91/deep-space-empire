import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Radio,
  Disc,
  Minus,
  RadioTower,
} from 'lucide-react';
import { doc, setDoc, increment, collection, onSnapshot } from 'firebase/firestore';
import { getDb } from '../lib/firebase';
import { TRACKS } from '../data/tracks';
import { radioSynth, formatTime, parseDurationSeconds } from '../lib/radioSynth';

function isDirectExternalStreamSupported(url?: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  // Suno CDN endpoints require signed CloudFront cookies and return HTTP 403 externally
  if (lower.includes('cdn1.suno.ai') || lower.includes('cdn2.suno.ai')) {
    return false;
  }
  return lower.startsWith('https://') || lower.startsWith('http://') || lower.startsWith('/');
}

export default function HolonetRadio() {
  if (!TRACKS || TRACKS.length === 0) return null;

  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(() =>
    Math.floor(Math.random() * TRACKS.length)
  );
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [durationSec, setDurationSec] = useState(() =>
    parseDurationSeconds(TRACKS[0]?.duration || '3:20')
  );
  const [statsMap, setStatsMap] = useState<
    Record<string, { plays?: number; skips?: number; votes?: number }>
  >({});
  const [currentRank, setCurrentRank] = useState<number>(1);
  const [isUnderground, setIsUnderground] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const usingExternalAudioRef = useRef<boolean>(false);
  const hasStartedTrackRef = useRef<boolean>(false);
  const historyRef = useRef<number[]>([]);
  const currentTrackIndexRef = useRef(currentTrackIndex);
  const isPlayingRef = useRef(isPlaying);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    currentTrackIndexRef.current = currentTrackIndex;
  }, [currentTrackIndex]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Broadcast live radio state so RadioStation charts can highlight Now Playing
  useEffect(() => {
    const activeTrack = TRACKS[currentTrackIndex];
    window.dispatchEvent(
      new CustomEvent('radio_state_changed', {
        detail: {
          trackId: activeTrack?.id || null,
          isPlaying,
        },
      })
    );
  }, [currentTrackIndex, isPlaying]);

  // Real-time listener for radio stats
  useEffect(() => {
    const db = getDb();
    const unsub = onSnapshot(
      collection(db, 'radio_stats'),
      (snap) => {
        const map: Record<string, { plays?: number; skips?: number; votes?: number }> = {};
        snap.docs.forEach((d) => {
          map[d.id] = d.data();
        });
        setStatsMap(map);
      },
      () => {
        // Ignore transient Firestore read errors so playback stays uninterrupted
      }
    );
    return () => unsub();
  }, []);

  // Recompute chart rank when track or stats update
  useEffect(() => {
    const track = TRACKS[currentTrackIndex];
    if (!track) return;

    const ranked = TRACKS.map((t) => {
      const s = statsMap[t.id] || {};
      const plays = (s.plays || 0) + (t.initialPlays || 0);
      const skips = (s.skips || 0) + (t.initialSkips || 0);
      const votes = (s.votes || 0) + (t.initialVotes || 0);
      return {
        id: t.id,
        score: plays * 2 + votes * 5 - skips * 2,
      };
    }).sort((a, b) => b.score - a.score);

    const rankPos = ranked.findIndex((r) => r.id === track.id) + 1;
    setCurrentRank(rankPos > 0 ? rankPos : 1);
    setIsUnderground(rankPos > 25);
  }, [currentTrackIndex, statsMap]);

  const recordStat = useCallback((trackId: string, field: 'plays' | 'skips') => {
    if (!trackId) return;
    try {
      const db = getDb();
      setDoc(doc(db, 'radio_stats', trackId), { [field]: increment(1) }, { merge: true }).catch(
        () => {}
      );
    } catch {
      // Non-critical stat logging
    }
  }, []);

  const pickNextRadioIndex = useCallback((excludeIndex: number): number => {
    if (TRACKS.length <= 1) return 0;
    const recent = new Set(historyRef.current.slice(-6));
    recent.add(excludeIndex);
    const candidates = TRACKS.map((_, idx) => idx).filter((idx) => !recent.has(idx));
    const pool = candidates.length > 0 ? candidates : TRACKS.map((_, idx) => idx).filter((i) => i !== excludeIndex);
    return pool[Math.floor(Math.random() * pool.length)];
  }, []);

  const stopExternalAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onerror = null;
      audioRef.current.removeAttribute('src');
    }
    usingExternalAudioRef.current = false;
  }, []);

  const startTrackRef = useRef<(index: number, withStatic?: boolean) => void>(() => {});

  const startTrack = useCallback(
    (index: number, withStatic = true) => {
      const track = TRACKS[index];
      if (!track) return;

      stopExternalAudio();
      radioSynth.stop();

      setCurrentTrackIndex(index);
      currentTrackIndexRef.current = index;
      setElapsedSec(0);
      setDurationSec(parseDurationSeconds(track.duration));
      setIsPlaying(true);
      hasStartedTrackRef.current = true;

      if (historyRef.current[historyRef.current.length - 1] !== index) {
        historyRef.current = [...historyRef.current.slice(-20), index];
      }

      recordStat(track.id, 'plays');

      const handleAutoAdvance = () => {
        const nextIdx = pickNextRadioIndex(currentTrackIndexRef.current);
        startTrackRef.current(nextIdx, true);
      };

      const startSynthFallback = () => {
        usingExternalAudioRef.current = false;
        radioSynth.setVolume(volumeRef.current);
        radioSynth.setMuted(isMutedRef.current);
        radioSynth.playTrack(
          track,
          (elapsed, dur) => {
            setElapsedSec(elapsed);
            setDurationSec(dur);
          },
          handleAutoAdvance,
          withStatic
        );
      };

      if (isDirectExternalStreamSupported(track.url)) {
        const audio = audioRef.current || new Audio();
        audioRef.current = audio;
        usingExternalAudioRef.current = true;
        audio.src = track.url;
        audio.volume = isMutedRef.current ? 0 : volumeRef.current;
        audio.ontimeupdate = () => {
          setElapsedSec(audio.currentTime || 0);
          if (audio.duration && Number.isFinite(audio.duration)) {
            setDurationSec(audio.duration);
          }
        };
        audio.onended = handleAutoAdvance;
        audio.onerror = () => {
          stopExternalAudio();
          startSynthFallback();
        };
        audio.play().catch(() => {
          stopExternalAudio();
          startSynthFallback();
        });
      } else {
        startSynthFallback();
      }
    },
    [pickNextRadioIndex, recordStat, stopExternalAudio]
  );

  useEffect(() => {
    startTrackRef.current = startTrack;
  }, [startTrack]);

  // Listen for track play requests from RadioStation.tsx
  useEffect(() => {
    const handleExternalPlay = (e: CustomEvent<{ trackId?: string; toggleIfSame?: boolean }>) => {
      const { trackId, toggleIfSame } = e.detail || {};
      if (!trackId) {
        setIsOpen(true);
        if (!isPlayingRef.current) {
          startTrackRef.current(currentTrackIndexRef.current, true);
        }
        return;
      }

      const targetIndex = TRACKS.findIndex((t) => t.id === trackId);
      if (targetIndex === -1) return;

      setIsOpen(true);

      if (toggleIfSame && targetIndex === currentTrackIndexRef.current && hasStartedTrackRef.current) {
        if (isPlayingRef.current) {
          setIsPlaying(false);
          if (usingExternalAudioRef.current && audioRef.current) {
            audioRef.current.pause();
          } else {
            radioSynth.pause();
          }
        } else {
          setIsPlaying(true);
          if (usingExternalAudioRef.current && audioRef.current) {
            audioRef.current.play().catch(() => {
              startTrackRef.current(targetIndex, false);
            });
          } else {
            radioSynth.resume();
          }
        }
        return;
      }

      startTrackRef.current(targetIndex, true);
    };

    window.addEventListener('play_radio_track' as any, handleExternalPlay as any);
    return () => {
      window.removeEventListener('play_radio_track' as any, handleExternalPlay as any);
    };
  }, []);

  // Clean teardown on unmount
  useEffect(() => {
    return () => {
      stopExternalAudio();
      radioSynth.stop();
    };
  }, [stopExternalAudio]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (usingExternalAudioRef.current && audioRef.current) {
        audioRef.current.pause();
      } else {
        radioSynth.pause();
      }
      return;
    }

    if (!hasStartedTrackRef.current) {
      startTrack(currentTrackIndexRef.current, true);
      return;
    }

    setIsPlaying(true);
    if (usingExternalAudioRef.current && audioRef.current) {
      audioRef.current.play().catch(() => {
        startTrack(currentTrackIndexRef.current, false);
      });
    } else {
      radioSynth.resume();
    }
  };

  const handleNextTrack = () => {
    const prevIdx = currentTrackIndexRef.current;
    const prevTrack = TRACKS[prevIdx];
    if (prevTrack && hasStartedTrackRef.current) {
      recordStat(prevTrack.id, 'skips');
    }
    const nextIdx = pickNextRadioIndex(prevIdx);
    startTrack(nextIdx, true);
  };

  const handlePrevTrack = () => {
    if (historyRef.current.length > 1) {
      historyRef.current.pop();
      const prevIdx = historyRef.current[historyRef.current.length - 1];
      startTrack(prevIdx, true);
    } else {
      const prevIdx = (currentTrackIndexRef.current - 1 + TRACKS.length) % TRACKS.length;
      startTrack(prevIdx, true);
    }
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    radioSynth.setMuted(newMuted);
    if (audioRef.current) {
      audioRef.current.volume = newMuted ? 0 : volume;
    }
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
      radioSynth.setMuted(false);
    }
    radioSynth.setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  const currentTrack = TRACKS[currentTrackIndex] || TRACKS[0];
  const progressPct = durationSec > 0 ? Math.min(100, (elapsedSec / durationSec) * 100) : 0;

  return (
    <div className="fixed bottom-12 right-3 z-40">
      {/* Compact Console Radio Toggle when minimized */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="relative bg-[var(--color-bg-panel)] border border-[var(--color-border)] hover:border-[var(--color-primary)] text-slate-200 hover:text-white px-2.5 py-2 flex items-center gap-2 transition-colors shadow-lg max-w-[230px]"
          title="Open StarNet Radio 77.4 FM"
        >
          <Radio size={15} className={isPlaying ? 'text-[var(--color-primary)] animate-pulse shrink-0' : 'text-slate-400 shrink-0'} />
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider tabular-nums truncate">
            {isPlaying ? `77.4 FM · ${currentTrack.title}` : `77.4 FM · #${currentRank}`}
          </span>
        </button>
      )}

      {/* Expanded Radio Console */}
      {isOpen && (
        <div
          data-console-modal="true"
          className="bg-[var(--color-bg-panel)] border border-[var(--color-primary)]/50 w-80 sm:w-96 shadow-2xl relative overflow-hidden"
        >
          {/* Top Bar */}
          <div className="px-3.5 py-2.5 border-b border-[var(--color-border)] bg-[#070a0f] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 bg-[var(--color-primary)]/15 border border-[var(--color-primary)]/40 flex items-center justify-center text-[var(--color-primary)] shrink-0">
                <RadioTower size={14} />
              </div>
              <div className="min-w-0">
                <h3 className="text-white font-bold uppercase tracking-wider text-xs flex items-center gap-1.5">
                  StarNet Radio 77.4 <span className="text-[10px] text-amber-400 font-mono">FM</span>
                </h3>
                <p className="text-[10px] text-slate-400 truncate">
                  24/7 Music Broadcast · {isPlaying ? 'On Air' : 'Standby'}
                </p>
              </div>
            </div>

            <button
              type="button"
              data-console-close="true"
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              title="Minimize Radio"
            >
              <Minus size={14} />
            </button>
          </div>

          {/* Player Body */}
          <div className="p-3.5 space-y-3">
            {/* Track Info Card */}
            <div className="p-2.5 border border-[var(--color-border)] bg-[#070a0f] flex items-center gap-3">
              <div
                className={`w-10 h-10 border border-[var(--color-border)] flex items-center justify-center shrink-0 bg-[var(--color-bg-panel)] relative ${
                  isPlaying ? 'animate-[spin_6s_linear_infinite]' : ''
                }`}
              >
                <Disc className="text-[var(--color-primary)]" size={20} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mb-0.5 tabular-nums">
                  <span
                    className={
                      isUnderground
                        ? 'text-purple-300 font-semibold'
                        : 'text-amber-400 font-semibold'
                    }
                  >
                    {isUnderground ? `Underground #${currentRank}` : `Top 25 #${currentRank}`}
                  </span>
                  <span className="opacity-40">·</span>
                  <span className="truncate">{currentTrack.genre}</span>
                </div>

                <h4 className="text-xs font-bold text-white uppercase tracking-wide truncate">
                  {currentTrack.title}
                </h4>
                <div className="text-[11px] text-slate-400 truncate">{currentTrack.artist}</div>
              </div>
            </div>

            {/* Live Track Progress Bar */}
            <div className="space-y-1">
              <div className="h-1.5 w-full bg-[#070a0f] border border-[var(--color-border)] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-primary)] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 tabular-nums">
                <span>{formatTime(elapsedSec)}</span>
                <span>{formatTime(durationSec)}</span>
              </div>
            </div>

            {/* Audio Controls */}
            <div className="flex items-center justify-between pt-0.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevTrack}
                  className="w-8 h-9 bg-[#070a0f] hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-[var(--color-border)]"
                  title="Previous Track"
                >
                  <SkipBack size={14} />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-9 h-9 bg-[var(--color-primary)] text-[#070a0f] font-bold flex items-center justify-center hover:bg-white transition-colors"
                  title={isPlaying ? 'Pause Radio' : 'Play Radio'}
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
                </button>

                <button
                  type="button"
                  onClick={handleNextTrack}
                  className="w-8 h-9 bg-[#070a0f] hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-[var(--color-border)]"
                  title="Next Track"
                >
                  <SkipForward size={14} />
                </button>
              </div>

              {/* Volume Slider & Mute */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  className="text-slate-400 hover:text-white transition-colors p-1"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  aria-label="Radio Volume"
                  className="w-20 sm:w-24 h-1.5 bg-slate-700 appearance-none cursor-pointer accent-[var(--color-primary)]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
