import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { 
  Bug, Crosshair, Store, Heart, Skull, Zap, Shield, Sparkles, 
  Radio, Box, Award, RefreshCw, Compass, AlertTriangle, Eye, 
  Check, CheckCircle2, ArrowRight, Flame, Plus, Lock, Layers, Play, DollarSign, Dna
} from 'lucide-react';
import { playTerminalSfx, playTerminalSound } from '../lib/terminalAudio';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, increment } from 'firebase/firestore';
import { TamedBeast, BeastTemplate, CatchingEquipment } from '../types';
import { BEAST_SPECIES_CATALOG, CATCHING_EQUIPMENT_CATALOG, getWildFaunaForPlanet } from '../data/beastData';
import { GALAXY_PLANETS } from '../data/galaxyData';

export default function BeastMenagerie() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [activeTab, setActiveTab] = useState<'roster' | 'hunt' | 'market' | 'arena'>('roster');
  
  // Tamed Beasts State
  const [tamedBeasts, setTamedBeasts] = useState<TamedBeast[]>([]);
  const [loadingBeasts, setLoadingBeasts] = useState(true);
  const [selectedBeast, setSelectedBeast] = useState<TamedBeast | null>(null);
  const [renamingBeastId, setRenamingBeastId] = useState<string | null>(null);
  const [renameInput, setRenameInput] = useState('');
  
  // Safari / Hunting State
  const [selectedPlanet, setSelectedPlanet] = useState<string>(activeCharacter?.currentPlanet || 'Steppehaven');
  const [detectedFauna, setDetectedFauna] = useState<BeastTemplate[]>([]);
  const [huntingPhase, setHuntingPhase] = useState<'idle' | 'tracking' | 'stalking' | 'encounter' | 'naming'>('idle');
  const [trackingProgress, setTrackingProgress] = useState(0);
  const [selectedSafariBeast, setSelectedSafariBeast] = useState<BeastTemplate | null>(null);
  const [customBeastName, setCustomBeastName] = useState('');
  const [tamedOffspringOrCaptured, setTamedOffspringOrCaptured] = useState<TamedBeast | null>(null);
  const [activeEncounter, setActiveEncounter] = useState<{
    beast: BeastTemplate;
    health: number;
    maxHealth: number;
    agitation: number; // 0 to 100
    statusText: string;
    turns: number;
  } | null>(null);
  const [catchActionLog, setCatchActionLog] = useState<string[]>([]);
  const [userCatchGear, setUserCatchGear] = useState<CatchingEquipment[]>([]);

  // Breeding Modal State
  const [showBreedingModal, setShowBreedingModal] = useState(false);
  const [parent1, setParent1] = useState<TamedBeast | null>(null);
  const [parent2, setParent2] = useState<TamedBeast | null>(null);
  const [breedingSuccess, setBreedingSuccess] = useState<TamedBeast | null>(null);

  // Arena State
  const [arenaChampion, setArenaChampion] = useState<TamedBeast | null>(null);
  const [arenaTier, setArenaTier] = useState<'bronze' | 'silver' | 'gold' | 'champion'>('bronze');
  const [arenaFighting, setArenaFighting] = useState(false);
  const [arenaLogs, setArenaLogs] = useState<string[]>([]);
  const [arenaResult, setArenaResult] = useState<'win' | 'loss' | null>(null);
  const [arenaOpponent, setArenaOpponent] = useState<any>(null);

  const auth = getFirebaseAuth();
  const db = getDb();

  // Load user tamed beasts from Firestore & Local Storage
  useEffect(() => {
    const fetchTamedBeasts = async () => {
      if (!activeCharacter?.id) {
        setLoadingBeasts(false);
        return;
      }

      // Check local storage backup first for instant responsiveness
      try {
        const cached = localStorage.getItem(`tamed_beasts_${activeCharacter.id}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTamedBeasts(parsed);
            setSelectedBeast(parsed[0]);
          }
        }
      } catch (err) {}

      try {
        const q = query(collection(db, 'tamed_beasts'), where('characterId', '==', activeCharacter.id));
        const snap = await getDocs(q);
        if (snap.empty) {
          // Provide an initial loyal starter beast (Loth-cat) if character has none
          const starterTemplate = BEAST_SPECIES_CATALOG.find(b => b.species === 'Steppe Lynx') || BEAST_SPECIES_CATALOG[0];
          const initialBeast: Omit<TamedBeast, 'id'> = {
            characterId: activeCharacter.id,
            userId: auth.currentUser?.uid,
            species: starterTemplate.species,
            nickname: starterTemplate.defaultName,
            rarity: starterTemplate.rarity,
            originPlanet: starterTemplate.nativePlanets[0],
            level: 1,
            xp: 0,
            maxXp: 100,
            health: starterTemplate.baseHealth,
            maxHealth: starterTemplate.baseHealth,
            speed: starterTemplate.baseSpeed,
            damage: starterTemplate.baseDamage,
            loyalty: 80,
            hunger: 20,
            temperament: starterTemplate.temperament,
            abilities: starterTemplate.abilities,
            colorGradient: starterTemplate.colorGradient,
            imageUrl: starterTemplate.imageUrl,
            marketValue: starterTemplate.marketValue,
            isActiveCombatPet: true,
            capturedAt: Date.now(),
            winLossRatio: { wins: 0, losses: 0 }
          };
          let newId = `tb_init_${Date.now()}`;
          try {
            const docRef = await addDoc(collection(db, 'tamed_beasts'), initialBeast);
            newId = docRef.id;
          } catch (e) {}
          const created = [{ id: newId, ...initialBeast }];
          setTamedBeasts(created);
          setSelectedBeast(created[0]);
          localStorage.setItem(`tamed_beasts_${activeCharacter.id}`, JSON.stringify(created));
        } else {
          const loaded = snap.docs.map(d => ({ id: d.id, ...d.data() } as TamedBeast));
          setTamedBeasts(loaded);
          setSelectedBeast(loaded[0]);
          localStorage.setItem(`tamed_beasts_${activeCharacter.id}`, JSON.stringify(loaded));
        }
      } catch (err) {
        console.error("Error loading tamed beasts:", err);
      } finally {
        setLoadingBeasts(false);
      }
    };
    fetchTamedBeasts();
  }, [activeCharacter?.id, db]);

  // Load Detected Fauna when selected planet changes
  useEffect(() => {
    const fauna = getWildFaunaForPlanet(selectedPlanet);
    setDetectedFauna(fauna);
  }, [selectedPlanet]);

  // Sync selectedPlanet with active character location if active character changes
  useEffect(() => {
    if (activeCharacter?.currentPlanet) {
      setSelectedPlanet(activeCharacter.currentPlanet);
    }
  }, [activeCharacter?.currentPlanet]);

  // Fast Hyperspace jump to planetary wilderness
  const handleJumpToHabitat = async (planetName: string) => {
    if (!activeCharacter) return;
    try {
      playTerminalSound('chime', 0.6);
      if (updateActiveCharacter) {
        updateActiveCharacter({ currentPlanet: planetName });
      }
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        currentPlanet: planetName
      });
      setSelectedPlanet(planetName);
      alert(`[HYPERSPACE ENGAGED]: Starship touched down in the wilderness of ${planetName}. Commencing planetary wildlife tracking!`);
    } catch (e) {
      console.warn(e);
      setSelectedPlanet(planetName);
    }
  };

  // Load User Catching Gear from Inventory
  useEffect(() => {
    const fetchInventoryCatchGear = async () => {
      if (!auth.currentUser || !activeCharacter?.id) return;
      try {
        const q = query(
          collection(db, 'inventory'), 
          where('userId', '==', auth.currentUser.uid), 
          where('category', 'in', ['creature gear', 'provisions'])
        );
        const snap = await getDocs(q);
        const gearNames = snap.docs.map(d => d.data().name || '');
        
        // Match with equipment catalog
        const activeGear = CATCHING_EQUIPMENT_CATALOG.filter(item => 
          gearNames.some(gn => gn.toLowerCase().includes(item.name.toLowerCase().split(' ')[0]))
        );
        // Always ensure at least standard Electro-Net is usable or provided
        setUserCatchGear(activeGear.length > 0 ? activeGear : [CATCHING_EQUIPMENT_CATALOG[0], CATCHING_EQUIPMENT_CATALOG[1]]);
      } catch (err) {
        console.warn("Could not load catching gear from inventory", err);
        setUserCatchGear([CATCHING_EQUIPMENT_CATALOG[0], CATCHING_EQUIPMENT_CATALOG[1]]);
      }
    };
    fetchInventoryCatchGear();
  }, [auth.currentUser, activeCharacter?.id, db]);

  // Handle Feed & Train Beast
  const handleTrainStat = async (stat: 'health' | 'speed' | 'damage') => {
    if (!selectedBeast) return;
    const cost = selectedBeast.level * 500;
    if ((activeCharacter?.credits || 0) < cost) {
      alert(`Insufficient credits! Training requires ${cost.toLocaleString()} CR.`);
      return;
    }

    try {
      const db = getDb();
      // Deduct credits from character
      await updateDoc(doc(db, 'characters', activeCharacter!.id), {
        credits: increment(-cost)
      });

      // Boost beast stat
      const statBonus = stat === 'health' ? 25 : stat === 'speed' ? 3 : 8;
      const updatedData: Partial<TamedBeast> = {
        [stat]: (selectedBeast[stat] as number) + statBonus,
        xp: selectedBeast.xp + 35,
        loyalty: Math.min(100, selectedBeast.loyalty + 5)
      };
      if (stat === 'health') {
        updatedData.maxHealth = selectedBeast.maxHealth + statBonus;
      }
      if (selectedBeast.xp + 35 >= selectedBeast.maxXp) {
        updatedData.level = selectedBeast.level + 1;
        updatedData.xp = (selectedBeast.xp + 35) - selectedBeast.maxXp;
        updatedData.maxXp = Math.floor(selectedBeast.maxXp * 1.5);
      }

      await updateDoc(doc(db, 'tamed_beasts', selectedBeast.id), updatedData);
      
      const updatedBeast = { ...selectedBeast, ...updatedData } as TamedBeast;
      setSelectedBeast(updatedBeast);
      setTamedBeasts(prev => prev.map(b => b.id === updatedBeast.id ? updatedBeast : b));
      playTerminalSound('chime', 0.5);
    } catch (err) {
      console.error("Training error:", err);
    }
  };

  // Pet / Bond Action
  const handlePetBeast = async () => {
    if (!selectedBeast) return;
    try {
      const newLoyalty = Math.min(100, selectedBeast.loyalty + 8);
      await updateDoc(doc(db, 'tamed_beasts', selectedBeast.id), {
        loyalty: newLoyalty
      });
      setSelectedBeast(prev => prev ? { ...prev, loyalty: newLoyalty } : null);
      setTamedBeasts(prev => prev.map(b => b.id === selectedBeast.id ? { ...b, loyalty: newLoyalty } : b));
      playTerminalSound('chime', 0.6);
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle Active Combat Pet
  const handleToggleActivePet = async (beast: TamedBeast) => {
    try {
      const newActive = !beast.isActiveCombatPet;
      // If activating, deactivate others
      if (newActive) {
        for (const b of tamedBeasts) {
          if (b.id !== beast.id && b.isActiveCombatPet) {
            await updateDoc(doc(db, 'tamed_beasts', b.id), { isActiveCombatPet: false });
          }
        }
      }
      await updateDoc(doc(db, 'tamed_beasts', beast.id), { isActiveCombatPet: newActive });
      setTamedBeasts(prev => prev.map(b => {
        if (b.id === beast.id) return { ...b, isActiveCombatPet: newActive };
        if (newActive) return { ...b, isActiveCombatPet: false };
        return b;
      }));
      if (selectedBeast?.id === beast.id) {
        setSelectedBeast(prev => prev ? { ...prev, isActiveCombatPet: newActive } : null);
      }
      playTerminalSound('click', 0.4);
    } catch (err) {
      console.error(err);
    }
  };

  // Rename Beast
  const handleSaveRename = async () => {
    if (!renamingBeastId || !renameInput.trim()) return;
    try {
      await updateDoc(doc(db, 'tamed_beasts', renamingBeastId), { nickname: renameInput.trim() });
      setTamedBeasts(prev => prev.map(b => b.id === renamingBeastId ? { ...b, nickname: renameInput.trim() } : b));
      if (selectedBeast?.id === renamingBeastId) {
        setSelectedBeast(prev => prev ? { ...prev, nickname: renameInput.trim() } : null);
      }
      setRenamingBeastId(null);
      setRenameInput('');
      playTerminalSound('click', 0.4);
    } catch (e) {
      console.error(e);
    }
  };

  // Sell Beast to Store
  const handleSellBeast = async (beast: TamedBeast) => {
    if (!confirm(`Are you sure you want to sell ${beast.nickname} for ${(beast.marketValue * 0.6).toLocaleString()} Credits?`)) return;
    try {
      const payout = Math.floor(beast.marketValue * 0.6);
      await deleteDoc(doc(db, 'tamed_beasts', beast.id));
      await updateDoc(doc(db, 'characters', activeCharacter!.id), {
        credits: increment(payout)
      });
      setTamedBeasts(prev => prev.filter(b => b.id !== beast.id));
      setSelectedBeast(prev => prev?.id === beast.id ? null : prev);
      playTerminalSound('chime', 0.7);
      alert(`Transferred ${beast.nickname} to the Galactic Menagerie Exchange! +${payout.toLocaleString()} CR received.`);
    } catch (e) {
      console.error(e);
    }
  };

  // --- SAFARI & EXPEDITION LOGIC ---
  const startTrackingSafari = (beastTemplate: BeastTemplate) => {
    setSelectedSafariBeast(beastTemplate);
    playTerminalSfx('select');

    // If player is not on the creature's native planet or selected planet, prompt travel
    if (activeCharacter?.currentPlanet && !beastTemplate.nativePlanets.includes(activeCharacter.currentPlanet) && activeCharacter.currentPlanet !== selectedPlanet) {
      if (confirm(`Notice: ${beastTemplate.species} is native to ${beastTemplate.nativePlanets.join(' / ')}. Jump your vessel to ${beastTemplate.nativePlanets[0]} now to begin the hunt?`)) {
        handleJumpToHabitat(beastTemplate.nativePlanets[0]);
      } else {
        return;
      }
    }

    setHuntingPhase('tracking');
    setTrackingProgress(15);
    setCatchActionLog([
      `[EXPEDITION INITIATED]: Tracking wild ${beastTemplate.species} across ${selectedPlanet} terrain...`,
      `Sensors detecting distinct bio-resonance and physical spoor.`
    ]);
  };

  // Tracking Action Step (Phase 1 -> Phase 2)
  const handleTrackingAction = (actionType: 'thermal' | 'spoor' | 'drone') => {
    playTerminalSound('click', 0.5);
    let logMsg = '';
    if (actionType === 'thermal') {
      logMsg = `Multi-spectral visor locked onto warm thermal heat bloom hidden in the brush!`;
    } else if (actionType === 'spoor') {
      logMsg = `Identified fresh territorial markings and claw indentations leading to a ridge!`;
    } else {
      logMsg = `Reconnaissance sensor probe localized the specimen's vocalization resonance frequency!`;
    }

    setTrackingProgress(65);
    setCatchActionLog(prev => [...prev, logMsg, `Target located! Moving into close-range stalking vector.`]);
    setTimeout(() => {
      setHuntingPhase('stalking');
      setTrackingProgress(100);
    }, 1200);
  };

  // Stalking Vector Choice (Phase 2 -> Phase 3)
  const handleStalkingApproach = (approach: 'stealth' | 'bait' | 'empathy' | 'decoy') => {
    if (!selectedSafariBeast) return;
    playTerminalSound('chime', 0.5);

    let initialAgitation = selectedSafariBeast.temperament === 'Apex Predator' ? 65 : selectedSafariBeast.temperament === 'Skittish' ? 55 : 35;
    let initialHp = selectedSafariBeast.baseHealth;
    let approachLog = '';

    if (approach === 'stealth') {
      initialAgitation = Math.max(15, initialAgitation - 20);
      approachLog = `You crept silently downwind behind obsidian boulders. Gained tactical surprise advantage!`;
    } else if (approach === 'bait') {
      initialAgitation = Math.max(10, initialAgitation - 30);
      approachLog = `You laid out a tray of ${selectedSafariBeast.preferredBait}. The ${selectedSafariBeast.species} approaches curiously, its hunger calmed!`;
    } else if (approach === 'empathy') {
      initialAgitation = Math.max(20, initialAgitation - 15);
      approachLog = `You projected gentle Force ripples, projecting calmness and establishing an initial mental link.`;
    } else {
      initialAgitation = Math.min(80, initialAgitation + 10);
      approachLog = `You activated a holo-decoy emitter, creating a distraction while you flanked from the rear.`;
    }

    setActiveEncounter({
      beast: selectedSafariBeast,
      health: initialHp,
      maxHealth: initialHp,
      agitation: initialAgitation,
      statusText: approachLog,
      turns: 0
    });

    setCatchActionLog(prev => [
      ...prev,
      approachLog,
      `[ENGAGEMENT COMMENCED]: A wild ${selectedSafariBeast.species} is right in front of you! (${initialHp} HP, ${initialAgitation}% Agitation)`
    ]);

    setHuntingPhase('encounter');
  };

  // Phase 3 Encounter Actions (Pacify / Subjugate / Net)
  const handleEncounterAction = async (action: 'bait' | 'soothe' | 'stun' | 'trap', gear?: CatchingEquipment) => {
    if (!activeEncounter || !activeCharacter) return;
    const { beast, health, agitation, turns } = activeEncounter;
    let newHealth = health;
    let newAgitation = agitation;
    let logMsg = '';
    let caught = false;

    if (action === 'bait') {
      newAgitation = Math.max(0, agitation - 35);
      logMsg = `You tossed a canister of ${gear?.name || 'Pheromone Bait'}! The ${beast.species} feasts hungrily, agitation dropping to ${newAgitation}%.`;
      playTerminalSound('chime', 0.4);
    } else if (action === 'soothe') {
      const roll = Math.random() * 100 + (activeCharacter?.level || 1) * 3;
      if (roll > 35) {
        newAgitation = Math.max(0, agitation - 30);
        logMsg = `You channel calming Force empathy waves. The ${beast.species} lowers its head peacefully.`;
        playTerminalSound('chime', 0.5);
      } else {
        newAgitation = Math.min(100, agitation + 15);
        logMsg = `The ${beast.species} growls at the mental intrusion, becoming more agitated!`;
        playTerminalSound('warning', 0.4);
      }
    } else if (action === 'stun') {
      const damage = Math.floor(Math.random() * 80) + 45;
      newHealth = Math.max(10, health - damage);
      newAgitation = Math.min(100, agitation + 15);
      logMsg = `You discharge a low-yield stun pulse bolt! Dealing ${damage} non-lethal damage (${newHealth}/${activeEncounter.maxHealth} HP).`;
      playTerminalSound('click', 0.5);
    } else if (action === 'trap') {
      const gearBonus = gear?.catchBonusPct || 25;
      const healthFactor = (1 - (newHealth / activeEncounter.maxHealth)) * 40;
      const calmFactor = (1 - (newAgitation / 100)) * 35;
      const difficultyPenalty = beast.catchDifficulty * 5;
      
      const successChance = Math.min(95, Math.max(10, gearBonus + healthFactor + calmFactor - difficultyPenalty));
      const roll = Math.random() * 100;

      if (roll <= successChance) {
        caught = true;
        logMsg = `[SUCCESS]: The ${gear?.name || 'Containment Matrix'} latches securely! The ${beast.species} has been subdued!`;
        playTerminalSound('chime', 0.9);
      } else {
        newAgitation = Math.min(100, agitation + 25);
        logMsg = `[RESISTED]: The ${beast.species} shatters the containment field! (Catch Chance was ${Math.round(successChance)}%). Agitation surges!`;
        playTerminalSound('warning', 0.5);
      }
    }

    // Check if beast flees due to high agitation or turns
    if (!caught && (newAgitation >= 100 || turns >= 7)) {
      setCatchActionLog(prev => [...prev, logMsg, `[ALERT]: The wild ${beast.species} retreats into the dense terrain and escaped!`]);
      setActiveEncounter(null);
      setHuntingPhase('idle');
      return;
    }

    if (caught) {
      const newBeast: Omit<TamedBeast, 'id'> = {
        characterId: activeCharacter.id,
        userId: auth.currentUser?.uid,
        species: beast.species,
        nickname: beast.defaultName,
        rarity: beast.rarity,
        originPlanet: selectedPlanet,
        level: 1,
        xp: 0,
        maxXp: 100,
        health: beast.baseHealth,
        maxHealth: beast.baseHealth,
        speed: beast.baseSpeed,
        damage: beast.baseDamage,
        loyalty: 75,
        hunger: 20,
        temperament: beast.temperament,
        abilities: beast.abilities,
        colorGradient: beast.colorGradient,
        imageUrl: beast.imageUrl,
        marketValue: beast.marketValue,
        isActiveCombatPet: false,
        capturedAt: Date.now(),
        winLossRatio: { wins: 0, losses: 0 }
      };

      setTamedOffspringOrCaptured({ id: `tb_wild_${Date.now()}`, ...newBeast });
      setCustomBeastName(beast.defaultName);
      setHuntingPhase('naming');
      setCatchActionLog(prev => [...prev, logMsg, `🎉 Wild ${beast.species} tamed! Enter custom nickname to bind soul connection.`]);
      return;
    }

    setActiveEncounter({
      ...activeEncounter,
      health: newHealth,
      agitation: newAgitation,
      statusText: logMsg,
      turns: turns + 1
    });
    setCatchActionLog(prev => [...prev, logMsg]);
  };

  // Phase 4: Confirm Tamed Beast & Store
  const handleFinalizeNamingAndSave = async () => {
    if (!tamedOffspringOrCaptured || !activeCharacter) return;
    try {
      const finalName = customBeastName.trim() || tamedOffspringOrCaptured.species;
      const beastData = {
        ...tamedOffspringOrCaptured,
        nickname: finalName
      };

      let newId = `tb_wild_${Date.now()}`;
      try {
        const { id, ...savePayload } = beastData;
        const docRef = await addDoc(collection(db, 'tamed_beasts'), savePayload);
        newId = docRef.id;
      } catch (e) {
        console.warn("Firestore save fallback", e);
      }

      const finalBeast: TamedBeast = { ...beastData, id: newId };
      setTamedBeasts(prev => {
        const updated = [finalBeast, ...prev];
        localStorage.setItem(`tamed_beasts_${activeCharacter.id}`, JSON.stringify(updated));
        return updated;
      });

      setSelectedBeast(finalBeast);
      setHuntingPhase('idle');
      setActiveEncounter(null);
      setTamedOffspringOrCaptured(null);
      setActiveTab('roster');
      playTerminalSound('chime', 0.8);
      alert(`🌟 [BEASTMASTER REGISTRATION]: ${finalName} (${finalBeast.species}) is now officially registered in your Tamed Roster! +200 XP gained.`);
    } catch (err) {
      console.error(err);
    }
  };

  // --- BREEDING SYSTEM ---
  const handleExecuteBreeding = async () => {
    if (!parent1 || !parent2 || !activeCharacter) return;
    if (parent1.id === parent2.id) {
      alert("Must choose two distinct beasts for breeding!");
      return;
    }
    const cost = 5000;
    if ((activeCharacter.credits || 0) < cost) {
      alert(`Breeding requires ${cost.toLocaleString()} CR for genetic incubation.`);
      return;
    }

    try {
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(-cost)
      });

      // Offspring inherits strongest attributes + mutation bonus
      const bonusHealth = Math.floor((parent1.health + parent2.health) / 2 * 1.1);
      const bonusSpeed = Math.floor((parent1.speed + parent2.speed) / 2 * 1.08);
      const bonusDamage = Math.floor((parent1.damage + parent2.damage) / 2 * 1.12);

      const offspring: Omit<TamedBeast, 'id'> = {
        characterId: activeCharacter.id,
        userId: auth.currentUser?.uid,
        species: `${parent1.species} Hybrid`,
        nickname: `Bred ${parent1.species} Cub`,
        rarity: (parent1.rarity === 'Alpha' || parent2.rarity === 'Alpha') ? 'Alpha' : 'Rare',
        originPlanet: parent1.originPlanet,
        level: 1,
        xp: 0,
        maxXp: 120,
        health: bonusHealth,
        maxHealth: bonusHealth,
        speed: bonusSpeed,
        damage: bonusDamage,
        loyalty: 90,
        hunger: 10,
        temperament: parent1.temperament,
        abilities: [...parent1.abilities, ...parent2.abilities].slice(0, 3),
        colorGradient: 'from-amber-400 via-rose-600 to-purple-900',
        marketValue: Math.floor((parent1.marketValue + parent2.marketValue) * 0.75),
        capturedAt: Date.now(),
        pedigree: `Gen-II: ${parent1.nickname} x ${parent2.nickname}`
      };

      const docRef = await addDoc(collection(db, 'tamed_beasts'), offspring);
      const created = { id: docRef.id, ...offspring };
      setTamedBeasts(prev => [created, ...prev]);
      setBreedingSuccess(created);
      playTerminalSound('chime', 0.8);
    } catch (err) {
      console.error("Breeding failed", err);
    }
  };

  // --- GEONOSIAN ARENA DUEL ENGINE ---
  const handleStartArenaDuel = () => {
    if (!arenaChampion) return;
    const tierRewards = { bronze: 1500, silver: 6000, gold: 18000, champion: 65000 };
    const tierEnemy = {
      bronze: { name: 'Savage Wild Massiff', health: 320, damage: 70, speed: 60, image: '' },
      silver: { name: 'Armored Geonosian Mantis Stalker', health: 650, damage: 180, speed: 75, image: '' },
      gold: { name: 'Bloodmist Blood Titan Maw', health: 980, damage: 260, speed: 40, image: '' },
      champion: { name: 'Magnus Void-Chitin Behemoth', health: 1400, damage: 360, speed: 65, image: '' }
    }[arenaTier];

    setArenaOpponent(tierEnemy);
    setArenaFighting(true);
    setArenaResult(null);
    setArenaLogs([`The Petranaki Arena gates open! Roars erupt from the Geonosian crowd!`, `${arenaChampion.nickname} faces ${tierEnemy.name}!`]);

    let playerHp = arenaChampion.health;
    let enemyHp = tierEnemy.health;
    let round = 1;

    const interval = setInterval(async () => {
      if (playerHp <= 0 || enemyHp <= 0 || round > 6) {
        clearInterval(interval);
        setArenaFighting(false);
        const win = playerHp > enemyHp;
        setArenaResult(win ? 'win' : 'loss');

        if (win && activeCharacter) {
          const reward = tierRewards[arenaTier];
          await updateDoc(doc(db, 'characters', activeCharacter.id), {
            credits: increment(reward)
          });
          await updateDoc(doc(db, 'tamed_beasts', arenaChampion.id), {
            xp: increment(120),
            'winLossRatio.wins': increment(1)
          });
          playTerminalSound('chime', 0.8);
          setArenaLogs(prev => [...prev, `[VICTORY]: ${arenaChampion.nickname} stands triumphant! Claimed ${reward.toLocaleString()} CR reward pool!`]);
        } else {
          setArenaLogs(prev => [...prev, `[DEFEAT]: ${arenaChampion.nickname} was overpowered in the arena ring.`]);
          playTerminalSound('warning', 0.5);
        }
        return;
      }

      // Player Turn
      const pDmg = Math.floor(arenaChampion.damage * (0.8 + Math.random() * 0.4));
      enemyHp -= pDmg;
      const pLog = `[R${round}] ${arenaChampion.nickname} strikes with furious power dealing ${pDmg} damage! (${Math.max(0, enemyHp)} HP left)`;

      // Enemy Turn
      let eLog = '';
      if (enemyHp > 0) {
        const eDmg = Math.floor(tierEnemy.damage * (0.7 + Math.random() * 0.4));
        playerHp -= eDmg;
        eLog = `[R${round}] ${tierEnemy.name} counter-attacks dealing ${eDmg} damage! (${Math.max(0, playerHp)} HP left)`;
      }

      setArenaLogs(prev => [...prev, pLog, eLog].filter(Boolean));
      round++;
    }, 1200);
  };

  // Buy creature or gear from market
  const handleBuyMarketBeast = async (beast: BeastTemplate) => {
    if (!activeCharacter) return;
    const price = beast.marketValue;
    if ((activeCharacter.credits || 0) < price) {
      alert(`Insufficient credits! ${beast.species} costs ${price.toLocaleString()} CR.`);
      return;
    }

    try {
      const remainingCredits = Math.max(0, (activeCharacter.credits || 0) - price);
      if (updateActiveCharacter) {
        updateActiveCharacter({ credits: remainingCredits });
      }
      try {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: remainingCredits
        });
      } catch (e) {}

      const newBeast: Omit<TamedBeast, 'id'> = {
        characterId: activeCharacter.id,
        userId: auth.currentUser?.uid,
        species: beast.species,
        nickname: beast.defaultName,
        rarity: beast.rarity,
        originPlanet: beast.nativePlanets[0] || selectedPlanet,
        level: 1,
        xp: 0,
        maxXp: 100,
        health: beast.baseHealth,
        maxHealth: beast.baseHealth,
        speed: beast.baseSpeed,
        damage: beast.baseDamage,
        loyalty: 85,
        hunger: 10,
        temperament: beast.temperament,
        abilities: beast.abilities,
        colorGradient: beast.colorGradient,
        imageUrl: beast.imageUrl,
        marketValue: beast.marketValue,
        isActiveCombatPet: false,
        capturedAt: Date.now(),
        winLossRatio: { wins: 0, losses: 0 }
      };

      let newId = `tb_mkt_${Date.now()}`;
      try {
        const docRef = await addDoc(collection(db, 'tamed_beasts'), newBeast);
        newId = docRef.id;
      } catch (err) {
        console.warn("Firestore save warning, using local fallback", err);
      }

      const created: TamedBeast = { id: newId, ...newBeast };
      setTamedBeasts(prev => {
        const updated = [created, ...prev];
        localStorage.setItem(`tamed_beasts_${activeCharacter.id}`, JSON.stringify(updated));
        return updated;
      });
      setSelectedBeast(created);
      playTerminalSound('chime', 0.8);
      alert(`🎉 [ADOPTION COMPLETE]: ${beast.species} (${beast.defaultName}) has been delivered to your Menagerie and added to your Tamed Roster!`);
      setActiveTab('roster');
    } catch (err) {
      console.error("Market purchase error:", err);
    }
  };

  const handleBuyGear = async (gear: CatchingEquipment) => {
    if (!activeCharacter) return;
    if ((activeCharacter.credits || 0) < gear.priceCredits) {
      alert(`Insufficient credits! Requires ${gear.priceCredits.toLocaleString()} CR.`);
      return;
    }
    try {
      const remainingCredits = Math.max(0, (activeCharacter.credits || 0) - gear.priceCredits);
      if (updateActiveCharacter) {
        updateActiveCharacter({ credits: remainingCredits });
      }
      try {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: remainingCredits
        });
      } catch (e) {}

      try {
        await addDoc(collection(db, 'inventory'), {
          userId: auth.currentUser?.uid,
          characterId: activeCharacter.id,
          name: gear.name,
          category: 'creature gear',
          price: gear.priceCredits,
          description: gear.description,
          purchasedAt: Date.now()
        });
      } catch (e) {}

      setUserCatchGear(prev => {
        const exists = prev.some(g => g.id === gear.id);
        return exists ? prev : [gear, ...prev];
      });

      playTerminalSound('chime', 0.6);
      alert(`Purchased ${gear.name}! Equipped in your safari catching kit.`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-500/30 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <Bug className="w-8 h-8 text-emerald-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 tracking-tight">
                Galactic Beast Menagerie
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Beastmaster Hub v4.0
              </span>
            </div>
            <p className="text-emerald-200/70 text-xs md:text-sm font-medium mt-1">
              Capture wild fauna across untamed planets, train primal mounts, cross-breed bloodlines, and dominate the Geonosian Arenas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-900/80 px-4 py-3 rounded-xl border border-slate-800">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-mono">Trainer Vault</div>
            <div className="text-amber-400 font-bold text-lg flex items-center gap-1 font-mono">
              {(activeCharacter?.credits || 0).toLocaleString()} <span className="text-xs text-amber-500">CR</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800"></div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-mono">Tamed Beasts</div>
            <div className="text-emerald-400 font-bold text-lg font-mono">
              {tamedBeasts.length} <span className="text-xs text-slate-500">units</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 md:gap-4 border-b border-slate-800 overflow-x-auto pb-1">
        <button 
          onClick={() => { setActiveTab('roster'); playTerminalSfx('click'); }}
          className={`px-5 py-3 font-bold text-xs md:text-sm tracking-wider uppercase transition-all flex items-center gap-2 rounded-t-lg ${activeTab === 'roster' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-emerald-950/20' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Bug className="w-4 h-4" /> Tamed Roster ({tamedBeasts.length})
        </button>
        <button 
          onClick={() => { setActiveTab('hunt'); playTerminalSfx('click'); }}
          className={`px-5 py-3 font-bold text-xs md:text-sm tracking-wider uppercase transition-all flex items-center gap-2 rounded-t-lg ${activeTab === 'hunt' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-emerald-950/20' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Crosshair className="w-4 h-4" /> Planetary Safari & Hunts
        </button>
        <button 
          onClick={() => { setActiveTab('market'); playTerminalSfx('click'); }}
          className={`px-5 py-3 font-bold text-xs md:text-sm tracking-wider uppercase transition-all flex items-center gap-2 rounded-t-lg ${activeTab === 'market' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-emerald-950/20' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Store className="w-4 h-4" /> Beast Market & Trapping Gear
        </button>
        <button 
          onClick={() => { setActiveTab('arena'); playTerminalSfx('click'); }}
          className={`px-5 py-3 font-bold text-xs md:text-sm tracking-wider uppercase transition-all flex items-center gap-2 rounded-t-lg ${activeTab === 'arena' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-emerald-950/20' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Skull className="w-4 h-4" /> Geonosian Petranaki Arena
        </button>
      </div>

      {/* ================= TAB 1: TAMED ROSTER ================= */}
      {activeTab === 'roster' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Beast List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Bug className="w-5 h-5 text-emerald-400" /> Active Menagerie Specimens
              </h2>
              <button
                onClick={() => setShowBreedingModal(true)}
                className="px-3 py-1.5 rounded-lg bg-purple-900/40 text-purple-300 border border-purple-500/40 hover:bg-purple-800/60 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Dna className="w-3.5 h-3.5" /> Genetic Breeding Lab
              </button>
            </div>

            {loadingBeasts ? (
              <div className="p-12 text-center text-slate-500 font-mono">Loading creature bio-signatures...</div>
            ) : tamedBeasts.length === 0 ? (
              <div className="p-12 text-center bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4">
                <Compass className="w-12 h-12 text-slate-600 mx-auto animate-spin" />
                <h3 className="text-lg font-bold text-white">No Tamed Creatures in Enclosure</h3>
                <p className="text-slate-400 text-sm max-w-md mx-auto">
                  Equip catching nets and embark on a Planetary Safari, or purchase bred specimens from the Beast Market!
                </p>
                <button
                  onClick={() => setActiveTab('hunt')}
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  Start Safari Expedition
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tamedBeasts.map((beast) => (
                  <div 
                    key={beast.id}
                    onClick={() => { setSelectedBeast(beast); playTerminalSfx('click'); }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                      selectedBeast?.id === beast.id 
                        ? 'bg-slate-900 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {beast.isActiveCombatPet && (
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <Shield className="w-2.5 h-2.5" /> Active Companion
                      </div>
                    )}

                    <div className="flex gap-3">
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${beast.colorGradient} flex items-center justify-center shrink-0 border border-white/10`}>
                        <Bug className="w-8 h-8 text-white/80" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-white truncate text-base">{beast.nickname}</h3>
                          <span className="text-[10px] px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded font-mono font-bold">Lvl {beast.level}</span>
                        </div>
                        <p className="text-xs text-slate-400">{beast.species}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            beast.rarity === 'Mythic Apex' ? 'bg-red-950 text-red-300 border border-red-500' :
                            beast.rarity === 'Alpha' ? 'bg-amber-950 text-amber-300 border border-amber-500' :
                            beast.rarity === 'Rare' ? 'bg-purple-950 text-purple-300 border border-purple-500' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {beast.rarity}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">Origin: {beast.originPlanet}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-center font-mono">
                      <div>
                        <div className="text-[9px] text-slate-500 uppercase">Health</div>
                        <div className="text-xs font-bold text-red-400">{beast.health}/{beast.maxHealth}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-slate-500 uppercase">Speed</div>
                        <div className="text-xs font-bold text-cyan-400">{beast.speed}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-slate-500 uppercase">Damage</div>
                        <div className="text-xs font-bold text-orange-400">{beast.damage}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected Beast Bio & Action Terminal */}
          {selectedBeast && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" /> Specimen Telemetry
                </div>
                <button
                  onClick={() => handleToggleActivePet(selectedBeast)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 ${
                    selectedBeast.isActiveCombatPet
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  {selectedBeast.isActiveCombatPet ? 'Equipped Mount' : 'Set as Companion'}
                </button>
              </div>

              <div className={`p-6 rounded-xl bg-gradient-to-br ${selectedBeast.colorGradient} relative overflow-hidden border border-white/10`}>
                <div className="relative z-10 flex items-start justify-between">
                  <div>
                    {renamingBeastId === selectedBeast.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={renameInput}
                          onChange={e => setRenameInput(e.target.value)}
                          className="bg-black/60 border border-white/30 px-2 py-1 rounded text-white text-sm font-bold"
                          placeholder="New nickname"
                        />
                        <button onClick={handleSaveRename} className="p-1.5 bg-emerald-500 text-black rounded font-bold"><Check className="w-3.5 h-3.5" /></button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="text-2xl font-black text-white">{selectedBeast.nickname}</h3>
                        <button 
                          onClick={() => { setRenamingBeastId(selectedBeast.id); setRenameInput(selectedBeast.nickname); }}
                          className="text-white/60 hover:text-white text-xs underline"
                        >
                          Rename
                        </button>
                      </div>
                    )}
                    <p className="text-white/80 font-medium text-sm mt-0.5">{selectedBeast.species}</p>
                    {selectedBeast.pedigree && (
                      <p className="text-[10px] text-white/60 font-mono mt-1">{selectedBeast.pedigree}</p>
                    )}
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-[10px] text-white/70 uppercase">Market Value</div>
                    <div className="text-amber-300 font-bold text-base">{selectedBeast.marketValue.toLocaleString()} CR</div>
                  </div>
                </div>
              </div>

              {/* Stat Gauges & Training */}
              <div className="space-y-3 font-mono">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-400 flex items-center gap-1.5"><Heart className="w-3.5 h-3.5 text-red-400"/> Health Pool</span>
                    <span className="text-white">{selectedBeast.health} / {selectedBeast.maxHealth}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-red-400 transition-all" style={{ width: `${(selectedBeast.health / 1500) * 100}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-400 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-cyan-400"/> Reflex Velocity</span>
                    <span className="text-white">{selectedBeast.speed}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 transition-all" style={{ width: `${selectedBeast.speed}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-400 flex items-center gap-1.5"><Crosshair className="w-3.5 h-3.5 text-orange-400"/> Kinetic Strike Damage</span>
                    <span className="text-white">{selectedBeast.damage}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-400 transition-all" style={{ width: `${(selectedBeast.damage / 400) * 100}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-400 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-emerald-400"/> Beastmaster Loyalty</span>
                    <span className="text-emerald-300 font-bold">{selectedBeast.loyalty}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400 transition-all" style={{ width: `${selectedBeast.loyalty}%` }}></div>
                  </div>
                </div>
              </div>

              {/* Abilities */}
              {selectedBeast.abilities && selectedBeast.abilities.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Instinctive Abilities</div>
                  <div className="space-y-1.5">
                    {selectedBeast.abilities.map((ab, idx) => (
                      <div key={idx} className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs">
                        <div className="font-bold text-amber-400 flex items-center gap-1.5">
                          <Flame className="w-3 h-3 text-orange-400" /> {ab.name}
                        </div>
                        <p className="text-slate-400 text-[11px] mt-0.5">{ab.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                <button
                  onClick={handlePetBeast}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 text-pink-400" /> Pet & Bond
                </button>
                <button
                  onClick={() => handleTrainStat('health')}
                  className="p-2.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer font-mono"
                >
                  <Plus className="w-3.5 h-3.5" /> Train ({selectedBeast.level * 500} CR)
                </button>
              </div>

              <button
                onClick={() => handleSellBeast(selectedBeast)}
                className="w-full py-2 bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 text-red-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <DollarSign className="w-3.5 h-3.5" /> Sell to Menagerie Trade Network
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: PLANETARY SAFARI & HUNTS ================= */}
      {activeTab === 'hunt' && (
        <div className="space-y-6">
          {/* Habitat Transit & Planet Selector Header */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-emerald-400" /> Planetary Safari & Beastmaster Expeditions
                </h2>
                <p className="text-slate-400 text-xs md:text-sm">
                  Track, stalk, pacify, and catch legendary alien creatures across their native planetary habitats.
                </p>
              </div>

              {/* Planet Selector & Quick Transit */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 uppercase font-mono">Wilderness Sector:</span>
                <select
                  value={selectedPlanet}
                  onChange={e => { setSelectedPlanet(e.target.value); playTerminalSfx('click'); }}
                  className="bg-slate-950 border border-emerald-500/40 text-emerald-300 px-3 py-2 rounded-xl text-xs font-bold font-mono focus:outline-none"
                >
                  {GALAXY_PLANETS.map(p => (
                    <option key={p.id} value={p.name}>
                      {p.name} {p.name === 'Magnus-Gatto Prime' ? '⭐ (Mythic Birthplace)' : ''}
                    </option>
                  ))}
                </select>

                {activeCharacter?.currentPlanet !== selectedPlanet && (
                  <button
                    onClick={() => handleJumpToHabitat(selectedPlanet)}
                    className="px-3 py-2 bg-emerald-600/30 hover:bg-emerald-500/40 border border-emerald-500/50 text-emerald-300 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <span>🚀 Jump Ship to {selectedPlanet}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Current Planet Habitat Status Banner */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Your Location: <strong className="text-white">{activeCharacter?.currentPlanet || 'Unknown'}</strong></span>
                <span className="text-slate-500">|</span>
                <span>Active Habitat: <strong className="text-emerald-400">{selectedPlanet}</strong></span>
              </div>
              <div className="text-slate-400">
                {detectedFauna.length} Indigenous Species Registered
              </div>
            </div>

            {/* Detected Fauna Grid */}
            {huntingPhase === 'idle' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {detectedFauna.map((fauna) => (
                  <div key={fauna.id} className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-emerald-500/50 transition-all space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-white text-base">{fauna.species}</h4>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          fauna.rarity === 'Mythic Apex' ? 'bg-red-950 text-red-300 border border-red-500' :
                          fauna.rarity === 'Alpha' ? 'bg-amber-950 text-amber-300 border border-amber-500' :
                          fauna.rarity === 'Rare' ? 'bg-purple-950 text-purple-300 border border-purple-500' :
                          'bg-slate-800 text-slate-400'
                        }`}>
                          {fauna.rarity}
                        </span>
                      </div>
                      <div className="text-right font-mono">
                        <div className="text-[9px] text-slate-500 uppercase">Catch Difficulty</div>
                        <div className="text-amber-400 font-bold text-xs">{fauna.catchDifficulty} / 10</div>
                      </div>
                    </div>

                    <p className="text-slate-400 text-xs line-clamp-2">{fauna.habitatDescription}</p>

                    <div className="p-2 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300">
                      <span className="text-slate-500">Preferred Bait:</span> {fauna.preferredBait}
                    </div>

                    <button
                      onClick={() => startTrackingSafari(fauna)}
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                    >
                      <Crosshair className="w-3.5 h-3.5" /> Track & Hunt Specimen
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PHASE 1: BIOMETRIC SPOOR TRACKING */}
          {huntingPhase === 'tracking' && selectedSafariBeast && (
            <div className="p-6 rounded-2xl bg-slate-900 border-2 border-emerald-500/40 space-y-6 animate-fade-in font-mono">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-emerald-500 text-slate-950 rounded font-black text-xs">STAGE 1</span>
                  <h3 className="text-lg font-bold text-white uppercase">Biometric Spoor Tracking</h3>
                </div>
                <button
                  onClick={() => setHuntingPhase('idle')}
                  className="text-xs text-slate-400 hover:text-white uppercase"
                >
                  Cancel Hunt
                </button>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Tracking Telemetry Signal:</span>
                  <span className="text-emerald-400 font-bold">{trackingProgress}%</span>
                </div>
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-emerald-400 transition-all duration-500" style={{ width: `${trackingProgress}%` }} />
                </div>
              </div>

              {/* Tracking Log */}
              <div className="p-4 rounded-xl bg-black/70 border border-emerald-500/20 text-xs space-y-1">
                {catchActionLog.map((log, i) => (
                  <div key={i} className="text-emerald-300">{log}</div>
                ))}
              </div>

              {/* Tactical Tracking Choices */}
              <div className="space-y-2">
                <div className="text-xs text-slate-400 uppercase">Select Tracking Vector:</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => handleTrackingAction('thermal')}
                    className="p-4 rounded-xl bg-slate-950 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-white mb-1">🔍 Thermal Visor Sweep</div>
                    <div className="text-[11px] text-slate-400">Scan brush for biological heat signatures</div>
                  </button>

                  <button
                    onClick={() => handleTrackingAction('spoor')}
                    className="p-4 rounded-xl bg-slate-950 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-white mb-1">🐾 Follow Fresh Tracks</div>
                    <div className="text-[11px] text-slate-400">Pursue ground spoor and broken vegetation</div>
                  </button>

                  <button
                    onClick={() => handleTrackingAction('drone')}
                    className="p-4 rounded-xl bg-slate-950 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-white mb-1">📡 Deploy Sensor Probe</div>
                    <div className="text-[11px] text-slate-400">Launch audio telemetry drone overhead</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 2: STALKING & APPROACH VECTOR */}
          {huntingPhase === 'stalking' && selectedSafariBeast && (
            <div className="p-6 rounded-2xl bg-slate-900 border-2 border-cyan-500/40 space-y-6 animate-fade-in font-mono">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-cyan-500 text-slate-950 rounded font-black text-xs">STAGE 2</span>
                  <h3 className="text-lg font-bold text-white uppercase">Close-Range Stalking Vector</h3>
                </div>
                <div className="text-xs text-cyan-400">Target: {selectedSafariBeast.species} in sight!</div>
              </div>

              <div className="p-4 rounded-xl bg-black/70 border border-cyan-500/20 text-xs space-y-1">
                {catchActionLog.map((log, i) => (
                  <div key={i} className="text-cyan-300">{log}</div>
                ))}
              </div>

              {/* Approach Selection */}
              <div className="space-y-2">
                <div className="text-xs text-slate-400 uppercase">Choose Stalking Protocol:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <button
                    onClick={() => handleStalkingApproach('stealth')}
                    className="p-4 rounded-xl bg-slate-950 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-400 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-cyan-300 mb-1">🌿 Downwind Crawl</div>
                    <div className="text-[11px] text-slate-400">Approach silently for surprise advantage (-20% agitation)</div>
                  </button>

                  <button
                    onClick={() => handleStalkingApproach('bait')}
                    className="p-4 rounded-xl bg-slate-950 hover:bg-amber-950/40 border border-slate-800 hover:border-amber-400 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-amber-300 mb-1">🥩 Deploy {selectedSafariBeast.preferredBait}</div>
                    <div className="text-[11px] text-slate-400">Lure creature toward bait tray (-30% agitation)</div>
                  </button>

                  <button
                    onClick={() => handleStalkingApproach('empathy')}
                    className="p-4 rounded-xl bg-slate-950 hover:bg-blue-950/40 border border-slate-800 hover:border-blue-400 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-blue-300 mb-1">✨ Force Harmony</div>
                    <div className="text-[11px] text-slate-400">Project peaceful mental aura to pacify</div>
                  </button>

                  <button
                    onClick={() => handleStalkingApproach('decoy')}
                    className="p-4 rounded-xl bg-slate-950 hover:bg-purple-950/40 border border-slate-800 hover:border-purple-400 text-left transition cursor-pointer"
                  >
                    <div className="text-xs font-bold text-purple-300 mb-1">⚡ Holo-Decoy Flank</div>
                    <div className="text-[11px] text-slate-400">Create holographic distraction to get behind hide</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 3: ACTIVE SAFARI ENCOUNTER SCREEN */}
          {huntingPhase === 'encounter' && activeEncounter && (
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-2 border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)] space-y-6 animate-fade-in">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${activeEncounter.beast.colorGradient} flex items-center justify-center border border-white/20`}>
                    <Bug className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-black text-white">{activeEncounter.beast.species}</h3>
                      <span className="text-xs px-2 py-0.5 bg-red-950 text-red-300 border border-red-500 rounded font-bold uppercase">
                        {activeEncounter.beast.temperament}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono">Location: {selectedPlanet} • Round {activeEncounter.turns + 1}</p>
                  </div>
                </div>

                <div className="flex gap-4 font-mono">
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 uppercase">Specimen Vitality</div>
                    <div className="text-sm font-bold text-red-400">{activeEncounter.health} / {activeEncounter.maxHealth} HP</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 uppercase">Agitation Level</div>
                    <div className={`text-sm font-bold ${activeEncounter.agitation > 70 ? 'text-red-400 animate-pulse' : 'text-amber-400'}`}>
                      {activeEncounter.agitation}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Log Box */}
              <div className="p-4 rounded-xl bg-black/60 border border-emerald-500/30 font-mono text-xs space-y-1.5 max-h-36 overflow-y-auto">
                {catchActionLog.map((log, idx) => (
                  <div key={idx} className={log.includes('[SUCCESS]') ? 'text-emerald-400 font-bold' : log.includes('[ALERT]') ? 'text-red-400 font-bold' : 'text-slate-300'}>
                    {log}
                  </div>
                ))}
              </div>

              {/* Action Choices */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">Select Safari Protocol:</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button
                    onClick={() => handleEncounterAction('bait', userCatchGear[1])}
                    className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 hover:bg-amber-900/60 text-amber-300 font-bold text-xs flex flex-col items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <span>Deploy Pheromone Bait</span>
                    <span className="text-[10px] text-amber-400/70 font-mono">-35% Agitation</span>
                  </button>

                  <button
                    onClick={() => handleEncounterAction('soothe')}
                    className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/40 hover:bg-cyan-900/60 text-cyan-300 font-bold text-xs flex flex-col items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Radio className="w-5 h-5 text-cyan-400" />
                    <span>Force Pacification</span>
                    <span className="text-[10px] text-cyan-400/70 font-mono">Soothe Mind</span>
                  </button>

                  <button
                    onClick={() => handleEncounterAction('stun')}
                    className="p-3 rounded-xl bg-orange-950/40 border border-orange-500/40 hover:bg-orange-900/60 text-orange-300 font-bold text-xs flex flex-col items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Zap className="w-5 h-5 text-orange-400" />
                    <span>Stun Pulse Pulse</span>
                    <span className="text-[10px] text-orange-400/70 font-mono">Weaken Hide</span>
                  </button>

                  <button
                    onClick={() => handleEncounterAction('trap', userCatchGear[0])}
                    className="p-3 rounded-xl bg-emerald-950/60 border-2 border-emerald-400 hover:bg-emerald-900/80 text-emerald-300 font-bold text-xs flex flex-col items-center gap-1.5 transition-colors cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                  >
                    <Box className="w-5 h-5 text-emerald-400 animate-bounce" />
                    <span>Launch Capture Net</span>
                    <span className="text-[10px] text-emerald-400/70 font-mono">Attempt Capture</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 4: BEASTMASTER NAMING CEREMONY MODAL */}
          {huntingPhase === 'naming' && tamedOffspringOrCaptured && (
            <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 border-2 border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.4)] space-y-6 animate-fade-in text-slate-100 font-mono">
              <div className="flex items-center gap-3 border-b border-emerald-500/30 pb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase text-emerald-300 tracking-wider">
                    Beastmaster Soul Bond: Name Your Creature
                  </h3>
                  <p className="text-xs text-slate-400">
                    Wild {tamedOffspringOrCaptured.species} successfully pacified and bonded!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/90 border border-emerald-500/30">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${tamedOffspringOrCaptured.colorGradient} flex items-center justify-center border border-white/20`}>
                  <Bug className="w-8 h-8 text-white" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-slate-400">Species: <span className="text-white font-bold">{tamedOffspringOrCaptured.species}</span></div>
                  <div className="text-xs text-slate-400">Origin: <span className="text-emerald-400">{tamedOffspringOrCaptured.originPlanet}</span></div>
                  <div className="text-xs text-slate-400">Rarity: <span className="text-amber-400">{tamedOffspringOrCaptured.rarity}</span></div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-300 uppercase">
                  Bestow Custom Nickname:
                </label>
                <input
                  type="text"
                  value={customBeastName}
                  onChange={(e) => setCustomBeastName(e.target.value)}
                  placeholder="e.g. Fang, Shadowstalker, Gilded Beast..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-emerald-500/50 text-white font-bold text-sm focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={handleFinalizeNamingAndSave}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                >
                  <CheckCircle2 size={16} />
                  <span>Finalize Soul Bond & Add to Tamed Roster</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: BEAST MARKET & OUTFITTER ================= */}
      {activeTab === 'market' && (
        <div className="space-y-8">
          {/* Catching Gear Catalog */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Box className="w-5 h-5 text-cyan-400" /> Beastmaster Catching Equipment & Stasis Traps
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CATCHING_EQUIPMENT_CATALOG.map((gear) => (
                <div key={gear.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 transition-all space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white text-base">{gear.name}</h4>
                      <span className="text-[10px] px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-500 rounded font-mono font-bold">
                        Tier {gear.tier} Equipment
                      </span>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-[10px] text-slate-500 uppercase">Price</div>
                      <div className="text-amber-400 font-bold text-sm">{gear.priceCredits.toLocaleString()} CR</div>
                    </div>
                  </div>

                  <p className="text-slate-400 text-xs">{gear.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-emerald-400">+{gear.catchBonusPct}% Catch Rate</span>
                    <span className="text-cyan-400">+{gear.pacifyBonusPct}% Pacification</span>
                  </div>

                  <button
                    onClick={() => handleBuyGear(gear)}
                    className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <DollarSign className="w-3.5 h-3.5" /> Purchase Equipment
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Live Bred Specimens for Sale */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Store className="w-5 h-5 text-emerald-400" /> Domestication & Bred Creature Storefront
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {BEAST_SPECIES_CATALOG.map((beast) => (
                <div key={beast.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white text-base">{beast.species}</h4>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        beast.rarity === 'Mythic Apex' ? 'bg-red-950 text-red-300 border border-red-500' :
                        beast.rarity === 'Alpha' ? 'bg-amber-950 text-amber-300 border border-amber-500' :
                        beast.rarity === 'Rare' ? 'bg-purple-950 text-purple-300 border border-purple-500' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {beast.rarity}
                      </span>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-[10px] text-slate-500 uppercase">Adoption Fee</div>
                      <div className="text-amber-400 font-bold text-sm">{beast.marketValue.toLocaleString()} CR</div>
                    </div>
                  </div>

                  <p className="text-slate-400 text-xs line-clamp-2">{beast.habitatDescription}</p>

                  <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono bg-slate-950 p-2 rounded border border-slate-800">
                    <div><span className="text-slate-500">HP:</span> {beast.baseHealth}</div>
                    <div><span className="text-slate-500">SPD:</span> {beast.baseSpeed}</div>
                    <div><span className="text-slate-500">DMG:</span> {beast.baseDamage}</div>
                  </div>

                  <button
                    onClick={() => handleBuyMarketBeast(beast)}
                    className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Bug className="w-3.5 h-3.5" /> Adopt & Deliver to Menagerie
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: GEONOSIAN ARENA ================= */}
      {activeTab === 'arena' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Skull className="w-5 h-5 text-red-400" /> Geonosian Petranaki Gladiatorial Arena
                </h2>
                <p className="text-slate-400 text-xs md:text-sm">
                  Pit your champion beasts against dangerous arena monsters for massive credit bounties and combat XP.
                </p>
              </div>

              {/* Tournament Tier Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 uppercase font-mono">Arena Tier:</span>
                <select
                  value={arenaTier}
                  onChange={e => { setArenaTier(e.target.value as any); playTerminalSfx('click'); }}
                  className="bg-slate-950 border border-red-500/40 text-red-300 px-3 py-2 rounded-xl text-xs font-bold font-mono focus:outline-none"
                >
                  <option value="bronze">Bronze Pit (1,500 CR Prize)</option>
                  <option value="silver">Silver Colosseum (6,000 CR Prize)</option>
                  <option value="gold">Gold Petranaki Arena (18,000 CR Prize)</option>
                  <option value="champion">Apex Void Championship (65,000 CR Prize)</option>
                </select>
              </div>
            </div>

            {/* Select Champion Beast */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">Select Arena Champion:</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {tamedBeasts.map((beast) => (
                  <div
                    key={beast.id}
                    onClick={() => { setArenaChampion(beast); playTerminalSfx('click'); }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      arenaChampion?.id === beast.id
                        ? 'bg-red-950/40 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white text-sm">{beast.nickname}</div>
                      <div className="text-xs text-slate-400">{beast.species} • Lvl {beast.level}</div>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <span className="text-red-400 font-bold">{beast.health} HP</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              disabled={!arenaChampion || arenaFighting}
              onClick={handleStartArenaDuel}
              className="w-full py-3 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-black text-sm uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(239,68,68,0.4)]"
            >
              <Play className="w-4 h-4 fill-white" /> Enter Arena Battle
            </button>
          </div>

          {/* Arena Combat Display */}
          {(arenaFighting || arenaLogs.length > 0) && (
            <div className="p-6 rounded-2xl bg-black border-2 border-red-500/50 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-2">
                  <Skull className="w-4 h-4" /> Live Arena Broadcast Feed
                </div>
                {arenaResult && (
                  <div className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                    arenaResult === 'win' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500' : 'bg-red-500/20 text-red-300 border border-red-500'
                  }`}>
                    {arenaResult === 'win' ? 'VICTORY' : 'DEFEAT'}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs space-y-2 max-h-60 overflow-y-auto">
                {arenaLogs.map((log, idx) => (
                  <div key={idx} className={log.includes('[VICTORY]') ? 'text-emerald-400 font-bold' : log.includes('[DEFEAT]') ? 'text-red-400 font-bold' : 'text-slate-300'}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Breeding Modal */}
      {showBreedingModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-purple-500/40 rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Dna className="w-5 h-5 text-purple-400" /> Genetic Beast Hybridization Lab
              </h3>
              <button onClick={() => setShowBreedingModal(false)} className="text-slate-400 hover:text-white text-xs">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Parent Specimen A:</label>
                <select
                  value={parent1?.id || ''}
                  onChange={e => setParent1(tamedBeasts.find(b => b.id === e.target.value) || null)}
                  className="w-full bg-slate-950 border border-slate-700 text-white p-2 rounded text-xs"
                >
                  <option value="">Select Beast</option>
                  {tamedBeasts.map(b => (
                    <option key={b.id} value={b.id}>{b.nickname} ({b.species})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Parent Specimen B:</label>
                <select
                  value={parent2?.id || ''}
                  onChange={e => setParent2(tamedBeasts.find(b => b.id === e.target.value) || null)}
                  className="w-full bg-slate-950 border border-slate-700 text-white p-2 rounded text-xs"
                >
                  <option value="">Select Beast</option>
                  {tamedBeasts.map(b => (
                    <option key={b.id} value={b.id}>{b.nickname} ({b.species})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 text-xs text-purple-200">
              Cross-breeding blends parents' health and speed with a 10-15% genetic mutation bonus. Incubation cost: <strong>5,000 CR</strong>.
            </div>

            {breedingSuccess && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500 text-xs text-emerald-300 font-bold">
                🎉 Offspring Created: {breedingSuccess.nickname} ({breedingSuccess.species})!
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowBreedingModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-lg"
              >
                Close
              </button>
              <button
                disabled={!parent1 || !parent2}
                onClick={handleExecuteBreeding}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-lg"
              >
                Initiate Incubation (5,000 CR)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
