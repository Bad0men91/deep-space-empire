import { writeFileSync } from 'fs';

const content = `import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, updateDoc, onSnapshot, arrayUnion } from 'firebase/firestore';
import { Companion } from '../types';
import { Heart, MessageSquare, Star, Shield, Zap, Send, Edit, X } from 'lucide-react';

const PRESET_COMPANIONS = [
  { id: 'c1', name: 'Kaelen Vance', role: 'Smuggler', avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Charming, reckless, always looking for a score, fiercely loyal but hides it behind sarcasm.' },
  { id: 'c2', name: 'Elara Dorne', role: 'Former Senator', avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Diplomatic, noble, highly educated, slightly naive about the underworld but determined.' },
  { id: 'c3', name: 'HK-99', role: 'Assassin Droid', avatarUrl: 'https://images.unsplash.com/photo-1535378273068-9bb67d5beacd?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Cold, highly lethal, overly formal, deeply dislikes meatbags but will protect you.' },
  { id: 'c4', name: 'Vesh', role: 'Force Mystic', avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Mysterious, speaks in riddles, deeply attuned to the Force, calm but intensely powerful.' },
  { id: 'c5', name: 'Tarik Olar', role: 'Bounty Hunter', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Stoic, professional, strictly business, driven by an unwritten code of honor.' },
  { id: 'c6', name: 'Lyra Vance', role: 'Slicer', avatarUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Cynical, hyper-intelligent, easily bored, prefers machines over organic life.' },
  { id: 'c7', name: 'Krom', role: 'Mercenary Bruiser', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Loud, boisterous, loves a good fight, fiercely protective of their crew.' },
  { id: 'c8', name: 'Zev', role: 'Underworld Fixer', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Smooth talker, always has a plan, driven by profit but has a soft spot for outcasts.' },
  { id: 'c9', name: 'Rael', role: 'Jedi Exile', avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Melancholic, deeply philosophical, struggles with the dark side, seeks redemption.' },
  { id: 'c10', name: 'Darth Krovos', role: 'Sith Acolyte', avatarUrl: 'https://images.unsplash.com/photo-1534308143481-c55f00be8bd7?q=80&w=150&h=150&auto=format&fit=crop', personality: 'Ambitious, ruthless, surprisingly articulate, respects power above all else.' }
];

export default function Companions() {
  const { activeCharacter } = useCharacter();
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [activeCompanion, setActiveCompanion] = useState<Companion | null>(null);
  const [chatLog, setChatLog] = useState<{ role: "user"|"companion", text: string }[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPersonality, setEditPersonality] = useState("");
  const [editAvatar, setEditAvatar] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog]);

  useEffect(() => {
    if (!activeCharacter) return;
    const db = getDb();
    const unsub = onSnapshot(query(collection(db, 'companions'), where('characterId', '==', activeCharacter.id)), (snap) => {
      const loaded = snap.docs.map(d => ({ id: d.id, ...d.data() } as Companion));
      setCompanions(loaded);
      
      // Update active companion with new data if they are selected
      if (activeCompanion) {
        const updatedActive = loaded.find(c => c.id === activeCompanion.id);
        if (updatedActive) setActiveCompanion(updatedActive);
      } else if (loaded.length > 0) {
        setActiveCompanion(loaded[0]);
      }
    });

    return () => unsub();
  }, [activeCharacter]);

  const handleMeetCompanion = async (preset: typeof PRESET_COMPANIONS[0]) => {
    if (!activeCharacter) return;
    const db = getDb();
    const newComp: Companion = {
      id: \`\${activeCharacter.id}_\${preset.id}\`,
      name: preset.name,
      avatarUrl: preset.avatarUrl,
      personality: preset.personality,
      relationshipStatus: 'stranger',
      affinity: 0,
      characterId: activeCharacter.id
    } as any;
    
    await setDoc(doc(db, 'companions', newComp.id), newComp);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeCompanion || !activeCharacter) return;

    const userMsg = input.trim();
    setInput("");
    setChatLog(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/companion-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          characterName: activeCharacter.name,
          companionName: activeCompanion.name,
          personality: activeCompanion.personality,
          affinity: activeCompanion.affinity,
          status: activeCompanion.relationshipStatus
        })
      });
      const data = await res.json();
      
      setChatLog(prev => [...prev, { role: 'companion', text: data.reply }]);
      
      // Update affinity based on AI evaluation
      if (data.affinityChange !== 0) {
        let newAffinity = Math.max(0, Math.min(100, activeCompanion.affinity + data.affinityChange));
        let newStatus = activeCompanion.relationshipStatus;
        
        if (newAffinity >= 90) newStatus = 'married';
        else if (newAffinity >= 75) newStatus = 'dating';
        else if (newAffinity >= 60) newStatus = 'flirting';
        else if (newAffinity >= 40) newStatus = 'friend';
        else if (newAffinity >= 20) newStatus = 'acquaintance';
        else newStatus = 'stranger';

        const db = getDb();
        await updateDoc(doc(db, 'companions', activeCompanion.id), {
          affinity: newAffinity,
          relationshipStatus: newStatus
        });
      }

    } catch (e) {
      console.error(e);
      setChatLog(prev => [...prev, { role: 'companion', text: "*Sighs* Comm link is breaking up. Try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const openEditModal = () => {
    if (!activeCompanion) return;
    setEditName(activeCompanion.name);
    setEditPersonality(activeCompanion.personality);
    setEditAvatar(activeCompanion.avatarUrl || "");
    setIsEditing(true);
  };

  const saveEdit = async () => {
    if (!activeCompanion) return;
    const db = getDb();
    await updateDoc(doc(db, 'companions', activeCompanion.id), {
      name: editName,
      personality: editPersonality,
      avatarUrl: editAvatar
    });
    setIsEditing(false);
  };

  if (!activeCharacter) {
    return <div className="text-center mt-20 text-[10px] uppercase tracking-widest opacity-60">Select a character first.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto pb-12 pt-24 px-4 flex flex-col md:flex-row gap-8 min-h-screen">
      <div className="md:w-1/3 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black text-white tracking-widest uppercase mb-2">Companions</h1>
          <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Build relationships across the stars.</p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">Your Contacts</h2>
          {companions.length === 0 ? (
            <div className="text-[10px] opacity-50 uppercase tracking-widest p-4 border border-dashed border-[var(--color-border)] text-center">No companions yet.</div>
          ) : (
            companions.map(c => (
              <button 
                key={c.id} 
                onClick={() => { setActiveCompanion(c); setChatLog([]); setIsEditing(false); }}
                className={\`flex items-center gap-4 p-3 border transition-colors text-left \${activeCompanion?.id === c.id ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-[var(--color-primary)]/50'}\`}
              >
                <img src={c.avatarUrl} alt={c.name} className="w-10 h-10 object-cover rounded-full border border-white/20" />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-white truncate">{c.name}</div>
                  <div className="text-[10px] uppercase tracking-widest flex items-center gap-1 opacity-70">
                    <Heart size={10} className={c.affinity >= 60 ? 'text-[#ef4444]' : ''} /> {c.relationshipStatus}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex flex-col gap-2 pt-6 border-t border-[var(--color-border)]">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary-muted)]">Meet New Contacts</h2>
          {PRESET_COMPANIONS.filter(p => !companions.some(c => c.id.endsWith(\`_\${p.id}\`))).map(preset => (
            <div key={preset.id} className="flex items-center justify-between p-3 border border-[var(--color-border)] bg-[var(--color-bg-main)]">
              <div>
                <div className="font-bold text-xs uppercase tracking-wider">{preset.name}</div>
                <div className="text-[9px] uppercase opacity-60">{preset.role}</div>
              </div>
              <button 
                onClick={() => handleMeetCompanion(preset)}
                className="text-[10px] uppercase tracking-widest px-3 py-1 bg-[var(--color-primary)] text-[var(--color-bg-deep)] hover:bg-white transition-colors"
              >
                Approach
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="md:w-2/3 flex flex-col glass-panel border border-[var(--color-border)] h-[600px] md:h-auto overflow-hidden relative">
        {activeCompanion ? (
          <>
            <div className="p-4 border-b border-[var(--color-border)] bg-[var(--color-bg-panel)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img src={activeCompanion.avatarUrl} alt={activeCompanion.name} className="w-12 h-12 object-cover rounded-full border-2 border-[var(--color-primary)] shadow-[0_0_10px_rgba(34,211,238,0.3)]" />
                <div>
                  <h3 className="font-black text-lg text-white tracking-widest uppercase flex items-center gap-2">
                    {activeCompanion.name}
                  </h3>
                  <div className="flex items-center gap-4 text-xs font-mono opacity-80 mt-1">
                    <span className="flex items-center gap-1"><Heart size={12} className="text-[#ef4444]" /> Affinity: {activeCompanion.affinity}/100</span>
                    <span className="uppercase text-[var(--color-primary)]">[{activeCompanion.relationshipStatus}]</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={openEditModal}
                className="p-2 border border-[var(--color-border)] bg-[var(--color-bg-main)] text-[var(--color-primary-muted)] hover:text-white hover:border-white transition-colors rounded-full"
                title="Edit Companion"
              >
                <Edit size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-black/40">
              {chatLog.length === 0 && (
                <div className="text-center text-[10px] uppercase tracking-widest opacity-50 mt-10 font-mono">
                  Comm link established. Say something.
                </div>
              )}
              {chatLog.map((msg, idx) => (
                <div key={idx} className={\`flex \${msg.role === 'user' ? 'justify-end' : 'justify-start'}\`}>
                  <div className={\`max-w-[80%] p-4 text-sm leading-relaxed shadow-lg \${
                    msg.role === 'user' 
                      ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)] rounded-tl-xl rounded-tr-xl rounded-bl-xl' 
                      : 'bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white rounded-tr-xl rounded-bl-xl rounded-br-xl'
                  }\`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[var(--color-bg-main)] border border-[var(--color-border)] text-[var(--color-primary)] p-4 rounded-tr-xl rounded-bl-xl rounded-br-xl text-xs font-mono animate-pulse">
                    Typing...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-[var(--color-border)] flex gap-2 bg-[var(--color-bg-panel)]">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Send message..."
                disabled={isLoading}
                className="flex-1 bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-primary)] placeholder-white/30"
              />
              <button 
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-[var(--color-primary)] text-[var(--color-bg-deep)] px-6 hover:bg-white transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                <Send size={18} />
              </button>
            </form>

            {/* Edit Modal */}
            {isEditing && (
              <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
                <div className="bg-[var(--color-bg-panel)] border border-[var(--color-primary)] p-6 w-full max-w-md flex flex-col gap-4 relative">
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="absolute top-2 right-2 text-[var(--color-primary-muted)] hover:text-white"
                  >
                    <X size={20} />
                  </button>
                  <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-2">Edit Contact Profile</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1">Name</label>
                      <input 
                        type="text" 
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-sm focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1">Avatar Image URL</label>
                      <input 
                        type="text" 
                        value={editAvatar}
                        onChange={e => setEditAvatar(e.target.value)}
                        className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-sm focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1">Personality Prompt</label>
                      <textarea 
                        value={editPersonality}
                        onChange={e => setEditPersonality(e.target.value)}
                        rows={4}
                        className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-sm focus:outline-none focus:border-[var(--color-primary)]"
                      />
                      <p className="text-[9px] text-[var(--color-primary-muted)] opacity-60 mt-1">This drives how they talk and act in the chat.</p>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end mt-4">
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="text-xs text-[var(--color-primary-muted)] opacity-70 hover:opacity-100 uppercase font-bold tracking-widest px-3 py-2"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={saveEdit}
                      className="bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-bold text-xs uppercase tracking-widest px-4 py-2 hover:bg-white transition-colors"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-[10px] uppercase tracking-widest opacity-50 p-10 text-center">
            Select a companion to open a comm link.
          </div>
        )}
      </div>
    </div>
  );
}
`;
writeFileSync('src/components/Companions.tsx', content);
