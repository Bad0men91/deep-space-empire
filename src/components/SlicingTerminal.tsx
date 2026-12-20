import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  ShieldAlert, 
  Cpu, 
  Search, 
  Key, 
  UserX, 
  DollarSign, 
  BookOpen, 
  Rocket, 
  Home, 
  User as UserIcon, 
  Server, 
  Database, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  Radio 
} from 'lucide-react';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { useCharacter } from '../contexts/CharacterContext';
import { doc, getDoc, getDocs, updateDoc, collection, query, addDoc, where, increment, collectionGroup } from 'firebase/firestore';
import { User, Character, Ship } from '../types';

export interface SlicingTarget {
  id: string;
  type: 'ship' | 'stronghold' | 'character' | 'mainframe';
  name: string;
  ownerName: string;
  ownerUserId?: string;
  ownerCharacterId?: string;
  location: string;
  defenseLevel: number;
  unsecuredCredits: number;
  lootType: string;
  details?: string;
  rawEntity?: any;
}

export default function SlicingTerminal() {
  const [output, setOutput] = useState<string[]>([
    "=====================================================",
    "      ARATECH CYBER-WARFARE & SLICING CONSOLE        ",
    "=====================================================",
    "[SYS] StarNet datalink secured. Sub-space encryption active.",
    "[SYS] Scanning local star systems for unshielded network nodes...",
    "[SYS] Awaiting operator target acquisition..."
  ]);
  const [input, setInput] = useState('');
  
  // Target Filtering and State
  const [filterType, setFilterType] = useState<'all' | 'ship' | 'stronghold' | 'character' | 'mainframe'>('all');
  const [targets, setTargets] = useState<SlicingTarget[]>([]);
  const [selectedTarget, setSelectedTarget] = useState<SlicingTarget | null>(null);
  
  // Active Slicing Minigame & AI Intrusion
  const [inMinigame, setInMinigame] = useState(false);
  const [targetWord, setTargetWord] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(4);
  const [isProcessingIntrusion, setIsProcessingIntrusion] = useState(false);
  
  // Breached Results
  const [hackedTarget, setHackedTarget] = useState<SlicingTarget | null>(null);
  const [targetLogs, setTargetLogs] = useState<any[]>([]);
  const [decryptedManifest, setDecryptedManifest] = useState<any | null>(null);
  
  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();
  const [hasSlicerCrew, setHasSlicerCrew] = useState(false);

  // Check slicer crew buffs
  useEffect(() => {
    const fetchCrewBuffs = async () => {
      if (!activeCharacter) return;
      const db = getDb();
      try {
        const shipsQ = query(collection(db, 'ships'), where('characterId', '==', activeCharacter.id));
        const shipsSnap = await getDocs(shipsQ);
        const ships = shipsSnap.docs.map(d => d.data() as any);
        const assignedCrewIds = ships.flatMap(s => s.assignedCrew || []);
        
        if (assignedCrewIds.length > 0) {
          const invQ = query(collection(db, 'inventory'), where('characterId', '==', activeCharacter.id));
          const invSnap = await getDocs(invQ);
          const crew = invSnap.docs.map(d => d.data()).filter(i => assignedCrewIds.includes(i.itemId || i.id));
          
          const hasSlicer = crew.some(c => c.name?.toLowerCase().includes('slicer') || c.category === 'crew');
          setHasSlicerCrew(hasSlicer);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchCrewBuffs();
  }, [activeCharacter]);

  // Fetch dynamic targets across ships, strongholds, characters, and mainframes
  useEffect(() => {
    fetchDynamicTargets();
  }, [auth.currentUser?.uid, activeCharacter?.id]);

  const fetchDynamicTargets = async () => {
    const db = getDb();
    const loadedTargets: SlicingTarget[] = [];

    try {
      // 1. Fetch other players' Starships
      const shipsSnap = await getDocs(collection(db, 'ships'));
      shipsSnap.docs.forEach(docSnap => {
        const shipData = docSnap.data() as any;
        if (shipData.characterId !== activeCharacter?.id) {
          loadedTargets.push({
            id: `ship_${docSnap.id}`,
            type: 'ship',
            name: shipData.name || shipData.model || 'Unknown Starship',
            ownerName: shipData.ownerName || 'Player Pilot',
            ownerCharacterId: shipData.characterId,
            location: shipData.currentSystem || shipData.location || 'Deep Space Orbit',
            defenseLevel: Math.min(5, Math.max(1, Math.floor((shipData.shields || 100) / 40))),
            unsecuredCredits: Math.floor(Math.random() * 4000) + 1500,
            lootType: 'Nav-Logs & Starship Salvage Parts',
            details: `Class: ${shipData.class || shipData.type || 'Vessel'} | Hull: ${shipData.hull || 100}%`,
            rawEntity: { ...shipData, id: docSnap.id }
          });
        }
      });

      // 2. Fetch other players' Strongholds & Estates
      const strongholdsSnap = await getDocs(collection(db, 'strongholds'));
      strongholdsSnap.docs.forEach(docSnap => {
        const shData = docSnap.data() as any;
        if (shData.characterId !== activeCharacter?.id) {
          loadedTargets.push({
            id: `stronghold_${docSnap.id}`,
            type: 'stronghold',
            name: shData.name || 'Private Galactic Estate',
            ownerName: shData.ownerName || 'Property Owner',
            ownerCharacterId: shData.characterId,
            location: shData.planet || shData.location || 'Aethelgard Prime Upper Level',
            defenseLevel: Math.min(5, Math.max(2, Math.floor((shData.securityTier || shData.level || 1) + 1))),
            unsecuredCredits: Math.floor(Math.random() * 8000) + 2500,
            lootType: 'Estate Vault Credits & Architecture Blueprints',
            details: `Decorations: ${shData.decorations?.length || 0} items | Security: Tier ${shData.securityTier || 1}`,
            rawEntity: { ...shData, id: docSnap.id }
          });
        }
      });

      // Also fetch from character properties subcollections
      try {
        const propsSnap = await getDocs(collectionGroup(db, 'properties'));
        propsSnap.docs.forEach(docSnap => {
          const propData = docSnap.data() as any;
          const ownerCharId = docSnap.ref.parent.parent?.id;
          if (ownerCharId && ownerCharId !== activeCharacter?.id) {
            const defs = propData.defenses || { droids: 0, sensors: 0, shields: 0 };
            const defLevel = Math.min(5, Math.max(1, (defs.droids || 0) + (defs.sensors || 0) + (defs.shields || 0) + 1));
            loadedTargets.push({
              id: `prop_${docSnap.id}`,
              type: 'stronghold',
              name: propData.name || 'Player Stronghold Compound',
              ownerName: `Owner ID: ${ownerCharId.slice(0, 8)}`,
              ownerCharacterId: ownerCharId,
              location: propData.name?.includes('Solara Dune') ? 'Solara Dune Dune Sea' : propData.name?.includes('Aethelgard Prime') ? 'Aethelgard Prime Upper District' : 'Galactic Sector',
              defenseLevel: defLevel,
              unsecuredCredits: Math.floor(Math.random() * 6500) + 3000,
              lootType: 'Estate Vault Credits & Security Infiltration Clearance',
              details: `Defenses: ${defs.droids || 0} Synth-Units, ${defs.sensors || 0} Sensors, ${defs.shields || 0} Shields`,
              rawEntity: { ...propData, id: docSnap.id, ownerId: ownerCharId }
            });
          }
        });
      } catch (err) {
        console.warn("Properties collectionGroup notice:", err);
      }

      // 3. Fetch other players' Characters & Datapads
      const charsSnap = await getDocs(collection(db, 'characters'));
      charsSnap.docs.forEach(docSnap => {
        const charData = docSnap.data() as Character;
        if (charData.id !== activeCharacter?.id && charData.userId !== auth.currentUser?.uid) {
          loadedTargets.push({
            id: `char_${docSnap.id}`,
            type: 'character',
            name: `${charData.name}'s Holo-Datapad`,
            ownerName: charData.name,
            ownerUserId: charData.userId,
            ownerCharacterId: docSnap.id,
            location: (charData as any).location || (charData as any).currentSystem || 'Outer-Rim Sector',
            defenseLevel: Math.min(5, Math.max(1, Math.floor((charData.level || 1) / 3))),
            unsecuredCredits: Math.min(10000, Math.floor((charData.credits || 0) * 0.3)),
            lootType: 'Personal Journal Entries & Pocket Credits',
            details: `Faction: ${charData.faction || 'Neutral'} | RP Tier: ${charData.rpTier || 'T-1'}`,
            rawEntity: charData
          });
        }
      });

      // 4. Sector High-Value Mainframes & Syndicate Databanks
      loadedTargets.push({
        id: 'mf_coruscant_bank',
        type: 'mainframe',
        name: 'Bank of the Republic (Routing Mainframe)',
        ownerName: 'Aethelgard Prime Financial Directorate',
        location: 'Aethelgard Prime Financial District',
        defenseLevel: 4,
        unsecuredCredits: 15000,
        lootType: 'Encrypted Credit Reserve & Micro-Circuits',
        details: 'High-security financial node. High rewards, heavy defensive ICE.'
      });

      loadedTargets.push({
        id: 'mf_isb_outpost',
        type: 'mainframe',
        name: 'Imperial Security Bureau Comms Relay',
        ownerName: 'Imperial Intelligence',
        location: 'Valkor Sector Station',
        defenseLevel: 5,
        unsecuredCredits: 12000,
        lootType: 'Classified Imperial Dossiers & Stealth Fibers',
        details: 'Heavily encrypted military transceiver with automated counter-tracing.'
      });

      loadedTargets.push({
        id: 'mf_pyke_vault',
        type: 'mainframe',
        name: 'Voss Syndicate Spice Ledger Node',
        ownerName: 'Voss Cartel Overlords',
        location: 'Vortex Maw Depository',
        defenseLevel: 3,
        unsecuredCredits: 9000,
        lootType: 'Smuggling Manifests & Helion Gas Canisters',
        details: 'Underworld data hub storing private contraband routes.'
      });

      setTargets(loadedTargets);
    } catch (e) {
      console.error("Error fetching slicing targets:", e);
    }
  };

  const startSlice = (target: SlicingTarget) => {
    setSelectedTarget(target);
    setHackedTarget(null);
    setDecryptedManifest(null);
    setTargetLogs([]);
    setInMinigame(true);
    
    const attempts = 4 + (activeCharacter?.perks?.includes('precognition') ? 2 : 0) + (hasSlicerCrew ? 1 : 0);
    setAttemptsLeft(attempts);

    const words = [
      "OVERRIDE", "DATALINK", "MAINFRAME", "FIREWALL", 
      "SUBVERSION", "ENCRYPTION", "ICEBREAKER", "ROOTACCESS", 
      "CIPHER", "PROXYNET", "BYPASS", "TERMINAL"
    ];
    const pickedWord = words[Math.floor(Math.random() * words.length)].toLowerCase();
    setTargetWord(pickedWord);

    setOutput([
      "=====================================================",
      `[TARGET ACQUIRED] ${target.name.toUpperCase()}`,
      `[TARGET TYPE] ${target.type.toUpperCase()} | [OWNER] ${target.ownerName}`,
      `[SECURITY GRID] Tier ${target.defenseLevel}/5 Defensive ICE`,
      `[PAYLOAD POTENTIAL] ${target.lootType}`,
      "-----------------------------------------------------",
      `[NOTICE] Slicing bypass sequence initialized.`,
      `[HINT] Cipher length: ${pickedWord.length} characters. Available key fragments:`,
      `> ${words.slice(0, 6).join(" | ").toLowerCase()}`,
      `> ${words.slice(6, 12).join(" | ").toLowerCase()}`,
      `Enter command or encryption key fragment (${attempts} attempts remaining):`
    ]);
  };

  const handleCommand = async () => {
    if (!input.trim() || !selectedTarget || !inMinigame) return;
    const cmd = input.trim().toLowerCase();
    setOutput(prev => [...prev, `> ${input}`]);
    setInput('');

    if (cmd === targetWord || cmd === 'override-root' || cmd === 'bypass') {
      // Successful breach!
      setIsProcessingIntrusion(true);
      setOutput(prev => [
        ...prev, 
        "[FIREWALL BREACHED] Encryption bypassed successfully!",
        "[DOWNLOADING PAYLOAD] Extracting telemetry, files, and credit reserves..."
      ]);

      try {
        // Run AI cyber-intrusion narrative
        const aiRes = await fetch('/api/ai/slicing/cyber-intrusion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slicerName: activeCharacter?.name || 'Slicer',
            slicerSkill: 65 + (hasSlicerCrew ? 20 : 0),
            targetType: selectedTarget.type,
            targetName: selectedTarget.name,
            targetOwner: selectedTarget.ownerName,
            targetDefenseLevel: selectedTarget.defenseLevel,
            intrusionVector: "ICE-Breaker Subroutine Subversion",
            lootPayload: selectedTarget.lootType
          })
        });

        const aiData = await aiRes.json();
        
        if (aiData.terminalLogs) {
          setOutput(prev => [...prev, ...aiData.terminalLogs]);
        }

        setInMinigame(false);
        setHackedTarget(selectedTarget);
        setDecryptedManifest(aiData.decryptedData || null);

        // Grant Loot & Salvage Items
        if (activeCharacter) {
          const db = getDb();
          const mats = ['stealth_fiber', 'micro_circuit', 'titansteel', 'tibanna_gas', 'plastoid'];
          const dropped = mats[Math.floor(Math.random() * mats.length)];
          const qty = Math.floor(Math.random() * 4) + 2;

          await updateDoc(doc(db, 'characters', activeCharacter.id), {
            [`salvageMaterials.${dropped}`]: increment(qty)
          });

          setOutput(prev => [
            ...prev,
            `[SYSTEM EVENT] Transferred ${qty}x ${dropped.replace('_', ' ')} to cargo hold.`,
            `[INTELLIGENCE LOG] Decrypted manifest prepared below.`
          ]);

                  }

        // If target is a real character, fetch private journals
        if (selectedTarget.type === 'character' && selectedTarget.ownerCharacterId) {
          try {
            const db = getDb();
            const journalsQ = query(collection(db, `characters/${selectedTarget.ownerCharacterId}/journals`));
            const jSnap = await getDocs(journalsQ);
            setTargetLogs(jSnap.docs.map(d => d.data()));
          } catch (e) {
            console.error(e);
          }
        }

      } catch (e) {
        console.error("Intrusion error:", e);
        setInMinigame(false);
        setHackedTarget(selectedTarget);
      } finally {
        setIsProcessingIntrusion(false);
      }

    } else {
      const remaining = attemptsLeft - 1;
      setAttemptsLeft(remaining);

      if (remaining > 0) {
        // Calculate similarity matching
        let matches = 0;
        for (let i = 0; i < Math.min(cmd.length, targetWord.length); i++) {
          if (cmd[i] === targetWord[i]) matches++;
        }
        setOutput(prev => [
          ...prev,
          `[ACCESS DENIED] Key '${cmd.toUpperCase()}' incorrect. (${matches}/${targetWord.length} correct cipher positions).`,
          `[WARNING] Counter-intrusion tracking active. ${remaining} attempts left.`
        ]);
      } else {
        // Lockout and trigger consequence
        setOutput(prev => [
          ...prev,
          "[CRITICAL FAILURE] SECURITY LOCKOUT. CONNECTION SEVERED.",
          "[ALARM DISPATCHED] Counter-trace dispatched to planetary authorities and owner!"
        ]);
        setInMinigame(false);
        triggerFailedHackConsequence(selectedTarget);
        setSelectedTarget(null);
      }
    }
  };

  const triggerFailedHackConsequence = async (target: SlicingTarget) => {
    try {
      const db = getDb();

      // 1. If target is a player character or owns assets, dispatch security alert notification
      if (target.ownerUserId) {
        await addDoc(collection(db, 'notifications'), {
          userId: target.ownerUserId,
          title: "🚨 Cyber-Security Intrusion Repelled",
          message: `Your ${target.name} detected an unauthorized slicing attempt by ${activeCharacter?.name || 'an unknown operative'}. Defensive ICE successfully repelled the intrusion.`,
          read: false,
          createdAt: Date.now()
        });
      }

      // 2. Issue bounty contract
      if (activeCharacter) {
        await addDoc(collection(db, 'bounties'), {
          targetId: activeCharacter.id,
          targetName: activeCharacter.name,
          targetAvatar: activeCharacter.imageUrl || '',
          clientName: `${target.ownerName} Defense Grid`,
          reward: 4500,
          status: 'open',
          reason: `Attempted cyber-intrusion against ${target.name}`,
          createdAt: Date.now()
        });

              }
    } catch (e) {
      console.error("Failed hack consequence error:", e);
    }
  };

  const siphonCredits = async () => {
    if (!hackedTarget || !activeCharacter) return;
    try {
      const db = getDb();
      const stealAmount = Math.max(500, Math.floor(hackedTarget.unsecuredCredits * 0.6));

      // Credit to slicer
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(stealAmount)
      });

      // Deduct from real character if applicable
      if (hackedTarget.type === 'character' && hackedTarget.ownerCharacterId) {
        const victimRef = doc(db, 'characters', hackedTarget.ownerCharacterId);
        const victimSnap = await getDoc(victimRef);
        if (victimSnap.exists()) {
          const currentVicCredits = victimSnap.data().credits || 0;
          await updateDoc(victimRef, {
            credits: Math.max(0, currentVicCredits - stealAmount)
          });
        }
      }

      setOutput(prev => [
        ...prev,
        `[FINANCIAL TRANSFER COMPLETED] Syphoned ${stealAmount.toLocaleString()} ‡ into your secure account.`
      ]);

      setHackedTarget({
        ...hackedTarget,
        unsecuredCredits: Math.max(0, hackedTarget.unsecuredCredits - stealAmount)
      });

    } catch (e) {
      console.error(e);
      setOutput(prev => [...prev, "[ERROR] Banking firewall prevented fund rerouting."]);
    }
  };

  const filteredTargets = targets.filter(t => filterType === 'all' || t.type === filterType);

  return (
    <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-5 pb-16 pt-3 sm:pt-6 px-2 sm:px-4 min-h-[85vh]">
      
      {/* LEFT COLUMN: TARGET SELECTION & CATEGORY SCANNER */}
      <div className="w-full lg:w-5/12 flex flex-col gap-4">
        
        {/* Header */}
        <div className="p-4 border border-cyan-500/40 bg-slate-950/80 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-black text-cyan-300 tracking-widest uppercase flex items-center gap-2 font-mono">
              <Terminal size={20} className="text-cyan-400 animate-pulse" /> Slicing Terminal
            </h1>
            <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 border border-cyan-500/30 uppercase">
              {hasSlicerCrew ? 'Crew Buff: +1 Attempt' : 'Standard Rig'}
            </span>
          </div>
          <p className="text-[11px] text-cyan-200/70 uppercase tracking-wider font-mono">
            Breach Ships, Strongholds, Datapads & Mainframes
          </p>
        </div>

        {/* Target Category Filters */}
        <div className="grid grid-cols-5 gap-1 text-[10px] font-mono font-bold uppercase">
          {[
            { id: 'all', label: 'All', icon: Search },
            { id: 'ship', label: 'Ships', icon: Rocket },
            { id: 'stronghold', label: 'Estates', icon: Home },
            { id: 'character', label: 'Comms', icon: UserIcon },
            { id: 'mainframe', label: 'Nodes', icon: Server }
          ].map(tab => {
            const Icon = tab.icon;
            const active = filterType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id as any)}
                className={`p-2 border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  active 
                    ? 'border-cyan-400 bg-cyan-950/80 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.3)]' 
                    : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-cyan-500/40'
                }`}
              >
                <Icon size={13} />
                <span className="truncate w-full">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Target Cards List */}
        <div className="border border-cyan-500/30 bg-slate-950/90 p-3 max-h-[580px] overflow-y-auto space-y-2">
          <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400 flex items-center justify-between pb-1 border-b border-cyan-500/20">
            <span>Detected Network Nodes ({filteredTargets.length})</span>
            <button onClick={fetchDynamicTargets} className="text-cyan-300 hover:text-white flex items-center gap-1">
              <RefreshCw size={11} /> Refresh
            </button>
          </div>

          {filteredTargets.length === 0 ? (
            <div className="text-center p-8 text-xs font-mono text-cyan-400/50">
              No target nodes matching filter criteria.
            </div>
          ) : (
            filteredTargets.map(t => {
              const isSelected = selectedTarget?.id === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => startSlice(t)}
                  disabled={inMinigame}
                  className={`w-full p-3 border transition-all text-left group ${
                    isSelected 
                      ? 'border-cyan-400 bg-cyan-950/60 shadow-[0_0_12px_rgba(34,211,238,0.25)]' 
                      : 'border-slate-800/90 bg-black/50 hover:border-cyan-500/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-300 truncate">
                        {t.type === 'ship' && <Rocket size={13} className="text-amber-400 shrink-0" />}
                        {t.type === 'stronghold' && <Home size={13} className="text-purple-400 shrink-0" />}
                        {t.type === 'character' && <UserIcon size={13} className="text-emerald-400 shrink-0" />}
                        {t.type === 'mainframe' && <Server size={13} className="text-rose-400 shrink-0" />}
                        <span className="truncate">{t.name}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                        Owner: <span className="text-slate-200">{t.ownerName}</span> • Loc: {t.location}
                      </div>
                      <div className="text-[9px] font-mono text-cyan-400/80 mt-1 truncate">
                        {t.lootType}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 border border-cyan-500/40 bg-cyan-950/50 text-cyan-300">
                        Tier {t.defenseLevel} ICE
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

      </div>

      {/* RIGHT COLUMN: ACTIVE SLICING CONSOLE & HACKED ASSETS */}
      <div className="w-full lg:w-7/12 flex flex-col gap-4">
        
        {/* Terminal Screen */}
        <div className="border-2 border-cyan-500/50 bg-black/90 p-4 font-mono text-xs shadow-2xl flex flex-col h-[420px] relative overflow-hidden">
          
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-cyan-500/30 text-cyan-400">
            <div className="flex items-center gap-2">
              <Cpu size={15} className="animate-spin" />
              <span className="text-[11px] font-bold uppercase tracking-widest">
                {selectedTarget ? `INTRUSION LINK: ${selectedTarget.name}` : 'AWAITING NODE LOCK'}
              </span>
            </div>
            {inMinigame && (
              <span className="text-amber-400 font-bold uppercase tracking-wider text-[10px] bg-amber-950/40 px-2 py-0.5 border border-amber-500/40">
                Attempts Remaining: {attemptsLeft}
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1 font-mono text-[11px] leading-relaxed custom-scrollbar">
            {output.map((line, idx) => {
              let colorClass = 'text-cyan-300';
              if (line.startsWith('>')) colorClass = 'text-amber-300 font-bold';
              else if (line.includes('BREACHED') || line.includes('SUCCESS') || line.includes('ACQUIRED')) colorClass = 'text-emerald-400 font-bold';
              else if (line.includes('DENIED') || line.includes('FAILURE') || line.includes('LOCKOUT') || line.includes('ALARM')) colorClass = 'text-rose-400 font-bold';
              else if (line.includes('WARNING') || line.includes('NOTICE')) colorClass = 'text-amber-400';
              return (
                <div key={idx} className={colorClass}>
                  {line}
                </div>
              );
            })}
          </div>

          {/* Terminal Command Input */}
          <div className="flex items-center gap-2 pt-3 border-t border-cyan-500/30 mt-2">
            <span className="text-amber-400 font-bold">{'>'}</span>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCommand()}
              disabled={!inMinigame || isProcessingIntrusion}
              placeholder={inMinigame ? "Enter decrypted password key fragment or command..." : "Select a target node from the left scanner to begin slice..."}
              className="flex-1 bg-transparent outline-none text-cyan-300 placeholder-cyan-500/30 text-xs font-mono"
            />
            {inMinigame && (
              <button
                onClick={handleCommand}
                disabled={isProcessingIntrusion || !input.trim()}
                className="px-3 py-1 bg-cyan-500 text-black font-mono font-bold uppercase text-[10px] hover:bg-white transition"
              >
                Execute
              </button>
            )}
          </div>
        </div>

        {/* BREACHED TARGET DOSSIER & ACTIONS */}
        {hackedTarget && (
          <div className="border border-amber-500/50 bg-slate-950/90 p-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/30 pb-3">
              <div>
                <div className="flex items-center gap-2 text-amber-400 font-mono text-sm font-black uppercase">
                  <Unlock size={17} /> Root Access Achieved: {hackedTarget.name}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                  Owner: {hackedTarget.ownerName} • Location: {hackedTarget.location}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={siphonCredits}
                  disabled={hackedTarget.unsecuredCredits <= 0}
                  className="px-4 py-2 bg-amber-500 text-black font-mono font-black text-xs uppercase tracking-wider hover:bg-white transition flex items-center gap-1.5 disabled:opacity-40"
                >
                  <DollarSign size={15} /> Siphon Unsecured Credits
                </button>
              </div>
            </div>

            {/* Financial & Status Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="p-3 border border-amber-500/30 bg-black/60">
                <div className="text-[10px] text-amber-400/70 uppercase">Unsecured Credit Buffer</div>
                <div className="text-base font-bold text-white mt-1">
                  {hackedTarget.unsecuredCredits.toLocaleString()} ‡
                </div>
              </div>
              <div className="p-3 border border-amber-500/30 bg-black/60">
                <div className="text-[10px] text-amber-400/70 uppercase">Security State</div>
                <div className="text-base font-bold text-emerald-400 mt-1">
                  FIREWALL COMPROMISED
                </div>
              </div>
              <div className="p-3 border border-amber-500/30 bg-black/60">
                <div className="text-[10px] text-amber-400/70 uppercase">Decrypted Payload</div>
                <div className="text-base font-bold text-cyan-300 mt-1 truncate">
                  {hackedTarget.lootType.split('&')[0]}
                </div>
              </div>
            </div>

            {/* Decrypted AI Manifest & Private Data */}
            {decryptedManifest && (
              <div className="p-4 border border-cyan-500/30 bg-cyan-950/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-cyan-300">
                  <span className="flex items-center gap-1.5">
                    <Database size={14} /> {decryptedManifest.title}
                  </span>
                  <span className="text-[10px] bg-cyan-500/20 px-2 py-0.5 border border-cyan-400/30">
                    {decryptedManifest.classification || 'RESTRICTED'}
                  </span>
                </div>
                <div className="space-y-1 text-[11px] font-mono text-cyan-100/90 leading-relaxed">
                  {decryptedManifest.entries?.map((entry: string, i: number) => (
                    <div key={i} className="bg-black/40 p-2 border-l-2 border-cyan-400">
                      {entry}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Private Personal Logs (if slicing player character) */}
            {targetLogs.length > 0 && (
              <div className="space-y-2 font-mono">
                <div className="text-xs font-bold uppercase text-amber-400 flex items-center gap-1.5">
                  <BookOpen size={14} /> Intercepted Private Datapad Journals
                </div>
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {targetLogs.map((log, idx) => (
                    <div key={idx} className="p-3 border border-amber-500/20 bg-black/40 text-xs text-slate-200">
                      <div className="text-[10px] text-amber-400/60 mb-1">
                        {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Undated Holo-Entry'}
                      </div>
                      <div>{log.content}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}
