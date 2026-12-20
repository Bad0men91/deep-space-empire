import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { Sparkles, Shield, Swords, RefreshCw, Trophy, Zap, AlertCircle, Coins, Eye, Check, Flame } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';

export interface HoloPiece {
  id: string;
  name: string;
  side: 'player' | 'ai';
  species: string;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  range: number;
  icon: string;
  specialName: string;
  specialDesc: string;
  specialCooldown: number;
  currentCooldown: number;
  angle: number; // In degrees on circular table (0 - 360)
  radiusPercent: number; // Distance from center in percentage (20% inner, 36% outer)
}

const INITIAL_PIECES: HoloPiece[] = [
  // Player Holomonsters (Bottom/Left half: 120° to 240°)
  {
    id: 'p_savrip',
    name: 'Mantellian Savrip',
    side: 'player',
    species: 'Savrip',
    hp: 52,
    maxHp: 52,
    attack: 17,
    defense: 7,
    range: 1,
    icon: '🦍',
    specialName: 'Seismic Slam',
    specialDesc: 'Deals 24-30 blunt holo-damage and staggers target defense.',
    specialCooldown: 2,
    currentCooldown: 0,
    angle: 140,
    radiusPercent: 36
  },
  {
    id: 'p_klorslug',
    name: "K'lor'slug",
    side: 'player',
    species: "K'lor'slug",
    hp: 34,
    maxHp: 34,
    attack: 19,
    defense: 3,
    range: 2,
    icon: '🐛',
    specialName: 'Neurotoxin Spit',
    specialDesc: 'Long-range venom stream ignoring 50% enemy armor.',
    specialCooldown: 2,
    currentCooldown: 0,
    angle: 180,
    radiusPercent: 36
  },
  {
    id: 'p_ghhhk',
    name: 'Ghhhk',
    side: 'player',
    species: 'Ghhhk',
    hp: 42,
    maxHp: 42,
    attack: 14,
    defense: 9,
    range: 1,
    icon: '🐸',
    specialName: 'Disruptive Screech',
    specialDesc: 'Emits a sonic scream dealing 15 damage and boosting self defense.',
    specialCooldown: 3,
    currentCooldown: 0,
    angle: 220,
    radiusPercent: 36
  },
  {
    id: 'p_monnok',
    name: 'Monnok',
    side: 'player',
    species: 'Monnok',
    hp: 38,
    maxHp: 38,
    attack: 21,
    defense: 4,
    range: 1,
    icon: '🦎',
    specialName: 'Leaping Ambush',
    specialDesc: 'Leaps from shadows for critical 28 damage.',
    specialCooldown: 2,
    currentCooldown: 0,
    angle: 180,
    radiusPercent: 20
  },

  // AI Holomonsters (Top/Right half: 300° to 60°)
  {
    id: 'ai_grimtaash',
    name: 'Grimtaash the Molator',
    side: 'ai',
    species: 'Grimtaash',
    hp: 48,
    maxHp: 48,
    attack: 18,
    defense: 5,
    range: 1,
    icon: '🐲',
    specialName: 'Shadow Breath',
    specialDesc: 'Mythical phantom flame blast.',
    specialCooldown: 2,
    currentCooldown: 0,
    angle: 320,
    radiusPercent: 36
  },
  {
    id: 'ai_houjix',
    name: 'Houjix',
    side: 'ai',
    species: 'Houjix',
    hp: 44,
    maxHp: 44,
    attack: 16,
    defense: 8,
    range: 1,
    icon: '🐺',
    specialName: 'Crushing Jaws',
    specialDesc: 'Fierce armored snap.',
    specialCooldown: 2,
    currentCooldown: 0,
    angle: 0,
    radiusPercent: 36
  },
  {
    id: 'ai_kintan',
    name: 'Kintan Strider',
    side: 'ai',
    species: 'Kintan',
    hp: 46,
    maxHp: 46,
    attack: 20,
    defense: 4,
    range: 1,
    icon: '👹',
    specialName: 'Club Smasher',
    specialDesc: 'Heavy crushing club blow.',
    specialCooldown: 2,
    currentCooldown: 0,
    angle: 40,
    radiusPercent: 36
  },
  {
    id: 'ai_ngok',
    name: "Ng'ok War Beast",
    side: 'ai',
    species: "Ng'ok",
    hp: 36,
    maxHp: 36,
    attack: 19,
    defense: 4,
    range: 2,
    icon: '🦂',
    specialName: 'Venom Blade Tail',
    specialDesc: 'Razor barb piercing strike.',
    specialCooldown: 2,
    currentCooldown: 0,
    angle: 0,
    radiusPercent: 20
  }
];

