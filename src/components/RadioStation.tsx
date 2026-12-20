import React, { useState, useEffect } from 'react';
import { collection, doc, query, onSnapshot, setDoc, increment, getDoc } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { safeLocalGet, safeLocalSet } from '../lib/storage';
import { TRACKS } from '../data/tracks';
import { Radio, Flame, SkipForward, Play, Pause, ThumbsUp, Disc, RadioTower, CheckCircle2, Award, Zap } from 'lucide-react';
import { useCharacter } from '../contexts/CharacterContext';

export default function RadioStation() {
  const { activeCharacter } = useCharacter();
  const auth = getFirebaseAuth();
  const [statsMap, setStatsMap] = useState<Record<string, { plays?: number; skips?: number; votes?: number }>>({});
  const [loading, setLoading] = useState(true);
  const [hasVotedToday, setHasVotedToday] = useState(false);
  const [votedSongId, setVotedSongId] = useState<string | null>(null);
  const [votingInProgress, setVotingInProgress] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'top25' | 'underground'>('all');
  const [nowPlayingId, setNowPlayingId] = useState<string | null>(null);
  const [radioIsPlaying, setRadioIsPlaying] = useState(false);

  const todayKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  useEffect(() => {
    const db = getDb();
    const q = query(collection(db, 'radio_stats'));
    const unsub = onSnapshot(q, (snap) => {
      const map: Record<string, any> = {};
      snap.docs.forEach(d => {
        map[d.id] = d.data();
      });
      setStatsMap(map);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Listen for live radio playback state
  useEffect(() => {
    const onRadioState = (e: CustomEvent<{ trackId: string | null; isPlaying: boolean }>) => {
      setNowPlayingId(e.detail?.trackId || null);
      setRadioIsPlaying(Boolean(e.detail?.isPlaying));
    };
    window.addEventListener('radio_state_changed' as any, onRadioState as any);
    return () => window.removeEventListener('radio_state_changed' as any, onRadioState as any);
  }, []);

  // Check today's user vote
  useEffect(() => {
    const userId = auth.currentUser?.uid || activeCharacter?.id;
    if (!userId) return;

    const db = getDb();
    const voteDocRef = doc(db, 'radio_daily_votes', `${userId}_${todayKey}`);
    getDoc(voteDocRef).then((snap) => {
      if (snap.exists()) {
        setHasVotedToday(true);
        setVotedSongId(snap.data()?.trackId || null);
      } else {
        const localVote = safeLocalGet(`radio_vote_${userId}_${todayKey}`);
        if (localVote) {
          setHasVotedToday(true);
          setVotedSongId(localVote);
        }
      }
    }).catch(() => {
      const localVote = safeLocalGet(`radio_vote_${userId}_${todayKey}`);
      if (localVote) {
        setHasVotedToday(true);
        setVotedSongId(localVote);
      }
    });
  }, [auth.currentUser, activeCharacter, todayKey]);

  // Compute calculated scores and ranks
  const rankedTracks = TRACKS.map(t => {
    const trackStats = statsMap[t.id] || {};
    const plays = (trackStats.plays || 0) + (t.initialPlays || 0);
    const skips = (trackStats.skips || 0) + (t.initialSkips || 0);
    const votes = (trackStats.votes || 0) + (t.initialVotes || 0);
    // Formula: plays * 2 + votes * 5 - skips * 2
    const score = (plays * 2) + (votes * 5) - (skips * 2);

    return {
      ...t,
      plays,
      skips,
      votes,
      score
    };
  }).sort((a, b) => b.score - a.score);

  const top25Tracks = rankedTracks.slice(0, 25);
  const undergroundTracks = rankedTracks.slice(25);

  const handleVote = async (track: typeof rankedTracks[0]) => {
    const userId = auth.currentUser?.uid || activeCharacter?.id;
    if (!userId || hasVotedToday || votingInProgress) return;

    setVotingInProgress(true);
    try {
      const db = getDb();
      // Record vote in stats
      await setDoc(doc(db, 'radio_stats', track.id), {
        votes: increment(1)
      }, { merge: true });

      // Record user's daily vote record
      await setDoc(doc(db, 'radio_daily_votes', `${userId}_${todayKey}`), {
        userId,
        characterName: activeCharacter?.name || 'Anonymous Listener',
        trackId: track.id,
        trackTitle: track.title,
        votedAt: Date.now()
      });

      safeLocalSet(`radio_vote_${userId}_${todayKey}`, track.id);
      setHasVotedToday(true);
      setVotedSongId(track.id);
    } catch (err) {
      console.error('Vote error:', err);
      safeLocalSet(`radio_vote_${userId}_${todayKey}`, track.id);
      setHasVotedToday(true);
      setVotedSongId(track.id);
    } finally {
      setVotingInProgress(false);
    }
  };

  const playTrackNow = (trackId: string) => {
    window.dispatchEvent(new CustomEvent('play_radio_track', { detail: { trackId, toggleIfSame: true } }));
  };

  const tuneInRadio = () => {
    window.dispatchEvent(new CustomEvent('play_radio_track', { detail: {} }));
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 border border-[var(--color-primary)]/40 rounded-xl relative overflow-hidden bg-radial from-slate-900 via-[var(--color-bg-panel)] to-black shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center gap-1.5">
                <RadioTower size={12} className="animate-pulse" /> LIVE BROADCAST 77.4 MHZ
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                NON-STOP CONTINUOUS MUSIC
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-widest text-white flex items-center gap-3">
              <Radio size={32} className="text-[var(--color-primary)]" /> Galactic Top 25 &amp; Underground
            </h1>
            <p className="text-xs uppercase tracking-[0.15em] text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              Official StarNet music broadcast updated continuously by listener plays and votes. Tune in for uninterrupted galactic tracks—no host interruptions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={tuneInRadio}
              className="px-4 py-2.5 bg-[var(--color-primary)] hover:bg-white text-[#070a0f] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <Play size={14} />
              <span>{radioIsPlaying ? 'Radio On Air' : 'Tune In Live'}</span>
            </button>

            <div className="flex flex-col sm:flex-row items-center gap-3 bg-black/50 p-3 border border-[var(--color-border)]">
              <div className="text-center sm:text-right">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Daily Listener Ballot</div>
                <div className="text-xs font-bold font-mono text-white mt-0.5">
                  {hasVotedToday ? (
                    <span className="text-green-400 flex items-center gap-1 justify-center sm:justify-end">
                      <CheckCircle2 size={13} /> Voted for Today
                    </span>
                  ) : (
                    <span className="text-amber-400 flex items-center gap-1 justify-center sm:justify-end">
                      <Zap size={13} /> 1 Daily Vote Available
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-3">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${
            activeFilter === 'all'
              ? 'bg-[var(--color-primary)] text-black shadow-lg font-black'
              : 'bg-black/40 text-slate-400 hover:text-white border border-[var(--color-border)]'
          }`}
        >
          All Tracks ({rankedTracks.length})
        </button>
        <button
          onClick={() => setActiveFilter('top25')}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all flex items-center gap-1.5 ${
            activeFilter === 'top25'
              ? 'bg-amber-500 text-black shadow-lg font-black'
              : 'bg-black/40 text-slate-400 hover:text-white border border-[var(--color-border)]'
          }`}
        >
          <Award size={14} /> Top 25 Billboard Hits
        </button>
        <button
          onClick={() => setActiveFilter('underground')}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all flex items-center gap-1.5 ${
            activeFilter === 'underground'
              ? 'bg-purple-600 text-white shadow-lg font-black'
              : 'bg-black/40 text-slate-400 hover:text-white border border-[var(--color-border)]'
          }`}
        >
          <Disc size={14} /> Underground Hits ({undergroundTracks.length})
        </button>
      </div>

      {/* Top 25 Chart Section */}
      {(activeFilter === 'all' || activeFilter === 'top25') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-2">
              <Award size={16} /> Galactic Billboard Top 25 Countdown
            </h2>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
              Positions #1 – #25
            </span>
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="animate-pulse space-y-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="h-16 bg-[var(--color-bg-panel)] border border-[var(--color-border)] rounded-lg w-full"></div>
                ))}
              </div>
            ) : (
              top25Tracks.map((track, i) => {
                const rank = i + 1;
                const isVoted = votedSongId === track.id;

                return (
                  <div
                    key={track.id}
                    className={`glass-panel p-3 sm:p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 border transition-all hover:scale-[1.005] ${
                      rank === 1
                        ? 'border-amber-400/60 bg-amber-950/20 shadow-lg shadow-amber-500/10'
                        : rank <= 3
                        ? 'border-yellow-500/40 bg-yellow-950/10'
                        : 'border-[var(--color-border)] hover:border-[var(--color-primary)]/40 bg-black/40'
                    }`}
                  >
                    {/* Left: Rank & Song Info */}
                    <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center font-mono font-black text-sm shrink-0 border ${
                        rank === 1 
                          ? 'bg-amber-500 text-black border-amber-300 shadow-md' 
                          : rank <= 3 
                          ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' 
                          : 'bg-black/60 text-slate-400 border-white/10'
                      }`}>
                        #{rank}
                      </div>

                      <button
                        type="button"
                        onClick={() => playTrackNow(track.id)}
                        className={`w-10 h-10 rounded-full transition-all flex items-center justify-center shrink-0 border group shadow-sm ${
                          nowPlayingId === track.id && radioIsPlaying
                            ? 'bg-[var(--color-primary)] text-black border-[var(--color-primary)]'
                            : 'bg-[var(--color-primary)]/20 hover:bg-[var(--color-primary)] text-[var(--color-primary)] hover:text-black border-[var(--color-primary)]/40'
                        }`}
                        title={nowPlayingId === track.id && radioIsPlaying ? 'Pause track' : 'Play track on StarNet Radio'}
                      >
                        {nowPlayingId === track.id && radioIsPlaying ? (
                          <Pause size={16} />
                        ) : (
                          <Play size={16} className="ml-0.5 group-hover:scale-110 transition-transform" />
                        )}
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider truncate">
                            {track.title}
                          </h3>
                          {rank === 1 && (
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-black uppercase tracking-widest bg-amber-500 text-black shrink-0 animate-pulse">
                              ★ #1 Hit
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 uppercase tracking-wider truncate mt-0.5">
                          <span className="text-[var(--color-primary-muted)] font-semibold">{track.artist}</span>
                          <span>•</span>
                          <span className="text-slate-400">{track.genre}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Metrics & Voting */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                      {/* Telemetry Chips */}
                      <div className="flex items-center gap-2 sm:gap-3 text-xs font-mono">
                        <div className="flex items-center gap-1 text-green-400 bg-green-950/40 px-2 py-1 rounded border border-green-500/30" title="Plays">
                          <Play size={11} />
                          <span className="font-bold">{track.plays}</span>
                        </div>
                        <div className="flex items-center gap-1 text-red-400 bg-red-950/40 px-2 py-1 rounded border border-red-500/30" title="Skips">
                          <SkipForward size={11} />
                          <span className="font-bold">{track.skips}</span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-400 bg-amber-950/40 px-2 py-1 rounded border border-amber-500/30" title="Net Billboard Score">
                          <Flame size={12} />
                          <span className="font-bold">{track.score}</span>
                        </div>
                      </div>

                      {/* Vote Button */}
                      <button
                        onClick={() => handleVote(track)}
                        disabled={hasVotedToday || votingInProgress}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                          isVoted
                            ? 'bg-green-600 text-white border border-green-400 shadow-md'
                            : hasVotedToday
                            ? 'bg-black/30 text-slate-600 border border-white/5 cursor-not-allowed opacity-40'
                            : 'bg-gradient-to-r from-amber-500 to-yellow-600 text-black hover:brightness-110 shadow-md hover:scale-105 active:scale-95'
                        }`}
                        title={hasVotedToday ? 'You have already voted today' : 'Vote for this song (1 vote/day)'}
                      >
                        <ThumbsUp size={12} className={isVoted ? 'fill-current' : ''} />
                        <span>{isVoted ? 'Voted' : `${track.votes} Votes`}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Underground Tracks Section */}
      {(activeFilter === 'all' || activeFilter === 'underground') && (
        <div className="space-y-3 pt-6 border-t border-[var(--color-border)]">
          <div className="flex items-center justify-between px-2">
            <div>
              <h2 className="text-xs font-black uppercase tracking-widest text-purple-400 flex items-center gap-2">
                <Disc size={16} /> Underground Outer-Rim Hits & Rising Stars
              </h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-0.5">
                Underground tracks outside the Top 25. Play and vote to propel them onto the Galactic Billboard!
              </p>
            </div>
            <span className="text-[10px] font-mono text-purple-400 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-500/30">
              Positions #26+
            </span>
          </div>

          <div className="space-y-2">
            {undergroundTracks.map((track, idx) => {
              const rank = idx + 26;
              const isVoted = votedSongId === track.id;

              return (
                <div
                  key={track.id}
                  className="glass-panel p-3 sm:p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-purple-900/40 hover:border-purple-500/40 bg-black/50 transition-all hover:scale-[1.005]"
                >
                  {/* Left: Underground Rank & Song Info */}
                  <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 border bg-purple-950/40 text-purple-300 border-purple-800/50">
                      #{rank}
                    </div>

                    <button
                      type="button"
                      onClick={() => playTrackNow(track.id)}
                      className={`w-10 h-10 rounded-full transition-all flex items-center justify-center shrink-0 border group ${
                        nowPlayingId === track.id && radioIsPlaying
                          ? 'bg-purple-500 text-white border-purple-300'
                          : 'bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border-purple-500/40'
                      }`}
                      title={nowPlayingId === track.id && radioIsPlaying ? 'Pause track' : 'Play track on StarNet Radio'}
                    >
                      {nowPlayingId === track.id && radioIsPlaying ? (
                        <Pause size={16} />
                      ) : (
                        <Play size={16} className="ml-0.5 group-hover:scale-110 transition-transform" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider truncate">
                        {track.title}
                      </h3>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 uppercase tracking-wider truncate mt-0.5">
                        <span className="text-purple-300 font-semibold">{track.artist}</span>
                        <span>•</span>
                        <span className="text-slate-400">{track.genre}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Metrics & Voting */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <div className="flex items-center gap-1 text-green-400 bg-green-950/40 px-2 py-1 rounded border border-green-500/30">
                        <Play size={11} />
                        <span>{track.plays}</span>
                      </div>
                      <div className="flex items-center gap-1 text-red-400 bg-red-950/40 px-2 py-1 rounded border border-red-500/30">
                        <SkipForward size={11} />
                        <span>{track.skips}</span>
                      </div>
                      <div className="flex items-center gap-1 text-purple-300 bg-purple-950/40 px-2 py-1 rounded border border-purple-500/30">
                        <Flame size={12} />
                        <span>{track.score}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleVote(track)}
                      disabled={hasVotedToday || votingInProgress}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                        isVoted
                          ? 'bg-green-600 text-white border border-green-400 shadow-md'
                          : hasVotedToday
                          ? 'bg-black/30 text-slate-600 border border-white/5 cursor-not-allowed opacity-40'
                          : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:brightness-110 shadow-md hover:scale-105 active:scale-95'
                      }`}
                    >
                      <ThumbsUp size={12} className={isVoted ? 'fill-current' : ''} />
                      <span>{isVoted ? 'Voted' : `${track.votes} Votes`}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
