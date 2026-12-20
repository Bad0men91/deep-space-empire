import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { formatFactionLabel } from '../lib/factions';
import {
  doc,
  onSnapshot,
  setDoc,
  collection,
  query,
  where,
  onSnapshot as onSnapshotCol,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Bell,
  CheckCheck,
  Trash2,
  Send,
  X,
  Settings,
  LogOut,
  Shield,
  MessageSquare,
  Search,
  Radio,
  Mail,
  Gamepad2,
  User as UserIcon,
  LayoutGrid,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import TerminalSettingsModal from './TerminalSettingsModal';
import HoloInvitationModal from './HoloInvitationModal';
import DispatchInvitationModal from './DispatchInvitationModal';
import CharacterAvatar from './CharacterAvatar';
import NotificationReaderModal from './NotificationReaderModal';
import CreditTicker from './CreditTicker';
import { ConsoleGlyph } from './ControllerHudBar';
import { getFirebaseAuth, getDb } from '../lib/firebase';
import { useCharacter } from '../contexts/CharacterContext';
import { useGamepad } from '../contexts/GamepadContext';
import { User, Notification, UserEventInvitation } from '../types';
import { CURRENT_APP_VERSION } from '../data/appUpdates';

export default function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const auth = getFirebaseAuth();
  const { activeCharacter, characters, setActiveCharacterId } = useCharacter();
  const {
    categories,
    activeCategory,
    switchCategory,
    switchSubTab,
    commandPaletteOpen,
    setCommandPaletteOpen,
    settingsOpen,
    setSettingsOpen,
    isAdmin,
    setIsAdmin,
    connected,
  } = useGamepad();

  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [unreadDmCount, setUnreadDmCount] = useState(0);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [adminError, setAdminError] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedInvitation, setSelectedInvitation] = useState<UserEventInvitation | null>(null);
  const [selectedNotifId, setSelectedNotifId] = useState<string | undefined>(undefined);
  const [selectedNotificationForReading, setSelectedNotificationForReading] = useState<Notification | null>(null);
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const subNavRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = subNavRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>('[data-active-subtab="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [location.pathname]);

  const scrollSubNav = (dir: -1 | 1) => {
    const container = subNavRef.current;
    if (!container) return;
    container.scrollBy({ left: dir * 180, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!auth.currentUser) return;
    const db = getDb();

    const unsub = onSnapshot(doc(db, 'users', auth.currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        const u = { id: docSnap.id, ...docSnap.data() } as User;
        setUserProfile(u);
        setIsAdmin(u.role === 'admin');
      }
    });

    const qDms = query(
      collection(db, 'dm_threads'),
      where('participants', 'array-contains', auth.currentUser.uid)
    );
    const unsubDms = onSnapshotCol(qDms, (snap) => {
      let totalUnread = 0;
      snap.docs.forEach((d) => {
        const data = d.data();
        const count = data.unreadCount?.[auth.currentUser!.uid] || 0;
        totalUnread += count;
      });
      setUnreadDmCount(totalUnread);
    });

    const qNotif = query(
      collection(db, 'notifications'),
      where('userId', '==', auth.currentUser.uid)
    );
    const unsubNotif = onSnapshotCol(qNotif, (snap) => {
      setNotifications(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() } as Notification))
          .sort((a, b) => b.createdAt - a.createdAt)
      );
    });

    return () => {
      unsub();
      unsubDms();
      unsubNotif();
    };
  }, [auth.currentUser, setIsAdmin]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const filteredCategories = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            cat.label.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, paletteQuery]);

  const markAllRead = async () => {
    if (!auth.currentUser) return;
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    try {
      const db = getDb();
      const batch = writeBatch(db);
      unread.forEach((n) => batch.update(doc(db, 'notifications', n.id), { read: true }));
      await batch.commit();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const clearReadNotifications = async () => {
    if (!auth.currentUser) return;
    const readItems = notifications.filter((n) => n.read);
    if (readItems.length === 0) return;
    try {
      const db = getDb();
      const batch = writeBatch(db);
      readItems.forEach((n) => batch.delete(doc(db, 'notifications', n.id)));
      await batch.commit();
    } catch (err) {
      console.error('Failed to clear read notifications:', err);
    }
  };

  const submitAdminCode = async () => {
    setAdminError('');
    if (adminCode === 'DarkOrder') {
      if (!auth.currentUser) return;
      try {
        const db = getDb();
        await setDoc(doc(db, 'users', auth.currentUser.uid), { role: 'admin' }, { merge: true });
        setShowAdminModal(false);
        setAdminCode('');
      } catch (err) {
        console.error(err);
        setAdminError('Failed to grant access.');
      }
    } else {
      setAdminError('Incorrect passcode.');
    }
  };

  const handleLogout = async () => {
    setCommandPaletteOpen(false);
    await signOut(auth);
  };

  const userDisplayName =
    userProfile?.displayName ||
    auth.currentUser?.displayName ||
    auth.currentUser?.email?.split('@')[0] ||
    'Commander';

  return (
    <>
      {/* AAA Console Top Header + Sub-View Strip */}
      <header className="sticky top-0 z-40 bg-[#090d13]/95 backdrop-blur-md border-b border-white/10">
        {/* Primary Row: 3-Zone Console Contract (Brand — LB/RB Tabs — Primary HUD & Menu) */}
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-13 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Clean single-line brand wordmark */}
          <Link
            to="/dashboard"
            className="font-display text-base sm:text-lg font-bold tracking-wider text-white whitespace-nowrap shrink-0 hover:text-[var(--color-primary)] transition-colors"
          >
            DEEP SPACE EMPIRE
          </Link>

          {/* Zone 2: AAA Console LB / RB Category Tabs */}
          <nav aria-label="Primary categories" className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => switchCategory(-1)}
              className="p-1 text-slate-400 hover:text-white transition-colors"
              title="Previous Category"
              aria-label="Previous Category"
            >
              <ConsoleGlyph role="lb" compact />
            </button>

            <div className="flex items-center gap-1">
              {categories.map((cat) => {
                const isActive = cat.id === activeCategory.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate(cat.items[0].path)}
                    className={`relative px-3.5 py-2 text-xs font-display font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat.label}
                    {isActive && (
                      <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[var(--color-primary)]" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => switchCategory(1)}
              className="p-1 text-slate-400 hover:text-white transition-colors"
              title="Next Category"
              aria-label="Next Category"
            >
              <ConsoleGlyph role="rb" compact />
            </button>
          </nav>

          {/* Zone 3: Compact Character Telemetry + Quick Command Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Mobile clickable character portrait */}
            {activeCharacter && (
              <Link
                to={`/character/${activeCharacter.id}`}
                title={`View ${activeCharacter.name}`}
                className="md:hidden shrink-0 hover:opacity-90 transition-opacity"
              >
                <CharacterAvatar
                  imageUrl={activeCharacter.imageUrl}
                  name={activeCharacter.name}
                  faction={activeCharacter.faction}
                  size="sm"
                />
              </Link>
            )}

            <div className="hidden md:flex items-center gap-2 border-r border-white/10 pr-3">
              {activeCharacter && (
                <Link
                  to={`/character/${activeCharacter.id}`}
                  title={`View ${activeCharacter.name}`}
                  className="shrink-0 hover:opacity-90 transition-opacity"
                >
                  <CharacterAvatar
                    imageUrl={activeCharacter.imageUrl}
                    name={activeCharacter.name}
                    faction={activeCharacter.faction}
                    size="sm"
                  />
                </Link>
              )}
              <select
                value={activeCharacter?.id || ''}
                onChange={(e) => setActiveCharacterId(e.target.value)}
                aria-label="Active character"
                className="bg-[#111822] border border-white/10 text-xs text-white px-2.5 py-1.5 rounded-sm outline-none max-w-[130px] truncate hover:border-white/25 transition-colors"
              >
                <option value="" disabled>
                  Select Character
                </option>
                {characters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="font-mono text-xs text-amber-300 tabular-nums whitespace-nowrap">
                <CreditTicker credits={activeCharacter?.credits || 0} size="sm" showLabel={false} />
              </div>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications((prev) => !prev)}
                className="relative h-8 w-8 flex items-center justify-center rounded-sm border border-white/10 bg-[#111822] text-slate-300 hover:text-white hover:border-[var(--color-primary)] transition-colors"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell size={15} />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 flex items-center justify-center bg-rose-500 text-white text-[9px] font-mono font-bold rounded-sm">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => setShowNotifications(false)}
                  />
                  <div
                    role="dialog"
                    data-console-modal="true"
                    aria-label="Notifications"
                    className="fixed left-3 right-3 top-14 sm:absolute sm:inset-x-auto sm:top-10 sm:right-0 sm:w-96 bg-[#0d131c] border border-white/15 shadow-2xl z-50 flex flex-col"
                  >
                    <div className="px-3 py-2.5 border-b border-white/10 bg-[#121923] flex items-center justify-between gap-2">
                      <span className="text-xs font-display font-bold text-white tracking-wide">
                        Notifications ({unreadNotifCount} unread)
                      </span>
                      <div className="flex items-center gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-slate-400 hover:text-white flex items-center gap-1"
                          title="Mark all read"
                        >
                          <CheckCheck size={12} /> Read
                        </button>
                        <button
                          type="button"
                          onClick={clearReadNotifications}
                          className="text-slate-400 hover:text-rose-400 flex items-center gap-1"
                          title="Clear read"
                        >
                          <Trash2 size={12} /> Clear
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowNotifications(false);
                            setShowDispatchModal(true);
                          }}
                          className="text-[var(--color-primary)] hover:underline flex items-center gap-1"
                        >
                          <Send size={11} /> Send
                        </button>
                        <button
                          type="button"
                          data-console-close="true"
                          onClick={() => setShowNotifications(false)}
                          className="text-slate-400 hover:text-white p-0.5"
                          title="Close"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((n) => {
                          const isInvitation = n.type === 'invitation' || !!n.invitationData;
                          return (
                            <button
                              type="button"
                              key={n.id}
                              onClick={() => {
                                if (isInvitation && n.invitationData) {
                                  setSelectedInvitation(n.invitationData);
                                  setSelectedNotifId(n.id);
                                } else {
                                  setSelectedNotificationForReading(n);
                                }
                                setShowNotifications(false);
                                if (!n.read) {
                                  const db = getDb();
                                  updateDoc(doc(db, 'notifications', n.id), { read: true }).catch(console.error);
                                }
                              }}
                              className={`w-full text-left p-3 hover:bg-white/5 transition-colors ${
                                !n.read ? 'bg-[var(--color-primary)]/5' : ''
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-xs font-semibold text-white flex items-center gap-1.5 truncate">
                                  {isInvitation ? (
                                    <Mail size={12} className="text-violet-400 shrink-0" />
                                  ) : (
                                    <Radio size={12} className="text-[var(--color-primary)] shrink-0" />
                                  )}
                                  <span className="truncate">{n.title}</span>
                                </span>
                                <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 line-clamp-2">{n.message}</p>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Primary CTA: Console Command Menu */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen((prev) => !prev)}
              className="h-8 px-3 flex items-center gap-2 bg-[var(--color-primary)] text-[#05080d] font-display font-bold text-xs tracking-wider uppercase rounded-sm hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              <LayoutGrid size={14} />
              <span>Menu</span>
              {unreadDmCount > 0 && (
                <span className="ml-0.5 px-1 bg-black/25 text-[#05080d] text-[10px] font-mono rounded-sm">
                  {unreadDmCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Primary Category Row (Full 100% Width — Zero Cramping) */}
        <div className="lg:hidden border-t border-white/10 bg-[#090d13]">
          <div className="max-w-[1440px] mx-auto px-2 py-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {categories.map((cat) => {
              const isActive = cat.id === activeCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(cat.items[0].path)}
                  className={`flex-1 min-w-fit px-2.5 py-1.5 text-[11px] font-display font-bold tracking-wider uppercase rounded-sm whitespace-nowrap text-center transition-colors ${
                    isActive
                      ? 'bg-[var(--color-primary)] text-[#05080d]'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dedicated Full-Width Sub-Navigation Strip (LT / RT + Easy Touch Scroll) */}
        <div className="border-t border-white/5 bg-[#070a0f]/95">
          <div className="max-w-[1440px] mx-auto px-2 sm:px-5 h-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => switchSubTab(-1)}
              className="hidden lg:inline-flex items-center text-slate-400 hover:text-white shrink-0"
              title="Previous section"
              aria-label="Previous section"
            >
              <ConsoleGlyph role="lt" compact />
            </button>

            <button
              type="button"
              onClick={() => scrollSubNav(-1)}
              className="lg:hidden h-7 w-7 flex items-center justify-center rounded-sm bg-[#111822] border border-white/10 text-slate-300 hover:text-white shrink-0"
              aria-label="Scroll sections left"
              title="Scroll left"
            >
              <ChevronLeft size={14} />
            </button>

            <div
              ref={subNavRef}
              className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
            >
              {activeCategory.items.map((item) => {
                const isActive =
                  location.pathname === item.path ||
                  (item.path !== '/' && location.pathname.startsWith(item.path + '/'));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    data-active-subtab={isActive ? 'true' : undefined}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-sm whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-white/12 text-white font-semibold border border-[var(--color-primary)]/50'
                        : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <Icon size={13} className={isActive ? 'text-[var(--color-primary)]' : 'text-slate-400'} />
                    <span>{item.shortLabel}</span>
                    {item.path === '/dms' && unreadDmCount > 0 && (
                      <span className="text-[10px] font-mono text-[var(--color-primary)]">({unreadDmCount})</span>
                    )}
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollSubNav(1)}
              className="lg:hidden h-7 w-7 flex items-center justify-center rounded-sm bg-[#111822] border border-white/10 text-slate-300 hover:text-white shrink-0"
              aria-label="Scroll sections right"
              title="Scroll right"
            >
              <ChevronRight size={14} />
            </button>

            <button
              type="button"
              onClick={() => switchSubTab(1)}
              className="hidden lg:inline-flex items-center text-slate-400 hover:text-white shrink-0"
              title="Next section"
              aria-label="Next section"
            >
              <ConsoleGlyph role="rt" compact />
            </button>
          </div>
        </div>
      </header>

      {/* AAA Console Full Command & Pause Menu Overlay ([Y] / Menu) */}
      {commandPaletteOpen && (
        <div
          role="dialog"
          data-console-modal="true"
          aria-label="Command Menu"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCommandPaletteOpen(false);
          }}
        >
          <div className="w-full max-w-5xl max-h-[86vh] bg-[#0b1017] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
            {/* Top Utility Header */}
            <div className="px-4 py-3 border-b border-white/10 bg-[#101722] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="font-display text-base font-bold text-white tracking-wider uppercase">
                  Command Menu
                </h2>
                <span className="text-xs text-slate-400 font-mono">
                  {userDisplayName} · {CURRENT_APP_VERSION}
                </span>
                {connected && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-mono">
                    <Gamepad2 size={13} /> Controller Active
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
                <div className="relative flex-1 sm:w-56">
                  <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={paletteQuery}
                    onChange={(e) => setPaletteQuery(e.target.value)}
                    placeholder="Filter destinations..."
                    className="w-full bg-[#070a0f] border border-white/10 pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-[var(--color-primary)]"
                  />
                </div>
                <button
                  type="button"
                  data-console-close="true"
                  onClick={() => setCommandPaletteOpen(false)}
                  className="p-1.5 border border-white/10 text-slate-400 hover:text-white hover:border-white/30"
                  title="Close"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Active Character + System Actions Bar */}
            <div className="px-4 py-2.5 border-b border-white/10 bg-[#0d141d] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-slate-400">Active Character:</span>
                <select
                  value={activeCharacter?.id || ''}
                  onChange={(e) => setActiveCharacterId(e.target.value)}
                  className="bg-[#070a0f] border border-white/15 text-xs text-white px-2.5 py-1 rounded-sm"
                >
                  <option value="" disabled>
                    Select Character
                  </option>
                  {characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({formatFactionLabel(c.faction)})
                    </option>
                  ))}
                </select>
                <span className="font-mono text-amber-300 tabular-nums pl-1">
                  <CreditTicker credits={activeCharacter?.credits || 0} size="sm" showLabel={false} />
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    navigate('/profile');
                  }}
                  className="px-2.5 py-1 bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:border-[var(--color-primary)] flex items-center gap-1.5"
                >
                  <UserIcon size={12} /> Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    navigate('/dms');
                  }}
                  className="px-2.5 py-1 bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:border-[var(--color-primary)] flex items-center gap-1.5"
                >
                  <MessageSquare size={12} /> Messages {unreadDmCount > 0 ? `(${unreadDmCount})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    navigate('/updates');
                  }}
                  className="px-2.5 py-1 bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:border-[var(--color-primary)] flex items-center gap-1.5"
                >
                  <Sparkles size={12} /> Patch Notes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="px-2.5 py-1 bg-white/5 border border-white/10 text-slate-200 hover:text-white hover:border-[var(--color-primary)] flex items-center gap-1.5"
                >
                  <Settings size={12} /> Settings
                </button>
                {!isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setCommandPaletteOpen(false);
                      setShowAdminModal(true);
                    }}
                    className="px-2.5 py-1 bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-[var(--color-primary)] flex items-center gap-1.5"
                  >
                    <Shield size={12} /> Admin
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500 hover:text-white flex items-center gap-1.5"
                >
                  <LogOut size={12} /> Sign Out
                </button>
              </div>
            </div>

            {/* Compact 5-Category Console Grid */}
            <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {filteredCategories.map((cat) => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="text-[11px] font-display font-bold uppercase tracking-wider text-[var(--color-primary)] pb-1 border-b border-white/10">
                    {cat.label}
                  </div>
                  <div className="flex flex-col gap-1">
                    {cat.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.path;
                      return (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => {
                            setCommandPaletteOpen(false);
                            setPaletteQuery('');
                            navigate(item.path);
                          }}
                          className={`w-full text-left px-2.5 py-2 border transition-colors flex items-center gap-2 ${
                            isActive
                              ? 'bg-[var(--color-primary)]/15 border-[var(--color-primary)] text-white'
                              : 'bg-[#101722] border-white/5 text-slate-300 hover:border-white/20 hover:text-white'
                          }`}
                        >
                          <Icon size={13} className="text-[var(--color-primary)] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{item.label}</div>
                            <div className="text-[10px] text-slate-500 truncate">{item.description}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Admin Access Modal */}
      {showAdminModal && (
        <div
          role="dialog"
          data-console-modal="true"
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div className="bg-[#0e141e] border border-white/15 p-5 w-full max-w-sm flex flex-col gap-3">
            <h2 className="font-display text-white font-bold uppercase tracking-wider text-sm">
              Admin Access
            </h2>
            <p className="text-xs text-slate-400">Enter administrator passcode to unlock system tools.</p>

            {adminError && <div className="text-rose-400 text-xs font-medium">{adminError}</div>}

            <input
              type="password"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              className="bg-[#070a0f] border border-white/15 text-white px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && submitAdminCode()}
            />

            <div className="flex gap-2 justify-end mt-1">
              <button
                type="button"
                data-console-close="true"
                onClick={() => {
                  setShowAdminModal(false);
                  setAdminCode('');
                  setAdminError('');
                }}
                className="text-xs text-slate-400 hover:text-white px-3 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitAdminCode}
                className="bg-[var(--color-primary)] text-[#05080d] font-bold text-xs px-4 py-2 hover:bg-white transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <TerminalSettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {selectedInvitation && (
        <HoloInvitationModal
          invitation={selectedInvitation}
          notificationId={selectedNotifId}
          onClose={() => {
            setSelectedInvitation(null);
            setSelectedNotifId(undefined);
          }}
        />
      )}

      <NotificationReaderModal
        notification={selectedNotificationForReading}
        isOpen={!!selectedNotificationForReading}
        onClose={() => setSelectedNotificationForReading(null)}
        onOpenInvitation={(inv, notifId) => {
          setSelectedInvitation(inv);
          setSelectedNotifId(notifId);
        }}
        onNotificationUpdated={() => {}}
      />

      <DispatchInvitationModal
        isOpen={showDispatchModal}
        onClose={() => setShowDispatchModal(false)}
      />
    </>
  );
}
