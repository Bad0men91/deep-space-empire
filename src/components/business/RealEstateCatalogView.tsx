import React, { useState } from 'react';
import { PropertyCatalogItem, BusinessIndustry, PlayerBusiness } from '../../types';
import { REAL_ESTATE_CATALOG } from '../../data/businessData';
import { 
  Building2, 
  Search, 
  Filter, 
  Coins, 
  Sparkles, 
  Shield, 
  TrendingUp, 
  MapPin, 
  Check, 
  ChevronRight, 
  Beer, 
  Wrench, 
  Zap, 
  Flame, 
  Cpu, 
  Terminal, 
  Target, 
  Activity, 
  Home 
} from 'lucide-react';
import { playUiClick, playUpgradeFanfare } from '../../lib/audio';

interface RealEstateCatalogViewProps {
  playerCredits: number;
  ownedBusinessNames: string[];
  onPurchaseProperty: (item: PropertyCatalogItem) => Promise<void>;
  onOpenCustomArchitect: () => void;
}

export default function RealEstateCatalogView({
  playerCredits,
  ownedBusinessNames,
  onPurchaseProperty,
  onOpenCustomArchitect
}: RealEstateCatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlanet, setSelectedPlanet] = useState<string>('all');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'yield-desc'>('price-asc');
  const [isPurchasing, setIsPurchasing] = useState<string | null>(null);

  const planets = ['all', ...Array.from(new Set(REAL_ESTATE_CATALOG.map(p => p.planet)))];
  const industries = ['all', ...Array.from(new Set(REAL_ESTATE_CATALOG.map(p => p.industry)))];

  const filteredProperties = REAL_ESTATE_CATALOG.filter(prop => {
    const matchesSearch = 
      prop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.planet.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.sector.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPlanet = selectedPlanet === 'all' || prop.planet === selectedPlanet;
    const matchesIndustry = selectedIndustry === 'all' || prop.industry === selectedIndustry;

    return matchesSearch && matchesPlanet && matchesIndustry;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'yield-desc') return b.baseHourlyRate - a.baseHourlyRate;
    return 0;
  });

  const handleBuy = async (property: PropertyCatalogItem) => {
    if (playerCredits < property.price) {
      alert("Insufficient credits to acquire this commercial deed.");
      return;
    }
    if (ownedBusinessNames.includes(property.name)) {
      alert("You already hold the operational deed to this property!");
      return;
    }

    setIsPurchasing(property.id);
    playUpgradeFanfare();

    try {
      await onPurchaseProperty(property);
    } catch (e: any) {
      console.error("Purchase failed", e);
      alert(`Property acquisition failed: ${e?.message || 'Permission denied or network issue.'}`);
    } finally {
      setIsPurchasing(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Callout: Real Estate + Custom Creator Hook */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-zinc-900 via-amber-950/20 to-zinc-900 border border-zinc-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Building2 className="w-4 h-4" />
            <span>Galactic Real Estate Registry</span>
          </div>
          <h3 className="text-xl font-extrabold text-white">Acquire Prime Commercial Real Estate</h3>
          <p className="text-xs text-zinc-400 max-w-xl">
            Purchase high-profile properties across core and rim worlds, or incorporate your very own custom enterprise from scratch.
          </p>
        </div>

        <button
          onClick={() => {
            playUiClick();
            onOpenCustomArchitect();
          }}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-sm shadow-lg shadow-amber-500/20 flex items-center gap-2 active:scale-95 transition-all shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Incorporate Custom Business</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search planet, sector, property..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Planet Filter */}
          <div>
            <select
              value={selectedPlanet}
              onChange={(e) => setSelectedPlanet(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-200 text-xs focus:outline-none focus:border-amber-500"
            >
              {planets.map(p => (
                <option key={p} value={p}>
                  {p === 'all' ? 'All Planetary Systems' : `Planet: ${p}`}
                </option>
              ))}
            </select>
          </div>

          {/* Industry Filter */}
          <div>
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-200 text-xs focus:outline-none focus:border-amber-500"
            >
              {industries.map(ind => (
                <option key={ind} value={ind}>
                  {ind === 'all' ? 'All Industries' : ind}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-200 text-xs focus:outline-none focus:border-amber-500"
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="yield-desc">Yield: Highest Output/hr</option>
            </select>
          </div>
        </div>
      </div>

      {/* Real Estate Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProperties.map((prop) => {
          const isOwned = ownedBusinessNames.includes(prop.name);
          const canAfford = playerCredits >= prop.price;
          const isCurrentLoading = isPurchasing === prop.id;

          return (
            <div
              key={prop.id}
              className="rounded-2xl bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700 transition-all overflow-hidden flex flex-col justify-between shadow-lg group"
            >
              {/* Image Banner */}
              <div className="relative h-44 overflow-hidden bg-zinc-950">
                <img
                  src={(prop.imageUrl) || undefined}
                  alt={prop.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-black/40" />
                
                {/* Planet & Tier Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white border border-white/10 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    {prop.planet}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/20 backdrop-blur-md text-amber-300 border border-amber-500/30">
                    {prop.propertyTier}
                  </span>
                </div>

                {isOwned && (
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald-500/90 text-black text-[11px] font-bold shadow-md flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    <span>Deed Owned</span>
                  </div>
                )}

                <div className="absolute bottom-3 left-3 right-3">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-wider">{prop.sector}</div>
                  <h4 className="text-base font-bold text-white leading-tight drop-shadow">{prop.name}</h4>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{prop.description}</p>

                  {/* Operational Metrics */}
                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="p-2 rounded-xl bg-zinc-950/60 border border-zinc-800">
                      <div className="text-[10px] text-zinc-500 uppercase">Est. Base Income</div>
                      <div className="text-sm font-bold text-emerald-400 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>+{prop.baseHourlyRate.toLocaleString()} Cr/hr</span>
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-zinc-950/60 border border-zinc-800">
                      <div className="text-[10px] text-zinc-500 uppercase">Vault Capacity</div>
                      <div className="text-sm font-bold text-amber-300">
                        {prop.vaultCapacity.toLocaleString()} Cr
                      </div>
                    </div>
                  </div>

                  {/* Featured Perk */}
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{prop.featuredPerk}</span>
                  </div>
                </div>

                {/* Footer Price & Acquire Action */}
                <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-2 mt-2">
                  <div>
                    <div className="text-[10px] text-zinc-500 uppercase">Deed Purchase Price</div>
                    <div className="text-base font-extrabold text-white">
                      {prop.price.toLocaleString()} <span className="text-xs text-amber-400 font-semibold">Credits</span>
                    </div>
                  </div>

                  <button
                    disabled={isOwned || !canAfford || isCurrentLoading}
                    onClick={() => handleBuy(prop)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isOwned
                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        : canAfford && !isCurrentLoading
                        ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/20 active:scale-95'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    {isOwned ? (
                      'Owned'
                    ) : isCurrentLoading ? (
                      <span>Processing...</span>
                    ) : (
                      <>
                        <span>Acquire Property</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
