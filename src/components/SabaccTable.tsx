import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { SabaccCard, SabaccPlayerState } from '../types';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { Dices, Coins, Shield, Lock, Unlock, RefreshCw, Trophy, AlertCircle, Sparkles, User, Cpu } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';

function generateDeck(): SabaccCard[] {
  const deck: SabaccCard[] = [];
  // Green Positive cards (1 to 10) x 2
  for (let i = 1; i <= 10; i++) {
    deck.push({ id: `pos_${i}_a`, value: i, suit: 'Positive', name: `+${i} Staves` });
    deck.push({ id: `pos_${i}_b`, value: i, suit: 'Positive', name: `+${i} Sabres` });
  }
  // Red Negative cards (-1 to -10) x 2
  for (let i = 1; i <= 10; i++) {
    deck.push({ id: `neg_${i}_a`, value: -i, suit: 'Negative', name: `-${i} Flasks` });
    deck.push({ id: `neg_${i}_b`, value: -i, suit: 'Negative', name: `-${i} Coins` });
  }
  // Face cards (+/- 12, 13, 14, 15)
  deck.push({ id: 'face_comm_pos', value: 12, suit: 'Positive', name: '+12 Commander' });
  deck.push({ id: 'face_comm_neg', value: -12, suit: 'Negative', name: '-12 Commander' });
  deck.push({ id: 'face_mist_pos', value: 13, suit: 'Positive', name: '+13 Mistress' });
  deck.push({ id: 'face_mist_neg', value: -13, suit: 'Negative', name: '-13 Mistress' });
  deck.push({ id: 'face_mast_pos', value: 14, suit: 'Positive', name: '+14 Master' });
  deck.push({ id: 'face_mast_neg', value: -14, suit: 'Negative', name: '-14 Master' });
  deck.push({ id: 'face_ace_pos', value: 15, suit: 'Positive', name: '+15 Ace' });
  deck.push({ id: 'face_ace_neg', value: -15, suit: 'Negative', name: '-15 Ace' });

  // 2 Sylops (Value 0)
  deck.push({ id: 'sylop_1', value: 0, suit: 'Eclipse Wild', name: 'The Eclipse Wild', isSylop: true });
  deck.push({ id: 'sylop_2', value: 0, suit: 'Eclipse Wild', name: 'The Eclipse Wild', isSylop: true });

  // Shuffle deck
  return deck.sort(() => Math.random() - 0.5);
}

