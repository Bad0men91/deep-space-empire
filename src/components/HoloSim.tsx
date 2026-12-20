import React, { useState, useEffect, useRef } from 'react';
import { getFirebaseAuth, getDb } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useCharacter } from '../contexts/CharacterContext';
import { Terminal, Send, Bot, Skull, Trophy } from 'lucide-react';
import { Character } from '../types';
import * as d3 from 'd3'; // for some cool effects maybe later

interface SimMessage {
  role: 'user' | 'ai';
  text: string;
}

export default function HoloSim() {
  const [messages, setMessages] = useState<SimMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeChar, setActiveChar] = useState<Character | null>(null);
  const [inMission, setInMission] = useState(false);
  const [missionStatus, setMissionStatus] = useState<'active' | 'success' | 'failed' | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();
  const db = getDb();

  useEffect(() => {
    // Quick load character
    if (auth.currentUser) {
      // Just fetching the first character for simplicity in sim
      import('firebase/firestore').then(({ query, collection, where, getDocs }) => {
        const q = query(collection(db, 'characters'), where('userId', '==', auth.currentUser!.uid));
        getDocs(q).then(snap => {
          if (!snap.empty) {
            setActiveChar({ id: snap.docs[0].id, ...snap.docs[0].data() } as Character);
          }
        });
      });
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const startMission = async () => {
    setInMission(true);
    setMissionStatus('active');
    setLoading(true);
    setMessages([]);
    
    try {
      const res = await fetch('/api/ai/holo-sim/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ character: activeChar })
      });
      const data = await res.json();
      setMessages([{ role: 'ai', text: data.response }]);
    } catch (e) {
      console.error(e);
      setMessages([{ role: 'ai', text: 'Error connecting to Holo-Sim.' }]);
    }
    setLoading(false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || missionStatus !== 'active') return;

    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/holo-sim/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: userText, 
          history: messages,
          character: activeChar 
        })
      });
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: 'ai', text: data.response }]);
      
      if (data.status === 'success') {
        setMissionStatus('success');
        if (auth.currentUser) {
          if (!activeCharacter) return;
          const uRef = doc(db, 'characters', activeCharacter.id);
          const uSnap = await getDoc(uRef);
          if (uSnap.exists()) {
            await updateDoc(uRef, { credits: (uSnap.data().credits || 0) + (data.reward || 1000) });
          }
        }
      } else if (data.status === 'failed') {
        setMissionStatus('failed');
      }

    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'ai', text: 'Sim disconnected.' }]);
    }
    setLoading(false);
  };

  if (!activeChar) {
    return <div className="text-center py-20 text-[var(--color-primary-muted)] uppercase tracking-widest text-xs">Create a character first to enter the Holo-Sim.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100dvh-120px)] border border-[var(--color-border)] bg-[var(--color-bg-main)]">
      <div className="p-4 border-b border-[var(--color-border)] bg-[var(--color-bg-panel)] flex justify-between items-center shrink-0">
        <h2 className="text-xl font-black text-[#0ea5e9] tracking-widest uppercase flex items-center gap-2">
          <Terminal size={20} /> Holo-Sim Combat Training
        </h2>
        {!inMission ? (
          <button 
            onClick={startMission}
            className="bg-[#0ea5e9] text-black px-4 py-1 text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-colors"
          >
            Initialize Simulation
          </button>
        ) : (
          <button 
            onClick={() => { setInMission(false); setMissionStatus(null); setMessages([]); }}
            className="border border-[var(--color-border)] text-white/50 hover:text-white px-4 py-1 text-[10px] uppercase tracking-widest transition-colors"
          >
            Abort
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono">
        {!inMission ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center">
            <Bot size={64} className="mb-4 text-[#0ea5e9]" />
            <p className="uppercase tracking-[0.2em] text-xs">Simulation Offline</p>
            <p className="text-[10px] mt-2 max-w-md">Enter the Holo-Sim to participate in AI-generated solo combat scenarios. Success yields credits and experience.</p>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-[#0ea5e9]/20 border border-[#0ea5e9]/50 text-white' 
                    : 'bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-[var(--color-primary-muted)]'
                }`}>
                  {msg.role === 'ai' && <div className="text-[10px] text-[#0ea5e9] mb-1 font-bold">SYSTEM // OVERSEER</div>}
                  {msg.role === 'user' && <div className="text-[10px] text-white/50 mb-1 font-bold text-right">{activeChar.name}</div>}
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start animate-pulse">
                <div className="p-3 bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-[#0ea5e9] text-xs">
                  Processing tactical variables...
                </div>
              </div>
            )}
            
            {missionStatus === 'success' && (
              <div className="p-4 bg-green-500/20 border border-green-500 text-green-400 text-center flex flex-col items-center gap-2 mt-4">
                <Trophy size={24} />
                <span className="uppercase font-bold tracking-widest text-sm">Simulation Complete - Victory</span>
                <span className="text-xs">Credits Transferred to Account.</span>
              </div>
            )}
            {missionStatus === 'failed' && (
              <div className="p-4 bg-red-500/20 border border-red-500 text-red-400 text-center flex flex-col items-center gap-2 mt-4">
                <Skull size={24} />
                <span className="uppercase font-bold tracking-widest text-sm">Simulation Complete - Defeat</span>
                <span className="text-xs">Critical damage sustained. Rebooting matrix.</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {inMission && missionStatus === 'active' && (
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-bg-panel)] shrink-0">
          <form onSubmit={handleSend} className="flex gap-2">
            <input 
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="State your action..."
              className="flex-1 bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-3 text-white text-sm focus:border-[#0ea5e9] outline-none font-mono"
              disabled={loading}
            />
            <button 
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-[var(--color-border)] hover:bg-[#0ea5e9] text-white px-6 flex items-center justify-center transition-colors disabled:opacity-30"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
