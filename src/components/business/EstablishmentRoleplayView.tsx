import React, { useState, useEffect, useRef } from 'react';
import { 
  PlayerBusiness, 
  EstablishmentMessage, 
  TavernCustomDrink, 
  HoloNetAdvertisement, 
  Companion 
} from '../../types';
import { getDb } from '../../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  increment,
  limit
} from 'firebase/firestore';
import { 
  Beer, 
  Coins, 
  Shield, 
  Radio, 
  Users, 
  Sparkles, 
  Send, 
  Image as ImageIcon, 
  Megaphone, 
  X, 
  Volume2, 
  Flame, 
  Dice5, 
  Coffee, 
  Bot, 
  Check, 
  ArrowLeft, 
  Smile, 
  Building2, 
  Crown,
  ChevronRight,
  TrendingUp,
  Info,
  RefreshCw,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playUiClick, playCreditChime, playUpgradeFanfare, playAlert } from '../../lib/audio';

const VENUE_IMAGE_PRESETS = [
  {
    name: 'Neon Speakeasy (Neon Spire)',
    url: '',
    tag: 'Cyberpunk Underworld'
  },
  {
    name: 'Outland Cantina (Solara Dune)',
    url: '',
    tag: 'Desert Oasis'
  },
  {
    name: 'Sky Spire Lounge (Aeros Cloud)',
    url: '',
    tag: 'High-Society Luxury'
  },
  {
    name: 'Industrial Shipwright Pub (Valkor)',
    url: '',
    tag: 'Spacer Docks'
  },
  {
    name: 'Valkyrian Valdrium Tavern (Valdris)',
    url: '',
    tag: 'Warrior Sanctuary'
  },
  {
    name: 'Ancient Obsidian Crypt Lounge (Veyron Abyss)',
    url: '',
    tag: 'Dark Temple'
  },
  {
    name: 'Gilded Spire Casino Vault (Gilded Spire)',
    url: '',
    tag: 'VIP Gaming'
  },
  {
    name: 'Aethelgard Prime Upper-Crust Bistro (Aethelgard Prime)',
    url: '',
    tag: 'Senate District'
  }
];

const DEFAULT_DRINKS: TavernCustomDrink[] = [
  {
    id: 'd1',
    name: 'Valkorian Reserve Ale',
    price: 75,
    description: 'Crisp, malted starship ale fermented in the shipyards of Coronet City.',
    effectBuff: '+5% Reflexes for 30m',
    iconName: 'Beer',
    rarity: 'Standard'
  },
  {
    id: 'd2',
    name: 'Solara Dune Twin Sunset Cocktail',
    price: 150,
    description: 'Layered citrus spirits with a hint of lum and crystallized desert spice.',
    effectBuff: '+10% Persuasion for 1h',
    iconName: 'Coffee',
    rarity: 'Premium'
  },
  {
    id: 'd3',
    name: 'Valkyrian Tihaar Spirit',
    price: 350,
    description: 'Potent, triple-distilled spirit favored by Valkyrian warriors before battle.',
    effectBuff: '+15% Combat Morale',
    iconName: 'Flame',
    rarity: 'Exotic'
  },
  {
    id: 'd4',
    name: 'Shadowport Spice Cordial',
    price: 500,
    description: 'Black-market distillation smuggled from the Nebula Dust hives of Vortex Maw.',
    effectBuff: '+20% Stealth & Luck',
    iconName: 'Sparkles',
    rarity: 'Outlaw'
  }
];

interface EstablishmentRoleplayViewProps {
  business: PlayerBusiness;
  playerName: string;
  playerFaction?: string;
  playerCredits: number;
  playerAvatarUrl?: string;
  isOwner: boolean;
  onBack: () => void;
  onUpdateBusiness: (updated: PlayerBusiness) => Promise<void>;
  onCreditTransaction: (delta: number) => Promise<void>;
}

