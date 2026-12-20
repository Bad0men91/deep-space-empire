import React, { useState, useRef, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { Shield, Sparkles, Coins, X } from 'lucide-react';

interface Card {
  value: number;
  type: 'plus' | 'minus' | 'flip';
}

export default function Pazaak() {
  const [playerScore, setPlayerScore] = useState(0);
  const [dealerScore, setDealerScore] = useState(0);
  const [playerSets, setPlayerSets] = useState(0);
  const [dealerSets, setDealerSets] = useState(0);
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'playerStand' | 'roundOver' | 'gameOver'>('betting');
  const [bet, setBet] = useState(100);
  
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  
  const [sideDeck, setSideDeck] = useState<Card[]>([]);
  
  const [dealerMessage, setDealerMessage] = useState<string | null>("Place your bets, meatbag.");

  // Initialization
  useEffect(() => {
    // Generate side deck (4 random cards for the match)
    const newDeck: Card[] = [];
    for(let i=0; i<4; i++) {
      const val = Math.floor(Math.random() * 6) + 1;
      const type = Math.random() > 0.5 ? 'plus' : 'minus';
      newDeck.push({ value: val, type });
    }
    setSideDeck(newDeck);
  }, []);

  const getDealerTaunt = async (action: string, stateDescription: string) => {
    try {
      const res = await fetch('/api/ai/pazaak-dealer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, gameState: stateDescription })
      });
      const data = await res.json();
      setDealerMessage(data.remark);
    } catch (e) {
      console.error(e);
    }
  };

  const drawCard = () => Math.floor(Math.random() * 10) + 1;

  const startRound = () => {
    setGameState('playing');
    setPlayerHand([]);
    setDealerHand([]);
    
    // Initial draw
    const pCard = drawCard();
    const dCard = drawCard();
    
    setPlayerScore(pCard);
    setDealerScore(dCard);
    
    getDealerTaunt("started a new round", `Player: ${pCard}, Dealer: ${dCard}`);
  };

  const hit = () => {
    const card = drawCard();
    const newScore = playerScore + card;
    setPlayerScore(newScore);
    
    if (newScore > 20) {
      handleBust();
    } else {
      getDealerTaunt("drew a card", `Player has ${newScore}`);
    }
  };

  const playSideCard = (index: number) => {
    const card = sideDeck[index];
    const newDeck = [...sideDeck];
    newDeck.splice(index, 1);
    setSideDeck(newDeck);
    
    const modifier = card.type === 'minus' ? -card.value : card.value;
    const newScore = playerScore + modifier;
    setPlayerScore(newScore);
    
    getDealerTaunt(`played a side card (${modifier})`, `Player score is now ${newScore}`);
  };

  const stand = () => {
    setGameState('playerStand');
    getDealerTaunt("stood", `Player stands at ${playerScore}. Dealer turn.`);
    playDealerTurn(dealerScore);
  };

  const handleBust = () => {
    setGameState('roundOver');
    setDealerSets(d => d + 1);
    getDealerTaunt("busted", `Player busted over 20.`);
    checkMatchWin(playerSets, dealerSets + 1);
  };

  const playDealerTurn = (currentDealerScore: number) => {
    let score = currentDealerScore;
    
    const interval = setInterval(() => {
      if (score < 17 && score < playerScore) {
        const card = drawCard();
        score += card;
        setDealerScore(score);
      } else {
        clearInterval(interval);
        evaluateRound(score);
      }
    }, 1000);
  };

  const evaluateRound = (finalDealerScore: number) => {
    setGameState('roundOver');
    let pSets = playerSets;
    let dSets = dealerSets;

    if (finalDealerScore > 20) {
      pSets += 1;
      getDealerTaunt("dealer busted", "Dealer went over 20. Player wins the set.");
    } else if (finalDealerScore > playerScore) {
      dSets += 1;
      getDealerTaunt("dealer won the set", `Dealer ${finalDealerScore} vs Player ${playerScore}.`);
    } else if (playerScore > finalDealerScore) {
      pSets += 1;
      getDealerTaunt("player won the set", `Player ${playerScore} vs Dealer ${finalDealerScore}.`);
    } else {
      getDealerTaunt("tied the set", `Tie at ${playerScore}.`);
    }
    
    setPlayerSets(pSets);
    setDealerSets(dSets);
    checkMatchWin(pSets, dSets);
  };

  const checkMatchWin = (pSets: number, dSets: number) => {
    if (pSets >= 3 || dSets >= 3) {
      setGameState('gameOver');
      getDealerTaunt("match over", pSets >= 3 ? "Player won the match." : "Dealer won the match.");
    }
  };

  const resetMatch = () => {
    setPlayerSets(0);
    setDealerSets(0);
    setPlayerScore(0);
    setDealerScore(0);
    setGameState('betting');
    
    const newDeck: Card[] = [];
    for(let i=0; i<4; i++) {
      const val = Math.floor(Math.random() * 6) + 1;
      const type = Math.random() > 0.5 ? 'plus' : 'minus';
      newDeck.push({ value: val, type });
    }
    setSideDeck(newDeck);
  };

  return (
    <div className="pt-24 px-4 max-w-4xl mx-auto min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[#f59e0b] tracking-widest uppercase">Underworld Vortex 20</h1>
        <p className="text-[10px] tracking-[0.2em] uppercase text-white/60">Pure Starfall requires luck. Vortex 20 requires skill.</p>
      </div>

      <div className="glass-panel border-[#f59e0b]/30 p-6 flex flex-col gap-8 relative">
        
        {/* Dealer Chat */}
        {dealerMessage && (
          <div className="absolute top-[-20px] left-1/2 -translate-x-1/2 bg-[#272311] border border-[#f59e0b] px-6 py-2 shadow-2xl flex items-center gap-4">
            <p className="text-sm font-bold text-[#fcd34d] italic text-center min-w-[200px]">
              "{dealerMessage}"
            </p>
            <button 
              onClick={() => setDealerMessage(null)}
              className="text-[#f59e0b]/50 hover:text-[#fcd34d] transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Score Board */}
        <div className="grid grid-cols-3 text-center items-center mt-6">
          <div>
            <div className="text-[10px] uppercase text-[#f59e0b] tracking-widest mb-1">Your Sets</div>
            <div className="flex justify-center gap-2">
              {[0, 1, 2].map(i => (
                <div key={i} className={`w-3 h-3 rounded-full border border-[#f59e0b] ${i < playerSets ? 'bg-[#f59e0b]' : 'bg-transparent'}`} />
              ))}
            </div>
          </div>
          <div className="text-2xl font-black text-white">{playerScore} - {dealerScore}</div>
          <div>
            <div className="text-[10px] uppercase text-[#ef4444] tracking-widest mb-1">Dealer Sets</div>
            <div className="flex justify-center gap-2">
              {[0, 1, 2].map(i => (
                <div key={i} className={`w-3 h-3 rounded-full border border-[#ef4444] ${i < dealerSets ? 'bg-[#ef4444]' : 'bg-transparent'}`} />
              ))}
            </div>
          </div>
        </div>

        {/* Game Area */}
        <div className="min-h-[200px] flex flex-col items-center justify-center border-y border-[#4a3a1a] py-8">
          {gameState === 'betting' && (
            <div className="text-center space-y-6">
              <div className="flex items-center justify-center gap-4 text-2xl font-black text-[#fcd34d]">
                <Coins size={32} /> {bet} Credits
              </div>
              <button 
                onClick={startRound}
                className="bg-[#f59e0b] text-black font-bold uppercase tracking-widest px-8 py-3 hover:bg-white transition-colors"
              >
                Deal Cards
              </button>
            </div>
          )}

          {gameState === 'playing' && (
            <div className="flex gap-4">
              <button onClick={hit} className="border border-[#f59e0b] text-[#f59e0b] px-6 py-2 uppercase text-xs font-bold tracking-widest hover:bg-[#f59e0b] hover:text-black transition-colors">
                End Turn (Hit)
              </button>
              <button onClick={stand} className="border border-white/50 text-white/50 px-6 py-2 uppercase text-xs font-bold tracking-widest hover:border-white hover:text-white transition-colors">
                Stand
              </button>
            </div>
          )}

          {gameState === 'roundOver' && (
            <div className="text-center space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-widest text-white">Set Complete</h2>
              <button onClick={startRound} className="bg-[#f59e0b] text-black font-bold uppercase tracking-widest px-8 py-3 hover:bg-white transition-colors">
                Next Set
              </button>
            </div>
          )}

          {gameState === 'gameOver' && (
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-black uppercase tracking-widest text-[#fcd34d]">
                {playerSets >= 3 ? 'Victory!' : 'Defeat'}
              </h2>
              <button onClick={resetMatch} className="bg-[#f59e0b] text-black font-bold uppercase tracking-widest px-8 py-3 hover:bg-white transition-colors">
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* Side Deck */}
        <div>
          <div className="text-[10px] uppercase text-[#f59e0b] tracking-widest mb-3 text-center">Your Side Deck</div>
          <div className="flex justify-center gap-4">
            {sideDeck.map((card, i) => (
              <button 
                key={i}
                onClick={() => playSideCard(i)}
                disabled={gameState !== 'playing'}
                className={`w-16 h-24 border-2 flex items-center justify-center text-xl font-black transition-transform ${gameState === 'playing' ? 'hover:-translate-y-2 cursor-pointer' : 'opacity-50 cursor-not-allowed'} ${card.type === 'plus' ? 'border-[#10b981] text-[#10b981] bg-[#10b981]/10' : 'border-[#ef4444] text-[#ef4444] bg-[#ef4444]/10'}`}
              >
                {card.type === 'plus' ? '+' : '-'}{card.value}
              </button>
            ))}
            {sideDeck.length === 0 && (
              <div className="text-xs uppercase text-white/30 tracking-widest italic py-8">Side deck empty</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
