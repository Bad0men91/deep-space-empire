import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, increment, collection, addDoc, onSnapshot, query, where, setDoc } from 'firebase/firestore';
import { PlanetaryOutpost, HarvesterUnit, DefenseTurretUnit } from '../types';
import { GALAXY_PLANETS } from '../data/galaxyData';
import { 
  Building, 
  Zap, 
  Shield, 
  Flame, 
  Droplet, 
  Crosshair, 
  Cpu, 
  Coins, 
  Wrench, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles,
  Plus,
  RefreshCw,
  Globe,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTerminalSfx } from '../lib/terminalAudio';
import { playUpgradeFanfare, playUiClick, playCreditChime, playExplosionSound, playLaserSound } from '../lib/audio';

const getResourceForPlanet = (planet: string, sector: string) => {
  const p = planet.toLowerCase();
  const s = sector.toLowerCase();
  if (p.includes('aeros cloud') || p.includes('crimson moon')) return 'Pure Helion Gas & Aerosol Fuel';
  if (p.includes('Valdris') || p.includes('foundry ix') || p.includes('forge-ring')) return 'Valdrium Alloys & Heavy Titansteel Plating';
  if (p.includes('Pyroclast') || p.includes('ashcore') || p.includes('chitin hive')) return 'Obsidian Magma & Vulcanized Ore';
  if (p.includes('Cryos IV') || p.includes('glacier core') || p.includes('kryllia prime')) return 'Cryo-Coolant & Pure Starcore Crystals';
  if (p.includes('Sylvanor') || p.includes('bramble moon') || p.includes('Lumiflora') || p.includes('bloodmist')) return 'Wroshyr Timber & Rare Bioluminescent Flora';
  if (p.includes('Pelagios') || p.includes('oceanis') || p.includes('thalassa') || p.includes('thyferra')) return 'Natural Kolto Fluid & Marine Bio-Gel';
  if (p.includes('Aethelgard Prime') || p.includes('Valkor') || p.includes('hosnian') || p.includes('aurelia')) return 'Quantum Slicer Circuits & Hyperdrive Tech';
  if (p.includes('neon spire') || p.includes('Voss Marsh') || p.includes('vortex maw')) return 'Refined Nebula Dust Spice & Hyperflux Fuel';
  if (p.includes('Veyron Abyss') || p.includes('Veyron Abyss') || p.includes('null terminus') || p.includes('dromund')) return 'Umbra Alchemy Residue & Dark Relic Fragments';
  if (s.includes('outer rim') || s.includes('Vossian')) return 'Hyperflux Dust & Scrap Metal Salvage';
  return 'Moisture Vapor & Rare Minerals';
};

const getRiskForPlanet = (planet: string, rating: string) => {
  if (rating === 'Anarchy') return 'Voss Consortium & Pirate Raiders';
  if (rating === 'High Threat' || rating === 'Extreme') return 'Dark Order Void Hunters & Obsidian Cultists';
  if (rating === 'Contested') return 'Valkyrian Clans & Mercenary Fronts';
  if (rating === 'Medium Sec') return 'Smugglers & Local Gang Outlaws';
  return 'Imperial Customs & Corporate Saboteurs';
};

const AVAILABLE_WORLDS = GALAXY_PLANETS.map(p => ({
  id: p.name,
  name: `${p.name} (${p.sector})`,
  resource: getResourceForPlanet(p.name, p.sector),
  bg: 'from-amber-950/40 to-slate-900',
  risk: getRiskForPlanet(p.name, p.securityRating)
}));

