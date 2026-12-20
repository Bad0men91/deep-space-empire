const fs = require('fs');
let content = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');

const stateAdditions = `
  const [journals, setJournals] = useState<any[]>([]);
  const [newJournal, setNewJournal] = useState('');
  const [perksTab, setPerksTab] = useState(false);
`;
content = content.replace('const [allChars, setAllChars] = useState<Character[]>([]);', 'const [allChars, setAllChars] = useState<Character[]>([]);\n' + stateAdditions);

const fetchAdditions = `
        const jQ = query(collection(db, 'characters', id, 'journals'));
        const jSnap = await getDocs(jQ);
        setJournals(jSnap.docs.map(d => ({id: d.id, ...d.data()})).sort((a,b) => b.createdAt - a.createdAt));
`;
content = content.replace("setShips(shipsSnap.docs.map(d => ({id: d.id, ...d.data()} as Ship)));", "setShips(shipsSnap.docs.map(d => ({id: d.id, ...d.data()} as Ship)));\n" + fetchAdditions);


const journalFuncs = `
  const handleAddJournal = async () => {
    if(!newJournal.trim() || !id) return;
    try {
      const { addDoc, collection } = await import('firebase/firestore');
      const docRef = await addDoc(collection(getDb(), 'characters', id, 'journals'), {
        text: newJournal.trim(),
        createdAt: Date.now()
      });
      setJournals([{ id: docRef.id, text: newJournal.trim(), createdAt: Date.now() }, ...journals]);
      setNewJournal('');
    } catch(e) {
      console.error(e);
      alert("Failed to add journal entry.");
    }
  };

  const calculateLevel = (xp: number = 0) => Math.floor(Math.sqrt(xp / 10)) + 1;
  const currentLevel = calculateLevel(character?.xp || 0);
  const nextLevelXp = Math.pow(currentLevel, 2) * 10;
  const prevLevelXp = Math.pow(currentLevel - 1, 2) * 10;
  const progressPercent = (( (character?.xp || 0) - prevLevelXp ) / (nextLevelXp - prevLevelXp)) * 100;
  
  const availablePerkPoints = currentLevel - 1 - (character?.perks?.length || 0);

  const AVAILABLE_PERKS = [
    { id: 'smugglers_luck', name: "Smuggler's Luck", desc: "10% discount on all store items." },
    { id: 'high_roller', name: "High Roller", desc: "10% increased payout on Casino and Swoop Racing wins." },
    { id: 'silver_tongue', name: "Silver Tongue", desc: "Earn 10% more credits from Holo-Sims and Bounties." }
  ];

  const handleBuyPerk = async (perkId: string) => {
    if(availablePerkPoints <= 0 || !character) return;
    try {
      const newPerks = [...(character.perks || []), perkId];
      await updateDoc(doc(getDb(), 'characters', character.id), { perks: newPerks });
      setCharacter({...character, perks: newPerks});
    } catch (e) {
      console.error(e);
    }
  };
`;
content = content.replace("if (loading) return", journalFuncs + "\n  if (loading) return");

const uiAdditions = `
      {/* XP & Perks Section */}
      <div className="glass-panel border border-[var(--color-border)] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[var(--color-primary)] font-black uppercase tracking-widest text-lg flex items-center gap-2"><Star size={20}/> Progression & Perks</h2>
          <div className="text-xs uppercase tracking-widest text-white/50">Level {currentLevel}</div>
        </div>
        
        <div className="mb-6">
          <div className="flex justify-between text-[10px] uppercase tracking-widest mb-1 text-[var(--color-primary-muted)]">
            <span>XP: {character?.xp || 0}</span>
            <span>Next: {nextLevelXp}</span>
          </div>
          <div className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] h-3">
            <div className="bg-[#fcd34d] h-full" style={{ width: \`\${Math.min(100, progressPercent)}%\` }}></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {AVAILABLE_PERKS.map(p => {
            const hasPerk = character?.perks?.includes(p.id);
            return (
              <div key={p.id} className={\`p-4 border \${hasPerk ? 'border-[#fcd34d] bg-[#fcd34d]/10' : 'border-[var(--color-border)] bg-[var(--color-bg-panel)]'} flex flex-col gap-2\`}>
                <div className="text-sm font-bold uppercase tracking-widest text-white">{p.name}</div>
                <div className="text-[10px] text-white/60 uppercase tracking-widest leading-relaxed flex-1">{p.desc}</div>
                {!hasPerk && isOwner && (
                  <button 
                    onClick={() => handleBuyPerk(p.id)}
                    disabled={availablePerkPoints <= 0}
                    className="mt-2 text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-[var(--color-bg-deep)] border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black transition-colors disabled:opacity-50"
                  >
                    {availablePerkPoints > 0 ? 'Unlock Perk' : 'Need Level Up'}
                  </button>
                )}
                {hasPerk && <div className="mt-2 text-[10px] font-bold uppercase tracking-widest text-[#fcd34d]">Unlocked</div>}
              </div>
            );
          })}
        </div>
        {isOwner && availablePerkPoints > 0 && (
          <div className="mt-4 text-[10px] font-bold text-[#0ea5e9] uppercase tracking-widest animate-pulse">
            {availablePerkPoints} Unspent Perk Point(s) Available!
          </div>
        )}
      </div>

      {/* Journal Section */}
      {isOwner && (
        <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4">
          <h2 className="text-[var(--color-primary)] font-black uppercase tracking-widest text-lg flex items-center gap-2">Personal Journal</h2>
          
          <div className="flex flex-col gap-2">
            <textarea 
              value={newJournal}
              onChange={e => setNewJournal(e.target.value)}
              placeholder="Record a private entry..."
              className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-3 text-sm text-white focus:border-[var(--color-primary)] outline-none resize-none"
              rows={3}
            />
            <button 
              onClick={handleAddJournal}
              disabled={!newJournal.trim()}
              className="self-end bg-[var(--color-bg-panel)] border border-[var(--color-primary)] text-[var(--color-primary)] px-4 py-1 text-[10px] font-bold uppercase tracking-widest hover:bg-[var(--color-primary)] hover:text-black transition-colors disabled:opacity-50"
            >
              Log Entry
            </button>
          </div>

          <div className="space-y-4 mt-6">
            {journals.length === 0 ? (
              <div className="text-[10px] opacity-60 uppercase tracking-widest bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] p-4 text-center">No journal entries.</div>
            ) : (
              journals.map(j => (
                <div key={j.id} className="bg-[var(--color-bg-panel)] border-l-2 border-[var(--color-primary)] p-4">
                  <div className="text-[9px] text-[var(--color-primary-muted)] uppercase tracking-widest mb-2">{new Date(j.createdAt).toLocaleString()}</div>
                  <div className="text-sm text-white/90 whitespace-pre-wrap">{j.text}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
`;

content = content.replace("</div >\n    </div >", "\n" + uiAdditions + "\n    </div >\n    </div >"); // Wait, end tag structure
fs.writeFileSync('src/components/CharacterProfile.tsx', content);
