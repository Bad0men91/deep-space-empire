import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { collection, query, where, getDocs, doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { Ship, Companion } from '../types';
import { Users, Send, Bot, Shield, Rocket, Wrench } from 'lucide-react';

interface StarshipInteriorProps {
  ship: Ship;
}

export default function StarshipInterior({ ship }: StarshipInteriorProps) {
  const { activeCharacter } = useCharacter();
  const db = getDb();
  const auth = getFirebaseAuth();

  const [companions, setCompanions] = useState<Companion[]>([]);
  const [stations, setStations] = useState<Record<string, string>>({}); // stationId -> companionId
  const [chatLog, setChatLog] = useState<{sender: string, text: string, time: number}[]>([
    { sender: 'Ship AI', text: 'All systems nominal. Awaiting orders, Captain.', time: Date.now() }
  ]);
  const [inputText, setInputText] = useState('');
  const [aiTyping, setAiTyping] = useState(false);

  useEffect(() => {
    if (!activeCharacter) return;
    const q = query(collection(db, 'companions'), where('characterId', '==', activeCharacter.id));
    getDocs(q).then(snap => {
      setCompanions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Companion)));
    });

    if (ship.stations) {
      setStations(ship.stations);
    }
  }, [activeCharacter, ship.stations]);

  const handleAssign = async (stationId: string, companionId: string) => {
    const newStations = { ...stations, [stationId]: companionId };
    setStations(newStations);
    await updateDoc(doc(db, 'ships', ship.id), { stations: newStations });
  };

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText.trim();
    setInputText('');
    setChatLog(prev => [...prev, { sender: activeCharacter?.name || 'Captain', text: userMsg, time: Date.now() }]);

    // Determine if any companion on the bridge should reply
    const bridgeComps = companions.filter(c => Object.values(stations).includes(c.id));
    if (bridgeComps.length === 0) return;

    // Pick one random bridge companion to reply
    const responder = bridgeComps[Math.floor(Math.random() * bridgeComps.length)];
    
    setAiTyping(true);
    try {
      const res = await fetch('/api/ai/companion-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companionName: responder.name,
          companionPersonality: responder.personality || 'Loyal crew member.',
          type: 'companion',
          message: `[On the Ship Bridge] ${userMsg}`,
          playerCharacter: activeCharacter?.name || 'Captain',
          characterFaction: activeCharacter?.faction,
          level: activeCharacter?.level || 1,
          rpTier: activeCharacter?.rpTier || 'T-1'
        })
      });
      const data = await res.json();
      if (data.reply) {
        setChatLog(prev => [...prev, { sender: responder.name, text: data.reply, time: Date.now() }]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiTyping(false);
    }
  };

  const stationList = [
    { id: 'copilot', label: 'Co-Pilot Seat', icon: <Rocket size={16} /> },
    { id: 'gunner', label: 'Gunnery Station', icon: <Shield size={16} /> },
    { id: 'mechanic', label: 'Engineering Bay', icon: <Wrench size={16} /> }
  ];

  return (
    <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-cyan-500/30 max-w-5xl mx-auto mt-4 font-mono shadow-[0_0_20px_rgba(6,182,212,0.1)]">
      <h3 className="text-sm font-bold text-cyan-500 uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-cyan-500/30 pb-2">
        <Users size={16} /> Bridge & Crew Stations
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-xs uppercase tracking-widest text-cyan-400 mb-4 border-b border-cyan-500/20 pb-2">Assign Stations</h4>
          <div className="space-y-4">
            {stationList.map(st => {
              const assignedId = stations[st.id];
              const assignedComp = companions.find(c => c.id === assignedId);
              return (
                <div key={st.id} className="bg-black/60 border border-cyan-500/30 p-4 rounded flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-cyan-500">{st.icon}</div>
                    <div>
                      <div className="text-xs font-bold text-white uppercase tracking-widest">{st.label}</div>
                      <div className="text-[10px] text-white/50">{assignedComp ? assignedComp.name : 'Unassigned'}</div>
                    </div>
                  </div>
                  <select 
                    className="bg-[#0b141e] border border-cyan-500/30 text-[10px] text-white p-1 rounded uppercase"
                    value={assignedId || ''}
                    onChange={(e) => handleAssign(st.id, e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {companions.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col h-[400px]">
          <h4 className="text-xs uppercase tracking-widest text-cyan-400 mb-4 border-b border-cyan-500/20 pb-2">Ship Comms</h4>
          
          <div className="flex-1 bg-black/60 border border-cyan-500/30 p-4 overflow-y-auto mb-4 space-y-3">
            {chatLog.map((msg, i) => (
              <div key={i} className={`text-xs ${msg.sender === (activeCharacter?.name || 'Captain') ? 'text-right' : 'text-left'}`}>
                <span className="font-bold text-cyan-500 tracking-widest uppercase opacity-70">[{msg.sender}]</span>
                <p className="text-white/80 mt-1">{msg.text}</p>
              </div>
            ))}
            {aiTyping && (
              <div className="text-xs text-left">
                <span className="font-bold text-cyan-500 tracking-widest uppercase opacity-70">[Bridge]</span>
                <p className="text-white/50 mt-1 animate-pulse">Incoming transmission...</p>
              </div>
            )}
          </div>

          <form onSubmit={handleChat} className="flex gap-2">
            <input 
              type="text" 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              className="flex-1 bg-black/60 border border-cyan-500/30 p-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              placeholder="Speak to your crew..."
            />
            <button type="submit" className="bg-cyan-500/20 border border-cyan-500 text-cyan-500 px-4 flex items-center justify-center hover:bg-cyan-500 hover:text-black transition-colors">
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
