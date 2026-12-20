import { useState, useEffect } from 'react';
import { collection, query, getDocs, doc, updateDoc, increment, addDoc, deleteDoc, deleteField, onSnapshot } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { User, StoreItem } from '../types';
import { PLANETS } from '../lib/locations';
import { Plus, Trash, Edit, Check, X, Bot, ShieldAlert, Lock, Unlock, RefreshCw, Sparkles, UserCheck } from 'lucide-react';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';

export default function AdminPanel() {
  const [charactersList, setCharactersList] = useState<any[]>([]);
  const [storeItems, setStoreItems] = useState<StoreItem[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState<number>(1000);
  const [activeTab, setActiveTab] = useState<'characters'|'store'|'locations'|'prison'>('characters');
  const [isPardoningAll, setIsPardoningAll] = useState(false);

  // Quick Jail State
  const [selectedCharToJail, setSelectedCharToJail] = useState('');
  const [jailReasonInput, setJailReasonInput] = useState('Defaulted Galactic Loan & High Crimes');
  const [jailFacilityInput, setJailFacilityInput] = useState('Vortex Maw Imperial Penal Colony - Block AA-23');
  
  const auth = getFirebaseAuth();

  // Real-time character listener for instant state updates
  useEffect(() => {
    const db = getDb();
    const q = query(collection(db, 'characters'));
    const unsub = onSnapshot(q, (snap) => {
      setCharactersList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, (err) => {
      console.error("Characters snapshot error:", err);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const loadData = async () => {
    const db = getDb();
    
    const sQ = query(collection(db, 'store_items'));
    const sSnap = await getDocs(sQ);
    setStoreItems(sSnap.docs.map(d => ({ id: d.id, ...d.data() } as StoreItem)));
    
    const lQ = query(collection(db, 'locations'));
    const lSnap = await getDocs(lQ);
    if (lSnap.empty) {
      // seed
      const batch = [];
      for (const p of PLANETS) {
        batch.push(addDoc(collection(db, 'locations'), { name: p.name, locations: p.locations }));
      }
      await Promise.all(batch);
      const lSnap2 = await getDocs(collection(db, 'locations'));
      setLocations(lSnap2.docs.map(d => ({ id: d.id, ...d.data() })));
    } else {
      setLocations(lSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGrant = async (userId: string) => {
    if (!auth.currentUser) return;
    const db = getDb();
    try {
      await updateDoc(doc(db, 'characters', userId), {
        credits: increment(amount)
      });
      playTerminalSfx('reward');
      alert(`Granted ${amount.toLocaleString()} credits!`);
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
      alert("Failed to grant credits");
    }
  };

  const handleAdminJailCharacter = async () => {
    if (!selectedCharToJail) return alert("Select a character to remand.");
    const targetChar = charactersList.find(c => c.id === selectedCharToJail);
    if (!targetChar) return;

    try {
      const db = getDb();
      const payload = {
        isJailed: true,
        jailReason: jailReasonInput.trim(),
        jailLocation: jailFacilityInput.trim(),
        jailedAt: Date.now(),
        jailedBy: auth.currentUser?.uid || 'admin'
      };
      await updateDoc(doc(db, 'characters', selectedCharToJail), payload);
      playTerminalSfx('error');
      alert(`🚨 ${targetChar.name} has been remanded to ${jailFacilityInput.trim()}.`);
      setSelectedCharToJail('');
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
      alert("Failed to issue detention warrant.");
    }
  };

  const handleAdminPardonCharacter = async (charId: string) => {
    const targetChar = charactersList.find(c => c.id === charId);
    if (!targetChar) return;

    try {
      const db = getDb();
      await updateDoc(doc(db, 'characters', charId), {
        isJailed: false,
        jailReason: deleteField(),
        jailLocation: deleteField(),
        jailedAt: deleteField(),
        jailedBy: deleteField()
      });
      playTerminalSfx('reward');
      alert(`🕊️ ${targetChar.name} has been officially pardoned and released.`);
    } catch (e: any) {
      console.error("Admin pardon failed:", e);
      playTerminalSfx('error');
      alert(`Failed to release character: ${e?.message || 'Unknown error'}`);
    }
  };

  const handleAdminPardonAllInmates = async () => {
    const jailedChars = charactersList.filter(c => c.isJailed);
    if (jailedChars.length === 0) {
      return alert("There are no incarcerated citizens at this time.");
    }

    const confirmPardon = confirm(`Issue High Command General Amnesty and pardon ALL ${jailedChars.length} incarcerated citizens?`);
    if (!confirmPardon) return;

    setIsPardoningAll(true);
    try {
      const db = getDb();
      const updates = jailedChars.map(c => 
        updateDoc(doc(db, 'characters', c.id), {
          isJailed: false,
          jailReason: deleteField(),
          jailLocation: deleteField(),
          jailedAt: deleteField(),
          jailedBy: deleteField()
        })
      );
      await Promise.all(updates);
      playTerminalSfx('reward');
      alert(`🕊️ General Amnesty Granted: All ${jailedChars.length} inmates have been released.`);
    } catch (e: any) {
      console.error("General amnesty failed:", e);
      playTerminalSfx('error');
      alert(`Failed to release all inmates: ${e?.message || 'Error occurred'}`);
    } finally {
      setIsPardoningAll(false);
    }
  };
  
  const [newItem, setNewItem] = useState<Partial<StoreItem>>({ name: '', category: 'real estate', price: 1000, description: '' });
  
  const handleAddItem = async () => {
    if (!newItem.name || !newItem.description || !newItem.price) return alert("Fill all fields");
    const db = getDb();
    try {
      const docRef = await addDoc(collection(db, 'store_items'), newItem);
      setStoreItems([...storeItems, { id: docRef.id, ...newItem } as StoreItem]);
      setNewItem({ name: '', category: 'real estate', price: 1000, description: '' });
      alert("Item added");
    } catch (e) {
      console.error(e);
      alert("Failed to add item");
    }
  };

  const handleAddPlanet = async () => {
    const name = prompt("Planet Name:");
    if (!name) return;
    const db = getDb();
    try {
      const docRef = await addDoc(collection(db, 'locations'), { name, locations: [] });
      setLocations([...locations, { id: docRef.id, name, locations: [] }]);
    } catch (e) {
      console.error(e);
    }
  };

  
  const handleGeneratePlanetaryEvent = async (planetId: string, planetName: string) => {
    try {
      const res = await fetch('/api/ai/generate-planetary-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planetName })
      });
      const data = await res.json();
      if (data.event) {
        await updateDoc(doc(getDb(), 'locations', planetId), { activeEvent: data.event });
        setLocations(locations.map(l => l.id === planetId ? { ...l, activeEvent: data.event } : l));
      }
    } catch (e) {
      console.error(e);
      alert("Failed to generate event");
    }
  };

  const handleAddLocationToPlanet = async (planetId: string, currentLocations: string[]) => {
    const name = prompt("New Location Name:");
    if (!name) return;
    const db = getDb();
    try {
      const newLocs = [...currentLocations, name];
      await updateDoc(doc(db, 'locations', planetId), { locations: newLocs });
      setLocations(locations.map(l => l.id === planetId ? { ...l, locations: newLocs } : l));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="text-center mt-20 text-[10px] uppercase font-mono tracking-widest opacity-60 animate-pulse">Establishing secure link...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black text-white tracking-widest uppercase mb-2">Central Bank Administration</h1>
        <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Admin interface for managing the galaxy.</p>
      </div>
      
      <div className="flex gap-4 border-b border-[var(--color-border)] pb-2 overflow-x-auto whitespace-nowrap">
        {(['characters', 'store', 'locations', 'prison'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`uppercase tracking-widest text-xs font-bold px-4 py-2 transition-colors flex items-center gap-1.5 ${activeTab === tab ? 'text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-primary-muted)] opacity-50 hover:opacity-100'}`}
          >
            {tab === 'prison' ? <><ShieldAlert size={14} /> Prison & Detention</> : tab}
          </button>
        ))}
      </div>

      {activeTab === 'characters' && (
        <div className="bg-[var(--color-bg-main)]/60 border border-[var(--color-border)] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <label className="block text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest mb-1">Grant Amount</label>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white px-4 py-2 focus:border-[var(--color-primary)] outline-none transition-colors w-full md:w-64"
              />
            </div>
            {charactersList.some(c => c.isJailed) && (
              <button
                onClick={handleAdminPardonAllInmates}
                disabled={isPardoningAll}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50"
              >
                <Unlock size={14} /> Release All Inmates ({charactersList.filter(c => c.isJailed).length})
              </button>
            )}
          </div>

          <div className="space-y-2">
            {charactersList.map(user => (
              <div key={user.id} className={`flex items-center justify-between bg-[var(--color-bg-panel)] p-4 border ${user.isJailed ? 'border-red-600/60 bg-red-950/20' : 'border-[var(--color-border)]'}`}>
                <div className="flex flex-col">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    {user.name} <span className="opacity-50 text-xs">({user.faction})</span>
                    {user.isJailed && (
                      <span className="text-[9px] bg-red-600/30 text-red-300 border border-red-500/50 px-2 py-0.5 uppercase tracking-widest font-mono flex items-center gap-1">
                        <Lock size={10} /> Incarcerated
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#fcd34d] font-mono mt-1 opacity-80">{(user.credits || 0).toLocaleString()} ‡</div>
                  
                  {/* Force Alignment Slider */}
                  <div className="mt-4 w-48">
                    <label className="text-[9px] uppercase tracking-widest text-[var(--color-primary)] font-bold mb-1 flex items-center justify-between">
                      <span>Alignment</span>
                      <span className={user.alignment !== undefined ? (user.alignment >= 50 ? 'text-cyan-400' : 'text-red-500') : 'text-slate-400'}>
                        {user.alignment !== undefined ? user.alignment : 50}
                      </span>
                    </label>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={user.alignment !== undefined ? user.alignment : 50}
                      onChange={async (e) => {
                        const val = Number(e.target.value);
                        const db = getDb();
                        await updateDoc(doc(db, 'characters', user.id), { alignment: val });
                      }}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer outline-none"
                    />
                    <div className="flex justify-between text-[8px] uppercase tracking-wider text-slate-500 mt-1">
                      <span>Dark</span>
                      <span>Light</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {user.isJailed && (
                    <button 
                      onClick={() => handleAdminPardonCharacter(user.id)}
                      className="border border-emerald-500/60 bg-emerald-950/40 hover:bg-emerald-600 hover:text-white text-emerald-300 px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center gap-1"
                    >
                      <Unlock size={12} /> Pardon
                    </button>
                  )}
                  <button 
                    onClick={() => handleGrant(user.id)}
                    className="border border-[var(--color-border)] hover:bg-[var(--color-primary)] hover:text-[var(--color-bg-deep)] hover:border-[var(--color-primary)] text-[var(--color-primary-muted)] px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors"
                  >
                    Grant Credits
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'store' && (
        <div className="bg-[var(--color-bg-main)]/60 border border-[var(--color-border)] p-6 space-y-6">
          <h2 className="text-[var(--color-primary)] uppercase tracking-widest text-sm font-bold">Add New Store Item</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Name" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white px-4 py-2 text-sm focus:border-[var(--color-primary)] outline-none" />
            <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value as any})} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white px-4 py-2 text-sm focus:border-[var(--color-primary)] outline-none">
              <option value="real estate">Real Estate</option>
              <option value="ships">Ships</option>
              <option value="vehicles">Vehicles</option>
              <option value="weapons">Weapons</option>
              <option value="sabers">Sabers</option>
              <option value="synth-units">Synth-Units</option>
              <option value="mercenaries">Mercenaries</option>
              <option value="ship parts">Ship Parts</option>
            </select>
            <input type="number" placeholder="Price" value={newItem.price} onChange={e => setNewItem({...newItem, price: Number(e.target.value)})} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white px-4 py-2 text-sm focus:border-[var(--color-primary)] outline-none" />
            <input placeholder="Image URL (optional)" value={newItem.imageUrl || ''} onChange={e => setNewItem({...newItem, imageUrl: e.target.value})} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white px-4 py-2 text-sm focus:border-[var(--color-primary)] outline-none" />
            <textarea placeholder="Description" value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white px-4 py-2 text-sm md:col-span-2 focus:border-[var(--color-primary)] outline-none h-24 resize-none" />
          </div>
          <button onClick={handleAddItem} className="bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-bold uppercase tracking-widest text-xs px-6 py-2 flex items-center gap-2 hover:bg-[var(--color-primary-muted)] transition-colors"><Plus size={14}/> Add Item</button>
          
          <div className="mt-8 pt-8 border-t border-[var(--color-border)]">
            <h3 className="text-[var(--color-primary-muted)] uppercase tracking-widest text-xs font-bold mb-4">Existing Items</h3>
            <div className="space-y-2">
              {storeItems.map(item => (
                <div key={item.id} className="flex justify-between items-center bg-[var(--color-bg-panel)] p-3 border border-[var(--color-border)]">
                  <div>
                    <div className="text-white text-sm font-bold">{item.name}</div>
                    <div className="text-[10px] text-[#fcd34d] uppercase tracking-widest">{item.category} • {item.price} ‡</div>
                  </div>
                  <button onClick={async () => {
                    if (confirm("Delete item?")) {
                      await deleteDoc(doc(getDb(), 'store_items', item.id));
                      setStoreItems(storeItems.filter(i => i.id !== item.id));
                    }
                  }} className="text-[#f43f5e] hover:text-white transition-colors p-2"><Trash size={16}/></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'locations' && (
        <div className="bg-[var(--color-bg-main)]/60 border border-[var(--color-border)] p-6 space-y-6">
          <div className="flex justify-between items-center">
             <h2 className="text-[var(--color-primary)] uppercase tracking-widest text-sm font-bold">Manage Locations</h2>
             <button onClick={handleAddPlanet} className="border border-[var(--color-primary)] text-[var(--color-primary)] font-bold uppercase tracking-widest text-[10px] px-4 py-1.5 flex items-center gap-2 hover:bg-[var(--color-primary)] hover:text-[var(--color-bg-deep)] transition-colors"><Plus size={12}/> Add Planet</button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {locations.map(planet => (
              <div key={planet.id} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-4">
                <div className="flex justify-between items-center mb-3 pb-2 border-b border-[var(--color-border)]">
                   <h3 className="text-white font-bold tracking-wider uppercase text-sm">{planet.name}</h3>
                   <div className="flex gap-2">
                     
                     <button onClick={() => handleGeneratePlanetaryEvent(planet.id, planet.name)} className="text-[#fcd34d] hover:text-[#fff]" title="Generate Planetary Event"><Bot size={14}/></button>
                     <button onClick={() => handleAddLocationToPlanet(planet.id, planet.locations)} className="text-[var(--color-primary-muted)] hover:text-[var(--color-primary)]"><Plus size={14}/></button>

                     <button onClick={async () => {
                        if (confirm("Delete planet?")) {
                          await deleteDoc(doc(getDb(), 'locations', planet.id));
                          setLocations(locations.filter(l => l.id !== planet.id));
                        }
                     }} className="text-[#f43f5e] hover:text-white"><Trash size={14}/></button>
                   </div>
                </div>
                
                {planet.activeEvent && <div className="text-[10px] text-[#fcd34d] mb-2 italic">"{planet.activeEvent}"</div>}
                <div className="space-y-1">

                  {planet.locations.map((loc: string, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-xs text-[var(--color-primary-muted)] px-2 py-1 bg-[var(--color-bg-main)]">
                      <span>{loc}</span>
                      <button onClick={async () => {
                        const newLocs = planet.locations.filter((l: string) => l !== loc);
                        await updateDoc(doc(getDb(), 'locations', planet.id), { locations: newLocs });
                        setLocations(locations.map(l => l.id === planet.id ? { ...l, locations: newLocs } : l));
                      }} className="text-[#f43f5e] opacity-50 hover:opacity-100"><X size={12}/></button>
                    </div>
                  ))}
                  {planet.locations.length === 0 && <div className="text-[10px] uppercase opacity-40 italic">No locations</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'prison' && (
        <div className="bg-[var(--color-bg-main)]/60 border border-[var(--color-border)] p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
            <div>
              <h2 className="text-red-400 uppercase tracking-widest text-sm font-bold flex items-center gap-2">
                <ShieldAlert size={16} /> Planetary Prison & Incarceration Administration
              </h2>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
                Manage high-security detention, defaulted loan sentences, and citizen pardons.
              </p>
            </div>
            <span className="text-xs font-mono text-red-400 bg-red-950/50 px-2.5 py-1 border border-red-600/40">
              {charactersList.filter(c => c.isJailed).length} Inmates Conconfined
            </span>
          </div>

          {/* Quick Remand Warrant Form */}
          <div className="p-4 bg-[var(--color-bg-panel)] border border-red-600/40 space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Lock size={14} className="text-red-400" /> Issue Quick Detention Warrant
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-400 mb-1">Target Citizen</label>
                <select
                  value={selectedCharToJail}
                  onChange={e => setSelectedCharToJail(e.target.value)}
                  className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                >
                  <option value="">-- Select Character --</option>
                  {charactersList.filter(c => !c.isJailed).map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.faction})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-400 mb-1">Facility</label>
                <select
                  value={jailFacilityInput}
                  onChange={e => setJailFacilityInput(e.target.value)}
                  className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                >
                  <option value="Vortex Maw Imperial Penal Colony - Block AA-23">Vortex Maw Imperial Penal Colony (Spice Mines)</option>
                  <option value="Oovo IV Asteroid Maximum Security">Oovo IV Asteroid Maximum Security</option>
                  <option value="Aethelgard Prime Underlevel Detention Facility 1313">Aethelgard Prime Underlevel Detention 1313</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-400 mb-1">Crime / Reason</label>
                <input 
                  type="text"
                  value={jailReasonInput}
                  onChange={e => setJailReasonInput(e.target.value)}
                  placeholder="e.g. Loan default, rule break..."
                  className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleAdminJailCharacter}
                disabled={!selectedCharToJail}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Lock size={13} /> Enforce Incarceration
              </button>
            </div>
          </div>

          {/* List of Incarcerated Citizens */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
              Currently Incarcerated Citizens
            </h3>

            {charactersList.filter(c => c.isJailed).length === 0 ? (
              <div className="p-6 text-center text-xs font-mono uppercase tracking-widest text-slate-500 border border-[var(--color-border)] bg-[var(--color-bg-panel)]">
                All detention cells are currently empty.
              </div>
            ) : (
              <div className="space-y-2">
                {charactersList.filter(c => c.isJailed).map(inmate => (
                  <div 
                    key={inmate.id}
                    className="p-4 bg-[var(--color-bg-panel)] border-2 border-red-600/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white uppercase flex items-center gap-2">
                        <Lock size={14} className="text-red-400" /> {inmate.name}
                        <span className="text-[10px] text-red-300 font-mono bg-red-950/60 px-2 py-0.5 border border-red-600/30">
                          {inmate.faction}
                        </span>
                      </div>
                      <div className="text-xs text-red-200">
                        <strong>Facility:</strong> {inmate.jailLocation || 'Vortex Maw Imperial Penal Colony'}
                      </div>
                      <div className="text-xs text-slate-300">
                        <strong>Charges:</strong> {inmate.jailReason || 'Galactic Crimes'}
                      </div>
                    </div>

                    <button
                      onClick={() => handleAdminPardonCharacter(inmate.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-widest transition-colors flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Unlock size={13} /> Pardon & Release
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
