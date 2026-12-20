import { useCharacter } from '../contexts/CharacterContext';
import { useState, useEffect } from 'react';
import { collection, query, getDocs, doc, setDoc, getDoc, updateDoc, increment, where } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { StoreItem, Character, Ship } from '../types';
import { seedStoreIfNeeded } from '../lib/seedStore';
import { Search, ShoppingCart, Filter, Fuel, Zap, CheckCircle2 } from 'lucide-react';

import ItemImage from './ItemImage';
import LootAnimation from './LootAnimation';

const categories = ['all', 'creature gear', 'beasts', 'fuel', 'real estate', 'ships', 'vehicles', 'weapons', 'sabers', 'synth-units', 'mercenaries', 'ship parts', 'crew', 'provisions'];

export default function Store() {
  const [items, setItems] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [activeShip, setActiveShip] = useState<Ship | null>(null);
  const [refueling, setRefueling] = useState(false);
  const [refuelSuccess, setRefuelSuccess] = useState<string | null>(null);
  
  const { characters } = useCharacter();
  
  const [storeNpcText, setStoreNpcText] = useState<string>('');
  const [storeNpcTyping, setStoreNpcTyping] = useState<boolean>(false);
  const [lootedItem, setLootedItem] = useState<StoreItem | null>(null);

  const auth = getFirebaseAuth();
  const { activeCharacter, setActiveCharacterId } = useCharacter();

  useEffect(() => {
    const loadShipData = async () => {
      if (!activeCharacter?.id) {
        setActiveShip(null);
        return;
      }
      try {
        const db = getDb();
        const shipQ = query(collection(db, 'ships'), where('characterId', '==', activeCharacter.id));
        const snap = await getDocs(shipQ);
        if (!snap.empty) {
          setActiveShip({ id: snap.docs[0].id, ...snap.docs[0].data() } as Ship);
        } else {
          setActiveShip(null);
        }
      } catch (err) {
        console.warn("Could not load ship for store", err);
      }
    };
    loadShipData();
  }, [activeCharacter?.id]);

  useEffect(() => {
    const loadStore = async () => {
      if (!auth.currentUser) return;
      try {
        try {
          const db = getDb();
          const adminDoc = await getDoc(doc(db, 'users', auth.currentUser!.uid));
          const isAdmin = adminDoc.exists() && adminDoc.data().role === 'admin';
          await seedStoreIfNeeded(isAdmin);
        } catch (e) {
          console.warn("Could not seed store:", e);
        }
        
        const db = getDb();
        
        // Load items
        const q = query(collection(db, 'store_items'));
        const snapshot = await getDocs(q);
        const loadedItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StoreItem));
        setItems(loadedItems);
        
        // Load user's characters for purchase assignment
        if (auth.currentUser) {
          const charQ = query(collection(db, 'characters'));
          const charSnap = await getDocs(charQ);
          const myChars = charSnap.docs
            .map(d => ({ id: d.id, ...d.data() } as Character))
            .filter(c => c.userId === auth.currentUser!.uid);
            
          
          if (myChars.length > 0) {
            
          }
        }
      } catch (e) {
        console.error("Failed to load store", e);
      } finally {
        setLoading(false);
      }
    };

    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        loadStore();
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handlePurchase = async (item: StoreItem) => {
    if (!auth.currentUser) return alert("Must be logged in");
    if (!(activeCharacter?.id)) return alert("Must select a character to receive the item");

    const hasMindTrick = activeCharacter?.perks?.some(
      (p) => p === 'aegis_mind_trick' || p.endsWith('_mind_trick')
    );
    const finalPrice = hasMindTrick ? Math.floor(item.price * 0.9) : item.price;

    const db = getDb();
    if (!activeCharacter) { alert('Select a character first.'); return; }
      const userRef = doc(db, 'characters', activeCharacter.id);
    
    try {
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) return;
      
      const credits = userDoc.data().credits || 0;
      if (credits < finalPrice) {
        return alert("Insufficient credits!");
      }

      // Deduct credits
      await updateDoc(userRef, {
        credits: increment(-finalPrice)
      });

      // Add to inventory or ships depending on category
      // Reputation update (legal market benefits Empire/Republic)
      
      if (item.category === 'ships') {
        const newShipRef = doc(collection(db, 'ships'));
        await setDoc(newShipRef, {
          userId: auth.currentUser.uid,
          characterId: (activeCharacter?.id),
          name: item.name,
          model: item.name,
          fuelCoaxium: 100,
          hullHealth: 100,
          crewMorale: 80,
          imageUrl: item.imageUrl || ''
        });
      } else if (item.category === 'fuel') {
        // Calculate fuel quantity
        let fuelAdded = 50;
        if (item.name.toLowerCase().includes('100%') || item.name.toLowerCase().includes('full')) {
          fuelAdded = 100;
        } else if (item.name.toLowerCase().includes('25%') || item.name.toLowerCase().includes('flask') || item.name.toLowerCase().includes('emergency')) {
          fuelAdded = 25;
        }

        if (activeShip) {
          const newFuel = Math.min(100, Math.max(0, (activeShip.fuelCoaxium ?? 100) + fuelAdded));
          await updateDoc(doc(db, 'ships', activeShip.id), {
            fuelCoaxium: newFuel
          });
          setActiveShip(prev => prev ? { ...prev, fuelCoaxium: newFuel } : null);
          setRefuelSuccess(`Loaded ${item.name} into ${activeShip.name} (+${fuelAdded}% Fuel Tank)!`);
          setTimeout(() => setRefuelSuccess(null), 5000);
        }

        const invRef = doc(collection(db, 'inventory'));
        await setDoc(invRef, {
          userId: auth.currentUser.uid,
          characterId: (activeCharacter?.id),
          itemId: item.id,
          name: item.name,
          category: item.category,
          description: item.description,
          price: item.price,
          fuelValue: fuelAdded,
          equipped: false,
          imageUrl: item.imageUrl || ''
        });
      } else {
        const invRef = doc(collection(db, 'inventory'));
        await setDoc(invRef, {
          userId: auth.currentUser.uid,
          characterId: (activeCharacter?.id),
          itemId: item.id,
          name: item.name,
          category: item.category,
          description: item.description,
          price: item.price,
          equipped: false,
          imageUrl: item.imageUrl || ''
        });
      }
      
      const charName = characters.find(c => c.id === (activeCharacter?.id))?.name || 'traveler';
      setStoreNpcText('');
      setStoreNpcTyping(true);
      fetch('/api/ai/store-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: item.name, playerCharacter: charName })
      })
        .then(res => res.json())
        .then(data => {
          if (data.reply) setStoreNpcText(data.reply);
        })
        .catch(console.error).finally(() => setStoreNpcTyping(false));

      setLootedItem(item);
    } catch (e) {
      console.error(e);
      alert("Transaction failed");
    }
  };

  const handleInstantRefuel = async () => {
    if (!auth.currentUser || !activeCharacter?.id) return alert("Must select a character");
    if (!activeShip) return alert("No active starship registered to this character!");

    const refuelCost = 1500;
    const db = getDb();
    const userRef = doc(db, 'characters', activeCharacter.id);

    try {
      setRefueling(true);
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) return;

      const credits = userDoc.data().credits || 0;
      if (credits < refuelCost) {
        setRefueling(false);
        return alert("Insufficient credits for instant refuel! (Requires 1,500 ‡)");
      }

      await updateDoc(userRef, { credits: increment(-refuelCost) });
      await updateDoc(doc(db, 'ships', activeShip.id), { fuelCoaxium: 100 });

      setActiveShip(prev => prev ? { ...prev, fuelCoaxium: 100 } : null);
      setRefuelSuccess(`Full hyperdrive refuel complete for ${activeShip.name} (100% Hyperflux Capacity)!`);
      setTimeout(() => setRefuelSuccess(null), 5000);
    } catch (err) {
      console.error("Refuel error", err);
      alert("Refuel failed");
    } finally {
      setRefueling(false);
    }
  };

  const allAvailableItems = [...items];

  const filteredItems = allAvailableItems.filter(item => {
    const matchesFilter = filter === 'all' || item.category === filter;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) return <div className="text-center mt-20 font-mono text-[10px] uppercase tracking-widest opacity-60 animate-pulse">Accessing Galaxy Trade Network...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white tracking-widest uppercase mb-2">Galaxy Store</h1>
        <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Secure transactions across the outer rim. All sales final.</p>
      </div>

      <div className="bg-[var(--color-bg-main)]/80 border border-[var(--color-border)] p-4 flex flex-col md:flex-row gap-4 items-center justify-between sticky top-20 z-30 shadow-2xl backdrop-blur-md">
        <div className="flex w-full md:w-auto items-center gap-2 bg-[#0b141e]/80 backdrop-blur-sm px-3 py-2 border border-[var(--color-border)] flex-1 max-w-md">
          <Search size={16} className="opacity-40 text-white" />
          <input 
            type="text" 
            placeholder="Search StarNet market..." 
            className="bg-transparent border-none outline-none text-white w-full text-xs font-mono"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto pb-2 md:pb-0">
          <Filter size={16} className="opacity-40 text-white hidden md:block mr-2" />
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`whitespace-nowrap px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors border ${
                filter === cat 
                  ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[var(--color-primary)] border-[var(--color-border)]' 
                  : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="w-full md:w-auto flex items-center gap-3">
           <span className="text-[9px] uppercase tracking-widest opacity-60 whitespace-nowrap">Deliver to:</span>
           <select 
              value={(activeCharacter?.id)}
              onChange={e => setActiveCharacterId(e.target.value)}
              className="bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] text-white px-2 py-1.5 text-xs font-bold uppercase w-full md:w-48 focus:border-[var(--color-primary)] outline-none"
           >
              {characters.length === 0 ? <option value="">No Characters</option> : null}
              {characters.map(c => (
                <option key={c.id} value={c.id} className="bg-[var(--color-bg-deep)]">{c.name}</option>
              ))}
           </select>
        </div>
      </div>

      {refuelSuccess && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-500/60 rounded flex items-center gap-3 text-emerald-300 animate-in fade-in shadow-lg">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          <span className="text-xs font-mono tracking-wider font-bold">{refuelSuccess}</span>
        </div>
      )}

      {/* Starship Refuel Depot Section */}
      {(filter === 'fuel' || filter === 'all') && activeShip && (
        <div className="p-5 rounded-lg bg-gradient-to-r from-cyan-950/40 via-[var(--color-bg-panel)] to-black border border-cyan-500/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shrink-0">
              <Fuel size={24} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded">
                  Dockside Starship Fuel Depot
                </span>
                <span className="text-xs font-mono text-slate-400">Registered Vessel: <strong className="text-white">{activeShip.name}</strong></span>
              </div>
              <div className="flex items-center gap-4 mt-2">
                <div className="w-48 bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-700">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      (activeShip.fuelCoaxium ?? 100) > 50 
                        ? 'bg-gradient-to-r from-cyan-500 to-emerald-400' 
                        : (activeShip.fuelCoaxium ?? 100) > 20 
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400' 
                        : 'bg-red-500 animate-pulse'
                    }`}
                    style={{ width: `${Math.max(5, Math.min(100, activeShip.fuelCoaxium ?? 100))}%` }}
                  />
                </div>
                <span className="text-xs font-mono font-bold text-cyan-300">
                  {Math.round(activeShip.fuelCoaxium ?? 100)}% Hyperflux Fuel
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleInstantRefuel}
            disabled={refueling || (activeShip.fuelCoaxium ?? 100) >= 100}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-black font-bold uppercase tracking-widest text-xs rounded transition-all shadow-md shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Zap size={14} className="fill-current" />
            {refueling ? 'Pumping Hyperflux...' : (activeShip.fuelCoaxium ?? 100) >= 100 ? 'Tank Full (100%)' : 'Instant Dockside Refuel (1,500 ‡)'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredItems.map(item => {
          const hasMindTrick = activeCharacter?.perks?.some(
            (p) => p === 'aegis_mind_trick' || p.endsWith('_mind_trick')
          );
          const finalPrice = hasMindTrick ? Math.floor(item.price * 0.9) : item.price;
          
          return (
          <div key={item.id} className="glass-panel border border-[var(--color-border)] flex flex-col hover:border-[var(--color-primary)] transition-colors group overflow-hidden">
            <div className="h-32 w-full overflow-hidden border-b border-[var(--color-border)] opacity-80 group-hover:opacity-100 transition-opacity bg-black">
              <ItemImage 
                itemId={item.id} 
                name={item.name} 
                category={item.category || 'item'} 
                imageUrl={item.imageUrl || ''} 
                collectionName="store_items" 
                className="w-full h-full object-cover" 
              />
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="text-[9px] text-[var(--color-primary)] uppercase tracking-widest mb-1 border-b border-[var(--color-border)] pb-1">{item.category}</div>
              <h3 className="text-sm text-white font-bold mb-2 leading-tight mt-2">{item.name}</h3>
              <p className="text-[var(--color-primary-muted)] opacity-60 text-[10px] mb-4 flex-1 line-clamp-3 leading-relaxed">{item.description}</p>
              
              <div className="flex items-center justify-between mt-auto pt-3">
                <div className="text-[#fcd34d] font-mono text-sm font-bold">
                  {(item.price || 0).toLocaleString()} ‡
                </div>
                <button 
                  onClick={() => handlePurchase(item)}
                  disabled={!(activeCharacter?.id) || characters.length === 0}
                  className="bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] text-[var(--color-primary-muted)] group-hover:bg-[var(--color-primary)] group-hover:text-[var(--color-bg-deep)] group-hover:border-[var(--color-primary)] p-2 transition-colors disabled:opacity-30 disabled:hover:bg-[#0b141e]/80 backdrop-blur-sm disabled:hover:text-[var(--color-primary-muted)] disabled:hover:border-[var(--color-border)]"
                  title="Purchase Item"
                >
                  <ShoppingCart size={14} />
                </button>
              </div>
            </div>
          </div>
        );})}
      </div>

      {storeNpcTyping && !storeNpcText && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 max-w-lg w-[90%] bg-[var(--color-bg-deep)] border-t border-[var(--color-primary)] p-4 shadow-lg z-50 flex gap-4 items-center">
          <div className="text-[var(--color-primary)] whitespace-nowrap font-bold text-xs uppercase tracking-widest animate-pulse">Store Owner</div>
          <div className="text-[var(--color-primary-muted)] text-sm italic opacity-60 animate-pulse">Typing...</div>
        </div>
      )}

      {storeNpcText && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 max-w-lg w-[90%] bg-[var(--color-bg-deep)] border-t border-[var(--color-primary)] p-4 shadow-lg z-50 flex gap-4 items-center">
          <div className="text-[var(--color-primary)] whitespace-nowrap font-bold text-xs uppercase tracking-widest">Store Owner</div>
          <div className="text-white text-sm italic">"{storeNpcText}"</div>
          <button onClick={() => setStoreNpcText('')} className="text-[var(--color-primary-muted)] hover:text-white ml-auto">×</button>
        </div>
      )}

      <LootAnimation item={lootedItem} onComplete={() => setLootedItem(null)} />
    </div>
  );
}
