import React, { useState, useEffect, useMemo } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { collection, query, where, getDocs, doc, getDoc, updateDoc, addDoc, deleteDoc } from 'firebase/firestore';
import { Ship, InventoryItem, Character } from '../types';
import { Ship as ShipIcon, TrendingUp, TrendingDown, DollarSign, Package, MapPin, AlertTriangle, LineChart as LineChartIcon } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getCurrentGalacticEvent } from '../lib/events';

import { GALAXY_PLANETS } from '../data/galaxyData';
const PLANETS = GALAXY_PLANETS.map(p => p.name);
const CARGO_TYPES = ['Hyperflux', 'Spice', 'Valdrium', 'Helion Gas', 'Scrap Metal', 'Nebula Dust', 'Neon Vials', 'Rylothian Artwork', 'Rhydonium', 'Bio-Gel', 'Cortosis', 'Hyperdrive Parts', 'Nerf Meat', 'Starcore Crystals (Illicit)', 'Imperial Schematics', 'Vossian Slag'];

const BASE_PRICES = {
  'Hyperflux': 5000,
  'Spice': 2000,
  'Valdrium': 8000,
  'Helion Gas': 1500,
  'Scrap Metal': 200,
  'Nebula Dust': 6500,
  'Neon Vials': 500,
  'Rylothian Artwork': 12000,
  'Rhydonium': 3500,
  'Bio-Gel': 2500,
  'Cortosis': 9000,
  'Hyperdrive Parts': 4000,
  'Nerf Meat': 100,
  'Starcore Crystals (Illicit)': 25000,
  'Imperial Schematics': 50000,
  'Vossian Slag': 500
};

// Generate deterministic pseudo-random prices based on current day and planet
const generatePrices = (planet: string, dayOffset: number = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - dayOffset);
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  
  const prices: Record<string, number> = {};
  CARGO_TYPES.forEach((cargo, i) => {
    // Simple hash to create variance
    const hash = (planet.charCodeAt(0) + cargo.charCodeAt(0) + seed + i) % 100;
    let modifier = (hash / 50) + 0.5; // 0.5x to 2.5x base price
    
    // Apply Global Event Modifiers
    if (dayOffset === 0) {
      const activeEvent = getCurrentGalacticEvent();
      if (activeEvent.effect === 'spice_crash' && cargo === 'Spice') modifier *= 0.3;
      if (activeEvent.effect === 'beskar_boom' && cargo === 'Valdrium') modifier *= 3.0;
      if (activeEvent.effect === 'kyber_boom' && cargo === 'Starcore Crystals (Illicit)') modifier *= 2.5;
      if (activeEvent.effect === 'imperial_crash' && cargo === 'Imperial Schematics') modifier *= 0.4;
    }
    
    prices[cargo] = Math.floor(BASE_PRICES[cargo as keyof typeof BASE_PRICES] * modifier);
  });
  return prices;
};

