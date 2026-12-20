import React, { useState, useEffect, useRef } from 'react';
import { collection, addDoc, query, orderBy, onSnapshot, getDocs, where, getDoc, doc, deleteDoc } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { Character, RoleplayMessage, Companion } from '../types';
import { 
  User, Send, Bot, Scan, Download, Maximize2, Minimize2, Quote, Sparkles, 
  MessageSquare, ChevronDown, ChevronUp, Beer, Check, Wand2, Volume2, 
  BookOpen, HelpCircle, History, RotateCcw, Lightbulb, ShieldAlert, Cpu, Users, Eye, Skull, Trash2
} from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import CasinoGames from './CasinoGames';
import CharacterAvatar from './CharacterAvatar';
import { playTerminalSound } from '../lib/terminalAudio';
import { 
  autoCorrectLastWord, findSuggestions, CorrectionSuggestion, 
  STAR_WARS_SFX, STAR_WARS_SLANG, ROLEPLAY_STARTERS 
} from '../lib/autocorrect';
import { getWildFaunaForPlanet, BEAST_SPECIES_CATALOG } from '../data/beastData';
import { GALAXY_PLANETS } from '../data/galaxyData';
import { TamedBeast } from '../types';

interface RoleplayChatProps {
  locationId: string;
  locationName: string;
  key?: string;
}

