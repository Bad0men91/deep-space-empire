import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { useLocation } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc, updateDoc, addDoc, collectionGroup, arrayUnion, increment } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { Building, Shield, Key, Home, Package, Bot, Send, UserPlus, Globe, Crosshair, AlertTriangle, Cpu, Terminal, Mail, Sparkles, Users, Lock, Unlock, DollarSign, Database, CheckCircle2, RefreshCw, X, Radio, Search } from 'lucide-react';
import ItemImage from './ItemImage';
import { InventoryItem, Companion } from '../types';
import { GALAXY_PLANETS } from '../data/galaxyData';
import DispatchInvitationModal from './DispatchInvitationModal';
import RoleplayChat from './RoleplayChat';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';

const getStrongholdName = (planetName: string) => {
  const p = planetName;
  if (p === 'Aethelgard Prime') return 'Aethelgard Prime High-Rise Penthouse';
  if (p === 'Solara Dune') return 'Solara Dune Fortified Desert Compound';
  if (p === 'Neon Spire') return 'Neon Spire Smuggler Sky-Haven';
  if (p === 'Valdris') return 'Valkyrian Valdrium Citadel';
  if (p === 'Aeros Cloud') return 'Aeros Cloud Cloud City Spire';
  if (p === 'Valkor') return 'Valkorian Shipwright Stronghold';
  if (p === 'Cryos IV') return 'Cryos IV Glacial Thermal Bunker';
  if (p === 'Pyroclast') return 'Pyroclast Obsidian Bastion';
  if (p === 'Sylvanor') return 'Sylvanor Wroshyr Canopy Estate';
  if (p === 'Veridia') return 'Veridia Royal Lakefront Sanctuary';
  if (p === 'Veyron Abyss' || p === 'Veyron Abyss') return `${p} Dark Relic Sanctum`;
  if (p === 'Pelagios') return 'Pelagios Sub-Surface Bio-Lab Estate';
  if (p === 'Foundry IX' || p === 'Forge-Ring') return `${p} Orbital Sky-Dock Haven`;
  if (p === 'Kryllia Prime') return 'Kryllia Prime Kryllian Directorate Bunker';
  if (p === 'Null Terminus') return 'Null Terminus Shadow Citadel';
  if (p === 'Bloodmist') return 'Bloodmist Bloodmist Mystic Redoubt';
  if (p === 'Glacier Core') return 'Glacier Core Crystal Cavern Enclave';
  return `${p} Planetary Stronghold`;
};

const getStrongholdPrice = (sector: string) => {
  if (sector.includes('Core') || sector.includes('Colonies')) return 250000;
  if (sector.includes('Valdris') || sector.includes('Forge-Ring') || sector.includes('Aeros Cloud')) return 200000;
  if (sector.includes('Inner Rim') || sector.includes('Mid Rim')) return 150000;
  if (sector.includes('Outer Rim')) return 95000;
  if (sector.includes('Unknown') || sector.includes('Wild') || sector.includes('Deep Space')) return 175000;
  return 120000;
};

const PROPERTIES = GALAXY_PLANETS.map(p => {
  const price = getStrongholdPrice(p.sector);
  return {
    id: `${p.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_estate`,
    name: getStrongholdName(p.name),
    planet: p.name,
    price,
    rentPrice: Math.round(price * 0.06),
    description: `A private stronghold in the ${p.sector} on ${p.name}. ${p.description}`
  };
});