export default function TradeNetwork() {
  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();
  const [character, setCharacter] = useState<Character | null>(null);
  
  const availablePlanets = useMemo(() => {
    const planets = [...PLANETS];
    
    
    
    return planets;
  }, [activeCharacter]);
  
  const [currentPlanet, setCurrentPlanet] = useState(availablePlanets[0] || PLANETS[0]);
  
  useEffect(() => {
    if (!availablePlanets.includes(currentPlanet)) {
      setCurrentPlanet(availablePlanets[0] || PLANETS[0]);
    }
  }, [availablePlanets, currentPlanet]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  
  const currentPrices = useMemo(() => generatePrices(currentPlanet, 0), [currentPlanet]);

  // Generate 7-day history for the selected planet
  const priceHistory = useMemo(() => {
    const history = [];
    for (let i = 6; i >= 0; i--) {
      const prices = generatePrices(currentPlanet, i);
      const d = new Date();
      d.setDate(d.getDate() - i);
      history.push({
        name: d.toLocaleDateString(undefined, { weekday: 'short' }),
        ...prices
      });
    }
    return history;
  }, [currentPlanet]);

  useEffect(() => {
    const fetchTradeData = async () => {
      if (!auth.currentUser) return;
      const db = getDb();
      
      const charsQ = query(collection(db, 'characters'), where('userId', '==', auth.currentUser.uid));
      const charsSnap = await getDocs(charsQ);
      if (!charsSnap.empty) {
        const char = { id: charsSnap.docs[0].id, ...charsSnap.docs[0].data() } as Character;
        setCharacter(char);
        
        const invQ = query(collection(db, 'inventory'), where('characterId', '==', char.id), where('category', '==', 'cargo'));
        const invSnap = await getDocs(invQ);
        setInventory(invSnap.docs.map(d => ({id: d.id, ...d.data() } as InventoryItem)));
      }
      setLoading(false);
    };
    fetchTradeData();
  }, [auth.currentUser]);

  const handleBuy = async (cargoType: string, price: number) => {
    if (!character || !auth.currentUser) return;
    const db = getDb();
    if(!activeCharacter) return;
const userRef = doc(db, 'characters', activeCharacter.id);
    const userSnap = await getDoc(userRef);
    const userData = userSnap.data();
    
    if (!userData || userData.credits < price) {
      alert("Insufficient credits to purchase cargo.");
      return;
    }
    
    if (confirm(`Buy 1 unit of ${cargoType} for ${price} ‡?`)) {
      try {
        await updateDoc(userRef, { credits: userData.credits - price });
        const newItemRef = await addDoc(collection(db, 'inventory'), {
          userId: auth.currentUser.uid,
          characterId: character.id,
          name: cargoType,
          category: 'cargo',
          description: `Trade commodity bought on ${currentPlanet}.`,
          imageUrl: '',
          price: price,
          stats: {},
          createdAt: Date.now()
        });
        
        setInventory([...inventory, {
          id: newItemRef.id,
          userId: auth.currentUser.uid,
          characterId: character.id,
          itemId: 'cargo_' + Date.now(),
          name: cargoType,
          category: 'cargo',
          description: `Trade commodity bought on ${currentPlanet}.`,
          equipped: false,
          imageUrl: '',
          price: price,
          stats: {},
          createdAt: Date.now()
        } as unknown as InventoryItem]);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSell = async (item: InventoryItem, currentPrice: number) => {
    if (!auth.currentUser) return;
    const db = getDb();
    
    let finalPrice = currentPrice;
    if (activeCharacter?.perks?.includes('force_choke')) {
      finalPrice = Math.floor(currentPrice * 1.20);
    }
    
    if (confirm(`Sell ${item.name} for ${finalPrice} ‡?`)) {
      try {
        await deleteDoc(doc(db, 'inventory', item.id));
        if(!activeCharacter) return;
const userRef = doc(db, 'characters', activeCharacter.id);
        const userSnap = await getDoc(userRef);
        if(userSnap.exists()){
          await updateDoc(userRef, { credits: userSnap.data().credits + finalPrice });
        }
        setInventory(inventory.filter(i => i.id !== item.id));
      } catch (e) {
        console.error(e);
      }
    }
  };

  if (loading) return <div className="text-center mt-20 text-[10px] uppercase tracking-widest animate-pulse opacity-60">Scanning Trade Routes...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="border border-[var(--color-border)] p-6 bg-[var(--color-bg-panel)] relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="relative z-10 space-y-2 text-center md:text-left">
          <h1 className="text-3xl font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] flex items-center justify-center md:justify-start gap-3">
            <ShipIcon size={28} className="text-[#0ea5e9]" /> Smuggler's Run
          </h1>
          <p className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] opacity-80">
            Buy low. Sell high. Avoid Dark Order Customs.
          </p>
        </div>
        
        <div className="flex flex-col gap-2 relative z-10 w-full md:w-auto">
          <div className="text-[9px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1 text-center md:text-right">Current Location</div>
          <select 
            value={currentPlanet}
            onChange={(e) => setCurrentPlanet(e.target.value)}
            className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-3 text-sm text-white uppercase tracking-widest font-bold focus:outline-none focus:border-[#0ea5e9]"
          >
            {PLANETS.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>
      
      {/* Galactic Stock Chart */}
      <div className="glass-panel border border-[var(--color-border)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <LineChartIcon size={18} className="text-[#0ea5e9]" /> Galactic Market Trends
          </h2>
          <select 
            value={selectedStock || ''}
            onChange={(e) => setSelectedStock(e.target.value || null)}
            className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] px-3 py-1 text-xs text-white uppercase tracking-widest focus:outline-none focus:border-[#0ea5e9]"
          >
            <option value="">All Commodities</option>
            {CARGO_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={priceHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }} width={40} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--color-bg-deep)', borderColor: 'var(--color-border)', color: 'white', fontSize: '12px' }}
                itemStyle={{ color: '#0ea5e9', textTransform: 'uppercase', letterSpacing: '0.05em' }}
              />
              {selectedStock ? (
                <Line type="monotone" dataKey={selectedStock} stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4, fill: '#0ea5e9' }} activeDot={{ r: 6 }} />
              ) : (
                CARGO_TYPES.slice(0, 5).map((cargo, i) => (
                  <Line key={cargo} type="monotone" dataKey={cargo} stroke={['#0ea5e9', '#fcd34d', '#f43f5e', '#a78bfa', '#4ade80'][i]} strokeWidth={1} dot={false} />
                ))
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel border border-[var(--color-border)] p-6 space-y-6">
          <h2 className="text-lg font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
            <MapPin size={18} /> {currentPlanet} Local Market
          </h2>
          
          <div className="space-y-3">
            {CARGO_TYPES.map(cargo => {
              const price = currentPrices[cargo];
              const basePrice = BASE_PRICES[cargo as keyof typeof BASE_PRICES];
              const isHigh = price > basePrice * 1.2;
              const isLow = price < basePrice * 0.8;
              const CONTRABAND = ['Spice', 'Nebula Dust', 'Neon Vials', 'Rylothian Artwork'];
              const isContraband = CONTRABAND.includes(cargo);
              
              return (
                <div key={cargo} className={`bg-[var(--color-bg-panel)] border ${isContraband ? 'border-red-900/30' : 'border-[var(--color-border)]'} p-4 flex items-center justify-between`}>
                  <div>
                    <div className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      {cargo}
                      {isContraband && <AlertTriangle size={14} className="text-red-500"  />}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      {isHigh ? <TrendingUp size={12} className="text-red-400" /> : isLow ? <TrendingDown size={12} className="text-green-400" /> : <DollarSign size={12} className="text-[var(--color-primary-muted)]" />}
                      <span className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] opacity-80">
                        Market Avg: {basePrice} ‡
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className={`text-lg font-mono font-bold ${isHigh ? 'text-red-400' : isLow ? 'text-green-400' : 'text-white'}`}>
                      {price} ‡
                    </div>
                    <button 
                      onClick={() => handleBuy(cargo, price)}
                      className={`bg-[var(--color-bg-deep)] border ${isContraband ? 'border-red-500 text-red-500 hover:bg-red-500 hover:text-white' : 'border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black'} px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors`}
                    >
                      Buy
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-panel border border-[var(--color-border)] p-6 space-y-6">
          <h2 className="text-lg font-bold text-[#fcd34d] uppercase tracking-widest flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
            <Package size={18} /> Cargo Hold
          </h2>
          
          {inventory.length === 0 ? (
            <div className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-8 text-center text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] opacity-60">
              No trade goods in cargo hold.
            </div>
          ) : (
            <div className="space-y-3">
              {inventory.map(item => {
                const currentSellPrice = currentPrices[item.name] || 100;
                const profit = currentSellPrice - (item.price || 0);
                const CONTRABAND = ['Spice', 'Nebula Dust', 'Neon Vials', 'Rylothian Artwork'];
                const isContraband = CONTRABAND.includes(item.name);
                
                return (
                  <div key={item.id} className={`bg-[var(--color-bg-panel)] border ${isContraband ? 'border-red-900/30' : 'border-[var(--color-border)]'} p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}>
                    <div>
                      <div className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        {item.name}
                        {isContraband && <AlertTriangle size={14} className="text-red-500"  />}
                      </div>
                      <div className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] opacity-80 mt-1">
                        Bought for: {item.price || 'Unknown'} ‡
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 self-end sm:self-auto">
                      <div className="text-right">
                        <div className="text-sm font-mono font-bold text-white">{currentSellPrice} ‡</div>
                        {profit !== 0 && (
                          <div className={`text-[10px] font-bold uppercase tracking-widest ${profit > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {profit > 0 ? '+' : ''}{profit} ‡
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={() => handleSell(item, currentSellPrice)}
                        className={`bg-[var(--color-bg-deep)] border ${isContraband ? 'border-red-500 text-red-500 hover:bg-red-500 hover:text-white' : 'border-[#fcd34d] text-[#fcd34d] hover:bg-[#fcd34d] hover:text-black'} px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors`}
                      >
                        Sell
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