export default function RoleplayChat({ locationId, locationName }: RoleplayChatProps) {
  const { autoCorrectEnabled: contextAutoCorrect, aiRoleplayIntensity, aiModel } = useSettings();
  
  const [messages, setMessages] = useState<RoleplayMessage[]>([]);
  const [inputText, setInputText] = useState(() => {
    return localStorage.getItem(`rp_draft_${locationId}`) || '';
  });
  const [myCharacters, setMyCharacters] = useState<Character[]>([]);
  const [selectedCharId, setSelectedCharId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const [aiDescription, setAiDescription] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);
  const [atmosphere, setAtmosphere] = useState('Standard Atmospheric Conditions');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [ctrlEnterToSend, setCtrlEnterToSend] = useState<boolean>(() => {
    return localStorage.getItem('rp_ctrl_enter') !== 'false';
  });
  const [showCasinoGames, setShowCasinoGames] = useState(false);
  
  // Smart Autocorrect & Roleplay Writing Assistant States
  const [autoCorrectEnabled, setAutoCorrectEnabled] = useState<boolean>(() => {
    return localStorage.getItem('rp_autocorrect_enabled') !== 'false';
  });
  const [lastAutoCorrection, setLastAutoCorrection] = useState<{ from: string; to: string } | null>(null);
  const [activeWritingTray, setActiveWritingTray] = useState<'none' | 'sfx' | 'slang' | 'starters' | 'styles' | 'ideas'>('none');
  const [loadingPolish, setLoadingPolish] = useState(false);
  const [loadingStyle, setLoadingStyle] = useState(false);
  const [loadingIdeas, setLoadingIdeas] = useState(false);
  const [rpIdeas, setRpIdeas] = useState<Array<{ category: string; title: string; template: string }>>([]);
  const [previousDraft, setPreviousDraft] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<CorrectionSuggestion[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const auth = getFirebaseAuth();
  const db = getDb();

  const isCasinoOrCantina = locationName?.toLowerCase().includes('casino') || 
    locationName?.toLowerCase().includes('cantina') || 
    locationName?.toLowerCase().includes('club') || 
    locationName?.toLowerCase().includes('bar') || 
    locationName?.toLowerCase().includes('lounge');

  // Idle Timer for Strongholds
  useEffect(() => {
    if (!locationId.startsWith('stronghold_')) return;
    if (!auth.currentUser) return;
    
    let isMounted = true;
    
    /* Idle Barks Disabled */ // Check every 45s
    
    return () => {
      isMounted = false;
      
    };
  }, [locationId, locationName, db, auth.currentUser]);

  // Periodic Wild Creature Encounters for Wilderness/Unsettled Planets
  useEffect(() => {
    if (!auth.currentUser || !locationName) return;
    
    // Check if location is in wilderness / unsettled region (never in combat arenas or dense urban centers)
    const lower = (locationName + ' ' + locationId).toLowerCase();
    const isCivilized = lower.includes('casino') || lower.includes('cantina') || lower.includes('senate') || 
                        lower.includes('arena') || lower.includes('duel') || lower.includes('club') || 
                        lower.includes('bar') || lower.includes('palace') || lower.includes('jail') || 
                        lower.includes('office') || lower.includes('stronghold');
    
    if (isCivilized) return;

    let isMounted = true;
    /* Wild Fauna Disabled */ // Check every 90s

    return () => {
      isMounted = false;
      
    };
  }, [locationId, locationName, db, auth.currentUser]);

  useEffect(() => {
    localStorage.setItem('rp_ctrl_enter', String(ctrlEnterToSend));
  }, [ctrlEnterToSend]);

  useEffect(() => {
    localStorage.setItem('rp_autocorrect_enabled', String(autoCorrectEnabled));
  }, [autoCorrectEnabled]);

  // Autosave draft to prevent lost roleplay writing
  useEffect(() => {
    if (inputText) {
      localStorage.setItem(`rp_draft_${locationId}`, inputText);
    } else {
      localStorage.removeItem(`rp_draft_${locationId}`);
    }
    // Scan for realtime suggestions
    const found = findSuggestions(inputText);
    setSuggestions(found.slice(0, 6));
  }, [inputText, locationId]);

  useEffect(() => {
    const matchedPlanet = GALAXY_PLANETS.find(p => locationName.toLowerCase().includes(p.name.toLowerCase()));
    
    let options = ['Standard Atmosphere', 'Clear Conditions', 'Minor Atmospheric Disturbances'];
    if (matchedPlanet) {
      options = [
        `Sector: ${matchedPlanet.sector}, Security: ${matchedPlanet.securityRating}`,
        `Hazard Rating: Level ${matchedPlanet.hazardsLevel} (${matchedPlanet.controllingFaction} Patrols Active)`,
        `Planetary Status: ${matchedPlanet.description.slice(0, 65)}...`
      ];
    }
    
    const day = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    setAtmosphere(options[day % options.length]);
  }, [locationName]);

  useEffect(() => {
    if (!auth.currentUser) return;
    const fetchAdminStatus = async () => {
      const uDoc = await getDoc(doc(db, 'users', auth.currentUser!.uid));
      if (uDoc.exists()) {
        setIsAdmin(uDoc.data().role === 'admin');
      }
    };
    fetchAdminStatus();
    
    const fetchCharacters = async () => {
      const q = query(collection(db, 'characters'), where('userId', '==', auth.currentUser!.uid));
      const snap = await getDocs(q);
      const chars = snap.docs.map(d => ({ id: d.id, ...d.data() } as Character));
      
      let allPlayable = [...chars];
      
      // Also fetch companions with affinity >= 70
      try {
        if (chars.length > 0) {
           const charIds = chars.map(c => c.id);
           const compQ = query(collection(db, 'companions'), where('characterId', 'in', charIds), where('affinity', '>=', 70));
           const compSnap = await getDocs(compQ);
           const companions = compSnap.docs.map(d => {
             const data = d.data();
             return {
                id: d.id,
                name: data.name + ' (Companion)',
                faction: data.role || 'Companion',
                imageUrl: data.avatarUrl || '',
                level: 1,
                rpTier: 'T-1',
                userId: auth.currentUser!.uid,
                isCompanion: true
             } as unknown as Character;
           });
           allPlayable = [...allPlayable, ...companions];
        }
      } catch (err) {
        console.error("Error loading companions for chat", err);
      }
      
      setMyCharacters(allPlayable);
      if (allPlayable.length > 0 && !selectedCharId) {
        setSelectedCharId(allPlayable[0].id);
      } else if (allPlayable.length === 0) {
        setSelectedCharId('ooc');
      }
    };
    fetchCharacters();
  }, [auth.currentUser, db]);

  useEffect(() => {
    setAiDescription(null);
    setLoading(true);
    const q = query(
      collection(db, 'roleplay_messages'),
      where('locationId', '==', locationId),
      orderBy('createdAt', 'asc')
    );
    
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as RoleplayMessage)));
      setLoading(false);
      setTimeout(() => {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
      }, 50);
    });
    
    return () => unsub();
  }, [locationId, db]);

  const exportChatLog = () => {
    if (messages.length === 0) return;
    let logText = `ROLEPLAY TRANSMISSION LOG - ${locationName}\nGenerated on ${new Date().toLocaleString()}\n\n`;
    messages.forEach(m => {
      const time = new Date(m.createdAt).toLocaleTimeString();
      logText += `[${time}] ${m.characterName || 'Unknown'}${m.characterFaction ? ` (${m.characterFaction})` : ''}: ${m.text}\n`;
    });

    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RP_Log_${locationName.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const requestAiDescription = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/ai/describe-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: locationName })
      });
      const data = await res.json();
      if (data.description) {
        setAiDescription(data.description);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  const generateAiEvent = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/ai/generate-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: locationName, atmosphere })
      });
      const data = await res.json();
      if (data.event) {
        await addDoc(collection(db, 'roleplay_messages'), {
          locationId,
          userId: 'system-event',
          characterName: 'GALACTIC EVENT',
          characterFaction: 'System Broadcast',
          text: data.event,
          createdAt: Date.now(),
          type: 'scene'
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  // Handle Text Area change with live instant autocorrect on space / punctuation
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const rawVal = e.target.value;
    const cursorPos = e.target.selectionStart || rawVal.length;

    if (!autoCorrectEnabled) {
      setInputText(rawVal);
      return;
    }

    // Check if user just typed space or punctuation at cursor
    const lastTypedChar = rawVal.charAt(cursorPos - 1);
    if (/[\s.,!?;:)]/.test(lastTypedChar)) {
      const result = autoCorrectLastWord(rawVal, cursorPos);
      if (result.correctedWord) {
        setLastAutoCorrection(result.correctedWord);
        setInputText(result.newText);
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.setSelectionRange(result.newCursor, result.newCursor);
          }
        }, 0);
        return;
      }
    }

    setInputText(rawVal);
  };

  // Apply single suggestion
  const applySuggestion = (sugg: CorrectionSuggestion) => {
    setPreviousDraft(inputText);
    const newText = inputText.slice(0, sugg.index) + sugg.replacement + inputText.slice(sugg.index + sugg.length);
    setInputText(newText);
    playTerminalSound('click', 0.3);
  };

  // Apply all pending suggestions
  const applyAllSuggestions = () => {
    if (suggestions.length === 0) return;
    setPreviousDraft(inputText);
    let newText = inputText;
    // Replace from back to front to preserve string indices
    const sorted = [...suggestions].sort((a, b) => b.index - a.index);
    for (const s of sorted) {
      newText = newText.slice(0, s.index) + s.replacement + newText.slice(s.index + s.length);
    }
    setInputText(newText);
    playTerminalSound('click', 0.4);
  };

  // Protocol Scribe AI Roleplay Polish
  const polishRoleplayPost = async () => {
    if (!inputText.trim()) return;
    setLoadingPolish(true);
    setPreviousDraft(inputText);
    try {
      const activeChar = myCharacters.find(c => c.id === selectedCharId);
      const res = await fetch('/api/ai/rp-polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          characterName: activeChar ? activeChar.name : 'Traveler',
          aiRoleplayIntensity,
                aiModel
        })
      });
      const data = await res.json();
      if (data.polished) {
        setInputText(data.polished);
        playTerminalSound('chime', 0.5);
      }
    } catch (err) {
      console.error("Polish failed", err);
    } finally {
      setLoadingPolish(false);
    }
  };

  // Persona / Voice Tone Styler
  const applyVoiceStyle = async (styleKey: string) => {
    if (!inputText.trim()) return;
    setLoadingStyle(true);
    setPreviousDraft(inputText);
    try {
      const activeChar = myCharacters.find(c => c.id === selectedCharId);
      const res = await fetch('/api/ai/rp-style', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          style: styleKey,
          characterName: activeChar ? activeChar.name : 'Traveler',
          aiRoleplayIntensity,
                aiModel
        })
      });
      const data = await res.json();
      if (data.styled) {
        setInputText(data.styled);
        playTerminalSound('chime', 0.5);
      }
    } catch (err) {
      console.error("Style transfer failed", err);
    } finally {
      setLoadingStyle(false);
      setActiveWritingTray('none');
    }
  };

  // Request Dynamic Action Hooks & Ideas
  const requestRoleplayIdeas = async () => {
    setLoadingIdeas(true);
    try {
      const activeChar = myCharacters.find(c => c.id === selectedCharId);
      const res = await fetch('/api/ai/rp-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contextText: inputText || messages.slice(-3).map(m => `${m.characterName}: ${m.text}`).join(' '),
          locationName,
          characterName: activeChar ? activeChar.name : 'Traveler',
          aiRoleplayIntensity,
                aiModel
        })
      });
      const data = await res.json();
      if (data.ideas && Array.isArray(data.ideas)) {
        setRpIdeas(data.ideas);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingIdeas(false);
    }
  };

  // Insert snippet or SFX at cursor
  const insertSnippet = (snippet: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setInputText(prev => (prev ? prev + ' ' + snippet : snippet));
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newText = inputText.substring(0, start) + snippet + inputText.substring(end);
    setInputText(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 10);
    playTerminalSound('click', 0.3);
  };

  const handleClearChat = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    
    setLoading(true);
    setConfirmClear(false);
    const db = getDb();
    try {
      const q = query(
        collection(db, 'roleplay_messages'),
        where('locationId', '==', locationId)
      );
      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(document => deleteDoc(document.ref));
      await Promise.all(deletePromises);
    } catch (e) {
      console.error("Failed to clear chat", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !auth.currentUser) return;
    
    let activeChar: any = null;
    if (selectedCharId === 'ooc') {
      activeChar = { id: 'ooc', name: 'OOC / ' + (auth.currentUser.email?.split('@')[0] || 'Player'), imageUrl: '', faction: 'Independent' };
    } else {
      activeChar = myCharacters.find(c => c.id === selectedCharId);
    }
    
    if (!activeChar) return;

    try {
      let sentText = inputText.trim();
      setInputText('');
      localStorage.removeItem(`rp_draft_${locationId}`);
      setPreviousDraft(null);
      setSuggestions([]);
      setLastAutoCorrection(null);
      
      let type = 'standard';
      
      if (sentText.startsWith('/me ')) {
        type = 'action';
        sentText = sentText.substring(4);
      } else if (sentText.startsWith('/scene ') && isAdmin) {
        type = 'scene';
        sentText = sentText.substring(7);
      }

      const activeCharObj = myCharacters.find(c => c.id === activeChar.id);
      const msgData = {
        locationId,
        userId: auth.currentUser.uid,
        characterId: activeChar.id,
        characterName: activeChar.name,
        characterImageUrl: activeChar.imageUrl || '',
        characterFaction: activeChar.faction,
        characterLevel: activeCharObj?.level || 1,
        rpTier: activeCharObj?.rpTier || 'T-1',
        force: activeCharObj?.force || 0,
        text: sentText,
        type: type, // 'standard', 'action', 'scene'
        createdAt: Date.now()
      };
      
      await addDoc(collection(db, 'roleplay_messages'), msgData);
      playTerminalSound('click', 0.4);
      
      if (activeChar.id !== 'ooc') {
        const xpGained = Math.max(1, Math.floor(sentText.length / 20));
        import('firebase/firestore').then(({ doc, updateDoc, increment }) => {
          updateDoc(doc(db, 'characters', activeChar.id), { xp: increment(xpGained) });
        });
      }

      // WILD CREATURE CATCH COMMAND HANDLER
      const lowerTrimmed = sentText.toLowerCase().trim();
      const isCatchCommand = lowerTrimmed === 'catch' || lowerTrimmed === '/catch' || lowerTrimmed.startsWith('/catch ') || lowerTrimmed === '/tame' || lowerTrimmed.startsWith('/tame ');

      if (isCatchCommand && activeChar.id !== 'ooc') {
        const faunaMsg = messages.slice(-15).reverse().find(m => m.characterFaction === 'Wild Fauna' || m.text.includes('[WILD FAUNA SIGHTING]'));
        const faunaList = getWildFaunaForPlanet(locationName);
        let targetFauna = BEAST_SPECIES_CATALOG[0];

        if (faunaMsg) {
          const match = BEAST_SPECIES_CATALOG.find(b => faunaMsg.text.includes(b.species) || faunaMsg.characterName === b.species);
          if (match) targetFauna = match;
        } else if (faunaList.length > 0) {
          targetFauna = faunaList[Math.floor(Math.random() * faunaList.length)];
        }

        // Check player inventory for catching gear
        import('firebase/firestore').then(async ({ query, collection, where, getDocs, addDoc, updateDoc, doc, increment }) => {
          try {
            const invQ = query(
              collection(db, 'inventory'),
              where('userId', '==', auth.currentUser!.uid)
            );
            const invSnap = await getDocs(invQ);
            const items = invSnap.docs.map(d => d.data());
            const hasGear = items.some(it => 
              it.category === 'creature gear' || 
              (it.name && (it.name.toLowerCase().includes('net') || it.name.toLowerCase().includes('trap') || it.name.toLowerCase().includes('cage') || it.name.toLowerCase().includes('whistle') || it.name.toLowerCase().includes('bait')))
            );

            if (hasGear) {
              // Add to tamed_beasts
              const newTamed: Omit<TamedBeast, 'id'> = {
                characterId: activeChar.id,
                userId: auth.currentUser!.uid,
                species: targetFauna.species,
                nickname: targetFauna.defaultName,
                rarity: targetFauna.rarity,
                originPlanet: locationName.split(' - ')[0] || targetFauna.nativePlanets[0],
                level: 1,
                xp: 0,
                maxXp: 100,
                health: targetFauna.baseHealth,
                maxHealth: targetFauna.baseHealth,
                speed: targetFauna.baseSpeed,
                damage: targetFauna.baseDamage,
                loyalty: 75,
                hunger: 20,
                temperament: targetFauna.temperament,
                abilities: targetFauna.abilities,
                colorGradient: targetFauna.colorGradient,
                imageUrl: targetFauna.imageUrl,
                marketValue: targetFauna.marketValue,
                isActiveCombatPet: false,
                capturedAt: Date.now(),
                winLossRatio: { wins: 0, losses: 0 }
              };
              await addDoc(collection(db, 'tamed_beasts'), newTamed);
              await updateDoc(doc(db, 'characters', activeChar.id), { xp: increment(50) });

              // Post successful capture notification
              await addDoc(collection(db, 'roleplay_messages'), {
                locationId,
                userId: 'system-catch-success',
                characterName: 'BEASTMASTER NETWORK',
                characterFaction: 'Menagerie Registry',
                text: `🐾 [CREATURE CAPTURED]: ${activeChar.name} deploys their beast catching gear! With swift reflexes and calming technique, the wild *${targetFauna.species}* (${targetFauna.rarity}) is safely pacified and registered to your Galactic Beast Menagerie (+50 XP)!`,
                createdAt: Date.now() + 500,
                type: 'scene'
              });
              playTerminalSound('chime', 0.8);
            } else {
              // Post failure due to missing gear
              await addDoc(collection(db, 'roleplay_messages'), {
                locationId,
                userId: 'system-catch-fail',
                characterName: 'BEASTMASTER NETWORK',
                characterFaction: 'Menagerie Registry',
                text: `⚠️ [CATCH FAILED]: ${activeChar.name} attempts to approach the wild *${targetFauna.species}*, but carries no Creature Catching Equipment (Electro-Nets, Cryo Traps, Stun Cages, or Pheromone Bait). Acquire catching gear from the Beast Menagerie or Store!`,
                createdAt: Date.now() + 500,
                type: 'scene'
              });
              playTerminalSound('warning', 0.5);
            }
          } catch (e) {
            console.error("Catch handler error:", e);
          }
        });
      }

      // COMPANION AI CHECK
      if (activeChar.id !== 'ooc' && !activeChar.isCompanion) {
        const recentCharIds = Array.from(new Set(
          messages.slice(-20).map(m => m.characterId).filter(id => id && id !== 'ooc' && !id.startsWith('system_'))
        ));
        if (!recentCharIds.includes(activeChar.id)) {
          recentCharIds.push(activeChar.id);
        }
        
        const batchIds = recentCharIds.slice(-10);

        let allCompanions = [];
        let legacyComps = [];
        
        if (batchIds.length > 0) {
          import('firebase/firestore').then(async ({ query, collection, where, getDocs }) => {
            try {
              const compQ = query(collection(db, 'companions'), where('characterId', 'in', batchIds));
              const compSnap = await getDocs(compQ);
              allCompanions = compSnap.docs.map(d => ({id: d.id, ...d.data()}));
              
              const invQ = query(collection(db, 'inventory'), where('characterId', 'in', batchIds));
              const invSnap = await getDocs(invQ);
              legacyComps = invSnap.docs.map(d => ({id: d.id, ...d.data()})).filter((c: any) => c.category === 'synth-units' || c.category === 'mercenaries');
              
              let aiTriggered = false;
              for (const comp of allCompanions) {
                const triggerName = comp.name.split(' ')[0];
                if (triggerName && sentText.toLowerCase().includes(triggerName.toLowerCase())) {
                  setAiTyping(true);
                  aiTriggered = true;
                  
                  const ownerMsg = messages.find(m => m.characterId === comp.characterId);
                  const ownerName = ownerMsg ? ownerMsg.characterName : (myCharacters.find(c => c.id === comp.characterId)?.name || 'Their Master');

                  fetch('/api/ai/companion-chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      companionName: comp.name,
                      companionPersonality: comp.personality || 'Standard.',
                      aiRoleplayIntensity,
                aiModel,
                      type: 'companion',
                      message: sentText,
                      playerCharacter: activeChar.name,
                      speakerId: activeChar.id,
                      ownerId: comp.characterId,
                      ownerName: ownerName,
                      characterFaction: activeChar.faction,
                      level: activeChar.level,
                      rpTier: activeChar.rpTier
                    })
                  }).then(res => res.json()).then(async data => {
                    if (data.reply) {
                      await addDoc(collection(db, 'roleplay_messages'), {
                        locationId,
                        userId: 'system-ai',
                        characterId: 'system_comp_' + comp.id,
                        characterName: comp.name,
                        characterFaction: comp.role || 'Companion',
                        text: data.reply,
                        createdAt: Date.now(),
                        avatarUrl: comp.avatarUrl || ''
                      });
                    }
                    setAiTyping(false);
                  }).catch(() => setAiTyping(false));
                  break;
                }
              }
              
              if (!aiTriggered) {
                for (const comp of legacyComps) {
                   const triggerName = comp.droidName || (comp.category === 'mercenaries' ? comp.name.split(' ')[0] : null);
                   if (triggerName && sentText.toLowerCase().includes(triggerName.toLowerCase())) {
                      setAiTyping(true);
                      
                      const ownerMsg = messages.find(m => m.characterId === comp.characterId);
                      const ownerName = ownerMsg ? ownerMsg.characterName : (myCharacters.find(c => c.id === comp.characterId)?.name || 'Their Master');

                      fetch('/api/ai/companion-chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          companionName: triggerName,
                          companionPersonality: comp.droidPersonality || 'Standard.',
                          aiRoleplayIntensity,
                aiModel,
                          type: comp.category,
                          price: comp.price || 0,
                          message: sentText,
                          playerCharacter: activeChar.name,
                          speakerId: activeChar.id,
                          ownerId: comp.characterId,
                          ownerName: ownerName,
                          characterFaction: activeChar.faction,
                          level: activeChar.level,
                          rpTier: activeChar.rpTier
                        })
                      }).then(res => res.json()).then(async data => {
                        if (data.reply) {
                          await addDoc(collection(db, 'roleplay_messages'), {
                            locationId,
                            userId: 'system-ai',
                            characterId: 'system_comp_' + comp.id,
                            characterName: triggerName,
                            characterFaction: comp.category === 'synth-units' ? 'Synth-Unit Companion' : 'Hired Mercenary',
                            text: data.reply,
                            createdAt: Date.now(),
                            avatarUrl: comp.droidImageUrl || comp.imageUrl || ''
                          });
                        }
                        setAiTyping(false);
                      }).catch(() => setAiTyping(false));
                      break;
                   }
                }
              }

              // DYNAMIC GALACTIC AI AGENT INTERACTION & COMMAND PARSING
              if (!aiTriggered) {
                const agentsSnap = await getDocs(collection(db, 'ai_agents'));
                const agentDocs = agentsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
                
                for (const agent of agentDocs as any[]) {
                  const firstName = agent.name.split(' ')[0].toLowerCase();
                  const fullName = agent.name.toLowerCase();
                  const isAddressed = sentText.toLowerCase().includes(firstName) || sentText.toLowerCase().includes(fullName);

                  if (isAddressed) {
                    setAiTyping(true);
                    fetch('/api/ai/agents/chat-command', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        agent,
                        playerMessage: sentText,
                        playerName: activeChar.name,
                        playerFaction: activeChar.faction || 'Independent',
                        playerCredits: activeCharObj?.credits || 50000,
                        playerLevel: activeCharObj?.level || 1,
                        locationName,
                        aiModel
                      })
                    }).then(res => res.json()).then(async data => {
                      if (data.reply) {
                        // 1. Post in-character dialogue reply in Roleplay Chat
                        await addDoc(collection(db, 'roleplay_messages'), {
                          locationId,
                          userId: 'system-ai',
                          characterId: `agent_${agent.id}`,
                          characterName: agent.name,
                          characterFaction: `${agent.archetype} • Agent`,
                          characterImageUrl: agent.avatarUrl || '',
                          text: data.reply,
                          createdAt: Date.now() + 600,
                          type: 'standard'
                        });

                        // 2. If Recruitment was accepted in chat
                        if (data.recruitmentAccepted && !agent.isRecruited && auth.currentUser) {
                          const cost = agent.recruitmentCost || 15000;
                          if ((activeCharObj?.credits || 0) >= cost) {
                            const { updateDoc, doc, increment } = await import('firebase/firestore');
                            await updateDoc(doc(db, 'characters', activeChar.id), {
                              credits: increment(-cost)
                            });
                            await updateDoc(doc(db, 'ai_agents', agent.id), {
                              isRecruited: true,
                              recruitedByUserId: auth.currentUser.uid,
                              recruitedByCharacterId: activeChar.id,
                              recruitedByCharacterName: activeChar.name,
                              status: 'recruited',
                              lastActionTimestamp: Date.now()
                            });
                            await addDoc(collection(db, 'roleplay_messages'), {
                              locationId,
                              userId: 'system-ai',
                              characterName: 'GALACTIC GUILD REGISTRY',
                              characterFaction: 'Mercenary Network',
                              text: `🤝 [CONTRACT FORGED]: ${agent.name} has signed on to ${activeChar.name}'s crew for ${cost.toLocaleString()} credits! You can now dispatch tactical orders from the Galactic Operatives Hub.`,
                              createdAt: Date.now() + 1000,
                              type: 'scene'
                            });
                          }
                        }

                        // 3. If an Order was detected (e.g. tracking down someone, buying ship, smuggling)
                        if (data.orderDetected && (agent.isRecruited || data.intent === 'order')) {
                          const order = data.orderDetected;
                          // Execute order via server
                          fetch('/api/ai/agents/execute-order', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              agentName: agent.name,
                              agentTitle: agent.title,
                              archetype: agent.archetype,
                              personality: agent.personality,
                              skills: agent.skills,
                              level: agent.level,
                              currentPlanet: agent.currentPlanet,
                              shipName: agent.ship?.name || 'Vessel',
                              commanderName: activeChar.name,
                              commanderFaction: activeChar.faction,
                              orderType: order.orderType,
                              targetName: order.targetName || 'Target',
                              targetLocation: locationName,
                              details: order.details || sentText,
                              aiModel
                            })
                          }).then(res => res.json()).then(async outcome => {
                            if (outcome.transmissionMessage) {
                              await addDoc(collection(db, 'roleplay_messages'), {
                                locationId,
                                userId: 'system-ai',
                                characterId: `agent_${agent.id}`,
                                characterName: agent.name,
                                characterFaction: `${agent.archetype} • Transmission`,
                                characterImageUrl: agent.avatarUrl || '',
                                text: outcome.transmissionMessage,
                                createdAt: Date.now() + 1500,
                                type: 'action'
                              });
                            }
                            if (outcome.dmMessage && auth.currentUser) {
                              await addDoc(collection(db, 'private_messages'), {
                                conversationId: [activeChar.id, `agent_${agent.id}`].sort().join('_'),
                                senderId: `agent_${agent.id}`,
                                senderName: agent.name,
                                receiverId: activeChar.id,
                                text: outcome.dmMessage,
                                createdAt: Date.now()
                              });
                            }
                          }).catch(err => console.error("Order exec err:", err));
                        }
                      }
                      setAiTyping(false);
                    }).catch(() => setAiTyping(false));
                    break;
                  }
                }
              }
            } catch(e) { console.error("Companion check failed:", e); }
          });
        }
      }
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  const insertFormatting = (prefix: string, suffix: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = inputText.substring(start, end);
    const replacement = `${prefix}${selected || 'action'}${suffix}`;
    const newText = inputText.substring(0, start) + replacement + inputText.substring(end);
    setInputText(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + (selected ? selected.length : 6));
    }, 10);
  };

  // Helper to parse and render rich roleplay text (narrative actions, dialogue, OOC)
  const renderFormattedRoleplayText = (text: string, characterName: string, isActionType: boolean) => {
    if (!text) return null;

    if (isActionType) {
      return (
        <div className="text-amber-200/95 text-sm md:text-base leading-relaxed whitespace-pre-wrap font-sans italic bg-amber-500/10 border-l-2 border-amber-400/60 p-2.5 rounded-sm break-words [overflow-wrap:anywhere] max-w-full">
          <span className="font-bold text-amber-300 not-italic">{characterName}</span> {text}
        </div>
      );
    }

    // Clean up empty asterisks or isolated asterisks on standalone lines
    const cleaned = text
      .replace(/\n\s*\*\s*\n/g, '\n')
      .replace(/^\s*\*\s*\n/g, '')
      .trim();

    // Split by *actions* or (( OOC ))
    const parts = cleaned.split(/(\*[^*]+?\*|\(\([^)]+?\)\))/gs);

    return (
      <div className="space-y-1.5 font-sans leading-relaxed break-words [overflow-wrap:anywhere] max-w-full">
        {parts.map((part, index) => {
          if (!part) return null;
          const trimmed = part.trim();
          if (!trimmed) return null;

          // Asterisk Action block: *action*
          if (trimmed.startsWith('*') && trimmed.endsWith('*') && trimmed.length > 2) {
            const actionContent = trimmed.slice(1, -1).trim();
            if (!actionContent) return null;
            return (
              <div
                key={index}
                className="p-2 rounded bg-amber-500/10 border-l-2 border-amber-400/70 text-amber-200/90 italic text-sm md:text-[15px] leading-relaxed break-words [overflow-wrap:anywhere]"
              >
                {actionContent}
              </div>
            );
          }

          // OOC block: (( text ))
          if (trimmed.startsWith('((') && trimmed.endsWith('))')) {
            return (
              <div key={index} className="text-cyan-300/80 font-mono text-xs italic opacity-80 my-0.5 break-words [overflow-wrap:anywhere]">
                {trimmed}
              </div>
            );
          }

          // Dialogue or narrative text
          return (
            <div key={index} className="text-slate-100 text-sm md:text-base leading-relaxed break-words [overflow-wrap:anywhere]">
              {trimmed}
            </div>
          );
        })}
      </div>
    );
  };

  const activeTransmittingChar = selectedCharId === 'ooc' 
    ? { id: 'ooc', name: 'OOC Transmission', faction: 'Independent', imageUrl: '' } 
    : myCharacters.find(c => c.id === selectedCharId);

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;
  const projectedXp = Math.max(1, Math.floor(charCount / 20));

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-main)]/80 border border-[var(--color-border)] rounded-sm overflow-hidden shadow-2xl">
      {/* Header bar */}
      <div className="px-4 py-2.5 md:py-3 border-b border-[var(--color-border)] bg-[var(--color-bg-panel)] flex flex-wrap justify-between items-center gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />
          <h3 className="text-xs md:text-sm font-bold text-[var(--color-primary)] uppercase tracking-widest">
            {locationName.includes('Private Estate') ? (
              <span className="text-[#fcd34d]">{locationName} (Secure Encrypted Channel)</span>
            ) : (
              <>{locationName} - Comms Channel</>
            )}
          </h3>
          <span className="text-[10px] text-white/50 border-l border-[var(--color-border)] pl-2 font-mono hidden md:inline">
            {atmosphere}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {auth.currentUser?.email?.includes('admin') && (
            <button
              onClick={async () => {
                // Admin wipe
              }}
              className="text-xs text-red-500/50 hover:text-red-400 font-mono"
            >
              [WIPE]
            </button>
          )}
          <button
            onClick={handleClearChat}
            disabled={loading || messages.length === 0}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest transition-colors cursor-pointer disabled:opacity-30 ${confirmClear ? 'bg-red-900/60 text-white border border-red-500' : 'bg-red-950/20 hover:bg-red-900/40 text-red-400 border border-red-900/30'}`}
            title="Clear the roleplay history for this specific room"
          >
            <Trash2 size={12} />
            <span className="hidden sm:inline">{confirmClear ? "Confirm Clear" : "Clear History"}</span>
          </button>
          {isCasinoOrCantina && (
            <button 
              onClick={() => setShowCasinoGames(!showCasinoGames)}
              className={`text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5 px-3 py-1.5 border transition-all ${
                showCasinoGames 
                  ? 'bg-[#fcd34d] text-black border-[#fcd34d]' 
                  : 'bg-[var(--color-bg-deep)] text-[#fcd34d] border-[#fcd34d]/50 hover:bg-[#fcd34d]/20'
              }`}
            >
              <Beer size={13} />
              <span>{showCasinoGames ? 'Hide Cantina Games' : 'Cantina Games'}</span>
              {showCasinoGames ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          )}

          {isAdmin && (
            <button 
              onClick={generateAiEvent}
              disabled={loadingAi}
              className="text-[9px] uppercase tracking-widest flex items-center gap-1 text-[var(--color-primary)] hover:text-black border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] px-2.5 py-1 bg-[var(--color-bg-deep)] transition-colors disabled:opacity-50"
              title="Trigger Random AI Event"
            >
              <Bot size={11} />
              Trigger Event
            </button>
          )}
          <button 
            onClick={exportChatLog}
            className="text-[9px] uppercase tracking-widest flex items-center gap-1 text-[#fcd34d] hover:text-black border border-[var(--color-border)] hover:border-[#fcd34d] hover:bg-[#fcd34d] px-2.5 py-1 bg-[var(--color-bg-deep)] transition-colors"
            title="Download Log for Proof"
          >
            <Download size={11} />
            Export Log
          </button>
          <button 
            onClick={requestAiDescription}
            disabled={loadingAi}
            className="text-[9px] uppercase tracking-widest flex items-center gap-1 text-[var(--color-primary-muted)] hover:text-[var(--color-primary)] border border-[var(--color-border)] hover:border-[var(--color-primary)] px-2.5 py-1 bg-[var(--color-bg-deep)] transition-colors disabled:opacity-50"
          >
            {loadingAi ? <Bot size={11} className="animate-pulse" /> : <Scan size={11} />}
            AI Scan Area
          </button>
        </div>
      </div>

      {/* Optional Collapsible Casino / Cantina Gaming Panel */}
      {isCasinoOrCantina && showCasinoGames && (
        <div className="border-b border-[var(--color-border)] bg-black/70 p-4 shrink-0 max-h-[360px] overflow-y-auto">
          <CasinoGames locationName={locationName} characterId={selectedCharId} onCreditUpdate={() => {}} />
        </div>
      )}

      {/* HUGE DOMINANT ROLEPLAY POSTS STREAM */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto min-h-[280px] p-4 md:p-6 lg:p-8 space-y-6 bg-gradient-to-b from-black/40 to-black/75">
        {aiDescription && (
          <div className="p-4 md:p-5 border border-[var(--color-border)] bg-[var(--color-bg-deep)] text-[var(--color-primary-muted)] text-sm md:text-base leading-relaxed italic border-l-4 border-l-[var(--color-primary)] rounded-sm shadow-md">
            {aiDescription}
          </div>
        )}
        
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] gap-3 text-[11px] uppercase tracking-widest opacity-60 animate-pulse text-center">
            <div className="w-8 h-8 rounded-full border-2 border-[var(--color-primary)] border-t-transparent animate-spin" />
            <span>Decrypting sector transmission stream...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[360px] h-full py-16 px-4 text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--color-bg-panel)] border-2 border-[var(--color-border)] flex items-center justify-center text-[var(--color-primary)] mb-4 shadow-lg shadow-cyan-500/10">
              <MessageSquare size={30} />
            </div>
            <div className="text-sm md:text-base uppercase tracking-[0.25em] text-[var(--color-primary)] font-black mb-2 glow-text">
              Sector Channel Standby
            </div>
            <div className="text-xs md:text-sm uppercase tracking-wider text-slate-400 max-w-md leading-relaxed">
              No previous transmissions logged in this sector. Transmit your character's opening roleplay post below to begin.
            </div>
          </div>
        ) : (
          messages.map(msg => {
            if (msg.type === 'scene') {
               return (
                  <div key={msg.id} className="my-5 py-5 px-6 md:px-8 border-y-2 border-[var(--color-primary)]/40 bg-[var(--color-primary)]/10 text-center relative group rounded shadow-lg">
                    <span className="text-[10px] font-bold text-[var(--color-primary)] uppercase tracking-[0.35em] mb-2 block">
                      Scene Description // Sector Broadcast
                    </span>
                    <p className="text-[#fcd34d] font-serif italic text-base md:text-lg leading-relaxed max-w-4xl mx-auto">
                      {msg.text}
                    </p>
                  </div>
               );
            }
            const isSpecialScene = msg.type === 'scene';
                        

            return (
              <div key={msg.id} className="space-y-1.5">
                <div className={`flex items-start gap-4 md:gap-5 group p-3.5 md:p-4 rounded-lg bg-[var(--color-bg-panel)]/60 border $"border-gray-700"/60 hover:border-[var(--color-border)] transition-all shadow-sm`}>
                  <CharacterAvatar
                    imageUrl={msg.characterImageUrl}
                    name={msg.characterName}
                    faction={msg.characterFaction}
                    size="lg"
                    className="rounded shadow"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-base md:text-lg font-bold text-white uppercase tracking-wider">
                        {msg.characterName}
                      </span>
                      {msg.characterFaction && (
                        <span className={`text-[10px] md:text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded border $"bg-gray-800" $"border-gray-700" $"text-gray-300" flex items-center gap-1`}>
                          <span>Lv.{(msg as any).characterLevel || 1}</span>
                        </span>
                      )}

                      <span className="text-[10px] text-white/40 ml-auto font-mono">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {renderFormattedRoleplayText(msg.text, msg.characterName, msg.type === 'action')}
                  </div>
                </div>


              </div>
            );
          })
        )}
        {aiTyping && (
          <div className="flex items-start gap-4 p-4 rounded bg-cyan-950/20 border border-cyan-500/30 animate-pulse">
            <div className="w-12 h-12 bg-[var(--color-bg-panel)] border border-[var(--color-primary)] flex-shrink-0 flex items-center justify-center rounded">
              <Bot size={24} className="text-[var(--color-primary)]" />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-sm font-bold text-[var(--color-primary)] uppercase tracking-wider">Companion AI Transmission</span>
              </div>
              <p className="text-[var(--color-primary-muted)] text-sm leading-relaxed whitespace-pre-wrap">Decrypting incoming comms signal...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* COMPACT & ERGONOMIC ROLEPLAY TRANSMISSION COMPOSER WITH SMART AUTOCORRECT & SCRIBE TOOLS */}
      <div className="border-t-2 border-[var(--color-border)] bg-[var(--color-bg-panel)] shrink-0 p-3 md:p-4 space-y-2.5">
        {/* Top Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Character Transmitting Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--color-primary)] whitespace-nowrap">
              Transmitting As:
            </span>
            <div className="flex items-center gap-2 bg-[var(--color-bg-deep)] border border-[var(--color-border)] px-2.5 py-1 rounded">
              <CharacterAvatar
                imageUrl={activeTransmittingChar?.imageUrl}
                name={activeTransmittingChar?.name}
                faction={activeTransmittingChar?.faction}
                size="xs"
                className="rounded-full"
              />
              <select 
                value={selectedCharId}
                onChange={e => setSelectedCharId(e.target.value)}
                className="bg-transparent text-white text-xs font-bold uppercase tracking-wider focus:outline-none cursor-pointer"
              >
                {myCharacters.map(c => (
                  <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                    {c.name} {c.faction ? `(${c.faction})` : ''} - Lv.{c.level || 1}
                  </option>
                ))}
                <option value="ooc" className="bg-slate-900 text-slate-300">(( OOC - Out of Character ))</option>
              </select>
            </div>

            {/* Dynamic Reputation Status Indicator */}
            {activeTransmittingChar && activeTransmittingChar.id !== 'ooc' && (() => {
              const charObj = myCharacters.find(c => c.id === activeTransmittingChar.id);
                            
              return (
                <div className={`px-2.5 py-1 rounded border text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm $"bg-gray-800" $"border-gray-700" $"text-gray-300"`}>
                  <span>{(charObj as any)?.level ? `Lv.${(charObj as any).level}` : "Unknown"}</span>

                </div>
              );
            })()}
          </div>

          {/* Quick Assistant Buttons (Formatting, Autocorrect, Scribe, SFX) */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Protocol Scribe AI Polish */}
            <button
              type="button"
              onClick={polishRoleplayPost}
              disabled={loadingPolish || !inputText.trim()}
              className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-400 hover:text-black border border-amber-500/50 text-amber-300 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer disabled:opacity-40 shadow-sm"
              title="Protocol Scribe: Fixes typos, grammar, and formats dialogue in quotes & actions in asterisks"
            >
              {loadingPolish ? <Wand2 size={11} className="animate-spin" /> : <Wand2 size={11} />}
              <span>{loadingPolish ? "Polishing..." : "Protocol Scribe"}</span>
            </button>

            {/* Formatting Tools */}
            <button
              type="button"
              onClick={() => insertFormatting('"', '"')}
              className="px-2 py-1 bg-[var(--color-bg-deep)] hover:bg-[var(--color-primary)] hover:text-black border border-[var(--color-border)] text-slate-300 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
              title='Wrap text in dialogue quotes ("...")'
            >
              <Quote size={11} /> "Speech"
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('*', '*')}
              className="px-2 py-1 bg-[var(--color-bg-deep)] hover:bg-[var(--color-primary)] hover:text-black border border-[var(--color-border)] text-slate-300 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
              title="Wrap text in action asterisks (*...*)"
            >
              <Sparkles size={11} /> *Action*
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('(( ', ' ))')}
              className="px-2 py-1 bg-[var(--color-bg-deep)] hover:bg-[var(--color-primary)] hover:text-black border border-[var(--color-border)] text-slate-300 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
              title="Wrap text in OOC brackets (( ... ))"
            >
              (( OOC ))
            </button>

            {/* Tray toggles */}
            <button
              type="button"
              onClick={() => setActiveWritingTray(activeWritingTray === 'sfx' ? 'none' : 'sfx')}
              className={`px-2 py-1 border rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
                activeWritingTray === 'sfx' 
                  ? 'bg-cyan-500 text-black border-cyan-400 font-black' 
                  : 'bg-[var(--color-bg-deep)] text-slate-300 border-[var(--color-border)] hover:text-cyan-300'
              }`}
              title="Deep Space Empire SFX Soundboard Chips"
            >
              <Volume2 size={11} /> SFX
            </button>

            <button
              type="button"
              onClick={() => setActiveWritingTray(activeWritingTray === 'slang' ? 'none' : 'slang')}
              className={`px-2 py-1 border rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
                activeWritingTray === 'slang' 
                  ? 'bg-cyan-500 text-black border-cyan-400 font-black' 
                  : 'bg-[var(--color-bg-deep)] text-slate-300 border-[var(--color-border)] hover:text-cyan-300'
              }`}
              title="Galactic Slang & Swears"
            >
              <BookOpen size={11} /> Slang
            </button>

            <button
              type="button"
              onClick={() => setActiveWritingTray(activeWritingTray === 'styles' ? 'none' : 'styles')}
              className={`px-2 py-1 border rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
                activeWritingTray === 'styles' 
                  ? 'bg-cyan-500 text-black border-cyan-400 font-black' 
                  : 'bg-[var(--color-bg-deep)] text-slate-300 border-[var(--color-border)] hover:text-cyan-300'
              }`}
              title="Persona & Voice Tone Styler"
            >
              <User size={11} /> Voice Style
            </button>

            <button
              type="button"
              onClick={() => {
                const nextState = activeWritingTray === 'ideas' ? 'none' : 'ideas';
                setActiveWritingTray(nextState);
                if (nextState === 'ideas' && rpIdeas.length === 0) {
                  requestRoleplayIdeas();
                }
              }}
              className={`px-2 py-1 border rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer ${
                activeWritingTray === 'ideas' 
                  ? 'bg-cyan-500 text-black border-cyan-400 font-black' 
                  : 'bg-[var(--color-bg-deep)] text-slate-300 border-[var(--color-border)] hover:text-cyan-300'
              }`}
              title="Roleplay Next Action Ideas"
            >
              <Lightbulb size={11} /> Action Ideas
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className={`px-2 py-1 border rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer ${
                isExpanded ? 'bg-cyan-500 text-black border-cyan-400' : 'bg-[var(--color-bg-deep)] text-slate-300 border-[var(--color-border)] hover:text-white'
              }`}
              title={isExpanded ? "Compact Composer" : "Expand Composer"}
            >
              {isExpanded ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
            </button>
          </div>
        </div>

        {/* EXPANDABLE WRITING TRAY (SFX / SLANG / STYLES / IDEAS) */}
        {activeWritingTray === 'sfx' && (
          <div className="p-2.5 rounded bg-black/70 border border-cyan-500/40 animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1">
                <Volume2 size={12} /> Galactic Soundboard Text Emotes (Click to Insert)
              </span>
              <button onClick={() => setActiveWritingTray('none')} className="text-[10px] text-slate-400 hover:text-white">✕ Close</button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto">
              {STAR_WARS_SFX.map((sfx, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => insertSnippet(sfx.text)}
                  className="px-2 py-1 bg-cyan-950/50 hover:bg-cyan-500 hover:text-black border border-cyan-500/30 text-cyan-200 text-[10px] font-mono rounded transition-colors cursor-pointer"
                  title={sfx.text}
                >
                  {sfx.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeWritingTray === 'slang' && (
          <div className="p-2.5 rounded bg-black/70 border border-amber-500/40 animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1">
                <BookOpen size={12} /> Galactic Slang, Curses & Idioms (Click to Insert)
              </span>
              <button onClick={() => setActiveWritingTray('none')} className="text-[10px] text-slate-400 hover:text-white">✕ Close</button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto">
              {STAR_WARS_SLANG.map((slang, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => insertSnippet(`"${slang.text}"`)}
                  className="px-2 py-1 bg-amber-950/50 hover:bg-amber-400 hover:text-black border border-amber-500/30 text-amber-200 text-[10px] font-mono rounded transition-colors cursor-pointer"
                  title={slang.desc}
                >
                  <span className="font-bold">{slang.text}</span>
                  <span className="text-[9px] opacity-60 ml-1">({slang.desc})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeWritingTray === 'styles' && (
          <div className="p-2.5 rounded bg-black/70 border border-purple-500/40 animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-purple-300 uppercase tracking-widest flex items-center gap-1">
                <Sparkles size={12} /> Persona & Voice Tone Styler (Rewrites in Character)
              </span>
              <button onClick={() => setActiveWritingTray('none')} className="text-[10px] text-slate-400 hover:text-white">✕ Close</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {[
                { key: 'mandalorian', label: 'Valkyrian', desc: 'Stoic, Creed, Valdrium' },
                { key: 'aegis', label: 'Aegis Warden', desc: 'Calm, Living Aether' },
                { key: 'obsidian', label: 'Obsidian Lord', desc: 'Commanding Power' },
                { key: 'scoundrel', label: 'Scoundrel', desc: 'Snarky Cantina Cant' },
                { key: 'imperial', label: 'Imperial Governor', desc: 'Rigid Bureaucracy' },
                { key: 'droid', label: 'Protocol Synth-Unit', desc: 'Polite Statistics' },
              ].map(st => (
                <button
                  key={st.key}
                  type="button"
                  disabled={loadingStyle || !inputText.trim()}
                  onClick={() => applyVoiceStyle(st.key)}
                  className="p-2 rounded bg-purple-950/40 hover:bg-purple-600 hover:text-white border border-purple-500/40 text-purple-200 text-left transition-all cursor-pointer disabled:opacity-40"
                >
                  <div className="text-[11px] font-bold uppercase">{st.label}</div>
                  <div className="text-[9px] opacity-70 leading-tight">{st.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeWritingTray === 'ideas' && (
          <div className="p-2.5 rounded bg-black/70 border border-cyan-500/40 animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-widest flex items-center gap-1">
                <Lightbulb size={12} /> Scene Follow-Up Hooks & Tactical Moves
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={requestRoleplayIdeas}
                  disabled={loadingIdeas}
                  className="text-[10px] text-cyan-400 hover:underline uppercase tracking-wider"
                >
                  {loadingIdeas ? "Generating..." : "↻ Refresh Ideas"}
                </button>
                <button onClick={() => setActiveWritingTray('none')} className="text-[10px] text-slate-400 hover:text-white">✕ Close</button>
              </div>
            </div>
            {loadingIdeas ? (
              <div className="py-4 text-center text-xs text-cyan-400 animate-pulse">
                Analyzing tactical sector coordinates & character motives...
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {rpIdeas.map((idea, idx) => (
                  <div key={idx} className="p-2.5 rounded bg-slate-900/80 border border-cyan-500/30 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider mb-1">
                        [{idea.category}] {idea.title}
                      </div>
                      <div className="text-[11px] text-slate-300 italic line-clamp-3 leading-relaxed mb-2 font-serif">
                        {idea.template}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => insertSnippet(idea.template)}
                      className="text-[9px] uppercase font-bold tracking-widest bg-cyan-500/20 hover:bg-cyan-400 hover:text-black text-cyan-200 border border-cyan-500/40 py-1 px-2 rounded transition-colors w-full cursor-pointer"
                    >
                      Insert Into Post
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* LIVE AUTOCORRECT SMART SUGGESTIONS BANNER */}
        {suggestions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 p-2 rounded bg-cyan-950/50 border border-cyan-500/50 text-[11px]">
            <div className="flex items-center gap-1.5 text-cyan-300 font-bold uppercase tracking-wider shrink-0">
              <Cpu size={13} className="text-cyan-400 animate-pulse" />
              <span>Smart Fixes:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 flex-1">
              {suggestions.map((sugg, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applySuggestion(sugg)}
                  className={`px-2 py-0.5 rounded border text-[11px] font-mono flex items-center gap-1 transition-all cursor-pointer ${
                    sugg.isStarWarsTerm
                      ? 'bg-amber-950/60 border-amber-500/70 text-amber-200 hover:bg-amber-400 hover:text-black'
                      : 'bg-cyan-900/60 border-cyan-500/60 text-cyan-200 hover:bg-cyan-400 hover:text-black'
                  }`}
                  title={`Replace "${sugg.original}" with "${sugg.replacement}" (${sugg.category})`}
                >
                  <span className="line-through opacity-60">{sugg.original}</span>
                  <span>➔</span>
                  <span className="font-bold underline">{sugg.replacement}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={applyAllSuggestions}
              className="ml-auto text-[10px] font-bold uppercase tracking-wider bg-cyan-400 text-black px-2 py-0.5 rounded hover:bg-white transition-colors cursor-pointer shrink-0"
            >
              Fix All ({suggestions.length})
            </button>
          </div>
        )}

        {/* Textarea & Submit Row */}
        <form onSubmit={handleSend} className="space-y-2">
          <div className="flex gap-2">
            <textarea 
              ref={textareaRef}
              value={inputText}
              onChange={handleInputChange}
              placeholder='Enter roleplay post (multi-paragraph supported, use "dialogue", *actions*, /me, or (( OOC ))...)'
              className={`flex-1 bg-[var(--color-bg-deep)] border-2 border-[var(--color-border)] focus:border-[var(--color-primary)] p-3 text-white text-sm md:text-base leading-relaxed outline-none resize-y transition-all rounded font-sans ${
                isExpanded ? 'min-h-[160px]' : 'min-h-[75px] max-h-[160px]'
              }`}
              onKeyDown={(e) => {
                if (ctrlEnterToSend) {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleSend(e);
                  }
                } else {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                  }
                }
              }}
            />
            <button 
              type="submit"
              disabled={!inputText.trim()}
              className="bg-[var(--color-primary)] hover:bg-white text-black font-bold uppercase tracking-widest text-xs px-5 md:px-6 flex flex-col items-center justify-center gap-1.5 rounded transition-all shadow-md hover:shadow-cyan-500/20 disabled:opacity-30 disabled:hover:bg-[var(--color-primary)] disabled:hover:text-black cursor-pointer shrink-0"
              title="Transmit post (Ctrl+Enter or Enter)"
            >
              <Send size={18} />
              <span className="text-[10px]">Transmit</span>
            </button>
          </div>

          {/* Bottom Live Metrics, Autocorrect Status & Shortcut Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400 font-mono">
            <div className="flex items-center gap-3">
              <span><strong className="text-white">{wordCount}</strong> words</span>
              <span className="opacity-40">•</span>
              <span><strong className="text-white">{charCount}</strong> chars</span>
              {selectedCharId !== 'ooc' && (
                <>
                  <span className="opacity-40">•</span>
                  <span className="text-emerald-400 font-bold">+{projectedXp} XP</span>
                </>
              )}
              {previousDraft && (
                <>
                  <span className="opacity-40">•</span>
                  <button
                    type="button"
                    onClick={() => {
                      const temp = inputText;
                      setInputText(previousDraft);
                      setPreviousDraft(temp);
                    }}
                    className="text-amber-400 hover:underline flex items-center gap-1"
                    title="Revert last change or polish"
                  >
                    <RotateCcw size={11} /> Undo Polish
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Autocorrect Toggle Switch */}
              <button
                type="button"
                onClick={() => setAutoCorrectEnabled(!autoCorrectEnabled)}
                className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border transition-colors cursor-pointer flex items-center gap-1 ${
                  autoCorrectEnabled 
                    ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300' 
                    : 'bg-slate-900 border-slate-700 text-slate-500'
                }`}
                title="Automatically fixes common typos and Deep Space Empire terminology when typing spaces"
              >
                <div className={`w-1.5 h-1.5 rounded-full ${autoCorrectEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                <span>Autocorrect: {autoCorrectEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => setCtrlEnterToSend(!ctrlEnterToSend)}
                className="text-[10px] text-slate-400 hover:text-white uppercase tracking-wider underline cursor-pointer"
              >
                {ctrlEnterToSend ? "Ctrl+Enter to Send (Enter = new line)" : "Enter to Send (Shift+Enter = new line)"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

