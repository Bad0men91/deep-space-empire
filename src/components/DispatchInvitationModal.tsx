import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { UserEventInvitation, InventoryItem } from '../types';
import { GALAXY_PLANETS } from '../data/galaxyData';
import { Mail, Send, Sparkles, MapPin, Calendar, Heart, Crown, Shield, PartyPopper, Check, X, AlertCircle } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';

interface DispatchInvitationModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultVenue?: string;
  defaultPlanet?: string;
}

const TEMPLATES: Record<string, { title: string; eventType: UserEventInvitation['eventType']; dressCode: string; seal: UserEventInvitation['sealBadge']; content: string }> = {
  estate_party: {
    title: 'Private Estate Extravaganza',
    eventType: 'Estate Party',
    dressCode: 'Chic Lounge Attire & Holo-Accessories',
    seal: 'Gold Seal',
    content: 'You are cordially summoned to my private estate for an evening of luxury, rare Valkorian vintage reserves, and high-stakes starfall. Security codes have been granted for your vessel.'
  },
  ball: {
    title: 'The Grand Mid-Rim Luminary Ball',
    eventType: 'Galactic Ball',
    dressCode: 'Formal Imperial Black Tie / Aristocratic Capes',
    seal: 'Royal Platinum',
    content: 'An opulent gathering of the galaxy\'s most influential leaders, admirals, and merchants. Join us beneath the crystal domes for music, networking, and high society festivities.'
  },
  wedding: {
    title: 'Galactic Matrimony & Eternal Bond Ceremony',
    eventType: 'Wedding',
    dressCode: 'Ceremonial White, Valdrium, or Formal Regalia',
    seal: 'Aegis Crest',
    content: 'We request the honor of your presence as two souls unite under the eternal twin suns. Feast, dance, and celebrate the joining of our houses.'
  },
  summit: {
    title: 'Shadow Council & Syndicate Summit',
    eventType: 'Underworld Summit',
    dressCode: 'Concealed Sidearms Permitted & Smuggler Dusters',
    seal: 'Crimson Veil',
    content: 'High-level negotiations regarding hyperspace trade routes, sector borders, and lucrative contracts. Neutral ground protocols strictly enforced. Leave your transponders cold.'
  },
  cantina_bash: {
    title: 'Outer Rim Cantina Bash & Holo-Chess Tourney',
    eventType: 'Cantina Bash',
    dressCode: 'Casual Spacer / Armor Plating Welcome',
    seal: 'Valkyrian Sigil',
    content: 'Cold spotchka on tap, hot nebula jazz-wailer beats, and live high-stakes gambling. Come celebrate our latest bounties and keep your pulse weapons clean!'
  }
};

