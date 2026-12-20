import { useCharacter } from '../contexts/CharacterContext';
import React, { useState, useEffect } from 'react';
import { getDb } from '../lib/firebase';
import { collection, query, onSnapshot, addDoc, updateDoc, doc, orderBy, increment } from 'firebase/firestore';
import { Character } from '../types';
import { Target, Skull, Plus, Check } from 'lucide-react';

interface Bounty {
  id: string;
  targetId: string;
  targetName: string;
  targetAvatar: string;
  clientName: string;
  reward: number;
  status: 'open' | 'claimed';
  createdAt: any;
}

export default function BountyBoard() {
  const { activeCharacter } = useCharacter();
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [showForm, setShowForm] = useState(false);
  
  const [targetId, setTargetId] = useState('');
  const [clientName, setClientName] = useState('');
  const [reward, setReward] = useState(10000);

  useEffect(() => {
    const db = getDb();
    
    let bountyFallbackUnsub: any = null;

    // Fetch active characters to place bounties on
    const charUnsub = onSnapshot(collection(db, 'characters'), snap => {
      setCharacters(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Character)));
    }, err => {
      console.error('Character fetch error:', err);
    });

    // Fetch bounties
    const q = query(collection(db, 'bounties'), orderBy('createdAt', 'desc'));
    const bountyUnsub = onSnapshot(q, snap => {
      setBounties(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bounty)));
    }, err => {
      console.error('Bounty fetch error:', err);
      // Fallback without ordering if index is missing
      const fallbackQ = query(collection(db, 'bounties'));
      bountyFallbackUnsub = onSnapshot(fallbackQ, fallbackSnap => {
        setBounties(fallbackSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bounty)));
      }, err2 => {
        console.error('Bounty fallback fetch error:', err2);
      });
    });

    return () => { 
      charUnsub(); 
      bountyUnsub(); 
      if (bountyFallbackUnsub) bountyFallbackUnsub();
    };
  }, []);

  const placeBounty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || !clientName || reward < 1000) return;

    const targetChar = characters.find(c => c.id === targetId);
    if (!targetChar) return;

    try {
      await addDoc(collection(getDb(), 'bounties'), {
        targetId,
        targetName: targetChar.name,
        targetAvatar: targetChar.imageUrl || "",
        clientName,
        reward,
        status: 'open',
        createdAt: new Date()
      });
      setShowForm(false);
      setTargetId('');
      setClientName('');
      setReward(10000);
    } catch (e) {
      console.error("Failed to place bounty", e);
    }
  };

  const claimBounty = async (id: string, rewardValue: number) => {
    if (!activeCharacter) {
      alert("You must select a character to claim a bounty.");
      return;
    }
    try {
      const db = getDb();
      await updateDoc(doc(db, 'bounties', id), { status: 'claimed' });
      
      const matDrops = ['titansteel', 'plastoid', 'tibanna_gas', 'blaster_gas'];
      if (rewardValue > 25000) matDrops.push('beskar_flake', 'micro_circuit');
      
      const drops: Record<string, number> = {};
      const numDrops = Math.floor(Math.random() * 3) + 1; // 1 to 3 materials
      for (let i = 0; i < numDrops; i++) {
         const mat = matDrops[Math.floor(Math.random() * matDrops.length)];
         const amount = Math.floor(Math.random() * 5) + 2;
         drops[mat] = (drops[mat] || 0) + amount;
      }
      
      const updateData: any = {
        credits: increment(rewardValue || 0)
      };
      
      let dropMsg = '';
      Object.keys(drops).forEach(mat => {
        updateData[`salvageMaterials.${mat}`] = increment(drops[mat]);
        dropMsg += `\n+${drops[mat]} ${mat.replace('_', ' ')}`;
      });
      
      await updateDoc(doc(db, 'characters', activeCharacter.id), updateData);
      alert(`Bounty claimed! ${rewardValue} ‡ added.\n\nSalvaged from target:${dropMsg}`);
    } catch (e) {
      console.error("Failed to claim bounty", e);
    }
  };

  return (
    <div className="pt-24 px-4 max-w-6xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#ef4444] tracking-widest uppercase flex items-center gap-3">
            <Target className="animate-pulse" /> Hunters Guild Board
          </h1>
          <p className="text-[10px] tracking-[0.2em] uppercase text-white/60">No Disintegrations Without Express Permission.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-[#ef4444] hover:bg-white text-black px-4 py-2 font-bold text-xs uppercase tracking-widest transition-colors"
        >
          <Plus size={16} /> Place Bounty
        </button>
      </div>

      {showForm && (
        <form onSubmit={placeBounty} className="glass-panel p-6 border-[#ef4444]/30 mb-8 max-w-md">
          <h3 className="text-[#ef4444] font-bold uppercase tracking-widest text-sm mb-4">Register New Hit</h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest text-white/50 block mb-1">Select Target</label>
              <select 
                value={targetId}
                onChange={e => setTargetId(e.target.value)}
                className="w-full bg-black/50 border border-[#ef4444]/50 text-white p-2 text-sm focus:border-[#ef4444] outline-none"
                required
              >
                <option value="">-- Choose Character --</option>
                {characters.map(c => (
                  <option key={c.id} value={c.id!}>{c.name} ({c.faction})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest text-white/50 block mb-1">Client Alias</label>
              <input 
                type="text"
                value={clientName}
                onChange={e => setClientName(e.target.value)}
                placeholder="Who is paying?"
                className="w-full bg-black/50 border border-[#ef4444]/50 text-white p-2 text-sm focus:border-[#ef4444] outline-none"
                required
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-widest text-white/50 block mb-1">Reward (Credits)</label>
              <input 
                type="number"
                value={reward}
                onChange={e => setReward(Number(e.target.value))}
                min="1000"
                step="1000"
                className="w-full bg-black/50 border border-[#ef4444]/50 text-white p-2 text-sm focus:border-[#ef4444] outline-none"
                required
              />
            </div>
            <button type="submit" className="w-full bg-[#ef4444] text-black font-bold uppercase tracking-widest py-2 hover:bg-white transition-colors">
              Submit to Guild
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {bounties.map(bounty => (
          <div key={bounty.id} className="relative group perspective-[1000px]">
            <div className={`border p-4 bg-[#0a0505] flex flex-col items-center text-center transition-all duration-500 ${bounty.status === 'claimed' ? 'border-[#10b981]/50 opacity-60' : 'border-[#ef4444] glow-border transform-style-3d group-hover:rotate-y-12'}`}>
              
              <h2 className="text-3xl font-black text-[#ef4444] tracking-[0.3em] uppercase mb-4">Wanted</h2>
              
              <div className="w-40 h-40 mb-4 border-2 border-[#ef4444] p-1 bg-black relative">
                <img referrerPolicy="no-referrer" src={bounty.targetAvatar || undefined} alt={bounty.targetName} className={`w-full h-full object-cover filter ${bounty.status === 'open' ? 'grayscale contrast-125 sepia-[0.3] hue-rotate-[-30deg]' : 'grayscale contrast-200'}`} />
                {bounty.status === 'open' && <div className="absolute inset-0 bg-[#ef4444]/10 pointer-events-none mix-blend-overlay"></div>}
                
                {bounty.status === 'claimed' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                    <span className="text-[#10b981] font-black text-2xl uppercase tracking-widest -rotate-12 border-4 border-[#10b981] p-2">Claimed</span>
                  </div>
                )}
              </div>
              
              <div className="w-full border-t border-[#ef4444]/30 pt-4 mb-4">
                <div className="text-sm font-bold text-white uppercase tracking-widest mb-1">{bounty.targetName}</div>
                <div className="text-[10px] text-[#ef4444] uppercase tracking-widest">Dead or Alive</div>
              </div>

              <div className="w-full bg-[#ef4444]/10 border border-[#ef4444]/30 py-2 mb-4">
                <div className="text-2xl font-black text-[#fcd34d] tracking-widest">{(bounty.reward || 0).toLocaleString()} ¢</div>
                <div className="text-[9px] uppercase text-white/50 tracking-widest">Issued by: {bounty.clientName}</div>
              </div>

              {bounty.status === 'open' && (
                <button 
                  onClick={() => claimBounty(bounty.id, bounty.reward)}
                  className="w-full py-2 border border-[#ef4444] text-[#ef4444] text-xs font-bold uppercase tracking-widest hover:bg-[#ef4444] hover:text-black transition-colors"
                >
                  Mark as Collected
                </button>
              )}
            </div>
          </div>
        ))}

        {bounties.length === 0 && (
          <div className="col-span-full py-20 text-center border border-dashed border-[#ef4444]/30 text-[#ef4444]/50 font-bold uppercase tracking-widest">
            No active bounties in this sector.
          </div>
        )}
      </div>
    </div>
  );
}
