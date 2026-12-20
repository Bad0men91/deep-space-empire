import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { CapitalShipBattleState } from '../types';
import { 
  Shield, 
  Zap, 
  Crosshair, 
  Radio, 
  AlertTriangle, 
  RotateCcw, 
  Sparkles, 
  Trophy, 
  Swords, 
  Activity, 
  Cpu, 
  Flame, 
  Navigation,
  Compass,
  Wrench,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playUiClick, playLaserSound, playExplosionSound, playCreditChime, playUpgradeFanfare } from '../lib/audio';

const ENEMY_TARGETS = [
  {
    name: 'Imperial II-Class Dreadnought Cruiser "Vanguard"',
    faction: 'Imperial Fleet' as const,
    class: 'Dreadnought Cruiser',
    hull: 4500,
    maxHull: 4500,
    shields: 3000,
    maxShield: 3000,
    tacticalThreat: 'Elite' as const,
    intent: 'Charging Turbolasers' as const
  },
  {
    name: 'Obsidian Dreadnought "Eclipse Maw"',
    faction: 'Obsidian Armada' as const,
    class: 'Heavy Dreadnought',
    hull: 6000,
    maxHull: 6000,
    shields: 4000,
    maxShield: 4000,
    tacticalThreat: 'Boss Flagship' as const,
    intent: 'Locking Torpedoes' as const
  },
  {
    name: 'Voss Consortium Battlecruiser "Jewel of Voss Marsh"',
    faction: 'Vossian Syndicate Fleet' as const,
    class: 'Battlecruiser',
    hull: 3500,
    maxHull: 3500,
    shields: 2000,
    maxShield: 2000,
    tacticalThreat: 'Standard' as const,
    intent: 'Launching Fighters' as const
  },
  {
    name: 'Pirate Warlord Frigate "Void Marauder"',
    faction: 'Pirate Warlord' as const,
    class: 'Assault Frigate',
    hull: 2800,
    maxHull: 2800,
    shields: 1800,
    maxShield: 1800,
    tacticalThreat: 'Standard' as const,
    intent: 'Charging Turbolasers' as const
  }
];

