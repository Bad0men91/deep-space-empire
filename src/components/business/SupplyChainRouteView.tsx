import React, { useState } from 'react';
import { PlayerBusiness, SupplyRoute } from '../../types';
import { 
  Truck, 
  Plus, 
  TrendingUp, 
  ShieldCheck, 
  AlertTriangle, 
  Sparkles, 
  ArrowRight, 
  DollarSign, 
  Zap, 
  Box,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SupplyChainRouteViewProps {
  businesses: PlayerBusiness[];
  playerCredits: number;
  routes: SupplyRoute[];
  onAddRoute: (route: Omit<SupplyRoute, 'id' | 'establishedAt'>) => Promise<void>;
  onRemoveRoute: (routeId: string) => Promise<void>;
  onUpgradeFreighter: (routeId: string) => Promise<void>;
}

export default function SupplyChainRouteView({
  businesses,
  playerCredits,
  routes,
  onAddRoute,
  onRemoveRoute,
  onUpgradeFreighter
}: SupplyChainRouteViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [sourceBizId, setSourceBizId] = useState(businesses[0]?.id || '');
  const [targetBizId, setTargetBizId] = useState(businesses[1]?.id || businesses[0]?.id || '');
  const [cargoType, setCargoType] = useState<SupplyRoute['cargoType']>('Raw Ore');
  const [freighterType, setFreighterType] = useState<SupplyRoute['freighterType']>('Light Courier');
  const [escortFighters, setEscortFighters] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sourceBiz = businesses.find(b => b.id === sourceBizId);
  const targetBiz = businesses.find(b => b.id === targetBizId);

  const calculateRouteCost = () => {
    let cost = 15000;
    if (freighterType === 'Armored Bulk Hauler') cost = 35000;
    if (freighterType === 'Stealth Smuggler Runner') cost = 45000;
    cost += escortFighters * 5000;
    return cost;
  };

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceBiz || !targetBiz || sourceBiz.id === targetBiz.id) {
      alert("Please select two distinct commercial properties to connect a supply line.");
      return;
    }

    const cost = calculateRouteCost();
    if (playerCredits < cost) {
      alert(`Insufficient credits! Route establishment requires ${cost.toLocaleString()} Ᵽ.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const synergyBonus = freighterType === 'Armored Bulk Hauler' ? 1.45 : freighterType === 'Stealth Smuggler Runner' ? 1.55 : 1.25;
      const hourlyBonus = Math.round((sourceBiz.baseHourlyRate + targetBiz.baseHourlyRate) * (synergyBonus - 1));

      await onAddRoute({
        characterId: sourceBiz.characterId,
        sourceBusinessId: sourceBiz.id,
        targetBusinessId: targetBiz.id,
        sourceName: sourceBiz.name,
        targetName: targetBiz.name,
        sourcePlanet: sourceBiz.planet,
        targetPlanet: targetBiz.planet,
        cargoType,
        freighterType,
        escortFighters,
        synergyMultiplier: synergyBonus,
        hourlyBonusCredits: hourlyBonus,
        riskLevel: escortFighters >= 3 ? 'Low' : escortFighters >= 1 ? 'Moderate' : 'Dangerous',
        pirateThreatPercent: Math.max(5, 40 - (escortFighters * 10)),
        status: 'Active'
      });
      setShowModal(false);
    } catch (err: any) {
      console.error(err);
      alert("Failed to establish route: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalHourlyRouteIncome = routes.reduce((sum, r) => sum + r.hourlyBonusCredits, 0);

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-blue-950/30 to-zinc-900 border border-cyan-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs tracking-wider uppercase">
            <Truck className="w-4 h-4" /> Interplanetary Logistics & Logistics Synergy
          </div>
          <h2 className="text-2xl font-bold text-white">Commercial Cargo Routes & Freight Network</h2>
          <p className="text-sm text-zinc-400 max-w-2xl">
            Link your owned industrial factories, luxury cantinas, and shadow markets with automated freight lines.
            Supplying internal materials yields compounding profit synergies (+25% to +55% bonus revenue).
          </p>
        </div>

        <div className="flex items-center gap-4 bg-zinc-950/80 p-4 rounded-xl border border-cyan-500/20">
          <div>
            <div className="text-xs text-zinc-400">Total Route Synergy Bonus</div>
            <div className="text-2xl font-bold text-cyan-400 flex items-center gap-1">
              +{totalHourlyRouteIncome.toLocaleString()} <span className="text-xs text-zinc-500">Ᵽ / hr</span>
            </div>
          </div>
          <button
            onClick={() => setShowModal(true)}
            disabled={businesses.length < 2}
            className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-600/30 flex items-center gap-2 transition disabled:opacity-50 text-sm"
          >
            <Plus className="w-4 h-4" /> New Supply Line
          </button>
        </div>
      </div>

      {businesses.length < 2 && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-300 text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>You need at least <strong>2 owned commercial properties</strong> to establish an interplanetary supply route. Acquire deeds in the Real Estate catalog or Incorporate an Enterprise.</span>
        </div>
      )}

      {/* Active Routes Grid */}
      {routes.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-zinc-900/30 border border-zinc-800/60 text-zinc-400 space-y-3">
          <Box className="w-12 h-12 mx-auto text-zinc-600" />
          <h3 className="text-lg font-bold text-zinc-300">No Active Supply Routes</h3>
          <p className="text-sm max-w-md mx-auto">
            Establish automated hyperlane freighters between your businesses to supercharge your vaults and unlock massive hourly synergy multipliers.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {routes.map(route => (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-cyan-500/40 transition shadow-lg space-y-4 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    {route.cargoType}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {route.freighterType} ({route.escortFighters} Escorts)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    +{Math.round((route.synergyMultiplier - 1) * 100)}% Synergy
                  </span>
                  <button
                    onClick={() => onRemoveRoute(route.id)}
                    className="text-zinc-500 hover:text-rose-400 p-1 transition"
                    title="Decommission Route"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Route Connection Display */}
              <div className="grid grid-cols-5 items-center bg-zinc-950/60 p-3 rounded-xl border border-zinc-800">
                <div className="col-span-2 space-y-1">
                  <div className="text-xs text-zinc-500">Origin Supplier</div>
                  <div className="font-bold text-white text-sm truncate">{route.sourceName}</div>
                  <div className="text-xs text-cyan-400">{route.sourcePlanet}</div>
                </div>

                <div className="col-span-1 flex justify-center text-cyan-400">
                  <ArrowRight className="w-5 h-5 animate-pulse" />
                </div>

                <div className="col-span-2 space-y-1 text-right">
                  <div className="text-xs text-zinc-500">Destination Hub</div>
                  <div className="font-bold text-white text-sm truncate">{route.targetName}</div>
                  <div className="text-xs text-amber-400">{route.targetPlanet}</div>
                </div>
              </div>

              {/* Route Metrics */}
              <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-zinc-800/60">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Pirate Threat: <strong>{route.pirateThreatPercent}%</strong> ({route.riskLevel})</span>
                </div>
                <div className="font-mono text-emerald-400 font-bold flex items-center gap-1 text-sm">
                  <TrendingUp className="w-4 h-4" /> +{route.hourlyBonusCredits.toLocaleString()} Ᵽ / hr
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* New Route Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-zinc-950 border border-cyan-500/40 rounded-2xl shadow-2xl p-6 space-y-5 text-zinc-100"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-lg">
                  <Truck className="w-5 h-5" /> Establish Commercial Supply Line
                </div>
                <button onClick={() => setShowModal(false)} className="text-zinc-500 hover:text-white">✕</button>
              </div>

              <form onSubmit={handleCreateRoute} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Source Business (Supplier)</label>
                  <select
                    value={sourceBizId}
                    onChange={(e) => setSourceBizId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-white focus:border-cyan-500 outline-none"
                  >
                    {businesses.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.planet} - {b.industry})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Target Business (Consumer Hub)</label>
                  <select
                    value={targetBizId}
                    onChange={(e) => setTargetBizId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-white focus:border-cyan-500 outline-none"
                  >
                    {businesses.map(b => (
                      <option key={b.id} value={b.id} disabled={b.id === sourceBizId}>
                        {b.name} ({b.planet} - {b.industry}) {b.id === sourceBizId ? '(Source)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Cargo Commodity</label>
                    <select
                      value={cargoType}
                      onChange={(e: any) => setCargoType(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-white focus:border-cyan-500 outline-none"
                    >
                      <option value="Raw Ore">Raw Ore (+25% yield)</option>
                      <option value="Refined Helion">Refined Helion (+35% yield)</option>
                      <option value="Cybernetic Parts">Cybernetic Parts (+40% yield)</option>
                      <option value="Spice Vintages">Spice Vintages (+50% yield)</option>
                      <option value="Starship Alloys">Starship Alloys (+45% yield)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">Freighter Class</label>
                    <select
                      value={freighterType}
                      onChange={(e: any) => setFreighterType(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-white focus:border-cyan-500 outline-none"
                    >
                      <option value="Light Courier">Light Courier (15,000 Ᵽ)</option>
                      <option value="Armored Bulk Hauler">Armored Bulk Hauler (35,000 Ᵽ)</option>
                      <option value="Stealth Smuggler Runner">Stealth Smuggler Runner (45,000 Ᵽ)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Escort Starfighter Wings ({escortFighters} Squadrons - +{escortFighters * 5000} Ᵽ)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="4"
                    value={escortFighters}
                    onChange={(e) => setEscortFighters(parseInt(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                  <div className="flex justify-between text-xs text-zinc-500 mt-1">
                    <span>0 (High Pirate Risk)</span>
                    <span>2 (Defended)</span>
                    <span>4 (Imperial Escort)</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/30 flex justify-between items-center text-xs">
                  <span className="text-zinc-400">Total Setup Cost:</span>
                  <span className="font-mono text-base font-bold text-cyan-400">{calculateRouteCost().toLocaleString()} Ᵽ</span>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || playerCredits < calculateRouteCost()}
                    className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow-lg disabled:opacity-50"
                  >
                    {isSubmitting ? 'Establishing Route...' : 'Charter & Launch Route'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