export default function PlanetaryOutposts() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [outposts, setOutposts] = useState<PlanetaryOutpost[]>([]);
  const [selectedOutpost, setSelectedOutpost] = useState<PlanetaryOutpost | null>(null);
  const [isBuildingNew, setIsBuildingNew] = useState(false);
  const [newWorld, setNewWorld] = useState('Solara Dune');
  const [worldSearch, setWorldSearch] = useState('');
  const [newOutpostName, setNewOutpostName] = useState('Dune Sea Sovereign Base');
  const [isDefendingRaid, setIsDefendingRaid] = useState(false);
  const [raidLogs, setRaidLogs] = useState<string[]>([]);
  const [raidSuccess, setRaidSuccess] = useState<boolean | null>(null);
  const [now, setNow] = useState(Date.now());
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const REFINERY_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes real-time
  const lastHarvest = selectedOutpost?.lastHarvestTimestamp || 0;
  const timePassed = now - lastHarvest;
  const isReadyToCollect = timePassed >= REFINERY_COOLDOWN_MS;
  const remainingSeconds = Math.max(0, Math.ceil((REFINERY_COOLDOWN_MS - timePassed) / 1000));

  const formatCooldownTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!activeCharacter) return;
    const db = getDb();
    const q = query(collection(db, 'planetary_outposts'), where('characterId', '==', activeCharacter.id));
    const unsub = onSnapshot(q, snap => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as PlanetaryOutpost));
      setOutposts(list);
      if (list.length > 0 && !selectedOutpost) {
        setSelectedOutpost(list[0]);
      } else if (selectedOutpost) {
        const match = list.find(o => o.id === selectedOutpost.id);
        if (match) setSelectedOutpost(match);
      }
    }, err => {
      console.warn('Could not listen to planetary outposts:', err);
    });
    return () => unsub();
  }, [activeCharacter?.id]);

  const handleEstablishOutpost = async () => {
    if (!activeCharacter) return;
    const cost = 25000;
    const credits = activeCharacter.credits || 0;
    if (credits < cost) {
      setStatusMessage({ type: 'error', text: `Insufficient credits! Establishing an outpost requires ${cost.toLocaleString()} credits.` });
      return;
    }

    try {
      playUiClick();
      const db = getDb();
      const docRef = doc(collection(db, 'planetary_outposts'));
      const newOutpost: PlanetaryOutpost = {
        id: docRef.id,
        characterId: activeCharacter.id,
        userId: activeCharacter.userId,
        planet: newWorld,
        outpostName: newOutpostName,
        tier: 'Outpost Camp',
        powerGrid: 100,
        powerUsed: 35,
        defenseRating: 45,
        shieldActive: true,
        harvesters: [
          {
            id: 'harv_1',
            type: newWorld === 'Solara Dune' ? 'Moisture Vaporator' : newWorld === 'Pyroclast' ? 'Valdrium Foundry' : 'Helion Gas Siphon',
            resourceGenerated: newWorld === 'Solara Dune' ? 'Purified Moisture' : 'Smelted Valdrium Ore',
            ratePerHour: 15,
            powerConsumption: 20,
            level: 1
          }
        ],
        defenseTurrets: [
          {
            id: 'turret_1',
            name: 'Laser Cannon Emplacement Alpha',
            type: 'Laser Cannon Emplacement',
            defenseBonus: 30,
            powerConsumption: 15,
            level: 1
          }
        ],
        storedResources: {
          [newWorld === 'Solara Dune' ? 'Purified Moisture' : 'Smelted Valdrium Ore']: 120,
          'Standard Titansteel Alloy': 85
        },
        lastHarvestTimestamp: Date.now(),
        activeRaidThreat: Math.random() < 0.35 ? {
          raiderFaction: 'Voss Consortium Outriders',
          threatPower: 40,
          creditsAtRisk: 6500,
          expiresAt: Date.now() + 3600000
        } : null,
        createdAt: Date.now()
      };

      await setDoc(docRef, newOutpost);
      await updateActiveCharacter({
        credits: credits - cost
      });

      playUpgradeFanfare();
      setIsBuildingNew(false);
      setSelectedOutpost(newOutpost);
      setStatusMessage({ type: 'success', text: `Sovereign outpost "${newOutpostName}" established successfully on ${newWorld}!` });
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err: any) {
      console.error('Error creating outpost:', err);
      setStatusMessage({ type: 'error', text: `Error creating outpost: ${err?.message || 'Database error'}` });
    }
  };

  const handleAddHarvester = async (type: HarvesterUnit['type']) => {
    if (!selectedOutpost || !activeCharacter) return;
    const cost = 12000;
    if ((activeCharacter.credits || 0) < cost) {
      alert(`Adding a heavy harvester requires ${cost.toLocaleString()} credits.`);
      return;
    }

    try {
      playUiClick();
      const newHarv: HarvesterUnit = {
        id: `harv_${Date.now()}`,
        type,
        resourceGenerated: type === 'Helion Gas Siphon' ? 'Liquid Helion Gas' : type === 'Valdrium Foundry' ? 'Refined Valdrium' : 'Pure Titansteel',
        ratePerHour: 20,
        powerConsumption: 25,
        level: 1
      };

      const updatedHarvesters = [...selectedOutpost.harvesters, newHarv];
      const updatedPowerUsed = selectedOutpost.powerUsed + 25;

      const db = getDb();
      await updateDoc(doc(db, 'planetary_outposts', selectedOutpost.id), {
        harvesters: updatedHarvesters,
        powerUsed: updatedPowerUsed
      });

      await updateActiveCharacter({
        credits: (activeCharacter.credits || 0) - cost
      });

      playCreditChime();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDefense = async (type: DefenseTurretUnit['type']) => {
    if (!selectedOutpost || !activeCharacter) return;
    const cost = 8500;
    if ((activeCharacter.credits || 0) < cost) {
      alert(`Installing defense grids requires ${cost.toLocaleString()} credits.`);
      return;
    }

    try {
      playUiClick();
      const newTurret: DefenseTurretUnit = {
        id: `turret_${Date.now()}`,
        name: `${type} Unit`,
        type,
        defenseBonus: 35,
        powerConsumption: 15,
        level: 1
      };

      const updatedTurrets = [...selectedOutpost.defenseTurrets, newTurret];
      const updatedDefense = selectedOutpost.defenseRating + 35;

      const db = getDb();
      await updateDoc(doc(db, 'planetary_outposts', selectedOutpost.id), {
        defenseTurrets: updatedTurrets,
        defenseRating: updatedDefense
      });

      await updateActiveCharacter({
        credits: (activeCharacter.credits || 0) - cost
      });

      playCreditChime();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCollectHarvestYield = async () => {
    if (!selectedOutpost || !activeCharacter) return;
    
    // Enforce 10-minute real-life cooldown
    const timeSinceLast = Date.now() - (selectedOutpost.lastHarvestTimestamp || 0);
    if (timeSinceLast < REFINERY_COOLDOWN_MS) {
      const waitSecs = Math.max(0, Math.ceil((REFINERY_COOLDOWN_MS - timeSinceLast) / 1000));
      setStatusMessage({
        type: 'error',
        text: `Refinery cycles in progress! Automated harvesters require ${formatCooldownTime(waitSecs)} more before yields can be collected.`
      });
      setTimeout(() => setStatusMessage(null), 4000);
      return;
    }

    playUpgradeFanfare();
    playCreditChime();

    const harvestedCredits = 3500 * (selectedOutpost.harvesters?.length || 1);
    try {
      const db = getDb();
      await updateDoc(doc(db, 'planetary_outposts', selectedOutpost.id), {
        lastHarvestTimestamp: Date.now()
      });

      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(harvestedCredits)
      });

      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: `Outpost Yield Collected: ${selectedOutpost.outpostName}`,
        entryType: 'Outpost Yield',
        planetOrSector: selectedOutpost.planet,
        content: `Transferred automated refinery yields to galactic market. Gained +${harvestedCredits.toLocaleString()} CR.`,
        classification: 'Logistics Record',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      await updateActiveCharacter({
        credits: (activeCharacter.credits || 0) + harvestedCredits
      });

      setStatusMessage({
        type: 'success',
        text: `Automated refinery yields successfully collected! +${harvestedCredits.toLocaleString()} Credits deposited into your account. Next harvest ready in 10 minutes.`
      });
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRepelRaid = async () => {
    if (!selectedOutpost || !activeCharacter || !selectedOutpost.activeRaidThreat) return;
    setIsDefendingRaid(true);
    setRaidLogs(['[RADAR ALERT] Hostile pirate skiffs approaching perimeter...', '[DEFENSE GRID ACTIVE] Tracking incoming hostiles...']);

    setTimeout(async () => {
      playLaserSound();
      const defenseScore = selectedOutpost.defenseRating + Math.floor(Math.random() * 20);
      const threatScore = selectedOutpost.activeRaidThreat?.threatPower || 40;

      if (defenseScore >= threatScore) {
        playExplosionSound();
        playUpgradeFanfare();
        setRaidLogs(prev => [
          ...prev,
          '[TURBODRIVERS ENGAGED] Direct hit on pirate lead skiff!',
          '[RAID ROUTED] Outpost defenses successfully neutralized the attack!',
          `[SALVAGE CLAIMED] +4,500 CR in recovered weapon scrap.`
        ]);
        setRaidSuccess(true);

        const db = getDb();
        await updateDoc(doc(db, 'planetary_outposts', selectedOutpost.id), {
          activeRaidThreat: null
        });

        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(4500)
        });

        await updateActiveCharacter({
          credits: (activeCharacter.credits || 0) + 4500
        });
      } else {
        playExplosionSound();
        setRaidLogs(prev => [
          ...prev,
          '[SHIELDS FLICKERING] Perimeter breach in sector 4!',
          '[RESOURCES RAIDED] Pirates stole 2,000 CR of raw materials before fleeing.'
        ]);
        setRaidSuccess(false);

        const db = getDb();
        await updateDoc(doc(db, 'planetary_outposts', selectedOutpost.id), {
          activeRaidThreat: null
        });
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6">
      {statusMessage && (
        <div className={`p-4 rounded-xl font-mono text-xs flex items-center gap-3 border ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300' 
            : 'bg-red-950/60 border-red-500/50 text-red-300'
        }`}>
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-orange-950/50 via-slate-900 to-slate-900 border border-orange-500/40 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/50 shadow-lg shadow-orange-500/10">
            <Building className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-black text-orange-300 font-mono tracking-wider">
                PLANETARY OUTPOSTS & HARVESTERS
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-orange-500/20 text-orange-400 border border-orange-500/40">
                INDUSTRIAL BASE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Automated Moisture Vaporators, Helion Siphons, Valdrium Refineries & Raid Defense Grids
            </p>
          </div>
        </div>

        <button
          onClick={() => { playUiClick(); setIsBuildingNew(true); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-orange-500/20"
        >
          <Plus className="w-4 h-4" />
          Establish New Outpost (25,000 CR)
        </button>
      </div>

      {/* Outpost Selection Row */}
      {outposts.length > 0 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {outposts.map(o => (
            <button
              key={o.id}
              onClick={() => { playUiClick(); setSelectedOutpost(o); }}
              className={`flex items-center gap-3 px-5 py-3 rounded-2xl font-mono text-xs transition border flex-shrink-0 ${
                selectedOutpost?.id === o.id
                  ? 'bg-orange-500/20 border-orange-500 text-orange-300 shadow-md shadow-orange-500/10'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Globe className="w-4 h-4 text-orange-400" />
              <div className="text-left">
                <span className="font-bold block">{o.outpostName}</span>
                <span className="text-[10px] text-slate-400">{o.planet} • {o.tier}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Main Outpost Dashboard */}
      {selectedOutpost ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Outpost Core Telemetry */}
          <div className="lg:col-span-2 space-y-6">
            {/* Telemetry Status Box */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white font-mono">{selectedOutpost.outpostName}</h2>
                  <p className="text-xs text-orange-400 font-mono">{selectedOutpost.planet} Sector • {selectedOutpost.tier}</p>
                </div>
                <button
                  onClick={handleCollectHarvestYield}
                  disabled={!isReadyToCollect}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono font-bold text-xs uppercase transition shadow-lg ${
                    isReadyToCollect
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20 cursor-pointer animate-pulse'
                      : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed opacity-85'
                  }`}
                >
                  {isReadyToCollect ? (
                    <>
                      <Coins className="w-4 h-4 text-emerald-300" />
                      Collect Refinery Yields (~{(3500 * (selectedOutpost.harvesters?.length || 1)).toLocaleString()} CR)
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" />
                      Refinery Cycling ({formatCooldownTime(remainingSeconds)})
                    </>
                  )}
                </button>
              </div>

              {/* Power Grid & Defense Gauges */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-amber-400" />
                      Power Grid Load
                    </span>
                    <span className="font-bold text-amber-300">{selectedOutpost.powerUsed} / {selectedOutpost.powerGrid} MW</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, (selectedOutpost.powerUsed / selectedOutpost.powerGrid) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-cyan-400" />
                      Perimeter Defense Rating
                    </span>
                    <span className="font-bold text-cyan-300">{selectedOutpost.defenseRating} DEF</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, (selectedOutpost.defenseRating / 150) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Active Raid Threat Box */}
              {selectedOutpost.activeRaidThreat && (
                <div className="p-5 rounded-xl bg-red-950/50 border border-red-500/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-red-400 font-mono font-bold text-xs">
                      <AlertTriangle className="w-4 h-4 animate-bounce" />
                      INCOMING RAID: {selectedOutpost.activeRaidThreat.raiderFaction}
                    </div>
                    <span className="text-[10px] font-mono text-red-300">Threat Power: {selectedOutpost.activeRaidThreat.threatPower}</span>
                  </div>
                  <p className="text-xs text-red-200">
                    Hostile marauders have entered the planetary exclusion zone targeting your storage silos.
                  </p>
                  <button
                    onClick={handleRepelRaid}
                    disabled={isDefendingRaid}
                    className="w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-red-500/30"
                  >
                    {isDefendingRaid ? 'Scrambling Defense Grids & Engaging...' : 'Engage Automated Defense Grid'}
                  </button>

                  {raidLogs.length > 0 && (
                    <div className="p-3 rounded-lg bg-black border border-red-900 text-xs font-mono space-y-1 text-slate-300">
                      {raidLogs.map((l, i) => (
                        <div key={i}>{l}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Harvesters & Extractors */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400" />
                  Active Harvester Units ({selectedOutpost.harvesters.length})
                </h3>
                <button
                  onClick={() => handleAddHarvester('Helion Gas Siphon')}
                  className="text-xs font-mono text-orange-400 hover:text-orange-300 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Install Extractor (12,000 CR)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedOutpost.harvesters.map((h) => (
                  <div key={h.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-white font-mono">{h.type}</span>
                      <span className="text-[10px] font-mono text-emerald-400">+{h.ratePerHour}/hr</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Yield: {h.resourceGenerated}</span>
                      <span>{h.powerConsumption} MW Load</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Defense Emplacements */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  <Crosshair className="w-4 h-4 text-cyan-400" />
                  Defense Grids & Turrets ({selectedOutpost.defenseTurrets.length})
                </h3>
                <button
                  onClick={() => handleAddDefense('Ray Shield Generator')}
                  className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Turret (8,500 CR)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedOutpost.defenseTurrets.map((t) => (
                  <div key={t.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-white font-mono">{t.name}</span>
                      <span className="text-[10px] font-mono text-cyan-400">+{t.defenseBonus} DEF</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Type: {t.type}</span>
                      <span>{t.powerConsumption} MW Load</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Storage Silos & Logistics Overview */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                <Cpu className="w-4 h-4 text-orange-400" />
                Raw Silo Stockpiles
              </h3>

              <div className="space-y-3">
                {Object.entries(selectedOutpost.storedResources || {}).map(([res, qty]) => (
                  <div key={res} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-300">{res}</span>
                    <span className="font-bold text-orange-400">{qty} Units</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-4">
          <Building className="w-12 h-12 text-orange-500 mx-auto opacity-60" />
          <h3 className="text-lg font-bold text-white font-mono">No Planetary Outposts Established</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Expand your sovereign industrial empire by claiming a claim on Solara Dune, Pyroclast, or Cryos IV.
          </p>
        </div>
      )}

      {/* Modal: Establish New Outpost */}
      {isBuildingNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-orange-500/40 rounded-2xl p-6 space-y-5 shadow-2xl">
            <h3 className="text-lg font-bold text-orange-300 font-mono">Establish Sovereign Planetary Base</h3>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Base Name</label>
                <input
                  type="text"
                  value={newOutpostName}
                  onChange={(e) => setNewOutpostName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs outline-none focus:border-orange-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-mono text-slate-400">Select World ({AVAILABLE_WORLDS.length} Available)</label>
                  <div className="relative w-44">
                    <Search className="w-3 h-3 text-slate-500 absolute left-2 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search worlds..."
                      value={worldSearch}
                      onChange={e => setWorldSearch(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 text-white font-mono text-[11px] pl-6 pr-2 py-1 rounded-lg focus:outline-none focus:border-orange-400"
                    />
                  </div>
                </div>
                <div className="max-h-56 overflow-y-auto pr-1 grid grid-cols-2 gap-2.5">
                  {AVAILABLE_WORLDS.filter(w => 
                    w.name.toLowerCase().includes(worldSearch.toLowerCase()) || 
                    w.resource.toLowerCase().includes(worldSearch.toLowerCase())
                  ).map(w => (
                    <button
                      key={w.id}
                      onClick={() => setNewWorld(w.id)}
                      className={`p-2.5 rounded-xl border text-left font-mono text-xs transition ${
                        newWorld === w.id ? 'bg-orange-500/20 border-orange-400 text-white ring-1 ring-orange-500/50' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span className="font-bold block text-orange-300 text-xs truncate">{w.name}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5 truncate">{w.resource}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setIsBuildingNew(false)}
                className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleEstablishOutpost}
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-mono font-bold text-xs uppercase shadow-lg shadow-orange-500/20"
              >
                Found Base (25,000 CR)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
