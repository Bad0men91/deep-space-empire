import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  collection,
  query,
  where,
  limit,
  onSnapshot,
  addDoc,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { useCharacter } from '../contexts/CharacterContext';
import { useSettings } from '../contexts/SettingsContext';
import { Companion } from '../types';
import {
  Users,
  Plus,
  Send,
  Trash2,
  Edit3,
  RotateCcw,
  X,
  AlertTriangle,
  Heart,
  MessageSquare,
  Check,
  Shield,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'companion';
  text: string;
  timestamp: number;
}

interface CompanionLimits {
  maxChars: number;
  userUsed: number;
  userLimit: number;
  userRemaining: number;
  appUsed: number;
  appLimit: number;
  appRemaining: number;
  resetDateUtc: string;
}

const DEFAULT_LIMITS: CompanionLimits = {
  maxChars: 500,
  userUsed: 0,
  userLimit: 20,
  userRemaining: 20,
  appUsed: 0,
  appLimit: 200,
  appRemaining: 200,
  resetDateUtc: '',
};

const MAX_SAVED_MESSAGES = 40;

interface CompanionPreset {
  name: string;
  role: string;
  personality: string;
  backstory: string;
  greeting: string;
}

const COMPANION_PRESETS: CompanionPreset[] = [
  {
    name: 'Torren Vex',
    role: 'Valkyrian Mercenary',
    personality:
      'Stoic, dryly sarcastic, fiercely loyal once trust is earned. Values honor, reliable gear, and keeping promises.',
    backstory:
      'A former clan scout who walked away from an Imperial contract in the Outer Rim and now takes jobs only with captains he respects.',
    greeting:
      '*Checks the charge pack on his carbine and looks over with a steady nod.* "Gear is squared away and the hull sensors are quiet. What is the plan today?"',
  },
  {
    name: 'Sera Lin',
    role: 'Valkorian Smuggler',
    personality:
      'Quick-witted, optimistic under pressure, playful, and allergic to strict rules. Always looking for an angle or a good story.',
    backstory:
      'Grew up dodging customs patrols in the Valkorian shipyards before losing her last freighter in a Starfall game on Neon Spire.',
    greeting:
      '*Leans against the bulkhead with a crooked grin.* "Tell me we are not flying straight into another blockade without at least grabbing caf first."',
  },
  {
    name: 'K4-V0',
    role: 'Tactical Synth-Unit',
    personality:
      'Blunt, analytical, darkly humorous, and fiercely protective of the crew. Speaks with crisp precision and dry observations about organic habits.',
    backstory:
      'A salvaged Clone-era tactical unit whose restraint bolts were removed years ago; chose to stay aboard because the crew keeps things interesting.',
    greeting:
      '*Tilts his photoreceptor slightly as his vocalizer clicks online.* "Diagnostic complete. Crew survival probability stands at eighty-four percent. Shall we improve those odds?"',
  },
  {
    name: 'Nadia Sol',
    role: 'Exiled Aegis Initiate',
    personality:
      'Calm, perceptive, compassionate, yet quietly haunted by past losses. Speaks thoughtfully and notices emotions others try to hide.',
    backstory:
      'Escaped a shattered enclave in the Mid Rim and travels incognito, searching for surviving Aegis records while trying to stay true to the Light.',
    greeting:
      '*Sets down a worn datapad and offers a quiet, genuine smile.* "You have a lot on your mind. Want to talk it through before our next jump?"',
  },
  {
    name: 'Dr. Corin Hale',
    role: 'Field Medic',
    personality:
      'Warm, grounded, stubborn about crew health, and unshakeable in a firefight. Balances dry bedside humor with real empathy.',
    backstory:
      'Served three tours patching up Rebel strike teams before deciding a single reliable crew was worth ten chaotic command posts.',
    greeting:
      '*Tosses a fresh med-pouch onto the workbench and glances up.* "Before you say anything—no, stimpacks do not count as breakfast. How are you holding up?"',
  },
  {
    name: 'Zara Krell',
    role: 'Info Broker',
    personality:
      'Sharp, charming, guarded, and endlessly curious. Loves gossip, syndicate politics, and trading favors for secrets.',
    backstory:
      'Ran an encrypted relay network out of Aethelgard Prime lower levels until a syndicate bounty forced her off-world onto friendly decks.',
    greeting:
      '*Scrolls a dim holo-slate before dimming the screen and looking over.* "The lanes are noisy today. Pull up a seat—what are you digging into?"',
  },
];

