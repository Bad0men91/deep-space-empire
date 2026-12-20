import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, limit, doc, updateDoc, deleteField, getDoc, increment } from 'firebase/firestore';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';
import { 
  ShieldAlert, 
  Lock, 
  Unlock,
  Send, 
  Radio, 
  AlertTriangle, 
  Flame, 
  Clock, 
  Building, 
  RefreshCw,
  Skull,
  ShieldCheck,
  Sparkles,
  Coins,
  Cpu,
  UserCheck,
  Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { RoleplayMessage } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { autoCorrectLastWord, correctAllText } from '../lib/autocorrect';

export default function PrisonDetentionBlock() {
  const { activeCharacter, characters, setActiveCharacterId, updateActiveCharacter } = useCharacter();
  const auth = getFirebaseAuth();
  const { autoCorrectEnabled, personalDictionary } = useSettings();
  
  const [messages, setMessages] = useState<RoleplayMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPardoning, setIsPardoning] = useState(false);
  const [isPayingBail, setIsPayingBail] = useState(false);
  
  // Slicing Escape Minigame State
  const [showHackTerminal, setShowHackTerminal] = useState(false);
  const [hackProgress, setHackProgress] = useState(0);
  const [hackCode, setHackCode] = useState('');
  const [targetCode, setTargetCode] = useState('');
  const [hackLogs, setHackLogs] = useState<string[]>([]);
  const [isHacking, setIsHacking] = useState(false);

  const commsEndRef = useRef<HTMLDivElement>(null);

  const BAIL_AMOUNT = 2500;
  const jailLocationId = 'kessel_prison_detention_block';
  const jailLocationName = activeCharacter?.jailLocation || 'Vortex Maw Imperial Penal Colony - Block AA-23';
  const jailReason = activeCharacter?.jailReason || 'Galactic High Crimes & Delinquent Debts';
  const jailedTimestamp = activeCharacter?.jailedAt || Date.now();

  // Check admin privileges
  useEffect(() => {
    if (!auth.currentUser) return;
    const db = getDb();
    const unsub = onSnapshot(doc(db, 'users', auth.currentUser.uid), (snap) => {
      if (snap.exists() && snap.data()?.role === 'admin') {
        setIsAdmin(true);
      }
    });
    return () => unsub();
  }, [auth.currentUser]);

  // Listen to prison comms messages
  useEffect(() => {
    const db = getDb();
    const q = query(
      collection(db, 'roleplay_messages'),
      where('locationId', '==', jailLocationId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsub = onSnapshot(q, (snap) => {
      const msgs = snap.docs.map(d => ({ id: d.id, ...d.data() } as RoleplayMessage)).reverse();
      setMessages(msgs);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    commsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (autoCorrectEnabled && val.endsWith(' ')) {
      const corrected = autoCorrectLastWord(val, val.length, personalDictionary).newText;
      setInputText(corrected);
    } else {
      setInputText(val);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeCharacter || !auth.currentUser || isSending) return;

    // Apply full text autocorrect pass before sending if enabled
    const finalContent = autoCorrectEnabled 
      ? correctAllText(inputText.trim(), personalDictionary).correctedText
      : inputText.trim();

    playTerminalSound('click', 0.5);
    setIsSending(true);
    try {
      const db = getDb();
      const msg: Omit<RoleplayMessage, 'id'> = {
        locationId: jailLocationId,
        userId: auth.currentUser.uid,
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        characterImageUrl: activeCharacter.imageUrl || '',
        characterFaction: activeCharacter.faction,
        text: finalContent,
        type: 'prison_comms',
        createdAt: Date.now()
      };

      await addDoc(collection(db, 'roleplay_messages'), msg);
      setInputText('');
      playTerminalSfx('confirm');
    } catch (e) {
      console.error("Failed to transmit prison message", e);
      playTerminalSfx('error');
    } finally {
      setIsSending(false);
    }
  };

  const handleAdminDirectPardon = async () => {
    if (!activeCharacter || isPardoning) return;
    const confirmRelease = confirm(`Admin Action: Grant emergency High Command pardon to ${activeCharacter.name} and restore all galactic clearances immediately?`);
    if (!confirmRelease) return;

    setIsPardoning(true);
    try {
      const db = getDb();
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        isJailed: false,
        jailReason: deleteField(),
        jailLocation: deleteField(),
        jailedAt: deleteField(),
        jailedBy: deleteField()
      });
      playTerminalSfx('reward');
      alert(`🕊️ High Command Pardon Granted: ${activeCharacter.name} is now released.`);
    } catch (err: any) {
      console.error("Pardon failed:", err);
      playTerminalSfx('error');
      alert(`Pardon failed: ${err?.message || 'Error updating record'}`);
    } finally {
      setIsPardoning(false);
    }
  };

  const handlePayBail = async () => {
    if (!activeCharacter || isPayingBail) return;
    if ((activeCharacter.credits || 0) < BAIL_AMOUNT) {
      playTerminalSfx('error');
      return alert(`Insufficient credits! Bail requires ${BAIL_AMOUNT.toLocaleString()} ‡, but you only possess ${(activeCharacter.credits || 0).toLocaleString()} ‡.`);
    }

    const confirmBail = confirm(`Post Imperial Bail of ${BAIL_AMOUNT.toLocaleString()} ‡ to immediately settle all charges and secure release?`);
    if (!confirmBail) return;

    setIsPayingBail(true);
    try {
      const db = getDb();
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(-BAIL_AMOUNT),
        isJailed: false,
        jailReason: deleteField(),
        jailLocation: deleteField(),
        jailedAt: deleteField(),
        jailedBy: deleteField()
      });
      playTerminalSfx('reward');
      alert(`⚖️ Imperial Bail Bond Accepted: ${BAIL_AMOUNT.toLocaleString()} ‡ deducted. ${activeCharacter.name} is free to go!`);
    } catch (e: any) {
      console.error("Bail payment error:", e);
      playTerminalSfx('error');
      alert("Failed to process bail bond.");
    } finally {
      setIsPayingBail(false);
    }
  };

  const startSlicingEscape = () => {
    const seq = Math.floor(1000 + Math.random() * 9000).toString();
    setTargetCode(seq);
    setHackCode('');
    setHackProgress(0);
    setHackLogs(['[SLICER] Initializing magnetic bypass...', `[SLICER] Security Node Key: ${seq}`]);
    setShowHackTerminal(true);
    playTerminalSfx('click');
  };

  const submitHackCode = async () => {
    if (hackCode === targetCode) {
      setIsHacking(true);
      setHackLogs(prev => [...prev, '✓ Circuitry bypassed!', '✓ Disabling magnetic forcefield...']);
      playTerminalSfx('reward');

      setTimeout(async () => {
        if (!activeCharacter) return;
        try {
          const db = getDb();
          await updateDoc(doc(db, 'characters', activeCharacter.id), {
            isJailed: false,
            jailReason: deleteField(),
            jailLocation: deleteField(),
            jailedAt: deleteField(),
            jailedBy: deleteField()
          });
          playTerminalSfx('reward');
          alert(`⚡ Cell Lock Overridden! ${activeCharacter.name} slipped past the perimeter guards!`);
          setShowHackTerminal(false);
        } catch (e) {
          console.error("Slicing jailbreak update error:", e);
        } finally {
          setIsHacking(false);
        }
      }, 1500);
    } else {
      playTerminalSfx('error');
      setHackLogs(prev => [...prev, '✖ Invalid bypass sequence! Security alert triggered. Generating new node...']);
      const newSeq = Math.floor(1000 + Math.random() * 9000).toString();
      setTargetCode(newSeq);
      setHackCode('');
    }
  };

  const calculateTimeServed = () => {
    const elapsedMinutes = Math.floor((Date.now() - jailedTimestamp) / (1000 * 60));
    const hours = Math.floor(elapsedMinutes / 60);
    const mins = elapsedMinutes % 60;
    if (hours > 0) return `${hours}h ${mins}m in confinement`;
    return `${mins} minutes in confinement`;
  };

  const nonJailedChars = characters.filter(c => !c.isJailed && c.id !== activeCharacter?.id);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16 pt-4 px-4">
      
      {/* HIGH-SECURITY INCARCERATION ALERT HEADER */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="p-6 border-4 border-red-600 bg-red-950/50 text-red-100 space-y-4 shadow-[0_0_35px_rgba(220,38,38,0.4)] relative overflow-hidden"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-600/30 border-2 border-red-500 text-red-400 animate-pulse">
              <ShieldAlert size={32} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono tracking-widest text-red-400 flex items-center gap-1.5">
                <Lock size={12} /> High-Security Detention Enforced • Imperial Penal Registry
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-widest mt-0.5">
                {jailLocationName}
              </h1>
            </div>
          </div>

          <div className="text-right font-mono">
            <span className="text-[10px] uppercase text-red-300 opacity-80 block">Sentence Time Elapsed</span>
            <span className="text-lg font-bold text-white flex items-center gap-1 justify-end">
              <Clock size={16} className="text-red-400" /> {calculateTimeServed()}
            </span>
          </div>
        </div>

        {/* INMATE LOCKDOWN DOSSIER */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-red-500/40 text-xs font-mono">
          <div className="p-3 bg-black/60 border border-red-500/30">
            <span className="text-[9px] uppercase tracking-wider text-red-400 opacity-80 block">Incarcerated Citizen</span>
            <span className="font-bold text-white text-sm mt-0.5 block">{activeCharacter?.name}</span>
          </div>
          <div className="p-3 bg-black/60 border border-red-500/30 md:col-span-2">
            <span className="text-[9px] uppercase tracking-wider text-red-400 opacity-80 block">Conviction / Warrant Charges</span>
            <span className="font-bold text-red-200 text-sm mt-0.5 block">{jailReason}</span>
          </div>
        </div>

        {/* FREEDOM & RELEASE ACTIONS PANEL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {/* Post Bail Option */}
          <div className="p-3.5 bg-black/70 border border-amber-500/40 flex flex-col justify-between space-y-2">
            <div>
              <div className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-bold flex items-center gap-1.5">
                <Coins size={13} /> Imperial Bail Bond
              </div>
              <p className="text-[10px] text-slate-300 mt-1">
                Post {BAIL_AMOUNT.toLocaleString()} ‡ bail to clear all charges immediately.
              </p>
            </div>
            <button
              onClick={handlePayBail}
              disabled={isPayingBail || (activeCharacter?.credits || 0) < BAIL_AMOUNT}
              className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-1 disabled:opacity-40"
            >
              {isPayingBail ? <RefreshCw size={12} className="animate-spin" /> : <Unlock size={12} />} Pay Bail ({BAIL_AMOUNT} ‡)
            </button>
          </div>

          {/* Slicing Hack Option */}
          <div className="p-3.5 bg-black/70 border border-cyan-500/40 flex flex-col justify-between space-y-2">
            <div>
              <div className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 font-bold flex items-center gap-1.5">
                <Cpu size={13} /> Slicing Lockdown Bypass
              </div>
              <p className="text-[10px] text-slate-300 mt-1">
                Override the magnetic cell forcefield via datapad slicing protocol.
              </p>
            </div>
            <button
              onClick={startSlicingEscape}
              className="w-full py-2 bg-cyan-700 hover:bg-cyan-600 text-white font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-1 shadow-[0_0_10px_rgba(6,182,212,0.3)]"
            >
              <Key size={12} /> Slice Cell Door
            </button>
          </div>

          {/* Switch Character Option */}
          {nonJailedChars.length > 0 && (
            <div className="p-3.5 bg-black/70 border border-emerald-500/40 flex flex-col justify-between space-y-2">
              <div>
                <div className="text-[10px] uppercase font-mono tracking-widest text-emerald-400 font-bold flex items-center gap-1.5">
                  <UserCheck size={13} /> Switch Active Citizen
                </div>
                <p className="text-[10px] text-slate-300 mt-1">
                  You have {nonJailedChars.length} free character(s) available.
                </p>
              </div>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    setActiveCharacterId(e.target.value);
                    playTerminalSfx('confirm');
                  }
                }}
                defaultValue=""
                className="w-full bg-emerald-950/80 border border-emerald-500 text-white text-xs px-2 py-1.5 focus:outline-none uppercase font-mono"
              >
                <option value="" disabled>-- Switch Citizen --</option>
                {nonJailedChars.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.faction})</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* ADMIN OVERRIDE PANEL (IF USER IS ADMIN) */}
        {isAdmin && (
          <div className="p-4 bg-emerald-950/70 border-2 border-emerald-500 text-emerald-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={20} className="text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-black uppercase tracking-widest text-white">
                  High Command Admin Override Detected
                </div>
                <div className="text-[10px] text-emerald-300 opacity-80">
                  You possess supreme administrative clearance to issue pardons or modify penal records.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleAdminDirectPardon}
                disabled={isPardoning}
                className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shadow"
              >
                {isPardoning ? <RefreshCw size={13} className="animate-spin" /> : <Unlock size={13} />} Pardon & Release Now
              </button>
              <Link
                to="/admin"
                className="px-4 py-2 bg-black/60 hover:bg-black text-emerald-300 border border-emerald-500 text-xs font-bold uppercase tracking-widest transition-colors text-center whitespace-nowrap"
              >
                Admin Panel
              </Link>
            </div>
          </div>
        )}

        {/* RESTRICTION WARNING */}
        <div className="p-3.5 bg-black/80 border border-red-500/50 text-[11px] leading-relaxed text-red-200/90 font-sans flex items-start gap-2.5">
          <AlertTriangle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <strong>TOTAL CLEARANCE REVOCATION:</strong> By order of the Sector Warden and High Council Admins, your starship hyperdrive locks, banking access, trade permits, casino entry, and planetary travel have been suspended. <strong>You may utilize this Prison Block Comms terminal</strong>, pay imperial bail, or await a high command pardon.
          </div>
        </div>
      </motion.div>

      {/* SLICING HACK MODAL */}
      <AnimatePresence>
        {showHackTerminal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#0a1218] border-2 border-cyan-500 w-full max-w-lg p-6 shadow-[0_0_30px_rgba(6,182,212,0.4)] space-y-4">
              <div className="flex items-center justify-between border-b border-cyan-500/40 pb-3">
                <div className="flex items-center gap-2 text-cyan-400 text-sm font-black uppercase tracking-widest">
                  <Cpu size={18} className="animate-spin" /> Cell Forcefield Slicing Rig
                </div>
                <button
                  onClick={() => setShowHackTerminal(false)}
                  className="text-cyan-400 hover:text-white text-xs font-mono"
                >
                  [ABORT]
                </button>
              </div>

              <div className="bg-black/80 border border-cyan-500/30 p-3 h-32 overflow-y-auto font-mono text-[11px] text-cyan-300 space-y-1">
                {hackLogs.map((log, idx) => (
                  <div key={idx}>{log}</div>
                ))}
              </div>

              <div className="p-4 bg-cyan-950/40 border border-cyan-500/40 space-y-2">
                <div className="text-[10px] uppercase font-mono text-cyan-300 tracking-wider">
                  Enter Harmonic Encryption Code: <strong className="text-white text-sm font-mono tracking-widest bg-cyan-900/60 px-2 py-0.5">{targetCode}</strong>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={hackCode}
                    onChange={e => setHackCode(e.target.value.toUpperCase())}
                    placeholder="Type matching 4-digit code..."
                    className="flex-1 bg-black border border-cyan-500 text-white font-mono text-center text-lg tracking-widest px-3 py-1.5 focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={submitHackCode}
                    disabled={isHacking || !hackCode}
                    className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs uppercase tracking-widest transition-colors disabled:opacity-50"
                  >
                    {isHacking ? <RefreshCw size={14} className="animate-spin" /> : 'Override'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* PRISON BLOCK COMMS TERMINAL */}
      <div className="glass-panel border-2 border-red-600 flex flex-col h-[550px] shadow-[0_0_25px_rgba(220,38,38,0.25)]">
        
        {/* Comms Bar */}
        <div className="p-4 border-b border-red-600/50 bg-black/80 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider">
            <Radio size={16} className="text-red-500 animate-pulse" />
            <span>Detention Cellblock Emergency Intercom & Comms Feed</span>
          </div>
          <div className="flex items-center gap-2">
            {autoCorrectEnabled && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-mono text-emerald-300 bg-emerald-950/60 px-2 py-0.5 border border-emerald-600/40 uppercase">
                <Sparkles size={10} /> Auto-Correct Active
              </span>
            )}
            <span className="text-[10px] font-mono text-red-400 uppercase bg-red-950/60 px-2 py-0.5 border border-red-600/40">
              Failsafe Sub-Band 99.4
            </span>
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-black/60">
          {messages.length === 0 ? (
            <div className="text-center text-xs font-mono uppercase tracking-widest text-red-400/60 mt-16 space-y-2">
              <Skull size={32} className="mx-auto text-red-500/40" />
              <div>Cellblock intercom is silent.</div>
              <div className="text-[10px] text-slate-400">Broadcast your first message or plead your case to the guards.</div>
            </div>
          ) : (
            messages.map((m) => {
              const isMe = m.characterId === activeCharacter?.id;
              return (
                <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] md:max-w-[75%] p-3.5 text-xs leading-relaxed border ${
                    isMe 
                      ? 'bg-red-950/40 border-red-500 text-white' 
                      : 'bg-[#111] border-slate-700 text-slate-200'
                  }`}>
                    <div className="flex items-center justify-between gap-3 text-[9px] font-mono uppercase tracking-widest opacity-60 mb-1 border-b border-white/10 pb-1">
                      <span className="font-bold text-red-400">{m.characterName} (Inmate)</span>
                      <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="font-sans whitespace-pre-wrap">
                      {m.text}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={commsEndRef} />
        </div>

        {/* Message Composer */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-red-600/50 bg-[#0d0d0d] flex gap-2">
          <input 
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder="Type your transmission into the cellblock intercom (Actions in *asterisks*, Dialogue in quotes)..."
            className="flex-1 bg-black border border-red-600/40 text-white px-3 py-2 text-xs focus:outline-none focus:border-red-500 font-sans"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="px-6 py-2 bg-red-600 text-white font-black text-xs uppercase tracking-widest hover:bg-red-500 transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            {isSending ? <RefreshCw size={13} className="animate-spin" /> : <Send size={13} />} Transmit
          </button>
        </form>

      </div>

    </div>
  );
}

