import React, { useState, useRef, useEffect } from 'react';
import { Skull, Sparkles, Send } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { doc, getDoc, updateDoc, increment, arrayUnion } from 'firebase/firestore';

export default function HolocronVault() {
  const { activeCharacter } = useCharacter();
  const [alignment, setAlignment] = useState<'light' | 'dark'>('light');
  const [question, setQuestion] = useState('');
  const [chatLog, setChatLog] = useState<{ role: 'seeker' | 'holocron', text: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { theme } = useSettings();
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog]);


  const FORCE_POWERS = [
    { id: 'aegis_mind_trick', name: 'Aegis Mind Trick', side: 'light', desc: '10% discount across the Galactic Store.', cost: 50000 },
    { id: 'precognition', name: 'Precognition', side: 'light', desc: 'Grants +2 attempts in the Slicing Minigame.', cost: 75000 },
    { id: 'obsidian_intimidation', name: 'Obsidian Intimidation', side: 'dark', desc: 'Higher payouts when completing Syndicate Operations.', cost: 50000 },
    { id: 'force_choke', name: 'Umbra Grip', side: 'dark', desc: 'Provides a 20% bonus when selling Cargo in the Trade Network.', cost: 75000 }
  ];

  const handleUnlockPower = async (powerId: string, cost: number) => {
    if (!activeCharacter) return alert("Select a character first.");
    const db = getDb();
    const charRef = doc(db, 'characters', activeCharacter.id);
    const snap = await getDoc(charRef);
    if (!snap.exists()) return;
    
    const credits = snap.data().credits || 0;
    if (credits < cost) return alert("Insufficient credits to unlock this ancient knowledge.");
    if (snap.data().perks?.includes(powerId)) return alert("You already possess this knowledge.");

    await updateDoc(charRef, {
      credits: increment(-cost),
      perks: arrayUnion(powerId)
    });
    alert("Knowledge unlocked.");
  };

  const askHolocron = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userQ = question;
    setQuestion('');
    setChatLog(prev => [...prev, { role: 'seeker', text: userQ }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/holocron', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userQ, alignment })
      });
      const data = await res.json();
      setChatLog(prev => [...prev, { role: 'holocron', text: data.answer }]);
    } catch (e) {
      console.error(e);
      setChatLog(prev => [...prev, { role: 'holocron', text: "The signal is lost... darkness encroaches." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pt-24 px-4 max-w-4xl mx-auto min-h-screen flex flex-col">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[var(--color-primary)] tracking-widest uppercase">The Chronocube Vault</h1>
        <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--color-primary-muted)] opacity-60">Seek ancient wisdom. Choose your path.</p>
      </div>

      <div className="flex gap-4 mb-12 justify-center">
        <button 
          onClick={() => setAlignment('light')}
          className={`flex items-center gap-2 px-6 py-3 border font-bold uppercase tracking-widest text-xs transition-all ${alignment === 'light' ? 'bg-[#22d3ee]/20 border-[#22d3ee] text-[#22d3ee] shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'border-[var(--color-border)] text-white/50 hover:border-[#22d3ee]'}`}
        >
          <Sparkles size={16} /> Aegis Chronocube
        </button>
        <button 
          onClick={() => setAlignment('dark')}
          className={`flex items-center gap-2 px-6 py-3 border font-bold uppercase tracking-widest text-xs transition-all ${alignment === 'dark' ? 'bg-[#ef4444]/20 border-[#ef4444] text-[#ef4444] shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'border-[var(--color-border)] text-white/50 hover:border-[#ef4444]'}`}
        >
          <Skull size={16} /> Obsidian Wayfinder
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-8">
        
        {/* Force Powers Shop */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <h2 className="text-xl font-bold uppercase tracking-widest" style={{ color: alignment === 'light' ? '#22d3ee' : '#ef4444' }}>
            Ancient Knowledge
          </h2>
          {FORCE_POWERS.filter(p => p.side === alignment).map(power => {
            const hasPower = activeCharacter?.perks?.some(
              (perk) =>
                perk === power.id ||
                (power.id === 'aegis_mind_trick' && perk.endsWith('_mind_trick')) ||
                (power.id === 'obsidian_intimidation' && perk.endsWith('_intimidation'))
            );
            return (
              <div key={power.id} className="glass-panel border p-4 flex flex-col gap-2" style={{ borderColor: alignment === 'light' ? 'rgba(34,211,238,0.3)' : 'rgba(239,68,68,0.3)' }}>
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-white uppercase tracking-wider text-sm">{power.name}</h3>
                  <span className="text-[10px] font-mono opacity-80">{power.cost} ‡</span>
                </div>
                <p className="text-xs opacity-70 mb-2">{power.desc}</p>
                <button 
                  onClick={() => handleUnlockPower(power.id, power.cost)}
                  disabled={hasPower || !activeCharacter}
                  className="w-full py-2 text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                  style={{ 
                    backgroundColor: hasPower ? 'transparent' : (alignment === 'light' ? 'rgba(34,211,238,0.2)' : 'rgba(239,68,68,0.2)'),
                    color: alignment === 'light' ? '#22d3ee' : '#ef4444',
                    border: '1px solid',
                    borderColor: alignment === 'light' ? '#22d3ee' : '#ef4444'
                  }}
                >
                  {hasPower ? 'Mastered' : 'Unlock'}
                </button>
              </div>
            );
          })}
        </div>
        
        <div className="md:col-span-2 grid md:grid-cols-2 gap-8 items-center">
        {/* 3D Holocron Render */}
        <div className="flex justify-center items-center h-64 md:h-96 perspective-[1000px]">
          {alignment === 'light' ? (
            <div className="relative w-32 h-32 md:w-48 md:h-48 transform-style-3d animate-[spin_10s_linear_infinite]">
              {/* Aegis Cube */}
              <div className="absolute inset-0 border-2 border-[#22d3ee] bg-[#22d3ee]/10 backdrop-blur-sm shadow-[0_0_30px_rgba(34,211,238,0.5)] transform translate-z-[64px] md:translate-z-[96px]" />
              <div className="absolute inset-0 border-2 border-[#22d3ee] bg-[#22d3ee]/10 backdrop-blur-sm shadow-[0_0_30px_rgba(34,211,238,0.5)] transform -translate-z-[64px] md:-translate-z-[96px]" />
              <div className="absolute inset-0 border-2 border-[#22d3ee] bg-[#22d3ee]/10 backdrop-blur-sm shadow-[0_0_30px_rgba(34,211,238,0.5)] transform rotate-y-90 translate-z-[64px] md:translate-z-[96px]" />
              <div className="absolute inset-0 border-2 border-[#22d3ee] bg-[#22d3ee]/10 backdrop-blur-sm shadow-[0_0_30px_rgba(34,211,238,0.5)] transform -rotate-y-90 translate-z-[64px] md:translate-z-[96px]" />
              <div className="absolute inset-0 border-2 border-[#22d3ee] bg-[#22d3ee]/10 backdrop-blur-sm shadow-[0_0_30px_rgba(34,211,238,0.5)] transform rotate-x-90 translate-z-[64px] md:translate-z-[96px]" />
              <div className="absolute inset-0 border-2 border-[#22d3ee] bg-[#22d3ee]/10 backdrop-blur-sm shadow-[0_0_30px_rgba(34,211,238,0.5)] transform -rotate-x-90 translate-z-[64px] md:translate-z-[96px]" />
            </div>
          ) : (
            <div className="relative w-32 h-32 md:w-48 md:h-48 transform-style-3d animate-[spin_10s_linear_infinite] rotate-x-[-20deg]">
              {/* Obsidian Pyramid (Tetrahedron approximation via CSS is tricky, we'll use a glowing diamond/octahedron for dramatic effect) */}
              <div className="absolute inset-0 w-full h-full">
                <div className="absolute left-1/2 top-0 w-0 h-0 border-l-[64px] border-r-[64px] border-b-[100px] border-transparent border-b-[#ef4444]/40 -translate-x-1/2 origin-bottom transform rotate-x-[35deg] translate-z-[35px] drop-shadow-[0_0_15px_#ef4444]" />
                <div className="absolute left-1/2 top-0 w-0 h-0 border-l-[64px] border-r-[64px] border-b-[100px] border-transparent border-b-[#ef4444]/40 -translate-x-1/2 origin-bottom transform -rotate-x-[35deg] translate-z-[-35px] drop-shadow-[0_0_15px_#ef4444]" />
                <div className="absolute left-1/2 top-0 w-0 h-0 border-l-[64px] border-r-[64px] border-b-[100px] border-transparent border-b-[#ef4444]/60 -translate-x-1/2 origin-bottom transform rotate-y-90 rotate-x-[35deg] translate-z-[35px] drop-shadow-[0_0_15px_#ef4444]" />
                <div className="absolute left-1/2 top-0 w-0 h-0 border-l-[64px] border-r-[64px] border-b-[100px] border-transparent border-b-[#ef4444]/60 -translate-x-1/2 origin-bottom transform rotate-y-[-90deg] rotate-x-[35deg] translate-z-[35px] drop-shadow-[0_0_15px_#ef4444]" />
              </div>
              <div className="absolute inset-0 w-full h-full rotate-x-[180deg] translate-y-[100px]">
                <div className="absolute left-1/2 top-0 w-0 h-0 border-l-[64px] border-r-[64px] border-b-[100px] border-transparent border-b-[#ef4444]/40 -translate-x-1/2 origin-bottom transform rotate-x-[35deg] translate-z-[35px] drop-shadow-[0_0_15px_#ef4444]" />
                <div className="absolute left-1/2 top-0 w-0 h-0 border-l-[64px] border-r-[64px] border-b-[100px] border-transparent border-b-[#ef4444]/40 -translate-x-1/2 origin-bottom transform -rotate-x-[35deg] translate-z-[-35px] drop-shadow-[0_0_15px_#ef4444]" />
                <div className="absolute left-1/2 top-0 w-0 h-0 border-l-[64px] border-r-[64px] border-b-[100px] border-transparent border-b-[#ef4444]/60 -translate-x-1/2 origin-bottom transform rotate-y-90 rotate-x-[35deg] translate-z-[35px] drop-shadow-[0_0_15px_#ef4444]" />
                <div className="absolute left-1/2 top-0 w-0 h-0 border-l-[64px] border-r-[64px] border-b-[100px] border-transparent border-b-[#ef4444]/60 -translate-x-1/2 origin-bottom transform rotate-y-[-90deg] rotate-x-[35deg] translate-z-[35px] drop-shadow-[0_0_15px_#ef4444]" />
              </div>
            </div>
          )}
        </div>

        {/* Chat Interface */}
        <div className="glass-panel border-[var(--color-border)] flex flex-col h-[500px]">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatLog.length === 0 && (
              <div className="text-center text-sm text-[var(--color-primary-muted)] opacity-50 uppercase tracking-widest mt-20">
                Approach the relic... and ask your question.
              </div>
            )}
            {chatLog.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'seeker' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 text-sm ${msg.role === 'seeker' ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)]' : alignment === 'light' ? 'bg-[#22d3ee]/10 text-[#22d3ee] border border-[#22d3ee]/30' : 'bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/30'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className={`flex justify-start animate-pulse`}>
                <div className={`p-3 text-sm ${alignment === 'light' ? 'text-[#22d3ee]' : 'text-[#ef4444]'}`}>
                  The chronocube hums with power...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          
          <form onSubmit={askHolocron} className="p-4 border-t border-[var(--color-border)] flex gap-2">
            <input 
              type="text"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Ask the ancients..."
              className="flex-1 bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-4 py-2 text-sm focus:outline-none focus:border-[var(--color-primary)] placeholder-[var(--color-primary-muted)] placeholder-opacity-50"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={isLoading || !question.trim()}
              className="bg-[var(--color-primary)] text-[var(--color-bg-deep)] px-4 py-2 hover:bg-white transition-colors disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </form>
        </div>

        </div>
      </div>
    </div>
  );
}