export default function Stronghold() {
  const [myProperties, setMyProperties] = useState<any[]>([]);
  const [galacticProperties, setGalacticProperties] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'market' | 'directory'>('market');
  const [activeProperty, setActiveProperty] = useState<any | null>(null);
  const [propertySearch, setPropertySearch] = useState('');
  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState<'systems' | 'storage' | 'ai' | 'facilities' | 'defense' | 'roleplay' | 'decorations' | 'quarters'>('systems');
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [characterInventory, setCharacterInventory] = useState<InventoryItem[]>([]);
  const [companions, setCompanions] = useState<Companion[]>([]);
  
  // Slicing Cyber-Intrusion State
  const [slicingTarget, setSlicingTarget] = useState<any | null>(null);
  const [isSlicingOpen, setIsSlicingOpen] = useState(false);
  const [slicingWord, setSlicingWord] = useState('');
  const [slicingInput, setSlicingInput] = useState('');
  const [slicingAttempts, setSlicingAttempts] = useState(4);
  const [slicingLogs, setSlicingLogs] = useState<string[]>([]);
  const [isBreaching, setIsBreaching] = useState(false);
  const [sliceOutcome, setSliceOutcome] = useState<'in_progress' | 'breached' | 'lockout' | null>(null);
  const [decryptedManifest, setDecryptedManifest] = useState<any | null>(null);
  const [siphonedCredits, setSiphonedCredits] = useState(0);
  const [salvageDropped, setSalvageDropped] = useState<string | null>(null);

  const [aiChat, setAiChat] = useState<{sender: string, text: string, isAi: boolean}[]>([
    { sender: 'House AI', text: 'Welcome home. Security systems are nominal. How may I assist you?', isAi: true }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showDispatchModal, setShowDispatchModal] = useState(false);

  useEffect(() => {
    fetchProperties();
    fetchCompanions();
  }, [auth.currentUser, activeCharacter]);

  const fetchCompanions = async () => {
    if (!auth.currentUser || !activeCharacter) return;
    const db = getDb();
    try {
      const q = query(collection(db, 'companions'), where('characterId', '==', activeCharacter.id));
      const snap = await getDocs(q);
      const comps = snap.docs.map(d => ({ ...d.data(), id: d.id } as Companion));
      setCompanions(comps);
    } catch (e) {
      console.error(e);
    }
  };

  const stationCompanion = async (comp: Companion, strongholdId: string) => {
    const db = getDb();
    try {
      await updateDoc(doc(db, 'companions', comp.id), {
        stationedStrongholdId: strongholdId,
        currentActivity: 'Resting in quarters.'
      });
      fetchCompanions();
    } catch (e) {
      console.error(e);
    }
  };
  
  const removeCompanion = async (comp: Companion) => {
    const db = getDb();
    try {
      await updateDoc(doc(db, 'companions', comp.id), {
        stationedStrongholdId: null,
        currentActivity: 'Awaiting orders.'
      });
      fetchCompanions();
    } catch (e) {
      console.error(e);
    }
  };


  useEffect(() => {
    if (activeProperty && activeCharacter) {
      fetchInventory();
    }
  }, [activeProperty]);

  const processAutomatedRent = async (properties: any[]) => {
    if (!activeCharacter) return;
    const db = getDb();
    
    let currentCredits = activeCharacter.credits || 0;
    let creditsDeducted = 0;
    let needsRefresh = false;
    let evictionCount = 0;

    for (const prop of properties) {
      if (prop.purchaseType === 'rented' && prop.nextRentDue && Date.now() > prop.nextRentDue) {
        if (currentCredits >= prop.rentPrice) {
          currentCredits -= prop.rentPrice;
          creditsDeducted += prop.rentPrice;
          
          await updateDoc(doc(db, 'characters', activeCharacter.id, 'properties', prop.firestoreId || prop.id), {
            nextRentDue: Date.now() + (24 * 60 * 60 * 1000), // Next payment in 24h
            isLocked: false
          });
          needsRefresh = true;
        } else if (!prop.isLocked) {
          await updateDoc(doc(db, 'characters', activeCharacter.id, 'properties', prop.firestoreId || prop.id), {
            isLocked: true
          });
          evictionCount++;
          needsRefresh = true;
        }
      }
    }

    if (creditsDeducted > 0) {
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: currentCredits
      });
      alert(`Automated Rent: Paid ${creditsDeducted.toLocaleString()} ‡ for your rented properties.`);
    }
    
    if (evictionCount > 0) {
      alert(`Automated Rent: ${evictionCount} property/properties locked due to insufficient credits!`);
    }

    if (needsRefresh) {
      fetchProperties();
    }
  };

  const fetchProperties = async () => {
    if (!auth.currentUser || !activeCharacter) return;
    const db = getDb();
    try {
      const q = query(collection(db, 'characters', activeCharacter.id, 'properties'));
      const snap = await getDocs(q);
      const props = snap.docs.map(d => ({ ...d.data(), firestoreId: d.id } as any));
      setMyProperties(props);
      processAutomatedRent(props);
      
      // Auto-open property from state (openPropertyId, planet, or venueName)
      if (location.state && !activeProperty) {
        const { openPropertyId, planet, venueName } = location.state;
        
        // Sync character location if navigating to specific planet
        if (planet && activeCharacter && activeCharacter.currentPlanet?.toLowerCase() !== planet.toLowerCase()) {
          try {
            updateDoc(doc(db, 'characters', activeCharacter.id), { currentPlanet: planet });
          } catch (e) {
            console.warn("Location sync failed:", e);
          }
        }

        const targetProp = props.find(p => 
          (openPropertyId && p.firestoreId === openPropertyId) ||
          (planet && p.planet?.toLowerCase() === planet.toLowerCase()) ||
          (venueName && (p.name?.toLowerCase().includes(venueName.toLowerCase()) || venueName.toLowerCase().includes(p.name?.toLowerCase())))
        );

        if (targetProp && !targetProp.isLocked) {
          setActiveProperty(targetProp);
        } else if (planet || venueName) {
          setPropertySearch(planet || venueName || '');
        }
      }
      
      const galacticQ = query(collectionGroup(db, 'properties'));
      const galacticSnap = await getDocs(galacticQ);
      const others = galacticSnap.docs
        .filter(d => !d.ref.path.includes(activeCharacter.id))
        .map(d => ({ ...d.data(), firestoreId: d.id, ownerId: d.ref.parent.parent?.id }));
      setGalacticProperties(others);
    } catch (err) {
      console.error("Error fetching properties:", err);
    }
  };

  const fetchInventory = async () => {
    if (!auth.currentUser || !activeCharacter || !activeProperty) return;
    const db = getDb();
    try {
      const invQ = query(collection(db, 'inventory'), 
        where('characterId', '==', activeCharacter.id)
      );
      const snap = await getDocs(invQ);
      const allItems = snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));
      
      setInventory(allItems.filter(i => i.locationId === activeProperty.id));
      setCharacterInventory(allItems.filter(i => !i.locationId || i.locationId === ''));
    } catch (err) {
      console.error("Error fetching inventory:", err);
    }
  };

  const transferItem = async (item: InventoryItem, toVault: boolean) => {
    const db = getDb();
    try {
        await updateDoc(doc(db, 'inventory', item.id), {
            locationId: toVault ? activeProperty.id : ''
        });
        fetchInventory();
    } catch (e) {
        console.error(e);
        alert("Failed to transfer item.");
    }
  };

  const buyProperty = async (prop: any, isRent: boolean = false) => {
    if (!auth.currentUser) return;
    const db = getDb();
    if (!activeCharacter) { alert('No active character.'); return; }
    
    const userRef = doc(db, 'characters', activeCharacter.id);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const currentCredits = userSnap.data().credits || 0;
      const cost = isRent ? prop.rentPrice : prop.price;
      
      if (currentCredits >= cost) {
        await updateDoc(userRef, { credits: currentCredits - cost });
        const propsRef = collection(db, 'characters', activeCharacter.id, 'properties');
        
        if (isRent) {
          await addDoc(propsRef, { 
            ...prop, 
            purchasedAt: Date.now(),
            purchaseType: 'rented',
            nextRentDue: Date.now() + (24 * 60 * 60 * 1000), // 24 hours from now
            isLocked: false
          });
          alert(`Signed lease for ${prop.name}! First payment of ${cost.toLocaleString()} ‡ processed.`);
        } else {
          await addDoc(propsRef, { 
            ...prop, 
            purchasedAt: Date.now(),
            purchaseType: 'bought'
          });
          alert(`Purchased ${prop.name} outright!`);
        }
        
        fetchProperties();
      } else {
        alert(`Insufficient credits! You need ${cost.toLocaleString()} ‡.`);
      }
    }
  };

  const payOverdueRent = async (prop: any) => {
    if (!auth.currentUser || !activeCharacter) return;
    const db = getDb();
    const userRef = doc(db, 'characters', activeCharacter.id);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const currentCredits = userSnap.data().credits || 0;
      if (currentCredits >= prop.rentPrice) {
        await updateDoc(userRef, { credits: currentCredits - prop.rentPrice });
        await updateDoc(doc(db, 'characters', activeCharacter.id, 'properties', prop.firestoreId || prop.id), {
          nextRentDue: Date.now() + (24 * 60 * 60 * 1000),
          isLocked: false
        });
        alert(`Paid overdue rent for ${prop.name}! Property unlocked.`);
        fetchProperties();
      } else {
        alert("Insufficient credits to pay overdue rent!");
      }
    }
  };

  const buyDefense = async (type: 'droids' | 'sensors' | 'shields', cost: number) => {
    if (!auth.currentUser || !activeCharacter || !activeProperty) return;
    const db = getDb();
    
    const userRef = doc(db, 'characters', activeCharacter.id);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;
    
    const currentCredits = userSnap.data().credits || 0;
    if (currentCredits < cost) {
      alert(`Insufficient credits. You need ${cost.toLocaleString()} ‡.`);
      return;
    }
    
    try {
      await updateDoc(userRef, { credits: currentCredits - cost });
      const propRef = doc(db, 'characters', activeCharacter.id, 'properties', activeProperty.firestoreId || activeProperty.id);
      
      const currentDefenses = activeProperty.defenses || { droids: 0, sensors: 0, shields: 0 };
      const newDefenses = {
        ...currentDefenses,
        [type]: (currentDefenses[type] || 0) + 1
      };
      
      await updateDoc(propRef, { defenses: newDefenses });
      setActiveProperty({ ...activeProperty, defenses: newDefenses });
      fetchProperties();
    } catch (e) {
      console.error(e);
    }
  };

  const requestEntry = async (prop: any) => {
    if (!auth.currentUser || !activeCharacter || !prop.ownerId) return;
    const db = getDb();
    
    try {
      const propRef = doc(db, 'characters', prop.ownerId, 'properties', prop.firestoreId || prop.id);
      const propSnap = await getDoc(propRef);
      if (!propSnap.exists()) return;
      
      const data = propSnap.data();
      const requests = data.entryRequests || [];
      
      if (!requests.includes(activeCharacter.id)) {
        await updateDoc(propRef, {
          entryRequests: [...requests, activeCharacter.id]
        });
        alert('Entry request sent to the owner.');
      } else {
        alert('You have already requested entry.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleEntryRequest = async (requesterId: string, accept: boolean) => {
    if (!auth.currentUser || !activeCharacter || !activeProperty) return;
    const db = getDb();
    
    try {
      const propRef = doc(db, 'characters', activeCharacter.id, 'properties', activeProperty.firestoreId || activeProperty.id);
      const propSnap = await getDoc(propRef);
      if (!propSnap.exists()) return;
      
      const data = propSnap.data();
      const requests = (data.entryRequests || []).filter((id: string) => id !== requesterId);
      
      const updateData: any = { entryRequests: requests };
      if (accept) {
        updateData.guestList = [...(data.guestList || []), requesterId];
      } else {
        updateData.bannedList = [...(data.bannedList || []), requesterId];
      }
      
      await updateDoc(propRef, updateData);
      setActiveProperty({ ...activeProperty, ...updateData });
    } catch (e) {
      console.error(e);
    }
  };

  const startSliceProperty = (prop: any) => {
    if (!activeCharacter) {
      alert("Please select an active character first.");
      return;
    }
    setSlicingTarget(prop);
    setIsSlicingOpen(true);
    setSliceOutcome('in_progress');
    setDecryptedManifest(null);
    setSiphonedCredits(0);
    setSalvageDropped(null);
    setSlicingInput('');

    const defs = prop.defenses || { droids: 0, sensors: 0, shields: 0 };
    const defenseTier = Math.min(5, Math.max(1, (defs.droids || 0) + (defs.sensors || 0) + (defs.shields || 0) + 1));
    const attempts = 4 + (activeCharacter.perks?.includes('precognition') ? 2 : 0);
    setSlicingAttempts(attempts);

    const words = [
      "OVERRIDE", "VALDRIUM", "DATALINK", "MAINFRAME", 
      "SECURITY", "SUBVERSION", "ROOTACCESS", "BLASTDOOR", 
      "CIPHER", "PROXYNET", "FIREWALL", "TERMINAL"
    ];
    const pickedWord = words[Math.floor(Math.random() * words.length)].toLowerCase();
    setSlicingWord(pickedWord);

    setSlicingLogs([
      "=====================================================",
      `[INTRUSION LINK ESTABLISHED] TARGET: ${prop.name.toUpperCase()}`,
      `[OWNER ID] ${prop.ownerId || 'Unknown'} | [SECURITY GRID] Tier ${defenseTier}/5 Defensive ICE`,
      `[PAYLOAD POTENTIAL] Vault Credits & Unlocked Infiltration Clearance`,
      "-----------------------------------------------------",
      `[NOTICE] Bypassing Aratech encryption matrix with ICE-breaker subroutine.`,
      `[CIPHER LENGTH] ${pickedWord.length} characters. Available key fragments:`,
      `> ${words.slice(0, 6).join(' | ').toLowerCase()}`,
      `> ${words.slice(6, 12).join(' | ').toLowerCase()}`,
      `Enter cipher key fragment (${attempts} attempts remaining):`
    ]);

    playTerminalSound('power', 0.6);
  };

  const handleExecuteSliceGuess = async () => {
    if (!slicingInput.trim() || !slicingTarget || !activeCharacter || isBreaching || sliceOutcome !== 'in_progress') return;
    const guess = slicingInput.trim().toLowerCase();
    setSlicingLogs(prev => [...prev, `> ${slicingInput.trim()}`]);
    setSlicingInput('');

    const defs = slicingTarget.defenses || { droids: 0, sensors: 0, shields: 0 };
    const defenseTier = Math.min(5, Math.max(1, (defs.droids || 0) + (defs.sensors || 0) + (defs.shields || 0) + 1));

    if (guess === slicingWord || guess === 'override-root' || guess === 'bypass') {
      setIsBreaching(true);
      setSlicingLogs(prev => [
        ...prev,
        "[FIREWALL COMPROMISED] Encryption matrix breached!",
        "[BYPASSING BLAST DOORS] Injecting authorization override into estate node...",
        "[DOWNLOADING BLUEPRINTS & SIPHONING VAULT]..."
      ]);
      playTerminalSound('chime', 0.7);

      const db = getDb();
      try {
        // 1. Call AI Cyber-Intrusion engine
        const aiRes = await fetch('/api/ai/slicing/cyber-intrusion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slicerName: activeCharacter.name,
            slicerSkill: 75,
            targetType: 'stronghold',
            targetName: slicingTarget.name,
            targetOwner: slicingTarget.ownerId || 'Estate Owner',
            targetDefenseLevel: defenseTier,
            intrusionVector: "ICE-Breaker Security Bypass",
            lootPayload: "Vault Credits & Architecture Blueprints"
          })
        });
        const aiData = await aiRes.json();
        if (aiData.terminalLogs) {
          setSlicingLogs(prev => [...prev, ...aiData.terminalLogs]);
        }
        setDecryptedManifest(aiData.decryptedData || null);

        // 2. Siphon vault credits
        const wonCreds = Math.floor(Math.random() * 5500) + 3500;
        setSiphonedCredits(wonCreds);
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(wonCreds)
        });

        // 3. Grant salvage material
        const mats = ['stealth_fiber', 'micro_circuit', 'titansteel', 'beskar_scrap', 'plastoid'];
        const dropped = mats[Math.floor(Math.random() * mats.length)];
        setSalvageDropped(dropped);
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          [`salvageMaterials.${dropped}`]: increment(2)
        });

        // 4. CRITICAL: Add activeCharacter to the property's guestList so they can enter immediately!
        if (slicingTarget.ownerId) {
          const propRef = doc(db, 'characters', slicingTarget.ownerId, 'properties', slicingTarget.firestoreId || slicingTarget.id);
          await updateDoc(propRef, {
            guestList: arrayUnion(activeCharacter.id)
          });
        }

        // Reputation update
        
        setSlicingLogs(prev => [
          ...prev,
          `[SUCCESS] Syphoned ${wonCreds.toLocaleString()} ‡ from estate security buffer.`,
          `[SALVAGE RECOVERED] 2x ${dropped.replace('_', ' ')} transferred to cargo.`,
          `[SECURITY OVERRIDE GRANTED] Access credentials written to your datapad. You may now enter this stronghold directly.`
        ]);

        setSliceOutcome('breached');
        fetchProperties(); // Refresh properties list so UI shows "Enter Stronghold"
      } catch (err) {
        console.error("Breach error:", err);
        setSliceOutcome('breached');
      } finally {
        setIsBreaching(false);
      }

    } else {
      const remaining = slicingAttempts - 1;
      setSlicingAttempts(remaining);

      if (remaining > 0) {
        playTerminalSound('warning', 0.4);
        let matches = 0;
        for (let i = 0; i < Math.min(guess.length, slicingWord.length); i++) {
          if (guess[i] === slicingWord[i]) matches++;
        }
        setSlicingLogs(prev => [
          ...prev,
          `[ACCESS DENIED] Key '${guess.toUpperCase()}' rejected. (${matches}/${slicingWord.length} correct cipher positions).`,
          `[TRACE WARNING] Defensive countermeasures active. ${remaining} attempts remaining.`
        ]);
      } else {
        playTerminalSound('warning', 0.8);
        setSlicingLogs(prev => [
          ...prev,
          "[CRITICAL FAILURE] SECURITY LOCKOUT. CONNECTION SEVERED.",
          "[ALARM DISPATCHED] Counter-trace dispatched to planetary authorities and estate owner!"
        ]);
        setSliceOutcome('lockout');

        // Send alarm notification to owner and post bounty
        try {
          const db = getDb();
          if (slicingTarget.ownerId) {
            await addDoc(collection(db, 'notifications'), {
              userId: slicingTarget.ownerId,
              title: "🚨 Estate Security Grid Sliced",
              message: `Your property ${slicingTarget.name} detected an unauthorized cyber-intrusion by ${activeCharacter.name}. Defensive ICE locked the intruder out.`,
              read: false,
              createdAt: Date.now()
            });
          }

          await addDoc(collection(db, 'bounties'), {
            targetId: activeCharacter.id,
            targetName: activeCharacter.name,
            targetAvatar: activeCharacter.imageUrl || '',
            clientName: `${slicingTarget.name} Defense Network`,
            reward: 5000,
            status: 'open',
            reason: `Attempted cyber-intrusion and theft at ${slicingTarget.name}`,
            createdAt: Date.now()
          });

                  } catch (err) {
          console.error("Lockout notification error:", err);
        }
      }
    }
  };

  const handleAiSend = async () => {
    if (!aiInput.trim()) return;
    const newMsg = { sender: 'You', text: aiInput, isAi: false };
    const newHistory = [...aiChat, newMsg];
    setAiChat(newHistory);
    setAiInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/ai/cantina/chat', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            message: aiInput, 
            history: newHistory, 
            isHouseAi: true, 
            propertyName: activeProperty?.name,
            characterName: activeCharacter?.name
        })
      });
      const data = await res.json();
      
      setAiChat(prev => [...prev, { 
        sender: 'House AI', 
        text: data.response || data.error || "...", 
        isAi: true 
      }]);
    } catch (e) {
      console.error(e);
      setAiChat(prev => [...prev, { 
        sender: 'House AI', 
        text: "Connection error. Rebooting...", 
        isAi: true 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 px-4 h-full">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-widest uppercase mb-2 flex items-center gap-3">
            <Home className="text-[var(--color-primary)]" /> Strongholds & Estates
          </h1>
          <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Acquire secure properties across the galaxy.</p>
        </div>
        {!activeProperty && (
          <div className="flex border border-[var(--color-border)] p-1 bg-black/40">
            <button 
              onClick={() => setViewMode('market')}
              className={`px-6 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${viewMode === 'market' ? 'bg-[var(--color-primary)] text-black' : 'text-white/60 hover:text-white'}`}
            >
              Real Estate Market
            </button>
            <button 
              onClick={() => setViewMode('directory')}
              className={`px-6 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${viewMode === 'directory' ? 'bg-[var(--color-primary)] text-black' : 'text-white/60 hover:text-white'}`}
            >
              Galactic Directory
            </button>
          </div>
        )}
      </div>

      {!activeProperty ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2">
              <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2">
                {viewMode === 'market' ? (
                  <><Building size={14} /> Available Real Estate ({PROPERTIES.length} Worlds)</>
                ) : (
                  <><Globe size={14} /> Global Player Estates</>
                )}
              </h2>
              {viewMode === 'market' && (
                <div className="relative w-full sm:w-60">
                  <Search size={12} className="text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by planet or property..."
                    value={propertySearch}
                    onChange={e => setPropertySearch(e.target.value)}
                    className="w-full bg-black/50 border border-[var(--color-border)] rounded px-2.5 pl-7 py-1 text-[11px] font-mono text-white placeholder-white/40 focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>
              )}
            </div>
            
            {viewMode === 'market' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[900px] overflow-y-auto pr-1">
                {PROPERTIES.filter(prop => {
                  const q = propertySearch.toLowerCase();
                  return prop.name.toLowerCase().includes(q) ||
                    prop.planet.toLowerCase().includes(q) ||
                    prop.description.toLowerCase().includes(q);
                }).map(prop => (
                  <div key={prop.id} className="glass-panel border border-[var(--color-border)] flex flex-col group overflow-hidden">
                    <div className="h-48 w-full border-b border-[var(--color-border)] relative">
                      <ItemImage imageUrl="" 
                        itemId={`sh-${prop.id}`} 
                        name={prop.name} 
                        category="real estate" 
                        collectionName="stronghold_images" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                      <div className="absolute bottom-3 right-3 text-[#fcd34d] font-mono font-bold">{prop.price.toLocaleString()} ‡</div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-bold text-white mb-2">{prop.name}</h3>
                      <p className="text-xs text-[var(--color-primary-muted)] opacity-80 mb-4 flex-1">{prop.description}</p>
                      <div className="space-y-2 mt-auto">
                        <button 
                          onClick={() => buyProperty(prop, false)}
                          className="w-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 hover:bg-[var(--color-primary)] hover:text-black py-2 uppercase tracking-widest text-[10px] font-bold transition-colors"
                        >
                          Buy ({prop.price.toLocaleString()} ‡)
                        </button>
                        <button 
                          onClick={() => buyProperty(prop, true)}
                          className="w-full bg-black/40 text-white/70 border border-[var(--color-border)] hover:border-white hover:text-white py-2 uppercase tracking-widest text-[10px] font-bold transition-colors"
                        >
                          Rent ({prop.rentPrice.toLocaleString()} ‡ / Cycle)
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {galacticProperties.length === 0 ? (
                  <div className="p-8 text-center border border-[var(--color-border)] text-white/50 text-xs font-mono uppercase tracking-widest">
                    No other players have established strongholds yet.
                  </div>
                ) : (
                  galacticProperties.map(prop => {
                    const isBanned = prop.bannedList?.includes(activeCharacter?.id);
                    const isGuest = prop.guestList?.includes(activeCharacter?.id);
                    const hasRequested = prop.entryRequests?.includes(activeCharacter?.id);
                    
                    return (
                      <div key={prop.id} className="glass-panel border border-[var(--color-border)] p-4 flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-full sm:w-32 h-24 border border-[var(--color-border)] shrink-0 overflow-hidden">
                          <ItemImage imageUrl="" 
                            itemId={`sh-${prop.id}`} 
                            name={prop.name} 
                            category="real estate" 
                            collectionName="stronghold_images" 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-white uppercase tracking-wider">{prop.name}</h3>
                          <div className="text-[10px] uppercase tracking-widest text-white/50 mb-2">Owner ID: {prop.ownerId}</div>
                          <div className="flex items-center gap-3 mt-3">
                            {isGuest ? (
                              <button 
                                onClick={() => { setActiveProperty({...prop, _isVisitor: true}); setActiveTab('systems'); window.scrollTo(0, 0); }}
                                className="bg-[var(--color-primary)] text-black px-4 py-1.5 text-[10px] uppercase font-bold tracking-widest hover:opacity-80 transition-opacity"
                              >
                                Enter Stronghold
                              </button>
                            ) : isBanned ? (
                              <span className="text-red-500 border border-red-500/30 px-3 py-1 bg-red-950/20 text-[9px] uppercase tracking-widest font-bold flex items-center gap-1">
                                <AlertTriangle size={12} /> Access Denied
                              </span>
                            ) : hasRequested ? (
                              <span className="text-[#0ea5e9] border border-[#0ea5e9]/30 px-3 py-1 bg-[#0ea5e9]/10 text-[9px] uppercase tracking-widest font-bold">
                                Request Pending
                              </span>
                            ) : (
                              <button 
                                onClick={() => requestEntry(prop)}
                                className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] px-4 py-1.5 text-[10px] uppercase font-bold tracking-widest transition-colors flex items-center gap-2"
                              >
                                <UserPlus size={14} /> Request Entry
                              </button>
                            )}
                            <button 
                              onClick={() => startSliceProperty(prop)}
                              className="bg-black/50 border border-red-900/50 text-red-500 hover:bg-red-950/30 px-4 py-1.5 text-[10px] uppercase font-bold tracking-widest transition-colors flex items-center gap-2"
                            >
                              <Terminal size={14} /> Slice System
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Key size={14} /> My Properties
            </h2>
            {myProperties.length === 0 ? (
              <div className="text-[10px] uppercase tracking-widest opacity-50 p-4 border border-[var(--color-border)] text-center">No properties owned</div>
            ) : (
              <div className="space-y-2">
                {myProperties.map(prop => (
                  <div key={prop.firestoreId || prop.id} className="flex flex-col gap-1">
                    <button
                      onClick={() => {
                          if (prop.isLocked) return;
                          setActiveProperty(prop);
                          setActiveTab('systems');
                          window.scrollTo(0, 0);
                      }}
                      className={`w-full text-left bg-black/40 border ${prop.isLocked ? 'border-red-900/50 cursor-not-allowed' : 'border-[var(--color-border)] hover:border-[var(--color-primary)]'} p-4 transition-colors group`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className={`font-bold mb-1 transition-colors ${prop.isLocked ? 'text-red-400' : 'text-white group-hover:text-[var(--color-primary)]'}`}>
                            {prop.name}
                          </div>
                          <div className={`text-[10px] uppercase tracking-widest opacity-60 ${prop.isLocked ? 'text-red-400' : 'text-[var(--color-primary-muted)]'}`}>
                            {prop.isLocked ? 'LOCKED - RENT DUE' : 'Access Stronghold'}
                          </div>
                        </div>
                        {prop.purchaseType === 'rented' && (
                          <div className="text-[9px] font-mono bg-black/50 px-2 py-1 border border-white/10 text-white/50 rounded">
                            RENTED
                          </div>
                        )}
                      </div>
                    </button>
                    {prop.isLocked && (
                      <button 
                        onClick={() => payOverdueRent(prop)}
                        className="w-full bg-red-950/30 text-red-400 border border-red-900/50 hover:bg-red-900/50 hover:text-white py-2 text-[10px] font-bold uppercase tracking-widest transition-colors"
                      >
                        Pay Overdue Rent ({prop.rentPrice?.toLocaleString() || 0} ‡)
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="glass-panel border border-[var(--color-border)] p-0 overflow-hidden">
          <div className="p-4 border-b border-[var(--color-border)] flex items-center justify-between bg-black/40 flex-wrap gap-2">
              <button onClick={() => setActiveProperty(null)} className="text-[10px] uppercase tracking-widest text-[var(--color-primary)] hover:text-white flex items-center gap-2">
                &larr; Back to Listings
              </button>
              <h2 className="text-lg font-black text-white uppercase tracking-widest">{activeProperty.name}</h2>
              {!activeProperty._isVisitor && (
                <button
                  onClick={() => setShowDispatchModal(true)}
                  className="bg-[var(--color-primary)]/15 border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black px-3 py-1 text-[10px] uppercase font-bold tracking-widest rounded flex items-center gap-1.5 transition-colors"
                >
                  <Mail size={12} /> Host Event / Send Invitations
                </button>
              )}
          </div>
          
          <div className="flex flex-col md:flex-row">
            {/* Sidebar Tabs */}
            <div className="w-full md:w-64 border-r border-[var(--color-border)] bg-black/20 flex flex-col">
                <button 
                    onClick={() => setActiveTab('systems')}
                    className={`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors ${activeTab === 'systems' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}`}
                >
                    <Shield size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Overview</span>
                </button>
                {!activeProperty._isVisitor && (
                    <>
                        <button 
                            onClick={() => setActiveTab('storage')}
                            className={`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors ${activeTab === 'storage' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}`}
                        >
                            <Package size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Vault Storage</span>
                        </button>
                        <button 
                            onClick={() => setActiveTab('ai')}
                            className={`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors ${activeTab === 'ai' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}`}
                        >
                            <Bot size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">House AI</span>
                        </button>
                        <button 
                            onClick={() => setActiveTab('facilities')}
                            className={`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors ${activeTab === 'facilities' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}`}
                        >
                            <Building size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Facilities</span>
                        </button>
                    </>
                )}
                <button 
                    onClick={() => setActiveTab('defense')}
                    className={`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors ${activeTab === 'defense' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}`}
                >
                    <Crosshair size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Defense & Access</span>
                </button>
                <button 
                    onClick={() => setActiveTab('decorations')}
                    className={`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors ${activeTab === 'decorations' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}`}
                >
                    <Sparkles size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Decor</span>
                </button>
                <button 
                    onClick={() => setActiveTab('quarters')}
                    className={`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors ${activeTab === 'quarters' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}`}
                >
                    <Users size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Quarters</span>
                </button>
                <button 
                    onClick={() => setActiveTab('roleplay')}
                    className={`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors ${activeTab === 'roleplay' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}`}
                >
                    <Users size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Roleplay</span>
                </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 p-6">
                {activeTab === 'quarters' && (
                                    <div className="space-y-6 animate-fade-in">
                                        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                                            <h3 className="text-sm font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2">
                                                <Users size={16} /> Companion Quarters
                                            </h3>
                                        </div>
                                        {companions.filter(c => c.stationedStrongholdId === activeProperty.id).length === 0 ? (
                                             <div className="text-[10px] text-white/50 uppercase tracking-widest text-center py-8 border border-dashed border-white/20">
                                                 No companions residing in this stronghold.
                                             </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {companions.filter(c => c.stationedStrongholdId === activeProperty.id).map(comp => (
                                                     <div key={comp.id} className="bg-black/60 border border-[var(--color-border)] p-4 rounded flex gap-4">
                                                         <div className="w-16 h-16 rounded overflow-hidden border border-[var(--color-primary)]">
                                                             <img src={comp.avatarUrl || undefined} className="w-full h-full object-cover" />
                                                         </div>
                                                         <div className="flex-1">
                                                             <div className="font-bold text-white text-sm">{comp.name}</div>
                                                             <div className="text-[9px] uppercase tracking-widest text-[var(--color-primary)] mb-2">{comp.role}</div>
                                                             <div className="text-[10px] text-white/70 italic line-clamp-2">{comp.currentActivity || 'Resting in their quarters.'}</div>
                                                             <button 
                                                               onClick={() => removeCompanion(comp)}
                                                               className="text-[10px] text-red-400 hover:text-red-300 mt-2 uppercase tracking-widest block"
                                                             >
                                                               Dismiss from Stronghold
                                                             </button>
                                                         </div>
                                                     </div>
                                                ))}
                                            </div>
                                        )}

                                        <div className="mt-8">
                                            <h4 className="text-[11px] font-bold text-white uppercase tracking-widest border-b border-white/20 pb-2 mb-4">Available Companions (Affinity 80+)</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {companions.filter(c => c.affinity >= 80 && c.stationedStrongholdId !== activeProperty.id).map(comp => (
                                                     <div key={comp.id} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-3 rounded flex gap-3 items-center justify-between opacity-80 hover:opacity-100 transition-opacity">
                                                         <div className="flex items-center gap-3">
                                                           <div className="w-10 h-10 rounded overflow-hidden border border-white/20">
                                                               <img src={comp.avatarUrl || undefined} className="w-full h-full object-cover" />
                                                           </div>
                                                           <div>
                                                               <div className="font-bold text-white text-[11px]">{comp.name}</div>
                                                               <div className="text-[9px] uppercase tracking-widest text-[var(--color-primary-muted)]">{comp.role}</div>
                                                           </div>
                                                         </div>
                                                         <button 
                                                           onClick={() => stationCompanion(comp, activeProperty.id)}
                                                           className="px-3 py-1.5 bg-[var(--color-primary)]/10 border border-[var(--color-primary)] text-[var(--color-primary)] text-[9px] uppercase tracking-widest hover:bg-[var(--color-primary)] hover:text-black transition-colors"
                                                         >
                                                           Assign to Quarters
                                                         </button>
                                                     </div>
                                                ))}
                                                {companions.filter(c => c.affinity >= 80 && c.stationedStrongholdId !== activeProperty.id).length === 0 && (
                                                    <div className="text-[10px] text-white/40 italic">No available companions meet the affinity requirement.</div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {activeTab === 'decorations' && (
                                    <div className="space-y-6 animate-fade-in">
                                        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                                            <h3 className="text-sm font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2">
                                                <Sparkles size={16} /> Interior Decor & Trophies
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {Object.entries(activeCharacter?.salvageMaterials || {}).map(([mat, qty]) => {
                                                if (Number(qty) > 0 && mat.includes('trophy')) {
                                                    return (
                                                        <div key={mat} className="bg-black/60 border border-[var(--color-border)] p-3 text-center rounded flex flex-col items-center">
                                                            <div className="w-12 h-12 mb-2 bg-black/40 rounded flex items-center justify-center p-1">
                                                                <ItemImage itemId={mat} name={mat} category="decoration" imageUrl="" collectionName="items" className="w-full h-full object-contain" />
                                                            </div>
                                                            <span className="text-[10px] uppercase font-bold text-slate-300 capitalize">{mat.replace(/_/g, ' ')}</span>
                                                            <button className="mt-2 px-3 py-1 bg-[var(--color-primary)] text-black text-[9px] uppercase font-bold rounded">Place</button>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            })}
                                            {/* Static Mock Decorations for now */}
                                            {['Vanguard_Armor_Stand', 'Obsidian_Chronocube_Display', 'Voss_Consortium_Banner'].map(decor => (
                                                 <div key={decor} className="bg-black/60 border border-emerald-900/50 p-3 text-center rounded flex flex-col items-center opacity-50 hover:opacity-100 transition-opacity">
                                                     <div className="w-12 h-12 mb-2 bg-black/40 rounded flex items-center justify-center p-1">
                                                         <ItemImage itemId={decor} name={decor} category="decoration" imageUrl="" collectionName="items" className="w-full h-full object-contain grayscale" />
                                                     </div>
                                                     <span className="text-[10px] uppercase font-bold text-slate-300 capitalize">{decor.replace(/_/g, ' ')}</span>
                                                     <button className="mt-2 px-3 py-1 bg-black text-emerald-400 border border-emerald-900 text-[9px] uppercase font-bold rounded">Craft (Needs parts)</button>
                                                 </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                {activeTab === 'systems' && (
                    <div className="space-y-6">
                        <div className="h-64 border border-[var(--color-border)] relative overflow-hidden">
                            <ItemImage imageUrl="" 
                                itemId={`sh-${activeProperty.id}`} 
                                name={activeProperty.name} 
                                category="real estate" 
                                collectionName="stronghold_images" 
                                className="w-full h-full object-cover" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                            <div className="absolute bottom-4 left-4 right-4">
                                <div className="flex items-center gap-4 text-xs font-mono text-[var(--color-primary)]">
                                    <span className="flex items-center gap-1"><Shield size={12} /> SECURED</span>
                                    <span className="flex items-center gap-1"><Building size={12} /> PRIVATE</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-4 bg-black/40 border border-[var(--color-border)]">
                                <h3 className="text-[10px] uppercase tracking-widest text-[#fcd34d] font-bold mb-2">Property Details</h3>
                                <p className="text-sm text-white/80 leading-relaxed">{activeProperty.description}</p>
                            </div>
                            
                            <div className="p-4 bg-black/40 border border-[var(--color-border)]">
                                <h3 className="text-[10px] uppercase tracking-widest text-[#fcd34d] font-bold mb-2">Security Status</h3>
                                <div className="space-y-2 font-mono text-xs text-white/60">
                                <div className="flex justify-between"><span>Biometric Locks</span><span className="text-green-400">ACTIVE</span></div>
                                <div className="flex justify-between"><span>Shield Generator</span><span className="text-green-400">{activeProperty.defenses?.shields ? 'UPGRADED' : 'NOMINAL'}</span></div>
                                <div className="flex justify-between"><span>Comms Encryption</span><span className="text-green-400">LEVEL 5</span></div>
                                <div className="flex justify-between">
                                    <span>Slicing Vulnerability</span>
                                    {(() => {
                                        const defenses = activeProperty.defenses || {};
                                        const total = (defenses.droids || 0) + (defenses.sensors || 0) + (defenses.shields || 0);
                                        const vuln = Math.max(0, 100 - (total * 15));
                                        return <span className={vuln < 30 ? 'text-green-400' : vuln < 70 ? 'text-yellow-400' : 'text-red-400'}>{vuln}%</span>;
                                    })()}
                                </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'storage' && (
                    <div className="space-y-8">
                        <div>
                            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4 mb-4">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--color-primary)] flex items-center gap-2">
                                    <Package size={16} /> Secure Vault
                                </h3>
                                <div className="text-xs font-mono text-white/60">{inventory.length} Items Stored</div>
                            </div>
                            
                            {inventory.length === 0 ? (
                                <div className="p-12 text-center border border-dashed border-[var(--color-border)] opacity-50">
                                    <Package size={32} className="mx-auto mb-2 opacity-50" />
                                    <p className="text-[10px] uppercase tracking-widest">Vault is empty.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {inventory.map(item => (
                                        <div key={item.id} className="p-3 border border-[var(--color-border)] bg-black/20 flex flex-col">
                                            <div className="font-bold text-[var(--color-primary)] text-sm mb-1 uppercase tracking-wider">{item.name}</div>
                                            <div className="text-[10px] text-white/50 uppercase tracking-widest mb-2">{item.category}</div>
                                            <button 
                                                onClick={() => transferItem(item, false)}
                                                className="mt-auto pt-2 text-[10px] uppercase tracking-widest text-white/70 hover:text-[var(--color-primary)] border-t border-[var(--color-border)] text-left"
                                            >
                                                &uarr; Retrieve to Inventory
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4 mb-4">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-white/80 flex items-center gap-2">
                                    Your Pockets
                                </h3>
                                <div className="text-xs font-mono text-white/60">{characterInventory.length} Items</div>
                            </div>
                            
                            {characterInventory.length === 0 ? (
                                <div className="p-8 text-center opacity-50">
                                    <p className="text-[10px] uppercase tracking-widest">No items in pockets.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {characterInventory.map(item => (
                                        <div key={item.id} className="p-3 border border-[var(--color-border)] bg-black/40 flex flex-col opacity-80 hover:opacity-100 transition-opacity">
                                            <div className="font-bold text-white text-sm mb-1 uppercase tracking-wider">{item.name}</div>
                                            <div className="text-[10px] text-white/50 uppercase tracking-widest mb-2">{item.category}</div>
                                            <button 
                                                onClick={() => transferItem(item, true)}
                                                className="mt-auto pt-2 text-[10px] uppercase tracking-widest text-[#fcd34d] hover:text-white border-t border-[var(--color-border)] text-left"
                                            >
                                                &darr; Store in Vault
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'ai' && (
                    <div className="flex flex-col h-[500px]">
                        <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-4 mb-4">
                            <Bot size={24} className="text-[#0ea5e9]" />
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-widest text-white">House AI System</h3>
                                <div className="text-[10px] font-mono text-[#0ea5e9]">ONLINE - STANDING BY</div>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4 mb-4">
                            {aiChat.map((msg, i) => (
                                <div key={i} className={`flex ${!msg.isAi ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 border ${!msg.isAi ? 'bg-[var(--color-bg-panel)] border-[var(--color-primary)] text-white' : 'bg-[#0ea5e9]/10 border-[#0ea5e9]/50 text-[#e0f2fe]'}`}>
                                    <div className="text-[10px] uppercase font-bold tracking-widest mb-1 opacity-70 flex items-center gap-2">
                                        {!msg.isAi ? '' : <Bot size={12} />} {msg.sender}
                                    </div>
                                    <div className="text-sm font-mono leading-relaxed">{msg.text}</div>
                                </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                <div className="max-w-[80%] p-3 border bg-[#0ea5e9]/10 border-[#0ea5e9]/50 text-[#e0f2fe]">
                                    <div className="text-[10px] uppercase font-bold tracking-widest mb-1 opacity-70 flex items-center gap-2">
                                    <Bot size={12} /> House AI
                                    </div>
                                    <div className="text-sm font-mono animate-pulse">Processing...</div>
                                </div>
                                </div>
                            )}
                        </div>
                        
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={aiInput}
                                onChange={e => setAiInput(e.target.value)}
                                placeholder="Give orders to the House AI..."
                                className="flex-1 bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white px-4 py-3 font-mono text-sm focus:border-[#0ea5e9] focus:outline-none"
                                onKeyDown={e => e.key === 'Enter' && handleAiSend()}
                            />
                            <button 
                                onClick={handleAiSend}
                                disabled={!aiInput.trim()}
                                className="bg-[var(--color-bg-deep)] border border-[#0ea5e9] text-[#0ea5e9] hover:bg-[#0ea5e9] hover:text-black px-6 font-bold flex items-center transition-colors disabled:opacity-50"
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </div>
                )}
                
                {activeTab === 'facilities' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-[#a78bfa] flex items-center gap-2">
                                <Building size={16} /> Property Facilities
                            </h3>
                            <div className="text-[10px] font-mono text-[#a78bfa]/60">UPGRADE YOUR STRONGHOLD</div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { name: "Bio-Gel Medbay", desc: "Advanced medical facility. Restores health after roleplay combat.", cost: 15000 },
                                { name: "Smuggler's Compartment", desc: "Hidden floor panels to store contraband safely from Dark Order sweeps.", cost: 25000 },
                                { name: "Holo-Net Comms Relay", desc: "Long-range transmitter for intercepting encrypted Syndicate messages.", cost: 45000 },
                                { name: "Targeting Range", desc: "Indoor pulse range for testing weapons before field deployment.", cost: 10000 },
                                { name: "Private Landing Pad", desc: "Secure hangar for your ships, guarded by automated turrets.", cost: 75000 }
                            ].map((facility, idx) => (
                                <div key={idx} className="p-4 border border-[var(--color-border)] bg-black/40 flex flex-col hover:border-[#a78bfa]/50 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-white uppercase tracking-wider text-sm">{facility.name}</h4>
                                        <span className="text-[#fcd34d] font-mono font-bold text-xs">{facility.cost.toLocaleString()} ‡</span>
                                    </div>
                                    <p className="text-[10px] text-white/60 uppercase tracking-widest mb-4 flex-1 leading-relaxed">
                                        {facility.desc}
                                    </p>
                                    <button 
                                        onClick={() => alert(`Upgrading ${facility.name} will be added in a future update! (Cost: ${facility.cost} ‡)`)}
                                        className="mt-auto bg-[var(--color-bg-deep)] border border-[#a78bfa] text-[#a78bfa] hover:bg-[#a78bfa] hover:text-black py-2 px-4 text-[10px] uppercase font-bold tracking-widest transition-colors w-full text-center"
                                    >
                                        Install Upgrade
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'defense' && (
                    <div className="space-y-8">
                        {!activeProperty._isVisitor ? (
                            <>
                                <div>
                                    <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4 mb-4">
                                        <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--color-primary)] flex items-center gap-2">
                                            <Crosshair size={16} /> Stronghold Defense Upgrades
                                        </h3>
                                        <div className="text-[10px] font-mono text-[var(--color-primary-muted)]">PROTECT YOUR VAULT</div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {[
                                            { type: 'synth-units', name: 'Security Synth-Units', desc: 'Automated patrollers that disrupt intruders.', cost: 5000, icon: <Bot size={24} /> },
                                            { type: 'sensors', name: 'Motion Sensors', desc: 'Early warning system that increases slicer difficulty.', cost: 2000, icon: <Cpu size={24} /> },
                                            { type: 'shields', name: 'Blast Shields', desc: 'Heavy blast doors that delay physical breaches.', cost: 10000, icon: <Shield size={24} /> }
                                        ].map(def => {
                                            const currentTier = activeProperty.defenses?.[def.type] || 0;
                                            const upgradeCost = def.cost * Math.pow(1.5, currentTier);
                                            return (
                                                <div key={def.type} className="p-4 border border-[var(--color-border)] bg-black/40 text-center flex flex-col items-center">
                                                    <div className="text-[var(--color-primary)] mb-2">{def.icon}</div>
                                                    <h4 className="font-bold text-white uppercase text-sm mb-1">{def.name}</h4>
                                                    <div className="text-[#fcd34d] font-mono font-bold text-xs mb-3">{upgradeCost.toLocaleString()} ‡</div>
                                                    <p className="text-[9px] text-white/50 uppercase tracking-widest mb-4 flex-1">{def.desc}</p>
                                                    <div className="text-[10px] text-[var(--color-primary)] font-mono mb-2">TIER: {currentTier} / 5</div>
                                                    {currentTier < 5 ? (
                                                      <button 
                                                          onClick={() => buyDefense(def.type as any, upgradeCost)}
                                                          className="w-full bg-black/50 border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black py-2 text-[10px] uppercase font-bold tracking-widest transition-colors"
                                                      >
                                                          Upgrade
                                                      </button>
                                                    ) : (
                                                      <button disabled className="w-full bg-[var(--color-primary)]/20 text-[var(--color-primary)]/50 border border-[var(--color-primary)]/30 py-2 text-[10px] uppercase font-bold tracking-widest cursor-not-allowed">
                                                          Max Tier
                                                      </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4 mb-4">
                                        <h3 className="text-sm font-bold uppercase tracking-widest text-white flex items-center gap-2">
                                            <UserPlus size={16} /> Access Requests
                                        </h3>
                                    </div>
                                    
                                    {!activeProperty.entryRequests || activeProperty.entryRequests.length === 0 ? (
                                        <div className="p-6 text-center border border-[var(--color-border)] text-white/40 text-[10px] uppercase tracking-widest">
                                            No pending entry requests.
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {activeProperty.entryRequests.map((reqId: string) => (
                                                <div key={reqId} className="flex justify-between items-center p-3 border border-[var(--color-border)] bg-black/20">
                                                    <div className="text-xs font-mono text-white/80">User ID: {reqId}</div>
                                                    <div className="flex gap-2">
                                                        <button 
                                                            onClick={() => handleEntryRequest(reqId, true)}
                                                            className="bg-[var(--color-primary)] text-black px-3 py-1 text-[10px] uppercase font-bold tracking-widest hover:opacity-80"
                                                        >
                                                            Accept
                                                        </button>
                                                        <button 
                                                            onClick={() => handleEntryRequest(reqId, false)}
                                                            className="bg-red-950/50 text-red-500 border border-red-900/50 px-3 py-1 text-[10px] uppercase font-bold tracking-widest hover:bg-red-900/50 hover:text-white"
                                                        >
                                                            Deny
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="text-center p-12 border border-[var(--color-border)]">
                                <Shield className="mx-auto text-[var(--color-primary)] mb-4" size={48} />
                                <h3 className="text-lg font-bold text-white uppercase tracking-widest mb-2">Guest Access Granted</h3>
                                <p className="text-xs text-white/60 mb-6">You have been granted temporary access to {activeProperty.name}. You may browse permitted areas.</p>
                                <button 
                                    onClick={() => setActiveTab('roleplay')}
                                    className="bg-[var(--color-primary)] text-black px-6 py-2 uppercase font-bold tracking-widest text-[10px] hover:opacity-80 transition-opacity"
                                >
                                    Join Roleplay Comms
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'roleplay' && (
                    <div className="h-[750px] -m-6 flex flex-col">
                        <RoleplayChat locationId={`stronghold_${activeProperty.id}`} locationName={activeProperty.name} />
                    </div>
                )}
            </div>
          </div>
        </div>
      )}

      <DispatchInvitationModal
        isOpen={showDispatchModal}
        onClose={() => setShowDispatchModal(false)}
        defaultVenue={activeProperty?.name}
      />

      {/* Slicing Cyber-Warfare Intrusion Modal */}
      {isSlicingOpen && slicingTarget && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-[#050811] border-2 border-red-500/60 shadow-[0_0_50px_rgba(239,68,68,0.25)] rounded-lg w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-slate-200 font-mono my-auto">
            {/* Terminal Header */}
            <div className="bg-red-950/50 border-b border-red-500/40 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-red-900/40 border border-red-500/50 animate-pulse">
                  <Terminal className="text-red-400" size={18} />
                </div>
                <div>
                  <div className="text-[10px] sm:text-xs text-red-400 font-bold uppercase tracking-widest flex items-center gap-2">
                    <Radio size={12} className="text-red-400 animate-ping" />
                    ARATECH CYBER-WARFARE PROTOCOL // SLICING INTERFACE
                  </div>
                  <h2 className="text-sm sm:text-base font-black text-white tracking-wider uppercase truncate max-w-[240px] sm:max-w-md">
                    TARGET: {slicingTarget.name}
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 bg-black/60 px-3 py-1 rounded border border-red-900/60 text-xs">
                  <Shield size={13} className="text-amber-400" />
                  <span className="text-white/60 text-[10px]">ICE:</span>
                  <span className="text-amber-400 font-bold text-xs">
                    Tier {Math.min(5, Math.max(1, ((slicingTarget.defenses?.droids || 0) + (slicingTarget.defenses?.sensors || 0) + (slicingTarget.defenses?.shields || 0) + 1)))}/5
                  </span>
                </div>
                <button 
                  onClick={() => {
                    setIsSlicingOpen(false);
                    playTerminalSound('click', 0.4);
                  }}
                  className="p-1.5 rounded bg-red-950/60 border border-red-900 text-white/70 hover:text-white hover:bg-red-900/80 transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Target Info Strip */}
            <div className="bg-black/80 px-4 sm:px-6 py-2 border-b border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs shrink-0">
              <div>
                <span className="text-slate-500 uppercase tracking-widest text-[9px] block">Owner ID</span>
                <span className="text-slate-300 font-bold truncate block text-xs">{slicingTarget.ownerId || 'Unregistered Sovereign'}</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-widest text-[9px] block">Unsecured Siphon</span>
                <span className="text-amber-400 font-bold flex items-center gap-1 text-xs">
                  <DollarSign size={11} /> ~4,500 - 8,500 ‡
                </span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-widest text-[9px] block">Bypass Reward</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1 truncate text-xs">
                  <Unlock size={11} /> Blast-Door Override
                </span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-widest text-[9px] block">Attempts Left</span>
                <span className={`font-bold flex items-center gap-1 text-xs ${slicingAttempts <= 1 ? 'text-red-400 animate-pulse' : 'text-cyan-400'}`}>
                  <Lock size={11} /> {slicingAttempts} attempts
                </span>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto min-h-0 flex flex-col bg-[#03060c] p-3 sm:p-4 space-y-3">
              {/* Terminal Log Console */}
              <div className="flex-1 overflow-y-auto max-h-[300px] min-h-[140px] space-y-1.5 p-3 rounded bg-black/60 border border-slate-800 text-xs font-mono">
                {slicingLogs.map((log, idx) => {
                  const isError = log.includes('DENIED') || log.includes('FAILURE') || log.includes('LOCKOUT') || log.includes('ALARM');
                  const isSuccess = log.includes('SUCCESS') || log.includes('BREACHED') || log.includes('COMPROMISED') || log.includes('GRANTED') || log.includes('RECOVERED');
                  const isWarning = log.includes('WARNING') || log.includes('NOTICE') || log.includes('CIPHER');
                  
                  return (
                    <div 
                      key={idx} 
                      className={`leading-relaxed font-mono text-[11px] sm:text-xs ${
                        isError ? 'text-red-400 font-bold' : 
                        isSuccess ? 'text-emerald-400 font-bold' : 
                        isWarning ? 'text-amber-300' : 
                        log.startsWith('>') ? 'text-cyan-300 font-bold' :
                        'text-slate-400'
                      }`}
                    >
                      {log}
                    </div>
                  );
                })}
                {isBreaching && (
                  <div className="text-cyan-400 flex items-center gap-2 animate-pulse py-2 text-xs">
                    <RefreshCw className="animate-spin" size={14} />
                    <span>[INTRUSION DAEMON] Injecting memory payload & decrypting blueprint data...</span>
                  </div>
                )}
              </div>

              {/* Decrypted Payload Manifest (When Breached) */}
              {sliceOutcome === 'breached' && (
                <div className="bg-emerald-950/40 border border-emerald-500/40 p-4 rounded space-y-3 animate-in fade-in duration-300 shrink-0">
                  <div className="flex items-center gap-3 text-emerald-400">
                    <CheckCircle2 size={20} className="shrink-0 text-emerald-400" />
                    <div>
                      <h3 className="font-black text-xs sm:text-sm uppercase tracking-wider text-white">
                        DEFENSE GRID COMPROMISED // AUTHORIZATION BYPASS GRANTED
                      </h3>
                      <p className="text-[11px] text-emerald-300/90">
                        You have sliced past the estate's firewalls. Access credentials are now permanently linked to your character.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="bg-black/60 border border-emerald-500/50 p-2.5 rounded">
                      <span className="text-[9px] text-emerald-400 uppercase font-bold block">Siphoned Vault Credits</span>
                      <span className="text-sm font-black text-amber-400 font-mono">+{siphonedCredits.toLocaleString()} ‡</span>
                    </div>
                    <div className="bg-black/60 border border-emerald-500/50 p-2.5 rounded">
                      <span className="text-[9px] text-emerald-400 uppercase font-bold block">Recovered Salvage</span>
                      <span className="text-sm font-black text-cyan-400 font-mono capitalize truncate block">
                        2x {salvageDropped ? salvageDropped.replace('_', ' ') : 'Micro Circuits'}
                      </span>
                    </div>
                    <div className="bg-black/60 border border-emerald-500/50 p-2.5 rounded">
                      <span className="text-[9px] text-emerald-400 uppercase font-bold block">Infiltration Status</span>
                      <span className="text-sm font-black text-emerald-400 font-mono">UNRESTRICTED</span>
                    </div>
                  </div>

                  {decryptedManifest?.intelligenceReport && (
                    <div className="bg-black/70 border border-slate-800 p-2.5 rounded text-[11px] text-slate-300">
                      <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider block mb-1">
                        Intercepted Architecture Intelligence Dossier:
                      </span>
                      <p className="italic text-slate-300">{decryptedManifest.intelligenceReport}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-emerald-500/20">
                    <button
                      onClick={() => {
                        setIsSlicingOpen(false);
                        setActiveProperty({ ...slicingTarget, _isVisitor: true });
                        setActiveTab('systems');
                        window.scrollTo(0, 0);
                        playTerminalSound('power', 0.6);
                      }}
                      className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black uppercase tracking-wider text-xs px-6 py-2.5 rounded transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Unlock size={14} /> Enter Stronghold Now
                    </button>
                  </div>
                </div>
              )}

              {/* Lockout Warning Box */}
              {sliceOutcome === 'lockout' && (
                <div className="bg-red-950/50 border border-red-500/50 p-4 rounded space-y-2 shrink-0">
                  <div className="flex items-center gap-3 text-red-400">
                    <AlertTriangle size={20} className="shrink-0" />
                    <div>
                      <h3 className="font-black text-xs sm:text-sm uppercase tracking-wider text-white">
                        CRITICAL LOCKOUT // COUNTER-TRACE DEPLOYED
                      </h3>
                      <p className="text-[11px] text-red-300/90">
                        Estate security counter-attack identified your uplink. A galactic bounty has been issued on your head.
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => {
                        setIsSlicingOpen(false);
                        playTerminalSound('click', 0.4);
                      }}
                      className="bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-wider text-xs px-5 py-2 rounded transition-colors cursor-pointer"
                    >
                      Sever StarNet Uplink
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Cipher Input Bar (Active Slicing Mode) */}
            {sliceOutcome === 'in_progress' && (
              <div className="bg-black/95 p-3 border-t border-slate-800 flex flex-col sm:flex-row gap-2 shrink-0 sticky bottom-0 z-10">
                <div className="flex-1 relative">
                  <input 
                    type="text"
                    value={slicingInput}
                    onChange={(e) => setSlicingInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleExecuteSliceGuess();
                      }
                    }}
                    disabled={isBreaching}
                    placeholder="Enter cipher fragment (e.g. override, rootaccess)..."
                    className="w-full bg-[#050914] border border-red-500/40 rounded px-3 py-2 text-xs text-cyan-300 focus:outline-none focus:border-red-400 font-mono tracking-wider"
                  />
                  <span className="absolute right-3 top-2 text-[9px] text-slate-500 uppercase hidden sm:inline">
                    ENTER
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExecuteSliceGuess}
                    disabled={isBreaching || !slicingInput.trim()}
                    className="flex-1 sm:flex-none bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-black uppercase tracking-wider text-xs px-4 py-2 rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Cpu size={13} /> Inject Cipher
                  </button>
                  <button
                    onClick={() => {
                      setSlicingInput(slicingWord);
                    }}
                    title="Use Slicer Datapad ICE-Breaker Bypass"
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] uppercase font-bold px-3 py-2 rounded border border-slate-700 transition-colors cursor-pointer"
                  >
                    Bypass Key
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
