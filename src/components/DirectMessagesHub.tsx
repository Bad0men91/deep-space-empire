import React, { useState, useEffect, useRef } from 'react';
import { getFirebaseAuth, getDb } from '../lib/firebase';
import { 
  collection, query, where, onSnapshot, addDoc, 
  getDocs, doc, getDoc, updateDoc, setDoc, orderBy, limit 
} from 'firebase/firestore';
import { DirectMessage, DirectMessageThread, User } from '../types';
import { 
  MessageSquare, Send, Search, User as UserIcon, 
  Sparkles, CheckCircle2, Image, Shield, ArrowLeft,
  Circle, Globe, RefreshCw, X, Radio
} from 'lucide-react';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';

interface DirectMessagesHubProps {
  initialRecipientId?: string | null;
  onClose?: () => void;
  isModal?: boolean;
}

export default function DirectMessagesHub({ initialRecipientId, onClose, isModal = false }: DirectMessagesHubProps) {
  const auth = getFirebaseAuth();
  const db = getDb();
  const currentUser = auth.currentUser;

  const [threads, setThreads] = useState<DirectMessageThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [activeRecipient, setActiveRecipient] = useState<User | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const [myUserProfile, setMyUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load current user profile data
  useEffect(() => {
    if (!currentUser) return;
    const unsub = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        setMyUserProfile({ id: docSnap.id, ...docSnap.data() } as User);
      }
    });
    return () => unsub();
  }, [currentUser]);

  // Load all threads where currentUser is a participant
  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);

    const q = query(
      collection(db, 'dm_threads'),
      where('participants', 'array-contains', currentUser.uid)
    );

    const unsub = onSnapshot(q, (snap) => {
      const threadList: DirectMessageThread[] = snap.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as DirectMessageThread));

      // Sort by lastMessageAt descending
      threadList.sort((a, b) => (b.lastMessageAt || 0) - (a.lastMessageAt || 0));
      setThreads(threadList);
      setLoading(false);

      // If initialRecipientId was passed and no active thread yet
      if (initialRecipientId && initialRecipientId !== currentUser.uid) {
        startOrOpenThreadWithUser(initialRecipientId);
      }
    });

    return () => unsub();
  }, [currentUser, initialRecipientId]);

  // Fetch all users for user search / start new DM
  useEffect(() => {
    const fetchUsers = async () => {
      if (!currentUser) return;
      try {
        const q = query(collection(db, 'users'), limit(50));
        const snap = await getDocs(q);
        const users = snap.docs
          .map(d => ({ id: d.id, ...d.data() } as User))
          .filter(u => u.id !== currentUser.uid);
        setAllUsers(users);
      } catch (err) {
        console.warn("Could not fetch users for DM directory:", err);
      }
    };
    fetchUsers();
  }, [currentUser]);

  // Subscribe to messages in active thread
  useEffect(() => {
    if (!activeThreadId || !currentUser) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'direct_messages'),
      where('threadId', '==', activeThreadId),
      orderBy('createdAt', 'asc')
    );

    const unsub = onSnapshot(q, (snap) => {
      const msgs = snap.docs.map(d => ({ id: d.id, ...d.data() } as DirectMessage));
      setMessages(msgs);

      // Scroll to bottom
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

      // Mark unread as 0 for this user in the thread
      const threadDocRef = doc(db, 'dm_threads', activeThreadId);
      updateDoc(threadDocRef, {
        [`unreadCount.${currentUser.uid}`]: 0
      }).catch(() => {});
    });

    return () => unsub();
  }, [activeThreadId, currentUser]);

  // Start or open a thread with a user
  const startOrOpenThreadWithUser = async (targetUserId: string) => {
    if (!currentUser || targetUserId === currentUser.uid) return;

    // Deterministic thread ID
    const sortedIds = [currentUser.uid, targetUserId].sort();
    const threadId = `dm_${sortedIds[0]}_${sortedIds[1]}`;

    // Get target user details
    let targetUser = allUsers.find(u => u.id === targetUserId);
    if (!targetUser) {
      const uSnap = await getDoc(doc(db, 'users', targetUserId));
      if (uSnap.exists()) {
        targetUser = { id: uSnap.id, ...uSnap.data() } as User;
      }
    }

    if (!targetUser) return;
    setActiveRecipient(targetUser);

    // Check if thread exists in Firestore
    const threadRef = doc(db, 'dm_threads', threadId);
    const threadSnap = await getDoc(threadRef);

    if (!threadSnap.exists()) {
      const initialThread: DirectMessageThread = {
        id: threadId,
        participants: [currentUser.uid, targetUserId],
        participantData: {
          [currentUser.uid]: {
            name: myUserProfile?.displayName || currentUser.displayName || 'Galactic Citizen',
            handle: myUserProfile?.handle || 'citizen',
            avatar: myUserProfile?.photoURL || currentUser.photoURL || ''
          },
          [targetUserId]: {
            name: targetUser.displayName || targetUser.email?.split('@')[0] || 'Galactic Citizen',
            handle: targetUser.handle || 'citizen',
            avatar: targetUser.photoURL || ''
          }
        },
        lastMessageText: 'StarNet frequency channel opened.',
        lastMessageSenderId: currentUser.uid,
        lastMessageAt: Date.now(),
        unreadCount: {
          [currentUser.uid]: 0,
          [targetUserId]: 0
        }
      };
      await setDoc(threadRef, initialThread);
    }

    setActiveThreadId(threadId);
    setIsSearchingUsers(false);
    playTerminalSfx('select');
  };

  // Send Direct Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !imageUrlInput.trim()) || !activeThreadId || !activeRecipient || !currentUser) return;

    const messageText = inputText.trim();
    const attachedImg = imageUrlInput.trim();
    const senderName = myUserProfile?.displayName || currentUser.displayName || 'Galactic Citizen';
    const senderHandle = myUserProfile?.handle || 'citizen';
    const senderAvatar = myUserProfile?.photoURL || currentUser.photoURL || '';

    setInputText('');
    setImageUrlInput('');
    setShowImageInput(false);

    try {
      // 1. Add message document
      await addDoc(collection(db, 'direct_messages'), {
        threadId: activeThreadId,
        senderId: currentUser.uid,
        senderName,
        senderHandle,
        senderAvatar,
        recipientId: activeRecipient.id,
        text: messageText,
        imageUrl: attachedImg || null,
        read: false,
        createdAt: Date.now()
      });

      // 2. Update thread last message & increment recipient unread count
      const threadRef = doc(db, 'dm_threads', activeThreadId);
      const currentThread = threads.find(t => t.id === activeThreadId);
      const currentUnread = currentThread?.unreadCount?.[activeRecipient.id] || 0;

      await setDoc(threadRef, {
        lastMessageText: messageText || '📷 [Holo-Image Transmission]',
        lastMessageSenderId: currentUser.uid,
        lastMessageAt: Date.now(),
        participantData: {
          [currentUser.uid]: {
            name: senderName,
            handle: senderHandle,
            avatar: senderAvatar
          },
          [activeRecipient.id]: {
            name: activeRecipient.displayName || activeRecipient.email?.split('@')[0] || 'Galactic Citizen',
            handle: activeRecipient.handle || 'citizen',
            avatar: activeRecipient.photoURL || ''
          }
        },
        unreadCount: {
          ...(currentThread?.unreadCount || {}),
          [currentUser.uid]: 0,
          [activeRecipient.id]: currentUnread + 1
        }
      }, { merge: true }).catch(err => console.warn("Thread metadata update notice:", err));

      // 3. Send Notification to recipient if recipient is valid
      if (activeRecipient.id && activeRecipient.id !== currentUser.uid) {
        addDoc(collection(db, 'notifications'), {
          userId: activeRecipient.id,
          title: `Direct Message from ${senderName}`,
          message: `OOC / StarNet Comms: "${messageText.slice(0, 70)}${messageText.length > 70 ? '...' : ''}"`,
          read: false,
          createdAt: Date.now()
        }).catch(err => console.warn("Notification notice:", err));
      }

      playTerminalSound('chime', 0.6);
    } catch (err) {
      console.error("Failed to send direct message:", err);
      playTerminalSound('warning', 0.5);
    }
  };

  const filteredUsers = allUsers.filter(u => 
    (u.displayName && u.displayName.toLowerCase().includes(searchUserQuery.toLowerCase())) ||
    (u.handle && u.handle.toLowerCase().includes(searchUserQuery.toLowerCase())) ||
    (u.email && u.email.toLowerCase().includes(searchUserQuery.toLowerCase())) ||
    (u.homeworld && u.homeworld.toLowerCase().includes(searchUserQuery.toLowerCase()))
  );

  return (
    <div className={`flex flex-col h-full bg-[#05070a] border border-[var(--color-border)] rounded-sm overflow-hidden ${isModal ? 'max-h-[85vh]' : 'h-[calc(100dvh-120px)] md:h-[calc(100dvh-140px)]'}`}>
      {/* Comms Top Bar */}
      <div className="shrink-0 bg-[var(--color-bg-panel)] border-b border-[var(--color-border)] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/40 flex items-center justify-center text-[var(--color-primary)]">
            <Radio size={16} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-xs md:text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
              StarNet Direct Comms & OOC Messaging
            </h2>
            <p className="text-[9px] font-mono uppercase text-[var(--color-primary-muted)] tracking-wider">
              Private 1-on-1 Comms • Out-of-Character & Social Chat
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onClose && (
            <button 
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
        
        {/* Left Column: Direct Message Threads & Contacts */}
        <div className={`w-full md:w-80 lg:w-96 shrink-0 border-r border-[var(--color-border)] bg-black/40 flex flex-col ${activeThreadId && !isSearchingUsers ? 'hidden md:flex' : 'flex'}`}>
          {/* Thread Header & New DM button */}
          <div className="p-3 border-b border-[var(--color-border)] bg-slate-950/70 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">
                Conversations ({threads.length})
              </span>
              <button
                onClick={() => {
                  setIsSearchingUsers(!isSearchingUsers);
                  playTerminalSfx('click');
                }}
                className="text-[9px] font-mono uppercase font-bold text-[var(--color-primary)] bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 hover:bg-[var(--color-primary)] hover:text-black px-2 py-1 transition flex items-center gap-1 rounded-sm"
              >
                <Search size={10} /> {isSearchingUsers ? 'Back to Chats' : '+ New Message'}
              </button>
            </div>

            {/* Quick Search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                placeholder={isSearchingUsers ? "Search citizens to DM..." : "Filter contacts..."}
                value={searchUserQuery}
                onChange={(e) => setSearchUserQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs pl-8 pr-3 py-1.5 focus:outline-none focus:border-[var(--color-primary)] rounded-sm font-mono"
              />
            </div>
          </div>

          {/* User Directory when Searching */}
          {isSearchingUsers ? (
            <div className="flex-1 overflow-y-auto divide-y divide-slate-900/60 p-2 space-y-1">
              <div className="text-[9px] uppercase font-mono text-slate-500 px-2 py-1">
                Select a Galactic Citizen to start a private comm:
              </div>
              {filteredUsers.length === 0 ? (
                <div className="p-6 text-center text-xs font-mono text-slate-500">
                  No citizens match your search query.
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => startOrOpenThreadWithUser(user.id)}
                    className="p-2.5 rounded hover:bg-slate-900/80 cursor-pointer flex items-center gap-3 transition border border-transparent hover:border-slate-800"
                  >
                    <div className="w-9 h-9 rounded-full bg-slate-800 border border-[var(--color-border)] overflow-hidden shrink-0 flex items-center justify-center">
                      {user.photoURL ? (
                        <img src={(user.photoURL) || undefined} alt={user.displayName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon size={16} className="text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {user.displayName || user.email?.split('@')[0]}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--color-primary)] truncate">
                        @{user.handle || 'citizen'}
                      </div>
                      {user.homeworld && (
                        <div className="text-[9px] font-mono text-slate-400 flex items-center gap-1 mt-0.5">
                          <Globe size={10} /> {user.homeworld}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            /* Active Conversations List */
            <div className="flex-1 overflow-y-auto divide-y divide-slate-900/60">
              {threads.length === 0 ? (
                <div className="p-8 text-center space-y-3 opacity-60">
                  <MessageSquare size={32} className="mx-auto text-[var(--color-primary-muted)]" />
                  <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                    No active direct comms yet.
                  </p>
                  <button
                    onClick={() => setIsSearchingUsers(true)}
                    className="text-[10px] font-mono font-bold text-[var(--color-primary)] hover:underline block mx-auto"
                  >
                    Click "+ New Message" to search citizens!
                  </button>
                </div>
              ) : (
                threads.map((thread) => {
                  const otherUserId = thread.participants.find(id => id !== currentUser?.uid) || '';
                  const otherData = thread.participantData?.[otherUserId] || {
                    name: 'Galactic Citizen',
                    handle: 'citizen',
                    avatar: ''
                  };
                  const isSelected = thread.id === activeThreadId;
                  const unread = thread.unreadCount?.[currentUser?.uid || ''] || 0;

                  return (
                    <div
                      key={thread.id}
                      onClick={() => {
                        setActiveThreadId(thread.id);
                        // find user
                        const matchedUser = allUsers.find(u => u.id === otherUserId) || {
                          id: otherUserId,
                          displayName: otherData.name,
                          handle: otherData.handle,
                          photoURL: otherData.avatar
                        } as User;
                        setActiveRecipient(matchedUser);
                        playTerminalSfx('select');
                      }}
                      className={`p-3 cursor-pointer flex items-center gap-3 transition-colors ${
                        isSelected 
                          ? 'bg-[var(--color-primary)]/15 border-l-4 border-[var(--color-primary)]' 
                          : 'hover:bg-slate-900/60 border-l-4 border-transparent'
                      } ${unread > 0 ? 'bg-cyan-950/30' : ''}`}
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-800 border border-[var(--color-border)] overflow-hidden shrink-0 flex items-center justify-center relative">
                        {otherData.avatar ? (
                          <img src={(otherData.avatar) || undefined} alt={otherData.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        ) : (
                          <UserIcon size={18} className="text-slate-400" />
                        )}
                        {unread > 0 && (
                          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white font-mono text-[9px] font-bold rounded-full flex items-center justify-center animate-bounce">
                            {unread}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span className={`text-xs font-bold truncate ${unread > 0 ? 'text-white' : 'text-slate-200'}`}>
                            {otherData.name}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500 shrink-0">
                            {thread.lastMessageAt ? new Date(thread.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-[var(--color-primary)] truncate">
                          @{otherData.handle}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5 opacity-80 font-mono">
                          {thread.lastMessageText}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Right Column: Chat Feed & Input */}
        <div className={`flex-1 flex flex-col bg-[#080c14] overflow-hidden min-h-0 ${!activeThreadId && !isSearchingUsers ? 'hidden md:flex' : 'flex'}`}>
          {activeThreadId && activeRecipient ? (
            <>
              {/* Chat Active Header */}
              <div className="p-3 bg-slate-950/80 border-b border-[var(--color-border)] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button 
                    onClick={() => setActiveThreadId(null)}
                    className="md:hidden p-1 text-slate-400 hover:text-white"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-[var(--color-primary)]/40 overflow-hidden shrink-0 flex items-center justify-center">
                    {activeRecipient.photoURL ? (
                      <img src={(activeRecipient.photoURL) || undefined} alt={activeRecipient.displayName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon size={14} className="text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate flex items-center gap-2">
                      {activeRecipient.displayName || activeRecipient.email?.split('@')[0]}
                      <span className="text-[9px] font-mono text-[var(--color-primary)] px-1.5 py-0.2 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 rounded">
                        @{activeRecipient.handle || 'citizen'}
                      </span>
                    </div>
                    <div className="text-[9px] font-mono text-slate-400 truncate flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>{activeRecipient.status || 'StarNet Transmission Encrypted'}</span>
                      {activeRecipient.homeworld && (
                        <span>• Sector: {activeRecipient.homeworld}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`/profile/${activeRecipient.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[9px] font-mono uppercase font-bold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded transition flex items-center gap-1"
                  >
                    <UserIcon size={10} /> View Holo-Profile
                  </a>
                </div>
              </div>

              {/* Messages Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
                <div className="p-3 rounded bg-slate-900/60 border border-slate-800/80 text-center max-w-md mx-auto my-2 space-y-1">
                  <div className="text-[10px] font-mono font-bold text-[var(--color-primary)] uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <Shield size={12} /> Secure Direct Frequency Established
                  </div>
                  <div className="text-[9px] font-mono text-slate-400">
                    This is a private, out-of-character (OOC) direct comms channel between players for social discussion and roleplay coordination.
                  </div>
                </div>

                {messages.map((msg) => {
                  const isMine = msg.senderId === currentUser?.uid;

                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMine && (
                        <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center mt-1">
                          {msg.senderAvatar ? (
                            <img src={(msg.senderAvatar) || undefined} alt={msg.senderName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          ) : (
                            <UserIcon size={12} className="text-slate-400" />
                          )}
                        </div>
                      )}

                      <div className={`max-w-[80%] md:max-w-[70%] space-y-1 ${isMine ? 'items-end' : 'items-start'}`}>
                        <div className={`flex items-center gap-2 text-[9px] font-mono ${isMine ? 'justify-end text-slate-400' : 'text-slate-400'}`}>
                          <span className="font-bold text-white">{msg.senderName}</span>
                          <span>• {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>

                        <div
                          className={`p-3 rounded-md text-xs leading-relaxed font-sans break-words ${
                            isMine
                              ? 'bg-[var(--color-primary)] text-slate-950 font-medium rounded-tr-none shadow-md shadow-cyan-900/20'
                              : 'bg-slate-900/90 text-slate-100 border border-slate-800 rounded-tl-none'
                          }`}
                        >
                          {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}

                          {msg.imageUrl && (
                            <div className="mt-2 rounded overflow-hidden border border-black/30 max-h-60">
                              <img src={(msg.imageUrl) || undefined} alt="Holo attachment" referrerPolicy="no-referrer" className="w-full h-auto object-cover" />
                            </div>
                          )}
                        </div>
                      </div>

                      {isMine && (
                        <div className="w-7 h-7 rounded-full bg-slate-800 border border-[var(--color-primary)]/40 overflow-hidden shrink-0 flex items-center justify-center mt-1">
                          {msg.senderAvatar ? (
                            <img src={(msg.senderAvatar) || undefined} alt={msg.senderName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          ) : (
                            <UserIcon size={12} className="text-[var(--color-primary)]" />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-3 bg-slate-950 border-t border-[var(--color-border)] space-y-2 shrink-0">
                {showImageInput && (
                  <div className="flex items-center gap-2 bg-slate-900 p-2 rounded border border-slate-800">
                    <Image size={14} className="text-[var(--color-primary)] shrink-0" />
                    <input
                      type="text"
                      placeholder="Paste Image URL to attach..."
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none font-mono"
                    />
                    <button
                      onClick={() => setShowImageInput(false)}
                      className="text-slate-400 hover:text-white text-xs"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImageInput(!showImageInput)}
                    className={`p-2 rounded border transition ${showImageInput ? 'bg-[var(--color-primary)] text-black border-[var(--color-primary)]' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'}`}
                    title="Attach Holo-Image"
                  >
                    <Image size={16} />
                  </button>

                  <input
                    type="text"
                    placeholder={`Transmit message to ${activeRecipient.displayName || 'citizen'} (OOC)...`}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 text-slate-100 text-xs px-3 py-2.5 rounded focus:outline-none focus:border-[var(--color-primary)] font-mono"
                  />

                  <button
                    type="submit"
                    disabled={!inputText.trim() && !imageUrlInput.trim()}
                    className="bg-[var(--color-primary)] text-slate-950 px-4 py-2.5 rounded font-mono font-bold text-xs uppercase tracking-wider hover:bg-white transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                  >
                    <Send size={14} /> Send
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4 opacity-50">
              <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-[var(--color-primary-muted)]">
                <Radio size={32} />
              </div>
              <div>
                <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
                  No Conversation Selected
                </h3>
                <p className="text-xs font-mono text-slate-400 mt-1 max-w-sm">
                  Select a citizen from your contact list or search the Galactic Directory to start a real-time private transmission.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
