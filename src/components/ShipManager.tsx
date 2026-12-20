import { useCharacter } from '../contexts/CharacterContext';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, updateDoc, setDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { Ship, ShipPart, InventoryItem } from '../types';
import { Activity, Shield, Cpu, Zap, Heart, Utensils, UserPlus, ChevronLeft, Wrench, Settings, MessageSquare, Package, PaintBucket, Book, Users, Send, Bot, Crosshair, Camera, RefreshCw } from 'lucide-react';
import RoleplayChat from './RoleplayChat';
import StarshipInterior from './StarshipInterior';

export default function ShipManager() {
  const { id } = useParams();
  const navigate = useNavigate();
  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();
  
  const [ship, setShip] = useState<Ship | null>(null);
  const [parts, setParts] = useState<ShipPart[]>([]);
  const [availableParts, setAvailableParts] = useState<InventoryItem[]>([]);
  const [decorations, setDecorations] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization' | 'logs' | 'crew' | 'combat' | 'hangar' | 'quarters' | 'systems' | 'interior'>('systems');
  const [crewRoster, setCrewRoster] = useState<any[]>([]);
  const [availableCrew, setAvailableCrew] = useState<any[]>([]);
  const [availableProvisions, setAvailableProvisions] = useState<any[]>([]);
  const [shipProvisions, setShipProvisions] = useState<any[]>([]);
  const [combatLog, setCombatLog] = useState<string[]>(['SIMULATION INITIALIZED.', 'AWAITING TARGET.']);
  const [enemyHealth, setEnemyHealth] = useState(100);
  
  const [inCombat, setInCombat] = useState(false);
  const [shipLogs, setShipLogs] = useState<any[]>([]);
  const [newLog, setNewLog] = useState('');
  const [crewChat, setCrewChat] = useState<{sender: string, text: string}[]>([{sender: 'AI Crew', text: 'Ready for your orders, Captain.'}]);
  const [crewInput, setCrewInput] = useState('');
  const [customName, setCustomName] = useState('');
  const [customColor, setCustomColor] = useState('');
  const [isOwner, setIsOwner] = useState(false);

  // Quarters State
  const [quartersLayout, setQuartersLayout] = useState<Record<string, { x: number, y: number }>>({});
  const [placingItem, setPlacingItem] = useState<InventoryItem | null>(null);
  
  const [playerCredits, setPlayerCredits] = useState(0);

  const saveQuartersLayout = async (newLayout: Record<string, { x: number, y: number }>) => {
    if (!ship || !isOwner) return;
    setQuartersLayout(newLayout);
    try {
      const db = getDb();
      await updateDoc(doc(db, 'ships', ship.id), {
        quartersLayout: JSON.stringify(newLayout)
      });
    } catch (e) {
      console.error('Failed to save layout', e);
    }
  };

  const handleGridClick = (x: number, y: number) => {
    const newLayout = { ...quartersLayout };
    
    // Check if there is an item here
    let itemAtCell: string | null = null;
    for (const [key, val] of Object.entries(newLayout) as [string, {x: number, y: number}][]) {
      if (val.x === x && val.y === y) {
        itemAtCell = key;
        break;
      }
    }

    if (itemAtCell) {
      // Pick up item
      const itemToPickUp = decorations.find(d => d.id === itemAtCell);
      if (itemToPickUp) setPlacingItem(itemToPickUp);
      delete newLayout[itemAtCell];
      saveQuartersLayout(newLayout);
    } else if (placingItem) {
      // Place item
      newLayout[placingItem.id] = { x, y };
      setPlacingItem(null);
      saveQuartersLayout(newLayout);
    }
  };

  useEffect(() => {
    if (!id) return;
    
    const loadShip = async () => {
      const db = getDb();
      try {
        const shipDoc = await getDoc(doc(db, 'ships', id));
        if (!shipDoc.exists()) return navigate('/dashboard');
        
        const shipData = { id: shipDoc.id, ...shipDoc.data() } as Ship;
        setShip(shipData);
        setCustomName(shipData.name);
        setCustomColor(shipData.color || '#e5e7eb');
        
        if (shipData.quartersLayout) {
          try {
            setQuartersLayout(JSON.parse(shipData.quartersLayout));
          } catch (e) {
            console.error('Failed to parse quarters layout', e);
          }
        }
        
        if (auth.currentUser && auth.currentUser.uid === shipData.userId) {
          setIsOwner(true);
        }

        const partsQ = query(collection(db, 'ship_parts'), where('shipId', '==', id));
        const partsSnap = await getDocs(partsQ);
        setParts(partsSnap.docs.map(d => ({ id: d.id, ...d.data() } as ShipPart)));
        
        const crewQ = query(collection(db, 'ship_crew'), where('shipId', '==', id));
        const crewSnap = await getDocs(crewQ);
        setCrewRoster(crewSnap.docs.map(d => ({ id: d.id, ...d.data() })));

        // Load available parts from user inventory (character)
        
        if (auth.currentUser) {
          const userSnap = await getDoc((activeCharacter ? doc(db, 'characters', activeCharacter.id) : doc(db, 'dummy', 'dummy')));
          if (userSnap.exists()) {
            setPlayerCredits(userSnap.data().credits || 0);
          }

          const invQ = query(collection(db, 'inventory'), 
            where('characterId', '==', shipData.characterId),
            where('equipped', '==', false)
          );
          const invSnap = await getDocs(invQ);
          const allItems = invSnap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));

          const shipInvQ = query(collection(db, 'inventory'), where('shipId', '==', id), where('equipped', '==', true), where('category', '==', 'provisions'));
          const shipInvSnap = await getDocs(shipInvQ);
          const sProvs = shipInvSnap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));
          setShipProvisions(sProvs);
          setAvailableParts(allItems.filter(i => i.category === 'ship parts'));
          setAvailableCrew(allItems.filter(i => i.category === 'crew'));
          setAvailableProvisions(allItems.filter(i => i.category === 'provisions'));
          setDecorations(allItems);
          
          // Starvation mechanic: if empty provisions, hurt morale on load
          if (sProvs.length === 0 && shipData.crewMorale > 0) {
            try {
              const newMorale = Math.max(0, shipData.crewMorale - 5);
              await updateDoc(doc(db, 'ships', id), { crewMorale: newMorale });
              setShip(prev => prev ? { ...prev, crewMorale: newMorale } : null);
              
              // Also hurt individual crew
              for (const d of crewSnap.docs) {
                const crewData = d.data();
                if (crewData.morale > 0) {
                   await updateDoc(doc(db, 'ship_crew', d.id), { morale: Math.max(0, crewData.morale - 10) });
                   setCrewRoster(prev => prev.map(c => c.id === d.id ? { ...c, morale: Math.max(0, c.morale - 10) } : c));
                }
              }
            } catch (e) {
              console.warn("Could not apply starvation morale penalty due to quota/network error.");
            }
          }
        }

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadShip();
  }, [id, navigate, auth.currentUser]);

  
  const handleSaveCustomization = async () => {
    if (!ship || !auth.currentUser) return;
    try {
      const db = getDb();
      await updateDoc(doc(db, 'ships', ship.id), {
        name: customName,
        color: customColor
      });
      setShip({...ship, name: customName, color: customColor});
      alert('Ship customized successfully.');
    } catch(e) {
      console.error(e);
      alert('Failed to save customization.');
    }
  };

  const handleEquip = async (part: InventoryItem, slot: string) => {
    if (!ship || !auth.currentUser) return;
    const db = getDb();
    
    try {
      // Create ship part record
      const newPartRef = doc(collection(db, 'ship_parts'));
      await setDoc(newPartRef, {
        userId: auth.currentUser.uid,
        shipId: ship.id,
        itemId: part.id,
        name: part.name,
        type: part.category,
        slot
      });
      
      // Update inventory item to equipped
      await updateDoc(doc(db, 'inventory', part.id), {
        equipped: true
      });
      
      // Refresh state locally for speed
      setParts([...parts, { id: newPartRef.id, userId: auth.currentUser.uid, shipId: ship.id, itemId: part.id, name: part.name, type: part.category, slot }]);
      setAvailableParts(availableParts.filter(p => p.id !== part.id));
      
    } catch(e) {
      console.error(e);
      alert("Failed to install part");
    }
  };

  const slots = ['engine', 'weapons', 'shields', 'navcomputer', 'hull'];

  if (loading) return <div className="text-center mt-20 text-[10px] uppercase tracking-widest font-mono opacity-60 animate-pulse">Accessing Ship Schematics...</div>;
  if (!ship) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <button onClick={() => navigate(`/character/${ship.characterId}`)} className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest opacity-60 hover:opacity-100 hover:text-[var(--color-primary)] transition-colors">
        <ChevronLeft size={16} /> Back to Pilot
      </button>

      <div className="glass-panel border border-[var(--color-border)] p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 border-b border-[var(--color-border)] pb-6 gap-4">
          <div>
            <h1 className="text-2xl font-black text-white uppercase tracking-widest">{ship.name}</h1>
            <p className="text-[var(--color-primary)] text-[10px] uppercase tracking-widest mt-1 font-bold">{ship.model}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => setActiveTab('roleplay')}
              className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                activeTab === 'roleplay' 
                  ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[var(--color-primary)] border-[var(--color-border)]' 
                  : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
              }`}
            >
              <MessageSquare size={14} className="inline mr-2" /> Enter Ship (RP)
            </button>
            {isOwner && (
              <button 
                onClick={() => setActiveTab('systems')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'systems' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#38bdf8] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <Activity size={14} className="inline mr-2" /> Systems
              </button>
            )}
            {isOwner && (
              <button 
                onClick={() => setActiveTab('engineering')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'engineering' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#fcd34d] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <Wrench size={14} className="inline mr-2" /> Engineering
              </button>
            )}
          
            {isOwner && (
              <button 
                onClick={() => setActiveTab('customization')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'customization' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#0ea5e9] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <PaintBucket size={14} className="inline mr-2" /> Paint & Mod
              </button>
            )}

            {isOwner && (
              <button 
                onClick={() => setActiveTab('logs')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'logs' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#34d399] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <Book size={14} className="inline mr-2" /> Logs
              </button>
            )}
            
            {isOwner && (
              <button 
                onClick={() => setActiveTab('crew')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'crew' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#a78bfa] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <Users size={14} className="inline mr-2" /> Crew
              </button>
            )}

            {isOwner && (
              <button 
                onClick={() => setActiveTab('combat')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'combat' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#ef4444] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <Crosshair size={14} className="inline mr-2" /> Combat Sim
              </button>
            )}

            {isOwner && (
              <button 
                onClick={() => setActiveTab('quarters')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'quarters' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#10b981] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <Package size={14} className="inline mr-2" /> Quarters
              </button>
            )}
            {isOwner && (
              <button 
                onClick={() => setActiveTab('interior')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'interior' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-cyan-500 border-cyan-500' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <Users size={14} className="inline mr-2" /> Bridge
              </button>
            )}
            {isOwner && (
              <button 
                onClick={() => setActiveTab('hangar')}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border ${
                  activeTab === 'hangar' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-white border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }`}
              >
                <Camera size={14} className="inline mr-2" /> Blueprint
              </button>
            )}
          </div>
        </div>

        
        
        {activeTab === 'systems' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[#38bdf8]/50 max-w-4xl mx-auto mt-4 font-mono shadow-[0_0_20px_rgba(56,189,248,0.1)]">
            <h3 className="text-sm font-bold text-[#38bdf8] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[#38bdf8]/30 pb-2">
              <Activity size={16} /> Diagnostic Telemetry
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: 'Hull Integrity', icon: Shield, value: (ship?.hullHealth ?? 100), color: (ship?.hullHealth ?? 100) < 30 ? 'text-red-500' : (ship?.hullHealth ?? 100) < 60 ? 'text-yellow-500' : 'text-blue-400' },
                { name: 'Shield Capacitors', icon: Zap, value: Math.min(100, (ship?.hullHealth ?? 100) + (ship?.crewMorale || 0)/2), color: (ship?.hullHealth ?? 100) < 50 ? 'text-red-500' : 'text-cyan-400' },
                { name: 'Engine Output', icon: Cpu, value: Math.max(10, (ship?.crewMorale || 50)), color: (ship?.crewMorale || 50) < 40 ? 'text-orange-500' : 'text-green-400' }
              ].map((sys, idx) => (
                <div key={idx} className={`border border-[#38bdf8]/30 p-4 bg-black/50 ${(ship?.crewMorale || 50) < 40 ? 'animate-pulse' : ''}`}>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#38bdf8] mb-4">
                    <sys.icon size={14} /> {sys.name}
                  </div>
                  <div className={`text-4xl font-black ${sys.color} mb-2`}>
                    {Math.floor(sys.value)}%
                  </div>
                  <div className="h-1 bg-gray-900 w-full overflow-hidden">
                    <div className={`h-full transition-all ${sys.color.replace('text-', 'bg-')}`} style={{ width: `${Math.floor(sys.value)}%` }}></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 border border-[#38bdf8]/30 p-4 bg-black/50">
              <div className="text-[10px] uppercase tracking-widest text-[#38bdf8] mb-2">Diagnostic Logs</div>
              <div className="text-xs text-blue-200/60 space-y-1">
                <div className={(ship?.crewMorale || 50) < 40 ? 'text-orange-400' : ''}>[SYS] Morale core synchronization: {(ship?.crewMorale || 50)}%</div>
                <div>[SYS] Reactor nominal. Output stable.</div>
                {(ship?.hullHealth ?? 100) < 100 && <div className="text-red-400">[WARN] Hull stress detected from previous engagements.</div>}
                {(ship?.crewMorale || 50) < 50 && <div className="text-yellow-400">[WARN] Crew inefficiency impacting systems. Suggest provisioning.</div>}
              </div>
            </div>
          </div>
        ) : activeTab === 'customization' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[var(--color-border)] max-w-lg mx-auto mt-4">
            <h3 className="text-sm font-bold text-[#0ea5e9] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
              <PaintBucket size={16} /> Cosmetic Modifications
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-2">Ship Designation</label>
                <input 
                  type="text"
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white p-3 font-mono focus:border-[#0ea5e9] focus:outline-none transition-colors"
                />
              </div>
              
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-2">Hull Paint Finish</label>
                <div className="flex gap-4 items-center">
                  <input 
                    type="color"
                    value={customColor}
                    onChange={e => setCustomColor(e.target.value)}
                    className="w-16 h-16 bg-transparent border-0 p-0 cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="h-12 w-full border border-[var(--color-border)]" style={{ backgroundColor: customColor }} />
                    <div className="text-[10px] text-center mt-1 font-mono">{customColor}</div>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={handleSaveCustomization}
                className="w-full bg-[var(--color-bg-deep)] border border-[#0ea5e9] text-[#0ea5e9] hover:bg-[#0ea5e9] hover:text-black transition-colors py-3 uppercase tracking-widest font-bold text-xs mt-4"
              >
                Apply Modifications
              </button>
            </div>
          </div>
        
        ) : activeTab === 'logs' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[var(--color-border)] max-w-3xl mx-auto mt-4">
            <h3 className="text-sm font-bold text-[#34d399] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
              <Book size={16} /> Captain's Log
            </h3>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {shipLogs.length === 0 ? (
                <div className="text-[10px] uppercase font-mono opacity-50 text-center py-4">No log entries found.</div>
              ) : (
                shipLogs.map((log, i) => (
                  <div key={i} className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-4">
                    <div className="text-[10px] text-[var(--color-primary)] font-mono mb-2">{new Date(log.createdAt).toLocaleString()}</div>
                    <div className="text-sm text-white font-mono">{log.text}</div>
                  </div>
                ))
              )}
            </div>
            
            <div className="flex gap-2">
              <input 
                type="text"
                value={newLog}
                onChange={e => setNewLog(e.target.value)}
                placeholder="Enter new log entry..."
                className="flex-1 bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white px-4 py-2 font-mono text-sm focus:border-[#34d399] focus:outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter' && newLog.trim()) {
                    setShipLogs([{ text: newLog, createdAt: Date.now() }, ...shipLogs]);
                    setNewLog('');
                  }
                }}
              />
              <button 
                onClick={() => {
                  if (newLog.trim()) {
                    setShipLogs([{ text: newLog, createdAt: Date.now() }, ...shipLogs]);
                    setNewLog('');
                  }
                }}
                className="bg-[var(--color-bg-deep)] border border-[#34d399] text-[#34d399] hover:bg-[#34d399] hover:text-black px-4 font-bold uppercase tracking-widest transition-colors"
              >
                Save
              </button>
            </div>
          </div>
                ) : activeTab === 'crew' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[#a78bfa]/50 max-w-6xl mx-auto mt-4 font-mono shadow-[0_0_20px_rgba(167,139,250,0.1)]">
            <h3 className="text-sm font-bold text-[#a78bfa] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[#a78bfa]/30 pb-2">
              <UserPlus size={16} /> Crew Roster & Manifest
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-[#a78bfa] mb-4">Assigned Crew</h4>
                <div className="space-y-3">
                  {crewRoster.length === 0 ? (
                    <div className="text-xs text-white/40 border border-dashed border-[#a78bfa]/30 p-4 text-center">No crew assigned. Ship operating on basic AI.</div>
                  ) : (
                    crewRoster.map(crew => (
                      <div key={crew.id} className="bg-black/50 border border-[#a78bfa]/30 p-3 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          {crew.imageUrl ? (
                            <img referrerPolicy="no-referrer" src={crew.imageUrl || undefined} alt={crew.name} className="w-10 h-10 object-cover border border-[#a78bfa]" />
                          ) : (
                            <div className="w-10 h-10 bg-gray-900 border border-[#a78bfa] flex items-center justify-center">
                              <Users size={16} className="text-[#a78bfa]" />
                            </div>
                          )}
                          <div>
                            <div className="text-xs font-bold text-white uppercase tracking-widest">{crew.name}</div>
                            <div className="text-[9px] text-gray-400 max-w-[150px] truncate">{crew.description || 'Crew Member'}</div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 text-[10px] uppercase tracking-widest text-white/60">
                          <div><Heart size={10} className="inline mr-1 text-red-400" /> {crew.morale || 100}%</div>
                          <button onClick={async () => {
                            if (!isOwner) return;
                            try {
                               
                               await deleteDoc(doc(getDb(), 'ship_crew', crew.id));
                               await updateDoc(doc(getDb(), 'inventory', crew.itemId || crew.id), { equipped: false });
                               setCrewRoster(prev => prev.filter(c => c.id !== crew.id));
                            } catch (e) { console.error(e); }
                          }} className="text-red-400 hover:text-white border border-red-400/30 px-2 py-1 bg-red-400/10 transition-colors">Dismiss</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <h4 className="text-[10px] uppercase tracking-widest text-[#a78bfa] mt-6 mb-4">Available Recruits in Cargo</h4>
                <div className="space-y-3">
                  {availableCrew.length === 0 ? (
                    <div className="text-xs text-white/40 border border-dashed border-[#a78bfa]/30 p-4 text-center">No available recruits. Visit the Store.</div>
                  ) : (
                    availableCrew.map(crew => (
                      <div key={crew.id} className="bg-black/50 border border-dashed border-[#a78bfa]/30 p-3 flex justify-between items-center">
                        <div>
                          <div className="text-xs font-bold text-white uppercase tracking-widest">{crew.name}</div>
                          <div className="text-[9px] text-[#a78bfa]">{crew.description ? crew.description.substring(0, 40) + '...' : ''}</div>
                        </div>
                        <button onClick={async () => {
                          if (!isOwner) return;
                          try {
                            
                            const newCrew = { userId: auth.currentUser?.uid, shipId: ship.id, name: crew.name, description: crew.description, imageUrl: crew.imageUrl, itemId: crew.id, morale: 100 };
                            const docRef = await addDoc(collection(getDb(), 'ship_crew'), newCrew);
                            await updateDoc(doc(getDb(), 'inventory', crew.id), { equipped: true });
                            setCrewRoster(prev => [...prev, { id: docRef.id, ...newCrew }]);
                            setAvailableCrew(prev => prev.filter(c => c.id !== crew.id));
                          } catch (e) { console.error(e); }
                        }} className="text-[#a78bfa] border border-[#a78bfa] px-3 py-1 text-[9px] font-bold uppercase hover:bg-[#a78bfa] hover:text-black transition-colors">Assign</button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-[#10b981] mb-4">Mess Hall & Supply Cache</h4>
                
                <div className={`bg-black/50 border p-4 mb-4 ${availableProvisions.length === 0 ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse' : availableProvisions.length < 3 ? 'border-yellow-500/50' : 'border-[#10b981]/30'}`}>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <div className="text-xs font-bold text-white uppercase tracking-widest">Supply Status</div>
                      <div className={`text-[9px] ${availableProvisions.length === 0 ? 'text-red-400 font-bold' : availableProvisions.length < 3 ? 'text-yellow-400' : 'text-[#10b981]'}`}>
                        {availableProvisions.length === 0 ? 'CRITICAL: NO FOOD SUPPLIES' : availableProvisions.length < 3 ? 'WARNING: SUPPLIES RUNNING LOW' : 'SUPPLIES ADEQUATE'}
                      </div>
                    </div>
                    <Package size={16} className={availableProvisions.length === 0 ? 'text-red-500' : availableProvisions.length < 3 ? 'text-yellow-500' : 'text-[#10b981]'} />
                  </div>
                  
                  <div className="mb-4">
                     <div className="flex justify-between text-[10px] mb-1">
                       <span className="text-white/60">Inventory</span>
                       <span className={availableProvisions.length === 0 ? 'text-red-400' : 'text-[#10b981]'}>{availableProvisions.length} Caches</span>
                     </div>
                     <div className="flex gap-1 h-2 w-full">
                       {Array.from({length: 10}).map((_, i) => (
                         <div key={i} className={`flex-1 ${i < availableProvisions.length ? 'bg-[#10b981]' : 'bg-gray-800'}`}></div>
                       ))}
                     </div>
                  </div>

                  {availableProvisions.length === 0 && (
                    <div className="text-[9px] text-red-400 bg-red-500/10 p-2 border border-red-500/30 mb-4 flex items-start gap-2">
                      <Zap size={12} className="shrink-0 mt-0.5" />
                      <div>Crew is starving. Morale is actively deteriorating. Purchase provisions from the Market to restore order.</div>
                    </div>
                  )}

                  <div className="space-y-2 h-32 overflow-y-auto custom-scrollbar border-t border-white/5 pt-3">
                    {availableProvisions.length === 0 ? (
                       <div className="text-[10px] text-white/40 text-center py-4">Cache Empty.</div>
                    ) : (
                      availableProvisions.map(prov => (
                        <div key={prov.id} className="flex justify-between items-center border border-[#10b981]/20 p-2 bg-[#10b981]/5">
                          <div className="text-[10px] font-bold text-white truncate max-w-[150px]">{prov.name}</div>
                          <button onClick={async () => {
                            if (!isOwner) return;
                            try {
                              await deleteDoc(doc(getDb(), 'inventory', prov.id));
                              setAvailableProvisions(prev => prev.filter(p => p.id !== prov.id));
                              await updateDoc(doc(getDb(), 'ships', ship.id), { crewMorale: Math.min(100, (ship.crewMorale || 50) + 15) });
                              setShip(prev => prev ? {...prev, crewMorale: Math.min(100, (prev.crewMorale || 50) + 15)} : null);
                              
                              // Heal all crew
                              for (const c of crewRoster) {
                                await updateDoc(doc(getDb(), 'ship_crew', c.id), { morale: Math.min(100, (c.morale || 100) + 20) });
                              }
                              setCrewRoster(prev => prev.map(c => ({...c, morale: Math.min(100, (c.morale || 100) + 20)})));
                            } catch (e) { console.error(e); }
                          }} className="text-[#10b981] border border-[#10b981] px-2 py-1 text-[9px] font-bold uppercase hover:bg-[#10b981] hover:text-black transition-colors shrink-0">Feed Crew</button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-6 border border-[#a78bfa]/30 p-4 bg-black/50">
                  <h4 className="text-[10px] uppercase tracking-widest text-[#a78bfa] mb-2 flex justify-between">
                    <span>Crew Comms & Orders</span>
                    <span className="text-white/40">Channel: Open</span>
                  </h4>
                  <div className="flex flex-col h-[200px]">
                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2 mb-4">
                      {crewChat.map((msg, i) => (
                        <div key={i} className={`flex ${msg.sender === 'Captain' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-2 border ${msg.sender === 'Captain' ? 'bg-[#0b141e] border-[#38bdf8] text-white' : 'bg-[#a78bfa]/10 border-[#a78bfa]/50 text-[#eaddff]'}`}>
                            <div className="text-[9px] uppercase font-bold tracking-widest mb-1 opacity-70 flex items-center gap-2">
                               {msg.sender === 'Captain' ? '' : <Bot size={10} />} {msg.sender}
                            </div>
                            <div className="text-xs font-mono leading-relaxed">{msg.text}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={crewInput}
                        onChange={e => setCrewInput(e.target.value)}
                        placeholder="Issue an order or talk to crew..."
                        className="flex-1 bg-black border border-[#a78bfa]/30 text-white px-3 py-2 font-mono text-xs focus:border-[#a78bfa] focus:outline-none"
                        onKeyDown={e => {
                          if (e.key === 'Enter' && crewInput.trim()) {
                            const newMsg = { sender: 'Captain', text: crewInput };
                            setCrewChat([...crewChat, newMsg]);
                            setCrewInput('');
                            setTimeout(() => {
                              const responders = crewRoster.length > 0 ? crewRoster.map(c => c.name.split(' ')[0]) : ["AI Core"];
                              const responder = responders[Math.floor(Math.random() * responders.length)];
                              const responses = ["Copy that, boss.", "On my way.", "Right away, Captain.", "Adjusting systems now.", "Acknowledged.", "Sure thing, just finished eating.", "Will do.", "If you say so."];
                              setCrewChat(prev => [...prev, { sender: responder, text: responses[Math.floor(Math.random() * responses.length)] }]);
                            }, 1000);
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
) : activeTab === 'combat' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[#ef4444]/50 max-w-3xl mx-auto mt-4 font-mono shadow-[0_0_20px_rgba(239,68,68,0.1)]">
            <h3 className="text-sm font-bold text-[#ef4444] uppercase tracking-widest mb-6 flex items-center justify-between border-b border-[#ef4444]/30 pb-2">
              <div className="flex items-center gap-2"><Crosshair size={16} /> Live Combat Engagement</div>
              {(ship.hullHealth ?? 100) < 50 && (
                <div className="text-[10px] text-red-500 animate-pulse font-bold bg-red-500/10 px-2 py-1 rounded">WARNING: CRITICAL HULL DAMAGE. REPAIR IMMEDIATELY.</div>
              )}
            </h3>
            
            <div className="flex gap-4 mb-6">
              <div className="flex-1 bg-black border border-[#ef4444]/30 p-4">
                <div className="text-[10px] uppercase tracking-widest text-[#ef4444] mb-2">My Ship Hull</div>
                <div className="h-4 bg-gray-900 border border-[#ef4444]/50 w-full overflow-hidden relative">
                  <div className={`h-full transition-all ${(ship.hullHealth ?? 100) < 30 ? 'bg-red-600' : 'bg-[#ef4444]'}`} style={{ width: `${Math.max(0, ship.hullHealth ?? 100)}%` }}></div>
                </div>
                <div className="text-right mt-1 text-xs text-[#ef4444]">{Math.floor(ship.hullHealth ?? 100)}%</div>
                <div className="mt-4 border-t border-[#ef4444]/20 pt-2">
                   <div className="text-[9px] uppercase tracking-widest text-white/50 mb-2">Repair Options</div>
                   {availableParts.length > 0 ? (
                      <button onClick={async () => {
                         if (!isOwner) return;
                         try {
                           const partToUse = availableParts[0];
                           await deleteDoc(doc(getDb(), 'inventory', partToUse.id));
                           setAvailableParts(prev => prev.filter(p => p.id !== partToUse.id));
                           const newHull = Math.min(100, (ship.hullHealth ?? 100) + 40);
                           await updateDoc(doc(getDb(), 'ships', ship.id), { hullHealth: newHull });
                           setShip(prev => prev ? {...prev, hullHealth: newHull} : null);
                           setCombatLog(prev => [...prev, `USED ${partToUse.name} TO REPAIR HULL. HULL RESTORED TO ${newHull}%.`]);
                         } catch (e) { console.error(e); }
                      }} className="w-full bg-[#ef4444]/10 hover:bg-[#ef4444]/20 text-[#ef4444] border border-[#ef4444]/30 p-2 text-[10px] uppercase font-bold transition-colors">
                        Use Part to Repair (+40%)
                      </button>
                   ) : (
                      <div className="text-[9px] text-red-500/70 text-center border border-red-500/20 p-2">NO SHIP PARTS IN INVENTORY</div>
                   )}
                </div>
              </div>
              
              <div className="flex-1 bg-black border border-[#ef4444]/30 p-4">
                <div className="text-[10px] uppercase tracking-widest text-orange-400 mb-2">Target Hull</div>
                <div className="h-4 bg-gray-900 border border-orange-400/50 w-full overflow-hidden">
                  <div className="h-full bg-orange-400 transition-all" style={{ width: `${Math.max(0, enemyHealth)}%` }}></div>
                </div>
                <div className="text-right mt-1 text-xs text-orange-400">{enemyHealth}%</div>
              </div>
            </div>
            
            <div className="bg-black border border-[#ef4444]/30 p-4 h-48 overflow-y-auto custom-scrollbar mb-6">
              {combatLog.map((log, i) => (
                <div key={i} className={`text-xs mb-1 ${log.includes('CRITICAL') || log.includes('WARNING') || log.includes('DESTROYED') ? 'text-orange-400 font-bold' : log.includes('REWARD') || log.includes('REPAIR') ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>
                  {'>'} {log}
                </div>
              ))}
            </div>
            
            <div className="flex gap-2 justify-center">
              {!inCombat ? (
                <button 
                  onClick={() => {
                    setInCombat(true);
                    setEnemyHealth(100);
                    setCombatLog(['COMBAT INITIALIZED', 'ENGAGING HOSTILE VESSEL']);
                  }}
                  disabled={(ship.hullHealth ?? 100) <= 0}
                  className="bg-[#ef4444] text-black px-8 py-3 text-xs uppercase font-bold tracking-widest hover:bg-white transition-colors disabled:opacity-50"
                >
                  Start Combat
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={async () => {
                      const moraleMult = (ship.crewMorale || 50) / 100;
                      // Easy combat: High player damage
                      const dmg = Math.floor(Math.random() * (25 + 20 * moraleMult)) + 20;
                      // Low enemy damage
                      const eDmg = Math.floor(Math.random() * 8) + 2; 
                      
                      const newEHealth = enemyHealth - dmg;
                      const currentHull = ship.hullHealth ?? 100;
                      const newSHealth = currentHull - eDmg;
                      
                      setEnemyHealth(newEHealth);
                      
                      try {
                        await updateDoc(doc(getDb(), 'ships', ship.id), { hullHealth: newSHealth });
                        setShip(prev => prev ? {...prev, hullHealth: newSHealth} : null);
                      } catch (e) { console.error(e); }
                      
                      setCombatLog(prev => [...prev, `FIRING LASERS (Morale: +${Math.floor(moraleMult * 100)}%)... TARGET TOOK ${dmg} DAMAGE`, `WARNING: INCOMING FIRE. HULL TOOK ${eDmg} DAMAGE`]);
                      
                      if (newEHealth <= 0) { 
                         const lootCredits = Math.floor(Math.random() * 5000) + 1000;
                         setCombatLog(prev => [...prev, 'CRITICAL HIT! ENEMY DESTROYED.', `REWARD: SALVAGED ${lootCredits} CREDITS FROM WRECKAGE.`]); 
                         setInCombat(false); 
                         try {
                           const newCredits = playerCredits + lootCredits;
                           setPlayerCredits(newCredits);
                           await updateDoc((activeCharacter ? doc(getDb(), 'characters', activeCharacter.id) : doc(getDb(), 'dummy', 'dummy')), { credits: newCredits });
                         } catch (e) {}
                      }
                      else if (newSHealth <= 0) { 
                         setCombatLog(prev => [...prev, 'CRITICAL FAILURE. HULL BREACH. SHIP DESTROYED.']); 
                         setInCombat(false); 
                         // Permadeath
                         try {
                           await deleteDoc(doc(getDb(), 'characters', ship.characterId));
                           await deleteDoc(doc(getDb(), 'ships', ship.id));
                           setTimeout(() => {
                             alert("Your ship was destroyed and your character has perished in the vacuum of space.");
                             navigate('/dashboard');
                           }, 2000);
                         } catch(e) {}
                      }
                    }}
                    className="bg-black border border-[#ef4444] text-[#ef4444] hover:bg-[#ef4444] hover:text-black px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors flex items-center gap-2"
                  >
                    <Crosshair size={14} /> Attack
                  </button>
                  <button 
                    onClick={async () => {
                      const moraleMult = (ship.crewMorale || 50) / 100;
                      const evadeChance = 0.5 + (moraleMult * 0.4); // easy to evade
                      const evaded = Math.random() < evadeChance;
                      const eDmg = evaded ? 0 : Math.floor(Math.random() * 8) + 2;
                      
                      const currentHull = ship.hullHealth ?? 100;
                      const newSHealth = currentHull - eDmg;
                      
                      if (!evaded) {
                        try {
                          await updateDoc(doc(getDb(), 'ships', ship.id), { hullHealth: newSHealth });
                          setShip(prev => prev ? {...prev, hullHealth: newSHealth} : null);
                        } catch (e) { console.error(e); }
                      }
                      
                      setCombatLog(prev => [...prev, `EVASIVE MANEUVERS...`, evaded ? `SUCCESS. ENEMY FIRE MISSED.` : `FAILED. HULL TOOK ${eDmg} DAMAGE`]);
                      
                      if (newSHealth <= 0) { 
                         setCombatLog(prev => [...prev, 'CRITICAL FAILURE. HULL BREACH. SHIP DESTROYED.']); 
                         setInCombat(false); 
                         try {
                           await deleteDoc(doc(getDb(), 'characters', ship.characterId));
                           await deleteDoc(doc(getDb(), 'ships', ship.id));
                           setTimeout(() => {
                             alert("Your ship was destroyed and your character has perished in the vacuum of space.");
                             navigate('/dashboard');
                           }, 2000);
                         } catch(e) {}
                      }
                    }}
                    className="bg-black border border-[#ef4444] text-[#ef4444] hover:bg-[#ef4444] hover:text-black px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-colors flex items-center gap-2"
                  >
                    Evade
                  </button>
                </div>
              )}
            </div>
          </div>) : activeTab === 'roleplay' ? (
          <div className="h-[600px]">
             <RoleplayChat 
               locationId={`ship_${ship.id}`}
               locationName={`${ship.name} Interior`}
             />
          </div>
        ) : activeTab === 'interior' ? (
          <StarshipInterior ship={ship} />
        ) : activeTab === 'quarters' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[var(--color-border)] max-w-4xl mx-auto mt-4">
            <h3 className="text-sm font-bold text-[#10b981] uppercase tracking-widest mb-6 flex items-center justify-between border-b border-[var(--color-border)] pb-2">
              <span className="flex items-center gap-2"><Package size={16} /> Captain's Quarters</span>
            </h3>
            
            <div className="flex flex-col md:flex-row gap-6">
              {/* Inventory sidebar */}
              <div className="w-full md:w-1/3 flex flex-col gap-4">
                <div className="text-xs uppercase tracking-widest text-[var(--color-primary-muted)] mb-2">Available Items</div>
                <div className="bg-black/50 border border-[var(--color-border)] p-4 h-96 overflow-y-auto">
                  {decorations.filter(d => !quartersLayout[d.id]).length === 0 ? (
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-50 uppercase tracking-widest text-center mt-10">No items available</div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {decorations.filter(d => !quartersLayout[d.id]).map(item => (
                        <div 
                          key={item.id}
                          onClick={() => setPlacingItem(item)}
                          className={`cursor-pointer p-2 border text-[10px] uppercase font-bold tracking-widest transition-colors flex flex-col items-center gap-2 ${placingItem?.id === item.id ? 'bg-[#10b981]/20 border-[#10b981] text-white' : 'bg-[#0b141e] border-[var(--color-border)] text-[var(--color-primary-muted)] hover:border-[#10b981] hover:text-[#10b981]'}`}
                        >
                          {item.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {placingItem && (
                  <button 
                    onClick={() => setPlacingItem(null)}
                    className="w-full py-2 bg-red-500/20 text-red-400 border border-red-500 text-[10px] font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition-colors"
                  >
                    Cancel Placement
                  </button>
                )}
              </div>
              
              {/* Grid map */}
              <div className="w-full md:w-2/3">
                <div className="text-xs uppercase tracking-widest text-[var(--color-primary-muted)] mb-2 flex justify-between">
                  <span>Room Layout</span>
                  <span className="opacity-50">8x8 Grid</span>
                </div>
                <div className="bg-black/50 border border-[var(--color-border)] p-4 aspect-square flex items-center justify-center">
                  <div className="grid grid-cols-8 grid-rows-8 gap-1 w-full h-full">
                    {Array.from({ length: 8 }).map((_, y) => 
                      Array.from({ length: 8 }).map((_, x) => {
                        let itemAtCell: InventoryItem | undefined;
                        for (const [key, val] of Object.entries(quartersLayout) as [string, {x: number, y: number}][]) {
                          if (val.x === x && val.y === y) {
                            itemAtCell = decorations.find(d => d.id === key);
                            break;
                          }
                        }
                        
                        const isPlacing = placingItem && !itemAtCell;
                        
                        return (
                          <div 
                            key={`${x}-${y}`}
                            onClick={() => handleGridClick(x, y)}
                            className={`border transition-colors flex items-center justify-center text-center p-1 overflow-hidden ${
                              itemAtCell 
                                ? 'border-[#10b981] bg-[#10b981]/10 text-white cursor-pointer hover:bg-red-500/20 hover:border-red-500 hover:text-red-500 group' 
                                : isPlacing 
                                  ? 'border-[var(--color-border)] cursor-pointer hover:border-[#10b981] hover:bg-[#10b981]/20'
                                  : 'border-transparent bg-white/5'
                            }`}
                            title={itemAtCell ? `${itemAtCell.name} (Click to remove)` : ''}
                          >
                            {itemAtCell && (
                              <span className="text-[8px] md:text-[10px] font-bold uppercase leading-tight group-hover:hidden">
                                {itemAtCell.name.substring(0, 8)}
                              </span>
                            )}
                            {itemAtCell && (
                              <span className="text-[10px] font-bold uppercase hidden group-hover:block">
                                X
                              </span>
                            )}
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'hangar' ? (
          <div className="bg-[var(--color-bg-panel)] p-5 border border-white/10 max-w-4xl mx-auto mt-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                  <Crosshair size={15} className="text-[var(--color-primary)]" /> Vessel Tactical Schematic
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {ship?.name} · {ship?.model || 'Starship'}
                </p>
              </div>
              <div className="text-right font-mono text-xs tabular-nums text-slate-300">
                <div>Hull {Math.floor(ship?.hullHealth ?? 100)}%</div>
                <div className="text-slate-500">{parts.length} Modules · {crewRoster.length} Crew</div>
              </div>
            </div>

            <div className="relative w-full py-6 px-4 bg-[#070a0f] border border-white/10 overflow-hidden flex flex-col items-center justify-center">
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(56,189,248,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.18) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />
              <svg viewBox="0 0 640 240" className="w-full max-w-xl h-44 relative z-10" aria-label="Vessel schematic blueprint">
                <g fill="none" stroke="currentColor" className="text-[var(--color-primary)]" strokeWidth="1.5">
                  <polygon points="320,24 410,96 560,152 440,180 390,214 250,214 200,180 80,152 230,96" fill="rgba(56,189,248,0.06)" />
                  <polygon points="320,46 376,104 376,186 264,186 264,104" strokeOpacity="0.65" />
                  <line x1="320" y1="24" x2="320" y2="214" strokeDasharray="4 4" strokeOpacity="0.4" />
                  <line x1="120" y1="152" x2="520" y2="152" strokeDasharray="4 4" strokeOpacity="0.35" />
                  <circle cx="320" cy="122" r="24" strokeOpacity="0.8" />
                  <circle cx="320" cy="122" r="8" fill="currentColor" fillOpacity="0.4" />
                  <rect x="272" y="196" width="32" height="14" rx="2" />
                  <rect x="336" y="196" width="32" height="14" rx="2" />
                  <line x1="230" y1="96" x2="170" y2="68" strokeOpacity="0.5" />
                  <line x1="410" y1="96" x2="470" y2="68" strokeOpacity="0.5" />
                </g>
              </svg>

              <div className="relative z-10 w-full grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-4 border-t border-white/10 text-xs font-mono tabular-nums">
                <div className="bg-black/40 border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-slate-400">Hull Status</div>
                  <div className="text-white font-semibold">{Math.floor(ship?.hullHealth ?? 100)}%</div>
                </div>
                <div className="bg-black/40 border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-slate-400">Crew Morale</div>
                  <div className="text-white font-semibold">{Math.floor(ship?.crewMorale ?? 100)}%</div>
                </div>
                <div className="bg-black/40 border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-slate-400">Installed Parts</div>
                  <div className="text-white font-semibold">{parts.length}</div>
                </div>
                <div className="bg-black/40 border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-slate-400">Active Crew</div>
                  <div className="text-white font-semibold">{crewRoster.length}</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <div className="bg-[#0b141e]/80 backdrop-blur-sm p-4 border border-[var(--color-border)]">
            <h3 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
              <Settings size={14} /> Installed Systems
            </h3>
            <div className="space-y-3 mt-4">
              {slots.map(slot => {
                const equipped = parts.find(p => p.slot === slot);
                return (
                  <div key={slot} className="group">
                    <div className="flex justify-between text-[10px] mb-1 uppercase tracking-widest font-bold">
                      <span className="text-white">{slot}</span>
                      {equipped ? <span className="text-[#fcd34d]">{equipped.name}</span> : <span className="opacity-40 text-[var(--color-primary-muted)]">Empty</span>}
                    </div>
                    <div className="h-1 bg-[var(--color-border)] w-full mt-2">
                      <div className={`h-full ${equipped ? 'bg-[var(--color-primary)]' : 'bg-transparent'}`} style={{ width: equipped ? '100%' : '0%' }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-4 border border-[var(--color-border)]">
            <h3 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
              <Package size={14} /> Available Parts
            </h3>
            {availableParts.length === 0 ? (
              <div className="opacity-60 text-[10px] uppercase tracking-widest p-4 border border-dashed border-[var(--color-border)] text-center">
                No compatible parts in inventory. Visit the Galaxy Store.
              </div>
            ) : (
              <div className="space-y-3">
                {availableParts.map(part => (
                  <div key={part.id} className="bg-[var(--color-bg-deep)] p-3 border border-[var(--color-border)] flex flex-col gap-3">
                    <div className="text-xs font-bold text-white">{part.name}</div>
                    <div className="flex flex-wrap gap-2">
                      {slots.map(slot => (
                        <button
                          key={slot}
                          onClick={() => handleEquip(part, slot)}
                          disabled={!!parts.find(p => p.slot === slot)} // Disabled if slot full
                          className="border border-[var(--color-border)] hover:bg-[var(--color-primary)] hover:text-[var(--color-bg-deep)] hover:border-[var(--color-primary)] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--color-primary-muted)] disabled:hover:border-[var(--color-border)] text-[var(--color-primary-muted)] text-[9px] px-2 py-1 font-bold transition-colors uppercase tracking-widest"
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}