export default function DispatchInvitationModal({ isOpen, onClose, defaultVenue, defaultPlanet }: DispatchInvitationModalProps) {
  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();

  const [title, setTitle] = useState('Grand Estate Soirée');
  const [eventType, setEventType] = useState<UserEventInvitation['eventType']>('Estate Party');
  const [venueName, setVenueName] = useState(defaultVenue || 'Private Penthouse & Gardens');
  const [planetOrSector, setPlanetOrSector] = useState(defaultPlanet || activeCharacter?.currentPlanet || 'Aethelgard Prime');
  const [dressCode, setDressCode] = useState('Formal Galactic Black Tie');
  const [sealBadge, setSealBadge] = useState<UserEventInvitation['sealBadge']>('Gold Seal');
  const [letterContent, setLetterContent] = useState(TEMPLATES.estate_party.content);
  const [recipientChoice, setRecipientChoice] = useState<'all' | string>('all');
  const [availablePlayers, setAvailablePlayers] = useState<Array<{ userId: string; name: string; faction: string; avatar: string }>>([]);
  const [ownedEstates, setOwnedEstates] = useState<InventoryItem[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const fetchRecipientsAndEstates = async () => {
      const db = getDb();
      try {
        // Fetch all other characters to invite
        const charSnap = await getDocs(collection(db, 'characters'));
        const players: Array<{ userId: string; name: string; faction: string; avatar: string }> = [];
        const seen = new Set();

        charSnap.docs.forEach(doc => {
          const data = doc.data();
          if (data.userId && data.userId !== auth.currentUser?.uid && !seen.has(data.userId)) {
            seen.add(data.userId);
            players.push({
              userId: data.userId,
              name: data.name || 'Galactic Wanderer',
              faction: data.faction || 'Independent',
              avatar: data.imageUrl || ''
            });
          }
        });
        setAvailablePlayers(players);

        // Fetch owned real estates
        if (auth.currentUser) {
          const invQ = query(
            collection(db, 'inventory'),
            where('userId', '==', auth.currentUser.uid),
            where('category', '==', 'real estate')
          );
          const estateSnap = await getDocs(invQ);
          const estates = estateSnap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));
          setOwnedEstates(estates);
          if (estates.length > 0 && !defaultVenue) {
            setVenueName(estates[0].name);
          }
        }
      } catch (err) {
        console.error('Failed to fetch data for invitation dispatch', err);
      }
    };

    fetchRecipientsAndEstates();
  }, [isOpen, auth.currentUser]);

  if (!isOpen) return null;

  const handleApplyTemplate = (key: string) => {
    const t = TEMPLATES[key];
    if (!t) return;
    setTitle(t.title);
    setEventType(t.eventType);
    setDressCode(t.dressCode);
    setSealBadge(t.seal);
    setLetterContent(t.content);
    playTerminalSfx('select');
  };

  const handleDispatch = async () => {
    if (!auth.currentUser || !activeCharacter) return;
    if (!title.trim() || !letterContent.trim()) {
      alert('Please fill out the invitation title and letter content.');
      return;
    }

    setIsSending(true);
    playTerminalSfx('confirm');

    try {
      const db = getDb();
      const hostName = activeCharacter.name || auth.currentUser.displayName || 'Distinguished Host';
      const hostAvatar = activeCharacter.imageUrl || '';

      const invitationPayload: UserEventInvitation = {
        id: '',
        hostUserId: auth.currentUser.uid,
        hostCharacterId: activeCharacter.id,
        hostName,
        hostAvatar,
        eventType,
        title,
        venueName: venueName || 'Private Estate',
        planetOrSector: planetOrSector || 'Aethelgard Prime',
        dressCode: dressCode || 'Formal Attire',
        letterContent,
        sealBadge: sealBadge || 'Gold Seal',
        recipientUserId: recipientChoice,
        recipientName: recipientChoice === 'all' ? 'All Citizens' : availablePlayers.find(p => p.userId === recipientChoice)?.name || 'Guest',
        status: 'pending',
        createdAt: Date.now(),
        eventDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };

      // Save invitation record
      const invRef = await addDoc(collection(db, 'invitations'), invitationPayload);
      invitationPayload.id = invRef.id;

      // Create notifications for recipient(s)
      if (recipientChoice === 'all') {
        // Broadcast to all registered players
        const targetIds = availablePlayers.map(p => p.userId);
        for (const uid of targetIds) {
          await addDoc(collection(db, 'notifications'), {
            userId: uid,
            title: `Formal Invitation: ${title}`,
            message: `${hostName} has formally invited you to "${title}" at ${venueName} (${planetOrSector}). Click to inspect the holographic dispatch.`,
            read: false,
            createdAt: Date.now(),
            type: 'invitation',
            link: '/strongholds',
            actionLabel: 'Travel to Event Venue',
            invitationId: invRef.id,
            invitationData: invitationPayload
          });
        }
      } else {
        // Direct invitation to specific player
        await addDoc(collection(db, 'notifications'), {
          userId: recipientChoice,
          title: `Personal Invitation: ${title}`,
          message: `${hostName} has issued you a personal invitation to "${title}" at ${venueName} (${planetOrSector}).`,
          read: false,
          createdAt: Date.now(),
          type: 'invitation',
          link: '/strongholds',
          actionLabel: 'Travel to Event Venue',
          invitationId: invRef.id,
          invitationData: invitationPayload
        });
      }

      setSentSuccess(true);
      playTerminalSfx('reward');
      setTimeout(() => {
        setSentSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Failed to dispatch invitations:', err);
      alert('Failed to dispatch invitations. Check connection.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-gradient-to-b from-[#0f172a] via-[#0b1120] to-[#040711] border-2 border-[var(--color-primary)] rounded-lg shadow-[0_0_60px_rgba(34,211,238,0.2)] p-6 md:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded bg-[var(--color-primary)]/10 border border-[var(--color-primary)] text-[var(--color-primary)]">
              <Mail className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono tracking-[0.25em] text-[var(--color-primary-muted)]">
                StarNet Event Dispatch & Courier Network
              </div>
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-wider text-white">
                Dispatch Event Invitations
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded border border-transparent hover:border-[var(--color-border)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Template Quick Selectors */}
        <div>
          <div className="text-xs uppercase font-mono tracking-widest text-[var(--color-primary)] mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Quick Occasion Presets:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {Object.entries(TEMPLATES).map(([key, t]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleApplyTemplate(key)}
                className={`px-3 py-2 text-left rounded border text-[11px] font-mono transition-all ${
                  eventType === t.eventType
                    ? 'bg-[var(--color-primary)]/15 border-[var(--color-primary)] text-white font-bold'
                    : 'bg-black/40 border-[var(--color-border)] text-slate-300 hover:border-slate-400'
                }`}
              >
                {t.eventType}
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          
          <div>
            <label className="block text-slate-300 uppercase tracking-wider text-[10px] mb-1">
              Event Title / Occasion Name
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Grand Estate Soirée"
              className="w-full bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          <div>
            <label className="block text-slate-300 uppercase tracking-wider text-[10px] mb-1">
              Category
            </label>
            <select
              value={eventType}
              onChange={e => setEventType(e.target.value as any)}
              className="w-full bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-primary)]"
            >
              <option value="Estate Party">Estate Party</option>
              <option value="Galactic Ball">Galactic Ball</option>
              <option value="Wedding">Wedding</option>
              <option value="Imperial Gala">Imperial Gala</option>
              <option value="Underworld Summit">Underworld Summit</option>
              <option value="Cantina Bash">Cantina Bash</option>
              <option value="Podrace Celebration">Podrace Celebration</option>
              <option value="Coronation">Coronation</option>
              <option value="Custom">Custom Gathering</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 uppercase tracking-wider text-[10px] mb-1">
              Venue / Estate Location
            </label>
            {ownedEstates.length > 0 ? (
              <select
                value={venueName}
                onChange={e => setVenueName(e.target.value)}
                className="w-full bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-primary)]"
              >
                {ownedEstates.map(est => (
                  <option key={est.id} value={est.name}>{est.name} (My Estate)</option>
                ))}
                <option value="Custom Venue">Custom Venue...</option>
              </select>
            ) : (
              <input
                type="text"
                value={venueName}
                onChange={e => setVenueName(e.target.value)}
                placeholder="e.g. Sky Spire Penthouse / Valdris Enclave"
                className="w-full bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-primary)]"
              />
            )}
          </div>

          <div>
            <label className="block text-slate-300 uppercase tracking-wider text-[10px] mb-1">
              Planet / Sector ({GALAXY_PLANETS.length} Worlds)
            </label>
            <input
              type="text"
              list="invitation-planets-list"
              value={planetOrSector}
              onChange={e => setPlanetOrSector(e.target.value)}
              placeholder="e.g. Aethelgard Prime / Valdris / Aeros Cloud..."
              className="w-full bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-primary)]"
            />
            <datalist id="invitation-planets-list">
              {GALAXY_PLANETS.map(p => (
                <option key={p.id} value={`${p.name} (${p.sector})`} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-slate-300 uppercase tracking-wider text-[10px] mb-1">
              Dress Code / Attire Requirement
            </label>
            <input
              type="text"
              value={dressCode}
              onChange={e => setDressCode(e.target.value)}
              placeholder="e.g. Formal Imperial Black Tie / Valdrium Armor"
              className="w-full bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          <div>
            <label className="block text-slate-300 uppercase tracking-wider text-[10px] mb-1">
              Holographic Wax / House Seal
            </label>
            <select
              value={sealBadge}
              onChange={e => setSealBadge(e.target.value as any)}
              className="w-full bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-primary)]"
            >
              <option value="Gold Seal">Galactic Gold Seal (✦ Aristocracy)</option>
              <option value="Obsidian Emblem">Dark Council Crest (⚡ Obsidian Order)</option>
              <option value="Aegis Crest">High Aegis Seal (✧ Aegis Order)</option>
              <option value="Valkyrian Sigil">Titanosaur Sigil (ᛏ Valkyrian)</option>
              <option value="Crimson Veil">Crimson Seal (❂ Syndicate)</option>
              <option value="Royal Platinum">Royal Platinum (👑 Imperial)</option>
            </select>
          </div>
        </div>

        {/* Recipient Selection */}
        <div className="font-mono text-xs">
          <label className="block text-slate-300 uppercase tracking-wider text-[10px] mb-1">
            Invitation Delivery Target
          </label>
          <select
            value={recipientChoice}
            onChange={e => setRecipientChoice(e.target.value)}
            className="w-full bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-primary)]"
          >
            <option value="all">Broadcast to All StarNet Citizens (Public Reception)</option>
            {availablePlayers.map(p => (
              <option key={p.userId} value={p.userId}>
                {p.name} [{p.faction}]
              </option>
            ))}
          </select>
        </div>

        {/* Rich Letter Content Textarea */}
        <div className="font-mono text-xs">
          <label className="block text-slate-300 uppercase tracking-wider text-[10px] mb-1">
            Holographic Letter Content (Personal Inscription)
          </label>
          <textarea
            rows={4}
            value={letterContent}
            onChange={e => setLetterContent(e.target.value)}
            placeholder="Write your formal invitation letter here..."
            className="w-full bg-black/60 border border-[var(--color-border)] rounded p-3 text-white text-xs leading-relaxed focus:outline-none focus:border-[var(--color-primary)]"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-400 hover:text-white uppercase font-bold text-xs tracking-wider"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDispatch}
            disabled={isSending || sentSuccess}
            className="px-6 py-2.5 bg-[var(--color-primary)] hover:opacity-90 text-black font-black uppercase tracking-widest text-xs rounded flex items-center gap-2 shadow-lg shadow-[var(--color-primary)]/20 transition-all cursor-pointer"
          >
            {sentSuccess ? (
              <>
                <Check className="w-4 h-4" /> Invitations Dispatched!
              </>
            ) : isSending ? (
              'Transmitting...'
            ) : (
              <>
                <Send className="w-4 h-4" /> Transmit Invitations via StarNet
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
