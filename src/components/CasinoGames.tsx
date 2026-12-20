import { useCharacter } from '../contexts/CharacterContext';
import { useState } from 'react';
import { updateDoc, doc, increment, getDoc } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { Coins, Loader2, PlaySquare, SkipForward, X, Sparkles, Dices, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import SabaccTable from './SabaccTable';
import DejarikBoard from './DejarikBoard';

export default function CasinoGames({ 
  locationName, 
  characterId,
  onCreditUpdate
}: { 
  locationName?: string;
  characterId?: string;
  onCreditUpdate?: (amt: number) => void;
} = {}) {
  const { activeCharacter } = useCharacter();
  const [activeCasinoTab, setActiveCasinoTab] = useState<'sabacc' | 'dejarik' | 'slots' | 'pazaak'>('sabacc');
  const [playingSlots, setPlayingSlots] = useState(false);
  const [slotsResult, setSlotsResult] = useState<{message: string, win: number} | null>(null);
  
  // Pazaak State
  const [pazaakState, setPazaakState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [playerTotal, setPlayerTotal] = useState(0);
  const [dealerTotal, setDealerTotal] = useState(0);
  const [pazaakResult, setPazaakResult] = useState<{message: string, win: number} | null>(null);
  const [betAmount, setBetAmount] = useState(100);
  const [loadingAction, setLoadingAction] = useState(false);

  const isCasino = locationName ? locationName.toLowerCase().includes('casino') : true;
  
  const [swoopBetIndex, setSwoopBetIndex] = useState<number | null>(null);
  const [swoopResult, setSwoopResult] = useState<{winner: number, message: string, win: number} | null>(null);
  const swoopRacers = [
    { name: "Gasgano", odds: 2.5, color: "text-[#0ea5e9]" },
    { name: "Sebulba", odds: 1.5, color: "text-[#f43f5e]" },
    { name: "Ben Quadinaros", odds: 5.0, color: "text-[#10b981]" }
  ];

  const handleSwoopBet = async (index: number) => {
    const auth = getFirebaseAuth();
    if (!auth.currentUser) return;
    
    setLoadingAction(true);
    setSwoopBetIndex(index);
    setSwoopResult(null);
    
    try {
      if(!activeCharacter) return;
      const uRef = doc(getDb(), 'characters', activeCharacter.id);
      const uSnap = await getDoc(uRef);
      if (uSnap.exists()) {
        const currentCredits = uSnap.data().credits || 0;
        if (currentCredits < betAmount) {
          alert("Not enough credits");
          setLoadingAction(false);
          return;
        }
        await updateDoc(uRef, { credits: currentCredits - betAmount });
        if (onCreditUpdate) onCreditUpdate(-betAmount);
        
        setTimeout(async () => {
          // Simulate race
          const winnerIndex = Math.floor(Math.random() * 3);
          const won = winnerIndex === index;
          const payout = won ? Math.floor(betAmount * swoopRacers[index].odds) : 0;
          
          if (won) {
            await updateDoc(uRef, { credits: increment(payout) });
            if (onCreditUpdate) onCreditUpdate(payout);
          }
          
          setSwoopResult({
            winner: winnerIndex,
            message: won ? `Your racer won! Payout: ${payout} ₮` : `${swoopRacers[winnerIndex].name} won. You lost your bet.`,
            win: won ? payout : -betAmount
          });
          setLoadingAction(false);
        }, 2000);
      }
    } catch(e) {
      console.error(e);
      setLoadingAction(false);
    }
  };

  const isCantina = locationName ? (locationName.toLowerCase().includes('cantina') || locationName.toLowerCase().includes('club') || locationName.toLowerCase().includes('bar') || locationName.toLowerCase().includes('diner')) : false;

  if (locationName && !isCasino && !isCantina) return null;

  const playSlots = async () => {
    setPlayingSlots(true);
    setSlotsResult(null);
    setTimeout(async () => {
      const roll = Math.random();
      let win = 0;
      let msg = "You lost your 50 credits bet.";
      if (roll > 0.95) { win = 1000; msg = "JACKPOT! 3x Starcore Crystals! Won 1000 credits!"; }
      else if (roll > 0.8) { win = 200; msg = "Big Win! 3x Iron Vanguard! Won 200 credits!"; }
      else if (roll > 0.5) { win = 50; msg = "Push. Won 50 credits back."; }
      else { win = -50; }

      await applyCredits(win);
      setSlotsResult({ message: msg, win });
      setPlayingSlots(false);
    }, 1500);
  };

  const applyCredits = async (amount: number) => {
    const auth = getFirebaseAuth();
    try {
      const db = getDb();
      if (auth.currentUser && activeCharacter) {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(amount),
          ...(amount > 0 ? { 'stats.casinoWon': increment(amount) } : { 'stats.casinoSpent': increment(Math.abs(amount)) })
        });
        if (onCreditUpdate) {
          onCreditUpdate(amount);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const checkHasCredits = async (amount: number) => {
    const auth = getFirebaseAuth();
    const db = getDb();
    if (!auth.currentUser || !activeCharacter) return false;
    try {
      const d = await getDoc(doc(db, 'characters', activeCharacter.id));
      if (d.exists() && (d.data().credits || 0) >= amount) return true;
    } catch (err) {
      console.error(err);
    }
    return false;
  };

  const startPazaak = async () => {
    if (loadingAction) return;
    setLoadingAction(true);
    
    const hasEnough = await checkHasCredits(betAmount);
    if (!hasEnough) {
      setPazaakResult({ message: "Not enough credits.", win: 0 });
      setLoadingAction(false);
      return;
    }
    
    // Deduct bet immediately
    await applyCredits(-betAmount);
    
    setPlayerTotal(Math.floor(Math.random() * 10) + 1);
    setDealerTotal(Math.floor(Math.random() * 10) + 1);
    setPazaakState('playing');
    setPazaakResult(null);
    setLoadingAction(false);
  };

  const pazaakHit = () => {
    const card = Math.floor(Math.random() * 10) + 1;
    const newTotal = playerTotal + card;
    setPlayerTotal(newTotal);

    if (newTotal > 20) {
      endPazaak(newTotal, dealerTotal); // Bust
    }
  };

  const pazaakStand = () => {
    endPazaak(playerTotal, dealerTotal);
  };

  const endPazaak = async (pTotal: number, initialDTotal: number) => {
    setLoadingAction(true);
    
    let dTotal = initialDTotal;
    // Dealer logic (hit until 16)
    while (dTotal < 16 && pTotal <= 20) {
      dTotal += Math.floor(Math.random() * 10) + 1;
    }
    setDealerTotal(dTotal);

    let win = 0;
    let msg = "";

    if (pTotal > 20) {
      msg = `Bust! You hit ${pTotal}. Lost ${betAmount}cr.`;
    } else if (dTotal > 20) {
      win = betAmount * 2;
      msg = `Dealer Bust (${dTotal})! You win ${win}cr!`;
    } else if (pTotal > dTotal) {
      win = betAmount * 2;
      msg = `You won! (${pTotal} to ${dTotal}). Payout: ${win}cr.`;
    } else if (pTotal === dTotal) {
      win = betAmount;
      msg = `Push. Tied at ${pTotal}. Refunded ${win}cr.`;
    } else {
      msg = `Dealer won (${dTotal} to ${pTotal}). Lost ${betAmount}cr.`;
    }

    if (win > 0) {
      await applyCredits(win);
    }
    
    setPazaakResult({ message: msg, win });
    setPazaakState('gameover');
    setLoadingAction(false);
  };

  return (
    <div className="space-y-6">
      {/* Casino Sub-Navigation Bar */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-3">
        <button
          onClick={() => setActiveCasinoTab('sabacc')}
          className={`px-4 py-2.5 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeCasinoTab === 'sabacc' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <Coins className="w-4 h-4" />
          1. Valkor Spike Starfall
        </button>
        <button
          onClick={() => setActiveCasinoTab('dejarik')}
          className={`px-4 py-2.5 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeCasinoTab === 'dejarik' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          2. Holo-Chess Tactics
        </button>
        <button
          onClick={() => setActiveCasinoTab('slots')}
          className={`px-4 py-2.5 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeCasinoTab === 'slots' ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <Dices className="w-4 h-4" />
          3. Holoslots & Grav-Bike Racing
        </button>
        <button
          onClick={() => setActiveCasinoTab('pazaak')}
          className={`px-4 py-2.5 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeCasinoTab === 'pazaak' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <PlaySquare className="w-4 h-4" />
          4. Quick Vortex 20 Table
        </button>
      </div>

      {/* ACTIVE CASINO TAB CONTENT */}
      {activeCasinoTab === 'sabacc' && <SabaccTable />}
      {activeCasinoTab === 'dejarik' && <DejarikBoard />}

      {activeCasinoTab === 'slots' && (
        <div className="glass-panel border-b border-[var(--color-border)] p-4 md:p-6 flex flex-col gap-6 rounded-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#fcd34d] uppercase tracking-widest flex items-center gap-2 glow-text">
              <Coins size={16} /> 
              Holoslots & Grav-Bike Betting
            </h3>
          </div>
          
          {/* Slots Section */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
              <span className="text-xs uppercase tracking-widest text-[var(--color-primary)]">Holoslots</span>
            </div>
            <div className="flex gap-2 items-center">
              <button 
                onClick={playSlots}
                disabled={playingSlots}
                className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] hover:border-[#fcd34d] hover:text-[#fcd34d] px-4 py-2 text-[10px] uppercase font-bold tracking-widest flex items-center gap-2 disabled:opacity-50"
              >
                {playingSlots ? <Loader2 size={12} className="animate-spin" /> : null}
                Spin (50cr)
              </button>
              {slotsResult && (
                <div className={`text-xs font-bold p-2 border ml-auto flex items-center gap-2 ${slotsResult.win > 0 ? 'bg-green-950/30 text-green-400 border-green-500/50' : slotsResult.win === 0 ? 'bg-yellow-950/30 text-yellow-400 border-yellow-500/50' : 'bg-red-950/30 text-red-400 border-red-500/50'}`}>
                  {slotsResult.message}
                  <button onClick={() => setSlotsResult(null)} className="hover:text-white transition-colors"><X size={14} /></button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-4 flex flex-col items-center">
            <h4 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-2 flex items-center gap-2"><SkipForward size={14} /> Grav-Bike Betting</h4>
            
            <div className="flex gap-2 w-full mb-4">
              {swoopRacers.map((r, i) => (
                <button 
                  key={i}
                  onClick={() => handleSwoopBet(i)}
                  disabled={loadingAction}
                  className={`flex-1 border border-[var(--color-border)] p-2 text-center hover:bg-[var(--color-border)] transition-colors ${loadingAction && swoopBetIndex === i ? 'bg-[var(--color-border)]' : ''}`}
                >
                  <div className={`text-xs font-bold uppercase tracking-wider ${r.color}`}>{r.name}</div>
                  <div className="text-[10px] text-white/50">{r.odds}x Payout</div>
                </button>
              ))}
            </div>

            {swoopResult && (
              <div className={`w-full text-center p-2 text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 ${swoopResult.win > 0 ? 'text-green-400 bg-green-500/20' : 'text-red-400 bg-red-500/20'}`}>
                {swoopResult.message}
                <button onClick={() => setSwoopResult(null)} className="hover:text-white transition-colors"><X size={14} /></button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeCasinoTab === 'pazaak' && (
        <div className="glass-panel border-b border-[var(--color-border)] p-4 md:p-6 flex flex-col gap-6 rounded-sm">
          <div className="my-2">
            <Link to="/pazaak" className="w-full block text-center bg-[#f59e0b]/20 border border-[#f59e0b] text-[#f59e0b] hover:bg-[#f59e0b] hover:text-black transition-all py-3 font-bold uppercase tracking-widest text-xs">
              Open Full-Screen High-Stakes Pro Vortex 20 Terminal
            </Link>
          </div>

          {/* Quick Pazaak Section */}
          <div className="flex flex-col gap-2 bg-[var(--color-bg-main)]/50 p-4 border border-[var(--color-border)]">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2 mb-2">
              <span className="text-xs uppercase tracking-widest text-[var(--color-primary)]">Mini-Vortex 20 (Target: 20)</span>
              {pazaakState === 'idle' && (
                 <div className="flex items-center gap-2">
                   <span className="text-[10px] text-[var(--color-primary-muted)] uppercase tracking-widest opacity-60">Bet:</span>
                   <input 
                     type="number" 
                     value={betAmount} 
                     onChange={e => setBetAmount(Number(e.target.value) || 0)} 
                     className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white text-xs p-1 w-16 focus:outline-none focus:border-[#fcd34d]"
                   />
                 </div>
              )}
            </div>

            {pazaakState === 'idle' || pazaakState === 'gameover' ? (
              <div className="flex flex-col gap-3">
                 <button 
                    onClick={startPazaak}
                    disabled={loadingAction || betAmount <= 0}
                    className="bg-[var(--color-bg-panel)] text-[var(--color-primary)] border border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black transition-colors px-4 py-2 text-xs uppercase font-bold tracking-widest flex items-center justify-center gap-2 disabled:opacity-50 w-full md:w-auto self-start"
                  >
                    {loadingAction ? <Loader2 size={12} className="animate-spin" /> : <PlaySquare size={14} />}
                    {pazaakState === 'gameover' ? 'Play Again' : 'Deal Cards'}
                  </button>
                  
                  {pazaakResult && (
                    <div className={`text-xs font-bold p-3 border flex items-center justify-between gap-2 ${pazaakResult.win > 0 ? 'bg-green-950/30 text-green-400 border-green-500/50' : pazaakResult.win === 0 ? 'bg-yellow-950/30 text-yellow-400 border-yellow-500/50' : 'bg-red-950/30 text-red-400 border-red-500/50'}`}>
                      <span>{pazaakResult.message}</span>
                      <button onClick={() => setPazaakResult(null)} className="hover:text-white transition-colors"><X size={14} /></button>
                    </div>
                  )}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                   <div className="flex flex-col gap-1 border border-[var(--color-border)] p-3 bg-[var(--color-bg-deep)]">
                     <span className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] opacity-60">Your Score</span>
                     <span className="text-2xl font-black text-white font-mono">{playerTotal}</span>
                   </div>
                   <div className="flex flex-col gap-1 border border-[var(--color-border)] p-3 bg-[var(--color-bg-deep)]">
                     <span className="text-[10px] uppercase tracking-widest text-red-400 opacity-60">Dealer Score</span>
                     <span className="text-2xl font-black text-white font-mono">{dealerTotal}</span>
                   </div>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={pazaakHit}
                    disabled={loadingAction}
                    className="flex-1 bg-[var(--color-bg-panel)] border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black transition-colors px-4 py-2 text-xs uppercase font-bold tracking-widest flex items-center justify-center gap-2"
                  >
                    Hit
                  </button>
                  <button 
                    onClick={pazaakStand}
                    disabled={loadingAction}
                    className="flex-1 bg-[var(--color-bg-deep)] border border-[#fcd34d] text-[#fcd34d] hover:bg-[#fcd34d] hover:text-black transition-colors px-4 py-2 text-xs uppercase font-bold tracking-widest flex items-center justify-center gap-2"
                  >
                    <SkipForward size={14} />
                    Stand
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
