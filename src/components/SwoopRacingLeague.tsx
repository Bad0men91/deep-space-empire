import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { SwoopCircuit, PlayerSwoopBike } from '../types';
import { INITIAL_SWOOP_CIRCUITS, DEFAULT_PLAYER_SWOOP_BIKE } from '../data/swoopCircuits';
import { 
  Trophy, 
  Flame, 
  Zap, 
  Wrench, 
  Gauge, 
  Flag, 
  Play, 
  RotateCcw, 
  Timer, 
  Sparkles, 
  Shield, 
  Coins, 
  Compass, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playUiClick, playLaserSound, playExplosionSound, playCreditChime, playUpgradeFanfare } from '../lib/audio';

export default function SwoopRacingLeague() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [activeTab, setActiveTab] = useState<'tracks' | 'race' | 'garage' | 'bets'>('tracks');

  const [circuits, setCircuits] = useState<SwoopCircuit[]>(INITIAL_SWOOP_CIRCUITS);
  const [selectedCircuit, setSelectedCircuit] = useState<SwoopCircuit>(INITIAL_SWOOP_CIRCUITS[0]);
  const [bike, setBike] = useState<PlayerSwoopBike>(() => {
    const saved = localStorage.getItem('player_swoop_bike');
    return saved ? JSON.parse(saved) : DEFAULT_PLAYER_SWOOP_BIKE;
  });

  // Active Race Simulation State
  const [isRacing, setIsRacing] = useState(false);
  const [raceTime, setRaceTime] = useState(0);
  const [raceProgress, setRaceProgress] = useState(0); // 0-100%
  const [currentSpeed, setCurrentSpeed] = useState(0); // km/h
  const [engineHeat, setEngineHeat] = useState(20); // 0-100%
  const [nitroActive, setNitroActive] = useState(false);
  const [raceLog, setRaceLog] = useState<string[]>([]);
  const [raceResult, setRaceResult] = useState<{
    finished: boolean;
    won: boolean;
    finalTime: number;
    creditsWon: number;
  } | null>(null);

  const raceInterval = useRef<any>(null);

  useEffect(() => {
    localStorage.setItem('player_swoop_bike', JSON.stringify(bike));
  }, [bike]);

  // Audio synthesizer for engine acceleration
  const playEngineRevSound = (pitchMultiplier: number = 1.0) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110 * pitchMultiplier, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(320 * pitchMultiplier, ctx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      console.warn("Audio unavailable", e);
    }
  };

  const startRace = async (circuit: SwoopCircuit) => {
    if (!activeCharacter) return;
    const fee = circuit.entryFee;
    const currentCredits = activeCharacter.credits || 0;

    if (currentCredits < fee) {
      alert(`Insufficient credits for Grand Prix entry! Entry fee is ${fee.toLocaleString()} Ᵽ.`);
      return;
    }

    await updateActiveCharacter({
      credits: currentCredits - fee
    });

    setSelectedCircuit(circuit);
    setActiveTab('race');
    setIsRacing(true);
    setRaceTime(0);
    setRaceProgress(0);
    setCurrentSpeed(280);
    setEngineHeat(25);
    setNitroActive(false);
    setRaceResult(null);
    setRaceLog([`[RACE CONTROL] Green lights active on ${circuit.name}! Accelerating off repulsor pad!`]);

    playEngineRevSound(1.2);
  };

  // Race Loop
  useEffect(() => {
    if (!isRacing) {
      if (raceInterval.current) clearInterval(raceInterval.current);
      return;
    }

    raceInterval.current = setInterval(() => {
      setRaceTime(prev => Number((prev + 0.1).toFixed(2)));
      
      setRaceProgress(prev => {
        const topSpeedFactor = 1 + (bike.repulsorCoilsLevel * 0.08);
        const acceleration = (nitroActive ? 4.5 : 2.5) * topSpeedFactor;
        const nextProgress = Math.min(100, prev + acceleration);

        // Update speed gauge
        const baseKmh = 500 + (bike.repulsorCoilsLevel * 45);
        const liveKmh = nitroActive ? baseKmh + 220 : baseKmh + Math.floor(Math.random() * 30);
        setCurrentSpeed(liveKmh);

        // Heat accumulation
        setEngineHeat(h => {
          const heatDelta = nitroActive ? 5 : -1;
          return Math.max(15, Math.min(100, h + heatDelta));
        });

        // Trigger milestone logs
        if (prev < 30 && nextProgress >= 30) {
          setRaceLog(l => [`[SPLIT 1] Navigated switchback turn at 620 km/h!`, ...l]);
        } else if (prev < 65 && nextProgress >= 65) {
          setRaceLog(l => [`[SPLIT 2] Boost pad triggered! Approaching final straightaway!`, ...l]);
        }

        // Finish Check
        if (nextProgress >= 100) {
          finishRace();
        }

        return nextProgress;
      });
    }, 100);

    return () => {
      if (raceInterval.current) clearInterval(raceInterval.current);
    };
  }, [isRacing, nitroActive, bike]);

  const triggerNitro = () => {
    if (engineHeat > 85) {
      alert("Engine overheating! Cool repulsor turbines before firing afterburner!");
      return;
    }
    playLaserSound();
    playEngineRevSound(1.8);
    setNitroActive(true);
    setRaceLog(l => [`[NITRO ENGAGED] Afterburner ignited! Velocity surging!`, ...l]);
    setTimeout(() => {
      setNitroActive(false);
    }, 2000);
  };

  const finishRace = async () => {
    setIsRacing(false);
    if (raceInterval.current) clearInterval(raceInterval.current);

    const won = raceTime < selectedCircuit.recordTimeSeconds;
    const creditsWon = won ? selectedCircuit.firstPrizeCredits : Math.round(selectedCircuit.firstPrizeCredits * 0.25);

    if (won) {
      playUpgradeFanfare();
    } else {
      playCreditChime();
    }

    if (activeCharacter) {
      await updateActiveCharacter({
        credits: (activeCharacter.credits || 0) + creditsWon
      });
    }

    setBike(b => ({
      ...b,
      totalRaces: b.totalRaces + 1,
      totalWins: won ? b.totalWins + 1 : b.totalWins,
      totalCreditsWon: b.totalCreditsWon + creditsWon
    }));

    setRaceResult({
      finished: true,
      won,
      finalTime: raceTime,
      creditsWon
    });
  };

  const handleUpgradePart = async (part: keyof PlayerSwoopBike) => {
    if (!activeCharacter) return;
    const currentVal = bike[part] as number;
    const upgradeCost = (currentVal + 1) * 8000;

    if ((activeCharacter.credits || 0) < upgradeCost) {
      alert(`Insufficient credits! Upgrade costs ${upgradeCost.toLocaleString()} Ᵽ.`);
      return;
    }

    await updateActiveCharacter({
      credits: (activeCharacter.credits || 0) - upgradeCost
    });

    playUpgradeFanfare();
    setBike(prev => ({
      ...prev,
      [part]: (prev[part] as number) + 1
    }));
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 pb-24">
      {/* Visual background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/20 via-black to-black pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs uppercase font-bold tracking-wider">
              <Flag className="w-4 h-4" /> Galactic Grav-Bike & Ion-Racing Championship
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3 mt-1">
              <span>Grav-Bike Racing Grand Prix League</span>
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl mt-1">
              Compete in high-velocity planetary death-races. Tune your repulsor coils, customize afterburners, trigger nitro overdrives, and set track records across the galaxy.
            </p>
          </div>

          {/* Sub-tabs */}
          <div className="flex gap-2 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800 self-start md:self-auto">
            <button
              onClick={() => { playUiClick(); setActiveTab('tracks'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'tracks' ? 'bg-amber-500 text-zinc-950 shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Flag className="w-4 h-4" /> Planetary Circuits
            </button>
            <button
              onClick={() => { playUiClick(); setActiveTab('garage'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'garage' ? 'bg-cyan-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Wrench className="w-4 h-4" /> Grav-Bike Tuning Garage
            </button>
            <button
              onClick={() => { playUiClick(); setActiveTab('race'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'race' ? 'bg-rose-600 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Gauge className="w-4 h-4" /> Live Race Cockpit
            </button>
          </div>
        </div>

        {/* Tab 1: Planetary Circuits */}
        {activeTab === 'tracks' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {circuits.map(circuit => (
              <motion.div
                key={circuit.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-amber-500/40 transition shadow-xl space-y-4 relative overflow-hidden"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase">
                      {circuit.difficulty} • {circuit.planet}
                    </span>
                    <h3 className="font-bold text-white text-lg mt-1">{circuit.name}</h3>
                  </div>
                  <div className="text-right font-mono text-emerald-400 font-bold text-sm">
                    Prize: +{circuit.firstPrizeCredits.toLocaleString()} Ᵽ
                  </div>
                </div>

                <p className="text-xs text-zinc-300">{circuit.trackDescription}</p>

                <div className="grid grid-cols-2 gap-2 text-xs bg-zinc-950 p-3 rounded-xl border border-zinc-800 font-mono">
                  <div>Length: <strong>{circuit.lengthKm} KM</strong></div>
                  <div>Record: <strong className="text-amber-400">{circuit.recordTimeSeconds}s</strong> ({circuit.recordHolder})</div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-zinc-800">
                  <span className="text-xs text-zinc-400">Entry Fee: <strong className="text-white">{circuit.entryFee.toLocaleString()} Ᵽ</strong></span>
                  <button
                    onClick={() => startRace(circuit)}
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs shadow-lg transition"
                  >
                    Enter Championship Time Trial
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Tab 2: Live Race Simulator Cockpit */}
        {activeTab === 'race' && (
          <div className="p-6 rounded-3xl bg-zinc-950 border border-amber-500/30 shadow-2xl space-y-6">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                  LIVE CIRCUIT // {selectedCircuit.name}
                </span>
                <h2 className="text-2xl font-black text-white mt-1">{bike.name} ({bike.chassisModel})</h2>
              </div>

              {/* Stopwatch */}
              <div className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800 text-right">
                <div className="text-[10px] text-zinc-500 uppercase font-bold">Elapsed Time</div>
                <div className="text-2xl font-black font-mono text-amber-400">{raceTime.toFixed(2)}s</div>
              </div>
            </div>

            {/* Gauges Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1">
                <div className="text-xs text-zinc-400 uppercase font-bold">Velocity</div>
                <div className="text-3xl font-black font-mono text-cyan-400">{currentSpeed} <span className="text-xs text-zinc-500">KM/H</span></div>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1">
                <div className="text-xs text-zinc-400 uppercase font-bold">Circuit Progress</div>
                <div className="text-3xl font-black font-mono text-emerald-400">{Math.round(raceProgress)}%</div>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1">
                <div className="text-xs text-zinc-400 uppercase font-bold flex items-center justify-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-rose-400" /> Turbine Heat
                </div>
                <div className={`text-3xl font-black font-mono ${engineHeat > 75 ? 'text-rose-500 animate-pulse' : 'text-amber-400'}`}>
                  {engineHeat}%
                </div>
              </div>
            </div>

            {/* Track Progress Bar */}
            <div className="space-y-1">
              <div className="h-4 w-full bg-zinc-900 rounded-full overflow-hidden p-0.5 border border-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-cyan-400 transition-all duration-100"
                  style={{ width: `${raceProgress}%` }}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-4 pt-4">
              {isRacing ? (
                <button
                  onClick={triggerNitro}
                  disabled={nitroActive || engineHeat > 85}
                  className="px-8 py-3.5 bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black rounded-2xl text-sm shadow-xl flex items-center gap-2 transition active:scale-95 disabled:opacity-50"
                >
                  <Flame className="w-5 h-5 animate-bounce" /> {nitroActive ? 'NITRO ENGAGED!' : 'TRIGGER NITRO OVERDRIVE'}
                </button>
              ) : (
                <button
                  onClick={() => startRace(selectedCircuit)}
                  className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black rounded-2xl text-sm shadow-xl flex items-center gap-2 transition"
                >
                  <Play className="w-5 h-5" /> Launch Next Trial
                </button>
              )}
            </div>

            {/* Race Result Modal */}
            <AnimatePresence>
              {raceResult && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`p-6 rounded-2xl border text-center space-y-3 ${
                    raceResult.won
                      ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-100'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-200'
                  }`}
                >
                  <Trophy className="w-10 h-10 mx-auto text-amber-400 animate-bounce" />
                  <h3 className="text-xl font-bold">
                    {raceResult.won ? 'NEW TRACK RECORD & GRAND PRIX CHAMPION!' : 'CIRCUIT TIME TRIAL COMPLETED'}
                  </h3>
                  <p className="text-xs text-zinc-300">
                    Final Time: <strong>{raceResult.finalTime}s</strong> • Prize: <strong className="text-amber-400">+{raceResult.creditsWon.toLocaleString()} Ᵽ</strong>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Live Comm Log */}
            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 font-mono text-xs space-y-1 text-zinc-400 max-h-36 overflow-y-auto">
              {raceLog.map((log, i) => (
                <div key={i} className="text-cyan-300">{log}</div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Swoop Tuning Garage */}
        {activeTab === 'garage' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { key: 'repulsorCoilsLevel' as const, name: 'Repulsorlift Coils', desc: 'Increases top speed by +45 km/h per tier.' },
              { key: 'afterburnerLevel' as const, name: 'Afterburner Boosters', desc: 'Boosts nitro burst acceleration duration.' },
              { key: 'gyroSteeringLevel' as const, name: 'Gyro Cornering Thrusters', desc: 'Reduces deceleration penalty through sharp switchbacks.' },
              { key: 'hullPlatingLevel' as const, name: 'Reinforced Hull Plating', desc: 'Prevents damage and spin-outs on obstacle collisions.' },
              { key: 'coolingTurbineLevel' as const, name: 'Turbine Coolants', desc: 'Lowers baseline engine heat generation during nitro.' }
            ].map(part => {
              const currentLvl = bike[part.key] as number;
              const cost = (currentLvl + 1) * 8000;

              return (
                <div key={part.key} className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-lg space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                        Tier {currentLvl}
                      </span>
                      <h3 className="font-bold text-white text-base mt-1">{part.name}</h3>
                    </div>
                    <Wrench className="w-5 h-5 text-cyan-400" />
                  </div>

                  <p className="text-xs text-zinc-400">{part.desc}</p>

                  <button
                    onClick={() => handleUpgradePart(part.key)}
                    disabled={(activeCharacter?.credits || 0) < cost}
                    className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs shadow-lg transition disabled:opacity-40"
                  >
                    Upgrade Part ({cost.toLocaleString()} Ᵽ)
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