export default function SabaccTable() {
  const { activeCharacter } = useCharacter();
  const [deck, setDeck] = useState<SabaccCard[]>([]);
  const [handPot, setHandPot] = useState<number>(100);
  const [sabaccPot, setSabaccPot] = useState<number>(300);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [gameStage, setGameStage] = useState<'betting' | 'draw' | 'spike_dice' | 'showdown' | 'ended'>('betting');
  
  const [playerHand, setPlayerHand] = useState<SabaccCard[]>([]);
  const [lockedCardIds, setLockedCardIds] = useState<string[]>([]);
  
  const [aiOpponents, setAiOpponents] = useState<SabaccPlayerState[]>([
    {
      id: 'ai_1',
      name: 'Dash Vex (Smuggler)',
      isAi: true,
      credits: 1500,
      hand: [],
      lockedCards: [],
      currentBet: 50,
      folded: false,
      hasStood: false,
      personality: 'Bluffer',
      lastAction: 'Anted 50 cr'
    },
    {
      id: 'ai_2',
      name: '0-TC (Protocol Slicer)',
      isAi: true,
      credits: 2200,
      hand: [],
      lockedCards: [],
      currentBet: 50,
      folded: false,
      hasStood: false,
      personality: 'Calculative',
      lastAction: 'Anted 50 cr'
    }
  ]);

  const [spikeDice, setSpikeDice] = useState<{ die1: number; die2: number; isShift: boolean }>({ die1: 1, die2: 4, isShift: false });
  const [bannerMessage, setBannerMessage] = useState<string>('Welcome to Valkor Spike Starfall. Ante up to begin.');
  const [winnerInfo, setWinnerInfo] = useState<{ name: string; score: number; handType: string; payout: number } | null>(null);

  const calculateHandScore = (hand: SabaccCard[]): number => {
    return hand.reduce((acc, card) => acc + card.value, 0);
  };

  const isIdiotsArray = (hand: SabaccCard[]): boolean => {
    if (hand.length !== 3) return false;
    const values = hand.map(c => Math.abs(c.value)).sort((a, b) => a - b);
    return values[0] === 0 && values[1] === 2 && values[2] === 3;
  };

  const startNewGame = () => {
    if (!activeCharacter) return;
    const ante = 50;
    if ((activeCharacter.credits || 0) < ante) {
      alert('Not enough credits for the 50 cr Starfall Ante!');
      return;
    }

    playTerminalSfx('confirm');
    const newDeck = generateDeck();
    
    // Deal 2 cards to player
    const pHand = [newDeck.pop()!, newDeck.pop()!];
    
    // Deal 2 cards to each AI
    const updatedAi = aiOpponents.map(ai => ({
      ...ai,
      hand: [newDeck.pop()!, newDeck.pop()!],
      lockedCards: [],
      folded: false,
      hasStood: false,
      currentBet: 50,
      lastAction: 'Anted 50 cr'
    }));

    setDeck(newDeck);
    setPlayerHand(pHand);
    setLockedCardIds([]);
    setAiOpponents(updatedAi);
    setHandPot(150); // 50 from each of 3 players
    setSabaccPot(prev => prev + 30); // 10 ante into sabacc pot
    setCurrentRound(1);
    setGameStage('draw');
    setWinnerInfo(null);
    setBannerMessage('Round 1: Draw a card, lock cards in the interference field, or stand.');
  };

  // Toggle card lock inside the Interference Field
  const toggleLockCard = (cardId: string) => {
    playTerminalSfx('click');
    setLockedCardIds(prev =>
      prev.includes(cardId) ? prev.filter(id => id !== cardId) : [...prev, cardId]
    );
  };

  const handleDrawCard = () => {
    if (deck.length === 0) return;
    playTerminalSfx('select');
    const newCard = deck[deck.length - 1];
    setDeck(prev => prev.slice(0, -1));
    setPlayerHand(prev => [...prev, newCard]);
    advanceTurnStage();
  };

  const handleStand = () => {
    playTerminalSfx('click');
    advanceTurnStage();
  };

  const advanceTurnStage = () => {
    // AI decisions
    const updatedAi = aiOpponents.map(ai => {
      if (ai.folded) return ai;
      const score = calculateHandScore(ai.hand);
      // If score is close to 0, AI locks their best cards
      let locks = [...ai.lockedCards];
      if (Math.abs(score) <= 3 && ai.hand.length >= 2) {
        locks = [ai.hand[0]];
      }
      return {
        ...ai,
        lockedCards: locks,
        lastAction: Math.abs(score) <= 2 ? 'Stands confident' : 'Calls round'
      };
    });
    setAiOpponents(updatedAi);

    // Transition to Spike Dice phase
    setGameStage('spike_dice');
    setBannerMessage('Spike Phase: Rolling the Valkor Spike Dice...');
  };

  const rollSpikeDice = () => {
    playTerminalSfx('confirm');
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const isShift = d1 === d2; // Doubles trigger Sabacc Shift

    setSpikeDice({ die1: d1, die2: d2, isShift });

    if (isShift) {
      playTerminalSfx('error');
      setBannerMessage('STARFALL SHIFT TRIGGERED! Doubles rolled! All unlocked cards transform!');
      
      // Replace unlocked player cards
      let currentDeck = [...deck];
      const newPlayerHand = playerHand.map(c => {
        if (lockedCardIds.includes(c.id)) return c;
        if (currentDeck.length > 0) {
          const fresh = currentDeck.pop()!;
          return fresh;
        }
        return c;
      });
      setPlayerHand(newPlayerHand);
      setDeck(currentDeck);

      // Replace unlocked AI cards
      const newAi = aiOpponents.map(ai => {
        const lockedIds = ai.lockedCards.map(lc => lc.id);
        const freshAiHand = ai.hand.map(c => {
          if (lockedIds.includes(c.id)) return c;
          if (currentDeck.length > 0) {
            return currentDeck.pop()!;
          }
          return c;
        });
        return { ...ai, hand: freshAiHand };
      });
      setAiOpponents(newAi);
    } else {
      setBannerMessage(`Dice rolled ${d1} & ${d2}. No shift. Hand values remain stable.`);
    }

    if (currentRound >= 3) {
      setTimeout(() => {
        evaluateShowdown();
      }, 1500);
    } else {
      setTimeout(() => {
        setCurrentRound(prev => prev + 1);
        setGameStage('draw');
        setBannerMessage(`Round ${currentRound + 1}: Make your next move or lock cards.`);
      }, 1500);
    }
  };

  const evaluateShowdown = async () => {
    if (!activeCharacter) return;
    setGameStage('showdown');

    const pScore = calculateHandScore(playerHand);
    const pIdiot = isIdiotsArray(playerHand);
    const pPure = pScore === 0;

    const participants = [
      {
        name: activeCharacter.name,
        isPlayer: true,
        score: pScore,
        absScore: Math.abs(pScore),
        isIdiot: pIdiot,
        isPure: pPure,
        hand: playerHand
      },
      ...aiOpponents.map(ai => ({
        name: ai.name,
        isPlayer: false,
        score: calculateHandScore(ai.hand),
        absScore: Math.abs(calculateHandScore(ai.hand)),
        isIdiot: isIdiotsArray(ai.hand),
        isPure: calculateHandScore(ai.hand) === 0,
        hand: ai.hand
      }))
    ];

    // Determine winner (Idiot's Array > Pure Sabacc 0 > Closest to 0)
    let winner = participants[0];
    for (const p of participants) {
      if (p.isIdiot) {
        winner = p;
        break;
      }
      if (p.isPure && !winner.isIdiot) {
        winner = p;
        continue;
      }
      if (!winner.isIdiot && !winner.isPure && p.absScore < winner.absScore) {
        winner = p;
      }
    }

    let payout = handPot;
    let handTypeName = 'Standard Hand';
    if (winner.isIdiot) {
      handTypeName = "Nova Array (0, 2, 3)";
      payout = handPot + sabaccPot;
      setSabaccPot(100);
    } else if (winner.isPure) {
      handTypeName = 'Pure Starfall (Score 0)';
      payout = handPot + sabaccPot;
      setSabaccPot(100);
    }

    setWinnerInfo({
      name: winner.name,
      score: winner.score,
      handType: handTypeName,
      payout
    });

    if (winner.isPlayer) {
      playTerminalSfx('reward');
      const db = getDb();
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(payout),
        'stats.sabaccWon': increment(1),
        'stats.sabaccPlayed': increment(1)
      });
      setBannerMessage(`VICTORY! You won ${payout} credits with ${handTypeName}!`);
    } else {
      playTerminalSfx('error');
      const db = getDb();
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        'stats.sabaccPlayed': increment(1)
      });
      setBannerMessage(`${winner.name} won the pot with ${handTypeName} (Score: ${winner.score}).`);
    }

    setGameStage('ended');
  };

  const playerScore = calculateHandScore(playerHand);

  return (
    <div className="glass-panel p-6 border-l-4 border-l-emerald-500 space-y-6">
      {/* Header & Pot Overview */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">
            <Coins className="w-4 h-4" />
            Valkor Spike Starfall High-Stakes Table
          </div>
          <h2 className="text-2xl font-black uppercase text-white tracking-wider">
            The Golden Spike Lounge
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            Aim for an absolute sum of <span className="text-emerald-400 font-bold">0 (Pure Starfall)</span> or the legendary <span className="text-amber-400 font-bold">Nova Array (0, 2, 3)</span>.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-3 bg-black/50 border border-emerald-500/40 rounded-lg text-center font-mono">
            <div className="text-[10px] text-[var(--color-text-muted)] uppercase">Hand Pot</div>
            <div className="text-lg font-black text-emerald-400">{handPot} cr</div>
          </div>
          <div className="p-3 bg-black/50 border border-amber-500/40 rounded-lg text-center font-mono">
            <div className="text-[10px] text-[var(--color-text-muted)] uppercase">Starfall Pot</div>
            <div className="text-lg font-black text-amber-400">{sabaccPot} cr</div>
          </div>
        </div>
      </div>

      {/* Banner / Dealer Commentary */}
      <div className="p-3 bg-black/60 border border-[var(--color-border)] rounded-lg text-xs font-mono text-cyan-300 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          {bannerMessage}
        </span>
        {gameStage !== 'ended' && gameStage !== 'betting' && (
          <span className="text-[var(--color-text-muted)]">Round {currentRound} / 3</span>
        )}
      </div>

      {/* Sabacc Felt Table */}
      <div className="relative rounded-2xl bg-gradient-to-b from-[#064e3b]/80 via-[#022c22]/90 to-[#021f18] p-6 border-4 border-[#065f46] shadow-2xl space-y-8 min-h-[440px]">
        {/* Center Felt: Spike Dice & Interference Zone */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-4 py-3 bg-black/40 rounded-xl border border-emerald-500/30">
          <div className="flex items-center gap-3">
            <div className="text-xs font-mono text-emerald-300 uppercase font-bold">Spike Dice:</div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded bg-slate-900 border-2 border-emerald-400 flex items-center justify-center font-mono font-black text-white text-base shadow">
                {spikeDice.die1}
              </div>
              <div className="w-9 h-9 rounded bg-slate-900 border-2 border-emerald-400 flex items-center justify-center font-mono font-black text-white text-base shadow">
                {spikeDice.die2}
              </div>
            </div>
            {spikeDice.isShift && (
              <span className="text-[10px] px-2 py-0.5 bg-red-950 text-red-300 border border-red-500 rounded uppercase font-bold animate-pulse">
                Shift Active!
              </span>
            )}
          </div>

          <div className="text-xs text-slate-300 font-mono flex items-center gap-2">
            <Lock className="w-4 h-4 text-cyan-400" />
            <span>Click cards to lock in Interference Field before Shift</span>
          </div>
        </div>

        {/* AI Opponents Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {aiOpponents.map(ai => {
            const aiScore = calculateHandScore(ai.hand);
            return (
              <div key={ai.id} className="p-4 rounded-xl bg-black/60 border border-emerald-900/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">{ai.name}</div>
                    <div className="text-[11px] text-[var(--color-text-muted)] font-mono">{ai.lastAction}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {gameStage === 'showdown' || gameStage === 'ended' ? (
                    <div className="flex items-center gap-1">
                      {ai.hand.map(card => (
                        <div
                          key={card.id}
                          className={`w-11 h-16 rounded border text-center flex flex-col justify-center text-[10px] font-mono font-bold ${
                            card.value > 0 ? 'bg-emerald-950 border-emerald-500 text-emerald-300' :
                            card.value < 0 ? 'bg-red-950 border-red-500 text-red-300' :
                            'bg-amber-950 border-amber-400 text-amber-300'
                          }`}
                        >
                          <div>{card.value > 0 ? `+${card.value}` : card.value}</div>
                        </div>
                      ))}
                      <div className="ml-2 font-mono font-bold text-xs text-cyan-300">
                        = {aiScore}
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-1">
                      {ai.hand.map((_, i) => (
                        <div key={i} className="w-10 h-14 rounded bg-slate-900 border border-emerald-700/60 flex items-center justify-center text-emerald-500 text-[10px] font-mono">
                          ?
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Player Hand Section */}
        <div className="pt-4 border-t border-emerald-700/40 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400" />
              <span className="text-xs uppercase font-bold text-white tracking-widest">
                Your Starfall Hand (Current Score: <span className={playerScore === 0 ? 'text-amber-400 font-black text-sm' : 'text-emerald-400 font-black text-sm'}>{playerScore}</span>)
              </span>
            </div>

            {gameStage === 'ended' && winnerInfo && (
              <div className="px-3 py-1 bg-black/80 border border-amber-400 text-amber-300 rounded font-mono font-bold text-xs">
                Winner: {winnerInfo.name} ({winnerInfo.handType})
              </div>
            )}
          </div>

          {/* Cards Display */}
          <div className="flex flex-wrap gap-3 min-h-[100px] items-center">
            {playerHand.length === 0 ? (
              <div className="text-xs text-[var(--color-text-muted)] font-mono">No active cards. Start a match below.</div>
            ) : (
              playerHand.map(card => {
                const isLocked = lockedCardIds.includes(card.id);
                return (
                  <button
                    key={card.id}
                    onClick={() => toggleLockCard(card.id)}
                    className={`relative w-24 h-36 rounded-xl border-2 p-2 flex flex-col justify-between transition-all transform hover:-translate-y-1 ${
                      isLocked ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-black' : ''
                    } ${
                      card.value > 0 ? 'bg-gradient-to-b from-emerald-900 to-black border-emerald-400 text-emerald-300' :
                      card.value < 0 ? 'bg-gradient-to-b from-red-950 to-black border-red-500 text-red-300' :
                      'bg-gradient-to-b from-amber-900 to-black border-amber-400 text-amber-300'
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs font-mono font-bold">
                      <span>{card.value > 0 ? `+${card.value}` : card.value}</span>
                      {isLocked ? <Lock className="w-3.5 h-3.5 text-cyan-300" /> : <Unlock className="w-3.5 h-3.5 opacity-40" />}
                    </div>

                    <div className="text-center text-[10px] font-bold tracking-tight uppercase">
                      {card.name}
                    </div>

                    <div className="text-[9px] text-center font-mono opacity-80">
                      {isLocked ? 'LOCKED' : 'CLICK TO LOCK'}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Control Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {gameStage === 'betting' || gameStage === 'ended' ? (
          <button
            onClick={startNewGame}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase tracking-widest text-xs rounded-lg shadow-lg flex items-center gap-2"
          >
            <Coins className="w-4 h-4" />
            Place Ante (50 cr) & Deal Hand
          </button>
        ) : gameStage === 'draw' ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleDrawCard}
              className="px-4 py-2.5 bg-[var(--color-primary)] hover:opacity-90 text-black font-bold uppercase tracking-wider text-xs rounded flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Draw Card
            </button>
            <button
              onClick={handleStand}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold uppercase tracking-wider text-xs rounded"
            >
              Stand / Confirm Locked Cards
            </button>
          </div>
        ) : gameStage === 'spike_dice' ? (
          <button
            onClick={rollSpikeDice}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase tracking-widest text-xs rounded flex items-center gap-2"
          >
            <Dices className="w-4 h-4" />
            Roll Spike Dice
          </button>
        ) : (
          <button
            onClick={startNewGame}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded"
          >
            Play Again
          </button>
        )}
      </div>
    </div>
  );
}
