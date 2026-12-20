import React, { useState } from 'react';
import { PlayerBusiness, FranchiseContract, ShadowFrontOp } from '../../types';
import { GALAXY_PLANETS } from '../../data/galaxyData';
import { 
  Building2, 
  Skull, 
  ShieldAlert, 
  TrendingUp, 
  Coins, 
  Sparkles, 
  Flame, 
  Plus, 
  CheckCircle,
  AlertOctagon
} from 'lucide-react';
import { motion } from 'motion/react';

interface SyndicateFranchiseViewProps {
  businesses: PlayerBusiness[];
  playerCredits: number;
  franchises: FranchiseContract[];
  shadowFronts: ShadowFrontOp[];
  onLicenseFranchise: (contract: Omit<FranchiseContract, 'id' | 'establishedAt'>) => Promise<void>;
  onEstablishShadowFront: (front: Omit<ShadowFrontOp, 'id' | 'lastCollected'>) => Promise<void>;
  onCollectShadowLoot: (frontId: string) => Promise<void>;
  onBribeImperialAuthorities: (frontId: string) => Promise<void>;
}

export default function SyndicateFranchiseView({
  businesses,
  playerCredits,
  franchises,
  shadowFronts,
  onLicenseFranchise,
  onEstablishShadowFront,
  onCollectShadowLoot,
  onBribeImperialAuthorities
}: SyndicateFranchiseViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'franchising' | 'shadow_fronts'>('franchising');
  
  // Franchise form state
  const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id || '');
  const [targetPlanet, setTargetPlanet] = useState('Aethelgard Prime');
  const [franchiseTier, setFranchiseTier] = useState<FranchiseContract['contractTier']>('Sector Hub');
  
  // Shadow Front form state
  const [shadowBizId, setShadowBizId] = useState(businesses[0]?.id || '');
  const [frontType, setFrontType] = useState<ShadowFrontOp['frontType']>('Spice Smuggling Backroom');

  const selectedBiz = businesses.find(b => b.id === selectedBizId);
  const selectedShadowBiz = businesses.find(b => b.id === shadowBizId);

  const handleLicenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBiz) return;

    const tierRoyalty = franchiseTier === 'Planetary Franchise' ? 12000 : franchiseTier === 'Sector Hub' ? 6500 : 2500;
    const licenseCost = franchiseTier === 'Planetary Franchise' ? 50000 : franchiseTier === 'Sector Hub' ? 25000 : 10000;

    if (playerCredits < licenseCost) {
      alert(`Insufficient credits to franchise! Need ${licenseCost.toLocaleString()} Ᵽ.`);
      return;
    }

    try {
      await onLicenseFranchise({
        businessId: selectedBiz.id,
        businessName: selectedBiz.name,
        targetPlanet,
        partnerFaction: 'Merchant Guild Syndicate',
        franchiseeName: `${targetPlanet} Commerce Cartel`,
        weeklyRoyaltyRate: tierRoyalty,
        contractTier: franchiseTier,
        riskOfSabotage: 12
      });
      alert("Franchise contract signed and active! You will receive passive royalties.");
    } catch (err: any) {
      alert("Failed to license franchise: " + err.message);
    }
  };

  const handleShadowSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShadowBiz) return;

    const setupCost = 30000;
    if (playerCredits < setupCost) {
      alert(`Setting up a black-market shadow front costs ${setupCost.toLocaleString()} Ᵽ.`);
      return;
    }

    const yields: Record<ShadowFrontOp['frontType'], number> = {
      'Spice Smuggling Backroom': 4500,
      'Counterfeit Cyberware Lab': 3800,
      'Eclipse Cartel Slicing Den': 4200,
      'Arms Caching Depot': 5000
    };

    try {
      await onEstablishShadowFront({
        businessId: selectedShadowBiz.id,
        businessName: selectedShadowBiz.name,
        frontType,
        illicitHourlyYield: yields[frontType] || 4000,
        imperialHeat: 35,
        defenseRating: 60,
        isRaided: false,
        bribeStatus: false
      });
      alert("Covert Black-Market Shadow Front established behind your legitimate enterprise!");
    } catch (err: any) {
      alert("Failed to create shadow front: " + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Subtab toggle */}
      <div className="flex gap-2 border-b border-zinc-800 pb-3">
        <button
          onClick={() => setActiveSubTab('franchising')}
          className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition ${
            activeSubTab === 'franchising'
              ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20'
              : 'bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" /> Syndicate Franchising & Royalties
        </button>
        <button
          onClick={() => setActiveSubTab('shadow_fronts')}
          className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition ${
            activeSubTab === 'shadow_fronts'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          <Skull className="w-4 h-4" /> Covert Shadow Fronts & Illicit Hubs
        </button>
      </div>

      {activeSubTab === 'franchising' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Franchises */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-400" /> Active Licensed Galactic Franchises
            </h3>

            {franchises.length === 0 ? (
              <div className="p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800 text-center text-zinc-400 space-y-2">
                <Building2 className="w-10 h-10 mx-auto text-zinc-600" />
                <div className="font-semibold text-zinc-300">No Active Franchises</div>
                <p className="text-xs max-w-sm mx-auto">
                  License out your proven brand names to regional planetary franchisees to collect steady passive royalties across the galaxy.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {franchises.map(f => (
                  <div key={f.id} className="p-4 rounded-2xl bg-zinc-900/90 border border-amber-500/30 shadow-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase">
                          {f.contractTier}
                        </span>
                        <h4 className="font-bold text-white text-base mt-1">{f.businessName}</h4>
                        <div className="text-xs text-zinc-400">Operating on {f.targetPlanet}</div>
                      </div>
                      <div className="text-right font-mono text-emerald-400 font-bold text-sm">
                        +{f.weeklyRoyaltyRate.toLocaleString()} Ᵽ / week
                      </div>
                    </div>

                    <div className="text-xs text-zinc-500 flex justify-between border-t border-zinc-800/80 pt-2">
                      <span>Franchisee: {f.franchiseeName}</span>
                      <span className="text-amber-400">Sabotage Risk: {f.riskOfSabotage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* New Franchise Form */}
          <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" /> License Brand Out
            </h3>
            <form onSubmit={handleLicenseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Select Parent Brand</label>
                <select
                  value={selectedBizId}
                  onChange={(e) => setSelectedBizId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-white"
                >
                  {businesses.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Target Planetary Market ({GALAXY_PLANETS.length} Worlds)</label>
                <select
                  value={targetPlanet}
                  onChange={(e) => setTargetPlanet(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-white"
                >
                  {GALAXY_PLANETS.map(p => (
                    <option key={p.id} value={p.name}>
                      {p.name} — {p.sector} ({p.securityRating})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Franchise Scale</label>
                <select
                  value={franchiseTier}
                  onChange={(e: any) => setFranchiseTier(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-white"
                >
                  <option value="Outpost Kiosk">Outpost Kiosk (10k Ᵽ fee, 2,500 Ᵽ/wk royalty)</option>
                  <option value="Sector Hub">Sector Hub (25k Ᵽ fee, 6,500 Ᵽ/wk royalty)</option>
                  <option value="Planetary Franchise">Planetary Franchise (50k Ᵽ fee, 12,000 Ᵽ/wk royalty)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={businesses.length === 0}
                className="w-full mt-2 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl shadow-lg transition"
              >
                Sign Franchise Accord
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Shadow Fronts Tab */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Skull className="w-5 h-5 text-purple-400" /> Active Black-Market Operations & Covert Dens
            </h3>

            {shadowFronts.length === 0 ? (
              <div className="p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800 text-center text-zinc-400 space-y-2">
                <Skull className="w-10 h-10 mx-auto text-purple-400/50" />
                <div className="font-semibold text-zinc-300">No Shadow Fronts Operating</div>
                <p className="text-xs max-w-sm mx-auto">
                  Set up covert backrooms (spice trafficking, slicing labs, counterfeit gear) behind legitimate businesses for extreme hourly yields at the risk of Imperial heat.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {shadowFronts.map(sf => (
                  <div key={sf.id} className="p-4 rounded-2xl bg-zinc-900/90 border border-purple-500/40 shadow-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase">
                          {sf.frontType}
                        </span>
                        <h4 className="font-bold text-white text-base mt-1">{sf.businessName} (Front)</h4>
                      </div>
                      <div className="text-right font-mono text-purple-400 font-bold text-sm">
                        +{sf.illicitHourlyYield.toLocaleString()} Ᵽ / hr
                      </div>
                    </div>

                    {/* Imperial Heat Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span className="flex items-center gap-1 text-rose-400 font-semibold">
                          <Flame className="w-3.5 h-3.5" /> Imperial Heat
                        </span>
                        <span className="font-mono font-bold text-white">{sf.imperialHeat}%</span>
                      </div>
                      <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            sf.imperialHeat > 75 ? 'bg-rose-500 animate-pulse' : sf.imperialHeat > 40 ? 'bg-amber-500' : 'bg-purple-500'
                          }`}
                          style={{ width: `${sf.imperialHeat}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
                      <button
                        onClick={() => onCollectShadowLoot(sf.id)}
                        className="flex-1 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition"
                      >
                        Loot Illicit Cache
                      </button>
                      <button
                        onClick={() => onBribeImperialAuthorities(sf.id)}
                        className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-semibold transition"
                        title="Lower Heat by 25% (Cost: 5,000 Ᵽ)"
                      >
                        Bribe Officials
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form */}
          <div className="p-5 rounded-2xl bg-zinc-900 border border-purple-500/30 space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Skull className="w-4 h-4 text-purple-400" /> Establish Shadow Front
            </h3>
            <form onSubmit={handleShadowSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Select Host Property</label>
                <select
                  value={shadowBizId}
                  onChange={(e) => setShadowBizId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-white"
                >
                  {businesses.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.industry})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Underworld Covert Activity</label>
                <select
                  value={frontType}
                  onChange={(e: any) => setFrontType(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-white"
                >
                  <option value="Spice Smuggling Backroom">Spice Smuggling Backroom (+4,500 Ᵽ/hr)</option>
                  <option value="Counterfeit Cyberware Lab">Counterfeit Cyberware Lab (+3,800 Ᵽ/hr)</option>
                  <option value="Eclipse Cartel Slicing Den">Eclipse Cartel Slicing Den (+4,200 Ᵽ/hr)</option>
                  <option value="Arms Caching Depot">Arms Caching Depot (+5,000 Ᵽ/hr)</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/20 text-purple-300">
                Setup Fee: <strong>30,000 Ᵽ</strong> (Underworld bribes and covert structural retrofits).
              </div>

              <button
                type="submit"
                disabled={businesses.length === 0}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-lg transition"
              >
                Incorporate Shadow Operation
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