export default function EstablishmentRoleplayView({
  business,
  playerName,
  playerFaction = 'Independent',
  playerCredits,
  playerAvatarUrl,
  isOwner,
  onBack,
  onUpdateBusiness,
  onCreditTransaction
}: EstablishmentRoleplayViewProps) {
  const [messages, setMessages] = useState<EstablishmentMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [messageMode, setMessageMode] = useState<'chat' | 'action'>('chat');
  const [isAiResponding, setIsAiResponding] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showAdModal, setShowAdModal] = useState(false);
  const [showDrinkMenuModal, setShowDrinkMenuModal] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState(business.imageUrl || '');
  const [isBroadcastingAd, setIsBroadcastingAd] = useState(false);
  const [selectedAdTier, setSelectedAdTier] = useState<'Planetary Holo-Flyer' | 'Sector StarNet Broadcast' | 'Galaxy Prime Time Blitz'>('Sector StarNet Broadcast');
  const [generatedAdScript, setGeneratedAdScript] = useState<any>(null);
  const [isGeneratingAd, setIsGeneratingAd] = useState(false);
  const [patronFootTraffic, setPatronFootTraffic] = useState(Math.floor(Math.random() * 15) + 12);
  const [isRollingDice, setIsRollingDice] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiResponding]);

  // Real-time Firestore sync for this establishment's comms room
  useEffect(() => {
    if (!business?.id) return;
    const db = getDb();
    const q = query(
      collection(db, 'establishment_messages'),
      where('businessId', '==', business.id),
      orderBy('createdAt', 'asc'),
      limit(60)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EstablishmentMessage));
        setMessages(loaded);
      } else {
        // Seed initial welcoming message from venue barkeep
        const initialMsg: EstablishmentMessage = {
          establishmentId: business.id,
          businessId: business.id,
          businessName: business.name,
          userId: 'system_barkeep',
          senderName: `Barkeep of ${business.name}`,
          senderRole: 'barkeep',
          senderFaction: 'Independent',
          senderAvatar: '',
          text: `*Wipes the polished counter and sets down clean crystal glasses* "Welcome to ${business.name} on ${business.planet}. Find a booth, order a chilled brew, or join the comms channel. Credits are always welcome."`,
          type: 'chat',
          isAi: true,
          createdAt: Date.now()
        };
        setMessages([initialMsg]);
      }
    }, (err) => {
      console.error("Establishment comms sync error:", err);
    });

    return () => unsub();
  }, [business?.id]);

  // Post user message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim()) return;

    playUiClick();
    const textToSend = inputMessage.trim();
    setInputMessage('');

    const newMsg: EstablishmentMessage = {
      establishmentId: business.id,
      businessId: business.id,
      businessName: business.name,
      userId: playerName,
      senderName: playerName,
      senderRole: isOwner ? 'owner' : 'patron',
      senderFaction: playerFaction,
      senderAvatar: playerAvatarUrl || '',
      text: messageMode === 'action' ? `*${textToSend}*` : textToSend,
      type: messageMode === 'action' ? 'action' : 'chat',
      createdAt: Date.now()
    };

    try {
      const db = getDb();
      await addDoc(collection(db, 'establishment_messages'), newMsg);

      // Trigger AI patron reaction if it was directed or natural
      triggerAiPatronResponse('ambient_chatter', textToSend);
    } catch (err) {
      console.error("Failed to post message:", err);
    }
  };

  // Trigger an AI Patron / Barkeep / Visitor to talk in establishment comms
  const triggerAiPatronResponse = async (
    triggerType: 'patron_entry' | 'barkeep_response' | 'dice_challenge' | 'drink_order' | 'ambient_chatter' = 'ambient_chatter',
    contextText?: string,
    forcedArchetype?: string
  ) => {
    if (isAiResponding) return;
    setIsAiResponding(true);

    try {
      const archetypes = ['Bounty Hunter', 'Smuggler', 'Dark Order Officer', 'Force Scholar', 'Valkyrian', 'High Roller', 'Spacer Merchant'];
      const chosenArchetype = forcedArchetype || archetypes[Math.floor(Math.random() * archetypes.length)];

      const res = await fetch('/api/ai/establishment/roleplay-chatter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          establishmentName: business.name,
          industry: business.industry,
          planet: business.planet,
          sector: business.sectorName || 'Mid Rim',
          ownerName: business.characterId ? 'Proprietor' : playerName,
          specialization: business.specialization || 'Cantina Lounge',
          recentMessages: messages.slice(-5),
          playerName,
          playerFaction,
          triggerType,
          selectedPatronArchetype: chosenArchetype
        })
      });

      const data = await res.json();
      if (data && data.reply) {
        const aiMsg: EstablishmentMessage = {
          establishmentId: business.id,
          businessId: business.id,
          businessName: business.name,
          userId: `ai_${Date.now()}`,
          senderName: data.senderName || `${chosenArchetype} Patron`,
          senderRole: data.senderRole || 'ai_patron',
          senderFaction: data.senderFaction || 'Independent',
          senderAvatar: data.senderAvatar || '',
          text: data.reply,
          type: data.type || 'chat',
          isAi: true,
          tipAmount: data.tipAmount || 0,
          drinkOrdered: data.drinkOrdered || undefined,
          createdAt: Date.now()
        };

        const db = getDb();
        await addDoc(collection(db, 'establishment_messages'), aiMsg);

        // If AI tipped or ordered, credit the business vault!
        if (data.tipAmount && data.tipAmount > 0) {
          await updateDoc(doc(db, 'player_businesses', business.id), {
            vault: increment(data.tipAmount),
            totalLifetimeRevenue: increment(data.tipAmount)
          });
        }

        // Store memory of encounter
        if (data.topicDiscussed) {
          await fetch('/api/ai/memory/embed-and-store', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              agentId: data.senderName || 'Establishment_Patron',
              characterId: playerName,
              text: `Encountered ${playerName} inside ${business.name} on ${business.planet}: ${data.topicDiscussed}`,
              type: 'episodic',
              sourceSpeaker: data.senderName || 'Patron'
            })
          });
        }
      }
    } catch (e) {
      console.error("AI response error:", e);
    } finally {
      setIsAiResponding(false);
    }
  };

  // Handle ordering a drink from menu
  const handleOrderDrink = async (drink: TavernCustomDrink) => {
    if (playerCredits < drink.price) {
      alert("Insufficient credits to order this refreshment.");
      return;
    }

    playCreditChime();
    setShowDrinkMenuModal(false);

    try {
      await onCreditTransaction(-drink.price);
      const db = getDb();

      // Add to business vault
      await updateDoc(doc(db, 'player_businesses', business.id), {
        vault: increment(drink.price),
        totalLifetimeRevenue: increment(drink.price)
      });

      // Post order message
      const orderMsg: EstablishmentMessage = {
        establishmentId: business.id,
        businessId: business.id,
        businessName: business.name,
        userId: playerName,
        senderName: playerName,
        senderRole: isOwner ? 'owner' : 'patron',
        senderFaction: playerFaction,
        senderAvatar: playerAvatarUrl,
        text: `*Orders a glass of ${drink.name} from the bar and transfers ${drink.price} Credits into the venue vault* "Pour a fresh glass of ${drink.name}!"`,
        type: 'order_drink',
        drinkOrdered: drink.name,
        tipAmount: drink.price,
        createdAt: Date.now()
      };
      await addDoc(collection(db, 'establishment_messages'), orderMsg);

      // Barkeep pours drink
      setTimeout(() => {
        triggerAiPatronResponse('drink_order', drink.name);
      }, 1000);
    } catch (e) {
      console.error("Failed to order drink:", e);
    }
  };

  // Handle Sabacc Dice Roll Challenge
  const handleRollDice = async () => {
    if (isRollingDice) return;
    setIsRollingDice(true);
    playUiClick();

    const playerRoll = Math.floor(Math.random() * 12) + 1;
    const opponentRoll = Math.floor(Math.random() * 12) + 1;
    const isWin = playerRoll >= opponentRoll;

    const diceMsg: EstablishmentMessage = {
      establishmentId: business.id,
      businessId: business.id,
      businessName: business.name,
      userId: playerName,
      senderName: playerName,
      senderRole: isOwner ? 'owner' : 'patron',
      senderFaction: playerFaction,
      senderAvatar: playerAvatarUrl,
      text: `*Rattles the heavy chance cubes in hand and tosses them across the starfall table* [Roll: ${playerRoll} vs Table: ${opponentRoll}] — ${isWin ? 'Pure Starfall Victory!' : 'The House takes the roll!'}`,
      type: 'dice_roll',
      diceRollResult: {
        player: playerRoll,
        opponent: opponentRoll,
        outcome: isWin ? 'Won' : 'Lost'
      },
      createdAt: Date.now()
    };

    try {
      const db = getDb();
      await addDoc(collection(db, 'establishment_messages'), diceMsg);

      setTimeout(() => {
        setIsRollingDice(false);
        triggerAiPatronResponse('dice_challenge');
      }, 1200);
    } catch (e) {
      setIsRollingDice(false);
    }
  };

  // Save custom image
  const handleSaveImage = async (url: string) => {
    playUiClick();
    const updated: PlayerBusiness = {
      ...business,
      imageUrl: url
    };
    await onUpdateBusiness(updated);
    setCustomImageUrl(url);
    setShowImageModal(false);
  };

  // Generate HoloNet Advertisement
  const handleGenerateAdScript = async () => {
    setIsGeneratingAd(true);
    try {
      const res = await fetch('/api/ai/establishment/generate-advertisement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: business.name,
          industry: business.industry,
          planet: business.planet,
          sector: business.sectorName || 'Mid Rim',
          ownerName: playerName,
          specialization: business.specialization,
          campaignTier: selectedAdTier
        })
      });
      const data = await res.json();
      setGeneratedAdScript(data);
    } catch (e) {
      console.error("Failed to generate ad script:", e);
    } finally {
      setIsGeneratingAd(false);
    }
  };

  // Broadcast Advertisement to the Galaxy
  const handleLaunchAdBroadcast = async () => {
    const tierCosts = {
      'Planetary Holo-Flyer': 5000,
      'Sector StarNet Broadcast': 15000,
      'Galaxy Prime Time Blitz': 35000
    };
    const tierMultipliers = {
      'Planetary Holo-Flyer': 1.25,
      'Sector StarNet Broadcast': 1.6,
      'Galaxy Prime Time Blitz': 2.2
    };
    const cost = tierCosts[selectedAdTier];

    if (playerCredits < cost) {
      alert(`Insufficient credits for this broadcast tier (${cost.toLocaleString()} Credits required).`);
      return;
    }

    setIsBroadcastingAd(true);
    playUpgradeFanfare();

    try {
      await onCreditTransaction(-cost);
      const db = getDb();

      // 1. Post to HoloNet Ads Collection
      const adDoc: HoloNetAdvertisement = {
        businessId: business.id,
        businessName: business.name,
        ownerCharacterId: playerName,
        ownerName: playerName,
        planet: business.planet,
        sector: business.sectorName || 'Mid Rim',
        headline: generatedAdScript?.headline || `[STARNET PROMO] Visit ${business.name} on ${business.planet}!`,
        tagline: generatedAdScript?.tagline || `Top-Tier Hospitality and High-Stakes Intrigue.`,
        industry: business.industry,
        campaignTier: selectedAdTier,
        multiplier: tierMultipliers[selectedAdTier],
        imageUrl: business.imageUrl,
        promotionalOffer: generatedAdScript?.promotionalOffer || 'Complimentary first round for off-world pilots!',
        cost,
        durationHours: 24,
        expiresAt: Date.now() + (24 * 60 * 60 * 1000),
        createdAt: Date.now()
      };
      await addDoc(collection(db, 'holonet_ads'), adDoc);

      // 2. Post News Headline to Galaxy HoloNet
      await addDoc(collection(db, 'holonet_news'), {
        headline: adDoc.headline,
        content: generatedAdScript?.content || `${business.name} proprietor ${playerName} has launched a galaxy-wide invitation across all sub-space frequencies.`,
        reporterName: 'StarNet Commercial Syndicate',
        reporterSource: 'Galaxy Prime Broadcast',
        category: 'economy',
        importance: selectedAdTier === 'Galaxy Prime Time Blitz' ? 'headline' : 'bulletin',
        relatedCharacterName: playerName,
        createdAt: Date.now()
      });

      // 3. Update business active campaign
      const updated: PlayerBusiness = {
        ...business,
        activeCampaign: {
          name: `${selectedAdTier} (${adDoc.tagline})`,
          multiplier: tierMultipliers[selectedAdTier],
          endsAt: Date.now() + (24 * 60 * 60 * 1000)
        }
      };
      await onUpdateBusiness(updated);

      // 4. Announce in room and spawn AI patrons
      const broadcastRoomMsg: EstablishmentMessage = {
        establishmentId: business.id,
        businessId: business.id,
        businessName: business.name,
        userId: 'system_holonet',
        senderName: 'Galactic StarNet Relay',
        senderRole: 'barkeep',
        senderAvatar: '',
        text: `[GALAXY BROADCAST TRANSMITTED] "${adDoc.headline}" — Foot traffic surging across ${business.planet}!`,
        type: 'announcement',
        createdAt: Date.now()
      };
      await addDoc(collection(db, 'establishment_messages'), broadcastRoomMsg);

      setPatronFootTraffic(p => p + Math.floor(Math.random() * 20) + 15);
      setShowAdModal(false);

      // Summon VIP AI patron visit
      setTimeout(() => {
        triggerAiPatronResponse('patron_entry', undefined, 'High Roller');
      }, 1500);

    } catch (e) {
      console.error("Ad Broadcast failed:", e);
    } finally {
      setIsBroadcastingAd(false);
    }
  };

  const displayImage = business.imageUrl || '';

  return (
    <div className="space-y-6">
      {/* Top Navigation & Venue Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl bg-zinc-950">
        {/* Background Image with Ambient Glow Overlays */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden">
          <img 
            src={(displayImage) || undefined} 
            alt={business.name} 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{ backgroundColor: business.bannerColor || '#f59e0b' }}
          />

          {/* Top Bar Controls */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/60 hover:bg-black/90 text-zinc-200 border border-zinc-700/60 backdrop-blur-md transition-all text-xs font-bold shadow-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Exit to Holdings</span>
            </button>

            <div className="flex items-center gap-2">
              {isOwner && (
                <>
                  <button
                    onClick={() => {
                      playUiClick();
                      setShowImageModal(true);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-amber-300 border border-amber-500/40 backdrop-blur-md transition-all text-xs font-bold shadow-lg"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Set Venue Image</span>
                  </button>

                  <button
                    onClick={() => {
                      playUiClick();
                      handleGenerateAdScript();
                      setShowAdModal(true);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95"
                  >
                    <Megaphone className="w-4 h-4" />
                    <span>Advertise to Galaxy</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Venue Info Overlay Bottom */}
          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-4 z-10">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/30 text-amber-300 border border-amber-500/40 backdrop-blur-md">
                  {business.industry}
                </span>
                <span className="text-xs text-zinc-300 font-semibold flex items-center gap-1">
                  <span>📍 {business.planet}</span>
                  <span className="text-zinc-500">•</span>
                  <span>{business.sectorName || 'Mid Rim Sector'}</span>
                </span>
                {isOwner && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Owned by You
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-md">
                {business.name}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-300 max-w-xl line-clamp-1 drop-shadow">
                {business.description || `${business.specialization || 'Prime hospitality holding'} welcoming spacers, traders, and syndicate syndics.`}
              </p>
            </div>

            {/* Quick Metrics Capsule */}
            <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md p-2 rounded-2xl border border-zinc-800">
              <div className="px-3 py-1 text-center">
                <div className="text-[10px] text-zinc-400 uppercase font-semibold">Foot Traffic</div>
                <div className="text-sm font-bold text-white flex items-center justify-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>{patronFootTraffic} Spacers</span>
                </div>
              </div>
              <div className="w-px h-8 bg-zinc-800" />
              <div className="px-3 py-1 text-center">
                <div className="text-[10px] text-zinc-400 uppercase font-semibold">Security Grid</div>
                <div className="text-sm font-bold text-emerald-400 flex items-center justify-center gap-1">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Tier {business.upgrades?.security || 1}/5</span>
                </div>
              </div>
              <div className="w-px h-8 bg-zinc-800" />
              <div className="px-3 py-1 text-center">
                <div className="text-[10px] text-zinc-400 uppercase font-semibold">Vault Profits</div>
                <div className="text-sm font-bold text-amber-300 flex items-center justify-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  <span>{(business.vault || 0).toLocaleString()} ‡</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active Broadcast Marquee Banner */}
        {business.activeCampaign && business.activeCampaign.endsAt > Date.now() && (
          <div className="bg-amber-500/10 border-t border-b border-amber-500/30 px-4 py-2 flex items-center justify-between text-xs text-amber-300">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="font-bold">Active StarNet Broadcast:</span>
              <span className="text-zinc-200">{business.activeCampaign.name}</span>
            </div>
            <span className="font-mono text-[11px] bg-amber-500/20 px-2 py-0.5 rounded text-amber-400 border border-amber-500/30">
              {business.activeCampaign.multiplier}x Multiplier Active
            </span>
          </div>
        )}
      </div>

      {/* Main Interactive Space: Roleplay Comms Channel + Venue Interactive Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Live Establishment Roleplay Comms Feed */}
        <div className="lg:col-span-2 flex flex-col h-[650px] bg-zinc-950/80 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
          {/* Comms Channel Header */}
          <div className="p-4 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50" />
              <span className="font-bold text-sm text-zinc-100">Establishment Local Sub-Space Comms</span>
              <span className="text-xs text-zinc-500 font-mono">[{business.planet}.SEC-4]</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playUiClick();
                  triggerAiPatronResponse('patron_entry');
                }}
                disabled={isAiResponding}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-all border border-zinc-700/60"
                title="Summon random AI patrons to enter the room"
              >
                <Bot className="w-3.5 h-3.5 text-amber-400" />
                <span>Summon Spacers</span>
              </button>

              <button
                onClick={() => {
                  playUiClick();
                  setShowDrinkMenuModal(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold transition-all border border-amber-500/30"
              >
                <Beer className="w-3.5 h-3.5" />
                <span>Order Drink</span>
              </button>

              <button
                onClick={handleRollDice}
                disabled={isRollingDice}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-all border border-zinc-700/60"
                title="Roll Starfall dice with patrons"
              >
                <Dice5 className={`w-3.5 h-3.5 text-emerald-400 ${isRollingDice ? 'animate-spin' : ''}`} />
                <span>Roll Dice</span>
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/40">
            {messages.map((msg, idx) => {
              const isMe = msg.userId === playerName;
              const isAction = msg.type === 'action';
              const isAnnouncement = msg.type === 'announcement';
              const isOrder = msg.type === 'order_drink';
              const isDice = msg.type === 'dice_roll';

              if (isAnnouncement) {
                return (
                  <div key={msg.id || idx} className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-1 my-2">
                    <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wide flex items-center justify-center gap-1.5">
                      <Megaphone className="w-3.5 h-3.5" />
                      <span>{msg.senderName}</span>
                    </div>
                    <p className="text-xs text-zinc-200">{msg.text}</p>
                  </div>
                );
              }

              return (
                <div 
                  key={msg.id || idx}
                  className={`flex gap-3 items-start ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {/* Avatar */}
                  <img 
                    src={msg.senderAvatar || undefined} 
                    alt={msg.senderName}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-xl object-cover border border-zinc-700/60 shrink-0 shadow"
                  />

                  {/* Message Bubble */}
                  <div className={`space-y-1 max-w-[80%] ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className={`flex items-center gap-2 text-[11px] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                      <span className="font-bold text-zinc-200">{msg.senderName}</span>
                      {msg.senderRole && (
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-semibold uppercase ${
                          msg.senderRole === 'owner' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          msg.senderRole === 'barkeep' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                          msg.senderRole === 'companion' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                          'bg-zinc-800 text-zinc-400'
                        }`}>
                          {msg.senderRole}
                        </span>
                      )}
                      {msg.senderFaction && (
                        <span className="text-[10px] text-zinc-500">• {msg.senderFaction}</span>
                      )}
                    </div>

                    <div className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-md ${
                      isMe 
                        ? 'bg-amber-500/20 text-amber-100 border border-amber-500/30 rounded-tr-none'
                        : msg.isAi 
                          ? 'bg-zinc-900/90 text-zinc-200 border border-zinc-800 rounded-tl-none'
                          : 'bg-zinc-800/80 text-zinc-200 border border-zinc-700/50 rounded-tl-none'
                    } ${isAction ? 'italic text-amber-200/90' : ''}`}>
                      {msg.text}

                      {isOrder && msg.tipAmount && (
                        <div className="mt-2 pt-2 border-t border-amber-500/20 flex items-center gap-1.5 text-[10px] text-amber-300 font-bold">
                          <Coins className="w-3 h-3" />
                          <span>+{msg.tipAmount} Credits added to Establishment Vault</span>
                        </div>
                      )}

                      {isDice && msg.diceRollResult && (
                        <div className="mt-2 pt-2 border-t border-zinc-700/40 flex items-center justify-between text-[11px] font-mono font-bold">
                          <span className="text-zinc-400">Starfall Result:</span>
                          <span className={msg.diceRollResult.outcome === 'Won' ? 'text-emerald-400' : 'text-amber-400'}>
                            {msg.diceRollResult.outcome} ({msg.diceRollResult.player} vs {msg.diceRollResult.opponent})
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isAiResponding && (
              <div className="flex items-center gap-2 text-xs text-zinc-500 italic p-2 animate-pulse">
                <Bot className="w-4 h-4 text-amber-400" />
                <span>Patrons and barkeep are responding...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Comms Input Bar */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-zinc-800 bg-zinc-900/70 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMessageMode(m => m === 'chat' ? 'action' : 'chat')}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-colors border ${
                messageMode === 'action'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-zinc-800 text-zinc-400 border-zinc-700'
              }`}
              title="Toggle Roleplay Action mode (*action*)"
            >
              {messageMode === 'action' ? '*Action*' : 'Say'}
            </button>

            <input 
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={messageMode === 'action' ? 'Describe physical action (e.g. leans on counter and slides credits)...' : `Speak in ${business.name}...`}
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
            />

            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-amber-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Column: Venue Menu, Jukebox & VIP Booths */}
        <div className="space-y-6">
          {/* Venue Special Refreshment Menu */}
          <div className="p-5 rounded-3xl bg-zinc-950/80 border border-zinc-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Beer className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm text-zinc-100">House Refreshment Menu</h3>
              </div>
              <span className="text-[10px] text-zinc-500 uppercase font-semibold">Vault Linked</span>
            </div>

            <div className="space-y-2.5">
              {DEFAULT_DRINKS.map((drink) => (
                <div 
                  key={drink.id}
                  className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 hover:border-amber-500/30 transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-white group-hover:text-amber-300 transition-colors">
                        {drink.name}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400">
                        {drink.rarity}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 line-clamp-1">{drink.description}</p>
                    <span className="text-[10px] text-emerald-400 font-semibold">{drink.effectBuff}</span>
                  </div>

                  <button
                    onClick={() => handleOrderDrink(drink)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500 text-amber-300 hover:text-black font-bold text-xs border border-amber-500/30 transition-all shrink-0 active:scale-95"
                  >
                    {drink.price} ‡
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions & Amenities */}
          <div className="p-5 rounded-3xl bg-zinc-950/80 border border-zinc-800 space-y-4 shadow-xl">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-sm text-zinc-100">Establishment Amenities</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => triggerAiPatronResponse('barkeep_response')}
                className="p-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-all text-left space-y-1"
              >
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Coffee className="w-3.5 h-3.5 text-amber-400" />
                  <span>Ask Barkeep</span>
                </div>
                <p className="text-[10px] text-zinc-400">Hear sector rumors & praise</p>
              </button>

              <button
                onClick={handleRollDice}
                className="p-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-all text-left space-y-1"
              >
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Dice5 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Starfall Table</span>
                </div>
                <p className="text-[10px] text-zinc-400">Bet with local gamblers</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL 1: SET VENUE IMAGE & GALLERY PRESETS */}
      <AnimatePresence>
        {showImageModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-6 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-black text-white">Set Venue Image & Visual Atmosphere</h3>
                </div>
                <button 
                  onClick={() => setShowImageModal(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                {/* Custom Image URL Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase">Custom Image URL</label>
                  <div className="flex gap-2">
                    <input 
                      type="url"
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      placeholder=""
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                    <button
                      onClick={() => handleSaveImage(customImageUrl)}
                      disabled={!customImageUrl.trim()}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs disabled:opacity-50 transition-all shadow-md"
                    >
                      Save URL
                    </button>
                  </div>
                </div>

                {/* Curated Sci-Fi Venue Gallery */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase">Or Select from Galactic Venue Presets</label>
                  <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
                    {VENUE_IMAGE_PRESETS.map((preset) => (
                      <div 
                        key={preset.name}
                        onClick={() => handleSaveImage(preset.url)}
                        className="group relative rounded-2xl overflow-hidden border border-zinc-800 hover:border-amber-500 cursor-pointer transition-all shadow-md"
                      >
                        <img 
                          src={(preset.url) || undefined} 
                          alt={preset.name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3 flex flex-col justify-end">
                          <span className="text-[10px] font-extrabold text-amber-300 uppercase">{preset.tag}</span>
                          <span className="text-xs font-bold text-white leading-tight">{preset.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: GALACTIC HOLONET ADVERTISING CAMPAIGN */}
      <AnimatePresence>
        {showAdModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-6 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-amber-400" />
                  <div>
                    <h3 className="text-lg font-black text-white">Advertise {business.name} to the Galaxy</h3>
                    <p className="text-xs text-zinc-400">Broadcast commercial transmissions across StarNet news feeds</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAdModal(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                {/* Broadcast Tier Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase">Select Advertising Broadcast Tier</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { tier: 'Planetary Holo-Flyer', cost: 5000, multi: '+25%', desc: 'Local sub-space relay on ' + business.planet },
                      { tier: 'Sector StarNet Broadcast', cost: 15000, multi: '+60%', desc: 'StarNet commercial across Mid Rim sector' },
                      { tier: 'Galaxy Prime Time Blitz', cost: 35000, multi: '+120%', desc: 'Prime time galaxy broadcast with VIP summons' }
                    ].map((pkg) => (
                      <div
                        key={pkg.tier}
                        onClick={() => setSelectedAdTier(pkg.tier as any)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          selectedAdTier === pkg.tier
                            ? 'bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-500/10'
                            : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <div className="font-bold text-xs text-white">{pkg.tier}</div>
                        <div className="text-amber-400 font-extrabold text-sm my-1">{pkg.cost.toLocaleString()} ‡</div>
                        <div className="text-[10px] text-emerald-400 font-semibold">{pkg.multi} Traffic Multiplier</div>
                        <div className="text-[10px] text-zinc-500 mt-1">{pkg.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Ad Script Generator Preview */}
                <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300 uppercase flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5" />
                      <span>StarNet Commercial Copy</span>
                    </span>
                    <button
                      onClick={handleGenerateAdScript}
                      disabled={isGeneratingAd}
                      className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${isGeneratingAd ? 'animate-spin' : ''}`} />
                      <span>Regenerate Pitch</span>
                    </button>
                  </div>

                  {generatedAdScript ? (
                    <div className="space-y-2 text-xs">
                      <div className="font-bold text-white">{generatedAdScript.headline}</div>
                      <div className="text-amber-300/90 italic">"{generatedAdScript.tagline}"</div>
                      <p className="text-zinc-300 leading-relaxed">{generatedAdScript.content}</p>
                      {generatedAdScript.promotionalOffer && (
                        <div className="p-2 rounded-xl bg-amber-500/10 text-amber-300 text-[11px] font-semibold border border-amber-500/20">
                          🎁 Promo Offer: {generatedAdScript.promotionalOffer}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-xs text-zinc-500 italic py-3 text-center">
                      Generating high-impact commercial copy...
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-t border-zinc-800 pt-4 flex items-center justify-between">
                <span className="text-xs text-zinc-400">
                  Your Balance: <strong className="text-white">{playerCredits.toLocaleString()} ‡</strong>
                </span>

                <button
                  onClick={handleLaunchAdBroadcast}
                  disabled={isBroadcastingAd}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isBroadcastingAd ? 'Broadcasting...' : 'Broadcast to Galaxy'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: ORDER DRINK MENU */}
      <AnimatePresence>
        {showDrinkMenuModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-5 shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <Beer className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-black text-white">Order a Round from {business.name}</h3>
                </div>
                <button 
                  onClick={() => setShowDrinkMenuModal(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {DEFAULT_DRINKS.map((drink) => (
                  <div 
                    key={drink.id}
                    className="p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold text-xs text-white">{drink.name}</div>
                      <div className="text-[11px] text-zinc-400">{drink.description}</div>
                      <div className="text-[10px] text-emerald-400 font-semibold">{drink.effectBuff}</div>
                    </div>

                    <button
                      onClick={() => handleOrderDrink(drink)}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-all shadow-md active:scale-95"
                    >
                      {drink.price} ‡
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
