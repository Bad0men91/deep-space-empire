import React, { useState, useEffect } from 'react';
import { PlayerBusiness } from '../../types';
import { 
  calculateBusinessHourlyRate, 
  calculateAccruedVaultRevenue, 
  calculateBusinessPropertyValue 
} from '../../data/businessData';
import { 
  Building2, 
  Coins, 
  TrendingUp, 
  Sparkles, 
  ShieldAlert, 
  ArrowUpRight, 
  Users, 
  Radio, 
  Search, 
  MapPin, 
  PlusCircle, 
  SlidersHorizontal,
  Beer,
  Wrench,
  Shield,
  Flame,
  Zap,
  Activity,
  Cpu,
  Terminal,
  Target
} from 'lucide-react';
import { playUiClick, playCreditChime } from '../../lib/audio';

interface BusinessPortfolioViewProps {
  businesses: PlayerBusiness[];
  playerCredits: number;
  onSelectBusiness: (business: PlayerBusiness) => void;
  onEnterEstablishment?: (business: PlayerBusiness) => void;
  onCollectBusiness: (businessId: string, amount: number) => Promise<void>;
  onCollectAll: () => Promise<void>;
  onOpenCustomArchitect: () => void;
  onBrowseRealEstate: () => void;
  onOpenIncident: (business: PlayerBusiness) => void;
}

