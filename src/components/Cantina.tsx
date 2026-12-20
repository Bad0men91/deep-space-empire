import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  doc, 
  updateDoc, 
  increment,
  getDoc
} from 'firebase/firestore';
import { 
  Beer, 
  Send, 
  Sparkles, 
  Bot, 
  Users, 
  Music, 
  Dices, 
  Flame, 
  Shield, 
  Coins, 
  Volume2, 
  VolumeX, 
  Wine, 
  Coffee, 
  Info, 
  MessageSquare, 
  UserCheck, 
  Zap, 
  Clock, 
  Radio, 
  X,
  ChevronRight,
  Eye,
  Award
} from 'lucide-react';
import { 
  CANTINA_DRINKS, 
  CANTINA_STAFF_AND_PATRONS, 
  CANTINA_JUKEBOX_SONGS, 
  CANTINA_RUMORS_POOL 
} from '../data/cantinaCatalog';
import { CantinaDrink, CantinaMessage, CantinaPersona, CantinaRumor } from '../types';
import { playTerminalSound } from '../lib/terminalAudio';
import { fetchDynamicCantinaRumors, triggerCantinaAmbientLife } from '../lib/galacticAiLivingWorld';
import { Compass, HelpCircle } from 'lucide-react';

export default function Cantina() {
  const { activeCharacter, characters, setActiveCharacterId } = useCharacter();
  const auth = getFirebaseAuth();
  const db = getDb();

  // Public Real-time Messages & State
  const [messages, setMessages] = useState<CantinaMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedTarget, setSelectedTarget] = useState<string>('@Bartender');
  const [activeTab, setActiveTab] = useState<'lounge' | 'rumors' | 'bar_menu' | 'dice_table' | 'jukebox' | 'patrons'>('lounge');
  const [isAiResponding, setIsAiResponding] = useState(false);
  const [activeBuff, setActiveBuff] = useState<{ name: string; title: string; expiresAt: number; icon: string } | null>(null);

  // Dynamic Rumors & Whispers State
  const [rumors, setRumors] = useState<CantinaRumor[]>([
    {
      id: 'rumor_init_1',
      topic: 'Valdrium Price Surge on Valdris',
      rumorText: '*Lowers his voice and looks over both shoulders* "Imperial remnant blockades on Valdris have sent refined Valdrium ingots to triple their normal value. Scrappers are making a killing if they can dodge the patrol corvettes."',
      sourceNpc: 'Grizzled Valkyrian Gunsmith',
      locationSector: 'Valdris Sector Grid 44',
      type: 'trade_surge',
      rarity: 'rare',
      bountyCreditsReward: 4500,
      timestamp: Date.now() - 3600000
    },
    {
      id: 'rumor_init_2',
      topic: 'Ghost Cruiser Drifting in Asteroid Field',
      rumorText: '*Slips a damaged nav-chip onto the table* "A derelict Dominion Wars Acclamator transport was sighted drifting without transponder near the Vortex Maw asteroid belt. Scanners detected active weapon pods and sealed cargo bays."',
      sourceNpc: 'Jax Correl (Smuggler)',
      locationSector: 'Rift Run Perimeter',
      type: 'hidden_cache',
      rarity: 'legendary',
      bountyCreditsReward: 12000,
      timestamp: Date.now() - 7200000
    },
    {
      id: 'rumor_init_3',
      topic: 'Syndicate Stronghold Infiltration Lead',
      rumorText: '*Taps fingers rhythmically* "Word in the underworld is that Eclipse Cartel security nodes on Neon Spire are cycling encryption keys every dawn. A skilled slicer could siphon hundreds of thousands of credits."',
      sourceNpc: 'Twi\'lek Informant Vala',
      locationSector: 'Neon Spire Upper Promenade',
      type: 'player_exploit',
      rarity: 'rare',
      bountyCreditsReward: 6000,
      timestamp: Date.now() - 14400000
    }
  ]);
  const [isLoadingRumors, setIsLoadingRumors] = useState(false);
  const [isBuyingRound, setIsBuyingRound] = useState(false);
  const [isTriggeringAmbient, setIsTriggeringAmbient] = useState(false);
  const [autoAmbientLife, setAutoAmbientLife] = useState(true);
  const [investigatedRumorIds, setInvestigatedRumorIds] = useState<string[]>([]);
  const [investigationResult, setInvestigationResult] = useState<{ title: string; rewardCredits: number; log: string } | null>(null);

  // Dice Mini-Game State
  const [diceWager, setDiceWager] = useState<number>(100);
  const [isRollingDice, setIsRollingDice] = useState(false);
  const [lastDiceResult, setLastDiceResult] = useState<{ player: number; ai: number; won: boolean; amount: number } | null>(null);

  // Jukebox State
  const [currentTrack, setCurrentTrack] = useState(CANTINA_JUKEBOX_SONGS[0]);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const musicOscillatorRef = useRef<any[]>([]);

  // Sound Synth Ambience
  const [ambienceEnabled, setAmbienceEnabled] = useState(false);

  // Character / Persona Context
  const [userProfile, setUserProfile] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Calculate current speaker identity
  const currentSpeakerName = activeCharacter?.name || userProfile?.displayName || auth.currentUser?.displayName || auth.currentUser?.email?.split('@')[0] || 'Visitor';
  const currentSpeakerFaction = activeCharacter?.faction || 'Independent';
  const currentSpeakerCredits = activeCharacter?.credits || 10000;
  
  // 1. Fetch User Profile
  useEffect(() => {
    if (!auth.currentUser) return;
    getDoc(doc(db, 'users', auth.currentUser.uid)).then(snap => {
      if (snap.exists()) {
        setUserProfile(snap.data());
      }
    });
  }, [auth.currentUser]);

  // 2. Real-time Firestore Listener for Public Cantina Messages
  useEffect(() => {
    const q = query(
      collection(db, 'cantina_messages'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as CantinaMessage));
      setMessages(msgs.reverse());
    });

    return () => unsub();
  }, []);

  // 3. Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiResponding]);

  // 4. Check active drink buff from localStorage
  useEffect(() => {
    const savedBuff = localStorage.getItem('cantina_active_buff');
    if (savedBuff) {
      try {
        const parsed = JSON.parse(savedBuff);
        if (parsed.expiresAt > Date.now()) {
          setActiveBuff(parsed);
        } else {
          localStorage.removeItem('cantina_active_buff');
        }
      } catch (e) {
        localStorage.removeItem('cantina_active_buff');
      }
    }
  }, []);

  // Audio Synthesizer for Cantina Juke Grooves
  const startJukeboxMelody = (songTitle: string) => {
    stopJukeboxMelody();
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      // Fun upbeat 8-bit / retro cantina groove notes
      const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 523.25, 440.00, 392.00];
      let step = 0;

      const interval = setInterval(() => {
        if (!audioContextRef.current) {
          clearInterval(interval);
          return;
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = step % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(notes[step % notes.length], ctx.currentTime);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);

        step++;
      }, 320);

      musicOscillatorRef.current.push(interval);
      setIsPlayingMusic(true);
      playTerminalSound('chime', 0.5);
    } catch (e) {
      console.log('Audio init failed:', e);
    }
  };

  const stopJukeboxMelody = () => {
    musicOscillatorRef.current.forEach(int => clearInterval(int));
    musicOscillatorRef.current = [];
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setIsPlayingMusic(false);
  };

  useEffect(() => {
    return () => {
      stopJukeboxMelody();
    };
  }, []);

  // 5. Living Cantina Ambient Life Background Timer
  /* Ambient Life Disabled */

  // Handler: Buy a Round for the House (100 Credits)
  const handleBuyRoundForHouse = async () => {
    if (!auth.currentUser) return;
    const roundCost = 100;
    if (activeCharacter && activeCharacter.credits < roundCost) {
      alert(`You need at least ${roundCost} credits to buy a round for the house!`);
      return;
    }

    setIsBuyingRound(true);
    playTerminalSound('click', 0.4);

    try {
      // 1. Deduct credits
      if (activeCharacter) {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(-roundCost)
        });
      }

      // 2. Post User's Toast in Feed
      await addDoc(collection(db, 'cantina_messages'), {
        userId: auth.currentUser.uid,
        senderName: currentSpeakerName,
        senderRole: 'patron',
        senderAvatar: activeCharacter?.imageUrl || userProfile?.photoURL || '',
        senderFaction: currentSpeakerFaction,
        senderTitle: `${activeCharacter ? `Lv.${activeCharacter.level}` : 'Visitor'}`,
        targetEntity: '@Public Room',
        text: `🍻 *Slams a pouch of ${roundCost} credits onto the bar counter* "Next round of Jhorian Ale & Spotchka is on me, spacers! Drink up!"`,
        type: 'action',
        createdAt: Date.now()
      });

      // 3. Bartender Cheers
      await addDoc(collection(db, 'cantina_messages'), {
        userId: 'ai_staff_wuher',
        senderName: 'Old Grizzle (Garrick-9)',
        senderRole: 'bartender',
        senderAvatar: CANTINA_STAFF_AND_PATRONS[0].avatarUrl,
        senderFaction: 'Cantina Staff',
        isAi: true,
        targetEntity: `@${currentSpeakerName}`,
        text: `*Rings the heavy brass bell with a resounding clang* "DRINKS ON THE HOUSE! Courtesy of ${currentSpeakerName}! Pour 'em high, Flo!"`,
        type: 'chat',
        createdAt: Date.now() + 600
      });

      // 4. Patron Celebrations
      await addDoc(collection(db, 'cantina_messages'), {
        userId: 'ai_patron_jax',
        senderName: 'Jax Correl',
        senderRole: 'smuggler',
        senderAvatar: CANTINA_STAFF_AND_PATRONS[5].avatarUrl,
        senderFaction: 'Outer Rim Spacer',
        isAi: true,
        targetEntity: `@${currentSpeakerName}`,
        text: `*Raises a frothing flagon and toasts* "To ${currentSpeakerName}! May your hyperlanes stay open and your pulse weapons never misfire!"`,
        type: 'chat',
        createdAt: Date.now() + 1200
      });

      // 5. Unlock High-Tier Rumor
      const newRumors = await fetchDynamicCantinaRumors(activeCharacter?.location || 'Solara Dune', currentSpeakerName, 'legendary');
      if (newRumors.length > 0) {
        setRumors(prev => [...newRumors, ...prev]);
        
        // Also post rumor in feed from informant
        await addDoc(collection(db, 'cantina_messages'), {
          userId: 'ai_patron_informant',
          senderName: newRumors[0].sourceNpc,
          senderRole: 'informant',
          senderAvatar: CANTINA_STAFF_AND_PATRONS[4].avatarUrl,
          senderFaction: 'Underworld Broker',
          isAi: true,
          targetEntity: `@${currentSpeakerName}`,
          text: `*Slides up to your stool, grateful for the drink, and whispers low* "For the generous round, friend: ${newRumors[0].rumorText}"`,
          type: 'rumor',
          createdAt: Date.now() + 2000
        });
      }

      playTerminalSound('chime', 0.8);
    } catch (e) {
      console.error('Error buying round:', e);
    } finally {
      setIsBuyingRound(false);
    }
  };

  // Handler: Order Bartender Whispers (50 Credits)
  const handleGatherRumors = async () => {
    setIsLoadingRumors(true);
    playTerminalSound('click', 0.3);

    try {
      const generated = await fetchDynamicCantinaRumors(activeCharacter?.location || 'Solara Dune', currentSpeakerName, 'rare');
      if (generated.length > 0) {
        setRumors(prev => [...generated, ...prev]);
      }
      playTerminalSound('chime', 0.5);
    } catch (e) {
      console.error('Error gathering rumors:', e);
    } finally {
      setIsLoadingRumors(false);
    }
  };

  // Handler: Trigger Instant Ambient Galaxy Chatter
  const handleTriggerLivingChatter = async () => {
    setIsTriggeringAmbient(true);
    playTerminalSound('holo', 0.4);
    await triggerCantinaAmbientLife(currentSpeakerName, activeCharacter?.location || 'Solara Dune Cantina');
    setIsTriggeringAmbient(false);
    playTerminalSound('chime', 0.4);
  };

  // Handler: Investigate Rumor Coordinates
  const handleInvestigateRumor = async (rumor: CantinaRumor) => {
    if (investigatedRumorIds.includes(rumor.id)) return;

    playTerminalSound('click', 0.3);
    const reward = rumor.bountyCreditsReward || 3500;

    if (activeCharacter) {
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(reward),
        xp: increment(250)
      });
    }

    setInvestigatedRumorIds(prev => [...prev, rumor.id]);
    setInvestigationResult({
      title: rumor.topic,
      rewardCredits: reward,
      log: `Successfully dispatched reconnaissance probe to ${rumor.locationSector}. Verified rumor validity and secured ${reward.toLocaleString()} Credits in salvage bounties and intel data.`
    });
    playTerminalSound('chime', 0.8);
  };

  // Handle Sending a Public Cantina Message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !auth.currentUser) return;

    const userText = inputText.trim();
    setInputText('');
    playTerminalSound('click', 0.3);

    const isAction = userText.startsWith('/me ');
    const cleanedText = isAction ? userText.substring(4) : userText;

    const newMsg: CantinaMessage = {
      userId: auth.currentUser.uid,
      userEmail: auth.currentUser.email || '',
      characterId: activeCharacter?.id || 'visitor',
      senderName: currentSpeakerName,
      senderRole: activeCharacter ? 'patron' : 'visitor',
      senderAvatar: activeCharacter?.imageUrl || userProfile?.photoURL || '',
      senderFaction: currentSpeakerFaction,
      senderTitle: `${activeCharacter ? `Lv.${activeCharacter.level}` : 'Visitor'}`,
      targetEntity: selectedTarget,
      text: cleanedText,
      type: isAction ? 'action' : 'chat',
      createdAt: Date.now()
    };

    // Save to Firestore so ALL users in the galaxy see it in real-time
    await addDoc(collection(db, 'cantina_messages'), newMsg);

    // If an AI staff member or patron was addressed, invoke Gemini AI response
    if (selectedTarget !== '@Public Room') {
      triggerAiCantinaResponse(userText, selectedTarget, newMsg);
    }
  };

  // Trigger Dynamic AI Cantina Persona Response
  const triggerAiCantinaResponse = async (userPrompt: string, targetTag: string, userMsg: CantinaMessage) => {
    setIsAiResponding(true);

    const persona = CANTINA_STAFF_AND_PATRONS.find(p => `@${p.name.split(' ')[0]}` === targetTag || `@${p.role}` === targetTag) 
      || CANTINA_STAFF_AND_PATRONS[0];

    try {
      const res = await fetch('/api/ai/cantina/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userPrompt,
          history: messages.slice(-6).map(m => ({ sender: m.senderName, text: m.text })),
          targetRole: persona.role,
          targetName: persona.name,
          characterName: currentSpeakerName,
          characterFaction: currentSpeakerFaction,
          level: activeCharacter?.level || 1,
          rpTier: activeCharacter?.rpTier || 'T-1',
          aiRoleplayIntensity: 'standard'
        })
      });

      const data = await res.json();
      const aiReply = data.response || data.reply || `${persona.greeting}`;

      // Post AI response to shared public Firestore collection
      const aiMsg: CantinaMessage = {
        userId: `ai_${persona.id}`,
        senderName: persona.name,
        senderRole: persona.role.toLowerCase().replace(' ', '_') as any,
        senderAvatar: persona.avatarUrl,
        senderFaction: 'Cantina Staff & Patrons',
        senderTitle: `${persona.species} • ${persona.role}`,
        isAi: true,
        targetEntity: `@${currentSpeakerName}`,
        text: aiReply,
        type: 'chat',
        createdAt: Date.now() + 500
      };

      await addDoc(collection(db, 'cantina_messages'), aiMsg);
      playTerminalSound('chime', 0.4);
    } catch (err) {
      console.error('AI Cantina error:', err);
    } finally {
      setIsAiResponding(false);
    }
  };

  // Handle Ordering a Drink
  const handleOrderDrink = async (drink: CantinaDrink) => {
    if (!auth.currentUser) return;
    if (activeCharacter && activeCharacter.credits < drink.price) {
      alert(`Insufficient credits! You need ${drink.price.toLocaleString()} credits for ${drink.name}.`);
      return;
    }

    // Deduct credits if character is active
    if (activeCharacter) {
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(-drink.price)
      });
    }

    // Apply Active Buff in local storage & HUD
    const buffData = {
      name: drink.name,
      title: drink.buff.title,
      expiresAt: Date.now() + drink.buff.durationMinutes * 60 * 1000,
      icon: drink.icon
    };
    localStorage.setItem('cantina_active_buff', JSON.stringify(buffData));
    setActiveBuff(buffData);
    playTerminalSound('chime', 0.6);

    // 1. Post User Order in Cantina Feed
    const orderMsg: CantinaMessage = {
      userId: auth.currentUser.uid,
      senderName: currentSpeakerName,
      senderRole: activeCharacter ? 'patron' : 'visitor',
      senderAvatar: activeCharacter?.imageUrl || userProfile?.photoURL || '',
      senderFaction: currentSpeakerFaction,
      senderTitle: `${activeCharacter ? `Lv.${activeCharacter.level}` : 'Visitor'}`,
      targetEntity: '@Waitress Flo',
      text: `*Signals the waitress synth-unit and places an order for a cold glass of ${drink.name} (${drink.price} CR).*`,
      type: 'drink_order',
      drinkOrdered: drink,
      createdAt: Date.now()
    };
    await addDoc(collection(db, 'cantina_messages'), orderMsg);

    // 2. Fetch Waiter Serving Response from Server
    try {
      const res = await fetch('/api/ai/cantina/order-drink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drinkName: drink.name,
          drinkPrice: drink.price,
          characterName: currentSpeakerName,
          characterFaction: currentSpeakerFaction,
          serverName: 'WA-7 "Flo"'
        })
      });
      const data = await res.json();
      
      const serverMsg: CantinaMessage = {
        userId: 'ai_staff_flo',
        senderName: 'WA-7 "Flo"',
        senderRole: 'waiter',
        senderAvatar: CANTINA_STAFF_AND_PATRONS[1].avatarUrl,
        senderFaction: 'Cantina Staff',
        senderTitle: 'Serving Synth-Unit • Waitress',
        isAi: true,
        targetEntity: `@${currentSpeakerName}`,
        text: data.servingText || `*Rolls up on her single wheel and slams down the ${drink.name}* Here you go, sugar! Enjoy the buzz.`,
        type: 'chat',
        createdAt: Date.now() + 600
      };
      await addDoc(collection(db, 'cantina_messages'), serverMsg);
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Dice / Sabacc Chance Cube Roll
  const handleRollDice = async () => {
    if (!auth.currentUser || isRollingDice) return;
    if (activeCharacter && activeCharacter.credits < diceWager) {
      alert(`You do not have ${diceWager.toLocaleString()} credits to place this wager!`);
      return;
    }

    setIsRollingDice(true);
    playTerminalSound('click', 0.5);

    setTimeout(async () => {
      const playerRoll = Math.floor(Math.random() * 12) + 1;
      const voloRoll = Math.floor(Math.random() * 12) + 1;
      const playerWon = playerRoll > voloRoll;
      const isTie = playerRoll === voloRoll;

      const payout = isTie ? 0 : playerWon ? diceWager : -diceWager;

      if (activeCharacter && payout !== 0) {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(payout)
        });
      }

      setLastDiceResult({
        player: playerRoll,
        ai: voloRoll,
        won: playerWon,
        amount: Math.abs(payout)
      });

      const outcomeString = isTie
        ? `*Tosses the golden chance cubes onto the felt! Result: [${playerRoll} vs ${voloRoll}]. It's a Starfall stalemate! Wagers returned.*`
        : playerWon
        ? `*Tosses the golden chance cubes onto the felt! Result: [${playerRoll} vs ${voloRoll}]. ${currentSpeakerName} wins ${diceWager.toLocaleString()} credits from Volo!*`
        : `*Tosses the golden chance cubes onto the felt! Result: [${playerRoll} vs ${voloRoll}]. Volo scoops the ${diceWager.toLocaleString()} credit pot with a smirk!*`;

      const diceMsg: CantinaMessage = {
        userId: auth.currentUser!.uid,
        senderName: currentSpeakerName,
        senderRole: 'gambler',
        senderAvatar: activeCharacter?.imageUrl || userProfile?.photoURL || '',
        senderFaction: currentSpeakerFaction,
        targetEntity: '@Volo the Bold',
        text: outcomeString,
        type: 'dice_game',
        diceRoll: {
          playerRoll,
          aiRoll: voloRoll,
          wager: diceWager,
          outcomeText: outcomeString
        },
        createdAt: Date.now()
      };
      await addDoc(collection(db, 'cantina_messages'), diceMsg);

      // Volo AI Reaction
      const voloReaction = isTie 
        ? `*Squints at the cubes* "A standoff! The house holds the pot. Roll again if your hands aren't shaking!"`
        : playerWon
        ? `*Curses in Vossian and tosses a pouch of credits* "Lucky roll, spacer! Don't let it go to your head."`
        : `*Chuckles and sweeps the credits across the table* "The dice always favor the bold, my friend. Better luck next hand!"`;

      const voloMsg: CantinaMessage = {
        userId: 'ai_patron_volo',
        senderName: 'Volo the Bold',
        senderRole: 'gambler',
        senderAvatar: CANTINA_STAFF_AND_PATRONS[3].avatarUrl,
        senderFaction: 'Cantina Patrons',
        senderTitle: "Kaelorian Card Shark",
        isAi: true,
        targetEntity: `@${currentSpeakerName}`,
        text: voloReaction,
        type: 'chat',
        createdAt: Date.now() + 600
      };
      await addDoc(collection(db, 'cantina_messages'), voloMsg);

      setIsRollingDice(false);
      playTerminalSound(playerWon ? 'power' : 'warning', 0.6);
    }, 800);
  };

  // Quick Cantina Social Actions
  const handleQuickAction = async (actionType: 'round_for_house' | 'rumor' | 'brawl' | 'tip_band') => {
    if (!auth.currentUser) return;

    if (actionType === 'round_for_house') {
      const cost = 1000;
      if (activeCharacter && activeCharacter.credits < cost) {
        alert('You need 1,000 credits to buy a round for the entire room!');
        return;
      }
      if (activeCharacter) {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(-cost)
        });
      }
      await addDoc(collection(db, 'cantina_messages'), {
        userId: auth.currentUser.uid,
        senderName: currentSpeakerName,
        senderRole: 'patron',
        senderAvatar: activeCharacter?.imageUrl || userProfile?.photoURL || '',
        senderFaction: currentSpeakerFaction,
        text: `🍻 *Slams a heavy credit pouch onto the counter* "BARTENDER! A round of Valkor Reserve and Sorgan Spotchka for every soul in the house!"`,
        type: 'action',
        createdAt: Date.now()
      });
      // Bartender cheers
      await addDoc(collection(db, 'cantina_messages'), {
        userId: 'ai_staff_wuher',
        senderName: 'Old Grizzle (Garrick-9)',
        senderRole: 'bartender',
        senderAvatar: CANTINA_STAFF_AND_PATRONS[0].avatarUrl,
        isAi: true,
        text: `*Rings the brass cantina bell with a loud clang* "You heard the commander! Drinks up on ${currentSpeakerName}'s tab! May your hyperdrives never stall!"`,
        type: 'chat',
        createdAt: Date.now() + 500
      });
      playTerminalSound('chime', 0.8);
    } else if (actionType === 'brawl') {
      await addDoc(collection(db, 'cantina_messages'), {
        userId: auth.currentUser.uid,
        senderName: currentSpeakerName,
        senderRole: 'patron',
        senderAvatar: activeCharacter?.imageUrl || userProfile?.photoURL || '',
        senderFaction: currentSpeakerFaction,
        text: `🥊 *Kicks over an empty booth stool and throws a thunderous stun punch at a rowdy Aqualish patron! Glasses shatter across the floor!*`,
        type: 'brawl',
        createdAt: Date.now()
      });
      // Bartender warning
      await addDoc(collection(db, 'cantina_messages'), {
        userId: 'ai_staff_wuher',
        senderName: 'Old Grizzle (Garrick-9)',
        senderRole: 'bartender',
        senderAvatar: CANTINA_STAFF_AND_PATRONS[0].avatarUrl,
        isAi: true,
        text: `*Racks a double-barrel stun carbine from beneath the bar* "HEY! Take the fistfights into the alleyway or I'll have the bouncer synth-units feed you to the Abyssal Maw!"`,
        type: 'action',
        createdAt: Date.now() + 500
      });
      playTerminalSound('warning', 0.7);
    } else if (actionType === 'tip_band') {
      if (activeCharacter) {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(-50)
        });
      }
      await addDoc(collection(db, 'cantina_messages'), {
        userId: auth.currentUser.uid,
        senderName: currentSpeakerName,
        senderRole: 'patron',
        senderAvatar: activeCharacter?.imageUrl || userProfile?.photoURL || '',
        senderFaction: currentSpeakerFaction,
        text: `🎺 *Tosses a 50 credit chip into Doik'al's horn case on the stage* "Keep the Nebula Jazz rhythm flowing, maestro!"`,
        type: 'action',
        createdAt: Date.now()
      });
      await addDoc(collection(db, 'cantina_messages'), {
        userId: 'ai_patron_doikal',
        senderName: "Doik'al the Wailer",
        senderRole: 'musician',
        senderAvatar: CANTINA_STAFF_AND_PATRONS[6].avatarUrl,
        isAi: true,
        text: `*Blows a vibrant, cheerful high trill on his Kloo horn and nods* "Much appreciated, traveler! This next riff goes out to the spacers in the corner!"`,
        type: 'chat',
        createdAt: Date.now() + 500
      });
      playTerminalSound('chime', 0.6);
    } else if (actionType === 'rumor') {
      const rumor = CANTINA_RUMORS_POOL[Math.floor(Math.random() * CANTINA_RUMORS_POOL.length)];
      await addDoc(collection(db, 'cantina_messages'), {
        userId: 'ai_patron_jax',
        senderName: 'Jax Correl',
        senderRole: 'smuggler',
        senderAvatar: CANTINA_STAFF_AND_PATRONS[5].avatarUrl,
        isAi: true,
        text: `*Leans in close and lowers his voice* "${rumor}"`,
        type: 'rumor',
        createdAt: Date.now()
      });
      playTerminalSound('holo', 0.5);
    }
  };

  return (
    <div className="pt-20 px-3 sm:px-6 max-w-7xl mx-auto min-h-screen pb-16 space-y-4">
      {/* Header Banner: Underworld Cantina Public Hub */}
      <div className="bg-gradient-to-r from-amber-950/80 via-slate-900/90 to-amber-950/80 border border-amber-500/40 rounded-xl p-4 sm:p-5 shadow-2xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-400 shadow-inner">
                <Beer size={22} className="animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-amber-300 tracking-wider uppercase font-mono flex items-center gap-2">
                  The Outer-Rim Underworld Cantina
                </h1>
                <p className="text-[11px] sm:text-xs text-amber-200/70 font-mono tracking-widest uppercase">
                  Galactic Public Concourse • Real-Time Shared AI Staff & Patrons
                </p>
              </div>
            </div>
          </div>

          {/* Visitor / Character Status Badge */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Active Character Selector */}
            <div className="flex items-center gap-2 bg-black/60 border border-amber-500/30 px-3 py-1.5 rounded-lg">
              <span className="text-[10px] uppercase font-bold text-amber-400 font-mono">Speaker:</span>
              <select
                value={activeCharacter?.id || 'visitor'}
                onChange={(e) => {
                  if (e.target.value === 'visitor') {
                    // Stay as visitor
                  } else {
                    setActiveCharacterId(e.target.value);
                  }
                }}
                className="bg-transparent text-xs font-mono font-bold text-white uppercase outline-none cursor-pointer"
              >
                {characters.map(c => (
                  <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                    {c.name} ({c.faction}) - {c.credits.toLocaleString()} CR
                  </option>
                ))}
                <option value="visitor" className="bg-slate-900 text-amber-300">
                  {userProfile?.displayName || 'OOC Visitor'} (Guest Patron)
                </option>
              </select>
            </div>

            {/* Active Drink Buff Indicator */}
            {activeBuff && (
              <div className="flex items-center gap-2 bg-cyan-950/80 border border-cyan-400/50 px-3 py-1.5 rounded-lg text-cyan-300 text-xs font-mono animate-pulse">
                <span>{activeBuff.icon}</span>
                <div className="flex flex-col text-[10px] leading-tight">
                  <span className="font-bold">{activeBuff.title}</span>
                  <span className="text-cyan-400/70 text-[9px]">Buff Active</span>
                </div>
              </div>
            )}

            {/* Jukebox Audio Toggle */}
            <button
              onClick={() => {
                if (isPlayingMusic) {
                  stopJukeboxMelody();
                } else {
                  startJukeboxMelody(currentTrack.title);
                }
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                isPlayingMusic 
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 animate-pulse' 
                  : 'bg-black/40 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title="Toggle Cantina Jukebox Ambient Melody"
            >
              {isPlayingMusic ? <Volume2 size={14} className="text-amber-400" /> : <VolumeX size={14} />}
              <span className="hidden sm:inline">Jukebox {isPlayingMusic ? 'Playing' : 'Off'}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-amber-500/20 overflow-x-auto custom-scrollbar">
          {[
            { id: 'lounge', label: 'Public Cantina Floor', icon: MessageSquare },
            { id: 'rumors', label: 'Rumor Mill & Whispers', icon: Radio },
            { id: 'bar_menu', label: 'Drink Menu & Buffs', icon: Wine },
            { id: 'dice_table', label: 'Starfall & Dice Table', icon: Dices },
            { id: 'jukebox', label: 'Jukebox & Holo-Band', icon: Music },
            { id: 'patrons', label: 'Present AI Staff & Patrons', icon: Users }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  playTerminalSound('click', 0.2);
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500 text-black shadow-lg font-black'
                    : 'bg-black/40 text-amber-200/80 hover:text-amber-100 hover:bg-black/60 border border-amber-500/20'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {tab.id === 'rumors' && rumors.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[9px] font-black">
                    {rumors.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: MAIN PUBLIC CANTONA CHAT & INTERACTION LOUNGE */}
      {activeTab === 'lounge' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Main Public Realtime Chat Feed */}
          <div className="lg:col-span-3 bg-slate-950/90 border border-amber-500/30 rounded-xl flex flex-col h-[650px] shadow-2xl overflow-hidden backdrop-blur-md">
            {/* Lounge Header */}
            <div className="px-4 py-2.5 bg-gradient-to-r from-amber-950/60 to-slate-900 border-b border-amber-500/20 flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-300">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                <span>LIVE GALAXY CANTONA FREQUENCY</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBuyRoundForHouse}
                  disabled={isBuyingRound}
                  className="px-2.5 py-1 rounded bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-amber-950/40 cursor-pointer disabled:opacity-50"
                  title="Buy a Round for the entire cantina (100 CR) to cheer patrons and unlock rare rumors"
                >
                  <Beer size={12} className="animate-bounce" />
                  <span>{isBuyingRound ? 'Pouring...' : 'Buy Round (100 CR)'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleTriggerLivingChatter}
                  disabled={isTriggeringAmbient}
                  className="px-2.5 py-1 rounded bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  title="Pulse spontaneous in-universe patron conversation"
                >
                  <Radio size={12} className={isTriggeringAmbient ? 'animate-spin' : 'animate-pulse'} />
                  <span>{isTriggeringAmbient ? 'Simulating...' : 'Pulse Life'}</span>
                </button>
                <div className="text-[10px] font-mono text-slate-400">
                  {messages.length} msgs
                </div>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2">
                  <Beer size={36} className="text-amber-500/30 animate-bounce" />
                  <p className="text-xs font-mono uppercase tracking-widest text-slate-400">The cantina doors slide open...</p>
                  <p className="text-[11px] text-slate-500 max-w-sm">Order a drink, talk with the bartender, challenge patrons to dice, or chat with spacers from across the galaxy.</p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isCurrentUser = msg.userId === auth.currentUser?.uid;
                  const isAi = msg.isAi;
                  
                  return (
                    <div 
                      key={msg.id || idx} 
                      className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'} transition-all`}
                    >
                      <div className={`max-w-[90%] sm:max-w-[80%] rounded-xl p-3.5 border shadow-md ${
                        isCurrentUser
                          ? 'bg-amber-950/40 border-amber-500/60 text-amber-100'
                          : isAi
                          ? 'bg-slate-900/90 border-cyan-500/40 text-cyan-100'
                          : 'bg-slate-900/70 border-slate-700 text-slate-200'
                      }`}>
                        {/* Header Sender Info */}
                        <div className="flex items-center justify-between gap-3 text-[10px] font-mono font-bold uppercase tracking-wider mb-1.5 opacity-90 border-b border-white/10 pb-1">
                          <div className="flex items-center gap-1.5">
                            {isAi ? (
                              <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[9px]">
                                AI NPC
                              </span>
                            ) : null}
                            <span className={isCurrentUser ? 'text-amber-300' : isAi ? 'text-cyan-300 font-bold' : 'text-slate-300'}>
                              {msg.senderName}
                            </span>
                            {msg.senderFaction && (
                              <span className="text-[9px] text-slate-400 font-normal">
                                • {msg.senderFaction}
                              </span>
                            )}
                          </div>
                          {msg.targetEntity && msg.targetEntity !== '@Public Room' && (
                            <span className="text-[9px] text-amber-400/80 bg-black/40 px-1.5 py-0.5 rounded">
                              to {msg.targetEntity}
                            </span>
                          )}
                        </div>

                        {/* Content text / Action formatting */}
                        {msg.type === 'action' || msg.type === 'brawl' ? (
                          <div className="text-xs sm:text-sm font-sans italic text-amber-200/90 leading-relaxed">
                            {msg.text}
                          </div>
                        ) : msg.type === 'drink_order' ? (
                          <div className="space-y-1">
                            <div className="text-xs sm:text-sm font-sans italic text-amber-200/90 leading-relaxed">
                              {msg.text}
                            </div>
                            {msg.drinkOrdered && (
                              <div className="mt-2 p-2 rounded bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-xs text-amber-300 font-mono">
                                <span className="text-base">{msg.drinkOrdered.icon}</span>
                                <div>
                                  <div className="font-bold">{msg.drinkOrdered.name}</div>
                                  <div className="text-[10px] text-amber-200/70">{msg.drinkOrdered.buff.title}</div>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : msg.type === 'dice_game' ? (
                          <div className="space-y-1">
                            <div className="text-xs sm:text-sm font-mono text-amber-300 bg-black/40 p-2 rounded border border-amber-500/20">
                              🎲 {msg.text}
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs sm:text-sm font-sans leading-relaxed whitespace-pre-wrap">
                            {msg.text}
                          </div>
                        )}

                        <div className="text-[9px] font-mono text-slate-500 text-right mt-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {isAiResponding && (
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-500/30 p-2.5 rounded-lg w-fit animate-pulse">
                  <Bot size={14} className="animate-spin" />
                  <span>AI Staff / Patron is responding...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Action Bar */}
            <div className="p-2 bg-black/60 border-t border-amber-500/20 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase text-amber-400 font-bold px-2">Quick Actions:</span>
              <button
                onClick={() => handleQuickAction('round_for_house')}
                className="text-[10px] font-mono bg-amber-500/20 hover:bg-amber-500/40 border border-amber-500/40 text-amber-300 px-2 py-1 rounded transition-colors flex items-center gap-1"
                title="Buy a round for the entire cantina (1,000 CR)"
              >
                <Beer size={11} /> Round for House
              </button>
              <button
                onClick={() => handleQuickAction('brawl')}
                className="text-[10px] font-mono bg-red-500/20 hover:bg-red-500/40 border border-red-500/40 text-red-300 px-2 py-1 rounded transition-colors flex items-center gap-1"
                title="Throw a punch and start a cantina brawl"
              >
                <Zap size={11} /> Start Brawl
              </button>
              <button
                onClick={() => handleQuickAction('tip_band')}
                className="text-[10px] font-mono bg-purple-500/20 hover:bg-purple-500/40 border border-purple-500/40 text-purple-300 px-2 py-1 rounded transition-colors flex items-center gap-1"
                title="Tip the Bith Nebula Jazz Band (50 CR)"
              >
                <Music size={11} /> Tip Band
              </button>
              <button
                onClick={() => handleQuickAction('rumor')}
                className="text-[10px] font-mono bg-cyan-500/20 hover:bg-cyan-500/40 border border-cyan-500/40 text-cyan-300 px-2 py-1 rounded transition-colors flex items-center gap-1"
                title="Listen for underworld smuggling rumors"
              >
                <Eye size={11} /> Hear Rumor
              </button>
            </div>

            {/* Message Input & Target Selector */}
            <form onSubmit={handleSendMessage} className="p-3 bg-slate-900 border-t border-amber-500/30 flex flex-col gap-2">
              <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold shrink-0">Address:</span>
                {[
                  '@Bartender',
                  '@Waitress Flo',
                  '@Gimlet',
                  '@Volo the Bold',
                  '@Karrk Hunter',
                  '@Jax Smuggler',
                  '@Doikal Musician',
                  '@Public Room'
                ].map(target => (
                  <button
                    key={target}
                    type="button"
                    onClick={() => {
                      setSelectedTarget(target);
                      playTerminalSound('click', 0.2);
                    }}
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border transition-all shrink-0 ${
                      selectedTarget === target
                        ? 'bg-amber-500 text-black border-amber-400 font-bold'
                        : 'bg-black/40 text-slate-300 border-slate-700 hover:border-amber-500/40'
                    }`}
                  >
                    {target}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder={`Speak in cantina or address ${selectedTarget}... (/me for actions)`}
                  className="flex-1 bg-black/60 border border-slate-700 focus:border-amber-500 px-3.5 py-2 text-xs sm:text-sm font-mono text-white rounded-lg outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="bg-amber-500 hover:bg-amber-400 text-black font-black font-mono px-5 py-2 rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer text-xs uppercase"
                >
                  <span>Send</span>
                  <Send size={13} />
                </button>
              </div>
            </form>
          </div>

          {/* Right Sidebar: Cantina Atmosphere & Quick Persona Cards */}
          <div className="space-y-4">
            {/* Who is Present in the Cantina */}
            <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-4 shadow-xl backdrop-blur-md space-y-3">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                <h3 className="text-xs font-mono font-bold uppercase text-amber-300 flex items-center gap-1.5">
                  <Users size={14} /> Cantina Staff & Patrons
                </h3>
                <span className="text-[10px] font-mono bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded border border-green-500/40">
                  Active
                </span>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
                {CANTINA_STAFF_AND_PATRONS.map(persona => (
                  <div 
                    key={persona.id}
                    onClick={() => {
                      setSelectedTarget(`@${persona.name.split(' ')[0]}`);
                      playTerminalSound('click', 0.2);
                    }}
                    className="p-2 rounded-lg bg-black/40 border border-slate-800 hover:border-amber-500/50 transition-all cursor-pointer group flex items-center gap-2.5"
                  >
                    <img 
                      src={(persona.avatarUrl) || undefined} 
                      alt={persona.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-amber-500/40 group-hover:scale-105 transition-transform" 
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold text-white group-hover:text-amber-300 truncate">
                          {persona.name}
                        </span>
                        <span className="text-[9px] font-mono text-amber-400/80 bg-amber-500/10 px-1 rounded">
                          {persona.role}
                        </span>
                      </div>
                      <p className="text-[9px] font-sans text-slate-400 truncate">
                        {persona.currentStatus}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Cantina Info Card */}
            <div className="bg-slate-950/90 border border-amber-500/20 rounded-xl p-4 shadow-xl text-xs font-mono space-y-2">
              <div className="text-amber-300 font-bold flex items-center gap-1.5">
                <Info size={13} /> Cantina Rules
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                1. Pulse Weapons remain holstered at all times.<br />
                2. Real-time chat is broadcast publicly to all visitors.<br />
                3. Drinks provide active duration buffs for roleplay, engineering, and galactic travel.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB: CANTINA WHISPERS & DYNAMIC NPC RUMOR NETWORK */}
      {activeTab === 'rumors' && (
        <div className="space-y-4">
          <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-500/20 pb-4 mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold font-mono text-amber-300 uppercase flex items-center gap-2">
                  <Radio className="text-amber-400 animate-pulse" /> Cantina Whispers & Galactic Rumor Mill
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  Eavesdrop on spacers, smugglers, and bartenders sharing localized intel, commodity spikes, and derelict fleet coordinates.
                </p>
              </div>
              
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleBuyRoundForHouse}
                  disabled={isBuyingRound}
                  className="px-3 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black text-xs font-mono font-black uppercase rounded-lg transition-all flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50"
                >
                  <Beer size={14} className="animate-bounce" />
                  <span>{isBuyingRound ? 'Pouring Rounds...' : 'Buy Round for House (100 CR)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleGatherRumors}
                  disabled={isLoadingRumors}
                  className="px-3 py-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-400/50 text-cyan-300 text-xs font-mono font-bold uppercase rounded-lg transition-all flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
                >
                  <Sparkles size={14} className={isLoadingRumors ? 'animate-spin' : ''} />
                  <span>{isLoadingRumors ? 'Eavesdropping...' : 'Seek Fresh Rumors (50 CR)'}</span>
                </button>
              </div>
            </div>

            {/* Rumor Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rumors.map((rumor) => {
                const isInvestigated = investigatedRumorIds.includes(rumor.id);
                return (
                  <div
                    key={rumor.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between space-y-3 transition-all ${
                      isInvestigated 
                        ? 'bg-slate-900/40 border-slate-800 opacity-80' 
                        : rumor.rarity === 'legendary'
                        ? 'bg-amber-950/40 border-amber-400/60 shadow-lg shadow-amber-950/40'
                        : rumor.rarity === 'rare'
                        ? 'bg-purple-950/30 border-purple-400/50 shadow-md'
                        : 'bg-black/50 border-slate-800 hover:border-amber-500/40'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase tracking-wider ${
                          rumor.rarity === 'legendary'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-400'
                            : rumor.rarity === 'rare'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-400'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}>
                          {rumor.rarity || 'Rumor'}
                        </span>
                        <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400">
                          <Compass size={11} />
                          <span className="truncate max-w-[140px]">{rumor.locationSector}</span>
                        </div>
                      </div>

                      <h3 className="text-sm font-mono font-bold text-white leading-snug">
                        {rumor.topic}
                      </h3>

                      <div className="p-2.5 rounded-lg bg-black/60 border border-slate-800/80 text-xs font-sans italic text-amber-200/90 leading-relaxed">
                        "{rumor.rumorText}"
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-1">
                        <span>Source: <strong className="text-slate-300">{rumor.sourceNpc}</strong></span>
                        <span className="text-amber-400 font-bold">+{rumor.bountyCreditsReward?.toLocaleString() || '3,500'} CR</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isInvestigated}
                      onClick={() => handleInvestigateRumor(rumor)}
                      className={`w-full py-2 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5 ${
                        isInvestigated
                          ? 'bg-slate-800 text-green-400 border border-green-500/40 cursor-default'
                          : 'bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/40 cursor-pointer shadow-md'
                      }`}
                    >
                      {isInvestigated ? (
                        <>
                          <span>✓ Coordinates Recon Completed</span>
                        </>
                      ) : (
                        <>
                          <Compass size={13} />
                          <span>Investigate Sector (+{rumor.bountyCreditsReward?.toLocaleString() || '3,500'} CR)</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Investigation Modal Result */}
      {investigationResult && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-400/60 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
              <div className="flex items-center gap-2 text-cyan-300 font-mono font-bold text-sm uppercase">
                <Compass className="animate-spin text-cyan-400" size={16} />
                <span>Sector Recon Transmission</span>
              </div>
              <button 
                onClick={() => setInvestigationResult(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-mono font-bold text-white">
                {investigationResult.title}
              </h3>
              <p className="text-xs text-slate-300 font-sans leading-relaxed bg-black/60 border border-slate-800 p-3 rounded-lg">
                {investigationResult.log}
              </p>
              <div className="p-3 bg-amber-500/10 border border-amber-500/40 rounded-lg flex items-center justify-between text-xs font-mono">
                <span className="text-amber-200">Intelligence Reward:</span>
                <span className="text-amber-400 font-black text-sm">+{investigationResult.rewardCredits.toLocaleString()} Credits</span>
              </div>
            </div>

            <button
              onClick={() => setInvestigationResult(null)}
              className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-black text-xs uppercase rounded-lg transition-all"
            >
              Acknowledge Recon Data
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: DRINK MENU & EXOTIC BUFFS */}
      {activeTab === 'bar_menu' && (
        <div className="space-y-4">
          <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-amber-500/20 pb-4 mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold font-mono text-amber-300 uppercase flex items-center gap-2">
                  <Wine className="text-amber-400" /> Outer-Rim Distillery & Drink Menu
                </h2>
                <p className="text-xs text-slate-400 font-mono">
                  Authentic beverages served fresh by WA-7 "Flo" and Bartender Garrick.
                </p>
              </div>
              <div className="text-xs font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                <Coins size={14} />
                <span>Your Credits: {currentSpeakerCredits.toLocaleString()} CR</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CANTINA_DRINKS.map(drink => (
                <div 
                  key={drink.id}
                  className="bg-black/50 border border-slate-800 hover:border-amber-500/60 rounded-xl p-4 flex flex-col justify-between transition-all hover:shadow-lg space-y-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{drink.icon}</span>
                        <div>
                          <h3 className="text-sm font-bold font-mono text-white">{drink.name}</h3>
                          <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                            drink.potency === 'Lethal' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                            drink.potency === 'Strong' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
                            drink.potency === 'Exotic' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40' :
                            'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                          }`}>
                            {drink.potency} Potency
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-amber-400 bg-black/60 px-2 py-1 rounded border border-amber-500/30">
                        {drink.price} CR
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 font-sans mt-2.5 leading-relaxed">
                      {drink.description}
                    </p>

                    {/* Buff Description */}
                    <div className="mt-3 p-2 rounded bg-cyan-950/30 border border-cyan-500/30 text-[11px] font-mono text-cyan-300 space-y-0.5">
                      <div className="font-bold flex items-center gap-1">
                        <Zap size={11} /> {drink.buff.title} ({drink.buff.durationMinutes}m)
                      </div>
                      <div className="text-[10px] text-cyan-200/80">{drink.buff.description}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOrderDrink(drink)}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-black font-black font-mono py-2 rounded-lg text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Beer size={13} />
                    <span>Order Drink ({drink.price} CR)</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HIGH-STAKES SABACC & DICE TABLE */}
      {activeTab === 'dice_table' && (
        <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-mono text-amber-300 uppercase flex items-center gap-2">
                <Dices className="text-amber-400" /> High-Stakes Starfall & Chance Cube Felt
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Hosted by Volo the Bold in Booth 4. Challenge the Kaelorian card shark with credit bets!
              </p>
            </div>
            <div className="text-xs font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <Coins size={14} />
              <span>Available Credits: {currentSpeakerCredits.toLocaleString()} CR</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Table Visualization */}
            <div className="bg-gradient-to-b from-green-950/40 via-emerald-950/30 to-black/80 border-2 border-emerald-500/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4 shadow-inner">
              <div className="text-xs font-mono uppercase text-emerald-400 tracking-widest font-bold">
                Galactic Starfall Table • 2d6 Chance Cubes
              </div>

              <div className="flex items-center justify-center gap-8 my-3">
                {/* Player Roll Display */}
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11px] font-mono text-amber-300 font-bold">{currentSpeakerName}</span>
                  <div className={`w-16 h-16 rounded-xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-2xl font-black text-amber-300 shadow-lg ${isRollingDice ? 'animate-spin' : ''}`}>
                    {lastDiceResult ? lastDiceResult.player : '?'}
                  </div>
                </div>

                <span className="text-xl font-black text-slate-500 font-mono">VS</span>

                {/* Volo Roll Display */}
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11px] font-mono text-cyan-300 font-bold">Volo the Bold</span>
                  <div className={`w-16 h-16 rounded-xl bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-2xl font-black text-cyan-300 shadow-lg ${isRollingDice ? 'animate-spin' : ''}`}>
                    {lastDiceResult ? lastDiceResult.ai : '?'}
                  </div>
                </div>
              </div>

              {lastDiceResult && (
                <div className={`p-3 rounded-lg border text-xs font-mono font-bold ${
                  lastDiceResult.won 
                    ? 'bg-green-500/20 border-green-500/50 text-green-300' 
                    : 'bg-red-500/20 border-red-500/50 text-red-300'
                }`}>
                  {lastDiceResult.won ? `🎉 VICTORY! You won ${lastDiceResult.amount.toLocaleString()} credits!` : `💀 LOSS! Volo took ${lastDiceResult.amount.toLocaleString()} credits!`}
                </div>
              )}
            </div>

            {/* Wager Controls */}
            <div className="space-y-4 bg-black/40 border border-slate-800 p-5 rounded-xl">
              <h3 className="text-sm font-mono font-bold text-white uppercase">Set Your Wager</h3>
              
              <div className="grid grid-cols-4 gap-2">
                {[50, 100, 500, 1000, 2500, 5000].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setDiceWager(val);
                      playTerminalSound('click', 0.2);
                    }}
                    className={`py-2 rounded text-xs font-mono font-bold border transition-all ${
                      diceWager === val 
                        ? 'bg-amber-500 text-black border-amber-400' 
                        : 'bg-black/60 text-slate-300 border-slate-700 hover:border-amber-500/40'
                    }`}
                  >
                    {val} CR
                  </button>
                ))}
              </div>

              <button
                onClick={handleRollDice}
                disabled={isRollingDice}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black font-mono rounded-lg text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer"
              >
                <Dices size={18} />
                <span>{isRollingDice ? 'Rolling Cubes...' : `Toss Chance Cubes (${diceWager.toLocaleString()} CR)`}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: JUKEBOX & BITH HOLO-BAND */}
      {activeTab === 'jukebox' && (
        <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/20 pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-mono text-amber-300 uppercase flex items-center gap-2">
                <Music className="text-amber-400" /> Holo-Stage & Cantina Jukebox
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Spin iconic Nebula Jazz tunes by Figrin D'an and outer-rim darkwave artists.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CANTINA_JUKEBOX_SONGS.map(song => (
              <div 
                key={song.id}
                className={`p-4 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                  currentTrack.id === song.id && isPlayingMusic
                    ? 'bg-amber-950/50 border-amber-400 shadow-lg'
                    : 'bg-black/40 border-slate-800 hover:border-amber-500/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    currentTrack.id === song.id && isPlayingMusic
                      ? 'bg-amber-500 text-black animate-pulse'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    <Music size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-mono font-bold text-white">{song.title}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">{song.artist} • {song.genre} ({song.duration})</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCurrentTrack(song);
                    startJukeboxMelody(song.title);
                  }}
                  className="px-3 py-1.5 rounded bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/40 text-xs font-mono font-bold uppercase transition-all"
                >
                  Play
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PATRONS & STAFF DIRECTORY */}
      {activeTab === 'patrons' && (
        <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-5 shadow-2xl backdrop-blur-md space-y-4">
          <div className="border-b border-amber-500/20 pb-3">
            <h2 className="text-lg font-mono font-bold text-amber-300 uppercase flex items-center gap-2">
              <Users className="text-amber-400" /> Cantina Staff, Synth-Units & Regulars
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Meet the lively characters populating the room. Address them directly in the chat!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CANTINA_STAFF_AND_PATRONS.map(persona => (
              <div 
                key={persona.id}
                className="bg-black/50 border border-slate-800 rounded-xl p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <img 
                      src={(persona.avatarUrl) || undefined} 
                      alt={persona.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border-2 border-amber-500/40" 
                    />
                    <div>
                      <h3 className="text-sm font-mono font-bold text-white">{persona.name}</h3>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-400">
                        <span>{persona.role}</span>
                        <span>•</span>
                        <span className="text-slate-400">{persona.species}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    {persona.personality}
                  </p>

                  <div className="p-2 rounded bg-black/60 border border-slate-800 text-[11px] font-mono text-amber-200/80 italic">
                    "{persona.greeting}"
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedTarget(`@${persona.name.split(' ')[0]}`);
                    setActiveTab('lounge');
                    playTerminalSound('click', 0.2);
                  }}
                  className="w-full py-2 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/40 rounded-lg text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-1.5"
                >
                  <MessageSquare size={13} />
                  <span>Talk to {persona.name.split(' ')[0]}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
