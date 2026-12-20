const fs = require('fs');
let content = fs.readFileSync('src/components/CasinoGames.tsx', 'utf8');

const swoopState = `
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
      const uRef = doc(getDb(), 'users', auth.currentUser.uid);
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
            message: won ? \`Your racer won! Payout: \${payout} ₮\` : \`\${swoopRacers[winnerIndex].name} won. You lost your bet.\`,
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
`;

const swoopUI = `
        <div className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-4 flex flex-col items-center">
          <h4 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-2 flex items-center gap-2"><SkipForward size={14} /> Swoop Betting</h4>
          
          <div className="flex gap-2 w-full mb-4">
            {swoopRacers.map((r, i) => (
              <button 
                key={i}
                onClick={() => handleSwoopBet(i)}
                disabled={loadingAction}
                className={\`flex-1 border border-[var(--color-border)] p-2 text-center hover:bg-[var(--color-border)] transition-colors \${loadingAction && swoopBetIndex === i ? 'bg-[var(--color-border)]' : ''}\`}
              >
                <div className={\`text-xs font-bold uppercase tracking-wider \${r.color}\`}>{r.name}</div>
                <div className="text-[10px] text-white/50">{r.odds}x Payout</div>
              </button>
            ))}
          </div>

          {swoopResult && (
            <div className={\`w-full text-center p-2 text-xs uppercase tracking-widest font-bold \${swoopResult.win > 0 ? 'text-green-400 bg-green-500/20' : 'text-red-400 bg-red-500/20'}\`}>
              {swoopResult.message}
            </div>
          )}
        </div>
`;

content = content.replace('const isCantina', swoopState + '\n  const isCantina');
content = content.replace('{/* Pazaak Section */}', swoopUI + '\n        {/* Pazaak Section */}');

fs.writeFileSync('src/components/CasinoGames.tsx', content);
