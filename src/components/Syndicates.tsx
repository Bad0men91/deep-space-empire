import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { 
  collection, 
  query, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  addDoc, 
  deleteDoc, 
  where, 
  onSnapshot, 
  increment,
  orderBy
} from 'firebase/firestore';
import { 
  Syndicate, 
  SyndicateMember, 
  SyndicateJoinRequest, 
  SyndicateAdventure, 
  Character 
} from '../types';
import { 
  Users, 
  Shield, 
  MessageSquare, 
  Plus, 
  Check, 
  Crosshair, 
  Crown, 
  Gift, 
  FileText, 
  Send, 
  LogOut, 
  UserPlus, 
  Coins, 
  Award, 
  Compass, 
  Sparkles, 
  ChevronRight, 
  X, 
  AlertTriangle, 
  RefreshCw, 
  Star, 
  Info, 
  Skull, 
  Zap, 
  ShieldCheck, 
  Flame,
  Clock,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTerminalSfx, playTerminalSound } from '../lib/terminalAudio';

const DEFAULT_OPERATIONS = [
  { id: 'smuggle_spice', name: 'Smuggle Spice to Valkor', cost: 5000, reward: 14000, risk: 35, type: 'Smuggling' },
  { id: 'bounty_hunting', name: 'Hunt Imperial Void Hunter Squad', cost: 15000, reward: 45000, risk: 65, type: 'Bounty' },
  { id: 'raid_convoy', name: 'Raid Forge-Ring Drive Yards Convoy', cost: 10000, reward: 38000, risk: 70, type: 'Raid' },
  { id: 'assassination_senator', name: 'Infiltrate Aethelgard Prime High Tower', cost: 25000, reward: 85000, risk: 80, type: 'Heist' },
  { id: 'data_heist', name: 'Slice Gilded Spire Banking Relay', cost: 8000, reward: 26000, risk: 55, type: 'Slicing' },
  { id: 'free_prisoners', name: 'Jailbreak Vortex Maw Spice Miners', cost: 35000, reward: 115000, risk: 90, type: 'Rescue' }
];

const PRESET_ADVENTURES = [
  {
    title: 'Rift Run Co-op Blockade Run',
    destination: 'Vortex Maw Asteroid Belt',
    threatLevel: 'Moderate' as const,
    maxSquadSize: 4,
    requiredLevel: 1,
    costPerMember: 500,
    rewardCreditsTotal: 18000,
    rewardXp: 450,
    description: 'Intercept Imperial customs patrol cruisers, clear hyperlane coordinates, and transport illicit spice hyperflux containers.'
  },
  {
    title: 'Derelict Dreadnought Vault Breach',
    destination: 'Unknown Regions - Sector 0-7',
    threatLevel: 'Dangerous' as const,
    maxSquadSize: 5,
    requiredLevel: 2,
    costPerMember: 1200,
    rewardCreditsTotal: 45000,
    rewardXp: 900,
    description: 'Board an abandoned Dominion Wars dreadnought infested with battle synth-units and extract ancient military schematics and credits.'
  },
  {
    title: 'Shadow Cartel Stronghold Raid',
    destination: 'Neon Spire - Red Light District',
    threatLevel: 'Lethal' as const,
    maxSquadSize: 6,
    requiredLevel: 3,
    costPerMember: 2500,
    rewardCreditsTotal: 110000,
    rewardXp: 2000,
    description: 'Assault a rival cartel vault on the Smuggler\'s Moon, bypass heavy ray-shields, and claim full planetary street dominance.'
  }
];

