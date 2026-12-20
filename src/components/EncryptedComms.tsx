import React, { useState, useEffect, useRef } from 'react';
import { collection, query, onSnapshot, addDoc, getDocs, where } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { Send, Radio, Search, ShieldCheck, MessageSquare, ArrowLeft, Users, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Character } from '../types';
import { playTerminalSfx } from '../lib/terminalAudio';

export default function EncryptedComms() {
  const [contacts, setContacts] = useState<Character[]>([]);
  const [myCharacters, setMyCharacters] = useState<Character[]>([]);
  const [selectedMyCharId, setSelectedMyCharId] = useState<string>('');
  const [selectedContactId, setSelectedContactId] = useState<string>('');
  
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const auth = getFirebaseAuth();
  const db = getDb();

  useEffect(() => {
    if (!auth.currentUser) return;
    
    // Load my characters
    const fetchMyChars = async () => {
      const q = query(collection(db, 'characters'), where('userId', '==', auth.currentUser!.uid));
      const snap = await getDocs(q);
      const chars = snap.docs.map(d => ({ id: d.id, ...d.data() } as Character));
      setMyCharacters(chars);
      if (chars.length > 0) setSelectedMyCharId(chars[0].id);
    };
    fetchMyChars();

    // Load all characters to use as contacts (except current user)
    const fetchAllChars = async () => {
      const q = query(collection(db, 'characters'));
      const snap = await getDocs(q);
      const chars = snap.docs.map(d => ({ id: d.id, ...d.data() } as Character))
                     .filter(c => c.userId !== auth.currentUser?.uid);
      setContacts(chars);
    };
    fetchAllChars();
  }, [auth.currentUser, db]);

  useEffect(() => {
    if (!selectedMyCharId || !selectedContactId) {
      setMessages([]);
      return;
    }

    const convId = [selectedMyCharId, selectedContactId].sort().join('_');
    
    const q = query(
      collection(db, 'private_messages'),
      where('conversationId', '==', convId)
    );
    
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.createdAt - b.createdAt));
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    return () => unsub();
  }, [selectedMyCharId, selectedContactId, db]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedMyCharId || !selectedContactId) return;

    const myChar = myCharacters.find(c => c.id === selectedMyCharId);
    if (!myChar) return;

    const convId = [selectedMyCharId, selectedContactId].sort().join('_');

    await addDoc(collection(db, 'private_messages'), {
      conversationId: convId,
      senderId: myChar.id,
      senderName: myChar.name,
      receiverId: selectedContactId,
      text: inputText.trim(),
      createdAt: Date.now()
    });

    playTerminalSfx('click');

    const targetContact = contacts.find(c => c.id === selectedContactId);
    if (targetContact) {
      await addDoc(collection(db, 'notifications'), {
        userId: targetContact.userId,
        title: 'New In-Character Holo-Comms',
        message: `Incoming sub-space signal from ${myChar.name}.`,
        read: false,
        createdAt: Date.now()
      });
    }

    setInputText('');
  };

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.faction && c.faction.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeContact = contacts.find(c => c.id === selectedContactId);

  return (
    <div className="max-w-6xl mx-auto flex flex-col h-[calc(100dvh-130px)] space-y-3 pb-2">
      
      {/* Header and Quick Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
        <div>
          <h1 className="text-xl md:text-2xl font-black uppercase tracking-widest text-white flex items-center gap-2 font-mono">
            <Radio size={22} className="text-[var(--color-primary)]" />
            In-Character Holo-Transceiver
          </h1>
          <p className="text-xs text-slate-400 font-mono">
            Sub-Space Comms between Deep Space Empire Character Personas
          </p>
        </div>

        {/* Link to OOC Direct Messages */}
        <Link
          to="/dms"
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-300 font-mono text-xs font-bold uppercase transition flex items-center gap-2"
        >
          <MessageSquare size={14} /> Open Out-Of-Character DMs
        </Link>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row gap-3 min-h-0">
        
        {/* Left Sidebar (Contacts) - Hidden on mobile if contact is selected */}
        <div className={`w-full md:w-80 flex flex-col gap-3 shrink-0 ${selectedContactId ? 'hidden md:flex' : 'flex'}`}>
          {/* Character Identity Selector */}
          <div className="glass-panel p-3 border border-[var(--color-border)] rounded-xl flex flex-col gap-1.5 shrink-0">
            <label className="text-[10px] font-mono font-bold text-[var(--color-primary)] uppercase tracking-widest">
              Transmit As Character:
            </label>
            <select
              value={selectedMyCharId}
              onChange={(e) => setSelectedMyCharId(e.target.value)}
              className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-2 rounded text-xs text-white uppercase font-mono focus:outline-none focus:border-[var(--color-primary)]"
            >
              {myCharacters.length === 0 && <option value="">No characters created yet</option>}
              {myCharacters.map(c => (
                <option key={c.id} value={c.id}>{c.name} {c.faction ? `(${c.faction})` : ''}</option>
              ))}
            </select>
          </div>

          {/* Contacts Directory */}
          <div className="glass-panel p-3 border border-[var(--color-border)] rounded-xl flex-1 flex flex-col min-h-0">
            <div className="relative mb-2 shrink-0">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search frequencies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] rounded pl-8 pr-2 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {filteredContacts.length === 0 ? (
                <div className="text-center p-4 text-xs font-mono text-slate-500">
                  No character frequencies detected.
                </div>
              ) : (
                filteredContacts.map(c => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedContactId(c.id);
                      playTerminalSfx('click');
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border transition flex flex-col gap-0.5 font-mono cursor-pointer ${
                      selectedContactId === c.id 
                        ? 'bg-[var(--color-bg-panel)] border-[var(--color-primary)] shadow-sm' 
                        : 'bg-[var(--color-bg-deep)]/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-xs font-bold text-white truncate">{c.name}</span>
                    <span className="text-[9px] uppercase tracking-wider text-[var(--color-primary)] opacity-80">
                      {c.faction || 'Independent'}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Area (Chat Screen) */}
        <div className={`flex-1 glass-panel border border-[var(--color-border)] rounded-xl flex flex-col min-h-0 overflow-hidden ${!selectedContactId ? 'hidden md:flex' : 'flex'}`}>
          {selectedContactId && activeContact ? (
            <>
              {/* Header with Mobile Back Button */}
              <div className="p-3 border-b border-[var(--color-border)] bg-[var(--color-bg-panel)] flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedContactId('')}
                    className="md:hidden p-1 rounded bg-slate-800 text-slate-300 hover:text-white mr-1"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/30 flex items-center justify-center text-[var(--color-primary)]">
                    <Radio size={16} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white font-mono uppercase">{activeContact.name}</h3>
                    <span className="text-[9px] text-[var(--color-primary)] font-mono uppercase tracking-wider">
                      {activeContact.faction || 'Independent Persona'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-[10px]">
                  <ShieldCheck size={14} />
                  <span className="hidden sm:inline">Channel Active</span>
                </div>
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <div className="text-center text-slate-500 text-xs font-mono py-12">
                    No prior transmissions on this sub-space band.<br />Send a transmission below.
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId === selectedMyCharId;
                    return (
                      <div key={m.id} className={`flex flex-col max-w-[85%] ${isMe ? 'self-end' : 'self-start'}`}>
                        <span className={`text-[9px] uppercase font-mono font-bold mb-0.5 ${isMe ? 'text-[var(--color-primary)] text-right' : 'text-amber-400'}`}>
                          {m.senderName}
                        </span>
                        <div className={`p-3 text-xs leading-relaxed border rounded-xl font-sans ${
                          isMe 
                            ? 'bg-[var(--color-bg-panel)] border-[var(--color-border)] text-white' 
                            : 'bg-slate-900 border-slate-800 text-slate-200'
                        }`}>
                          {m.text}
                        </div>
                        <span className={`text-[8px] font-mono text-slate-500 mt-1 ${isMe ? 'text-right' : 'text-left'}`}>
                          {new Date(m.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSend} className="p-3 border-t border-[var(--color-border)] bg-[var(--color-bg-deep)] shrink-0 flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Transmit to ${activeContact.name}...`}
                  className="flex-1 bg-[var(--color-bg-panel)] border border-[var(--color-border)] px-3 py-2.5 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-[var(--color-primary)]"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-5 py-2.5 rounded-lg bg-[var(--color-primary)] text-black font-mono font-bold text-xs uppercase transition-opacity disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                >
                  <Send size={14} /> Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-3">
              <Radio size={48} className="text-slate-600" />
              <h3 className="text-sm font-bold text-white font-mono uppercase">Select a Frequency</h3>
              <p className="text-xs max-w-sm font-mono text-slate-400">
                Choose a character from the directory to initiate private In-Character transmissions.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