export default function DejarikBoard() {
  const { activeCharacter } = useCharacter();
  const [pieces, setPieces] = useState<HoloPiece[]>(INITIAL_PIECES);
  const [selectedPieceId, setSelectedPieceId] = useState<string>('p_savrip');
  const [betStake, setBetStake] = useState<number>(200);
  const [matchStarted, setMatchStarted] = useState<boolean>(false);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [winner, setWinner] = useState<'player' | 'ai' | null>(null);
  const [floatingDamage, setFloatingDamage] = useState<{ id: string; text: string; isCrit: boolean } | null>(null);
  
  const [combatLog, setCombatLog] = useState<Array<{ id: string; text: string; type: 'player' | 'ai' | 'system' | 'victory' | 'defeat' }>>([
    { id: '1', text: 'Millennium Holo-Chess Holographic Holotable online. Select stakes and start match.', type: 'system' }
  ]);

  const selectedPiece = pieces.find(p => p.id === selectedPieceId) || pieces.find(p => p.side === 'player' && p.hp > 0);

  const resetGame = (newStake = betStake) => {
    playTerminalSfx('confirm');
    setPieces(INITIAL_PIECES.map(p => ({ ...p, hp: p.maxHp, currentCooldown: 0 })));
    setSelectedPieceId('p_savrip');
    setWinner(null);
    setMatchStarted(true);
    setIsAiThinking(false);
    setCombatLog([
      { id: Date.now().toString(), text: `New Holo-Chess Match initialized. Stake placed: ${newStake} Credits. Command your holomonsters!`, type: 'system' }
    ]);
  };

  const handlePieceClick = (piece: HoloPiece) => {
    if (winner || isAiThinking) return;

    if (piece.side === 'player') {
      if (piece.hp > 0) {
        playTerminalSfx('select');
        setSelectedPieceId(piece.id);
      }
    } else {
      // Clicked on AI piece -> If an active player piece is selected, attack this AI piece!
      if (selectedPiece && selectedPiece.hp > 0 && piece.hp > 0) {
        executePlayerAction(selectedPiece, piece, false);
      }
    }
  };

  const executePlayerAction = async (attacker: HoloPiece, target: HoloPiece, isSpecial = false) => {
    if (attacker.hp <= 0 || target.hp <= 0 || isAiThinking || winner) return;

    playTerminalSfx('click');

    let rawDamage = 0;
    let isCrit = false;
    let attackLogText = '';

    if (isSpecial) {
      if (attacker.currentCooldown > 0) {
        alert(`${attacker.specialName} is on cooldown for ${attacker.currentCooldown} more turn(s)!`);
        return;
      }
      playTerminalSfx('reward');
      rawDamage = Math.max(14, Math.floor(attacker.attack * 1.5) + Math.floor(Math.random() * 8) - Math.floor(target.defense * 0.5));
      isCrit = true;
      attackLogText = `🌟 ${attacker.name} unleashes [${attacker.specialName}] on ${target.name} for ${rawDamage} CRITICAL damage!`;
    } else {
      rawDamage = Math.max(6, attacker.attack + Math.floor(Math.random() * 7) - target.defense);
      attackLogText = `⚔️ ${attacker.name} strikes ${target.name} for ${rawDamage} holo-damage!`;
    }

    const nextTargetHp = Math.max(0, target.hp - rawDamage);

    setFloatingDamage({ id: target.id, text: `-${rawDamage}`, isCrit });
    setTimeout(() => setFloatingDamage(null), 1200);

    const updatedPieces = pieces.map(p => {
      if (p.id === target.id) {
        return { ...p, hp: nextTargetHp };
      }
      if (p.id === attacker.id) {
        return { ...p, currentCooldown: isSpecial ? attacker.specialCooldown : Math.max(0, p.currentCooldown - 1) };
      }
      return p;
    });

    const newLogs = [
      { id: Date.now().toString(), text: attackLogText, type: 'player' as const },
      ...combatLog
    ];

    if (nextTargetHp === 0) {
      newLogs.unshift({
        id: (Date.now() + 1).toString(),
        text: `💥 ${target.name} disintegrated into blue plasma vapor!`,
        type: 'player'
      });
    }

    setPieces(updatedPieces);
    setCombatLog(newLogs);

    // Check Player Victory
    const aliveAi = updatedPieces.filter(p => p.side === 'ai' && p.hp > 0);
    if (aliveAi.length === 0) {
      handleMatchEnd('player', updatedPieces, newLogs);
      return;
    }

    // Trigger AI Turn
    setIsAiThinking(true);
    setTimeout(() => {
      executeAiTurn(updatedPieces, newLogs);
    }, 900);
  };

  const executeAiTurn = (currentPieces: HoloPiece[], currentLogs: typeof combatLog) => {
    const aliveAi = currentPieces.filter(p => p.side === 'ai' && p.hp > 0);
    const alivePlayers = currentPieces.filter(p => p.side === 'player' && p.hp > 0);

    if (aliveAi.length === 0 || alivePlayers.length === 0) {
      setIsAiThinking(false);
      return;
    }

    // Pick an active AI creature & a target player creature
    const aiAttacker = aliveAi[Math.floor(Math.random() * aliveAi.length)];
    const playerTarget = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];

    const useSpecial = aiAttacker.currentCooldown === 0 && Math.random() > 0.45;
    let aiDamage = 0;
    let logMsg = '';

    if (useSpecial) {
      aiDamage = Math.max(12, Math.floor(aiAttacker.attack * 1.4) + Math.floor(Math.random() * 6) - Math.floor(playerTarget.defense * 0.5));
      logMsg = `🚨 Opponent's ${aiAttacker.name} uses [${aiAttacker.specialName}] on your ${playerTarget.name} for ${aiDamage} critical damage!`;
      playTerminalSfx('error');
    } else {
      aiDamage = Math.max(5, aiAttacker.attack + Math.floor(Math.random() * 6) - playerTarget.defense);
      logMsg = `⚠️ ${aiAttacker.name} lunges at your ${playerTarget.name} dealing ${aiDamage} damage.`;
      playTerminalSfx('click');
    }

    const nextPlayerHp = Math.max(0, playerTarget.hp - aiDamage);

    setFloatingDamage({ id: playerTarget.id, text: `-${aiDamage}`, isCrit: useSpecial });
    setTimeout(() => setFloatingDamage(null), 1200);

    const nextPieces = currentPieces.map(p => {
      if (p.id === playerTarget.id) {
        return { ...p, hp: nextPlayerHp };
      }
      if (p.id === aiAttacker.id) {
        return { ...p, currentCooldown: useSpecial ? aiAttacker.specialCooldown : Math.max(0, p.currentCooldown - 1) };
      }
      return p;
    });

    const updatedLogs = [
      { id: Date.now().toString(), text: logMsg, type: 'ai' as const },
      ...currentLogs
    ];

    if (nextPlayerHp === 0) {
      updatedLogs.unshift({
        id: (Date.now() + 1).toString(),
        text: `💀 Your ${playerTarget.name} was crushed and vanquished!`,
        type: 'ai'
      });
    }

    setPieces(nextPieces);
    setCombatLog(updatedLogs);
    setIsAiThinking(false);

    // Check AI Victory
    const remainingPlayers = nextPieces.filter(p => p.side === 'player' && p.hp > 0);
    if (remainingPlayers.length === 0) {
      handleMatchEnd('ai', nextPieces, updatedLogs);
    } else if (selectedPiece?.id === playerTarget.id && nextPlayerHp === 0) {
      // Auto-select next available player creature
      setSelectedPieceId(remainingPlayers[0].id);
    }
  };

  const handleMatchEnd = async (matchWinner: 'player' | 'ai', finalPieces: HoloPiece[], logs: typeof combatLog) => {
    setWinner(matchWinner);
    if (matchWinner === 'player') {
      playTerminalSfx('reward');
      const payout = betStake * 2;
      const victoryLog = {
        id: Date.now().toString(),
        text: `🏆 GRAND VICTORY! All opposing holomonsters vanquished! Payout: +${payout} Credits!`,
        type: 'victory' as const
      };
      setCombatLog([victoryLog, ...logs]);

      if (activeCharacter) {
        try {
          const db = getDb();
          await updateDoc(doc(db, 'characters', activeCharacter.id), {
            credits: increment(payout),
            'stats.dejarikWon': increment(1),
            'stats.dejarikPlayed': increment(1),
            'stats.casinoWon': increment(payout)
          });
        } catch (err) {
          console.error(err);
        }
      }
    } else {
      playTerminalSfx('error');
      const defeatLog = {
        id: Date.now().toString(),
        text: `❌ MATCH DEFEAT! All your holomonsters were crushed. Stake lost (-${betStake} cr).`,
        type: 'defeat' as const
      };
      setCombatLog([defeatLog, ...logs]);

      if (activeCharacter && betStake > 0) {
        try {
          const db = getDb();
          await updateDoc(doc(db, 'characters', activeCharacter.id), {
            credits: increment(-betStake),
            'stats.dejarikPlayed': increment(1),
            'stats.casinoSpent': increment(betStake)
          });
        } catch (err) {
          console.error(err);
        }
      }
    }
  };

  // Compute 2D coordinates on the circular arena from angle & radius
  const getPieceCoords = (angleDeg: number, radiusPercent: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    const x = 50 + radiusPercent * Math.cos(rad);
    const y = 50 + radiusPercent * Math.sin(rad);
    return { left: `${x}%`, top: `${y}%` };
  };

  return (
    <div className="glass-panel p-4 md:p-6 border-l-4 border-l-cyan-400 space-y-6">
      {/* Header & Stakes Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-400 font-bold mb-1">
            <Sparkles className="w-4 h-4 animate-spin-slow" />
            Millennium Holo-Chess &bull; Holographic Tactical Grid
          </div>
          <h2 className="text-xl md:text-2xl font-black uppercase text-white tracking-wider flex items-center gap-2">
            Circular Holo-Battle Matrix
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            Command legendary creatures across concentric sectors. Click your creature, then click an opponent to strike!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-black/50 border border-[var(--color-border)] px-3 py-1.5 rounded text-xs font-mono">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-[var(--color-text-muted)] uppercase">Stake:</span>
            <select
              value={betStake}
              onChange={e => setBetStake(Number(e.target.value))}
              disabled={matchStarted && !winner}
              className="bg-transparent text-amber-300 font-bold focus:outline-none cursor-pointer"
            >
              <option value={0} className="bg-slate-900 text-white">Practice (0 cr)</option>
              <option value={100} className="bg-slate-900 text-white">Cantina (100 cr)</option>
              <option value={250} className="bg-slate-900 text-white">High Stakes (250 cr)</option>
              <option value={500} className="bg-slate-900 text-white">High Roller (500 cr)</option>
              <option value={1000} className="bg-slate-900 text-white">Grand Vossian (1000 cr)</option>
            </select>
          </div>

          <button
            onClick={() => resetGame()}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-black text-xs uppercase tracking-wider rounded flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {winner ? 'Play Again' : 'Reset Table'}
          </button>
        </div>
      </div>

      {/* Main Grid: Circular Arena + Unit Dossier & Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* CIRCULAR DEJARIK ARENA (8 Cols on Desktop) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[460px] aspect-square rounded-full bg-gradient-to-b from-[#02131e] via-[#041d2e] to-black border-4 border-cyan-500/60 shadow-[0_0_40px_rgba(6,182,212,0.25)] p-4 select-none">
            {/* Concentric Holo Rings */}
            <div className="absolute inset-4 rounded-full border border-cyan-400/25 pointer-events-none" />
            <div className="absolute inset-16 rounded-full border border-cyan-400/35 pointer-events-none border-dashed" />
            <div className="absolute inset-28 rounded-full border border-cyan-400/45 pointer-events-none" />
            
            {/* Radial Sector Lines */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
              <div className="w-full h-0.5 bg-cyan-400" />
              <div className="absolute w-0.5 h-full bg-cyan-400" />
              <div className="absolute w-full h-0.5 bg-cyan-400 rotate-45" />
              <div className="absolute w-full h-0.5 bg-cyan-400 -rotate-45" />
            </div>

            {/* Central Holo Emitter Hub */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-cyan-950/90 border-2 border-cyan-400 flex flex-col items-center justify-center text-cyan-300 font-mono text-[9px] shadow-[0_0_20px_rgba(6,182,212,0.6)] z-10">
              <Zap className="w-4 h-4 text-cyan-300 animate-pulse mb-0.5" />
              <span>HOLO-CHESS</span>
            </div>

            {/* Sector Labels */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-red-400 uppercase tracking-widest bg-red-950/60 px-2 py-0.5 rounded border border-red-500/40">
              Enemy Sector (AI)
            </div>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/40">
              Player Sector (You)
            </div>

            {/* All 8 Holomonster Pieces on Radial Coordinates */}
            {pieces.map(piece => {
              const isSelected = selectedPieceId === piece.id;
              const isDead = piece.hp <= 0;
              const coords = getPieceCoords(piece.angle, piece.radiusPercent);
              const isTargetableEnemy = piece.side === 'ai' && !isDead && selectedPiece && selectedPiece.hp > 0;

              return (
                <div
                  key={piece.id}
                  style={{ left: coords.left, top: coords.top }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <button
                    onClick={() => handlePieceClick(piece)}
                    disabled={isDead || isAiThinking || !!winner}
                    title={`${piece.name} (${piece.hp}/${piece.maxHp} HP) - ATK: ${piece.attack}, DEF: ${piece.defense}`}
                    className={`relative p-2 rounded-xl transition-all flex flex-col items-center justify-center w-20 h-20 md:w-22 md:h-22 ${
                      isDead
                        ? 'opacity-20 grayscale border border-slate-800 bg-black/60 cursor-not-allowed scale-90'
                        : isSelected
                        ? 'ring-4 ring-cyan-300 border-2 border-white bg-cyan-900/90 scale-110 shadow-[0_0_25px_rgba(6,182,212,0.8)] z-30'
                        : isTargetableEnemy
                        ? 'border-2 border-red-500/80 bg-red-950/70 hover:scale-110 hover:border-red-400 animate-pulse cursor-crosshair'
                        : piece.side === 'player'
                        ? 'border-2 border-emerald-500/80 bg-emerald-950/70 hover:scale-105 hover:border-emerald-400 cursor-pointer'
                        : 'border-2 border-red-500/60 bg-red-950/60 hover:scale-105 cursor-pointer'
                    }`}
                  >
                    {/* Status badges */}
                    {isSelected && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[8px] font-black uppercase tracking-wider bg-cyan-400 text-black px-1.5 py-0.2 rounded-full font-mono">
                        Active
                      </span>
                    )}

                    {/* Icon */}
                    <span className="text-xl md:text-2xl drop-shadow-md">{piece.icon}</span>
                    
                    {/* Short Name */}
                    <span className="text-[9px] font-bold text-white uppercase text-center mt-0.5 truncate max-w-full font-mono">
                      {piece.species}
                    </span>

                    {/* HP Bar */}
                    {!isDead && (
                      <div className="w-full bg-black/80 h-1.5 rounded-full mt-1 overflow-hidden border border-slate-700">
                        <div
                          className={`h-full transition-all duration-300 ${
                            piece.side === 'player' ? 'bg-emerald-400' : 'bg-red-400'
                          }`}
                          style={{ width: `${(piece.hp / piece.maxHp) * 100}%` }}
                        />
                      </div>
                    )}
                    <span className="text-[8px] font-mono text-cyan-200 mt-0.5">
                      {piece.hp}/{piece.maxHp}
                    </span>
                  </button>

                  {/* Floating Damage Text Popup */}
                  {floatingDamage && floatingDamage.id === piece.id && (
                    <div
                      className={`absolute -top-4 left-1/2 -translate-x-1/2 text-sm md:text-base font-black font-mono animate-bounce z-40 ${
                        floatingDamage.isCrit ? 'text-amber-300 drop-shadow-[0_0_8px_#f59e0b]' : 'text-red-400'
                      }`}
                    >
                      {floatingDamage.text}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Turn Indicator Banner */}
          <div className="mt-4 flex items-center justify-center gap-3">
            {winner ? (
              <div
                className={`px-6 py-2 rounded-full font-black uppercase tracking-widest text-xs flex items-center gap-2 ${
                  winner === 'player'
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/40 animate-pulse'
                    : 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                }`}
              >
                <Trophy className="w-4 h-4" />
                {winner === 'player' ? `VICTORY! Won +${betStake * 2} Credits` : 'DEFEAT! Table Wiped'}
              </div>
            ) : isAiThinking ? (
              <div className="px-5 py-1.5 rounded-full bg-red-950 border border-red-500/50 text-red-300 font-mono text-xs uppercase tracking-wider flex items-center gap-2 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-red-400" />
                Opponent Holo-AI Calculating Tactical Attack...
              </div>
            ) : (
              <div className="px-5 py-1.5 rounded-full bg-cyan-950 border border-cyan-400/50 text-cyan-300 font-mono text-xs uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Your Command: Select creature or click enemy to strike
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: DOSSIER & TACTICAL FEED (5 Cols on Desktop) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Selected Unit Dossier & Action Controls */}
          {selectedPiece && (
            <div className="glass-panel p-4 border border-[var(--color-border)] rounded-lg space-y-3 bg-black/60">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl p-1 bg-cyan-950 border border-cyan-500/40 rounded-lg">
                    {selectedPiece.icon}
                  </span>
                  <div>
                    <div className="text-xs uppercase font-bold text-white flex items-center gap-1.5">
                      {selectedPiece.name}
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                        selectedPiece.side === 'player' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-red-950 text-red-300 border border-red-500/40'
                      }`}>
                        {selectedPiece.side === 'player' ? 'Your Piece' : 'Opponent Piece'}
                      </span>
                    </div>
                    <div className="text-[10px] text-[var(--color-text-muted)] font-mono">
                      Health: {selectedPiece.hp} / {selectedPiece.maxHp} HP
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono text-xs">
                  <div className="text-red-400 font-bold">ATK: {selectedPiece.attack}</div>
                  <div className="text-blue-400">DEF: {selectedPiece.defense}</div>
                </div>
              </div>

              {/* Special Ability Card */}
              <div className="p-2.5 bg-black/40 border border-cyan-500/30 rounded text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    {selectedPiece.specialName}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--color-text-muted)]">
                    {selectedPiece.currentCooldown === 0 ? (
                      <span className="text-emerald-400 font-bold">READY</span>
                    ) : (
                      <span className="text-amber-400">CD: {selectedPiece.currentCooldown} turns</span>
                    )}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-tight">
                  {selectedPiece.specialDesc}
                </p>
              </div>

              {/* Quick Actions (Attack Lowest AI / Special Attack) */}
              {selectedPiece.side === 'player' && selectedPiece.hp > 0 && !winner && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {/* Basic Attack target */}
                  <button
                    onClick={() => {
                      const firstAi = pieces.find(p => p.side === 'ai' && p.hp > 0);
                      if (firstAi) executePlayerAction(selectedPiece, firstAi, false);
                    }}
                    disabled={isAiThinking}
                    className="py-2 px-3 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-wider text-xs rounded flex items-center justify-center gap-1.5 shadow transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Strike Target
                  </button>

                  {/* Special Attack */}
                  <button
                    onClick={() => {
                      const firstAi = pieces.find(p => p.side === 'ai' && p.hp > 0);
                      if (firstAi) executePlayerAction(selectedPiece, firstAi, true);
                    }}
                    disabled={isAiThinking || selectedPiece.currentCooldown > 0}
                    className="py-2 px-3 bg-amber-500 hover:bg-amber-400 text-black font-bold uppercase tracking-wider text-xs rounded flex items-center justify-center gap-1.5 shadow transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    Special Ability
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tactical Combat Feed */}
          <div className="glass-panel p-4 border border-[var(--color-border)] rounded-lg space-y-2 bg-black/60">
            <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold flex items-center justify-between border-b border-[var(--color-border)] pb-1.5">
              <span>Tactical Holo-Log</span>
              <span className="text-[10px] font-mono text-cyan-300">Active Feed</span>
            </div>

            <div className="h-48 overflow-y-auto space-y-1.5 font-mono text-xs pr-1">
              {combatLog.map(log => (
                <div
                  key={log.id}
                  className={`p-2 rounded border text-xs leading-relaxed ${
                    log.type === 'victory'
                      ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-bold'
                      : log.type === 'defeat'
                      ? 'bg-red-950/80 border-red-500 text-red-200 font-bold'
                      : log.type === 'player'
                      ? 'bg-cyan-950/50 border-cyan-800/60 text-cyan-200'
                      : log.type === 'ai'
                      ? 'bg-red-950/40 border-red-800/50 text-red-200'
                      : 'bg-black/50 border-slate-800 text-slate-300'
                  }`}
                >
                  {log.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