export default function BusinessPortfolioView({
  businesses,
  playerCredits,
  onSelectBusiness,
  onEnterEstablishment,
  onCollectBusiness,
  onCollectAll,
  onOpenCustomArchitect,
  onBrowseRealEstate,
  onOpenIncident
}: BusinessPortfolioViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlanet, setSelectedPlanet] = useState('all');
  const [ticker, setTicker] = useState(0);

  // Re-render every 5 seconds to smoothly tick accrued vault credits
  useEffect(() => {
    const timer = setInterval(() => setTicker(t => t + 1), 5000);
    return () => clearInterval(timer);
  }, []);

  // Aggregated Empire Stats
  const totalHourlyIncome = businesses.reduce((acc, b) => acc + calculateBusinessHourlyRate(b), 0);
  const totalUnclaimedVault = businesses.reduce((acc, b) => acc + calculateAccruedVaultRevenue(b), 0);
  const totalLifetimeProfits = businesses.reduce((acc, b) => acc + (b.totalLifetimeRevenue || 0), 0);
  const totalEmpireValuation = businesses.reduce((acc, b) => acc + calculateBusinessPropertyValue(b), 0);

  const planets = ['all', ...Array.from(new Set(businesses.map(b => b.planet)))];

  const filteredBusinesses = businesses.filter(b => {
    const matchesSearch = 
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.planet.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.industry.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlanet = selectedPlanet === 'all' || b.planet === selectedPlanet;
    return matchesSearch && matchesPlanet;
  });

  return (
    <div className="space-y-6">
      {/* Empire KPI Overview Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Hourly Yield */}
        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-1 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-zinc-400 text-xs uppercase font-semibold">
            <span>Total Passive Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 tracking-tight">
            +{totalHourlyIncome.toLocaleString()} <span className="text-xs text-zinc-400 font-normal">Cr / hr</span>
          </div>
          <div className="text-[11px] text-zinc-500">Across {businesses.length} active holdings</div>
        </div>

        {/* Unclaimed Profit Vault */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 to-zinc-900 border border-amber-500/30 space-y-1 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-amber-400 text-xs uppercase font-semibold">
            <span>Empire Vault Balance</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {totalUnclaimedVault.toLocaleString()} <span className="text-xs text-amber-400 font-semibold">Credits</span>
          </div>
          <div className="pt-2 flex items-center justify-between">
            <span className="text-[11px] text-zinc-400">Ready for collection</span>
            <button
              disabled={totalUnclaimedVault <= 0}
              onClick={() => {
                playCreditChime();
                onCollectAll();
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                totalUnclaimedVault > 0
                  ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-md shadow-amber-500/20 active:scale-95'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              Collect All Profits
            </button>
          </div>
        </div>

        {/* Portfolio Valuation */}
        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-1 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-zinc-400 text-xs uppercase font-semibold">
            <span>Portfolio Valuation</span>
            <Building2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {totalEmpireValuation.toLocaleString()} <span className="text-xs text-zinc-400 font-normal">Cr</span>
          </div>
          <div className="text-[11px] text-zinc-500">Total commercial real estate equity</div>
        </div>

        {/* Lifetime Earnings */}
        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-1 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-zinc-400 text-xs uppercase font-semibold">
            <span>Lifetime Generated</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-300 tracking-tight">
            {totalLifetimeProfits.toLocaleString()} <span className="text-xs text-zinc-400 font-normal">Cr</span>
          </div>
          <div className="text-[11px] text-zinc-500">Commercial enterprise dividends</div>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your holdings..."
              className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-500 text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          {planets.length > 2 && (
            <select
              value={selectedPlanet}
              onChange={(e) => setSelectedPlanet(e.target.value)}
              className="px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 text-xs focus:outline-none focus:border-amber-500"
            >
              {planets.map(p => (
                <option key={p} value={p}>
                  {p === 'all' ? 'All Planets' : p}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              playUiClick();
              onBrowseRealEstate();
            }}
            className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Browse Real Estate</span>
          </button>

          <button
            onClick={() => {
              playUiClick();
              onOpenCustomArchitect();
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Incorporate Business</span>
          </button>
        </div>
      </div>

      {/* Holdings Card Grid */}
      {businesses.length === 0 ? (
        <div className="p-12 rounded-3xl bg-zinc-900/40 border border-dashed border-zinc-800 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
            <Building2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">No Commercial Holdings Registered</h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Your character has not yet acquired commercial real estate or incorporated an enterprise. Acquire your first property or create a custom business to begin generating passive galactic dividends.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                playUiClick();
                onBrowseRealEstate();
              }}
              className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs transition-colors"
            >
              Explore Property Market
            </button>
            <button
              onClick={() => {
                playUiClick();
                onOpenCustomArchitect();
              }}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
            >
              Design Custom Enterprise
            </button>
          </div>
        </div>
      ) : filteredBusinesses.length === 0 ? (
        <div className="p-8 text-center text-zinc-500 text-sm">
          No holdings match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBusinesses.map((biz) => {
            const hourlyRate = calculateBusinessHourlyRate(biz);
            const accrued = calculateAccruedVaultRevenue(biz);
            const isCampaignActive = biz.activeCampaign && biz.activeCampaign.endsAt > Date.now();
            const staffCount = biz.hiredSpecialists?.length || 0;

            return (
              <div
                key={biz.id}
                className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700 transition-all flex flex-col justify-between space-y-4 shadow-lg group relative overflow-hidden"
              >
                {/* Top Header Card */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-12 h-12 rounded-xl flex items-center justify-center border shadow shrink-0"
                        style={{
                          backgroundColor: `${biz.bannerColor || '#f59e0b'}20`,
                          borderColor: biz.bannerColor || '#f59e0b',
                          color: biz.bannerColor || '#f59e0b'
                        }}
                      >
                        {biz.iconName === 'Beer' && <Beer className="w-6 h-6" />}
                        {biz.iconName === 'Wrench' && <Wrench className="w-6 h-6" />}
                        {biz.iconName === 'Shield' && <Shield className="w-6 h-6" />}
                        {biz.iconName === 'Coins' && <Coins className="w-6 h-6" />}
                        {biz.iconName === 'Flame' && <Flame className="w-6 h-6" />}
                        {biz.iconName === 'Zap' && <Zap className="w-6 h-6" />}
                        {biz.iconName === 'Activity' && <Activity className="w-6 h-6" />}
                        {biz.iconName === 'Cpu' && <Cpu className="w-6 h-6" />}
                        {biz.iconName === 'Terminal' && <Terminal className="w-6 h-6" />}
                        {biz.iconName === 'Target' && <Target className="w-6 h-6" />}
                        {(!biz.iconName || biz.iconName === 'Building2') && <Building2 className="w-6 h-6" />}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Level {biz.level}
                          </span>
                          <span className="text-[10px] text-zinc-400 truncate max-w-[120px]">{biz.planet}</span>
                        </div>
                        <h4 className="font-bold text-base text-white group-hover:text-amber-300 transition-colors leading-tight line-clamp-1">
                          {biz.name}
                        </h4>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        playUiClick();
                        onSelectBusiness(biz);
                      }}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                      title="Manage Enterprise"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Incident Alert Pill if any */}
                  {biz.activeIncident && (
                    <div 
                      onClick={() => onOpenIncident(biz)}
                      className="p-2 rounded-xl bg-amber-950/60 border border-amber-500/50 flex items-center justify-between cursor-pointer hover:bg-amber-950/80 transition-colors animate-pulse"
                    >
                      <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                        <ShieldAlert className="w-4 h-4" />
                        <span className="truncate">{biz.activeIncident.title}</span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-400 underline">Respond</span>
                    </div>
                  )}

                  {/* Live Vault Storage Box */}
                  <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-400">Vault Profits:</span>
                      <span className="font-extrabold text-amber-300 text-sm">
                        {accrued.toLocaleString()} <span className="text-[10px] text-zinc-500 font-normal">/ {biz.vaultCapacity.toLocaleString()} Cr</span>
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div 
                        className="h-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${Math.min(100, (accrued / biz.vaultCapacity) * 100)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <div className="text-emerald-400 font-semibold flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>+{hourlyRate.toLocaleString()} Cr/hr</span>
                      </div>
                      
                      <button
                        disabled={accrued <= 0}
                        onClick={() => {
                          playCreditChime();
                          onCollectBusiness(biz.id, accrued);
                        }}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition-all ${
                          accrued > 0
                            ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-sm active:scale-95'
                            : 'text-zinc-600 cursor-not-allowed'
                        }`}
                      >
                        Collect
                      </button>
                    </div>
                  </div>

                  {/* Badges / Staff / Marketing */}
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                    <div className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{staffCount} / 4 Specialists</span>
                    </div>

                    {isCampaignActive ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <Radio className="w-3 h-3 animate-pulse" />
                        <span>{biz.activeCampaign!.multiplier}x Blitz Active</span>
                      </span>
                    ) : (
                      <span className="text-zinc-500">{biz.specialization || 'Standard'}</span>
                    )}
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                  {onEnterEstablishment && (
                    <button
                      onClick={() => {
                        playUiClick();
                        onEnterEstablishment(biz);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                      title="Step inside venue and open roleplay comms"
                    >
                      <Beer className="w-3.5 h-3.5" />
                      <span>Step Inside</span>
                    </button>
                  )}
                  
                  <button
                    onClick={() => {
                      playUiClick();
                      onSelectBusiness(biz);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1 transition-colors ml-auto"
                  >
                    <span>Manage</span>
                    <ArrowUpRight className="w-3 h-3 text-amber-400" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
