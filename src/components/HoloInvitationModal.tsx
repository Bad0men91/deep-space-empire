import React, { useState } from 'react';
import { UserEventInvitation } from '../types';
import { Mail, Sparkles, MapPin, Calendar, Check, X, Shield, Clock, Send, Globe, PartyPopper, Heart, Crown, Navigation, Compass } from 'lucide-react';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { doc, updateDoc, addDoc, collection } from 'firebase/firestore';
import { playTerminalSfx } from '../lib/terminalAudio';
import { useNavigate } from 'react-router-dom';
import { useCharacter } from '../contexts/CharacterContext';

interface HoloInvitationModalProps {
  invitation: UserEventInvitation;
  notificationId?: string;
  onClose: () => void;
  onRsvpUpdate?: (newStatus: 'accepted' | 'declined') => void;
}

export default function HoloInvitationModal({ invitation, notificationId, onClose, onRsvpUpdate }: HoloInvitationModalProps) {
  const navigate = useNavigate();
  const auth = getFirebaseAuth();
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [rsvpStatus, setRsvpStatus] = useState<'pending' | 'accepted' | 'declined'>(invitation.status || 'pending');
  const [rsvpNote, setRsvpNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isTraveling, setIsTraveling] = useState(false);

  const getBadgeVisuals = (badge?: string) => {
    switch (badge) {
      case 'Obsidian Emblem':
        return { color: 'text-red-400 border-red-500/60 bg-red-950/50', icon: '⚡', label: 'Dark Council Crest' };
      case 'Aegis Crest':
        return { color: 'text-cyan-400 border-cyan-500/60 bg-cyan-950/50', icon: '✧', label: 'High Aegis Seal' };
      case 'Valkyrian Sigil':
        return { color: 'text-amber-400 border-amber-500/60 bg-amber-950/50', icon: 'ᛏ', label: 'Titanosaur Sigil' };
      case 'Crimson Veil':
        return { color: 'text-rose-400 border-rose-500/60 bg-rose-950/50', icon: '❂', label: 'Crimson Seal' };
      case 'Royal Platinum':
        return { color: 'text-purple-300 border-purple-500/60 bg-purple-950/50', icon: '👑', label: 'Imperial Aristocracy' };
      default:
        return { color: 'text-yellow-400 border-yellow-500/60 bg-yellow-950/50', icon: '✦', label: 'Galactic Gold Seal' };
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'Wedding': return <Heart className="w-5 h-5 text-pink-400" />;
      case 'Galactic Ball':
      case 'Imperial Gala':
      case 'Coronation': return <Crown className="w-5 h-5 text-amber-400" />;
      case 'Underworld Summit': return <Shield className="w-5 h-5 text-purple-400" />;
      default: return <PartyPopper className="w-5 h-5 text-emerald-400" />;
    }
  };

  const badge = getBadgeVisuals(invitation.sealBadge);

  const travelToPlanetIfRequired = async (targetPlanet: string) => {
    if (!targetPlanet || !activeCharacter) return;
    if (activeCharacter.currentPlanet?.toLowerCase() !== targetPlanet.toLowerCase()) {
      try {
        const db = getDb();
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          currentPlanet: targetPlanet
        });
        if (updateActiveCharacter) {
          updateActiveCharacter({ currentPlanet: targetPlanet });
        }
      } catch (err) {
        console.warn('Failed to update character planet in Firestore:', err);
      }
    }
  };

  const handleSendRSVP = async (status: 'accepted' | 'declined') => {
    setIsSubmitting(true);
    playTerminalSfx('confirm');
    try {
      const db = getDb();
      
      // Update invitation doc if it exists in invitations collection
      if (invitation.id) {
        try {
          await updateDoc(doc(db, 'invitations', invitation.id), {
            status,
            rsvpMessage: rsvpNote || (status === 'accepted' ? 'Attending with pleasure.' : 'Regretfully declined.')
          });
        } catch (e) {
          // Non-critical if direct doc not found
        }
      }

      // If tied to a notification, update notification
      if (notificationId) {
        try {
          await updateDoc(doc(db, 'notifications', notificationId), {
            read: true,
            'invitationData.status': status,
            'invitationData.rsvpMessage': rsvpNote
          });
        } catch (e) {
          console.warn(e);
        }
      }

      // Notify the host about the RSVP with complete location metadata
      if (invitation.hostUserId && auth.currentUser && invitation.hostUserId !== auth.currentUser.uid) {
        await addDoc(collection(db, 'notifications'), {
          userId: invitation.hostUserId,
          title: `RSVP: ${status === 'accepted' ? 'Attendance Confirmed' : 'Regrets Sent'}`,
          message: `${activeCharacter?.name || auth.currentUser.displayName || 'A guest'} has ${status === 'accepted' ? 'ACCEPTED' : 'DECLINED'} your invitation to "${invitation.title}" at ${invitation.venueName} (${invitation.planetOrSector}). ${rsvpNote ? `Note: "${rsvpNote}"` : ''}`,
          read: false,
          createdAt: Date.now(),
          type: 'invitation',
          link: '/strongholds',
          invitationId: invitation.id || '',
          invitationData: {
            ...invitation,
            status,
            rsvpMessage: rsvpNote
          }
        });
      }

      setRsvpStatus(status);
      setHasSubmitted(true);
      if (onRsvpUpdate) onRsvpUpdate(status);
    } catch (err) {
      console.error('Failed to submit RSVP:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHyperspaceTravelToVenue = async () => {
    setIsTraveling(true);
    playTerminalSfx('confirm');

    // Auto-accept if not yet responded
    if (rsvpStatus !== 'accepted') {
      await handleSendRSVP('accepted');
    }

    const targetPlanet = invitation.planetOrSector || 'Aethelgard Prime';
    await travelToPlanetIfRequired(targetPlanet);

    onClose();
    // Route directly to Strongholds/Public Directory with specific venue target state
    navigate('/strongholds', {
      state: {
        planet: targetPlanet,
        venueName: invitation.venueName,
        openVenue: true,
        autoOpen: true
      }
    });
  };

  const handleNavigateToComms = async () => {
    const targetPlanet = invitation.planetOrSector || 'Aethelgard Prime';
    await travelToPlanetIfRequired(targetPlanet);
    onClose();
    navigate('/roleplay', {
      state: {
        planet: targetPlanet,
        location: invitation.venueName
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-[#0e1626] via-[#090d16] to-[#04060a] border-2 border-[var(--color-primary)] rounded-lg shadow-[0_0_50px_rgba(34,211,238,0.25)] p-6 md:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Holographic Header Bar */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded bg-[var(--color-primary)]/10 border border-[var(--color-primary)] text-[var(--color-primary)]">
              <Mail className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono tracking-[0.25em] text-[var(--color-primary-muted)]">
                Encrypted StarNet Dispatch &bull; Formal Invitation
              </div>
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-wider text-white flex items-center gap-2">
                {getEventIcon(invitation.eventType)}
                {invitation.title || 'Galactic Invitation'}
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

        {/* Elegant Holographic Seal & Host Banner */}
        <div className="p-4 rounded bg-black/50 border border-[var(--color-border)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full border-2 border-[var(--color-primary)] overflow-hidden bg-slate-900 flex items-center justify-center shrink-0">
              {invitation.hostAvatar ? (
                <img src={(invitation.hostAvatar) || undefined} alt={invitation.hostName} className="w-full h-full object-cover" />
              ) : (
                <Sparkles className="w-6 h-6 text-[var(--color-primary)]" />
              )}
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Issued by Host</div>
              <div className="font-bold text-white text-base tracking-wide">{invitation.hostName || 'Anonymous Dignitary'}</div>
              <div className="text-xs text-[var(--color-primary)] font-mono">{invitation.eventType}</div>
            </div>
          </div>

          {/* Seal Badge */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-mono font-bold ${badge.color}`}>
            <span className="text-base">{badge.icon}</span>
            <span>{badge.label}</span>
          </div>
        </div>

        {/* The Ornate Invitation Letter */}
        <div className="relative p-6 md:p-8 rounded bg-gradient-to-b from-[#131b2c]/80 to-[#070b13]/90 border border-cyan-500/30 text-slate-200 shadow-inner font-serif leading-relaxed">
          
          <div className="absolute top-2 right-3 text-[10px] uppercase font-mono tracking-widest text-cyan-400/40 select-none">
            HOLOGRAM TRANSMISSION
          </div>

          <div className="space-y-4 font-sans">
            <div className="text-xs uppercase font-mono tracking-widest text-[var(--color-primary)] pb-1 border-b border-white/10 flex items-center justify-between">
              <span>Greetings, Esteemed Guest:</span>
              <span className="text-slate-400">{invitation.eventDate || 'Standard Stardate'}</span>
            </div>

            {/* Letter Content */}
            <div className="text-sm md:text-base text-slate-100 whitespace-pre-wrap leading-relaxed italic border-l-2 border-[var(--color-primary)]/60 pl-4 py-1">
              "{invitation.letterContent}"
            </div>

            {/* Event Specs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 font-mono text-xs">
              <div className="p-3 bg-black/40 border border-white/10 rounded flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Venue & Coordinates</div>
                  <div className="font-bold text-white">{invitation.venueName || 'Private Estate'} ({invitation.planetOrSector})</div>
                </div>
              </div>

              <div className="p-3 bg-black/40 border border-white/10 rounded flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Dress Code / Attire</div>
                  <div className="font-bold text-white">{invitation.dressCode || 'Formal Galactic Black Tie'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RSVP Section */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <div className="text-xs uppercase tracking-widest font-mono text-slate-300 font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--color-primary)]" />
              RSVP Protocol & Guest Response
            </div>
            <div className="text-xs font-mono">
              Status:{' '}
              <span className={rsvpStatus === 'accepted' ? 'text-emerald-400 font-bold' : rsvpStatus === 'declined' ? 'text-red-400 font-bold' : 'text-amber-400 font-bold'}>
                {rsvpStatus.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={rsvpNote}
              onChange={(e) => setRsvpNote(e.target.value)}
              placeholder="Optional personal message or tribute to the host..."
              className="flex-1 bg-black/60 border border-[var(--color-border)] rounded px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleNavigateToComms}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-[var(--color-border)] text-xs font-bold uppercase tracking-wider rounded flex items-center gap-2 transition-colors cursor-pointer"
                title={`Open Comms in Sector ${invitation.planetOrSector}`}
              >
                <Globe className="w-4 h-4 text-[var(--color-primary)]" />
                Sector Comms ({invitation.planetOrSector})
              </button>

              <button
                onClick={handleHyperspaceTravelToVenue}
                disabled={isTraveling}
                className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/60 text-emerald-300 hover:text-emerald-200 text-xs font-bold uppercase tracking-wider rounded flex items-center gap-2 transition-colors cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                title={`Hyperspace Jump to ${invitation.venueName} on ${invitation.planetOrSector}`}
              >
                <Navigation className="w-4 h-4 text-emerald-400 animate-pulse" />
                🚀 Travel to Venue ({invitation.venueName})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSendRSVP('declined')}
                disabled={isSubmitting}
                className="px-3.5 py-2 bg-red-950/60 hover:bg-red-900/80 border border-red-500/50 text-red-300 font-bold uppercase tracking-wider text-xs rounded flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                Send Regrets
              </button>
              <button
                onClick={() => handleSendRSVP('accepted')}
                disabled={isSubmitting}
                className="px-4 py-2 bg-[var(--color-primary)] hover:opacity-90 text-black font-black uppercase tracking-widest text-xs rounded flex items-center gap-1.5 shadow-lg shadow-[var(--color-primary)]/20 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                {hasSubmitted ? 'RSVP Updated!' : 'Accept RSVP'}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
