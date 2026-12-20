import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { SenateDecree, GalacticEconomicShock } from '../types';
import { INITIAL_SENATE_DECREES, INITIAL_MARKET_SHOCKS } from '../data/senateBills';
import { 
  Building2, 
  Vote, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  Globe, 
  ShieldAlert, 
  Sparkles, 
  Coins, 
  Clock, 
  CheckCircle2, 
  XCircle,
  FileText,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playUiClick, playCreditChime, playUpgradeFanfare } from '../lib/audio';

export default function GalacticSenate() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [decrees, setDecrees] = useState<SenateDecree[]>(() => {
    const saved = localStorage.getItem('galactic_senate_decrees');
    return saved ? JSON.parse(saved) : INITIAL_SENATE_DECREES;
  });
  const [marketShocks, setMarketShocks] = useState<GalacticEconomicShock[]>(() => {
    const saved = localStorage.getItem('galactic_market_shocks');
    return saved ? JSON.parse(saved) : INITIAL_MARKET_SHOCKS;
  });
  const [activeTab, setActiveTab] = useState<'bills' | 'indices' | 'shocks'>('bills');
  const [selectedDecree, setSelectedDecree] = useState<SenateDecree | null>(null);

  useEffect(() => {
    localStorage.setItem('galactic_senate_decrees', JSON.stringify(decrees));
  }, [decrees]);

  useEffect(() => {
    localStorage.setItem('galactic_market_shocks', JSON.stringify(marketShocks));
  }, [marketShocks]);

  const handleVote = async (decreeId: string, choice: 'FOR' | 'AGAINST') => {
    playUiClick();
    if (!activeCharacter) return;

    const voteWeight = Math.max(1, Math.round((activeCharacter.level || 1) * 5));

    setDecrees(prev => prev.map(d => {
      if (d.id === decreeId) {
        const nextFor = choice === 'FOR' ? d.votesFor + voteWeight : d.votesFor;
        const nextAgainst = choice === 'AGAINST' ? d.votesAgainst + voteWeight : d.votesAgainst;
        return {
          ...d,
          votesFor: nextFor,
          votesAgainst: nextAgainst,
          playerVote: choice,
          status: (nextFor > nextAgainst + 300) ? 'Enacted' : d.status
        };
      }
      return d;
    }));

    playUpgradeFanfare();
    alert(`Cast ${voteWeight} political votes ${choice} the bill using your ${activeCharacter.faction} standing!`);
  };

  const commodities = [
    { name: 'Helion Gas', basePrice: 450, currentDelta: -15, trend: 'down', category: 'Fuel' },
    { name: 'Valdrium Ore', basePrice: 2800, currentDelta: 45, trend: 'up', category: 'Metals' },
    { name: 'Nebula Dust Spice', basePrice: 1200, currentDelta: 65, trend: 'up', category: 'Contraband' },
    { name: 'Medical Bio-Gel', basePrice: 320, currentDelta: -28, trend: 'down', category: 'Medical' },
    { name: 'Corusca Gems', basePrice: 4200, currentDelta: 35, trend: 'up', category: 'Luxury' },
    { name: 'Hyperdrive Cores', basePrice: 18500, currentDelta: 42, trend: 'up', category: 'Technology' },
    { name: 'Titansteel Plating', basePrice: 650, currentDelta: 15, trend: 'up', category: 'Industrial' }
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-100 pb-24">
      {/* Background Ambience */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/15 via-black to-black pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs uppercase font-bold tracking-wider">
              <Building2 className="w-4 h-4" /> Living Galactic Economy & Political Governance
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3 mt-1">
              <span>Galactic Senate & High Council Chambers</span>
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl mt-1">
              Participate in high-stakes galactic legislation. Passed decrees directly adjust planetary commodity exchange rates, commercial tax policies, and sector security ratings in real-time.
            </p>
          </div>

          {/* Sub-tabs */}
          <div className="flex gap-2 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800 self-start md:self-auto">
            <button
              onClick={() => { playUiClick(); setActiveTab('bills'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'bills' ? 'bg-amber-500 text-zinc-950 shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Vote className="w-4 h-4" /> Legislative Decrees
            </button>
            <button
              onClick={() => { playUiClick(); setActiveTab('indices'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'indices' ? 'bg-cyan-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" /> Living Price Index
            </button>
            <button
              onClick={() => { playUiClick(); setActiveTab('shocks'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'shocks' ? 'bg-rose-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <AlertCircle className="w-4 h-4" /> Market Shocks & Shocks Ticker
            </button>
          </div>
        </div>

        {/* Live News Ticker */}
        <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-3 overflow-hidden text-xs">
          <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold uppercase tracking-wider flex-shrink-0 animate-pulse">
            StarNet Economy Live
          </span>
          <div className="truncate text-zinc-300">
            {marketShocks[0]?.headline}: {marketShocks[0]?.impactDescription}
          </div>
        </div>

        {/* Tab 1: Legislative Decrees */}
        {activeTab === 'bills' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {decrees.map(decree => {
              const totalVotes = decree.votesFor + decree.votesAgainst;
              const forPercent = Math.round((decree.votesFor / Math.max(1, totalVotes)) * 100);

              return (
                <motion.div
                  key={decree.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 hover:border-amber-500/40 transition shadow-xl space-y-4 relative overflow-hidden"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        decree.status === 'Enacted'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}>
                        {decree.status} • {decree.category}
                      </span>
                      <h3 className="font-bold text-white text-lg mt-1">{decree.title}</h3>
                      <div className="text-xs text-zinc-400">
                        Sponsor: <span className="text-amber-400">{decree.sponsorFaction}</span> • Target: <span className="text-cyan-400">{decree.targetPlanet}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed">{decree.description}</p>

                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-emerald-400 font-semibold">
                    📈 {decree.economicImpactText}
                  </div>

                  {/* Voting Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span className="text-emerald-400 font-bold">FOR ({decree.votesFor.toLocaleString()})</span>
                      <span className="font-mono text-white">{forPercent}% Approval</span>
                      <span className="text-rose-400 font-bold">AGAINST ({decree.votesAgainst.toLocaleString()})</span>
                    </div>
                    <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden flex">
                      <div className="h-full bg-emerald-500" style={{ width: `${forPercent}%` }} />
                      <div className="h-full bg-rose-500" style={{ width: `${100 - forPercent}%` }} />
                    </div>
                  </div>

                  {/* Voting Actions */}
                  {decree.playerVote ? (
                    <div className="p-2.5 rounded-xl bg-zinc-950 text-center text-xs text-zinc-400 border border-zinc-800">
                      You voted <strong className={decree.playerVote === 'FOR' ? 'text-emerald-400' : 'text-rose-400'}>{decree.playerVote}</strong> on this resolution.
                    </div>
                  ) : (
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => handleVote(decree.id, 'FOR')}
                        className="flex-1 py-2 bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Vote Aye (Support)
                      </button>
                      <button
                        onClick={() => handleVote(decree.id, 'AGAINST')}
                        className="flex-1 py-2 bg-rose-600/90 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" /> Vote Nay (Oppose)
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Living Price Index */}
        {activeTab === 'indices' && (
          <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-4">
            <h3 className="font-bold text-white text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" /> Real-Time Galactic Commodity Indices
            </h3>
            <p className="text-xs text-zinc-400">
              Live market indices calculated from passed Senate Decrees, planetary blockades, and hyperlane supply bottlenecks.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500 uppercase tracking-wider">
                    <th className="p-3">Commodity</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Base Value</th>
                    <th className="p-3">Live Market Price</th>
                    <th className="p-3">24h Shift</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {commodities.map(c => {
                    const livePrice = Math.round(c.basePrice * (1 + c.currentDelta / 100));
                    return (
                      <tr key={c.name} className="hover:bg-zinc-800/40 transition">
                        <td className="p-3 font-bold text-white">{c.name}</td>
                        <td className="p-3 text-zinc-400">{c.category}</td>
                        <td className="p-3 font-mono text-zinc-400">{c.basePrice.toLocaleString()} Ᵽ</td>
                        <td className="p-3 font-mono font-bold text-amber-400">{livePrice.toLocaleString()} Ᵽ</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded font-bold ${
                            c.trend === 'up' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {c.currentDelta > 0 ? `+${c.currentDelta}%` : `${c.currentDelta}%`}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Market Shocks */}
        {activeTab === 'shocks' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {marketShocks.map(shock => (
              <div key={shock.id} className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-3">
                <div className="flex justify-between items-start">
                  <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30">
                    {shock.planet} Event
                  </span>
                  <span className="text-[10px] text-zinc-500">Live</span>
                </div>
                <h4 className="font-bold text-white text-base">{shock.headline}</h4>
                <p className="text-xs text-zinc-400">{shock.impactDescription}</p>
                <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs flex justify-between items-center font-mono">
                  <span className="text-zinc-400">{shock.commodityChange}</span>
                  <span className={shock.priceDeltaPercent > 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {shock.priceDeltaPercent > 0 ? `+${shock.priceDeltaPercent}%` : `${shock.priceDeltaPercent}%`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