export default function Syndicates() {
  const auth = getFirebaseAuth();
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  
  const [syndicates, setSyndicates] = useState<Syndicate[]>([]);
  const [mySyndicate, setMySyndicate] = useState<Syndicate | null>(null);
  const [myMembership, setMyMembership] = useState<SyndicateMember | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Creation Modal State
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTagline, setNewTagline] = useState('');
  const [newFaction, setNewFaction] = useState('Crimson Veil');
  const [newRules, setNewRules] = useState('1. Absolute loyalty to the Syndicate.\n2. 10% bounty tithe to the guild vault.\n3. Defend fellow members across all sectors.');
  const [newWelcomeLetter, setNewWelcomeLetter] = useState('Welcome to our ranks, Operative. Within this Syndicate, we forge our own destiny outside imperial tyranny and syndicate greed. Honor our code, and the vault will richly reward your deeds.');
  const [newWelcomeGiftCredits, setNewWelcomeGiftCredits] = useState<number>(1000);
  const [isCreating, setIsCreating] = useState(false);

  // Subcollections & Data State
  const [messages, setMessages] = useState<any[]>([]);
  const [syndicateMembers, setSyndicateMembers] = useState<SyndicateMember[]>([]);
  const [joinRequests, setJoinRequests] = useState<SyndicateJoinRequest[]>([]);
  const [adventures, setAdventures] = useState<SyndicateAdventure[]>([]);
  const [myPendingRequest, setMyPendingRequest] = useState<SyndicateJoinRequest | null>(null);

  // UI Tabs & Interactions
  const [activeTab, setActiveTab] = useState<'comms' | 'roster' | 'adventures' | 'ops' | 'charter' | 'requests'>('comms');
  const [newMessage, setNewMessage] = useState('');
  const [showDonate, setShowDonate] = useState(false);
  const [donateAmount, setDonateAmount] = useState('');
  const [isDonating, setIsDonating] = useState(false);

  // Modals
  const [selectedSyndicateForDetails, setSelectedSyndicateForDetails] = useState<Syndicate | null>(null);
  const [showApplyModal, setShowApplyModal] = useState<Syndicate | null>(null);
  const [applicationPitch, setApplicationPitch] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  
  const [showWelcomeLetterModal, setShowWelcomeLetterModal] = useState(false);
  const [showEditCharterModal, setShowEditCharterModal] = useState(false);
  const [editRules, setEditRules] = useState('');
  const [editWelcomeLetter, setEditWelcomeLetter] = useState('');
  const [editWelcomeGiftCredits, setEditWelcomeGiftCredits] = useState(1000);
  const [isSavingCharter, setIsSavingCharter] = useState(false);

  // Adventure Creation Modal
  const [showNewAdventureModal, setShowNewAdventureModal] = useState(false);
  const [customAdvTitle, setCustomAdvTitle] = useState('');
  const [customAdvDest, setCustomAdvDest] = useState('');
  const [customAdvThreat, setCustomAdvThreat] = useState<'Low' | 'Moderate' | 'Dangerous' | 'Lethal'>('Moderate');
  const [customAdvSquadSize, setCustomAdvSquadSize] = useState(4);
  const [customAdvCost, setCustomAdvCost] = useState(500);
  const [customAdvReward, setCustomAdvReward] = useState(25000);
  const [customAdvXp, setCustomAdvXp] = useState(600);
  const [customAdvDesc, setCustomAdvDesc] = useState('');
  const [isLaunchingAdv, setIsLaunchingAdv] = useState(false);

  const isLeader = myMembership?.role === 'owner' || myMembership?.role === 'leader';
  const isOfficer = isLeader || myMembership?.role === 'officer';

  // 1. Fetch All Syndicates Real-Time
  useEffect(() => {
    const db = getDb();
    const synQ = query(collection(db, 'syndicates'));
    
    const unsub = onSnapshot(synQ, (snapshot) => {
      const allSyns = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Syndicate));
      setSyndicates(allSyns);
      
      // If we currently have a syndicate selected, refresh its data
      if (mySyndicate) {
        const updated = allSyns.find(s => s.id === mySyndicate.id);
        if (updated) setMySyndicate(updated);
      }
    });

    return () => unsub();
  }, [mySyndicate?.id]);

  // 2. Determine Active Character's Syndicate Membership
  useEffect(() => {
    if (!activeCharacter || !auth.currentUser) {
      setMySyndicate(null);
      setMyMembership(null);
      setLoading(false);
      return;
    }

    const db = getDb();
    let isMounted = true;

    const findMembership = async () => {
      setLoading(true);
      try {
        const synSnap = await getDocs(collection(db, 'syndicates'));
        let foundSyn: Syndicate | null = null;
        let foundMember: SyndicateMember | null = null;

        for (const synDoc of synSnap.docs) {
          const syn = { id: synDoc.id, ...synDoc.data() } as Syndicate;
          // Check by characterId OR legacy userId
          const memQ = query(
            collection(db, 'syndicates', syn.id, 'members'),
            where('characterId', '==', activeCharacter.id)
          );
          const memSnap = await getDocs(memQ);

          if (!memSnap.empty) {
            foundSyn = syn;
            foundMember = { id: memSnap.docs[0].id, ...memSnap.docs[0].data() } as SyndicateMember;
            break;
          } else {
            // Check legacy membership if characterId wasn't stored
            const legacyQ = query(
              collection(db, 'syndicates', syn.id, 'members'),
              where('id', '==', auth.currentUser.uid)
            );
            const legacySnap = await getDocs(legacyQ);
            if (!legacySnap.empty) {
              foundSyn = syn;
              foundMember = { id: legacySnap.docs[0].id, ...legacySnap.docs[0].data() } as SyndicateMember;
              // Backfill characterId on this legacy member record
              try {
                await updateDoc(doc(db, 'syndicates', syn.id, 'members', legacySnap.docs[0].id), {
                  characterId: activeCharacter.id,
                  characterName: activeCharacter.name,
                  characterAvatar: activeCharacter.imageUrl || '',
                  characterFaction: activeCharacter.faction || 'Independent',
                  characterLevel: activeCharacter.level || 1
                });
              } catch (e) {
                console.error("Backfill member err:", e);
              }
              break;
            }
          }
        }

        if (isMounted) {
          setMySyndicate(foundSyn);
          setMyMembership(foundMember);
        }
      } catch (err) {
        console.error("Error finding syndicate membership:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    findMembership();

    return () => { isMounted = false; };
  }, [activeCharacter?.id, auth.currentUser?.uid]);

  // 3. Listen to Subcollections of mySyndicate
  useEffect(() => {
    if (!mySyndicate) {
      setMessages([]);
      setSyndicateMembers([]);
      setJoinRequests([]);
      setAdventures([]);
      return;
    }

    const db = getDb();

    // Messages listener
    const msgQ = query(collection(db, 'syndicates', mySyndicate.id, 'messages'), orderBy('createdAt', 'desc'));
    const unsubMsgs = onSnapshot(msgQ, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => console.error("Msg listener err:", err));

    // Members listener
    const memQ = query(collection(db, 'syndicates', mySyndicate.id, 'members'));
    const unsubMembers = onSnapshot(memQ, (snap) => {
      setSyndicateMembers(snap.docs.map(d => ({ id: d.id, ...d.data() } as SyndicateMember)));
    }, (err) => console.error("Members listener err:", err));

    // Join Requests listener
    const reqQ = query(collection(db, 'syndicates', mySyndicate.id, 'requests'), orderBy('createdAt', 'desc'));
    const unsubReqs = onSnapshot(reqQ, (snap) => {
      setJoinRequests(snap.docs.map(d => ({ id: d.id, ...d.data() } as SyndicateJoinRequest)));
    }, (err) => console.error("Requests listener err:", err));

    // Adventures listener
    const advQ = query(collection(db, 'syndicates', mySyndicate.id, 'adventures'), orderBy('createdAt', 'desc'));
    const unsubAdvs = onSnapshot(advQ, (snap) => {
      setAdventures(snap.docs.map(d => ({ id: d.id, ...d.data() } as SyndicateAdventure)));
    }, (err) => console.error("Adventures listener err:", err));

    return () => {
      unsubMsgs();
      unsubMembers();
      unsubReqs();
      unsubAdvs();
    };
  }, [mySyndicate?.id]);

  // FOUND NEW SYNDICATE
  const handleCreateSyndicate = async () => {
    if (!auth.currentUser || !activeCharacter || !newName.trim() || isCreating) return;
    
    if ((activeCharacter.credits || 0) < 10000) {
      playTerminalSfx('error');
      return alert("Founding an official Syndicate requires 10,000 Credits for galactic charter permits.");
    }

    setIsCreating(true);
    try {
      const db = getDb();
      
      // Deduct 10,000 credits
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(-10000)
      });

      // Create Syndicate document
      const synDocRef = await addDoc(collection(db, 'syndicates'), {
        name: newName.trim(),
        tagline: newTagline.trim() || 'Galactic Operations & Black Market Coalition',
        description: newDesc.trim() || 'A sovereign Syndicate operating throughout the Outer Rim and Core Worlds.',
        factionAlignment: newFaction,
        founderId: auth.currentUser.uid,
        founderName: auth.currentUser.email?.split('@')[0] || 'Commander',
        founderCharacterId: activeCharacter.id,
        founderCharacterName: activeCharacter.name,
        credits: 2500, // Starter seed in vault
        level: 1,
        reputation: 100,
        rules: newRules.trim(),
        welcomeLetter: newWelcomeLetter.trim(),
        welcomeGiftCredits: Number(newWelcomeGiftCredits) || 1000,
        welcomeGiftItemName: 'Syndicate Combat Rations',
        fleetAssetsCount: 1,
        recruitingOpen: true,
        createdAt: Date.now()
      });

      // Add founder as Guild Leader Member
      const memberRef = await addDoc(collection(db, 'syndicates', synDocRef.id, 'members'), {
        userId: auth.currentUser.uid,
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        characterAvatar: activeCharacter.imageUrl || '',
        characterFaction: activeCharacter.faction || newFaction,
        characterLevel: activeCharacter.level || 1,
        syndicateId: synDocRef.id,
        role: 'owner',
        donatedCredits: 10000,
        welcomeGiftClaimed: true,
        joinedAt: Date.now()
      });

      // Initial Welcome message in Comms
      await addDoc(collection(db, 'syndicates', synDocRef.id, 'messages'), {
        text: `★ Syndicate ${newName.trim()} officially chartered by Guildmaster ${activeCharacter.name}. Initial vault seed: 2,500 ‡.`,
        senderId: 'system-ai',
        senderName: 'STARNET TERMINAL',
        createdAt: Date.now()
      });

      playTerminalSfx('reward');
      alert(`⚔️ Syndicate "${newName.trim()}" successfully chartered! You are now Guildmaster.`);
      
      setShowCreate(false);
      setNewName('');
      setNewDesc('');
      setNewTagline('');
    } catch (e: any) {
      console.error("Syndicate creation error:", e);
      playTerminalSfx('error');
      alert("Failed to charter syndicate: " + e.message);
    } finally {
      setIsCreating(false);
    }
  };

  // APPLY / REQUEST TO JOIN SYNDICATE
  const handleApplyToSyndicate = async () => {
    if (!auth.currentUser || !activeCharacter || !showApplyModal || isApplying) return;
    setIsApplying(true);
    try {
      const db = getDb();
      await addDoc(collection(db, 'syndicates', showApplyModal.id, 'requests'), {
        syndicateId: showApplyModal.id,
        userId: auth.currentUser.uid,
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        characterAvatar: activeCharacter.imageUrl || '',
        characterFaction: activeCharacter.faction || 'Independent',
        characterLevel: activeCharacter.level || 1,
        applicationNote: applicationPitch.trim() || 'Requesting membership into the guild.',
        status: 'pending',
        createdAt: Date.now()
      });

      playTerminalSfx('confirm');
      alert(`Transmitted formal membership application to ${showApplyModal.name}. High Command will review your dossier!`);
      setShowApplyModal(null);
      setApplicationPitch('');
    } catch (e: any) {
      console.error("Application error:", e);
      playTerminalSfx('error');
      alert("Failed to submit join request.");
    } finally {
      setIsApplying(false);
    }
  };

  // ACCEPT JOIN REQUEST (LEADER / OFFICER)
  const handleAcceptRequest = async (req: SyndicateJoinRequest) => {
    if (!mySyndicate || !isOfficer) return;
    try {
      const db = getDb();
      const giftAmount = mySyndicate.welcomeGiftCredits || 0;
      const canAffordGift = (mySyndicate.credits || 0) >= giftAmount;

      // 1. Add to members subcollection
      await addDoc(collection(db, 'syndicates', mySyndicate.id, 'members'), {
        userId: req.userId,
        characterId: req.characterId,
        characterName: req.characterName,
        characterAvatar: req.characterAvatar || '',
        characterFaction: req.characterFaction || 'Independent',
        characterLevel: req.characterLevel || 1,
        syndicateId: mySyndicate.id,
        role: 'recruit',
        donatedCredits: 0,
        welcomeGiftClaimed: canAffordGift && giftAmount > 0,
        joinedAt: Date.now()
      });

      // 2. If welcome gift configured and vault has funds, transfer credits to recruit
      if (canAffordGift && giftAmount > 0) {
        await updateDoc(doc(db, 'syndicates', mySyndicate.id), {
          credits: increment(-giftAmount)
        });
        await updateDoc(doc(db, 'characters', req.characterId), {
          credits: increment(giftAmount)
        });
      }

      // 3. Send Notification to user
      await addDoc(collection(db, 'notifications'), {
        userId: req.userId,
        title: `★ Accepted into ${mySyndicate.name}!`,
        message: `Guildmaster accepted ${req.characterName}. Welcome gift: ${giftAmount.toLocaleString()} ‡ dispatched!`,
        read: false,
        type: 'syndicate',
        createdAt: Date.now()
      });

      // 4. Delete request doc
      await deleteDoc(doc(db, 'syndicates', mySyndicate.id, 'requests', req.id));

      // 5. Broadcast to guild comms
      await addDoc(collection(db, 'syndicates', mySyndicate.id, 'messages'), {
        text: `★ New recruit ${req.characterName} (${req.characterFaction}) was formally accepted into the Syndicate! Welcome gift disbursed: ${giftAmount.toLocaleString()} ‡.`,
        senderId: 'system-ai',
        senderName: 'GUILD DISPATCH',
        createdAt: Date.now()
      });

      playTerminalSfx('reward');
      alert(`Recruit ${req.characterName} has been welcomed into ${mySyndicate.name}!`);
    } catch (e: any) {
      console.error("Accept request error:", e);
      playTerminalSfx('error');
      alert("Failed to accept recruit.");
    }
  };

  // REJECT JOIN REQUEST
  const handleRejectRequest = async (reqId: string) => {
    if (!mySyndicate || !isOfficer) return;
    try {
      const db = getDb();
      await deleteDoc(doc(db, 'syndicates', mySyndicate.id, 'requests', reqId));
      playTerminalSfx('click');
    } catch (e) {
      console.error("Reject request error:", e);
    }
  };

  // LEAVE SYNDICATE
  const handleLeaveSyndicate = async () => {
    if (!mySyndicate || !myMembership || !activeCharacter) return;
    
    if (myMembership.role === 'owner' && syndicateMembers.length > 1) {
      return alert("As Guildmaster, you must promote another member to Leader before leaving, or disband the syndicate if alone.");
    }

    const confirmLeave = confirm(`Are you sure you want ${activeCharacter.name} to resign and leave ${mySyndicate.name}?`);
    if (!confirmLeave) return;

    try {
      const db = getDb();
      
      if (myMembership.role === 'owner' && syndicateMembers.length <= 1) {
        // Disband empty syndicate
        await deleteDoc(doc(db, 'syndicates', mySyndicate.id));
      } else {
        await deleteDoc(doc(db, 'syndicates', mySyndicate.id, 'members', myMembership.id));
        await addDoc(collection(db, 'syndicates', mySyndicate.id, 'messages'), {
          text: `✦ Member ${activeCharacter.name} has departed from the Syndicate roster.`,
          senderId: 'system-ai',
          senderName: 'ROSTER LOG',
          createdAt: Date.now()
        });
      }

      playTerminalSfx('select');
      alert(`You have departed from ${mySyndicate.name}.`);
      setMySyndicate(null);
      setMyMembership(null);
    } catch (e: any) {
      console.error("Leave syndicate error:", e);
      alert("Failed to leave syndicate.");
    }
  };

  // DONATE TO TREASURY
  const handleDonateCredits = async () => {
    if (!activeCharacter || !mySyndicate || !myMembership || isDonating) return;
    const amount = parseInt(donateAmount);
    if (isNaN(amount) || amount <= 0) return alert("Enter a valid credit donation amount.");
    
    if ((activeCharacter.credits || 0) < amount) {
      playTerminalSfx('error');
      return alert(`Insufficient credits. You only have ${(activeCharacter.credits || 0).toLocaleString()} ‡.`);
    }

    setIsDonating(true);
    try {
      const db = getDb();
      // Deduct from character
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(-amount)
      });
      // Add to syndicate treasury
      await updateDoc(doc(db, 'syndicates', mySyndicate.id), {
        credits: increment(amount)
      });
      // Track on member doc
      await updateDoc(doc(db, 'syndicates', mySyndicate.id, 'members', myMembership.id), {
        donatedCredits: increment(amount)
      });
      // Broadcast to Comms
      await addDoc(collection(db, 'syndicates', mySyndicate.id, 'messages'), {
        text: `💰 ${activeCharacter.name} donated ${amount.toLocaleString()} ‡ to the Guild Vault!`,
        senderId: 'system-ai',
        senderName: 'TREASURY LOG',
        createdAt: Date.now()
      });

      playTerminalSfx('reward');
      setShowDonate(false);
      setDonateAmount('');
    } catch (e: any) {
      console.error("Donation error:", e);
      playTerminalSfx('error');
      alert("Failed to process credit donation.");
    } finally {
      setIsDonating(false);
    }
  };

  // SEND GUILD COMMS MESSAGE
  const handleSendMessage = async () => {
    if (!mySyndicate || !activeCharacter || !newMessage.trim()) return;
    try {
      const db = getDb();
      await addDoc(collection(db, 'syndicates', mySyndicate.id, 'messages'), {
        text: newMessage.trim(),
        senderId: auth.currentUser?.uid || 'unknown',
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        characterAvatar: activeCharacter.imageUrl || '',
        characterFaction: activeCharacter.faction || 'Independent',
        role: myMembership?.role || 'member',
        createdAt: Date.now()
      });
      playTerminalSfx('click');
      setNewMessage('');
    } catch (e) {
      console.error("Send message error:", e);
    }
  };

  // UPDATE CHARTER & RULES & WELCOME LETTER (LEADER ONLY)
  const handleSaveCharter = async () => {
    if (!mySyndicate || !isLeader || isSavingCharter) return;
    setIsSavingCharter(true);
    try {
      const db = getDb();
      await updateDoc(doc(db, 'syndicates', mySyndicate.id), {
        rules: editRules.trim(),
        welcomeLetter: editWelcomeLetter.trim(),
        welcomeGiftCredits: Number(editWelcomeGiftCredits) || 0
      });
      setMySyndicate(prev => prev ? {
        ...prev,
        rules: editRules.trim(),
        welcomeLetter: editWelcomeLetter.trim(),
        welcomeGiftCredits: Number(editWelcomeGiftCredits) || 0
      } : null);

      playTerminalSfx('confirm');
      setShowEditCharterModal(false);
      alert("Syndicate Rules, Welcome Letter, and Gift settings updated!");
    } catch (e: any) {
      console.error("Save charter error:", e);
      alert("Failed to update charter.");
    } finally {
      setIsSavingCharter(false);
    }
  };

  // CREATE GUILD ADVENTURE EXPEDITION
  const handleCreateAdventure = async (preset?: typeof PRESET_ADVENTURES[0]) => {
    if (!mySyndicate || !activeCharacter || isLaunchingAdv) return;
    setIsLaunchingAdv(true);
    try {
      const db = getDb();
      const advData: Partial<SyndicateAdventure> = preset ? {
        syndicateId: mySyndicate.id,
        leaderCharacterId: activeCharacter.id,
        leaderCharacterName: activeCharacter.name,
        leaderCharacterAvatar: activeCharacter.imageUrl || '',
        title: preset.title,
        destination: preset.destination,
        threatLevel: preset.threatLevel,
        maxSquadSize: preset.maxSquadSize,
        requiredLevel: preset.requiredLevel,
        costPerMember: preset.costPerMember,
        rewardCreditsTotal: preset.rewardCreditsTotal,
        rewardXp: preset.rewardXp,
        description: preset.description,
        participants: [{
          characterId: activeCharacter.id,
          characterName: activeCharacter.name,
          characterAvatar: activeCharacter.imageUrl || '',
          characterFaction: activeCharacter.faction || 'Independent',
          joinedAt: Date.now()
        }],
        status: 'recruiting',
        createdAt: Date.now()
      } : {
        syndicateId: mySyndicate.id,
        leaderCharacterId: activeCharacter.id,
        leaderCharacterName: activeCharacter.name,
        leaderCharacterAvatar: activeCharacter.imageUrl || '',
        title: customAdvTitle.trim() || 'High Stakes Smuggling Operation',
        destination: customAdvDest.trim() || 'Outer Rim Frontier',
        threatLevel: customAdvThreat,
        maxSquadSize: Number(customAdvSquadSize) || 4,
        requiredLevel: 1,
        costPerMember: Number(customAdvCost) || 500,
        rewardCreditsTotal: Number(customAdvReward) || 20000,
        rewardXp: Number(customAdvXp) || 500,
        description: customAdvDesc.trim() || 'Coordinated guild strike and salvage run.',
        participants: [{
          characterId: activeCharacter.id,
          characterName: activeCharacter.name,
          characterAvatar: activeCharacter.imageUrl || '',
          characterFaction: activeCharacter.faction || 'Independent',
          joinedAt: Date.now()
        }],
        status: 'recruiting',
        createdAt: Date.now()
      };

      await addDoc(collection(db, 'syndicates', mySyndicate.id, 'adventures'), advData);
      
      // Post notice to Comms
      await addDoc(collection(db, 'syndicates', mySyndicate.id, 'messages'), {
        text: `⚔️ EXPEDITION POSTED: ${advData.title} by ${activeCharacter.name}. Open slots: 1/${advData.maxSquadSize}. Sign up in the Adventures board!`,
        senderId: 'system-ai',
        senderName: 'MISSION DISPATCH',
        createdAt: Date.now()
      });

      playTerminalSfx('reward');
      setShowNewAdventureModal(false);
      setCustomAdvTitle('');
      setCustomAdvDest('');
      setCustomAdvDesc('');
    } catch (e: any) {
      console.error("Create adventure error:", e);
      alert("Failed to post adventure dispatch.");
    } finally {
      setIsLaunchingAdv(false);
    }
  };

  // JOIN SQUAD IN GUILD ADVENTURE
  const handleJoinAdventure = async (adv: SyndicateAdventure) => {
    if (!activeCharacter || !mySyndicate) return;
    if (adv.participants.some(p => p.characterId === activeCharacter.id)) {
      return alert("Your character is already signed up for this expedition squad!");
    }
    if (adv.participants.length >= adv.maxSquadSize) {
      return alert("Expedition squad is currently full!");
    }
    if ((activeCharacter.credits || 0) < adv.costPerMember) {
      playTerminalSfx('error');
      return alert(`Insufficient credits for squad supplies (${adv.costPerMember} ‡ required).`);
    }

    try {
      const db = getDb();
      // Deduct entry supply cost
      if (adv.costPerMember > 0) {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(-adv.costPerMember)
        });
      }

      const updatedSquad = [
        ...adv.participants,
        {
          characterId: activeCharacter.id,
          characterName: activeCharacter.name,
          characterAvatar: activeCharacter.imageUrl || '',
          characterFaction: activeCharacter.faction || 'Independent',
          joinedAt: Date.now()
        }
      ];

      await updateDoc(doc(db, 'syndicates', mySyndicate.id, 'adventures', adv.id), {
        participants: updatedSquad
      });

      playTerminalSfx('confirm');
      alert(`Joined squad for "${adv.title}"!`);
    } catch (e: any) {
      console.error("Join adventure error:", e);
      alert("Failed to join squad.");
    }
  };

  // LAUNCH / RESOLVE GUILD EXPEDITION
  const handleLaunchExpedition = async (adv: SyndicateAdventure) => {
    if (!mySyndicate || !activeCharacter) return;
    if (adv.participants.length === 0) return;

    try {
      const db = getDb();
      // Calculate odds based on squad size and threat
      const threatPenalties = { Low: 10, Moderate: 25, Dangerous: 40, Lethal: 60, Cosmic: 75 };
      const baseChance = 85 - (threatPenalties[adv.threatLevel] || 25) + (adv.participants.length * 5);
      const roll = Math.floor(Math.random() * 100);
      const isSuccess = roll < baseChance;

      const payoutPerMember = isSuccess ? Math.floor(adv.rewardCreditsTotal / adv.participants.length) : 0;
      const guildVaultBonus = isSuccess ? Math.floor(adv.rewardCreditsTotal * 0.15) : 0;

      if (isSuccess) {
        // Disburse credits & XP to each participant
        for (const p of adv.participants) {
          try {
            await updateDoc(doc(db, 'characters', p.characterId), {
              credits: increment(payoutPerMember),
              xp: increment(adv.rewardXp)
            });
          } catch (e) {
            console.error("Participant payout error:", e);
          }
        }
        // Disburse to Syndicate Vault
        await updateDoc(doc(db, 'syndicates', mySyndicate.id), {
          credits: increment(guildVaultBonus),
          reputation: increment(25)
        });
      }

      await updateDoc(doc(db, 'syndicates', mySyndicate.id, 'adventures', adv.id), {
        status: isSuccess ? 'completed' : 'failed',
        completedAt: Date.now(),
        logSummary: isSuccess 
          ? `VICTORY: Squad successfully conquered ${adv.destination}! Payout: ${payoutPerMember.toLocaleString()} ‡ and +${adv.rewardXp} XP per member. Guild Vault cut: +${guildVaultBonus.toLocaleString()} ‡.`
          : `AMBUSH: Squad was forced to execute emergency hyperspace retreat from ${adv.destination}. Mission aborted.`
      });

      // Broadcast log to comms
      await addDoc(collection(db, 'syndicates', mySyndicate.id, 'messages'), {
        text: isSuccess
          ? `★ EXPEDITION SUCCESS [${adv.title}]: Squad of ${adv.participants.map(p => p.characterName).join(', ')} secured ${adv.rewardCreditsTotal.toLocaleString()} ‡ and conquered ${adv.destination}!`
          : `☠ EXPEDITION FAILED [${adv.title}]: The squad met overwhelming resistance and retreated.`,
        senderId: 'system-ai',
        senderName: 'EXPEDITION COMMAND',
        createdAt: Date.now()
      });

      if (isSuccess) {
        playTerminalSfx('reward');
        alert(`🎉 EXPEDITION VICTORY! Each squad member received ${payoutPerMember.toLocaleString()} ‡ and +${adv.rewardXp} XP!`);
      } else {
        playTerminalSfx('error');
        alert(`Expedition failed: squad encountered heavy resistance and withdrew.`);
      }
    } catch (e: any) {
      console.error("Launch expedition error:", e);
      alert("Failed to resolve expedition.");
    }
  };

  // EXECUTE QUICK SYNDICATE OPERATIONS
  const executeOperation = async (op: typeof DEFAULT_OPERATIONS[0]) => {
    if (!mySyndicate || !activeCharacter) return;
    if ((mySyndicate.credits || 0) < op.cost) {
      playTerminalSfx('error');
      return alert(`Syndicate Vault lacks required operation funding (${op.cost.toLocaleString()} ‡).`);
    }

    const isSuccess = Math.random() * 100 > op.risk;
    const profit = isSuccess ? op.reward : -op.cost;

    try {
      const db = getDb();
      await updateDoc(doc(db, 'syndicates', mySyndicate.id), {
        credits: increment(profit),
        reputation: increment(isSuccess ? 10 : -5)
      });

      await addDoc(collection(db, 'syndicates', mySyndicate.id, 'messages'), {
        text: `★ Quick Operation: ${op.name} by ${activeCharacter.name} - ${isSuccess ? `SUCCESS (+${profit.toLocaleString()} ‡ into Vault)` : `FAILED (-${op.cost.toLocaleString()} ‡ lost)`}`,
        senderId: 'system-ai',
        senderName: 'OPERATIONS LOG',
        createdAt: Date.now()
      });

      if (isSuccess) {
        playTerminalSfx('reward');
        alert(`Operation Succeeded! +${profit.toLocaleString()} ‡ deposited into Guild Vault.`);
      } else {
        playTerminalSfx('error');
        alert(`Operation compromised! -${op.cost.toLocaleString()} ‡ lost from Vault.`);
      }
    } catch (e) {
      console.error("Operation error:", e);
    }
  };

  // ROSTER PROMOTIONS / EXPULSIONS
  const handleUpdateRole = async (member: SyndicateMember, newRole: 'officer' | 'enforcer' | 'member' | 'recruit') => {
    if (!mySyndicate || !isLeader) return;
    try {
      const db = getDb();
      await updateDoc(doc(db, 'syndicates', mySyndicate.id, 'members', member.id), {
        role: newRole
      });
      playTerminalSfx('confirm');
      alert(`Updated ${member.characterName}'s rank to ${newRole.toUpperCase()}.`);
    } catch (e) {
      console.error("Role update err:", e);
    }
  };

  const handleKickMember = async (member: SyndicateMember) => {
    if (!mySyndicate || !isOfficer) return;
    if (member.role === 'owner') return alert("Cannot expel the Guildmaster!");
    
    if (confirm(`Expel ${member.characterName} from the Syndicate?`)) {
      try {
        const db = getDb();
        await deleteDoc(doc(db, 'syndicates', mySyndicate.id, 'members', member.id));
        await addDoc(collection(db, 'syndicates', mySyndicate.id, 'messages'), {
          text: `✦ ${member.characterName} was discharged from the Syndicate by command.`,
          senderId: 'system-ai',
          senderName: 'ROSTER LOG',
          createdAt: Date.now()
        });
        playTerminalSfx('click');
      } catch (e) {
        console.error("Kick err:", e);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3 font-mono">
        <RefreshCw size={24} className="animate-spin text-purple-400" />
        <div className="text-xs uppercase tracking-widest text-purple-300">Synchronizing Galactic Syndicate Registries...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16 px-4">
      {/* HEADER BANNER */}
      <div className="glass-panel border-2 border-purple-500/60 p-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 blur-3xl rounded-full pointer-events-none" />
        
        <div className="relative z-10 space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-widest text-purple-400 font-bold flex items-center gap-2">
            <ShieldCheck size={14} /> Underworld Guilds & Player Alliances
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-white flex items-center gap-3">
            <Users className="text-purple-400" size={28} /> Player Syndicates
          </h1>
          <p className="text-xs text-slate-300 max-w-xl">
            Unite your characters with fellow commanders. Enforce guild laws, disburse welcome bounties, pool credits, and recruit co-op squads for high-stakes galaxy expeditions.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          {mySyndicate ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditRules(mySyndicate.rules || '');
                  setEditWelcomeLetter(mySyndicate.welcomeLetter || '');
                  setEditWelcomeGiftCredits(mySyndicate.welcomeGiftCredits || 1000);
                  setShowEditCharterModal(true);
                }}
                className="px-3.5 py-2 bg-purple-950/80 border border-purple-500/60 hover:border-purple-400 text-purple-200 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors"
              >
                <FileText size={13} /> {isLeader ? 'Edit Guild Charter & Rules' : 'View Charter & Rules'}
              </button>

              <button
                onClick={handleLeaveSyndicate}
                className="px-3.5 py-2 bg-red-950/60 border border-red-500/50 hover:bg-red-900/60 text-red-300 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors"
              >
                <LogOut size={13} /> Leave Guild
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                playTerminalSfx('click');
                setShowCreate(!showCreate);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(168,85,247,0.35)] flex items-center gap-2"
            >
              <Plus size={16} /> Charter Syndicate (10,000 ‡)
            </button>
          )}
        </div>
      </div>

      {/* CREATE SYNDICATE MODAL */}
      <AnimatePresence>
        {showCreate && !mySyndicate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel border-2 border-purple-500 p-6 space-y-4 shadow-[0_0_25px_rgba(168,85,247,0.25)]"
          >
            <div className="flex items-center justify-between border-b border-purple-500/40 pb-3">
              <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Crown className="text-amber-400" size={18} /> Charter New Galactic Syndicate
              </h2>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Syndicate Name *</label>
                  <input
                    type="text"
                    maxLength={35}
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="e.g. Crimson Veil Syndicate, Eclipse Cartel Enclave, Valkyrian Vanguard"
                    className="w-full bg-black/80 border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Guild Tagline / Motto</label>
                  <input
                    type="text"
                    maxLength={60}
                    value={newTagline}
                    onChange={e => setNewTagline(e.target.value)}
                    placeholder="e.g. Rule the Outer Rim from the Shadows"
                    className="w-full bg-black/80 border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Faction Alignment</label>
                  <select
                    value={newFaction}
                    onChange={e => setNewFaction(e.target.value)}
                    className="w-full bg-black/80 border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  >
                    <option value="Crimson Veil">Crimson Veil</option>
                    <option value="Eclipse Cartel">Eclipse Cartel Cartel</option>
                    <option value="Voss Syndicate">Voss Syndicate</option>
                    <option value="Voss Consortium">Vossian Grand Cartel</option>
                    <option value="Valkyrian Clan">Valkyrian Clan / Covert</option>
                    <option value="Obsidian Coven">Obsidian Order / Coven</option>
                    <option value="Rebel Cell">Free Star Coalition Cell</option>
                    <option value="Smuggler Coalition">Independent Smuggler Coalition</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Mission Statement & Description</label>
                  <textarea
                    rows={3}
                    maxLength={250}
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    placeholder="Describe your syndicate's galactic goals, turf operations, and trade networks..."
                    className="w-full bg-black/80 border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-3 bg-purple-950/30 border border-purple-500/30 p-3.5">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-amber-400 mb-1 flex items-center gap-1.5">
                    <FileText size={12} /> Code of Conduct & Rules *
                  </label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={newRules}
                    onChange={e => setNewRules(e.target.value)}
                    placeholder="List the rules all recruits and members must follow..."
                    className="w-full bg-black/90 border border-purple-500/40 text-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-cyan-400 mb-1 flex items-center gap-1.5">
                    <Sparkles size={12} /> Official Welcome Dispatch Letter
                  </label>
                  <textarea
                    rows={3}
                    maxLength={350}
                    value={newWelcomeLetter}
                    onChange={e => setNewWelcomeLetter(e.target.value)}
                    placeholder="Parchment letter delivered to new members upon acceptance..."
                    className="w-full bg-black/90 border border-purple-500/40 text-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-emerald-400 mb-1 flex items-center gap-1.5">
                    <Gift size={12} /> Welcome Bonus Gift (Credits from Vault)
                  </label>
                  <div className="flex gap-2">
                    {[500, 1000, 2500, 5000].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setNewWelcomeGiftCredits(amt)}
                        className={`flex-1 py-1.5 text-xs font-mono border transition-colors ${newWelcomeGiftCredits === amt ? 'bg-emerald-600 text-white border-emerald-400 font-bold' : 'bg-black/60 border-slate-700 text-slate-300 hover:border-slate-500'}`}
                      >
                        {amt.toLocaleString()} ‡
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-purple-500/40">
              <div className="text-xs font-mono text-slate-400">
                Founding fee: <strong className="text-amber-400">10,000 ‡</strong> • Balance: <span className="text-white font-bold">{(activeCharacter?.credits || 0).toLocaleString()} ‡</span>
              </div>
              <button
                onClick={handleCreateSyndicate}
                disabled={isCreating || !newName.trim() || (activeCharacter?.credits || 0) < 10000}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-black text-xs uppercase tracking-widest transition-all disabled:opacity-40"
              >
                {isCreating ? <RefreshCw size={14} className="animate-spin" /> : 'Sign Charter & Pay 10,000 ‡'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ACTIVE GUILD VIEW OR GUILD BROWSER */}
      {mySyndicate ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT SIDEBAR: GUILD OVERVIEW & VAULT */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-panel border border-purple-500/50 p-5 space-y-4 relative overflow-hidden bg-gradient-to-b from-[#110e1c] to-[#07050d]">
              <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
                <div className="text-[10px] uppercase font-mono tracking-widest text-purple-400 font-bold flex items-center gap-1.5">
                  <Shield size={12} /> {mySyndicate.factionAlignment || 'Syndicate Guild'}
                </div>
                <div className="text-[10px] font-mono px-2 py-0.5 bg-purple-950 border border-purple-500/40 text-purple-300 font-bold uppercase">
                  Rank: {myMembership?.role?.toUpperCase() || 'MEMBER'}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                  {mySyndicate.name}
                </h2>
                {mySyndicate.tagline && (
                  <div className="text-xs text-amber-400 font-mono italic mt-0.5">
                    "{mySyndicate.tagline}"
                  </div>
                )}
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {mySyndicate.description}
                </p>
              </div>

              {/* VAULT & DONATIONS */}
              <div className="p-3.5 bg-black/60 border border-amber-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                    <Coins size={13} /> Guild Vault Treasury
                  </div>
                  <div className="text-base font-mono font-black text-amber-300">
                    {(mySyndicate.credits || 0).toLocaleString()} ‡
                  </div>
                </div>

                {!showDonate ? (
                  <button
                    onClick={() => setShowDonate(true)}
                    className="w-full py-2 bg-amber-600/20 hover:bg-amber-600/40 border border-amber-500/60 text-amber-300 font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Plus size={13} /> Donate Credits to Vault
                  </button>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="1"
                        max={activeCharacter?.credits || 0}
                        value={donateAmount}
                        onChange={e => setDonateAmount(e.target.value)}
                        placeholder="Amount ‡"
                        className="flex-1 bg-black border border-amber-500 text-white px-2 py-1 text-xs font-mono focus:outline-none"
                      />
                      <button
                        onClick={handleDonateCredits}
                        disabled={isDonating || !donateAmount}
                        className="px-4 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs uppercase tracking-widest transition-colors disabled:opacity-40"
                      >
                        {isDonating ? <RefreshCw size={12} className="animate-spin" /> : 'Send'}
                      </button>
                      <button
                        onClick={() => setShowDonate(false)}
                        className="px-2 py-1 bg-slate-800 text-slate-300 hover:text-white text-xs font-mono"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      {[500, 1000, 5000, 10000].map(amt => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setDonateAmount(amt.toString())}
                          className="text-[9px] font-mono px-2 py-0.5 bg-black/80 border border-amber-500/30 text-amber-300 hover:bg-amber-600 hover:text-white"
                        >
                          +{amt.toLocaleString()}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* WELCOME GIFT & RECRUITMENT DETAILS */}
              <div className="p-3 bg-purple-950/40 border border-purple-500/30 space-y-2 text-xs">
                <div className="text-[10px] uppercase font-mono tracking-widest text-purple-300 font-bold flex items-center gap-1.5">
                  <Gift size={12} /> Recruit Welcome Package
                </div>
                <div className="flex justify-between items-center text-slate-300 font-mono text-[11px]">
                  <span>Welcome Bounty:</span>
                  <span className="text-emerald-400 font-bold">{(mySyndicate.welcomeGiftCredits || 0).toLocaleString()} ‡</span>
                </div>
                <div className="flex justify-between items-center text-slate-300 font-mono text-[11px]">
                  <span>Starter Supplies:</span>
                  <span className="text-white">{mySyndicate.welcomeGiftItemName || 'Combat Rations'}</span>
                </div>
                <button
                  onClick={() => setShowWelcomeLetterModal(true)}
                  className="w-full py-1 text-[10px] uppercase font-mono tracking-widest text-cyan-300 hover:text-white border border-cyan-500/40 hover:bg-cyan-950/40 transition-colors"
                >
                  Inspect Holo-Letter & Rules
                </button>
              </div>

              {/* QUICK GUILD OPERATIONS */}
              <div className="space-y-2 pt-2 border-t border-purple-500/30">
                <div className="text-[10px] uppercase font-mono tracking-widest text-purple-300 font-bold flex items-center gap-1.5">
                  <Flame size={12} /> Instant Guild Operations
                </div>
                <div className="space-y-2">
                  {DEFAULT_OPERATIONS.slice(0, 3).map(op => (
                    <div
                      key={op.id}
                      className="p-2.5 bg-black/60 border border-purple-500/30 hover:border-amber-400/80 transition-colors flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{op.name}</div>
                        <div className="text-[10px] font-mono text-slate-400">
                          Cost: {op.cost.toLocaleString()} ‡ • Yield: <span className="text-emerald-400">+{op.reward.toLocaleString()} ‡</span>
                        </div>
                      </div>
                      <button
                        onClick={() => executeOperation(op)}
                        className="px-2.5 py-1 bg-amber-600/30 hover:bg-amber-600 border border-amber-500 text-amber-300 hover:text-white font-bold text-[10px] uppercase tracking-wider transition-colors"
                      >
                        Execute
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* MAIN WORKSPACE TABS */}
          <div className="lg:col-span-2 glass-panel border border-purple-500/50 flex flex-col h-[700px] bg-[#0c0a14]/90 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            {/* TABS BAR */}
            <div className="flex border-b border-purple-500/40 shrink-0 bg-black/40 overflow-x-auto">
              <button
                onClick={() => setActiveTab('comms')}
                className={`px-4 py-3.5 text-xs uppercase font-mono tracking-wider font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'comms' ? 'bg-purple-600/30 text-purple-300 border-b-2 border-purple-400' : 'text-slate-400 hover:text-white'}`}
              >
                <MessageSquare size={14} /> Syndicate Comms ({messages.length})
              </button>
              <button
                onClick={() => setActiveTab('roster')}
                className={`px-4 py-3.5 text-xs uppercase font-mono tracking-wider font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'roster' ? 'bg-purple-600/30 text-purple-300 border-b-2 border-purple-400' : 'text-slate-400 hover:text-white'}`}
              >
                <Users size={14} /> Member Roster ({syndicateMembers.length})
              </button>
              <button
                onClick={() => setActiveTab('adventures')}
                className={`px-4 py-3.5 text-xs uppercase font-mono tracking-wider font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'adventures' ? 'bg-purple-600/30 text-purple-300 border-b-2 border-purple-400' : 'text-slate-400 hover:text-white'}`}
              >
                <Compass size={14} /> Adventures & Squads ({adventures.length})
              </button>
              <button
                onClick={() => setActiveTab('ops')}
                className={`px-4 py-3.5 text-xs uppercase font-mono tracking-wider font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'ops' ? 'bg-purple-600/30 text-purple-300 border-b-2 border-purple-400' : 'text-slate-400 hover:text-white'}`}
              >
                <Crosshair size={14} /> Operations
              </button>
              {isOfficer && (
                <button
                  onClick={() => setActiveTab('requests')}
                  className={`px-4 py-3.5 text-xs uppercase font-mono tracking-wider font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'requests' ? 'bg-purple-600/30 text-purple-300 border-b-2 border-purple-400' : 'text-slate-400 hover:text-white'}`}
                >
                  <UserPlus size={14} /> Join Requests {joinRequests.length > 0 && <span className="px-1.5 py-0.2 bg-amber-500 text-black text-[10px] font-bold rounded-full">{joinRequests.length}</span>}
                </button>
              )}
            </div>

            {/* TAB PANELS */}
            <div className="flex-1 overflow-hidden p-4 flex flex-col">
              {/* 1. COMMS TAB */}
              {activeTab === 'comms' && (
                <div className="flex-1 flex flex-col h-full overflow-hidden">
                  <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                    {messages.length === 0 ? (
                      <div className="text-center py-20 text-xs font-mono text-slate-500 uppercase tracking-widest">
                        Syndicate Holo-Comms online. Transmit orders to your operatives.
                      </div>
                    ) : (
                      messages.map(msg => (
                        <div
                          key={msg.id}
                          className={`p-3 border rounded-sm flex flex-col gap-1 ${msg.senderId === 'system-ai' ? 'bg-purple-950/40 border-purple-500/40 text-purple-200' : 'bg-black/70 border-slate-800 text-slate-200'}`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <div className="flex items-center gap-1.5">
                              {msg.senderId === 'system-ai' ? (
                                <span className="font-bold text-amber-400 flex items-center gap-1">
                                  <Sparkles size={11} /> {msg.senderName || 'SYSTEM'}
                                </span>
                              ) : (
                                <>
                                  <span className="font-bold text-white uppercase">{msg.characterName || 'Operative'}</span>
                                  {msg.role && (
                                    <span className="px-1.5 py-0.2 bg-purple-950 border border-purple-500/40 text-purple-300 text-[9px]">
                                      {msg.role.toUpperCase()}
                                    </span>
                                  )}
                                </>
                              )}
                            </div>
                            <span className="text-slate-500">
                              {new Date(msg.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className={`text-xs leading-relaxed ${msg.senderId === 'system-ai' ? 'font-mono text-purple-200' : 'text-slate-200'}`}>
                            {msg.text}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-3 border-t border-purple-500/30 flex gap-2 shrink-0">
                    <input
                      type="text"
                      maxLength={200}
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                      placeholder={`Transmit encrypted signal as ${activeCharacter?.name}...`}
                      className="flex-1 bg-black border border-purple-500/50 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 font-mono"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                      className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-widest transition-colors disabled:opacity-40 flex items-center gap-1.5"
                    >
                      <Send size={12} /> Transmit
                    </button>
                  </div>
                </div>
              )}

              {/* 2. ROSTER TAB */}
              {activeTab === 'roster' && (
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between pb-2 border-b border-purple-500/30">
                    <span>{syndicateMembers.length} Active Operatives</span>
                    <span>Top Donors & Veterans</span>
                  </div>

                  {syndicateMembers.map(member => (
                    <div
                      key={member.id}
                      className="p-3 bg-black/60 border border-purple-500/30 hover:border-purple-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-950 border border-purple-500/50 rounded-sm overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {member.characterAvatar ? (
                            <img referrerPolicy="no-referrer" src={(member.characterAvatar) || undefined} alt={member.characterName} className="w-full h-full object-cover" />
                          ) : (
                            <Users size={18} className="text-purple-400" />
                          )}
                        </div>

                        <div>
                          <div className="text-xs font-bold text-white uppercase flex items-center gap-2">
                            {member.role === 'owner' && <Crown size={13} className="text-amber-400" />}
                            {member.role === 'officer' && <Star size={13} className="text-purple-400" />}
                            {member.characterName || 'Operative'}
                            <span className="text-[10px] font-mono text-slate-400">
                              (Lvl {member.characterLevel || 1} • {member.characterFaction || 'Independent'})
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5 flex items-center gap-3">
                            <span>Rank: <strong className="text-purple-300 uppercase">{member.role}</strong></span>
                            <span>Donated: <strong className="text-amber-400">{(member.donatedCredits || 0).toLocaleString()} ‡</strong></span>
                            <span>Joined: {new Date(member.joinedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* LEADER ACTIONS */}
                      {isLeader && member.role !== 'owner' && (
                        <div className="flex items-center gap-1.5 self-end sm:self-auto">
                          {member.role !== 'officer' ? (
                            <button
                              onClick={() => handleUpdateRole(member, 'officer')}
                              className="px-2 py-1 bg-purple-950 border border-purple-500/50 text-purple-300 hover:bg-purple-800 hover:text-white text-[10px] font-mono uppercase tracking-wider"
                            >
                              Promote Officer
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUpdateRole(member, 'member')}
                              className="px-2 py-1 bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 text-[10px] font-mono uppercase tracking-wider"
                            >
                              Demote
                            </button>
                          )}
                          <button
                            onClick={() => handleKickMember(member)}
                            className="px-2 py-1 bg-red-950/60 border border-red-500/40 text-red-400 hover:bg-red-900 hover:text-white text-[10px] font-mono uppercase tracking-wider"
                          >
                            Expel
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* 3. ADVENTURES & EXPEDITION SQUADS TAB */}
              {activeTab === 'adventures' && (
                <div className="flex-1 flex flex-col overflow-hidden space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-purple-500/30 shrink-0">
                    <div className="text-xs font-mono text-slate-300">
                      Co-op Guild Expeditions & Squad Raids
                    </div>
                    <button
                      onClick={() => setShowNewAdventureModal(true)}
                      className="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <Plus size={13} /> Dispatch Custom Expedition
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    {adventures.length === 0 ? (
                      <div className="p-6 bg-black/60 border border-purple-500/30 text-center space-y-3">
                        <Compass size={28} className="mx-auto text-purple-400 opacity-60" />
                        <div className="text-xs font-mono text-slate-300">No active expedition squads recruiting right now.</div>
                        <div className="flex justify-center gap-2">
                          {PRESET_ADVENTURES.map(p => (
                            <button
                              key={p.title}
                              onClick={() => handleCreateAdventure(p)}
                              className="px-3 py-1.5 bg-purple-950/80 border border-purple-500/60 hover:bg-purple-800 text-purple-200 text-xs font-mono"
                            >
                              + Post {p.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      adventures.map(adv => {
                        const isMemberInSquad = adv.participants.some(p => p.characterId === activeCharacter?.id);
                        const isSquadLeader = adv.leaderCharacterId === activeCharacter?.id || isLeader;

                        return (
                          <div
                            key={adv.id}
                            className={`p-4 border space-y-3 transition-colors ${adv.status === 'completed' ? 'bg-emerald-950/20 border-emerald-500/40' : adv.status === 'failed' ? 'bg-red-950/20 border-red-500/40' : 'bg-black/70 border-purple-500/40'}`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-500/20 pb-2">
                              <div>
                                <div className="text-xs font-mono uppercase tracking-widest text-purple-400 font-bold flex items-center gap-2">
                                  <span>{adv.destination}</span>
                                  <span className={`px-2 py-0.5 text-[9px] uppercase font-bold ${adv.threatLevel === 'Lethal' || adv.threatLevel === 'Cosmic' ? 'bg-red-950 text-red-400 border border-red-600' : 'bg-amber-950 text-amber-400 border border-amber-600'}`}>
                                    {adv.threatLevel} Threat
                                  </span>
                                </div>
                                <h3 className="text-sm font-black text-white uppercase tracking-wider mt-0.5">{adv.title}</h3>
                              </div>

                              <div className="text-right text-xs font-mono">
                                <div className="text-amber-400 font-bold">Total Bounty: {adv.rewardCreditsTotal.toLocaleString()} ‡</div>
                                <div className="text-slate-400 text-[10px]">+{adv.rewardXp} XP • Supply Fee: {adv.costPerMember} ‡</div>
                              </div>
                            </div>

                            <p className="text-xs text-slate-300 leading-relaxed font-sans">{adv.description}</p>

                            {/* SQUAD MEMBERS LIST */}
                            <div className="space-y-1.5">
                              <div className="text-[10px] uppercase font-mono tracking-widest text-slate-400">
                                Squad Roster ({adv.participants.length}/{adv.maxSquadSize} Operatives):
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {adv.participants.map(p => (
                                  <div
                                    key={p.characterId}
                                    className="px-2.5 py-1 bg-purple-950/60 border border-purple-500/40 text-xs font-mono text-white flex items-center gap-1.5"
                                  >
                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                    {p.characterName}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* LOG SUMMARY IF COMPLETED */}
                            {adv.logSummary && (
                              <div className="p-2.5 bg-black/80 border border-slate-700 text-xs font-mono text-cyan-300">
                                {adv.logSummary}
                              </div>
                            )}

                            {/* ACTIONS */}
                            {adv.status === 'recruiting' && (
                              <div className="flex items-center justify-end gap-2 pt-2 border-t border-purple-500/20">
                                {!isMemberInSquad && (
                                  <button
                                    onClick={() => handleJoinAdventure(adv)}
                                    disabled={adv.participants.length >= adv.maxSquadSize}
                                    className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-40"
                                  >
                                    Join Squad ({adv.costPerMember} ‡)
                                  </button>
                                )}
                                {isSquadLeader && (
                                  <button
                                    onClick={() => handleLaunchExpedition(adv)}
                                    className="px-5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-widest transition-colors flex items-center gap-1.5"
                                  >
                                    <Zap size={13} /> Launch Expedition
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* 4. OPERATIONS TAB */}
              {activeTab === 'ops' && (
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                  <div className="text-xs font-mono text-slate-300 pb-2 border-b border-purple-500/30">
                    Direct Tactical Operations (Funded directly from the Guild Treasury)
                  </div>
                  {DEFAULT_OPERATIONS.map(op => (
                    <div
                      key={op.id}
                      className="p-4 bg-black/70 border border-purple-500/40 hover:border-amber-400 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white uppercase">{op.name}</span>
                          <span className="px-2 py-0.5 text-[9px] font-mono bg-purple-950 border border-purple-500/40 text-purple-300">{op.type}</span>
                        </div>
                        <div className="text-xs font-mono text-slate-400 mt-1 flex items-center gap-4">
                          <span>Vault Cost: <strong className="text-slate-200">{op.cost.toLocaleString()} ‡</strong></span>
                          <span>Bounty Yield: <strong className="text-emerald-400">+{op.reward.toLocaleString()} ‡</strong></span>
                          <span>Risk: <strong className={op.risk > 60 ? 'text-red-400' : 'text-amber-400'}>{op.risk}%</strong></span>
                        </div>
                      </div>

                      <button
                        onClick={() => executeOperation(op)}
                        disabled={(mySyndicate.credits || 0) < op.cost}
                        className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs uppercase tracking-widest transition-colors disabled:opacity-40 flex items-center gap-1.5"
                      >
                        <Zap size={12} /> Execute Op
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* 5. JOIN REQUESTS TAB (OFFICER ONLY) */}
              {activeTab === 'requests' && isOfficer && (
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                  <div className="text-xs font-mono text-slate-300 pb-2 border-b border-purple-500/30">
                    Pending Recruit Dossiers awaiting High Command Approval
                  </div>

                  {joinRequests.length === 0 ? (
                    <div className="text-center py-20 text-xs font-mono text-slate-500 uppercase tracking-widest">
                      No pending recruit applications.
                    </div>
                  ) : (
                    joinRequests.map(req => (
                      <div
                        key={req.id}
                        className="p-4 bg-black/80 border border-purple-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-purple-950 border border-purple-500/50 rounded-sm overflow-hidden flex-shrink-0 flex items-center justify-center">
                            {req.characterAvatar ? (
                              <img referrerPolicy="no-referrer" src={(req.characterAvatar) || undefined} alt={req.characterName} className="w-full h-full object-cover" />
                            ) : (
                              <Users size={20} className="text-purple-400" />
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white uppercase flex items-center gap-2">
                              {req.characterName}
                              <span className="text-xs font-mono text-purple-300">(Lvl {req.characterLevel || 1} • {req.characterFaction || 'Independent'})</span>
                            </div>
                            <div className="text-xs text-slate-300 italic mt-0.5">
                              "{req.applicationNote}"
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 mt-1">
                              Applied: {new Date(req.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAcceptRequest(req)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-widest transition-colors flex items-center gap-1.5"
                          >
                            <Check size={14} /> Accept & Send Gift
                          </button>
                          <button
                            onClick={() => handleRejectRequest(req.id)}
                            className="px-3 py-2 bg-slate-800 hover:bg-red-900 text-slate-300 hover:text-white font-bold text-xs uppercase tracking-widest transition-colors"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* PUBLIC SYNDICATE DIRECTORY */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono uppercase tracking-widest text-purple-300 font-bold flex items-center gap-2">
              <Shield size={16} /> Galactic Syndicate Registries ({syndicates.length})
            </h2>
            <div className="text-xs font-mono text-slate-400">
              Active Citizen: <strong className="text-white">{activeCharacter?.name || 'None'}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {syndicates.map(syn => (
              <div
                key={syn.id}
                className="glass-panel border border-purple-500/40 p-5 flex flex-col justify-between space-y-4 hover:border-purple-400 transition-all bg-[#0d0a17]/80 shadow-lg"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between border-b border-purple-500/30 pb-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-purple-400 font-bold">
                      {syn.factionAlignment || 'Syndicate Guild'}
                    </span>
                    <span className="text-[10px] font-mono text-amber-400 font-bold">
                      Vault: {(syn.credits || 0).toLocaleString()} ‡
                    </span>
                  </div>

                  <h3 className="text-base font-black text-white uppercase tracking-wider">
                    {syn.name}
                  </h3>

                  {syn.tagline && (
                    <div className="text-xs text-amber-300/90 font-mono italic">
                      "{syn.tagline}"
                    </div>
                  )}

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {syn.description}
                  </p>

                  <div className="p-2.5 bg-black/60 border border-purple-500/30 space-y-1 text-[11px] font-mono">
                    <div className="flex justify-between text-slate-400">
                      <span>Founder:</span>
                      <span className="text-slate-200">{syn.founderCharacterName || syn.founderName || 'Commander'}</span>
                    </div>
                    {syn.welcomeGiftCredits ? (
                      <div className="flex justify-between text-emerald-400">
                        <span>Welcome Bounty:</span>
                        <span className="font-bold">{syn.welcomeGiftCredits.toLocaleString()} ‡</span>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-purple-500/30">
                  <button
                    onClick={() => {
                      setSelectedSyndicateForDetails(syn);
                    }}
                    className="w-full py-1.5 bg-purple-950/60 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-xs font-mono uppercase tracking-wider transition-colors"
                  >
                    View Charter & Rules
                  </button>

                  <button
                    onClick={() => {
                      if (!activeCharacter) return alert("Select an active character first!");
                      setShowApplyModal(syn);
                    }}
                    className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                  >
                    <UserPlus size={13} /> Request to Join
                  </button>
                </div>
              </div>
            ))}

            {syndicates.length === 0 && (
              <div className="col-span-full text-center py-16 text-xs font-mono text-slate-500 border border-dashed border-purple-500/30 space-y-3">
                <Users size={32} className="mx-auto text-purple-400 opacity-40" />
                <div>No player syndicates registered in this star sector yet.</div>
                <button
                  onClick={() => setShowCreate(true)}
                  className="px-5 py-2 bg-purple-600 text-white font-bold text-xs uppercase tracking-widest"
                >
                  Be the First Guildmaster
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: APPLY TO JOIN SYNDICATE */}
      <AnimatePresence>
        {showApplyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0e0a19] border-2 border-purple-500 p-6 max-w-lg w-full space-y-4 shadow-[0_0_35px_rgba(168,85,247,0.4)]"
            >
              <div className="flex items-center justify-between border-b border-purple-500/40 pb-3">
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <UserPlus className="text-purple-400" size={18} /> Apply to Join {showApplyModal.name}
                </h3>
                <button onClick={() => setShowApplyModal(null)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="text-xs text-slate-300 font-sans leading-relaxed">
                Applying with active citizen: <strong>{activeCharacter?.name}</strong> (Lvl {activeCharacter?.level || 1} • {activeCharacter?.faction}).
                If accepted by High Command, you will be inducted into the roster and receive the guild welcome gift!
              </div>

              {showApplyModal.rules && (
                <div className="p-3 bg-black/70 border border-purple-500/30 space-y-1">
                  <div className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-bold">Syndicate Rules:</div>
                  <p className="text-xs text-slate-200 font-mono whitespace-pre-wrap">{showApplyModal.rules}</p>
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">
                  Introductory Pledge / Note to Guildmaster
                </label>
                <textarea
                  rows={3}
                  maxLength={200}
                  value={applicationPitch}
                  onChange={e => setApplicationPitch(e.target.value)}
                  placeholder="State your skills, loyalty, and reasons for joining..."
                  className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-purple-500/40">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(null)}
                  className="px-4 py-2 text-xs uppercase font-mono text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyToSyndicate}
                  disabled={isApplying}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-black text-xs uppercase tracking-widest transition-all disabled:opacity-40"
                >
                  {isApplying ? <RefreshCw size={14} className="animate-spin" /> : 'Transmit Application'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: HOLO-LETTER & CHARTER VIEWER */}
      <AnimatePresence>
        {(showWelcomeLetterModal || selectedSyndicateForDetails) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0b0816] border-2 border-purple-400 p-6 max-w-2xl w-full space-y-5 shadow-[0_0_40px_rgba(168,85,247,0.45)] relative"
            >
              {/* WAX SEAL BADGE */}
              <div className="flex items-center justify-between border-b border-purple-500/40 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 border-2 border-amber-200 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.5)]">
                    <Crown size={20} className="text-black" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white uppercase tracking-wider">
                      {(selectedSyndicateForDetails || mySyndicate)?.name}
                    </h3>
                    <div className="text-[10px] font-mono text-purple-300 uppercase">
                      Official Guild Charter & Code of Conduct
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowWelcomeLetterModal(false);
                    setSelectedSyndicateForDetails(null);
                  }}
                  className="text-slate-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {/* WELCOME LETTER DISPATCH */}
              <div className="p-4 bg-[#140e24] border border-purple-500/40 space-y-2 rounded-sm">
                <div className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 font-bold flex items-center gap-1.5">
                  <FileText size={12} /> Guildmaster Welcome Dispatch
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-serif italic whitespace-pre-wrap">
                  "{(selectedSyndicateForDetails || mySyndicate)?.welcomeLetter || 'Welcome to our ranks, Operative. Within this Syndicate, we forge our own destiny outside imperial tyranny and syndicate greed.'}"
                </p>
              </div>

              {/* RULES & CODE OF CONDUCT */}
              <div className="p-4 bg-[#140e24] border border-amber-500/40 space-y-2 rounded-sm">
                <div className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                  <ShieldCheck size={12} /> Mandatory Rules & Bylaws
                </div>
                <p className="text-xs text-slate-200 font-mono leading-relaxed whitespace-pre-wrap">
                  {(selectedSyndicateForDetails || mySyndicate)?.rules || '1. Absolute loyalty to the Syndicate.\n2. Defend fellow guild members.\n3. Honor all bounty contracts.'}
                </p>
              </div>

              {/* WELCOME GIFT SPEC */}
              <div className="flex items-center justify-between p-3.5 bg-emerald-950/40 border border-emerald-500/40 text-xs font-mono">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <Gift size={16} /> Inducted Member Welcome Gift:
                </div>
                <div className="text-emerald-400 font-black text-sm">
                  {((selectedSyndicateForDetails || mySyndicate)?.welcomeGiftCredits || 0).toLocaleString()} ‡ Credits Bonus
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => {
                    setShowWelcomeLetterModal(false);
                    setSelectedSyndicateForDetails(null);
                  }}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-widest font-mono"
                >
                  Acknowledge & Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: EDIT CHARTER, RULES & GIFT (LEADER) */}
      <AnimatePresence>
        {showEditCharterModal && mySyndicate && isLeader && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0e0a19] border-2 border-purple-500 p-6 max-w-xl w-full space-y-4 shadow-[0_0_35px_rgba(168,85,247,0.4)]"
            >
              <div className="flex items-center justify-between border-b border-purple-500/40 pb-3">
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="text-purple-400" size={18} /> Edit Syndicate Charter & Rules
                </h3>
                <button onClick={() => setShowEditCharterModal(false)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-amber-400 mb-1">
                    Syndicate Rules & Code of Conduct
                  </label>
                  <textarea
                    rows={4}
                    maxLength={350}
                    value={editRules}
                    onChange={e => setEditRules(e.target.value)}
                    className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-cyan-400 mb-1">
                    Official Welcome Letter
                  </label>
                  <textarea
                    rows={4}
                    maxLength={400}
                    value={editWelcomeLetter}
                    onChange={e => setEditWelcomeLetter(e.target.value)}
                    className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-emerald-400 mb-1">
                    Welcome Gift Bonus (Credits Disbursed from Vault upon Acceptance)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10000"
                    value={editWelcomeGiftCredits}
                    onChange={e => setEditWelcomeGiftCredits(Number(e.target.value))}
                    className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-purple-500/40">
                <button
                  type="button"
                  onClick={() => setShowEditCharterModal(false)}
                  className="px-4 py-2 text-xs uppercase font-mono text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveCharter}
                  disabled={isSavingCharter}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-widest transition-colors disabled:opacity-40"
                >
                  {isSavingCharter ? <RefreshCw size={14} className="animate-spin" /> : 'Save Adjustments'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: DISPATCH CUSTOM ADVENTURE */}
      <AnimatePresence>
        {showNewAdventureModal && mySyndicate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0e0a19] border-2 border-purple-500 p-6 max-w-xl w-full space-y-4 shadow-[0_0_35px_rgba(168,85,247,0.4)]"
            >
              <div className="flex items-center justify-between border-b border-purple-500/40 pb-3">
                <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Compass className="text-purple-400" size={18} /> Post Syndicate Co-op Expedition
                </h3>
                <button onClick={() => setShowNewAdventureModal(false)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Expedition Title *</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={customAdvTitle}
                    onChange={e => setCustomAdvTitle(e.target.value)}
                    placeholder="e.g. Infiltrate Imperial Vault on Foundry IX"
                    className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Destination Sector</label>
                    <input
                      type="text"
                      maxLength={30}
                      value={customAdvDest}
                      onChange={e => setCustomAdvDest(e.target.value)}
                      placeholder="e.g. Steppehaven Deep Wastes"
                      className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Threat Level</label>
                    <select
                      value={customAdvThreat}
                      onChange={e => setCustomAdvThreat(e.target.value as any)}
                      className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                    >
                      <option value="Low">Low Threat</option>
                      <option value="Moderate">Moderate Threat</option>
                      <option value="Dangerous">Dangerous Threat</option>
                      <option value="Lethal">Lethal Threat</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Squad Limit</label>
                    <input
                      type="number"
                      min="2"
                      max="8"
                      value={customAdvSquadSize}
                      onChange={e => setCustomAdvSquadSize(Number(e.target.value))}
                      className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Cost Per Member</label>
                    <input
                      type="number"
                      min="0"
                      value={customAdvCost}
                      onChange={e => setCustomAdvCost(Number(e.target.value))}
                      className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Total Bounty ‡</label>
                    <input
                      type="number"
                      min="1000"
                      value={customAdvReward}
                      onChange={e => setCustomAdvReward(Number(e.target.value))}
                      className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-widest text-purple-300 mb-1">Tactical Briefing / Description</label>
                  <textarea
                    rows={3}
                    maxLength={200}
                    value={customAdvDesc}
                    onChange={e => setCustomAdvDesc(e.target.value)}
                    placeholder="Provide intel on defense forces, loot distribution, and extraction protocols..."
                    className="w-full bg-black border border-purple-500/50 text-white px-3 py-2 text-xs focus:outline-none focus:border-purple-400 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-purple-500/40">
                <button
                  type="button"
                  onClick={() => setShowNewAdventureModal(false)}
                  className="px-4 py-2 text-xs uppercase font-mono text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleCreateAdventure()}
                  disabled={isLaunchingAdv || !customAdvTitle.trim()}
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold text-xs uppercase tracking-widest transition-colors disabled:opacity-40"
                >
                  {isLaunchingAdv ? <RefreshCw size={14} className="animate-spin" /> : 'Post to Adventures Board'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
