import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Mail, 
  MailOpen, 
  Trash2, 
  ExternalLink, 
  Crosshair, 
  MapPin, 
  Navigation as NavIcon, 
  Radio, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  User, 
  ChevronRight,
  Sparkles,
  Bot,
  Compass,
  Ship,
  Eye,
  FileText,
  Navigation
} from 'lucide-react';
import { Notification, UserEventInvitation } from '../types';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';
import { Link, useNavigate } from 'react-router-dom';
import { useCharacter } from '../contexts/CharacterContext';

interface NotificationReaderModalProps {
  notification: Notification | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenInvitation?: (invitation: UserEventInvitation, notifId: string) => void;
  onNotificationUpdated?: () => void;
}

export default function NotificationReaderModal({
  notification,
  isOpen,
  onClose,
  onOpenInvitation,
  onNotificationUpdated
}: NotificationReaderModalProps) {
  const navigate = useNavigate();
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showInterrogationSteps, setShowInterrogationSteps] = useState(true);

  if (!isOpen || !notification) return null;

  const db = getDb();
  const isIntel = notification.type === 'private_intel' || notification.type === 'intel' || !!notification.intelData || notification.title.includes('INTEL');
  const isBounty = notification.type === 'bounty' || notification.title.includes('Bounty');
  const isInvitation = notification.type === 'invitation' || !!notification.invitationData;

  const toggleReadStatus = async () => {
    try {
      playTerminalSfx('click');
      const newStatus = !notification.read;
      await updateDoc(doc(db, 'notifications', notification.id), {
        read: newStatus
      });
      notification.read = newStatus;
      if (onNotificationUpdated) onNotificationUpdated();
    } catch (err) {
      console.error('Failed to toggle read status:', err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this StarNet transmission?')) return;
    try {
      setIsDeleting(true);
      playTerminalSfx('click');
      await deleteDoc(doc(db, 'notifications', notification.id));
      if (onNotificationUpdated) onNotificationUpdated();
      onClose();
    } catch (err) {
      console.error('Failed to delete notification:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleHyperspaceTravelToLocation = async (targetPlanet?: string, venueName?: string, customLink?: string) => {
    playTerminalSfx('confirm');
    const planet = targetPlanet || notification.invitationData?.planetOrSector;
    const venue = venueName || notification.invitationData?.venueName;

    if (planet && activeCharacter && activeCharacter.currentPlanet?.toLowerCase() !== planet.toLowerCase()) {
      try {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          currentPlanet: planet
        });
        if (updateActiveCharacter) {
          updateActiveCharacter({ currentPlanet: planet });
        }
      } catch (err) {
        console.warn('Failed to update character location:', err);
      }
    }

    onClose();

    const targetRoute = customLink || notification.link || '/strongholds';
    navigate(targetRoute, {
      state: {
        planet: planet,
        venueName: venue,
        openVenue: true,
        autoOpen: true
      }
    });
  };

  const intel = notification.intelData;
  const invData = notification.invitationData;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-[#070d14] border border-[var(--color-border)] shadow-[0_0_50px_rgba(0,240,255,0.15)] rounded-lg overflow-hidden my-8"
        >
          {/* Top Decorative Tech Bar */}
          <div className="h-1 w-full bg-gradient-to-r from-transparent via-[var(--color-primary)] to-transparent" />

          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[var(--color-border)] bg-[var(--color-bg-panel)] flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className={`p-2.5 rounded-md border shrink-0 ${
                isIntel 
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                  : isBounty
                  ? 'bg-red-500/10 border-red-500/30 text-red-400'
                  : isInvitation
                  ? 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                  : 'bg-[var(--color-primary)]/10 border-[var(--color-primary)]/30 text-[var(--color-primary)]'
              }`}>
                {isIntel ? (
                  <Crosshair size={22} className="animate-pulse" />
                ) : isBounty ? (
                  <ShieldAlert size={22} />
                ) : isInvitation ? (
                  <Mail size={22} />
                ) : (
                  <Radio size={22} />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${
                    isIntel 
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' 
                      : isBounty
                      ? 'bg-red-500/20 border-red-500/40 text-red-300'
                      : isInvitation
                      ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                      : 'bg-[var(--color-primary)]/20 border-[var(--color-primary)]/40 text-[var(--color-primary)]'
                  }`}>
                    {isIntel 
                      ? '🛰️ ENCRYPTED INTEL DOSSIER' 
                      : isBounty 
                      ? '🎯 BOUNTY HUNTER TRANSMISSION' 
                      : isInvitation 
                      ? '✉️ HOLOGRAPHIC INVITATION' 
                      : '📡 STARNET COMM TRANSMISSION'}
                  </span>

                  <span className="text-[10px] font-mono text-[var(--color-primary-muted)] flex items-center gap-1 opacity-75">
                    <Clock size={11} />
                    {new Date(notification.createdAt).toLocaleString()}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white tracking-wide leading-snug">
                  {notification.title}
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors shrink-0"
              title="Close Dispatch"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-4 sm:p-6 max-h-[65vh] overflow-y-auto space-y-5">
            {/* Sender Badge if available */}
            {(notification.senderName || intel?.agentName) && (
              <div className="flex items-center gap-3 p-3 bg-black/40 border border-[var(--color-border)] rounded-md">
                <div className="w-10 h-10 rounded-full border border-[var(--color-primary)]/40 overflow-hidden bg-slate-900 shrink-0">
                  {notification.senderAvatar || intel?.agentAvatar ? (
                    <img 
                      src={(notification.senderAvatar || intel?.agentAvatar) || undefined} 
                      alt="Sender" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--color-primary)]">
                      <Bot size={20} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <span>{notification.senderName || intel?.agentName}</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 rounded font-mono">
                      {notification.senderTitle || intel?.agentTitle || 'Operative'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    Sub-space frequency secured • Encryption Tier 4
                  </div>
                </div>
              </div>
            )}

            {/* High-Tech Tactical Coordinates & Location Dossier (if Intel is attached) */}
            {intel && (
              <div className="bg-[#0b1622] border border-amber-500/40 rounded-lg p-4 space-y-3 relative overflow-hidden">
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                  <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Crosshair size={14} className="text-amber-400" /> Decoded Target Telemetry
                  </span>
                  {intel.stealthStatus && (
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded">
                      Status: {intel.stealthStatus}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 bg-black/40 border border-slate-800 rounded">
                    <span className="text-[10px] font-mono text-slate-400 uppercase block">Target Entity</span>
                    <span className="font-bold text-white text-sm">{intel.targetName || 'Subject'}</span>
                    {intel.targetFaction && (
                      <span className="text-[10px] text-amber-400/80 block mt-0.5">{intel.targetFaction}</span>
                    )}
                  </div>

                  <div className="p-2.5 bg-black/40 border border-slate-800 rounded">
                    <span className="text-[10px] font-mono text-slate-400 uppercase block">Confirmed Planetary Location</span>
                    <span className="font-bold text-emerald-400 text-sm flex items-center gap-1">
                      <MapPin size={13} /> {intel.targetLocation || 'Unknown'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-black/40 border border-slate-800 rounded">
                    <span className="text-[10px] font-mono text-slate-400 uppercase block">Hyperlane Grid Coordinates</span>
                    <span className="font-mono font-bold text-cyan-300 text-sm flex items-center gap-1">
                      <NavIcon size={13} /> {intel.targetCoordinates || 'Sector Grid Locked'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-black/40 border border-slate-800 rounded">
                    <span className="text-[10px] font-mono text-slate-400 uppercase block">Identified Starship / Vessel</span>
                    <span className="font-bold text-amber-300 text-sm flex items-center gap-1">
                      <Ship size={13} /> {intel.targetShip || 'Custom Starship'}
                    </span>
                  </div>
                </div>

                {intel.targetActivity && (
                  <div className="p-2.5 bg-black/30 border border-slate-800/80 rounded text-xs text-slate-300">
                    <span className="text-[10px] font-mono text-slate-400 uppercase block mb-0.5">Surveillance Notes</span>
                    {intel.targetActivity}
                  </div>
                )}

                {intel.recommendedAction && (
                  <div className="p-2.5 bg-red-950/20 border border-red-500/30 rounded text-xs text-red-200">
                    <span className="text-[10px] font-mono text-red-400 uppercase font-bold block mb-0.5">Tactical Recommendation</span>
                    {intel.recommendedAction}
                  </div>
                )}

                {/* Step-by-Step Investigation Trace */}
                {Array.isArray(intel.interrogationLogs) && intel.interrogationLogs.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-800">
                    <button
                      onClick={() => setShowInterrogationSteps(!showInterrogationSteps)}
                      className="text-[11px] font-mono font-bold text-amber-400 hover:underline flex items-center justify-between w-full"
                    >
                      <span className="flex items-center gap-1.5">
                        <Eye size={12} /> Autonomous Travel & Search Investigation Logs ({intel.interrogationLogs.length} hops)
                      </span>
                      <span className="text-[10px] text-slate-400">{showInterrogationSteps ? '▼ Hide' : '▶ Show'}</span>
                    </button>

                    {showInterrogationSteps && (
                      <div className="mt-2.5 space-y-2">
                        {intel.interrogationLogs.map((log: any, idx: number) => (
                          <div key={idx} className="p-2.5 bg-black/50 border border-slate-800 rounded text-xs">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-mono font-bold text-cyan-400 text-[11px]">
                                Step {log.step || idx + 1}: {log.planet}
                              </span>
                              {log.interrogation?.npcName && (
                                <span className="text-[10px] text-amber-300 font-mono">
                                  Informant: {log.interrogation.npcName} ({log.interrogation.npcRole || 'Contact'})
                                </span>
                              )}
                            </div>
                            <div className="text-slate-300 text-[11px] mb-1">{log.action}</div>
                            {log.interrogation && (
                              <div className="p-2 bg-slate-900/80 border-l-2 border-l-amber-500 rounded text-[11px] text-slate-300 italic">
                                "{log.interrogation.clueRevealed}"
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Transmission Text */}
            <div className="bg-black/30 border border-[var(--color-border)] rounded-md p-4 space-y-3">
              <span className="text-[10px] font-mono font-bold text-[var(--color-primary-muted)] uppercase tracking-wider block">
                Transmission Payload
              </span>
              <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
                {notification.message}
              </div>
            </div>

            {/* Holographic Event / Invitation Destination Card */}
            {isInvitation && (
              <div className="p-4 bg-gradient-to-r from-purple-950/40 via-cyan-950/30 to-black/50 border border-purple-500/40 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-purple-300 font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles size={14} className="text-purple-400 animate-pulse" />
                    Holographic Event & Location Transmission
                  </div>
                  {invData?.planetOrSector && (
                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded flex items-center gap-1">
                      <MapPin size={10} /> {invData.planetOrSector}
                    </span>
                  )}
                </div>

                {invData && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono bg-black/40 p-2.5 rounded border border-white/5">
                    <div>
                      <span className="text-slate-400 text-[10px] block">TARGET VENUE:</span>
                      <span className="text-white font-bold">{invData.venueName || 'Private Estate'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">HOST:</span>
                      <span className="text-cyan-300 font-bold">{invData.hostName || 'Distinguished Host'}</span>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    onClick={() => handleHyperspaceTravelToLocation(invData?.planetOrSector, invData?.venueName, '/strongholds')}
                    className="flex-1 py-2 px-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider rounded transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Navigation size={14} /> 🚀 Jump to Event Location
                  </button>

                  {invData && onOpenInvitation && (
                    <button
                      onClick={() => {
                        onOpenInvitation(invData, notification.id);
                        onClose();
                      }}
                      className="py-2 px-3 bg-purple-600/80 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-wider rounded border border-purple-400/50 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MailOpen size={14} /> Open Invitation
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-4 sm:p-5 border-t border-[var(--color-border)] bg-[var(--color-bg-panel)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleReadStatus}
                className="py-1.5 px-3 bg-black/40 hover:bg-black/60 border border-[var(--color-border)] text-slate-300 hover:text-white rounded text-xs font-mono flex items-center gap-1.5 transition-colors"
              >
                {notification.read ? (
                  <>
                    <Mail size={14} className="text-slate-400" /> Mark Unread
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} className="text-emerald-400" /> Mark Read
                  </>
                )}
              </button>

              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="py-1.5 px-3 bg-red-950/20 hover:bg-red-950/40 border border-red-500/30 text-red-400 hover:text-red-300 rounded text-xs font-mono flex items-center gap-1.5 transition-colors"
                title="Delete Transmission"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* If Intel or Bounty, provide deep links */}
              {isIntel && (
                <Link
                  to="/galactic-agents-hub"
                  onClick={onClose}
                  className="py-1.5 px-3 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 rounded text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                >
                  <Bot size={14} /> Agents Hub
                </Link>
              )}

              {notification.link && (
                <button
                  onClick={() => handleHyperspaceTravelToLocation(invData?.planetOrSector, invData?.venueName, notification.link)}
                  className="py-1.5 px-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-black rounded text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow cursor-pointer"
                >
                  <ExternalLink size={14} /> {notification.actionLabel || 'Navigate to Target'}
                </button>
              )}

              <button
                onClick={onClose}
                className="py-1.5 px-4 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
