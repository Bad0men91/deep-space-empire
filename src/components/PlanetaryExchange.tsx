import React, { useState } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { COMMODITIES_LIST, GALAXY_PLANETS } from '../data/galaxyData';
import { Commodity, PlanetaryCoordinate } from '../types';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, increment, addDoc, collection } from 'firebase/firestore';
import { TrendingUp, Ship, Shield, AlertTriangle, Coins, Lock, CheckCircle, Search, RefreshCw, Box, ArrowDown, ArrowUp } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';

export default function PlanetaryExchange() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [currentPlanetName, setCurrentPlanetName] = useState<string>(activeCharacter?.currentPlanet || 'Aethelgard Prime');
  const [cargoHold, setCargoHold] = useState<Record<string, number>>(activeCharacter?.cargoHold || {
    tibanna_gas: 4,
    bacta_tank: 2,
    ryll_spice: 3
  });
  const [maxCargoCapacity, setMaxCargoCapacity] = useState<number>(30);
  const [customsActive, setCustomsActive] = useState<boolean>(false);
  const [customsOutcome, setCustomsOutcome] = useState<string | null>(null);

  const currentPlanet = GALAXY_PLANETS.find(p => p.name.toLowerCase() === currentPlanetName.toLowerCase()) || GALAXY_PLANETS[0];

  // Dynamic Planetary Price Multipliers
  const getPlanetPrice = (commodity: Commodity, type: 'buy' | 'sell'): number => {
    let multiplier = 1.0;
    const p = currentPlanet.name.toLowerCase();

    if (commodity.id === 'tibanna_gas') {
      if (p === 'aeros cloud') multiplier = 0.55; // Producer: Cheap
      if (p === 'Aethelgard Prime' || p === 'Valdris') multiplier = 1.6; // High demand
    } else if (commodity.id === 'ryll_spice') {
      if (p === 'nar_shaddaa' || p === 'Solara Dune') multiplier = 0.65; // Black market cheap
      if (p === 'Aethelgard Prime' || p === 'Valkor') multiplier = 2.1; // Core worlds high demand
    } else if (commodity.id === 'hyperflux') {
      if (p === 'Valkor') multiplier = 0.7;
      if (p === 'Veyron Abyss' || p === 'Pyroclast') multiplier = 1.8;
    } else if (commodity.id === 'beskar_ore') {
      if (p === 'Valdris') multiplier = 0.75;
      if (p === 'Aethelgard Prime' || p === 'Veyron Abyss') multiplier = 2.0;
    } else if (commodity.id === 'bacta_tank') {
      if (p === 'Solara Dune' || p === 'Cryos IV') multiplier = 1.7; // Harsh environments
    }

    const base = commodity.basePrice * multiplier;
    return type === 'buy' ? Math.round(base * 1.1) : Math.round(base * 0.95);
  };

  const totalCargoUnits = Object.values(cargoHold).reduce((acc: number, qty: unknown) => acc + (Number(qty) || 0), 0);

  const handleBuy = async (commodity: Commodity) => {
    if (!activeCharacter) return;
    const price = getPlanetPrice(commodity, 'buy');
    
    if ((activeCharacter.credits || 0) < price) {
      alert(`Not enough credits to purchase 1 unit of ${commodity.name} (${price} cr).`);
      return;
    }

    if (totalCargoUnits >= maxCargoCapacity) {
      alert(`Ship cargo hold is at maximum capacity (${maxCargoCapacity} units)!`);
      return;
    }

    playTerminalSfx('click');
    const updatedCargo = { ...cargoHold, [commodity.id]: (cargoHold[commodity.id] || 0) + 1 };
    setCargoHold(updatedCargo);

    const db = getDb();
    try {
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(-price),
        cargoHold: updatedCargo
      });
      playTerminalSfx('confirm');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSell = async (commodity: Commodity) => {
    if (!activeCharacter) return;
    const currentQty = cargoHold[commodity.id] || 0;
    if (currentQty <= 0) return;

    const price = getPlanetPrice(commodity, 'sell');
    playTerminalSfx('confirm');

    const updatedCargo = { ...cargoHold, [commodity.id]: currentQty - 1 };
    setCargoHold(updatedCargo);

    const db = getDb();
    try {
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(price),
        cargoHold: updatedCargo,
        'stats.illicitTrades': increment(commodity.isContraband ? 1 : 0)
      });
      playTerminalSfx('reward');
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger Customs Inspection
  const triggerCustomsInspection = () => {
    playTerminalSfx('error');
    setCustomsActive(true);
    setCustomsOutcome(null);
  };

  const resolveCustoms = async (action: 'smuggler_hatch' | 'bribe' | 'bluff') => {
    if (!activeCharacter) return;
    const db = getDb();

    if (action === 'smuggler_hatch') {
      playTerminalSfx('reward');
      setCustomsOutcome('Smuggler Compartments Sealed! Planetary sensors read clean cargo containers. Cleared for entry.');
      setCustomsActive(false);
    } else if (action === 'bribe') {
      const bribeCost = 350;
      if ((activeCharacter.credits || 0) < bribeCost) {
        alert('Not enough credits for the bribe!');
        return;
      }
      playTerminalSfx('click');
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(-bribeCost)
      });
      setCustomsOutcome(`Customs Officer quietly accepts ${bribeCost} credits and signs the cargo manifest.`);
      setCustomsActive(false);
    } else if (action === 'bluff') {
      const success = Math.random() > 0.35;
      if (success) {
        playTerminalSfx('reward');
        setCustomsOutcome('Smooth talk successful! The dock master waived the secondary volumetric scan.');
      } else {
        playTerminalSfx('error');
        setCustomsOutcome('Bluff failed! Customs impounded 1 unit of contraband and fined you 200 credits.');
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(-200)
        });
      }
      setCustomsActive(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 border-l-4 border-l-cyan-500 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-400 font-bold mb-1">
            <TrendingUp className="w-4 h-4" />
            Galactic Commodity Exchange & Planetary Markets
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase text-white tracking-wider">
            {currentPlanet.name} Trade Terminal
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Sector: <span className="text-cyan-300 font-bold">{currentPlanet.sector}</span> &bull; Security Level: <span className="text-amber-400 font-bold">{currentPlanet.securityRating}</span>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-3 bg-black/50 border border-cyan-500/40 rounded-lg text-center font-mono">
            <div className="text-[10px] text-[var(--color-text-muted)] uppercase">Ship Cargo Capacity</div>
            <div className="text-lg font-black text-cyan-400">{totalCargoUnits} / {maxCargoCapacity} Units</div>
          </div>
          <button
            onClick={triggerCustomsInspection}
            className="px-4 py-2.5 bg-red-950/80 hover:bg-red-900 border border-red-500 text-red-300 text-xs uppercase font-bold rounded flex items-center gap-2"
          >
            <Shield className="w-4 h-4" />
            Simulate Customs Scan
          </button>
        </div>
      </div>

      {/* Customs Inspection Alert Modal */}
      {customsActive && (
        <div className="glass-panel p-6 border-2 border-red-500 bg-red-950/30 space-y-4 animate-fade-in">
          <div className="flex items-center gap-2 text-red-400 font-bold text-sm uppercase tracking-wider">
            <AlertTriangle className="w-5 h-5 animate-bounce" />
            PLANETARY CUSTOMS INSPECTION IN PROGRESS
          </div>
          <p className="text-xs text-slate-300">
            Dock authority security synth-units have locked onto your freighter's cargo hold and are performing density resonance scans for restricted spice and volatile hyperflux!
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => resolveCustoms('smuggler_hatch')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-black font-bold uppercase tracking-wider text-xs rounded"
            >
              Reroute to Smuggler's False Hatch
            </button>
            <button
              onClick={() => resolveCustoms('bribe')}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-black font-bold uppercase tracking-wider text-xs rounded"
            >
              Bribe Port Officer (350 cr)
            </button>
            <button
              onClick={() => resolveCustoms('bluff')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-wider text-xs rounded"
            >
              Attempt Charisma Bluff
            </button>
          </div>
        </div>
      )}

      {customsOutcome && (
        <div className="p-3 bg-black/60 border border-cyan-500/50 rounded text-xs font-mono text-cyan-300">
          {customsOutcome}
        </div>
      )}

      {/* Commodity Exchange Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {COMMODITIES_LIST.map(commodity => {
          const buyPrice = getPlanetPrice(commodity, 'buy');
          const sellPrice = getPlanetPrice(commodity, 'sell');
          const ownedQty = cargoHold[commodity.id] || 0;

          return (
            <div key={commodity.id} className="glass-panel p-5 space-y-4 border border-[var(--color-border)] flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase border ${
                    commodity.isContraband ? 'bg-red-950 text-red-300 border-red-500/50' : 'bg-cyan-950 text-cyan-300 border-cyan-500/50'
                  }`}>
                    {commodity.category} {commodity.isContraband && '&bull; CONTRABAND'}
                  </span>
                  <span className="text-xs font-mono text-cyan-400 font-bold">
                    Hold: {ownedQty}
                  </span>
                </div>

                <h3 className="font-black text-white text-base">{commodity.name}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{commodity.description}</p>
              </div>

              {/* Pricing & Trade Action */}
              <div className="space-y-3 pt-3 border-t border-[var(--color-border)] font-mono text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--color-text-muted)]">Import Price (Buy):</span>
                  <span className="text-amber-400 font-bold">{buyPrice} cr</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--color-text-muted)]">Export Value (Sell):</span>
                  <span className="text-emerald-400 font-bold">{sellPrice} cr</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => handleBuy(commodity)}
                    className="py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold uppercase text-[11px] rounded flex items-center justify-center gap-1"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    Buy 1
                  </button>
                  <button
                    onClick={() => handleSell(commodity)}
                    disabled={ownedQty <= 0}
                    className={`py-2 rounded font-bold uppercase text-[11px] flex items-center justify-center gap-1 ${
                      ownedQty > 0
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-black'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    Sell 1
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
