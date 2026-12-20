import React, { useState, useEffect } from 'react';
import { Radio, Globe, Zap, AlertTriangle, Shield, Clock, Volume2, Sparkles, Send, Flame, Filter, ChevronRight, Award, Crosshair, Building, Coins } from 'lucide-react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { HoloNetNewsItem } from '../types';
import { broadcastHoloNetBreakingNews } from '../lib/galacticAiLivingWorld';
import { playTerminalSfx } from '../lib/terminalAudio';

interface NewsArticle {
  id: string;
  headline: string;
  content: string;
  source: string;
  timestamp: string;
  category: 'galactic' | 'local' | 'underworld' | 'imperial' | 'rebellion' | string;
  importance?: 'flash_urgent' | 'headline' | 'bulletin' | 'ticker';
  reporterName?: string;
  sector?: string;
  audioDispatchSnippet?: string;
}

export default function HoloNetNews() {
  const { activeCharacter } = useCharacter();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [persistentNews, setPersistentNews] = useState<HoloNetNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);

  // Form state for broadcasting news
  const [dispatchCategory, setDispatchCategory] = useState<'heist' | 'bounty' | 'raid' | 'economy' | 'fleet' | 'milestone'>('heist');
  const [dispatchLocation, setDispatchLocation] = useState(activeCharacter?.location || 'Neon Spire');
  const [dispatchDetails, setDispatchDetails] = useState('');
  const [dispatchCredits, setDispatchCredits] = useState<number>(25000);
  const [dispatchTarget, setDispatchTarget] = useState('');

  // 1. Real-time listener to Firestore 'holonet_news'
  useEffect(() => {
    const db = getDb();
    const q = query(
      collection(db, 'holonet_news'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveItems: HoloNetNewsItem[] = [];
      snapshot.forEach((doc) => {
        liveItems.push({ id: doc.id, ...doc.data() } as HoloNetNewsItem);
      });
      setPersistentNews(liveItems);
    }, (err) => {
      console.warn('StarNet live news subscription notice:', err);
    });

    return () => unsubscribe();
  }, []);

  // 2. Fetch AI news tailored to active character
  useEffect(() => {
    const generateNews = async () => {
      if (!activeCharacter) return;
      setLoading(true);
      
      
      try {
        const res = await fetch('/api/ai/holonet-news', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            characterName: activeCharacter.name,
            characterFaction: activeCharacter.faction,
            level: activeCharacter.level,
            rpTier: activeCharacter.rpTier,
            
          })
        });
        const data = await res.json();
        if (data && data.articles) {
          setNews(data.articles);
        }
      } catch (e) {
        console.error(e);
        setNews([
          {
            id: '1',
            headline: `Reportedly Increased in Sector 4`,
            content: `Local authorities are on high alert after verified reports of ${activeCharacter.name} operating in the mid-rim. Citizens are advised to maintain distance and report any suspicious activity to the local garrison.`,
            source: 'Imperial News Network',
            timestamp: new Date().toLocaleTimeString(),
            category: 'imperial'
          }
        ]);
      } finally {
        setLoading(false);
      }
    };
    
    generateNews();
  }, [activeCharacter]);

  const handleBroadcastStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCharacter || !dispatchDetails.trim()) return;

    setIsBroadcasting(true);
    playTerminalSfx('click');

    const result = await broadcastHoloNetBreakingNews({
      eventCategory: dispatchCategory,
      characterName: activeCharacter.name,
      characterFaction: activeCharacter.faction,
      location: dispatchLocation,
      details: dispatchDetails,
      creditsAmount: dispatchCredits,
      targetName: dispatchTarget || 'Classified Syndicate Stronghold'
    });

    setIsBroadcasting(false);
    if (result) {
      playTerminalSfx('success');
      setIsDispatchModalOpen(false);
      setDispatchDetails('');
      setDispatchTarget('');
    }
  };

  const playRadioAudioSnippet = (id: string, text: string) => {
    setActiveAudioId(id);
    playTerminalSfx('confirm');

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/[*_#]/g, ''));
      utterance.pitch = 0.95;
      utterance.rate = 1.05;
      utterance.onend = () => setActiveAudioId(null);
      utterance.onerror = () => setActiveAudioId(null);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setActiveAudioId(null), 3000);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'imperial': return <Shield className="text-purple-400" size={16} />;
      case 'rebellion': return <Zap className="text-orange-400" size={16} />;
      case 'underworld':
      case 'heist': return <AlertTriangle className="text-amber-400" size={16} />;
      case 'bounty': return <Crosshair className="text-red-400" size={16} />;
      case 'raid': return <Flame className="text-rose-400" size={16} />;
      case 'economy': return <Coins className="text-yellow-400" size={16} />;
      case 'fleet': return <Globe className="text-cyan-400" size={16} />;
      default: return <Globe className="text-cyan-400" size={16} />;
    }
  };

  // Combine live persistent news and generated local news
  const combinedNews = [
    ...persistentNews.map(p => ({
      id: p.id || `live_${p.createdAt}`,
      headline: p.headline,
      content: p.content,
      source: p.reporterSource,
      timestamp: new Date(p.createdAt).toLocaleTimeString(),
      category: p.category,
      importance: p.importance,
      reporterName: p.reporterName,
      sector: p.sector,
      audioDispatchSnippet: p.audioDispatchSnippet || p.content
    })),
    ...news
  ];

  const filteredNews = combinedNews.filter(item => {
    if (selectedCategory === 'all') return true;
    return item.category?.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div className="pt-24 px-4 max-w-5xl mx-auto min-h-screen pb-24">
      {/* Top Banner & Header */}
      <div className="mb-6 border-b border-[var(--color-border)] pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] font-mono uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
              Live Galactic Feed
            </span>
            <span className="text-[10px] font-mono text-cyan-400/70 tracking-widest uppercase">Sub-Space Relay Grid 902</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-cyan-400 tracking-wider uppercase flex items-center gap-3">
            <Radio className="animate-pulse text-cyan-400" /> StarNet News
          </h1>
          <p className="text-xs tracking-[0.2em] uppercase text-white/60 mt-1">
            AI-Penned Breaking Bulletins, Radio Dispatches & Sector Alerts
          </p>
        </div>

        <button
          onClick={() => {
            playTerminalSfx('click');
            setIsDispatchModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-red-600/90 to-amber-600/90 hover:from-red-500 hover:to-amber-500 text-white font-mono text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-950/40 border border-red-500/40 transition-all hover:scale-[1.02]"
        >
          <Flame size={16} /> Broadcast Breaking Bulletin
        </button>
      </div>

      {/* Breaking Flash Ticker */}
      {persistentNews.length > 0 && (
        <div className="mb-6 bg-gradient-to-r from-red-950/60 via-black/80 to-red-950/60 border border-red-500/40 rounded-xl p-3.5 shadow-lg flex items-center gap-3 overflow-hidden">
          <span className="bg-red-600 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded shrink-0 flex items-center gap-1">
            <Flame size={12} /> FLASH
          </span>
          <div className="font-mono text-xs text-red-200 truncate flex-1 tracking-wide">
            <span className="font-bold text-white uppercase">{persistentNews[0].headline}</span> — {persistentNews[0].content}
          </div>
          {persistentNews[0].audioDispatchSnippet && (
            <button
              onClick={() => playRadioAudioSnippet(persistentNews[0].id || 'flash', persistentNews[0].audioDispatchSnippet!)}
              className="p-1.5 rounded bg-red-500/20 text-red-300 hover:text-white hover:bg-red-500/40 border border-red-500/30 text-[10px] font-mono flex items-center gap-1 shrink-0"
              title="Play Radio Announcement"
            >
              <Volume2 size={13} className={activeAudioId === (persistentNews[0].id || 'flash') ? 'animate-bounce text-red-400' : ''} />
              Audio
            </button>
          )}
        </div>
      )}

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-thin">
        <span className="text-[11px] font-mono uppercase tracking-wider text-white/50 flex items-center gap-1 mr-1">
          <Filter size={12} /> Sector:
        </span>
        {[
          { id: 'all', label: 'All Feeds' },
          { id: 'heist', label: 'Heists & Slicing' },
          { id: 'bounty', label: 'Bounty Claims' },
          { id: 'raid', label: 'Outpost Raids' },
          { id: 'economy', label: 'Macro-Economy' },
          { id: 'imperial', label: 'Imperial Security' },
          { id: 'rebellion', label: 'Rebel Underground' },
          { id: 'underworld', label: 'Vossian Syndicate' }
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => {
              playTerminalSfx('click');
              setSelectedCategory(cat.id);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono tracking-wider uppercase whitespace-nowrap transition-all border ${
              selectedCategory === cat.id
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-sm shadow-cyan-900/30'
                : 'bg-black/30 text-white/60 border-[var(--color-border)] hover:text-white hover:border-white/30'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* News Feed Stream */}
      <div className="space-y-6">
        {loading && persistentNews.length === 0 ? (
          <div className="glass-panel p-12 text-center border border-[var(--color-border)]">
            <Radio className="animate-spin text-cyan-400 mx-auto mb-4" size={32} />
            <p className="font-mono text-sm text-white/60 uppercase tracking-widest">Decrypting StarNet Sub-Space Relays...</p>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="glass-panel p-10 text-center border border-dashed border-[var(--color-border)] rounded-xl">
            <Radio className="text-white/30 mx-auto mb-3" size={28} />
            <p className="font-mono text-xs text-white/50 uppercase tracking-wider">No active bulletins found under this frequency filter.</p>
          </div>
        ) : (
          filteredNews.map((article) => {
            const isFlash = article.importance === 'flash_urgent';
            return (
              <div 
                key={article.id} 
                className={`glass-panel border rounded-xl overflow-hidden transition-all duration-300 hover:border-cyan-500/40 ${
                  isFlash 
                    ? 'border-red-500/40 shadow-lg shadow-red-950/20 bg-gradient-to-b from-red-950/20 via-black/40 to-black/60' 
                    : 'border-[var(--color-border)]'
                }`}
              >
                {/* News Card Header */}
                <div className="bg-[var(--color-bg-deep)]/90 border-b border-[var(--color-border)] p-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {getCategoryIcon(article.category)}
                    <span className="text-[11px] uppercase font-mono font-bold tracking-widest text-cyan-300">
                      {article.source}
                    </span>
                    {article.reporterName && (
                      <span className="text-[10px] font-mono text-white/50">
                        • Corresp. {article.reporterName}
                      </span>
                    )}
                    {article.sector && (
                      <span className="px-1.5 py-0.5 rounded bg-cyan-950/50 border border-cyan-800/40 text-[9px] font-mono text-cyan-300 uppercase">
                        {article.sector}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {isFlash && (
                      <span className="px-2 py-0.5 rounded bg-red-600/30 border border-red-500/40 text-red-300 text-[9px] font-black uppercase tracking-wider animate-pulse">
                        Breaking
                      </span>
                    )}
                    <div className="flex items-center gap-1 text-[10px] text-white/40 font-mono">
                      <Clock size={12} /> {article.timestamp}
                    </div>
                  </div>
                </div>

                {/* News Card Content */}
                <div className="p-6">
                  <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-wide mb-3 leading-tight">
                    {article.headline}
                  </h2>
                  <p className="text-sm font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {article.content}
                  </p>

                  {/* Radio Audio Dispatch Player */}
                  {article.audioDispatchSnippet && (
                    <div className="mt-4 pt-3.5 border-t border-[var(--color-border)] flex flex-wrap items-center justify-between gap-3 bg-black/30 p-3 rounded-lg">
                      <div className="flex items-center gap-2 text-xs font-mono text-cyan-300/80">
                        <Radio size={14} className="text-cyan-400 animate-pulse" />
                        <span className="italic text-white/70">"{article.audioDispatchSnippet}"</span>
                      </div>
                      <button
                        onClick={() => playRadioAudioSnippet(article.id, article.audioDispatchSnippet!)}
                        className="px-3 py-1.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold tracking-wider flex items-center gap-1.5 shrink-0 transition-colors"
                      >
                        <Volume2 size={13} className={activeAudioId === article.id ? 'animate-bounce text-cyan-300' : ''} />
                        {activeAudioId === article.id ? 'Broadcasting...' : 'Play Radio Dispatch'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Broadcast Breaking News Modal */}
      {isDispatchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel border border-red-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl bg-[#090b12] text-white">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Flame className="text-red-400 animate-pulse" size={20} />
                <h3 className="text-lg font-black uppercase tracking-wider text-red-400">
                  Transmit Breaking Galactic Bulletin
                </h3>
              </div>
              <button
                onClick={() => setIsDispatchModalOpen(false)}
                className="text-white/40 hover:text-white font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBroadcastStory} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block uppercase text-white/60 mb-1 tracking-wider">Milestone / Event Category</label>
                <select
                  value={dispatchCategory}
                  onChange={(e) => setDispatchCategory(e.target.value as any)}
                  className="w-full bg-black/60 border border-[var(--color-border)] rounded-lg p-2.5 text-cyan-300 focus:outline-none focus:border-red-500"
                >
                  <option value="heist">Stronghold Infiltration & Slicing Heist</option>
                  <option value="bounty">High-Tier Bounty Claim & Target Capture</option>
                  <option value="raid">Planetary Outpost Defense / Harvester Clash</option>
                  <option value="economy">Commercial Trade Monopoly / Valdrium Price Surge</option>
                  <option value="fleet">Starship Fleet Engagement / Orbital Victory</option>
                  <option value="milestone">Ancient Artifact Discovery / Chronocube Unlocked</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block uppercase text-white/60 mb-1 tracking-wider">Sector / Location</label>
                  <input
                    type="text"
                    value={dispatchLocation}
                    onChange={(e) => setDispatchLocation(e.target.value)}
                    className="w-full bg-black/60 border border-[var(--color-border)] rounded-lg p-2.5 text-white focus:outline-none focus:border-red-500"
                    placeholder="e.g. Neon Spire Upper Promenade"
                    required
                  />
                </div>
                <div>
                  <label className="block uppercase text-white/60 mb-1 tracking-wider">Value / Bounty (Credits)</label>
                  <input
                    type="number"
                    value={dispatchCredits}
                    onChange={(e) => setDispatchCredits(Number(e.target.value))}
                    className="w-full bg-black/60 border border-[var(--color-border)] rounded-lg p-2.5 text-amber-300 focus:outline-none focus:border-red-500"
                    placeholder="e.g. 50000"
                  />
                </div>
              </div>

              <div>
                <label className="block uppercase text-white/60 mb-1 tracking-wider">Target / Faction / Objective</label>
                <input
                  type="text"
                  value={dispatchTarget}
                  onChange={(e) => setDispatchTarget(e.target.value)}
                  className="w-full bg-black/60 border border-[var(--color-border)] rounded-lg p-2.5 text-white focus:outline-none focus:border-red-500"
                  placeholder="e.g. Eclipse Cartel Dreadnought / Imperial Security Vault"
                />
              </div>

              <div>
                <label className="block uppercase text-white/60 mb-1 tracking-wider">Event Brief & Eyewitness Details</label>
                <textarea
                  value={dispatchDetails}
                  onChange={(e) => setDispatchDetails(e.target.value)}
                  className="w-full bg-black/60 border border-[var(--color-border)] rounded-lg p-2.5 text-white focus:outline-none focus:border-red-500 h-24 resize-none"
                  placeholder="Describe the audacious operation, how defense grids were bypassed, or what stunned planetary witnesses..."
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsDispatchModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-black/40 text-white/60 hover:text-white border border-[var(--color-border)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBroadcasting || !dispatchDetails.trim()}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                >
                  {isBroadcasting ? (
                    <>
                      <Radio className="animate-spin" size={16} /> Generating AI Report...
                    </>
                  ) : (
                    <>
                      <Send size={16} /> Transmit to StarNet
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