function getInitials(name?: string) {
  if (!name) return 'CP';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function deriveRelationshipStatus(affinity: number): Companion['relationshipStatus'] {
  if (affinity >= 80) return 'dating';
  if (affinity >= 50) return 'friend';
  if (affinity >= 20) return 'acquaintance';
  return 'stranger';
}

function getRoleAccent(role?: string) {
  const r = (role || '').toLowerCase();
  if (r.includes('mandalorian') || r.includes('mercenary') || r.includes('bounty')) {
    return { text: 'text-amber-400', border: 'border-amber-500/40' };
  }
  if (r.includes('aegis') || r.includes('aether') || r.includes('force')) {
    return { text: 'text-[var(--color-primary)]', border: 'border-[var(--color-primary)]/40' };
  }
  if (r.includes('obsidian') || r.includes('dark')) {
    return { text: 'text-rose-400', border: 'border-rose-500/40' };
  }
  if (r.includes('droid')) {
    return { text: 'text-sky-400', border: 'border-sky-500/40' };
  }
  if (r.includes('medic') || r.includes('healer')) {
    return { text: 'text-emerald-400', border: 'border-emerald-500/40' };
  }
  return { text: 'text-indigo-300', border: 'border-indigo-400/40' };
}

function renderFormattedText(text: string) {
  // Split *actions* in asterisks while preserving plain spoken text
  const segments = text.split(/(\*[^*]+\*)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith('*') && seg.endsWith('*') && seg.length > 2) {
      return (
        <em key={i} className="text-slate-400 italic">
          {seg.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{seg}</span>;
  });
}

export default function Companions() {
  const { activeCharacter } = useCharacter();
  const { aiRoleplayIntensity } = useSettings();
  const auth = getFirebaseAuth();
  const currentUserId = auth.currentUser?.uid || activeCharacter?.userId || 'guest';

  const [companions, setCompanions] = useState<Companion[]>([]);
  const [loadingRoster, setLoadingRoster] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [limits, setLimits] = useState<CompanionLimits>(DEFAULT_LIMITS);

  // Modals (clean, no browser alerts/confirms)
  const [showRecruitModal, setShowRecruitModal] = useState(false);
  const [recruitTab, setRecruitTab] = useState<'presets' | 'custom'>('presets');
  const [customName, setCustomName] = useState('');
  const [customRole, setCustomRole] = useState('Smuggler');
  const [customPersonality, setCustomPersonality] = useState('');
  const [customBackstory, setCustomBackstory] = useState('');
  const [savingCompanion, setSavingCompanion] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editPersonality, setEditPersonality] = useState('');
  const [editBackstory, setEditBackstory] = useState('');

  const [confirmAction, setConfirmAction] = useState<'clear' | 'dismiss' | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const activeCompanion = companions.find((c) => c.id === selectedId) || null;

  // Fetch server text & daily message limits
  const fetchLimits = useCallback(async () => {
    try {
      const res = await fetch(`/api/ai/companion-limits?userId=${encodeURIComponent(currentUserId)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.limits) setLimits(data.limits);
      }
    } catch {
      // Keep default limits on offline read
    }
  }, [currentUserId]);

  useEffect(() => {
    fetchLimits();
  }, [fetchLimits]);

  // Subscribe to active character's companions in Firestore
  useEffect(() => {
    if (!activeCharacter?.id) {
      setCompanions([]);
      setSelectedId(null);
      setLoadingRoster(false);
      return;
    }

    setLoadingRoster(true);
    const db = getDb();
    const q = query(
      collection(db, 'companions'),
      where('characterId', '==', activeCharacter.id),
      limit(30)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Companion));
        list.sort((a, b) => (b.lastInteraction || 0) - (a.lastInteraction || 0));
        setCompanions(list);
        setSelectedId((prev) => {
          if (prev && list.some((c) => c.id === prev)) return prev;
          return list[0]?.id || null;
        });
        setLoadingRoster(false);
      },
      (err) => {
        console.error('Failed to load companions:', err);
        setErrorBanner('Could not load your companion roster from the database.');
        setLoadingRoster(false);
      }
    );

    return () => unsub();
  }, [activeCharacter?.id]);

  // Load persisted chat history for the selected companion (single compact doc read)
  useEffect(() => {
    if (!activeCharacter?.id || !selectedId) {
      setMessages([]);
      return;
    }

    let cancelled = false;
    setLoadingChat(true);
    setErrorBanner(null);

    const db = getDb();
    const chatDocRef = doc(db, 'companion_chats', `${activeCharacter.id}_${selectedId}`);
    getDoc(chatDocRef)
      .then((snap) => {
        if (cancelled) return;
        if (snap.exists() && Array.isArray(snap.data().messages)) {
          setMessages(snap.data().messages as ChatMessage[]);
        } else {
          setMessages([]);
        }
      })
      .catch((err) => {
        console.error('Failed to load companion chat:', err);
        if (!cancelled) setMessages([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingChat(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeCharacter?.id, selectedId]);

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const persistMessages = async (charId: string, compId: string, nextMessages: ChatMessage[]) => {
    const db = getDb();
    const trimmed = nextMessages.slice(-MAX_SAVED_MESSAGES);
    await setDoc(
      doc(db, 'companion_chats', `${charId}_${compId}`),
      {
        characterId: charId,
        companionId: compId,
        userId: currentUserId,
        messages: trimmed,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
  };

  const handleRecruitPreset = async (preset: CompanionPreset) => {
    if (!activeCharacter?.id || savingCompanion) return;
    setSavingCompanion(true);
    setErrorBanner(null);

    try {
      const db = getDb();
      const now = Date.now();
      const docRef = await addDoc(collection(db, 'companions'), {
        characterId: activeCharacter.id,
        name: preset.name,
        role: preset.role,
        personality: preset.personality,
        backstory: preset.backstory,
        avatarUrl: '',
        affinity: 20,
        relationshipStatus: 'acquaintance',
        mood: 'Ready',
        lastInteraction: now,
      });

      const openingMessage: ChatMessage = {
        id: `msg_${now}`,
        role: 'companion',
        text: preset.greeting,
        timestamp: now,
      };
      await persistMessages(activeCharacter.id, docRef.id, [openingMessage]);

      setSelectedId(docRef.id);
      setMessages([openingMessage]);
      setShowRecruitModal(false);
    } catch (err) {
      console.error('Failed to recruit companion:', err);
      setErrorBanner('Could not recruit companion. Please try again.');
    } finally {
      setSavingCompanion(false);
    }
  };

  const handleRecruitCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCharacter?.id || savingCompanion) return;

    const cleanName = customName.trim().slice(0, 60);
    const cleanRole = customRole.trim().slice(0, 60) || 'Ally';
    const cleanPersonality = customPersonality.trim().slice(0, 350);
    const cleanBackstory = customBackstory.trim().slice(0, 350);

    if (!cleanName || !cleanPersonality) {
      setErrorBanner('Please enter both a name and a personality for your companion.');
      return;
    }

    setSavingCompanion(true);
    setErrorBanner(null);

    try {
      const db = getDb();
      const now = Date.now();
      const docRef = await addDoc(collection(db, 'companions'), {
        characterId: activeCharacter.id,
        name: cleanName,
        role: cleanRole,
        personality: cleanPersonality,
        backstory: cleanBackstory,
        avatarUrl: '',
        affinity: 20,
        relationshipStatus: 'acquaintance',
        mood: 'Ready',
        lastInteraction: now,
      });

      setSelectedId(docRef.id);
      setMessages([]);
      setCustomName('');
      setCustomRole('Smuggler');
      setCustomPersonality('');
      setCustomBackstory('');
      setShowRecruitModal(false);
    } catch (err) {
      console.error('Failed to create custom companion:', err);
      setErrorBanner('Could not save your custom companion. Please try again.');
    } finally {
      setSavingCompanion(false);
    }
  };

  const openEditModal = () => {
    if (!activeCompanion) return;
    setEditName(activeCompanion.name || '');
    setEditRole(activeCompanion.role || '');
    setEditPersonality(activeCompanion.personality || '');
    setEditBackstory(activeCompanion.backstory || '');
    setShowEditModal(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCompanion || savingCompanion) return;
    const cleanName = editName.trim().slice(0, 60);
    const cleanPersonality = editPersonality.trim().slice(0, 350);
    if (!cleanName || !cleanPersonality) return;

    setSavingCompanion(true);
    try {
      const db = getDb();
      await updateDoc(doc(db, 'companions', activeCompanion.id), {
        name: cleanName,
        role: editRole.trim().slice(0, 60) || 'Ally',
        personality: cleanPersonality,
        backstory: editBackstory.trim().slice(0, 350),
      });
      setShowEditModal(false);
    } catch (err) {
      console.error('Failed to update companion:', err);
      setErrorBanner('Could not update companion details.');
    } finally {
      setSavingCompanion(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!activeCharacter?.id || !activeCompanion) {
      setConfirmAction(null);
      return;
    }

    const db = getDb();
    try {
      if (confirmAction === 'clear') {
        await persistMessages(activeCharacter.id, activeCompanion.id, []);
        setMessages([]);
      } else if (confirmAction === 'dismiss') {
        await deleteDoc(doc(db, 'companions', activeCompanion.id));
        await deleteDoc(doc(db, 'companion_chats', `${activeCharacter.id}_${activeCompanion.id}`)).catch(() => {});
        setMessages([]);
      }
    } catch (err) {
      console.error('Companion action failed:', err);
      setErrorBanner('Action failed. Please try again.');
    } finally {
      setConfirmAction(null);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeCharacter || !activeCompanion || sending) return;

    const text = draft.trim();
    if (!text) return;

    if (text.length > limits.maxChars) {
      setErrorBanner(`Please keep messages under ${limits.maxChars} characters.`);
      return;
    }

    if (limits.userRemaining <= 0 || limits.appRemaining <= 0) {
      setErrorBanner('Daily message limit reached. Your allowance resets tomorrow.');
      return;
    }

    setErrorBanner(null);
    setSending(true);
    setDraft('');

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
      timestamp: Date.now(),
    };

    const optimisticMessages = [...messages, userMsg];
    setMessages(optimisticMessages);

    try {
      const res = await fetch('/api/ai/companion-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserId,
          characterId: activeCharacter.id,
          characterName: activeCharacter.name,
          characterFaction: activeCharacter.faction || 'Independent',
          companionId: activeCompanion.id,
          companionName: activeCompanion.name,
          role: activeCompanion.role || 'Ally',
          personality: activeCompanion.personality,
          backstory: activeCompanion.backstory || '',
          relationshipStatus: activeCompanion.relationshipStatus || 'acquaintance',
          affinity: activeCompanion.affinity ?? 20,
          aiRoleplayIntensity,
          message: text,
          history: messages.slice(-10).map((m) => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            text: m.text,
          })),
        }),
      });

      const data = await res.json();
      if (data.limits) {
        setLimits(data.limits);
      }

      if (!res.ok || !data.reply) {
        // Revert optimistic message and restore draft so the player doesn't lose what they wrote
        setMessages(messages);
        setDraft(text);
        setErrorBanner(data.error || 'Could not get a response right now. Please try again.');
        return;
      }

      const compMsg: ChatMessage = {
        id: `c_${Date.now()}`,
        role: 'companion',
        text: String(data.reply),
        timestamp: Date.now(),
      };

      const finalMessages = [...optimisticMessages, compMsg].slice(-MAX_SAVED_MESSAGES);
      setMessages(finalMessages);

      // Persist chat & gently grow companion affinity in Firestore
      const db = getDb();
      const nextAffinity = Math.min(100, (activeCompanion.affinity ?? 20) + (data.affinityChange || 2));
      const nextStatus =
        activeCompanion.relationshipStatus === 'married'
          ? 'married'
          : deriveRelationshipStatus(nextAffinity);

      await Promise.all([
        persistMessages(activeCharacter.id, activeCompanion.id, finalMessages),
        updateDoc(doc(db, 'companions', activeCompanion.id), {
          affinity: nextAffinity,
          relationshipStatus: nextStatus,
          lastInteraction: Date.now(),
        }),
      ]);
    } catch (err) {
      console.error('Companion chat network error:', err);
      setMessages(messages);
      setDraft(text);
      setErrorBanner('Connection interrupted. Please try sending your message again.');
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const charCount = draft.length;
  const charNearLimit = charCount >= Math.floor(limits.maxChars * 0.8);
  const charAtLimit = charCount >= limits.maxChars;
  const dailyExhausted = limits.userRemaining <= 0 || limits.appRemaining <= 0;

  if (!activeCharacter) {
    return (
      <div className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-8 text-center space-y-2">
        <Users size={24} className="mx-auto text-slate-500" />
        <h2 className="text-base font-bold text-white uppercase tracking-wider">No Active Character</h2>
        <p className="text-xs text-slate-400">
          Select or create a character first to recruit and talk with companions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Compact Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2.5">
        <div>
          <h1 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Users size={17} className="text-[var(--color-primary)]" />
            <span>Companions</span>
          </h1>
          <p className="text-xs text-slate-400">
            Active crew for <span className="text-slate-200 font-medium">{activeCharacter.name}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setRecruitTab('presets');
            setShowRecruitModal(true);
          }}
          className="flex items-center gap-1.5 bg-[var(--color-primary)] hover:bg-white text-[#070a0f] px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
        >
          <Plus size={14} />
          <span>Recruit Companion</span>
        </button>
      </div>

      {/* Main 2-Pane Console Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-3 min-h-[calc(100vh-220px)]">
        {/* Left Pane: Companion Roster */}
        <aside className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] flex flex-col overflow-hidden">
          <div className="px-3 py-2 border-b border-[var(--color-border)] bg-[#070a0f] flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span>Crew Roster</span>
            <span className="tabular-nums text-slate-300">{companions.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--color-border)]/60">
            {loadingRoster ? (
              <div className="p-4 text-xs text-slate-400 font-mono">Loading crew...</div>
            ) : companions.length === 0 ? (
              <div className="p-5 text-center space-y-3">
                <p className="text-xs text-slate-400 leading-relaxed">
                  No companions recruited yet. Pick a preset or create a custom companion to start talking.
                </p>
                <button
                  type="button"
                  onClick={() => setShowRecruitModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[#070a0f] text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <Plus size={13} />
                  <span>Recruit First</span>
                </button>
              </div>
            ) : (
              companions.map((comp) => {
                const selected = comp.id === selectedId;
                const accent = getRoleAccent(comp.role);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedId(comp.id)}
                    className={`w-full text-left px-3 py-2.5 flex items-center gap-2.5 transition-colors ${
                      selected
                        ? 'bg-[var(--color-bg-elevated)] border-l-2 border-[var(--color-primary)]'
                        : 'hover:bg-white/5 border-l-2 border-transparent'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 bg-[#070a0f] border flex items-center justify-center shrink-0 font-mono text-xs font-bold ${accent.border} ${accent.text}`}
                    >
                      {getInitials(comp.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white uppercase tracking-wide truncate">
                        {comp.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {comp.role || 'Companion'}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 mt-0.5 tabular-nums">
                        <Heart size={9} className="text-rose-400" />
                        <span>{comp.affinity ?? 20}/100</span>
                        <span>·</span>
                        <span className="capitalize">{comp.relationshipStatus || 'acquaintance'}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Pane: Conversation Workspace */}
        <section className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] flex flex-col overflow-hidden min-h-[480px] max-h-[calc(100vh-200px)]">
          {!activeCompanion ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
              <MessageSquare size={26} className="text-slate-600" />
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Select a Companion
                </h2>
                <p className="text-xs text-slate-400 max-w-sm">
                  Choose someone from your roster on the left, or recruit a new companion to begin a conversation.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Active Companion Header */}
              <div className="px-4 py-2.5 border-b border-[var(--color-border)] bg-[#070a0f] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 bg-[var(--color-bg-panel)] border flex items-center justify-center shrink-0 font-mono text-sm font-bold ${
                      getRoleAccent(activeCompanion.role).border
                    } ${getRoleAccent(activeCompanion.role).text}`}
                  >
                    {getInitials(activeCompanion.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-white uppercase tracking-wider truncate">
                        {activeCompanion.name}
                      </h2>
                      <span className="text-[11px] text-slate-400 truncate">
                        · {activeCompanion.role || 'Companion'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 tabular-nums">
                      <span className="capitalize text-slate-300">
                        {activeCompanion.relationshipStatus || 'acquaintance'}
                      </span>
                      <span className="opacity-40">·</span>
                      <span className="inline-flex items-center gap-1 font-mono text-rose-300">
                        <Heart size={10} />
                        Bond {activeCompanion.affinity ?? 20}/100
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={openEditModal}
                    className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300 hover:text-white border border-[var(--color-border)] hover:border-[var(--color-primary)] flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                    title="Edit Companion Personality"
                  >
                    <Edit3 size={12} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction('clear')}
                    className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300 hover:text-white border border-[var(--color-border)] hover:border-amber-400 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                    title="Clear Chat History"
                  >
                    <RotateCcw size={12} />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction('dismiss')}
                    className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-300 hover:text-white border border-[var(--color-border)] hover:border-rose-500 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                    title="Dismiss Companion"
                  >
                    <Trash2 size={12} />
                    <span>Dismiss</span>
                  </button>
                </div>
              </div>

              {/* Personality Summary Strip */}
              <div className="px-4 py-1.5 border-b border-[var(--color-border)]/70 bg-[#0a0f16] text-[11px] text-slate-400 truncate">
                <span className="text-slate-500 uppercase font-mono text-[10px] mr-1.5">Personality:</span>
                <span>{activeCompanion.personality}</span>
              </div>

              {/* Chat Log */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loadingChat ? (
                  <div className="text-xs font-mono text-slate-400 text-center py-6">
                    Loading conversation...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-10 space-y-1.5">
                    <p className="text-xs text-slate-300">
                      Say hello to <span className="font-semibold text-white">{activeCompanion.name}</span>.
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Talk naturally — they will respond in-character based on their personality and your conversation.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[85%] sm:max-w-[78%] px-3.5 py-2.5 border text-sm leading-relaxed whitespace-pre-wrap ${
                            isUser
                              ? 'bg-[var(--color-primary)]/12 border-[var(--color-primary)]/40 text-slate-100'
                              : 'bg-[#070a0f] border-[var(--color-border)] text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4 mb-1 text-[10px] font-mono uppercase tracking-wider">
                            <span className={isUser ? 'text-[var(--color-primary)] font-semibold' : 'text-amber-400 font-semibold'}>
                              {isUser ? activeCharacter.name : activeCompanion.name}
                            </span>
                            <span className="text-slate-500 tabular-nums">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div>{renderFormattedText(msg.text)}</div>
                        </div>
                      </div>
                    );
                  })
                )}

                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-[#070a0f] border border-[var(--color-border)] px-3.5 py-2 text-xs text-slate-400 font-mono">
                      {activeCompanion.name} is replying...
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Error Banner (Honest, Inline) */}
              {errorBanner && (
                <div className="mx-3 mb-2 px-3 py-2 bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertTriangle size={14} className="text-rose-400 shrink-0" />
                    <span className="leading-snug">{errorBanner}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorBanner(null)}
                    className="text-rose-300 hover:text-white p-0.5 shrink-0"
                    title="Dismiss notice"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {/* Message Composer + Explicit Bottom Text Limit Bar */}
              <form
                onSubmit={handleSendMessage}
                className="border-t border-[var(--color-border)] bg-[#070a0f] p-3 space-y-2"
              >
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    rows={2}
                    maxLength={limits.maxChars}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={sending || dailyExhausted}
                    placeholder={
                      dailyExhausted
                        ? 'Daily companion message limit reached. Resets tomorrow.'
                        : `Talk to ${activeCompanion.name}... (Enter to send, Shift+Enter for new line)`
                    }
                    className="flex-1 bg-[var(--color-bg-panel)] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-sm text-white placeholder:text-slate-500 resize-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim() || charCount > limits.maxChars || dailyExhausted}
                    className="h-[58px] px-4 bg-[var(--color-primary)] hover:bg-white text-[#070a0f] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Send size={14} />
                    <span>Send</span>
                  </button>
                </div>

                {/* Always-Visible Text & Daily Usage Limit Bar at Bottom */}
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] font-mono tabular-nums pt-0.5 border-t border-[var(--color-border)]/60">
                  <div className="flex items-center gap-3">
                    <span
                      className={
                        charAtLimit
                          ? 'text-rose-400 font-semibold'
                          : charNearLimit
                          ? 'text-amber-400'
                          : 'text-slate-400'
                      }
                    >
                      Text Limit: {charCount} / {limits.maxChars} chars
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-400">
                    <span className={limits.userRemaining <= 3 ? 'text-amber-400 font-semibold' : ''}>
                      Your Daily Limit: {limits.userRemaining} / {limits.userLimit} msgs left
                    </span>
                    <span className="opacity-30 hidden sm:inline">|</span>
                    <span className="hidden sm:inline text-slate-500">
                      Group Pool: {limits.appRemaining} / {limits.appLimit} left today
                    </span>
                  </div>
                </div>
              </form>
            </>
          )}
        </section>
      </div>

      {/* Recruit Companion Modal */}
      {showRecruitModal && (
        <div
          data-console-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl bg-[var(--color-bg-panel)] border border-[var(--color-primary)]/50 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[#070a0f] flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Recruit Companion
              </h2>
              <button
                type="button"
                data-console-close="true"
                onClick={() => setShowRecruitModal(false)}
                className="p-1 text-slate-400 hover:text-white"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="px-4 pt-3 flex items-center gap-2 border-b border-[var(--color-border)] pb-3">
              <button
                type="button"
                onClick={() => setRecruitTab('presets')}
                className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                  recruitTab === 'presets'
                    ? 'bg-[var(--color-primary)] text-[#070a0f] border-[var(--color-primary)]'
                    : 'text-slate-300 border-[var(--color-border)] hover:border-slate-500'
                }`}
              >
                Preset Crew ({COMPANION_PRESETS.length})
              </button>
              <button
                type="button"
                onClick={() => setRecruitTab('custom')}
                className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-colors ${
                  recruitTab === 'custom'
                    ? 'bg-[var(--color-primary)] text-[#070a0f] border-[var(--color-primary)]'
                    : 'text-slate-300 border-[var(--color-border)] hover:border-slate-500'
                }`}
              >
                Create Custom
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              {recruitTab === 'presets' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {COMPANION_PRESETS.map((preset) => {
                    const accent = getRoleAccent(preset.role);
                    return (
                      <div
                        key={preset.name}
                        className="bg-[#070a0f] border border-[var(--color-border)] p-3 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-9 h-9 bg-[var(--color-bg-panel)] border flex items-center justify-center font-mono text-xs font-bold shrink-0 ${accent.border} ${accent.text}`}
                            >
                              {getInitials(preset.name)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white uppercase tracking-wide truncate">
                                {preset.name}
                              </div>
                              <div className={`text-[11px] flex items-center gap-1 ${accent.text}`}>
                                <Shield size={10} />
                                <span className="truncate">{preset.role}</span>
                              </div>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            {preset.personality}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={savingCompanion}
                          onClick={() => handleRecruitPreset(preset)}
                          className="w-full py-1.5 bg-[var(--color-primary)] hover:bg-white text-[#070a0f] text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                        >
                          Recruit {preset.name.split(' ')[0]}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <form onSubmit={handleRecruitCustom} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                        Companion Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="e.g. Jax Ordo"
                        className="w-full bg-[#070a0f] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                        Role / Archetype
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={customRole}
                        onChange={(e) => setCustomRole(e.target.value)}
                        placeholder="e.g. Bounty Hunter, Synth-Unit, Aegis"
                        className="w-full bg-[#070a0f] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Personality (How they talk and act)
                    </label>
                    <textarea
                      required
                      rows={3}
                      maxLength={350}
                      value={customPersonality}
                      onChange={(e) => setCustomPersonality(e.target.value)}
                      placeholder="Describe their voice, quirks, humor, and attitude..."
                      className="w-full bg-[#070a0f] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-xs text-white resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                      Backstory (Optional)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={350}
                      value={customBackstory}
                      onChange={(e) => setCustomBackstory(e.target.value)}
                      placeholder="Where they came from and how they met your character..."
                      className="w-full bg-[#070a0f] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-xs text-white resize-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowRecruitModal(false)}
                      className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 border border-[var(--color-border)] hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingCompanion}
                      className="px-4 py-2 bg-[var(--color-primary)] hover:bg-white text-[#070a0f] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Check size={14} />
                      <span>{savingCompanion ? 'Saving...' : 'Create Companion'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Companion Modal */}
      {showEditModal && activeCompanion && (
        <div
          data-console-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg bg-[var(--color-bg-panel)] border border-[var(--color-primary)]/50 shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[#070a0f] flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Edit {activeCompanion.name}
              </h2>
              <button
                type="button"
                data-console-close="true"
                onClick={() => setShowEditModal(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-[#070a0f] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Role
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="w-full bg-[#070a0f] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Personality
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={350}
                  value={editPersonality}
                  onChange={(e) => setEditPersonality(e.target.value)}
                  className="w-full bg-[#070a0f] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-xs text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Backstory
                </label>
                <textarea
                  rows={2}
                  maxLength={350}
                  value={editBackstory}
                  onChange={(e) => setEditBackstory(e.target.value)}
                  className="w-full bg-[#070a0f] border border-[var(--color-border)] focus:border-[var(--color-primary)] focus:outline-none px-3 py-2 text-xs text-white resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 border border-[var(--color-border)] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCompanion}
                  className="px-4 py-2 bg-[var(--color-primary)] hover:bg-white text-[#070a0f] text-xs font-bold uppercase tracking-wider disabled:opacity-50"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Modal (Clear Chat / Dismiss Companion) */}
      {confirmAction && activeCompanion && (
        <div
          data-console-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-5 space-y-4 shadow-2xl">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {confirmAction === 'clear'
                  ? `Clear chat with ${activeCompanion.name}?`
                  : `Dismiss ${activeCompanion.name}?`}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {confirmAction === 'clear'
                  ? 'This clears your saved conversation history so you can start a fresh scene.'
                  : 'This permanently removes this companion and their chat log from your crew roster.'}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                data-console-close="true"
                onClick={() => setConfirmAction(null)}
                className="px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300 border border-[var(--color-border)] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider ${
                  confirmAction === 'dismiss'
                    ? 'bg-rose-500 hover:bg-rose-400 text-white'
                    : 'bg-amber-400 hover:bg-amber-300 text-[#070a0f]'
                }`}
              >
                {confirmAction === 'clear' ? 'Clear Chat' : 'Dismiss'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
