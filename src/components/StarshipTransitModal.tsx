import React, { useState } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, increment, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { Ship } from '../types';
import { GALAXY_PLANETS } from '../data/galaxyData';
import { Compass, Navigation, Fuel, Zap, Shield, AlertTriangle, X, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTerminalSfx } from '../lib/terminalAudio';
import { playLaserSound, playExplosionSound, playUiClick, playCreditChime } from '../lib/audio';

interface StarshipTransitModalProps {
  destinationPlanet: string;
  isOpen: boolean;
  onClose: () => void;
  onArrival?: () => void;
}

export default function StarshipTransitModal({
  destinationPlanet,
  isOpen,
  onClose,
  onArrival
}: StarshipTransitModalProps) {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [activeShip, setActiveShip] = useState<Ship | null>(null);
  const [isJumping, setIsJumping] = useState(false);
  const [jumpProgress, setJumpProgress] = useState(0);
  const [jumpStatus, setJumpStatus] = useState('Standby for Astrogation calculation');
  const [jumpSuccess, setJumpSuccess] = useState(false);
  const [loadingShip, setLoadingShip] = useState(true);

  React.useEffect(() => {
    if (!isOpen || !activeCharacter) return;
    const fetchShip = async () => {
      setLoadingShip(true);
      try {
        const db = getDb();
        const shipQ = query(collection(db, 'ships'), where('characterId', '==', activeCharacter.id));
        const snap = await getDocs(shipQ);
        if (!snap.empty) {
          setActiveShip({ id: snap.docs[0].id, ...snap.docs[0].data() } as Ship);
        } else {
          setActiveShip(null);
        }
      } catch (err) {
        console.warn("Could not load ship for transit", err);
      } finally {
        setLoadingShip(false);
      }
    };
    fetchShip();
    setIsJumping(false);
    setJumpProgress(0);
    setJumpSuccess(false);
  }, [isOpen, activeCharacter]);

  if (!isOpen || !activeCharacter) return null;

  const currentPlanet = activeCharacter.currentPlanet || 'Aethelgard Prime';
  const destInfo = GALAXY_PLANETS.find(p => p.name.toLowerCase() === destinationPlanet.toLowerCase()) || {
    name: destinationPlanet,
    sector: 'Outer Rim',
    fuelRequired: 20
  };

  const fuelCost = destInfo.fuelRequired || 20;
  const currentFuel = activeShip?.fuelCoaxium ?? 100;
  const hasEnoughFuel = currentFuel >= fuelCost;

  const handleInitiateJump = () => {
    if (!hasEnoughFuel) {
      alert(`Insufficient Hyperflux fuel! You need ${fuelCost}% fuel to reach ${destinationPlanet}. Current fuel: ${currentFuel}%.`);
      return;
    }

    playTerminalSfx('confirm');
    setIsJumping(true);
    setJumpProgress(0);
    setJumpStatus('Spooling hyperdrive motivator & aligning coordinates...');

    const interval = setInterval(() => {
      setJumpProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          completeHyperspaceArrival();
          return 100;
        }
        if (prev === 25) {
          setJumpStatus('Entering hyperspace tunnel (Class 1.0 Vector)...');
          playLaserSound();
        }
        if (prev === 60) setJumpStatus('Cruising hyperlane corridors safely past stellar gravity wells...');
        if (prev === 85) setJumpStatus(`Decelerating into real-space orbit of ${destinationPlanet}...`);
        return prev + 15;
      });
    }, 400);
  };

  const completeHyperspaceArrival = async () => {
    try {
      const db = getDb();
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        currentPlanet: destinationPlanet,
        'stats.jumpsCompleted': increment(1)
      });

      if (activeShip) {
        const newFuel = Math.max(0, (activeShip.fuelCoaxium ?? 100) - fuelCost);
        await updateDoc(doc(db, 'ships', activeShip.id), {
          fuelCoaxium: newFuel
        });
        setActiveShip(prev => prev ? { ...prev, fuelCoaxium: newFuel } : null);
      }

      await updateActiveCharacter({
        currentPlanet: destinationPlanet
      });

      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: `Hyperspace Arrival: ${destinationPlanet}`,
        entryType: 'Travel Log',
        planetOrSector: destInfo.sector || 'Galactic Space',
        content: `Navicomputer calculations executed. Successfully docked at ${destinationPlanet}. Consumed ${fuelCost}% Hyperflux reserves.`,
        classification: 'Unclassified',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      playTerminalSfx('success');
      playCreditChime();
      setJumpSuccess(true);
      setJumpStatus(`Orbital Insertion Complete: Welcomed to ${destinationPlanet}.`);

      setTimeout(() => {
        if (onArrival) onArrival();
        onClose();
      }, 1200);

    } catch (err) {
      console.error('Error completing hyperspace jump:', err);
      setIsJumping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-xl bg-slate-900 border border-cyan-500/40 rounded-xl shadow-2xl overflow-hidden text-slate-100"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-500/30 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <Navigation className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-cyan-300 font-mono tracking-wide">
                STARSHIP HYPERSPACE TRANSIT
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Authoritative Astrogation & Navigation Matrix
              </p>
            </div>
          </div>
          {!isJumping && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5">
          {/* Location Vector Route Box */}
          <div className="grid grid-cols-3 items-center gap-3 p-4 rounded-lg bg-slate-950/60 border border-slate-800">
            <div className="text-center">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Current Origin</span>
              <p className="text-sm font-bold text-amber-400 font-mono mt-0.5">{currentPlanet}</p>
              <span className="text-[10px] text-emerald-400 font-mono">DOCKED</span>
            </div>

            <div className="flex flex-col items-center justify-center">
              <span className="text-[9px] text-cyan-400 font-mono tracking-wider">HYPERLANE</span>
              <div className="w-full flex items-center my-1">
                <div className="h-[2px] flex-1 bg-cyan-500/40" />
                <ArrowRight className="w-4 h-4 text-cyan-400 mx-1 animate-pulse" />
                <div className="h-[2px] flex-1 bg-cyan-500/40" />
              </div>
              <span className="text-[10px] text-slate-400 font-mono">{fuelCost}% Hyperflux</span>
            </div>

            <div className="text-center">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Destination</span>
              <p className="text-sm font-bold text-cyan-400 font-mono mt-0.5">{destinationPlanet}</p>
              <span className="text-[10px] text-cyan-500/80 font-mono">{destInfo.sector || 'Galactic Space'}</span>
            </div>
          </div>

          {/* Starship Status */}
          <div className="p-4 rounded-lg bg-slate-950/40 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400">Registered Vessel:</span>
              <span className="text-xs font-mono font-bold text-white">
                {activeShip ? `${activeShip.name} (${activeShip.model})` : 'Personal Light Shuttle (Standard)'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Fuel className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-mono text-slate-300">Hyperflux Fuel Reserve:</span>
              </div>
              <span className={`text-xs font-mono font-bold ${currentFuel < fuelCost ? 'text-red-400' : 'text-emerald-400'}`}>
                {currentFuel}% Available / {fuelCost}% Required
              </span>
            </div>

            {/* Fuel Bar */}
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${currentFuel < fuelCost ? 'bg-red-500' : 'bg-gradient-to-r from-amber-500 to-cyan-400'}`}
                style={{ width: `${Math.min(100, currentFuel)}%` }}
              />
            </div>
          </div>

          {/* Jump Animation / Progress Bar */}
          {isJumping && (
            <div className="space-y-3 p-4 rounded-lg bg-slate-950 border border-cyan-500/50">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-400 animate-pulse">{jumpStatus}</span>
                <span className="font-bold text-cyan-300">{jumpProgress}%</span>
              </div>
              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-cyan-500/40 p-[1px]">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${jumpProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Jump Complete Banner */}
          {jumpSuccess && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs font-mono">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
              <span>Real-space transition successful. You have arrived at {destinationPlanet}!</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            {!isJumping && (
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-white transition"
              >
                Abort Jump
              </button>
            )}

            {!jumpSuccess && (
              <button
                onClick={handleInitiateJump}
                disabled={isJumping || !hasEnoughFuel}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition shadow-lg ${
                  !hasEnoughFuel
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    : isJumping
                    ? 'bg-cyan-900/60 text-cyan-300 cursor-wait border border-cyan-500/40 animate-pulse'
                    : 'bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-400 shadow-cyan-500/20'
                }`}
              >
                <Zap className="w-4 h-4" />
                {isJumping ? 'Hyperspace Transit Active...' : `Engage Hyperspace to ${destinationPlanet}`}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
