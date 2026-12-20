import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, addDoc, orderBy } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Skull, Plus } from 'lucide-react';

interface Fallen {
  id: string;
  name: string;
  epitaph: string;
  causeOfDeath: string;
  createdAt: number;
}

export default function Memorials() {
  const [fallen, setFallen] = useState<Fallen[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const auth = getFirebaseAuth();

  const [newName, setNewName] = useState('');
  const [newEpitaph, setNewEpitaph] = useState('');
  const [newCause, setNewCause] = useState('');

  useEffect(() => {
    loadFallen();
  }, []);

  const loadFallen = async () => {
    const db = getDb();
    const q = query(collection(db, 'memorials'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    setFallen(snap.docs.map(d => ({ id: d.id, ...d.data() } as Fallen)));
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEpitaph.trim()) return;
    const db = getDb();
    await addDoc(collection(db, 'memorials'), {
      name: newName,
      epitaph: newEpitaph,
      causeOfDeath: newCause,
      createdAt: Date.now()
    });
    setNewName('');
    setNewEpitaph('');
    setNewCause('');
    setShowAdd(false);
    loadFallen();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 relative min-h-screen">
      {/* Background VFX */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-900 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-900 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s'}}></div>
      </div>

      <div className="relative z-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-[0.3em] uppercase mb-2 flex items-center gap-3">
            <Skull className="text-cyan-400" size={32} /> Fallen Heroes
          </h1>
          <p className="text-xs tracking-[0.2em] uppercase opacity-60 text-cyan-200">Memorials of those who became one with the Aether.</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-black bg-cyan-400 hover:bg-white px-4 py-2 transition-colors"
        >
          <Plus size={16} /> Add Memorial
        </button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="relative z-10 bg-[var(--color-bg-main)]/90 border border-cyan-500/50 p-6 backdrop-blur"
          >
            <form onSubmit={handleAdd} className="flex flex-col gap-4">
              <input 
                value={newName} onChange={e => setNewName(e.target.value)}
                placeholder="Character Name" 
                className="bg-[var(--color-bg-panel)] border border-cyan-900 text-white px-4 py-2 outline-none focus:border-cyan-400 font-bold uppercase tracking-widest text-sm"
              />
              <input 
                value={newCause} onChange={e => setNewCause(e.target.value)}
                placeholder="Cause of Death (e.g. Slain by a Obsidian Lord on Veyron Abyss)" 
                className="bg-[var(--color-bg-panel)] border border-cyan-900 text-white px-4 py-2 outline-none focus:border-cyan-400 text-sm"
              />
              <textarea 
                value={newEpitaph} onChange={e => setNewEpitaph(e.target.value)}
                placeholder="Epitaph / Final Words" 
                className="bg-[var(--color-bg-panel)] border border-cyan-900 text-white px-4 py-3 outline-none focus:border-cyan-400 resize-none h-24 italic text-sm text-cyan-100"
              />
              <button type="submit" className="bg-cyan-500 hover:bg-white text-black font-bold uppercase tracking-widest py-3 text-xs transition-colors">
                Erect Memorial
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center text-cyan-400 text-xs tracking-widest uppercase animate-pulse py-20">Searching archives...</div>
        ) : fallen.length === 0 ? (
          <div className="col-span-full text-center text-white/40 text-xs tracking-widest uppercase py-20">The archives are empty.</div>
        ) : (
          fallen.map((f, i) => (
            <motion.div 
              key={f.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-black/60 border border-white/10 p-6 flex flex-col gap-4 hover:border-cyan-500/50 transition-colors group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-cyan-900/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-white uppercase tracking-widest mb-1">{f.name}</h3>
                <div className="text-[10px] text-red-400 uppercase tracking-widest mb-4 font-bold">{f.causeOfDeath}</div>
                <p className="text-sm text-cyan-200 italic leading-relaxed">"{f.epitaph}"</p>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