export default function TacticalFleetSimulator() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [activeTab, setActiveTab] = useState<'combat' | 'interior' | 'fleet_hangar'>('combat');

  // Battle State
  const [battle, setBattle] = useState<CapitalShipBattleState>(() => createInitialBattle());
  const [isProcessing, setIsProcessing] = useState(false);
  const [boardingStep, setBoardingStep] = useState<string | null>(null);

  // Interior Modules State
  const [interiorModules, setInteriorModules] = useState<{
    id: string;
    name: string;
    level: number;
    description: string;
    perk: string;
    upgradeCost: number;
    icon: string;
  }[]>([
    {
      id: 'bridge',
      name: 'Command Bridge Holotable',
      level: 2,
      description: 'Advanced fleet tactical uplink providing real-time fleet telemetry.',
      perk: '+15% Fleet critical hit chance',
      upgradeCost: 20000,
      icon: 'Cpu'
    },
    {
      id: 'hyperdrive',
      name: 'Class 0.5 Hyperdrive Core',
      level: 1,
      description: 'Overclocked hyper-matter reactor allowing instant jump calculations.',
      perk: '+20% Evasion & retreat capability',
      upgradeCost: 35000,
      icon: 'Zap'
    },
    {
      id: 'medical',
      name: 'Bio-Gel Recovery Medical Wing',
      level: 2,
      description: 'Emergency trauma tanks for crew and companions after heavy boarding operations.',
      perk: 'Passive companion affinity recovery + 10% Hull regen',
      upgradeCost: 25000,
      icon: 'Activity'
    },
    {
      id: 'armory',
      name: 'Heavy Ordinance Armory & Torpedo Bay',
      level: 3,
      description: 'Automated loading racks for high-yield proton torpedoes and ion bombs.',
      perk: '+4 Torpedo capacity & +25% Torpedo damage',
      upgradeCost: 40000,
      icon: 'Crosshair'
    },
    {
      id: 'crew_quarters',
      name: 'Executive Crew & Officer Quarters',
      level: 1,
      description: 'Luxurious staterooms boosting crew morale and loyalty.',
      perk: '+10% Fleet passive credit yield',
      upgradeCost: 15000,
      icon: 'Users'
    }
  ]);

  function createInitialBattle(): CapitalShipBattleState {
    const enemy = ENEMY_TARGETS[0];
    return {
      playerShip: {
        name: activeCharacter?.name ? `${activeCharacter.name}'s Flagship` : 'Valkyrian Defiance',
        class: 'Thalassian Cruiser',
        hull: 4000,
        maxHull: 4000,
        shields: {
          fore: 800,
          aft: 600,
          port: 600,
          starboard: 600
        },
        maxShield: 1000,
        powerGrid: {
          weapons: 3,
          shields: 3,
          engines: 2
        },
        torpedoes: 6,
        fightersDeployed: 0,
        maxFighters: 4
      },
      enemyShip: { ...enemy },
      combatLog: [
        {
          id: 'log-0',
          text: `[SYSTEM] Tactical sensors locked onto ${enemy.name}. Deflector shields raised to combat readiness.`,
          type: 'system',
          timestamp: Date.now()
        }
      ],
      turn: 1,
      isResolved: false,
      victory: null,
      boardingInProgress: false
    };
  }

  const handlePowerChange = (system: 'weapons' | 'shields' | 'engines', delta: number) => {
    playUiClick();
    const current = battle.playerShip.powerGrid;
    const totalPower = current.weapons + current.shields + current.engines;
    const nextVal = Math.max(1, Math.min(5, current[system] + delta));

    if (delta > 0 && totalPower >= 8) {
      // Must reduce another system
      return;
    }

    setBattle(prev => ({
      ...prev,
      playerShip: {
        ...prev.playerShip,
        powerGrid: {
          ...prev.playerShip.powerGrid,
          [system]: nextVal
        }
      }
    }));
  };

  const executePlayerAction = async (action: 'turbolasers' | 'torpedo' | 'launch_fighters' | 'reinforce_shields' | 'boarding_action') => {
    if (battle.isResolved || isProcessing) return;
    setIsProcessing(true);

    const logEntries: CapitalShipBattleState['combatLog'] = [];
    let enemyHull = battle.enemyShip.hull;
    let enemyShield = battle.enemyShip.shields;
    let playerHull = battle.playerShip.hull;
    let playerShields = { ...battle.playerShip.shields };
    let playerTorpedoes = battle.playerShip.torpedoes;
    let fighters = battle.playerShip.fightersDeployed;
    let victory: boolean | null = null;
    let boardingActive = battle.boardingInProgress;

    const power = battle.playerShip.powerGrid;

    // --- 1. PLAYER ACTION EXECUTION ---
    if (action === 'turbolasers') {
      playLaserSound();
      const baseDmg = 450 + power.weapons * 120;
      const isCrit = Math.random() < 0.25;
      const finalDmg = isCrit ? Math.round(baseDmg * 1.6) : baseDmg;

      if (enemyShield > 0) {
        const shieldDmg = Math.min(enemyShield, finalDmg);
        enemyShield -= shieldDmg;
        const remainder = finalDmg - shieldDmg;
        if (remainder > 0) enemyHull = Math.max(0, enemyHull - remainder);
        logEntries.push({
          id: `log-${Date.now()}-1`,
          text: `[WEAPONS] Heavy Turbolaser battery fires! Dealt ${finalDmg} damage to enemy deflectors${isCrit ? ' (CRITICAL STRIKE!)' : ''}.`,
          type: isCrit ? 'critical' : 'player',
          timestamp: Date.now()
        });
      } else {
        enemyHull = Math.max(0, enemyHull - finalDmg);
        logEntries.push({
          id: `log-${Date.now()}-1`,
          text: `[WEAPONS] Direct hull penetration! Turbolasers inflicted ${finalDmg} damage into enemy superstructure!`,
          type: 'critical',
          timestamp: Date.now()
        });
      }
    } else if (action === 'torpedo') {
      if (playerTorpedoes <= 0) {
        alert("No proton torpedoes remaining in magazine!");
        setIsProcessing(false);
        return;
      }
      playLaserSound();
      playerTorpedoes -= 1;
      const torpedoDmg = 850 + power.weapons * 150;
      // Torpedoes bypass 50% shields directly into hull!
      const directHullDmg = Math.round(torpedoDmg * 0.5);
      const shieldDmg = Math.min(enemyShield, Math.round(torpedoDmg * 0.5));
      enemyShield -= shieldDmg;
      enemyHull = Math.max(0, enemyHull - directHullDmg);

      logEntries.push({
        id: `log-${Date.now()}-2`,
        text: `[ORDNANCE] Proton Torpedo salvo locked! ${directHullDmg} direct hull breach damage + ${shieldDmg} shield damage!`,
        type: 'critical',
        timestamp: Date.now()
      });
    } else if (action === 'launch_fighters') {
      if (fighters >= battle.playerShip.maxFighters) {
        alert("All fighter wings currently deployed in combat space!");
        setIsProcessing(false);
        return;
      }
      fighters += 1;
      logEntries.push({
        id: `log-${Date.now()}-3`,
        text: `[HANGAR] Fighter Squadron ${fighters} scrambled! Escort fighters engaging enemy defensive turrets.`,
        type: 'player',
        timestamp: Date.now()
      });
    } else if (action === 'reinforce_shields') {
      const shieldRegen = 250 + power.shields * 100;
      playerShields.fore = Math.min(battle.playerShip.maxShield, playerShields.fore + shieldRegen);
      playerShields.port = Math.min(battle.playerShip.maxShield, playerShields.port + shieldRegen / 2);
      playerShields.starboard = Math.min(battle.playerShip.maxShield, playerShields.starboard + shieldRegen / 2);
      logEntries.push({
        id: `log-${Date.now()}-4`,
        text: `[DEFENSE] Deflector shield matrix re-modulated! Restored ${shieldRegen} shield energy to front quadrants.`,
        type: 'system',
        timestamp: Date.now()
      });
    } else if (action === 'boarding_action') {
      if (enemyShield > 500) {
        alert("Enemy deflector shields are too strong to insert boarding shuttles! Weaken shields below 500 first.");
        setIsProcessing(false);
        return;
      }
      boardingActive = true;
      setBoardingStep('breached');
      logEntries.push({
        id: `log-${Date.now()}-5`,
        text: `[BOARDING] Marine assault shuttle breached enemy secondary airlock! Strike team fighting through corridors!`,
        type: 'critical',
        timestamp: Date.now()
      });
    }

    // Fighter ongoing strikes
    if (fighters > 0 && enemyHull > 0) {
      const fighterStrikeDmg = fighters * 180;
      if (enemyShield > 0) {
        enemyShield = Math.max(0, enemyShield - fighterStrikeDmg);
      } else {
        enemyHull = Math.max(0, enemyHull - fighterStrikeDmg);
      }
      logEntries.push({
        id: `log-${Date.now()}-fs`,
        text: `[SQUADRON] Deployed starfighters strafed enemy superstructure for ${fighterStrikeDmg} damage.`,
        type: 'player',
        timestamp: Date.now()
      });
    }

    // --- 2. CHECK ENEMY DEFEAT ---
    if (enemyHull <= 0) {
      playExplosionSound();
      playUpgradeFanfare();
      victory = true;
      const creditSalvage = 25000 + Math.round(Math.random() * 20000);
      const scrapSalvage = 150 + Math.round(Math.random() * 80);

      logEntries.push({
        id: `log-${Date.now()}-vic`,
        text: `[TACTICAL VICTORY] Target Flagship destroyed! Salvaged ${creditSalvage.toLocaleString()} Ᵽ and ${scrapSalvage} metric tons of hyper-alloys!`,
        type: 'critical',
        timestamp: Date.now()
      });

      if (activeCharacter) {
        await updateActiveCharacter({
          credits: (activeCharacter.credits || 0) + creditSalvage
        });
      }

      setBattle(prev => ({
        ...prev,
        enemyShip: { ...prev.enemyShip, hull: 0, shields: 0 },
        combatLog: [...logEntries, ...prev.combatLog],
        isResolved: true,
        victory: true,
        salvageReward: {
          credits: creditSalvage,
          scrap: scrapSalvage,
          rareBlueprint: 'Experimental Capital Shield Modulation Schema'
        }
      }));
      setIsProcessing(false);
      return;
    }

    // --- 3. ENEMY RETALIATION TURN ---
    await new Promise(r => setTimeout(r, 600));

    const enemyThreat = battle.enemyShip.tacticalThreat;
    const enemyDmgBase = enemyThreat === 'Boss Flagship' ? 650 : enemyThreat === 'Elite' ? 450 : 320;
    const enemyIncoming = enemyDmgBase + Math.floor(Math.random() * 150);

    // Evasion check based on Engines power
    const evasionChance = power.engines * 0.08;
    if (Math.random() < evasionChance) {
      logEntries.push({
        id: `log-${Date.now()}-evade`,
        text: `[EVASION] Sub-light thruster burst executed! Enemy turbolaser salvo missed!`,
        type: 'system',
        timestamp: Date.now()
      });
    } else {
      playLaserSound();
      if (playerShields.fore > 0) {
        const absorb = Math.min(playerShields.fore, enemyIncoming);
        playerShields.fore -= absorb;
        const remainder = enemyIncoming - absorb;
        if (remainder > 0) {
          playerHull = Math.max(0, playerHull - remainder);
        }
        logEntries.push({
          id: `log-${Date.now()}-en-hit`,
          text: `[ALERT] ${battle.enemyShip.name} fired main batteries! Fore shields absorbed ${absorb} dmg${remainder > 0 ? ` (${remainder} hull breach!)` : ''}.`,
          type: 'enemy',
          timestamp: Date.now()
        });
      } else {
        playerHull = Math.max(0, playerHull - enemyIncoming);
        logEntries.push({
          id: `log-${Date.now()}-en-hull`,
          text: `[CRITICAL ALERT] Fore shields collapsed! Direct hull impact of ${enemyIncoming} damage!`,
          type: 'enemy',
          timestamp: Date.now()
        });
      }
    }

    // Check Player Defeat
    if (playerHull <= 0) {
      playExplosionSound();
      victory = false;
      logEntries.push({
        id: `log-${Date.now()}-defeat`,
        text: `[CRITICAL FAILURE] Flagship catastrophic hull breach! Emergency escape pods launched!`,
        type: 'critical',
        timestamp: Date.now()
      });
    }

    setBattle(prev => ({
      ...prev,
      playerShip: {
        ...prev.playerShip,
        hull: playerHull,
        shields: playerShields,
        torpedoes: playerTorpedoes,
        fightersDeployed: fighters
      },
      enemyShip: {
        ...prev.enemyShip,
        hull: enemyHull,
        shields: enemyShield
      },
      combatLog: [...logEntries, ...prev.combatLog],
      turn: prev.turn + 1,
      isResolved: victory !== null,
      victory,
      boardingInProgress: boardingActive
    }));

    setIsProcessing(false);
  };

  const handleResetBattle = (targetIdx: number) => {
    playUiClick();
    const enemy = ENEMY_TARGETS[targetIdx] || ENEMY_TARGETS[0];
    setBattle({
      ...createInitialBattle(),
      enemyShip: { ...enemy },
      combatLog: [
        {
          id: `log-${Date.now()}`,
          text: `[TACTICAL SCAN] Jumped into combat sector. Locked target: ${enemy.name} (${enemy.faction}).`,
          type: 'system',
          timestamp: Date.now()
        }
      ]
    });
    setBoardingStep(null);
  };

  const handleUpgradeModule = async (moduleId: string) => {
    const mod = interiorModules.find(m => m.id === moduleId);
    if (!mod || !activeCharacter) return;

    const currentCredits = activeCharacter.credits || 0;
    if (currentCredits < mod.upgradeCost) {
      alert(`Insufficient credits! Upgrade requires ${mod.upgradeCost.toLocaleString()} Ᵽ.`);
      return;
    }

    await updateActiveCharacter({
      credits: currentCredits - mod.upgradeCost
    });

    playUpgradeFanfare();
    setInteriorModules(prev => prev.map(m => {
      if (m.id === moduleId) {
        return {
          ...m,
          level: m.level + 1,
          upgradeCost: Math.round(m.upgradeCost * 1.5)
        };
      }
      return m;
    }));
  };

  const playerHullPercent = Math.round((battle.playerShip.hull / battle.playerShip.maxHull) * 100);
  const enemyHullPercent = Math.round((battle.enemyShip.hull / battle.enemyShip.maxHull) * 100);
  const enemyShieldPercent = Math.round((battle.enemyShip.shields / battle.enemyShip.maxShield) * 100);

  return (
    <div className="min-h-screen bg-black text-zinc-100 pb-24">
      {/* Tactical Grid Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/20 via-black to-black pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Main Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs uppercase font-bold tracking-wider">
              <Swords className="w-4 h-4" /> Capital Fleet Command & War Simulator
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3 mt-1">
              <span>Capital Ship Fleet Tactical Simulator</span>
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl mt-1">
              Command your heavy dreadnoughts and escort squadrons in real-time tactical engagements. Route reactor power, modulate shield quadrants, launch proton torpedo salvos, and deploy boarding parties.
            </p>
          </div>

          {/* Sub-tabs */}
          <div className="flex gap-2 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800 self-start md:self-auto">
            <button
              onClick={() => { playUiClick(); setActiveTab('combat'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'combat' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Crosshair className="w-4 h-4" /> Tactical Bridge
            </button>
            <button
              onClick={() => { playUiClick(); setActiveTab('interior'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'interior' ? 'bg-cyan-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Cpu className="w-4 h-4" /> Ship Interior Systems
            </button>
            <button
              onClick={() => { playUiClick(); setActiveTab('fleet_hangar'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'fleet_hangar' ? 'bg-purple-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Navigation className="w-4 h-4" /> War Target Enclaves
            </button>
          </div>
        </div>

        {activeTab === 'combat' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Tactical Bridge View */}
            <div className="lg:col-span-2 space-y-6">
              {/* Battle Arena Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Player Ship Status */}
                <div className="p-5 rounded-2xl bg-zinc-900/90 border border-blue-500/40 shadow-xl space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">Command Flagship</span>
                      <h3 className="font-bold text-white text-lg">{battle.playerShip.name}</h3>
                      <div className="text-xs text-zinc-400">{battle.playerShip.class}</div>
                    </div>
                    <Shield className="w-8 h-8 text-blue-400 animate-pulse" />
                  </div>

                  {/* Hull Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Hull Integrity</span>
                      <span className="font-mono font-bold text-emerald-400">{battle.playerShip.hull} / {battle.playerShip.maxHull} ({playerHullPercent}%)</span>
                    </div>
                    <div className="h-3 w-full bg-zinc-950 rounded-full overflow-hidden p-0.5 border border-zinc-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          playerHullPercent > 50 ? 'bg-emerald-500' : playerHullPercent > 25 ? 'bg-amber-500' : 'bg-rose-500 animate-pulse'
                        }`}
                        style={{ width: `${Math.max(0, playerHullPercent)}%` }}
                      />
                    </div>
                  </div>

                  {/* Shield Quadrants Grid */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px] bg-zinc-950/70 p-3 rounded-xl border border-zinc-800">
                    <div className="col-span-3 text-cyan-400 font-bold border-b border-zinc-800 pb-1">
                      Fore Shields: {battle.playerShip.shields.fore} Ᵽ
                    </div>
                    <div className="text-zinc-400">Port: {battle.playerShip.shields.port}</div>
                    <div className="text-zinc-500 font-mono">CORE</div>
                    <div className="text-zinc-400">Starboard: {battle.playerShip.shields.starboard}</div>
                  </div>

                  {/* Power Allocation Panel */}
                  <div className="space-y-2 pt-2 border-t border-zinc-800">
                    <div className="text-xs font-bold text-zinc-300 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-400" /> Power Grid Reactor Routing (Max 8)
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-center">
                        <div className="text-[10px] text-red-400 font-bold">WEAPONS</div>
                        <div className="text-lg font-black text-white">{battle.playerShip.powerGrid.weapons}</div>
                        <div className="flex justify-center gap-1 mt-1">
                          <button onClick={() => handlePowerChange('weapons', -1)} className="px-2 bg-zinc-800 text-xs rounded hover:bg-zinc-700">-</button>
                          <button onClick={() => handlePowerChange('weapons', 1)} className="px-2 bg-red-600 text-white text-xs rounded hover:bg-red-500">+</button>
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-center">
                        <div className="text-[10px] text-cyan-400 font-bold">SHIELDS</div>
                        <div className="text-lg font-black text-white">{battle.playerShip.powerGrid.shields}</div>
                        <div className="flex justify-center gap-1 mt-1">
                          <button onClick={() => handlePowerChange('shields', -1)} className="px-2 bg-zinc-800 text-xs rounded hover:bg-zinc-700">-</button>
                          <button onClick={() => handlePowerChange('shields', 1)} className="px-2 bg-cyan-600 text-white text-xs rounded hover:bg-cyan-500">+</button>
                        </div>
                      </div>

                      <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-center">
                        <div className="text-[10px] text-amber-400 font-bold">ENGINES</div>
                        <div className="text-lg font-black text-white">{battle.playerShip.powerGrid.engines}</div>
                        <div className="flex justify-center gap-1 mt-1">
                          <button onClick={() => handlePowerChange('engines', -1)} className="px-2 bg-zinc-800 text-xs rounded hover:bg-zinc-700">-</button>
                          <button onClick={() => handlePowerChange('engines', 1)} className="px-2 bg-amber-600 text-white text-xs rounded hover:bg-amber-500">+</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Enemy Target Status */}
                <div className="p-5 rounded-2xl bg-zinc-900/90 border border-rose-500/40 shadow-xl space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-rose-400 tracking-wider">Hostile Target</span>
                      <h3 className="font-bold text-white text-lg">{battle.enemyShip.name}</h3>
                      <div className="text-xs text-zinc-400">{battle.enemyShip.faction} • {battle.enemyShip.tacticalThreat}</div>
                    </div>
                    <Flame className="w-8 h-8 text-rose-500 animate-pulse" />
                  </div>

                  {/* Enemy Shield Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-cyan-400">Deflector Shields</span>
                      <span className="font-mono font-bold text-cyan-400">{battle.enemyShip.shields} / {battle.enemyShip.maxShield}</span>
                    </div>
                    <div className="h-2.5 w-full bg-zinc-950 rounded-full overflow-hidden p-0.5 border border-zinc-800">
                      <div
                        className="h-full rounded-full bg-cyan-500 transition-all duration-300"
                        style={{ width: `${Math.max(0, enemyShieldPercent)}%` }}
                      />
                    </div>
                  </div>

                  {/* Enemy Hull Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Superstructure Integrity</span>
                      <span className="font-mono font-bold text-rose-400">{battle.enemyShip.hull} / {battle.enemyShip.maxHull}</span>
                    </div>
                    <div className="h-3 w-full bg-zinc-950 rounded-full overflow-hidden p-0.5 border border-zinc-800">
                      <div
                        className="h-full rounded-full bg-rose-600 transition-all duration-300"
                        style={{ width: `${Math.max(0, enemyHullPercent)}%` }}
                      />
                    </div>
                  </div>

                  {/* Target Threat & Intent */}
                  <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 space-y-2 text-xs">
                    <div className="flex justify-between text-zinc-400">
                      <span>Target Subsystem Status:</span>
                      <span className="text-amber-400 font-semibold">{battle.enemyShip.intent}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Boarding Vulnerability:</span>
                      <span className={battle.enemyShip.shields <= 500 ? 'text-emerald-400 font-bold' : 'text-zinc-500'}>
                        {battle.enemyShip.shields <= 500 ? 'SHIELDS BREACHED (Ready)' : 'SHIELDS TOO STRONG'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tactical Weapon Controls */}
              <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-4">
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <Crosshair className="w-5 h-5 text-blue-400" /> Command Bridge Orders & Weapon Batteries
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <button
                    onClick={() => executePlayerAction('turbolasers')}
                    disabled={isProcessing || battle.isResolved}
                    className="p-3.5 rounded-xl bg-red-600/90 hover:bg-red-500 text-white font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition disabled:opacity-50 shadow-lg shadow-red-600/20"
                  >
                    <Zap className="w-5 h-5" />
                    <span>Turbolasers</span>
                    <span className="text-[10px] text-red-200">Main Battery Volley</span>
                  </button>

                  <button
                    onClick={() => executePlayerAction('torpedo')}
                    disabled={isProcessing || battle.isResolved || battle.playerShip.torpedoes <= 0}
                    className="p-3.5 rounded-xl bg-amber-600/90 hover:bg-amber-500 text-white font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition disabled:opacity-50 shadow-lg shadow-amber-600/20"
                  >
                    <Crosshair className="w-5 h-5" />
                    <span>Proton Torpedo</span>
                    <span className="text-[10px] text-amber-200">{battle.playerShip.torpedoes} Warheads Left</span>
                  </button>

                  <button
                    onClick={() => executePlayerAction('launch_fighters')}
                    disabled={isProcessing || battle.isResolved || battle.playerShip.fightersDeployed >= battle.playerShip.maxFighters}
                    className="p-3.5 rounded-xl bg-cyan-600/90 hover:bg-cyan-500 text-white font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition disabled:opacity-50 shadow-lg shadow-cyan-600/20"
                  >
                    <Navigation className="w-5 h-5" />
                    <span>Scramble Fighters</span>
                    <span className="text-[10px] text-cyan-200">{battle.playerShip.fightersDeployed}/{battle.playerShip.maxFighters} Active Wings</span>
                  </button>

                  <button
                    onClick={() => executePlayerAction('reinforce_shields')}
                    disabled={isProcessing || battle.isResolved}
                    className="p-3.5 rounded-xl bg-blue-600/90 hover:bg-blue-500 text-white font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition disabled:opacity-50 shadow-lg shadow-blue-600/20"
                  >
                    <Shield className="w-5 h-5" />
                    <span>Modulate Shields</span>
                    <span className="text-[10px] text-blue-200">Restore Deflectors</span>
                  </button>

                  <button
                    onClick={() => executePlayerAction('boarding_action')}
                    disabled={isProcessing || battle.isResolved || battle.enemyShip.shields > 500}
                    className="p-3.5 rounded-xl bg-purple-600/90 hover:bg-purple-500 text-white font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition disabled:opacity-50 shadow-lg shadow-purple-600/20"
                  >
                    <Users className="w-5 h-5" />
                    <span>Boarding Party</span>
                    <span className="text-[10px] text-purple-200">Raid Superstructure</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Col: Holographic Combat Log & Resolution */}
            <div className="space-y-6">
              {/* Victory / Defeat Modal Callout */}
              <AnimatePresence>
                {battle.isResolved && (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`p-6 rounded-2xl border text-center space-y-4 shadow-2xl ${
                      battle.victory
                        ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-100'
                        : 'bg-rose-950/80 border-rose-500/50 text-rose-100'
                    }`}
                  >
                    <Trophy className="w-12 h-12 mx-auto animate-bounce text-amber-400" />
                    <div>
                      <h3 className="text-xl font-black">
                        {battle.victory ? 'TACTICAL FLEET VICTORY!' : 'FLAGSHIP DESTROYED!'}
                      </h3>
                      <p className="text-xs text-zinc-300 mt-1">
                        {battle.victory
                          ? 'Enemy flagship broken and burning. Salvage tractors active.'
                          : 'Flagship sustained critical core meltdown.'}
                      </p>
                    </div>

                    {battle.salvageReward && (
                      <div className="p-3 rounded-xl bg-black/40 border border-emerald-500/30 text-xs space-y-1 text-left font-mono">
                        <div className="text-amber-400 font-bold">+ {battle.salvageReward.credits.toLocaleString()} Credits Salvaged</div>
                        <div className="text-cyan-400">+ {battle.salvageReward.scrap} Metric Tons Hyperdrive Scrap</div>
                        <div className="text-purple-400 font-semibold">+ Blueprint: {battle.salvageReward.rareBlueprint}</div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      {ENEMY_TARGETS.map((t, idx) => (
                        <button
                          key={t.name}
                          onClick={() => handleResetBattle(idx)}
                          className="flex-1 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-bold border border-zinc-700 transition"
                        >
                          Target {idx + 1}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Combat Log */}
              <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
                    <Radio className="w-4 h-4 text-cyan-400 animate-pulse" /> Live Tactical Comm Feed
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono">Turn {battle.turn}</span>
                </div>

                <div className="h-80 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
                  {battle.combatLog.map((log) => (
                    <div
                      key={log.id}
                      className={`p-2.5 rounded-lg border ${
                        log.type === 'critical'
                          ? 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                          : log.type === 'enemy'
                          ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                          : log.type === 'player'
                          ? 'bg-blue-950/40 border-blue-500/40 text-blue-300'
                          : 'bg-zinc-950/60 border-zinc-800 text-zinc-400'
                      }`}
                    >
                      {log.text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Ship Interior Walkthrough & Upgrades */}
        {activeTab === 'interior' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {interiorModules.map(mod => (
              <div key={mod.id} className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-lg space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                      Level {mod.level} Module
                    </span>
                    <h3 className="font-bold text-white text-base mt-1">{mod.name}</h3>
                  </div>
                  <div className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-cyan-400">
                    <Cpu className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-xs text-zinc-400">{mod.description}</p>

                <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800 text-xs text-emerald-400 font-semibold">
                  {mod.perk}
                </div>

                <button
                  onClick={() => handleUpgradeModule(mod.id)}
                  disabled={(activeCharacter?.credits || 0) < mod.upgradeCost}
                  className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs transition disabled:opacity-40 shadow-lg"
                >
                  Upgrade Module ({mod.upgradeCost.toLocaleString()} Ᵽ)
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: War Target Enclaves */}
        {activeTab === 'fleet_hangar' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ENEMY_TARGETS.map((target, idx) => (
              <div key={target.name} className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30">
                      {target.tacticalThreat} Target
                    </span>
                    <h3 className="font-bold text-white text-base mt-1">{target.name}</h3>
                    <div className="text-xs text-zinc-400">{target.faction} • {target.class}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                  <div>Hull: <strong className="text-rose-400">{target.hull} HP</strong></div>
                  <div>Shields: <strong className="text-cyan-400">{target.shields} SP</strong></div>
                </div>

                <button
                  onClick={() => {
                    handleResetBattle(idx);
                    setActiveTab('combat');
                  }}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-lg transition"
                >
                  Engage Capital Vessel in Combat
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
