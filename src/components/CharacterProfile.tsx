import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, updateDoc, deleteDoc, deleteField, onSnapshot } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { Character, InventoryItem, Ship, User } from '../types';
import { User as UserIcon, Home, Shield, Package, Rocket, ChevronLeft, Save, X, Star, Flag, ShieldAlert, Lock, Unlock, AlertTriangle, Wrench, Moon, Sun, Zap, Camera, Link as LinkIcon, Heart, Crown, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { compressImage, cleanAndFormatImageUrl } from '../lib/imageUtils';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';
import { formatFactionLabel, GALACTIC_FACTIONS } from '../lib/factions';
import ItemImage from './ItemImage';

export default function CharacterProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const auth = getFirebaseAuth();

  const [character, setCharacter] = useState<Character | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [ships, setShips] = useState<Ship[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  
  const [editMode, setEditMode] = useState(false);
  const [editImageMode, setEditImageMode] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Editable stats
  const [editStats, setEditStats] = useState({
    credits: 0, level: 1, force: 10, strength: 10, agility: 10, intelligence: 10,
    ruleViolation: false,
    faction: 'Independent',
    age: '', sex: '', height: '', weight: '', birthPlace: '', friends: '', enemies: '', lover: '', bio: '', rpTier: ''
  });

  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [transferUserId, setTransferUserId] = useState('');
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allChars, setAllChars] = useState<Character[]>([]);

  const [journals, setJournals] = useState<any[]>([]);
  const [newJournal, setNewJournal] = useState('');
  const [perksTab, setPerksTab] = useState(false);

  // Jail / Detention State
  const [showJailModal, setShowJailModal] = useState(false);
  const [jailReasonInput, setJailReasonInput] = useState('Defaulted Galactic Loan & Rule Violations');
  const [jailLocationInput, setJailLocationInput] = useState('Vortex Maw Imperial Penal Colony - Block AA-23');
  const [isJailActionLoading, setIsJailActionLoading] = useState(false);
  
  const [showLvlVfx, setShowLvlVfx] = useState(false);


  useEffect(() => {
    if (!id) return;
    const db = getDb();
    const docRef = doc(db, 'characters', id);

    const unsubChar = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const charData = { id: docSnap.id, ...docSnap.data() } as Character;
        setCharacter(charData);
        setEditStats({
          credits: charData.credits || 0,
          level: charData.level || 1, 
          force: charData.force || 10, 
          strength: charData.strength || 10, 
          agility: charData.agility || 10, 
          intelligence: charData.intelligence || 10,
          ruleViolation: charData.ruleViolation || false,
          faction: formatFactionLabel(charData.faction),
          age: charData.age || '', 
          sex: charData.sex || '', 
          height: charData.height || '', 
          weight: charData.weight || '',
          birthPlace: charData.birthPlace || '', 
          friends: charData.friends || '', 
          enemies: charData.enemies || '', 
          lover: charData.lover || '', 
          bio: charData.bio || '',
          rpTier: charData.rpTier || ''
        });

        if (auth.currentUser) {
          setIsOwner(auth.currentUser.uid === charData.userId);
        }
      }
      setLoading(false);
    });

    const fetchOtherData = async () => {
      if (auth.currentUser) {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        setIsAdmin(userDoc.data()?.role === 'admin');
      }

      const invQ = query(collection(db, 'inventory'), where('characterId', '==', id));
      const invSnap = await getDocs(invQ);
      setInventory(invSnap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem)));

      const shipsQ = query(collection(db, 'ships'), where('characterId', '==', id));
      const shipsSnap = await getDocs(shipsQ);
      setShips(shipsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Ship)));

      const propsQ = query(collection(db, 'characters', id || '', 'properties'));
      const propsSnap = await getDocs(propsQ);
      setProperties(propsSnap.docs.map(d => ({ firestoreId: d.id, ...d.data() })));
      
      const charsQ = query(collection(db, 'characters'));
      const charsSnap = await getDocs(charsQ);
      setAllChars(charsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Character)));

    };
    fetchOtherData();

    return () => unsubChar();
  }, [id, auth.currentUser]);

  useEffect(() => {
    setImgError(false);
  }, [character?.imageUrl]);

  const handleSaveStats = async () => {
    if (!character || (!isAdmin && !isOwner)) return;
    try {
      const db = getDb();
      
      const payload: any = {
        faction: editStats.faction || formatFactionLabel(character.faction),
        age: editStats.age, sex: editStats.sex, height: editStats.height, weight: editStats.weight,
        birthPlace: editStats.birthPlace, friends: editStats.friends, enemies: editStats.enemies, lover: editStats.lover, bio: editStats.bio,
        rpTier: editStats.rpTier || character.rpTier
      };
      
      if (isAdmin) {
        payload.level = editStats.level;
        payload.force = editStats.force;
        payload.strength = editStats.strength;
        payload.agility = editStats.agility;
        payload.intelligence = editStats.intelligence;
        payload.ruleViolation = editStats.ruleViolation;
      }
      
      await updateDoc(doc(db, 'characters', character.id), payload);
      
      if (isAdmin && editStats.level > character.level) {
        setShowLvlVfx(true);
        setTimeout(() => setShowLvlVfx(false), 5000);
      }
      
      setCharacter({ ...character, ...payload });
      setEditMode(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleJailCharacter = async () => {
    if (!character || !isAdmin || !auth.currentUser) return;
    if (!jailReasonInput.trim()) return alert("Enter an incarceration charge/reason.");

    setIsJailActionLoading(true);
    try {
      const db = getDb();
      const payload = {
        isJailed: true,
        jailReason: jailReasonInput.trim(),
        jailLocation: jailLocationInput.trim(),
        jailedAt: Date.now(),
        jailedBy: auth.currentUser.uid
      };
      await updateDoc(doc(db, 'characters', character.id), payload);
      setCharacter({ ...character, ...payload });
      setShowJailModal(false);
      playTerminalSfx('error');
      alert(`🚨 Citizen ${character.name} has been remanded to ${jailLocationInput.trim()}. All clearance revoked.`);
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
      alert("Failed to issue detention warrant.");
    } finally {
      setIsJailActionLoading(false);
    }
  };

  const handlePardonCharacter = async () => {
    if (!character || !isAdmin || !auth.currentUser) return;
    const confirmPardon = confirm(`🕊️ Issue official High Command Pardon for ${character.name} and restore all galactic privileges?`);
    if (!confirmPardon) return;

    setIsJailActionLoading(true);
    try {
      const db = getDb();
      await updateDoc(doc(db, 'characters', character.id), {
        isJailed: false,
        jailReason: deleteField(),
        jailLocation: deleteField(),
        jailedAt: deleteField(),
        jailedBy: deleteField()
      });
      setCharacter({ 
        ...character, 
        isJailed: false, 
        jailReason: undefined, 
        jailLocation: undefined, 
        jailedAt: undefined, 
        jailedBy: undefined 
      });
      playTerminalSfx('reward');
      alert(`🕊️ ${character.name} has been pardoned and released from detention.`);
    } catch (e: any) {
      console.error("Pardon failed in CharacterProfile:", e);
      playTerminalSfx('error');
      alert(`Failed to release character: ${e?.message || 'Unknown error'}`);
    } finally {
      setIsJailActionLoading(false);
    }
  };

  
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id || !auth.currentUser) return;
    setIsUploading(true);
    try {
      const base64 = await compressImage(file);
      const db = getDb();
      await updateDoc(doc(db, 'characters', id), { imageUrl: base64 });
      setCharacter(prev => prev ? { ...prev, imageUrl: base64 } : null);
      setEditImageMode(false);
    } catch (err) {
      console.error(err);
      alert("Failed to upload image.");
    } finally {
      setIsUploading(false);
    }
  };
  
  const handleDroidImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedItem) return;
    setIsUploading(true);
    try {
      const base64 = await compressImage(file);
      const db = getDb();
      await updateDoc(doc(db, 'inventory', selectedItem.id), { droidImageUrl: base64 });
      setInventory(prev => prev.map(i => i.id === selectedItem.id ? { ...i, droidImageUrl: base64 } : i));
      setSelectedItem({ ...selectedItem, droidImageUrl: base64 });
    } catch (err) {
      console.error(err);
      alert("Failed to upload synth-unit image.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveImage = async () => {
    if (!id || !auth.currentUser) return;
    try {
      const cleaned = cleanAndFormatImageUrl(newImageUrl);
      if (!cleaned) return;
      const db = getDb();
      await updateDoc(doc(db, 'characters', id), { imageUrl: cleaned });
      setCharacter(prev => prev ? { ...prev, imageUrl: cleaned } : null);
      setImgError(false);
      setEditImageMode(false);
      playTerminalSfx('confirm');
    } catch (e) { 
      console.error("Failed to update image", e); 
      playTerminalSound('warning', 0.5);
    }
  };

  const openItem = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowItemModal(true);
  };
  
  const handleDiscardItem = async () => {
    if (!selectedItem) return;
    if (confirm("Discard this item?")) {
      await deleteDoc(doc(getDb(), 'inventory', selectedItem.id));
      setInventory(prev => prev.filter(i => i.id !== selectedItem.id));
      setShowItemModal(false);
    }
  };
  
  const handleTransferItem = async (targetCharId: string) => {
    if (!selectedItem || !targetCharId) return;
    const targetChar = allChars.find(c => c.id === targetCharId);
    if (!targetChar) return;
    await updateDoc(doc(getDb(), 'inventory', selectedItem.id), {
      characterId: targetChar.id,
      userId: targetChar.userId
    });
    setInventory(prev => prev.filter(i => i.id !== selectedItem.id));
    setShowItemModal(false);
    alert(`Item transferred to ${targetChar.name}`);
  };

  const handleUpdateDroid = async (droidName: string, droidPersonality: string) => {
    if (!selectedItem) return;
    await updateDoc(doc(getDb(), 'inventory', selectedItem.id), { droidName, droidPersonality });
    setInventory(prev => prev.map(i => i.id === selectedItem.id ? { ...i, droidName, droidPersonality } : i));
    setSelectedItem({ ...selectedItem, droidName, droidPersonality });
    alert("Companion details updated.");
  };

  
  const handleAddJournal = async () => {
    if(!newJournal.trim() || !id) return;
    try {
      const { addDoc, collection } = await import('firebase/firestore');
      const docRef = await addDoc(collection(getDb(), 'characters', id, 'journals'), {
        text: newJournal.trim(),
        createdAt: Date.now()
      });
      setJournals([{ id: docRef.id, text: newJournal.trim(), createdAt: Date.now() }, ...journals]);
      setNewJournal('');
    } catch(e) {
      console.error(e);
      alert("Failed to add journal entry.");
    }
  };

  const calculateLevel = (xp: number = 0) => Math.floor(Math.sqrt(xp / 10)) + 1;
  const currentLevel = calculateLevel(character?.xp || 0);
  const nextLevelXp = Math.pow(currentLevel, 2) * 10;
  const prevLevelXp = Math.pow(currentLevel - 1, 2) * 10;
  const progressPercent = (( (character?.xp || 0) - prevLevelXp ) / (nextLevelXp - prevLevelXp)) * 100;
  
  const availablePerkPoints = currentLevel - 1 - (character?.perks?.length || 0);

  const AVAILABLE_PERKS = [
    { id: 'smugglers_luck', name: "Smuggler's Luck", desc: "10% discount on all store items." },
    { id: 'high_roller', name: "High Roller", desc: "10% increased payout on Casino and Grav-Bike Racing wins." },
    { id: 'silver_tongue', name: "Silver Tongue", desc: "Earn 10% more credits from Holo-Sims and Bounties." }
  ];

  const handleBuyPerk = async (perkId: string) => {
    if(availablePerkPoints <= 0 || !character) return;
    try {
      const newPerks = [...(character.perks || []), perkId];
      await updateDoc(doc(getDb(), 'characters', character.id), { perks: newPerks });
      setCharacter({...character, perks: newPerks});
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="text-center mt-20 text-[10px] uppercase font-mono tracking-widest opacity-60 animate-pulse">Accessing Dark Order Records...</div>;
  if (!character) return <div className="text-center mt-20 text-[10px] uppercase font-mono tracking-widest text-red-400">Record not found.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* INMATE CONFINEMENT BANNER IF JAILED */}
      {character.isJailed && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 border-2 border-red-600 bg-red-950/60 text-red-200 shadow-[0_0_25px_rgba(220,38,38,0.35)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-red-600/30 border border-red-500 text-red-400 animate-pulse">
              <ShieldAlert size={26} />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-red-400 flex items-center gap-1.5">
                <Lock size={12} /> High-Security Inmate Status • Clearances Suspended
              </div>
              <h2 className="text-lg font-black text-white uppercase tracking-wider mt-0.5">
                Incarcerated at: {character.jailLocation || 'Vortex Maw Imperial Penal Colony'}
              </h2>
              <p className="text-xs text-red-200/90 mt-0.5">
                <strong>Charges:</strong> {character.jailReason || 'Galactic Crimes & Debt Violations'}
              </p>
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={handlePardonCharacter}
              disabled={isJailActionLoading}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest transition-colors flex items-center gap-1.5 flex-shrink-0 disabled:opacity-50"
            >
              <Unlock size={14} /> Admin Pardon & Release
            </button>
          )}
        </motion.div>
      )}

      {/* JAIL WARRANT MODAL (ADMIN ONLY) */}
      {showJailModal && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div className="bg-[var(--color-bg-deep)] border-2 border-red-600 p-6 max-w-lg w-full space-y-4 shadow-[0_0_35px_rgba(220,38,38,0.5)]">
            <div className="flex items-center justify-between border-b border-red-600/40 pb-3">
              <h3 className="text-base font-black text-red-400 uppercase tracking-widest flex items-center gap-2">
                <ShieldAlert size={18} /> Issue Imperial Detention Warrant
              </h3>
              <button onClick={() => setShowJailModal(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed font-sans">
              Remanding <strong>{character.name}</strong> to high-security detention will immediately lock all their navigation, market, starship, and banking capabilities. They will only be permitted to access the <strong>Prison Block Comms Terminal</strong> until an Admin pardons them.
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-red-400 mb-1">
                  Penal Detention Facility / Planet
                </label>
                <select
                  value={jailLocationInput}
                  onChange={e => setJailLocationInput(e.target.value)}
                  className="w-full bg-black border border-red-600/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-red-400"
                >
                  <option value="Vortex Maw Imperial Penal Colony - Block AA-23">Vortex Maw Imperial Penal Colony - Block AA-23 (Spice Mines)</option>
                  <option value="Oovo IV Asteroid Maximum Security">Oovo IV Asteroid Maximum Security Facility</option>
                  <option value="Aethelgard Prime Underlevel Detention Facility 1313">Aethelgard Prime Underlevel Detention Facility 1313</option>
                  <option value="Valkyrian Sundari Vault Lockdown">Valkyrian Sundari Vault Lockdown</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-red-400 mb-1">
                  Conviction Offense / Reason
                </label>
                <input 
                  type="text"
                  value={jailReasonInput}
                  onChange={e => setJailReasonInput(e.target.value)}
                  placeholder="e.g. Defaulted Galactic Bank Loan, Godmoding, Pulse Assault..."
                  className="w-full bg-black border border-red-600/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-red-400"
                />
              </div>

              <div className="flex gap-2 pt-1">
                {['Defaulted Banking Loan', 'Combat Godmoding / Auto-hit', 'High Treason & Piracy'].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setJailReasonInput(r)}
                    className="text-[9px] font-mono uppercase bg-red-950/40 border border-red-600/30 text-red-300 px-2 py-1 hover:bg-red-600 hover:text-white"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-red-600/40">
              <button
                type="button"
                onClick={() => setShowJailModal(false)}
                className="px-4 py-2 text-xs uppercase font-mono text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleJailCharacter}
                disabled={isJailActionLoading}
                className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Lock size={14} /> Enforce Incarceration
              </button>
            </div>
          </div>
        </div>
      )}
      <AnimatePresence>
        {showLvlVfx && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 pointer-events-none backdrop-blur-sm"
          >
            <div className="text-center space-y-4">
              <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 tracking-widest uppercase filter drop-shadow-[0_0_20px_rgba(252,211,77,0.8)]">
                Ascension
              </h1>
              <p className="text-xl text-yellow-100 uppercase tracking-[0.3em] font-bold">The Aether grows stronger in you.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showItemModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-[var(--color-bg-main)] border border-[var(--color-primary)] p-6 max-w-md w-full relative">
            <button onClick={() => setShowItemModal(false)} className="absolute top-4 right-4 text-white hover:text-red-400"><X size={20}/></button>
            
            {selectedItem.imageUrl && (
              <div className="w-full h-48 border border-white/10 bg-black overflow-hidden mb-4">
                <ItemImage 
                  itemId={selectedItem.id}
                  name={selectedItem.name}
                  category={selectedItem.category || 'item'}
                  imageUrl={selectedItem.imageUrl || ''}
                  collectionName="inventory"
                  className="w-full h-full object-cover opacity-80" 
                />
              </div>
            )}
            
            <h2 className="text-xl font-bold text-white uppercase tracking-widest mb-1">{selectedItem.name}</h2>
            <div className="text-xs text-[var(--color-primary)] uppercase tracking-widest mb-4">{selectedItem.category}</div>
            <p className="text-sm text-cyan-100 italic mb-6">{selectedItem.description}</p>
            
            {selectedItem.category === 'synth-units' && isOwner && (
              <div className="border-t border-[var(--color-border)] pt-4 mb-4">
                <h3 className="text-xs font-bold text-yellow-400 uppercase tracking-widest mb-2">Synth-Unit Programming</h3>
                {selectedItem.droidImageUrl && (
                  <div className="mb-4">
                    <img referrerPolicy="no-referrer" src={selectedItem.droidImageUrl || undefined} alt="Synth-Unit" className="w-full h-32 object-cover border border-[var(--color-border)]" />
                  </div>
                )}
                <div className="mb-2">
                   <label className="block w-full text-center cursor-pointer bg-[#0b141e]/80 backdrop-blur-sm hover:bg-yellow-500 text-yellow-400 hover:text-black border border-[var(--color-border)] px-3 py-2 text-[10px] uppercase tracking-widest font-bold transition-colors">
                     {isUploading ? 'Uploading...' : 'Upload Companion Picture'}
                     <input type="file" accept="image/*" onChange={handleDroidImageUpload} disabled={isUploading} className="hidden" />
                   </label>
                </div>
                <input 
                  id="droidname"
                  placeholder="Name / Designation"
                  className="w-full bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] text-white px-3 py-2 text-xs outline-none mb-2 focus:border-yellow-400"
                  defaultValue={selectedItem.droidName || ''}
                />
                <select 
                  id="droidpers"
                  className="w-full bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] text-white px-3 py-2 text-xs outline-none mb-2 focus:border-yellow-400"
                  defaultValue={selectedItem.droidPersonality || 'Obedient'}
                >
                  <option value="Serious">Serious</option>
                  <option value="Obedient">Obedient</option>
                  <option value="Dumb">Dumb</option>
                  <option value="Sarcastic">Sarcastic</option>
                  <option value="Grumpy">Grumpy</option>
                  <option value="Hyper">Hyper</option>
                  <option value="Sadistic">Sadistic</option>
                </select>
                <button 
                  onClick={() => handleUpdateDroid((document.getElementById('droidname') as HTMLInputElement).value, (document.getElementById('droidpers') as HTMLInputElement).value)}
                  className="bg-yellow-500 hover:bg-white text-black font-bold uppercase tracking-widest text-[10px] px-4 py-2 transition-colors w-full"
                >Update Programming</button>
              </div>
            )}

            {isOwner && (
              <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
                <select id="transferSelect" className="bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] text-white px-3 py-2 text-xs outline-none focus:border-[var(--color-primary)]">
                  <option value="">-- Transfer to Character --</option>
                  {allChars.filter(c => c.id !== character.id).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <button onClick={() => handleTransferItem((document.getElementById('transferSelect') as HTMLSelectElement).value)} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold uppercase tracking-widest text-[10px] px-4 py-2 transition-colors">Transfer Item</button>
                <button onClick={handleDiscardItem} className="border border-red-500 hover:bg-red-500 text-red-400 hover:text-white font-bold uppercase tracking-widest text-[10px] px-4 py-2 transition-colors mt-2">Discard Item</button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="glass-panel border border-[var(--color-border)] flex flex-col md:flex-row">
        <div className="md:w-1/3 bg-[#0b141e]/80 backdrop-blur-sm relative min-h-[300px] flex items-center justify-center border-r border-[var(--color-border)] group">
          {cleanAndFormatImageUrl(character.imageUrl) && !imgError ? (
            <img referrerPolicy="no-referrer" src={cleanAndFormatImageUrl(character.imageUrl) || undefined} alt={character.name} className="w-full h-full object-cover opacity-90" onError={() => setImgError(true)} />
          ) : (
            <UserIcon className="opacity-20 w-32 h-32" />
          )}
          <div className="absolute top-4 left-4 bg-[var(--color-bg-deep)]/80 text-[var(--color-primary)] px-3 py-1 border border-[var(--color-primary)]/30 backdrop-blur font-bold text-[10px] uppercase tracking-widest">
            Level {character.level || 1}
          </div>
          
          {isOwner && (
            <div className="absolute bottom-0 left-0 w-full p-2 bg-gradient-to-t from-black/90 to-transparent opacity-100 flex gap-2">
              <label className="flex-1 text-center cursor-pointer bg-[#0b141e]/90 hover:bg-[var(--color-primary)] text-[var(--color-primary-muted)] hover:text-black border border-[var(--color-primary)]/50 px-2 py-1.5 text-[9px] uppercase tracking-wider font-bold transition-colors truncate">
                {isUploading ? 'Uploading...' : 'Upload File'}
                <input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploading} className="hidden" />
              </label>
              <button
                onClick={() => {
                  setNewImageUrl(character.imageUrl || '');
                  setEditImageMode(true);
                }}
                className="flex-1 text-center bg-[#0b141e]/90 hover:bg-cyan-500 text-cyan-300 hover:text-black border border-cyan-500/50 px-2 py-1.5 text-[9px] uppercase tracking-wider font-bold transition-colors truncate"
              >
                Paste URL
              </button>
            </div>
          )}
        </div>

        {/* Edit Image Modal */}
        {editImageMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
            <div className="bg-[var(--color-bg-deep)] border border-[var(--color-primary)] p-5 max-w-md w-full space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                  <LinkIcon size={14} className="text-[var(--color-primary)]" /> Character Portrait Link
                </h3>
                <button onClick={() => setEditImageMode(false)} className="text-slate-400 hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] text-slate-300">
                  Paste any Google AI image URL, Gemini link, Google Drive link, Imgur, or direct web image URL:
                </p>
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-black border border-[var(--color-border)] text-white px-3 py-2 text-xs outline-none focus:border-[var(--color-primary)] font-mono"
                />

                {newImageUrl && (
                  <div className="w-24 h-24 mx-auto border border-cyan-500/40 rounded overflow-hidden bg-black">
                    <img 
                      src={(cleanAndFormatImageUrl(newImageUrl)) || undefined} 
                      alt="Preview" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLElement).style.opacity = '0.3'; }}
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[var(--color-border)]">
                <button
                  type="button"
                  onClick={() => setEditImageMode(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white uppercase font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveImage}
                  className="px-4 py-1.5 bg-[var(--color-primary)] text-black text-xs font-bold uppercase tracking-wider hover:brightness-110"
                >
                  Save Portrait
                </button>
              </div>
            </div>
          </div>
        )}
        
        <div className="p-8 flex-1">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-black text-white uppercase tracking-widest">{character.name}</h1>

            {editMode && (isAdmin || isOwner) ? (
              <select 
                value={editStats.rpTier || 'T-1 (Novice)'}
                onChange={e => setEditStats({...editStats, rpTier: e.target.value})}
                className="bg-[var(--color-bg-deep)] border border-[#fcd34d] text-[#fcd34d] px-2 py-1 text-[10px] font-bold uppercase tracking-widest mt-2 outline-none block"
              >
                <option value="T-1 (Novice)">T-1 (Novice / Civilian)</option>
                <option value="T-2 (Trained)">T-2 (Trained / Soldier)</option>
                <option value="T-3 (Veteran)">T-3 (Veteran / Knight)</option>
                <option value="T-4 (Master)">T-4 (Master / Elite)</option>
                <option value="T-5 (Grandmaster)">T-5 (Grandmaster / Leader)</option>
                <option value="T-6 (Cosmic/Mythic)">T-6 (Cosmic/Mythic)</option>
              </select>
            ) : (
              <div className="inline-block mt-2 border border-[#fcd34d] bg-[#fcd34d]/10 text-[#fcd34d] px-2 py-1 text-[10px] font-bold uppercase tracking-widest block">
                {character.rpTier || 'T-1 (Novice)'}
              </div>
            )}

          </div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest mb-8 border border-[var(--color-border)] w-fit px-3 py-1.5 bg-[#0b141e]/80 backdrop-blur-sm text-white">
            <Shield size={14} className="text-[var(--color-primary)]" />
            {editMode ? (
              <select
                value={editStats.faction}
                onChange={(e) => setEditStats({ ...editStats, faction: e.target.value })}
                className="bg-[var(--color-bg-deep)] border border-[var(--color-primary)] text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest outline-none"
              >
                {GALACTIC_FACTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            ) : (
              <span className="font-bold">{formatFactionLabel(character.faction)}</span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between mt-8 border-t border-[var(--color-border)] pt-8 mb-4 gap-2">
             <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2">Personal Details</h2>
             <div className="flex items-center gap-2">
               {isAdmin && (
                 character.isJailed ? (
                   <button 
                     onClick={handlePardonCharacter}
                     disabled={isJailActionLoading}
                     className="text-[9px] uppercase tracking-widest bg-emerald-600/20 text-emerald-400 border border-emerald-500 hover:bg-emerald-600 hover:text-white px-3 py-1 font-bold transition-colors flex items-center gap-1"
                   >
                     <Unlock size={11} /> Pardon Inmate
                   </button>
                 ) : (
                   <button 
                     onClick={() => { playTerminalSound('click'); setShowJailModal(true); }}
                     disabled={isJailActionLoading}
                     className="text-[9px] uppercase tracking-widest bg-red-600/20 text-red-400 border border-red-500 hover:bg-red-600 hover:text-white px-3 py-1 font-bold transition-colors flex items-center gap-1"
                   >
                     <ShieldAlert size={11} /> Jail / Detain
                   </button>
                 )
               )}
               {(isAdmin || isOwner) && !editMode && (
                 <button onClick={() => setEditMode(true)} className="text-[9px] uppercase tracking-widest text-[#fcd34d] border border-[#fcd34d] px-2 py-1 hover:bg-[#fcd34d] hover:text-black transition-colors">Edit Profile</button>
               )}
               {(isAdmin || isOwner) && editMode && (
                 <button onClick={handleSaveStats} className="text-[9px] uppercase tracking-widest text-black bg-[var(--color-primary)] px-2 py-1 font-bold hover:bg-white transition-colors flex items-center gap-1"><Save size={10} /> Save Adjustments</button>
               )}
             </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { key: 'age', label: 'Age' }, { key: 'sex', label: 'Sex' }, { key: 'height', label: 'Height' }, { key: 'weight', label: 'Weight' },
              { key: 'birthPlace', label: 'Birth Place' }, { key: 'friends', label: 'Friends' }, { key: 'enemies', label: 'Enemies' }, { key: 'lover', label: 'Lover' }
            ].map(f => (
              <div key={f.key} className="bg-[#0b141e]/80 backdrop-blur-sm p-2 border-l-2 border-cyan-800">
                <div className="text-cyan-500 text-[8px] uppercase tracking-widest mb-1">{f.label}</div>
                {editMode && (isAdmin || isOwner) ? (
                  <input value={(editStats as any)[f.key]} onChange={e => setEditStats({...editStats, [f.key]: e.target.value})} className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white px-2 py-1 text-[10px] outline-none" />
                ) : (
                  <div className="text-xs text-white">{(character as any)[f.key] || '---'}</div>
                )}
              </div>
            ))}
          </div>
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-4 border-l-2 border-[#fcd34d] mb-8">
            <div className="text-[#fcd34d] text-[10px] font-bold uppercase tracking-widest mb-2">Backstory & Bio</div>
            {editMode && (isAdmin || isOwner) ? (
              <textarea 
                value={editStats.bio} 
                onChange={e => setEditStats({...editStats, bio: e.target.value})} 
                className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white p-3 text-xs outline-none focus:border-[var(--color-primary)] min-h-[120px]" 
                placeholder="Enter character backstory..."
              />
            ) : (
              <div className="text-sm text-white opacity-80 whitespace-pre-wrap leading-relaxed">
                {character.bio || <span className="opacity-40 italic">No backstory recorded.</span>}
              </div>
            )}
          </div>



          <div className="flex items-center justify-between mt-8 border-t border-[var(--color-border)] pt-8 mb-4">
             <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2">Mastery & Attributes</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { key: 'level', label: 'Level', value: editMode && isAdmin ? editStats.level : character.level },
              { key: 'force', label: 'Force', value: editMode && isAdmin ? editStats.force : character.force },
              { key: 'strength', label: 'Strength', value: editMode && isAdmin ? editStats.strength : character.strength },
              { key: 'agility', label: 'Agility', value: editMode && isAdmin ? editStats.agility : character.agility },
              { key: 'intelligence', label: 'Intelligence', value: editMode && isAdmin ? editStats.intelligence : character.intelligence }
            ].map(stat => (
              <div key={stat.label} className="bg-[#0b141e]/80 backdrop-blur-sm p-3 border-l-2 border-[var(--color-primary)] flex flex-col gap-1">
                <div className="text-[var(--color-primary-muted)] opacity-60 text-[9px] uppercase tracking-widest">{stat.label}</div>
                {editMode && isAdmin ? (
                  <input type="number" value={stat.value} onChange={(e) => setEditStats(prev => ({ ...prev, [stat.key]: Number(e.target.value) }))} className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white px-2 py-1 text-sm outline-none focus:border-[var(--color-primary)]" />
                ) : (
                  <div className="text-lg font-bold text-white">{stat.value}</div>
                )}
              </div>
            ))}
          </div>

        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          {/* FORCE ALIGNMENT & POWERS */}
          {character.force > 20 && (
            <div className="glass-panel border border-[var(--color-border)] p-6 relative overflow-hidden">
               {/* Background Glow */}
               <div className={`absolute top-0 inset-x-0 h-1 transition-all duration-1000 ${(character.alignment || 0) < 0 ? 'bg-red-500 shadow-[0_0_20px_red]' : (character.alignment || 0) > 0 ? 'bg-blue-400 shadow-[0_0_20px_#60a5fa]' : 'bg-white'}`} />
               
               <div className="flex flex-col md:flex-row gap-8 items-center">
                 <div className="flex-1 w-full space-y-4">
                   <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/70 flex justify-between">
                     <span>Force Alignment</span>
                     <span className={(character.alignment || 0) < -50 ? 'text-red-500 font-black' : (character.alignment || 0) > 50 ? 'text-blue-400 font-black' : 'text-white'}>
                       {(character.alignment || 0) < -50 ? 'Dark Side' : (character.alignment || 0) > 50 ? 'Light Side' : 'Gray / Balanced'} ({(character.alignment || 0)})
                     </span>
                   </h2>
                   
                   <div className="h-3 w-full bg-black border border-white/20 relative rounded-full overflow-hidden">
                     <div className="absolute inset-y-0 left-1/2 w-[1px] bg-white/50 z-10" />
                     {/* The bar fills from the center out */}
                     <div 
                       className="absolute inset-y-0 bg-red-600 shadow-[0_0_10px_red] transition-all duration-1000" 
                       style={{ 
                         right: '50%', 
                         width: `${Math.max(0, ((character.alignment || 0) * -1))}%` 
                       }} 
                     />
                     <div 
                       className="absolute inset-y-0 bg-blue-500 shadow-[0_0_10px_blue] transition-all duration-1000" 
                       style={{ 
                         left: '50%', 
                         width: `${Math.max(0, (character.alignment || 0))}%` 
                       }} 
                     />
                   </div>
                   <div className="flex justify-between text-[9px] uppercase tracking-widest text-white/40">
                     <span className="flex items-center gap-1"><Moon size={10} className="text-red-500" /> Dark</span>
                     <span className="flex items-center gap-1">Light <Sun size={10} className="text-blue-400" /></span>
                   </div>
                 </div>
                 
                 <div className="md:w-64 w-full pl-0 md:pl-8 md:border-l border-[var(--color-border)]">
                   <h3 className="text-[10px] uppercase font-bold text-[var(--color-primary)] tracking-widest mb-3 flex items-center gap-2">
                     <Zap size={12} /> Force Abilities
                   </h3>
                   {(!character.forcePowers || character.forcePowers.length === 0) ? (
                     <div className="text-[10px] text-white/50 italic">No abilities unlocked.</div>
                   ) : (
                     <div className="flex flex-wrap gap-2">
                       {character.forcePowers.map(p => (
                         <span key={p} className="text-[9px] uppercase tracking-widest px-2 py-1 bg-white/5 border border-white/10 text-white/80">
                           {p}
                         </span>
                       ))}
                     </div>
                   )}
                 </div>
               </div>
            </div>
          )}
          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4">
            <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Package size={14} /> Inventory
            </h2>
            {inventory.length === 0 ? (
              <div className="text-[10px] opacity-60 uppercase tracking-widest bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] p-4 text-center">Inventory is empty.</div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {inventory.map(item => (
                  <div key={item.id} onClick={() => openItem(item)} className="bg-[#0b141e]/80 backdrop-blur-sm p-3 border border-transparent hover:border-[var(--color-primary)] flex items-center gap-3 cursor-pointer transition-colors">
                    {item.imageUrl && (
                      <div className="w-10 h-10 shrink-0 border border-white/10 bg-black overflow-hidden rounded-sm">
                        <ItemImage 
                          itemId={item.id}
                          name={item.name}
                          category={item.category || 'item'}
                          imageUrl={item.imageUrl || ''}
                          collectionName="inventory"
                          className="w-full h-full object-cover opacity-80" 
                        />
                      </div>
                    )}
                    <div className="flex flex-col">
                      <div className="text-sm font-bold text-white">{item.name} {item.droidName ? `"${item.droidName}"` : ''}</div>
                      <div className="text-[var(--color-primary-muted)] opacity-60 text-[9px] uppercase tracking-widest mt-1">{item.category}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4">
            <h2 className="text-[11px] font-bold text-[#fcd34d] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Wrench size={14} /> Salvage & Raw Materials
            </h2>
            {!character?.salvageMaterials || Object.keys(character.salvageMaterials).length === 0 ? (
              <div className="text-[10px] opacity-60 uppercase tracking-widest bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] p-4 text-center">No materials collected. Complete bounties or slicing to earn salvage.</div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(character.salvageMaterials).map(([mat, count]) => (
                  <div key={mat} className="bg-[#0b141e]/80 backdrop-blur-sm p-3 border border-transparent flex justify-between items-center">
                    <span className="text-[10px] text-white/70 uppercase tracking-widest">{mat.replace('_', ' ')}</span>
                    <span className="text-sm font-bold text-[#fcd34d] font-mono">{count as number}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-8">
          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4 h-fit">
            <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Rocket size={14} /> Starships
            </h2>
            {ships.length === 0 ? (
              <div className="text-[10px] opacity-60 uppercase tracking-widest bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] p-4 text-center">No ships assigned.</div>
            ) : (
              <div className="space-y-2">
                {ships.map(ship => (
                  <button key={ship.id} onClick={() => navigate(`/ship/${ship.id}`)} className="w-full text-left bg-[#0b141e]/80 backdrop-blur-sm p-3 border border-transparent hover:border-[#fcd34d] transition-colors flex items-center justify-between group">
                    <div className="flex flex-col">
                      <div className="text-sm font-bold text-white">{ship.name}</div>
                      <div className="text-[var(--color-primary-muted)] opacity-60 text-[9px] uppercase tracking-widest mt-1">{ship.model}</div>
                    </div>
                    <ChevronLeft className="opacity-40 group-hover:opacity-100 group-hover:text-[#fcd34d] rotate-180 transition-colors" size={16} />
                  </button>
                ))}
              </div>
            )}
          </div>
          
          {/* Estates / Strongholds */}
          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4 h-fit">
            <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Home size={14} /> Estates & Strongholds
            </h2>
            {properties.length === 0 ? (
              <div className="text-[10px] opacity-60 uppercase tracking-widest bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] p-4 text-center">No properties owned.</div>
            ) : (
              <div className="space-y-2">
                {properties.map(prop => (
                  <button key={prop.firestoreId} onClick={() => navigate(`/strongholds`, { state: { openPropertyId: prop.firestoreId } })} className="w-full text-left bg-[#0b141e]/80 backdrop-blur-sm p-3 border border-transparent hover:border-[#fcd34d] transition-colors flex items-center justify-between group">
                    <div className="flex flex-col">
                      <div className="text-sm font-bold text-white">{prop.name}</div>
                      <div className="text-[var(--color-primary-muted)] opacity-60 text-[9px] uppercase tracking-widest mt-1">Level {prop.level || 1} • {prop.id.replace(/_/g, ' ')}</div>
                    </div>
                    <ChevronLeft className="opacity-40 group-hover:opacity-100 group-hover:text-[#fcd34d] rotate-180 transition-colors" size={16} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4 h-fit">
            <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Flag size={14} /> Galactic Reputation
            </h2>
            <div className="space-y-4">
              {[
                { id: 'Empire', name: 'Deep Space Empire', color: '#ef4444' },
                { id: 'Rebellion', name: 'Free Star Coalition', color: '#3b82f6' },
                { id: 'Vossian', name: 'Voss Consortium', color: '#f59e0b' }
              ].map(faction => {
                                // Math limits to -100 to 100 for display
                const percent = 50;
                return (
                  <div key={faction.id} className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-white/80">
                      <span>{faction.name}</span>
                      <span style={{ color: "#9ca3af" }}>Neutral (0)</span>
                    </div>
                    <div className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] h-2 rounded-full overflow-hidden flex relative">
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/20 z-10"></div>
                      <div className="h-full bg-gradient-to-r transition-all duration-1000" style={{ 
                        width: `${percent}%`, 
                        backgroundColor: faction.color,
                        boxShadow: `0 0 10px ${faction.color}`
                      }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* XP & Perks Section */}
      <div className="glass-panel border border-[var(--color-border)] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[var(--color-primary)] font-black uppercase tracking-widest text-lg flex items-center gap-2"><Star size={20}/> Progression & Perks</h2>
          <div className="text-xs uppercase tracking-widest text-white/50">Level {currentLevel}</div>
        </div>
        
        <div className="mb-6">
          <div className="flex justify-between text-[10px] uppercase tracking-widest mb-1 text-[var(--color-primary-muted)]">
            <span>XP: {character?.xp || 0}</span>
            <span>Next: {nextLevelXp}</span>
          </div>
          <div className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] h-3">
            <div className="bg-[#fcd34d] h-full" style={{ width: `${Math.min(100, progressPercent)}%` }}></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {AVAILABLE_PERKS.map(p => {
            const hasPerk = character?.perks?.includes(p.id);
            return (
              <div key={p.id} className={`p-4 border ${hasPerk ? 'border-[#fcd34d] bg-[#fcd34d]/10' : 'border-[var(--color-border)] bg-[var(--color-bg-panel)]'} flex flex-col gap-2`}>
                <div className="text-sm font-bold uppercase tracking-widest text-white">{p.name}</div>
                <div className="text-[10px] text-white/60 uppercase tracking-widest leading-relaxed flex-1">{p.desc}</div>
                {!hasPerk && isOwner && (
                  <button 
                    onClick={() => handleBuyPerk(p.id)}
                    disabled={availablePerkPoints <= 0}
                    className="mt-2 text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-[var(--color-bg-deep)] border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black transition-colors disabled:opacity-50"
                  >
                    {availablePerkPoints > 0 ? 'Unlock Perk' : 'Need Level Up'}
                  </button>
                )}
                {hasPerk && <div className="mt-2 text-[10px] font-bold uppercase tracking-widest text-[#fcd34d]">Unlocked</div>}
              </div>
            );
          })}
        </div>
        {isOwner && availablePerkPoints > 0 && (
          <div className="mt-4 text-[10px] font-bold text-[#0ea5e9] uppercase tracking-widest animate-pulse">
            {availablePerkPoints} Unspent Perk Point(s) Available!
          </div>
        )}
      </div>

      {/* Journal Section */}
      {isOwner && (
        <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4">
          <h2 className="text-[var(--color-primary)] font-black uppercase tracking-widest text-lg flex items-center gap-2">Personal Journal</h2>
          
          <div className="flex flex-col gap-2">
            <textarea 
              value={newJournal}
              onChange={e => setNewJournal(e.target.value)}
              placeholder="Record a private entry..."
              className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-3 text-sm text-white focus:border-[var(--color-primary)] outline-none resize-none"
              rows={3}
            />
            <button 
              onClick={handleAddJournal}
              disabled={!newJournal.trim()}
              className="self-end bg-[var(--color-bg-panel)] border border-[var(--color-primary)] text-[var(--color-primary)] px-4 py-1 text-[10px] font-bold uppercase tracking-widest hover:bg-[var(--color-primary)] hover:text-black transition-colors disabled:opacity-50"
            >
              Log Entry
            </button>
          </div>

          <div className="space-y-4 mt-6">
            {journals.length === 0 ? (
              <div className="text-[10px] opacity-60 uppercase tracking-widest bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] p-4 text-center">No journal entries.</div>
            ) : (
              journals.map(j => (
                <div key={j.id} className="bg-[var(--color-bg-panel)] border-l-2 border-[var(--color-primary)] p-4">
                  <div className="text-[9px] text-[var(--color-primary-muted)] uppercase tracking-widest mb-2">{new Date(j.createdAt).toLocaleString()}</div>
                  <div className="text-sm text-white/90 whitespace-pre-wrap">{j.text}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Wedding Planner Modal */}

    </div>
  );
}
