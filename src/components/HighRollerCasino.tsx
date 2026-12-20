import React, { useState } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, increment, collection, addDoc } from 'firebase/firestore';
import { CasinoTournament, SabaccCard, SabaccPlayerState } from '../types';
import { 
  Dices, 
  Coins, 
  Trophy, 
  ShieldAlert, 
  Sparkles, 
  Lock, 
  Unlock, 
  RefreshCw, 
  Flame, 
  Crown, 
  User, 
  Cpu, 
  CheckCircle2, 
  AlertCircle,
  Gem,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTerminalSfx } from '../lib/terminalAudio';
import { playUiClick, playCreditChime, playLaserSound, playUpgradeFanfare } from '../lib/audio';

const HIGH_ROLLER_TOURNAMENTS: CasinoTournament[] = [
  {
    id: 'canto_bight_grand',
    title: 'Gilded Spire Sovereign Invitational',
    gameType: 'Valkorian Spike Starfall',
    location: 'Gilded Spire (Aurelia Prime)',
    venueName: 'The Royal Grand Casino & Sky Lounge',
    entryFee: 15000,
    prizePool: 75000,
    rareWagerItemName: 'Polished Starcore Core & Luxury Yacht Deed',
    difficulty: 'High Roller',
    rounds: 3,
    description: 'The highest-stakes Starfall table in the galaxy. High-ranking Imperial moguls and galactic royalty wager fortunes.',
    dealerName: 'Baron Von Valo',
    dealerPersonality: 'Calculated, haughty, and rarely folds on positive pairs.',
    status: 'available'
  },
  {
    id: 'cloud_city_sabacc',
    title: 'Sky Spire Aeros Cloud Open Championship',
    gameType: 'Valkorian Spike Starfall',
    location: 'Sky Spire (Aeros Cloud)',
    venueName: 'Coronet Suite Promenade',
    entryFee: 8000,
    prizePool: 38000,
    rareWagerItemName: 'Helion Gas Extraction Rights Slip',
    difficulty: 'Professional',
    rounds: 3,
    description: 'A legendary contest where smugglers and barons put custom pulse weapons and starship deeds on the felt.',
    dealerName: 'Lady Lando-Cal',
    dealerPersonality: 'Charismatic, quick to spot a bluff, loves high-stakes showdowns.',
    status: 'available'
  },
  {
    id: 'nar_shaddaa_pazaak',
    title: 'Smuggler\'s Moon Underground Vortex 20 Ring',
    gameType: 'Vortex 20 High Stakes',
    location: 'Neon Spire',
    venueName: 'Red Light Sector Pit',
    entryFee: 5000,
    prizePool: 25000,
    rareWagerItemName: 'Slicer Bypass Module Mk IV',
    difficulty: 'Underworld Legend',
    rounds: 3,
    description: 'No rules, hidden sideboards, and heavy pulse weapons under the table. Match 20 without busting.',
    dealerName: 'Krag The Vossian\'s Enforcer',
    dealerPersonality: 'Aggressive, calculates card probability down to the decimal.',
    status: 'available'
  }
];

function generateTournamentSabaccDeck(): SabaccCard[] {
  const deck: SabaccCard[] = [];
  for (let i = 1; i <= 10; i++) {
    deck.push({ id: `pos_${i}_a`, value: i, suit: 'Positive', name: `+${i} Staves` });
    deck.push({ id: `pos_${i}_b`, value: i, suit: 'Positive', name: `+${i} Sabres` });
    deck.push({ id: `neg_${i}_a`, value: -i, suit: 'Negative', name: `-${i} Flasks` });
    deck.push({ id: `neg_${i}_b`, value: -i, suit: 'Negative', name: `-${i} Coins` });
  }
  deck.push({ id: 'face_12', value: 12, suit: 'Positive', name: '+12 Commander' });
  deck.push({ id: 'face_neg12', value: -12, suit: 'Negative', name: '-12 Commander' });
  deck.push({ id: 'face_15', value: 15, suit: 'Positive', name: '+15 Ace' });
  deck.push({ id: 'face_neg15', value: -15, suit: 'Negative', name: '-15 Ace' });
  deck.push({ id: 'sylop_1', value: 0, suit: 'Eclipse Wild', name: 'The Eclipse Wild', isSylop: true });
  deck.push({ id: 'sylop_2', value: 0, suit: 'Eclipse Wild', name: 'The Eclipse Wild', isSylop: true });
  return deck.sort(() => Math.random() - 0.5);
}

