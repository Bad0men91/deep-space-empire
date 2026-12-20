import React, { useState, useEffect } from 'react';
import { PlayerBusiness, AiHolding } from '../../types';
import { getDb } from '../../lib/firebase';
import { collection, query, limit, onSnapshot, orderBy } from 'firebase/firestore';
import { 
  Building2, 
  MapPin, 
  Users, 
  Beer, 
  Coins, 
  Bot, 
  Search, 
  Sparkles, 
  Flame, 
  Radio, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  Filter
} from 'lucide-react';
import { playUiClick } from '../../lib/audio';

interface GalacticEstablishmentDirectoryViewProps {
  onEnterEstablishment: (business: PlayerBusiness) => void;
  playerBusinesses: PlayerBusiness[];
}

export default function GalacticEstablishmentDirectoryView({
  onEnterEstablishment,
  playerBusinesses
}: GalacticEstablishmentDirectoryViewProps) {
  const [allHoldings, setAllHoldings] = useState<PlayerBusiness[]>([]);
  const [aiHoldings, setAiHoldings] = useState<AiHolding[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlanet, setSelectedPlanet] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'all' | 'cantinas' | 'ai_strongholds'>('all');

  // Listen to all player businesses across the galaxy
  useEffect(() => {
    const db = getDb();
    const q = query(collection(db, 'player_businesses'), limit(60));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as PlayerBusiness));
      setAllHoldings(list);
    }, (err) => {
      console.warn("Error loading galaxy holdings:", err);
      // Fallback to current player businesses
      setAllHoldings(playerBusinesses);
    });
    return () => unsub();
  }, [playerBusinesses]);

  // Listen to AI autonomous holdings across the galaxy
  useEffect(() => {
    const db = getDb();
    const q = query(collection(db, 'ai_holdings'), limit(40));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as AiHolding));
      setAiHoldings(list);
    }, (err) => {
      console.warn("Error loading AI holdings:", err);
    });
    return () => unsub();
  }, []);

  // Filtered list
  const filteredPlayerHoldings = allHoldings.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.planet.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (b.specialization && b.specialization.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPlanet = selectedPlanet === 'all' || b.planet === selectedPlanet;
    const matchesCat = selectedCategory === 'all' || b.industry.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesPlanet && matchesCat;
  });

  const planets = Array.from(new Set([...allHoldings.map(b => b.planet), ...aiHoldings.map(a => a.planet)]));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-zinc-900 via-amber-950/20 to-zinc-900 border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30 uppercase">
              Galaxy-Wide Directory
            </span>
            <span className="text-xs text-zinc-400">Public Establishments & Autonomous AI Strongholds</span>
          </div>
          <h2 className="text-2xl font-black text-white">Galactic Public Holdings & Taverns</h2>
          <p className="text-xs text-zinc-300 max-w-2xl">
            Step inside cantinas, taverns, and corporate strongholds owned by galactic players and autonomous AI spacers. Connect via sub-space comms, meet spacers, play Starfall, and trade rumors.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-zinc-950/60 p-3 rounded-2xl border border-zinc-800/80">
          <div className="text-center px-2">
            <div className="text-[10px] text-zinc-500 uppercase font-semibold">Active Venues</div>
            <div className="text-lg font-black text-amber-400">{allHoldings.length + aiHoldings.length}</div>
          </div>
          <div className="w-px h-8 bg-zinc-800" />
          <div className="text-center px-2">
            <div className="text-[10px] text-zinc-500 uppercase font-semibold">AI Strongholds</div>
            <div className="text-lg font-black text-purple-400">{aiHoldings.length}</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cantinas, owners, planets, or industries..."
            className="w-full bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedPlanet}
            onChange={(e) => setSelectedPlanet(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 rounded-xl px-3 py-1.5 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Planets</option>
            {planets.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 rounded-xl px-3 py-1.5 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Industries</option>
            <option value="Hospitality & Nightlife">Cantinas & Hospitality</option>
            <option value="Heavy Industry">Industrial & Forges</option>
            <option value="Security & Defense">Security & Defense</option>
            <option value="Smuggling & Shadow Ops">Shadow Fronts</option>
            <option value="Research & Tech">Research & Tech</option>
          </select>
        </div>
      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlayerHoldings.map((biz) => {
          const bannerImg = biz.imageUrl || '';
          return (
            <div 
              key={biz.id}
              className="rounded-3xl bg-zinc-950 border border-zinc-800 hover:border-amber-500/40 transition-all overflow-hidden flex flex-col shadow-xl group"
            >
              {/* Card Banner */}
              <div className="relative h-40 w-full overflow-hidden">
                <img 
                  src={(bannerImg) || undefined} 
                  alt={biz.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-black/60 text-amber-400 border border-amber-500/30 backdrop-blur-md">
                    {biz.industry}
                  </span>
                  <span className="text-[10px] font-bold text-zinc-300 bg-black/60 px-2 py-0.5 rounded-full border border-zinc-700 backdrop-blur-md flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    <span>{biz.planet}</span>
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="font-black text-white text-base leading-tight group-hover:text-amber-300 transition-colors">
                    {biz.name}
                  </h3>
                  <div className="text-[11px] text-zinc-300 line-clamp-1">
                    {biz.specialization || biz.tagline || 'Public commercial holding'}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {biz.description || 'Welcoming off-world spacers, trade representatives, and underworld syndics.'}
                </p>

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
                  <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Tier {biz.level} Enterprise</span>
                  </div>

                  <button
                    onClick={() => {
                      playUiClick();
                      onEnterEstablishment(biz);
                    }}
                    className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-95 transition-all"
                  >
                    <Beer className="w-3.5 h-3.5" />
                    <span>Step Inside</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* AI Autonomous Holdings Card Section */}
        {aiHoldings.map((aiHold) => (
          <div 
            key={aiHold.id}
            className="rounded-3xl bg-zinc-950 border border-purple-500/30 hover:border-purple-500/60 transition-all overflow-hidden flex flex-col shadow-xl group"
          >
            <div className="relative h-40 w-full overflow-hidden bg-purple-950/40">
              <img 
                src={undefined} 
                alt={aiHold.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-70" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 backdrop-blur-md flex items-center gap-1">
                  <Bot className="w-3 h-3" />
                  <span>AI Autonomous Stronghold</span>
                </span>
                <span className="text-[10px] font-bold text-zinc-300 bg-black/60 px-2 py-0.5 rounded-full border border-zinc-700 backdrop-blur-md">
                  {aiHold.planet}
                </span>
              </div>

              <div className="absolute bottom-3 left-3 right-3">
                <h3 className="font-black text-white text-base leading-tight group-hover:text-purple-300 transition-colors">
                  {aiHold.name}
                </h3>
                <div className="text-[11px] text-purple-300/80">
                  Proprietor: {aiHold.ownerAgentName || (aiHold as any).ownerName || 'AI Agent'}
                </div>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <div className="text-xs text-zinc-300 font-semibold">{(aiHold.holdingType || (aiHold as any).type || 'Estate Citadel').replace('_', ' ').toUpperCase()}</div>
                <div className="text-[11px] text-zinc-400">
                  Valuation: {(aiHold.valuation || (aiHold as any).purchaseCost || 50000).toLocaleString()} ‡ • Sector Security Active
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-[10px] text-purple-400 font-semibold uppercase">Autonomous Property</span>
                
                <button
                  onClick={() => {
                    playUiClick();
                    // Synthesize player business format to step inside AI holding
                    const propOwner = aiHold.ownerAgentName || (aiHold as any).ownerName || 'AI Agent';
                    const propType = aiHold.holdingType || (aiHold as any).type || 'Estate Citadel';
                    const synthBiz: PlayerBusiness = {
                      id: aiHold.id,
                      characterId: aiHold.ownerAgentId,
                      name: aiHold.name,
                      tagline: `Holding of ${propOwner}`,
                      description: aiHold.description || `Autonomous ${propType} maintained by ${propOwner} on ${aiHold.planet}.`,
                      industry: 'Security & Mercenary Guild',
                      propertyTier: 'Standard Shopfront',
                      planet: aiHold.planet,
                      sectorName: aiHold.sector,
                      level: 2,
                      vault: 25000,
                      vaultCapacity: 50000,
                      totalLifetimeRevenue: 50000,
                      baseHourlyRate: 850,
                      lastCollected: Date.now(),
                      createdAt: aiHold.purchasedAt || Date.now(),
                      staff: [],
                      imageUrl: aiHold.imageUrl,
                      upgrades: { security: 3, efficiency: 2, luxury: 2, expansion: 1 }
                    };
                    onEnterEstablishment(synthBiz);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Beer className="w-3.5 h-3.5" />
                  <span>Visit Stronghold</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