export default function HighRollerCasino() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [activeTab, setActiveTab] = useState<'tournaments' | 'active_table' | 'pazaak_table' | 'leaderboard'>('tournaments');
  const [selectedTournament, setSelectedTournament] = useState<CasinoTournament | null>(null);

  // Sabacc Game State
  const [deck, setDeck] = useState<SabaccCard[]>([]);
  const [playerHand, setPlayerHand] = useState<SabaccCard[]>([]);
  const [lockedCardIds, setLockedCardIds] = useState<string[]>([]);
  const [dealerHand, setDealerHand] = useState<SabaccCard[]>([]);
  const [roundNumber, setRoundNumber] = useState(1);
  const [currentPot, setCurrentPot] = useState(0);
  const [gameStage, setGameStage] = useState<'betting' | 'draw' | 'spike_dice' | 'showdown' | 'ended'>('betting');
  const [gameMessage, setGameMessage] = useState('Place your bet to begin tournament round.');
  const [diceRoll, setDiceRoll] = useState<[number, number]>([1, 2]);
  const [hasStood, setHasStood] = useState(false);

  // Pazaak Game State
  const [pazaakPlayerScore, setPazaakPlayerScore] = useState(0);
  const [pazaakDealerScore, setPazaakDealerScore] = useState(0);
  const [pazaakPlayerSets, setPazaakPlayerSets] = useState(0);
  const [pazaakDealerSets, setPazaakDealerSets] = useState(0);
  const [pazaakSideboard, setPazaakSideboard] = useState<number[]>([1, -2, 3, -4]);
  const [pazaakStanding, setPazaakStanding] = useState(false);
  const [pazaakMessage, setPazaakMessage] = useState('Draw cards to hit 20 without busting.');

  const calculateHandValue = (cards: SabaccCard[]) => {
    return cards.reduce((sum, c) => sum + c.value, 0);
  };

  const handleEnterTournament = async (tournament: CasinoTournament) => {
    if (!activeCharacter) {
      alert("Please select a character first.");
      return;
    }
    const currentCredits = activeCharacter.credits || 0;
    if (currentCredits < tournament.entryFee) {
      alert(`Insufficient credits! Entry fee is ${tournament.entryFee.toLocaleString()} credits.`);
      return;
    }

    try {
      playUiClick();
      await updateActiveCharacter({
        credits: currentCredits - tournament.entryFee
      });

      setSelectedTournament(tournament);
      if (tournament.gameType.includes('Starfall')) {
        startSabaccGame(tournament);
        setActiveTab('active_table');
      } else {
        startPazaakGame(tournament);
        setActiveTab('pazaak_table');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startSabaccGame = (tournament: CasinoTournament) => {
    const newDeck = generateTournamentSabaccDeck();
    const pHand = [newDeck.pop()!, newDeck.pop()!];
    const dHand = [newDeck.pop()!, newDeck.pop()!];
    setDeck(newDeck);
    setPlayerHand(pHand);
    setDealerHand(dHand);
    setLockedCardIds([]);
    setRoundNumber(1);
    setCurrentPot(tournament.entryFee * 2);
    setGameStage('draw');
    setHasStood(false);
    setGameMessage(`Round 1 of 3: ${tournament.dealerName} checks the table. Draw or stand.`);
  };

  const handleDrawCard = () => {
    if (deck.length === 0 || gameStage !== 'draw') return;
    playUiClick();
    const newCard = deck[0];
    setDeck(prev => prev.slice(1));
    setPlayerHand(prev => [...prev, newCard]);

    // Dealer AI draws if hand is far from 0
    const dVal = calculateHandValue(dealerHand);
    if (Math.abs(dVal) > 6 && deck.length > 1) {
      const dCard = deck[1];
      setDeck(prev => prev.slice(1));
      setDealerHand(prev => [...prev, dCard]);
    }

    setGameStage('spike_dice');
    setGameMessage('Roll Spike Dice to see if un-locked cards shift into the interference field!');
  };

  const handleStand = () => {
    playUiClick();
    setHasStood(true);
    setGameStage('spike_dice');
    setGameMessage('Standing with current hand. Roll Spike Dice for phase shift.');
  };

  const handleToggleLockCard = (id: string) => {
    playUiClick();
    if (lockedCardIds.includes(id)) {
      setLockedCardIds(prev => prev.filter(c => c !== id));
    } else {
      setLockedCardIds(prev => [...prev, id]);
    }
  };

  const handleRollSpikeDice = () => {
    playTerminalSfx('click');
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    setDiceRoll([d1, d2]);

    if (d1 === d2) {
      // Spike Roll! Unlocked cards shuffle!
      playLaserSound();
      const freshDeck = generateTournamentSabaccDeck();
      setPlayerHand(prev => prev.map(c => lockedCardIds.includes(c.id) ? c : freshDeck.pop()!));
      setDealerHand(prev => prev.map(c => freshDeck.pop()!));
      setGameMessage(`DOUBLE ${d1}s! THE STARFALL SHIFT IS TRIGGERED! Unshielded cards have transmuted!`);
    } else {
      setGameMessage(`Spike Dice (${d1}, ${d2}): No shift. Hyperspace field stabilized.`);
    }

    if (roundNumber >= 3) {
      setGameStage('showdown');
      resolveSabaccShowdown();
    } else {
      setRoundNumber(prev => prev + 1);
      setGameStage('draw');
      setGameMessage(`Round ${roundNumber + 1} of 3: New betting and draw phase opened.`);
    }
  };

  const resolveSabaccShowdown = async () => {
    if (!activeCharacter || !selectedTournament) return;
    const playerTotal = calculateHandValue(playerHand);
    const dealerTotal = calculateHandValue(dealerHand);

    const playerDist = Math.abs(playerTotal);
    const dealerDist = Math.abs(dealerTotal);

    let playerWon = false;
    if (playerDist < dealerDist) {
      playerWon = true;
    } else if (playerDist === dealerDist) {
      playerWon = playerHand.length > dealerHand.length;
    }

    setGameStage('ended');
    const db = getDb();

    if (playerWon) {
      playUpgradeFanfare();
      playCreditChime();
      const winnings = selectedTournament.prizePool;
      setGameMessage(`PURE STARFALL VICTORY! You defeated ${selectedTournament.dealerName} (Score: ${playerTotal} vs ${dealerTotal}). Awarded +${winnings.toLocaleString()} CR!`);

      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(winnings),
        'stats.sabaccWon': increment(1),
        'stats.sabaccPlayed': increment(1)
      });

      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: `Tournament Champion: ${selectedTournament.title}`,
        entryType: 'Starfall Mastery',
        planetOrSector: selectedTournament.location,
        content: `Won 1st place in the ${selectedTournament.title} against ${selectedTournament.dealerName}. Claimed ${winnings.toLocaleString()} credits and high-roller prestige.`,
        classification: 'Public Broadcast',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      await updateActiveCharacter({
        credits: (activeCharacter.credits || 0) + winnings
      });
    } else {
      playTerminalSfx('error');
      setGameMessage(`DEFEATED in Showdown. ${selectedTournament.dealerName} wins with hand score of ${dealerTotal} (Your score: ${playerTotal}).`);
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        'stats.sabaccPlayed': increment(1)
      });
    }
  };

  // Pazaak Logic
  const startPazaakGame = (tournament: CasinoTournament) => {
    setPazaakPlayerScore(Math.floor(Math.random() * 8) + 1);
    setPazaakDealerScore(Math.floor(Math.random() * 8) + 1);
    setPazaakPlayerSets(0);
    setPazaakDealerSets(0);
    setPazaakSideboard([1, -2, 3, -4]);
    setPazaakStanding(false);
    setPazaakMessage(`High-Stakes Vortex 20 match vs ${tournament.dealerName}. First to win 3 sets wins the purse.`);
  };

  const handlePazaakDraw = () => {
    if (pazaakStanding) return;
    playUiClick();
    const drawVal = Math.floor(Math.random() * 10) + 1;
    const newScore = pazaakPlayerScore + drawVal;
    setPazaakPlayerScore(newScore);

    if (newScore > 20) {
      // Check if player has negative sideboard
      setPazaakMessage(`Hit ${newScore} (Bust danger!). Play a minus card from your sideboard or concede set.`);
    } else if (newScore === 20) {
      setPazaakMessage(`PERFECT 20! Stand or hold your ground.`);
    }
  };

  const handlePazaakPlaySideboard = (mod: number, index: number) => {
    playTerminalSfx('click');
    setPazaakPlayerScore(prev => prev + mod);
    setPazaakSideboard(prev => prev.filter((_, i) => i !== index));
  };

  const handlePazaakStand = () => {
    playUiClick();
    setPazaakStanding(true);
    // Dealer plays out
    let dScore = pazaakDealerScore;
    while (dScore < 17) {
      dScore += Math.floor(Math.random() * 10) + 1;
    }
    setPazaakDealerScore(dScore);
    resolvePazaakSet(pazaakPlayerScore, dScore);
  };

  const resolvePazaakSet = async (pScore: number, dScore: number) => {
    let pWonSet = false;
    if (pScore <= 20 && (dScore > 20 || pScore > dScore)) {
      pWonSet = true;
    }

    if (pWonSet) {
      const newSets = pazaakPlayerSets + 1;
      setPazaakPlayerSets(newSets);
      if (newSets >= 3) {
        // Tournament Won!
        playUpgradeFanfare();
        playCreditChime();
        const winnings = selectedTournament?.prizePool || 25000;
        setPazaakMessage(`CHAMPION! You swept the Vortex 20 Championship and earned +${winnings.toLocaleString()} CR!`);
        if (activeCharacter) {
          const db = getDb();
          await updateDoc(doc(db, 'characters', activeCharacter.id), {
            credits: increment(winnings),
            'stats.pazaakWon': increment(1),
            'stats.pazaakPlayed': increment(1)
          });
          await updateActiveCharacter({
            credits: (activeCharacter.credits || 0) + winnings
          });
        }
        return;
      }
      setPazaakMessage(`You won the set! Current Score: ${newSets} - ${pazaakDealerSets}. Starting next set...`);
    } else {
      const newDSets = pazaakDealerSets + 1;
      setPazaakDealerSets(newDSets);
      if (newDSets >= 3) {
        playTerminalSfx('error');
        setPazaakMessage(`MATCH OVER. ${selectedTournament?.dealerName} took 3 sets.`);
        return;
      }
      setPazaakMessage(`Dealer won the set. Current Score: ${pazaakPlayerSets} - ${newDSets}. Starting next set...`);
    }

    // Reset round
    setTimeout(() => {
      setPazaakPlayerScore(Math.floor(Math.random() * 8) + 1);
      setPazaakDealerScore(Math.floor(Math.random() * 8) + 1);
      setPazaakStanding(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/40 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/50 shadow-lg shadow-amber-500/10">
            <Crown className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-black text-amber-300 font-mono tracking-wider">
                GALACTIC HIGH-ROLLER CASINO
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                VIP TOURNAMENTS
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              High-Stakes Valkor Spike Starfall, Aeros Cloud Vortex 20 Rings & Rare Wager Tables
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-amber-500/30 text-right">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Available Bankroll</span>
            <div className="flex items-center gap-1.5 text-amber-400 font-mono font-bold text-base">
              <Coins className="w-4 h-4" />
              <span>{(activeCharacter?.credits || 0).toLocaleString()} CR</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => { playUiClick(); setActiveTab('tournaments'); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition ${
            activeTab === 'tournaments'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-md shadow-amber-500/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-400" />
          VIP Invitational Rings
        </button>

        {selectedTournament && selectedTournament.gameType.includes('Starfall') && (
          <button
            onClick={() => { playUiClick(); setActiveTab('active_table'); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition ${
              activeTab === 'active_table'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
            }`}
          >
            <Dices className="w-4 h-4 text-cyan-400" />
            Live Starfall Table
          </button>
        )}

        {selectedTournament && selectedTournament.gameType.includes('Vortex 20') && (
          <button
            onClick={() => { playUiClick(); setActiveTab('pazaak_table'); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition ${
              activeTab === 'pazaak_table'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
            }`}
          >
            <Gem className="w-4 h-4 text-emerald-400" />
            Live Vortex 20 Match
          </button>
        )}
      </div>

      {/* Tab: Tournaments Catalog */}
      {activeTab === 'tournaments' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HIGH_ROLLER_TOURNAMENTS.map(t => (
            <div
              key={t.id}
              className="relative flex flex-col justify-between p-6 rounded-2xl bg-slate-900/80 border border-amber-500/30 hover:border-amber-500/60 transition shadow-xl overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition" />
              
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-950 text-amber-400 border border-amber-500/40">
                    {t.gameType}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    {t.location}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition font-mono">
                    {t.title}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    {t.venueName}
                  </p>
                </div>

                <p className="text-xs text-slate-300 line-clamp-3">
                  {t.description}
                </p>

                {/* Dealer Bio */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Grand Dealer:</span>
                    <span className="font-bold text-amber-300">{t.dealerName}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 italic">
                    "{t.dealerPersonality}"
                  </p>
                </div>

                {/* Prize Pool & Rare Item */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">First Place Purse:</span>
                    <span className="font-bold text-emerald-400">+{t.prizePool.toLocaleString()} CR</span>
                  </div>
                  {t.rareWagerItemName && (
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-amber-400/80">Bonus Bounty Stake:</span>
                      <span className="font-bold text-amber-300 text-right">{t.rareWagerItemName}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Entry Buy-in:</span>
                    <span className="font-bold text-slate-200">{t.entryFee.toLocaleString()} CR</span>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => handleEnterTournament(t)}
                  className="w-full py-3 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"
                >
                  Buy In & Take Seat ({t.entryFee.toLocaleString()} CR)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Active Sabacc Table */}
      {activeTab === 'active_table' && selectedTournament && (
        <div className="space-y-6">
          {/* Table Felt Box */}
          <div className="relative p-6 md:p-10 rounded-3xl bg-gradient-to-b from-slate-900 via-emerald-950/40 to-slate-950 border-2 border-amber-500/50 shadow-2xl space-y-8">
            
            {/* Dealer Row */}
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 font-bold font-mono">
                  <User className="w-5 h-5" />
                </div>
                <div className="text-center md:text-left">
                  <span className="text-xs font-mono font-bold text-amber-300">{selectedTournament.dealerName}</span>
                  <span className="text-[10px] font-mono text-slate-400 block">Tournament Dealer (Target: Starfall 0)</span>
                </div>
              </div>

              {/* Dealer Cards */}
              <div className="flex items-center gap-3">
                {dealerHand.map((c, i) => (
                  <div
                    key={c.id || i}
                    className="w-20 h-28 rounded-xl bg-slate-900 border border-amber-500/40 flex flex-col items-center justify-center shadow-lg p-2 text-center"
                  >
                    {gameStage === 'showdown' || gameStage === 'ended' ? (
                      <>
                        <span className={`text-lg font-black font-mono ${c.value > 0 ? 'text-emerald-400' : c.value < 0 ? 'text-red-400' : 'text-amber-400'}`}>
                          {c.value > 0 ? `+${c.value}` : c.value}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400 mt-1">{c.name}</span>
                      </>
                    ) : (
                      <div className="flex flex-col items-center text-slate-600">
                        <Lock className="w-5 h-5 mb-1" />
                        <span className="text-[9px] font-mono">HIDDEN</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Center Pot & Table Status */}
            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-950/80 border border-amber-500/40 max-w-lg mx-auto text-center space-y-2">
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Active Pot</span>
                  <span className="text-lg font-black text-amber-400 font-mono">{currentPot.toLocaleString()} CR</span>
                </div>
                <div className="h-8 w-[1px] bg-slate-800" />
                <div>
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Tournament Round</span>
                  <span className="text-lg font-black text-cyan-400 font-mono">{roundNumber} / 3</span>
                </div>
              </div>

              <p className="text-xs font-mono text-cyan-300 font-bold px-4 py-1.5 rounded-lg bg-cyan-950/60 border border-cyan-500/30">
                {gameMessage}
              </p>
            </div>

            {/* Player Hand */}
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold text-emerald-400">
                  YOUR HAND (Value: {calculateHandValue(playerHand)} | Distance to Starfall: {Math.abs(calculateHandValue(playerHand))})
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {playerHand.map((c) => {
                  const isLocked = lockedCardIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      onClick={() => handleToggleLockCard(c.id)}
                      className={`relative w-24 h-36 rounded-xl cursor-pointer transition flex flex-col items-center justify-between p-3 border shadow-xl ${
                        isLocked
                          ? 'bg-cyan-950/80 border-cyan-400 ring-2 ring-cyan-400/40'
                          : 'bg-slate-900 border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between">
                        <span className={`text-xs font-mono font-bold ${c.value > 0 ? 'text-emerald-400' : c.value < 0 ? 'text-red-400' : 'text-amber-400'}`}>
                          {c.suit}
                        </span>
                        {isLocked ? <Lock className="w-3.5 h-3.5 text-cyan-400" /> : <Unlock className="w-3.5 h-3.5 text-slate-500" />}
                      </div>

                      <span className={`text-2xl font-black font-mono ${c.value > 0 ? 'text-emerald-400' : c.value < 0 ? 'text-red-400' : 'text-amber-400'}`}>
                        {c.value > 0 ? `+${c.value}` : c.value}
                      </span>

                      <span className="text-[10px] font-mono text-slate-300 text-center">{c.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-slate-800">
              {gameStage === 'draw' && (
                <>
                  <button
                    onClick={handleDrawCard}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono font-bold text-xs uppercase transition shadow-lg shadow-cyan-500/20"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Draw Card From Deck
                  </button>
                  <button
                    onClick={handleStand}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono font-bold text-xs uppercase transition"
                  >
                    Stand & Hold Hand
                  </button>
                </>
              )}

              {gameStage === 'spike_dice' && (
                <button
                  onClick={handleRollSpikeDice}
                  className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-amber-500/30"
                >
                  <Dices className="w-5 h-5" />
                  Roll Spike Dice ({diceRoll[0]}, {diceRoll[1]})
                </button>
              )}

              {gameStage === 'ended' && (
                <button
                  onClick={() => startSabaccGame(selectedTournament)}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs uppercase transition"
                >
                  Play Next Round ({selectedTournament.entryFee.toLocaleString()} CR)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Pazaak Table */}
      {activeTab === 'pazaak_table' && selectedTournament && (
        <div className="space-y-6">
          <div className="p-6 md:p-10 rounded-3xl bg-slate-900 border-2 border-emerald-500/50 shadow-2xl space-y-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <h3 className="font-bold text-emerald-400 font-mono">{selectedTournament.title}</h3>
                <p className="text-xs text-slate-400 font-mono">{pazaakMessage}</p>
              </div>
              <div className="flex items-center gap-6 text-center font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Player Sets</span>
                  <span className="text-xl font-bold text-emerald-400">{pazaakPlayerSets} / 3</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Dealer Sets</span>
                  <span className="text-xl font-bold text-red-400">{pazaakDealerSets} / 3</span>
                </div>
              </div>
            </div>

            {/* Pazaak Arena Scores */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
              <div className="p-6 rounded-2xl bg-slate-950/80 border border-emerald-500/40 space-y-3">
                <span className="text-xs font-mono text-slate-400 block uppercase">Your Current Score</span>
                <span className={`text-4xl font-black font-mono ${pazaakPlayerScore > 20 ? 'text-red-500' : 'text-emerald-400'}`}>
                  {pazaakPlayerScore} / 20
                </span>
                {pazaakStanding && <span className="text-xs font-mono text-cyan-400 block">[STANDING]</span>}
              </div>

              <div className="p-6 rounded-2xl bg-slate-950/80 border border-red-500/40 space-y-3">
                <span className="text-xs font-mono text-slate-400 block uppercase">Dealer Score</span>
                <span className="text-4xl font-black font-mono text-red-400">
                  {pazaakDealerScore} / 20
                </span>
              </div>
            </div>

            {/* Player Sideboard */}
            <div className="space-y-2">
              <span className="text-xs font-mono text-slate-400 block uppercase">Your Sideboard Hand (Click to modify score)</span>
              <div className="flex items-center gap-3">
                {pazaakSideboard.map((mod, idx) => (
                  <button
                    key={idx}
                    onClick={() => handlePazaakPlaySideboard(mod, idx)}
                    className={`px-5 py-3 rounded-xl font-mono font-bold text-sm shadow-md transition ${
                      mod > 0 ? 'bg-emerald-700 hover:bg-emerald-600 text-white' : 'bg-red-700 hover:bg-red-600 text-white'
                    }`}
                  >
                    {mod > 0 ? `+${mod}` : mod}
                  </button>
                ))}
                {pazaakSideboard.length === 0 && (
                  <span className="text-xs font-mono text-slate-500 italic">Sideboard depleted for this set.</span>
                )}
              </div>
            </div>

            {/* Pazaak Actions */}
            <div className="flex items-center gap-4 pt-4 border-t border-slate-800">
              <button
                onClick={handlePazaakDraw}
                disabled={pazaakStanding || pazaakPlayerScore >= 20}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono font-bold text-xs uppercase transition shadow-lg shadow-emerald-500/20"
              >
                Draw Card (+1-10)
              </button>
              <button
                onClick={handlePazaakStand}
                disabled={pazaakStanding}
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-mono font-bold text-xs uppercase transition"
              >
                Stand With {pazaakPlayerScore}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
