import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { CaptainLogEntry, Datacron } from '../types';
import { getDb } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { BookOpen, Mic, MicOff, Play, Square, Star, Lock, Shield, Sparkles, Send, Trash2, Radio, Calendar, User, FileText, CheckCircle } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';
import { FOUNDATIONAL_LORE } from '../lib/loreData';

export default function CaptainsDatapad() {
  const { activeCharacter } = useCharacter();
  const [logs, setLogs] = useState<CaptainLogEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'chronicle' | 'new_entry' | 'audio_recorder' | 'datacrons'>('chronicle');
  const [datacrons, setDatacrons] = useState<Datacron[]>([]);
  const [selectedDatacron, setSelectedDatacron] = useState<Datacron | null>(null);

  useEffect(() => {
    if (!activeCharacter) return;
    const db = getDb();
    const q = query(collection(db, 'data-vaults'), where('characterId', '==', activeCharacter.id));
    const unsub = onSnapshot(q, (snap) => {
      setDatacrons(snap.docs.map(d => ({ id: d.id, ...d.data() } as Datacron)));
    }, (error) => {
      console.error("Error fetching data-vaults:", error);
    });
    return () => unsub();
  }, [activeCharacter]);

  const [filterType, setFilterType] = useState<string>('all');
  
  // New Manual Log State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newType, setNewType] = useState<CaptainLogEntry['entryType']>('Personal Thought');
  const [newClassification, setNewClassification] = useState<CaptainLogEntry['classification']>('Confidential');
  
  // Voice Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);

  useEffect(() => {
    if (!activeCharacter) return;
    const db = getDb();
    const q = query(
      collection(db, 'captain_logs'),
      where('characterId', '==', activeCharacter.id)
    );

    const unsub = onSnapshot(q, snap => {
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() } as CaptainLogEntry));
      docs.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setLogs(docs);
    });

    return () => unsub();
  }, [activeCharacter]);

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCharacter || !newTitle.trim() || !newContent.trim()) return;

    playTerminalSfx('confirm');
    const db = getDb();
    try {
      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: newTitle,
        entryType: newType,
        planetOrSector: activeCharacter.currentPlanet || 'Valkor',
        content: newContent,
        classification: newClassification,
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      setNewTitle('');
      setNewContent('');
      setActiveTab('chronicle');
      playTerminalSfx('reward');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    if (!confirm('Erase this encrypted log entry from your datapad?')) return;
    playTerminalSfx('click');
    const db = getDb();
    try {
      await deleteDoc(doc(db, 'captain_logs', logId));
    } catch (err) {
      console.error(err);
    }
  };

  // Web Audio Mic Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioBlobUrl(url);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);
      playTerminalSfx('confirm');

      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Microphone access denied:', err);
      alert('Microphone access was denied or is not available. Check browser permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      clearInterval(recordingTimerRef.current);
      playTerminalSfx('click');
    }
  };

  const handleSaveAudioLog = async () => {
    if (!activeCharacter || !audioBlobUrl) return;
    playTerminalSfx('reward');

    const db = getDb();
    try {
      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: `Holo-Voice Memo: Sector Transmission`,
        entryType: 'Audio Memo',
        planetOrSector: activeCharacter.currentPlanet || 'Deep Space',
        content: `Audio transmission recorded and encrypted. Duration: ${recordingDuration} seconds.`,
        audioUrl: audioBlobUrl,
        audioDurationSeconds: recordingDuration,
        classification: 'Top Secret',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      setAudioBlobUrl(null);
      setRecordingDuration(0);
      setActiveTab('chronicle');
      alert('Audio log memo archived in datapad memory banks.');
    } catch (err) {
      console.error(err);
    }
  };

  const filteredLogs = logs.filter(l => {
    if (filterType === 'all') return true;
    return l.entryType === filterType;
  });

  const getClassificationBadge = (cls: string) => {
    if (cls === 'Obsidian Eyes Only') return 'bg-purple-950 text-purple-300 border-purple-500/50';
    if (cls === 'Top Secret') return 'bg-red-950 text-red-300 border-red-500/50';
    if (cls === 'Confidential') return 'bg-amber-950 text-amber-300 border-amber-500/50';
    return 'bg-slate-900 text-slate-300 border-slate-700';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 border-l-4 border-l-cyan-500 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-400 font-bold mb-1">
            <BookOpen className="w-4 h-4" />
            Captain's Personal Datapad & Holo-Chronicle
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase text-white tracking-wider">
            Holo-Journal Terminal
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Archived missions, travel records, engineering milestones, and encrypted voice memos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-black/60 border border-[var(--color-border)] rounded text-xs font-mono">
            TOTAL ENTRIES: <span className="text-cyan-300 font-bold">{logs.length}</span>
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-2">
        <button
          onClick={() => setActiveTab('chronicle')}
          className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeTab === 'chronicle' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          1. Datapad Chronicle Feed
        </button>
        <button
          onClick={() => setActiveTab('new_entry')}
          className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeTab === 'new_entry' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <FileText className="w-4 h-4" />
          2. Compose Encrypted Log
        </button>
        <button
          onClick={() => setActiveTab('audio_recorder')}
          className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeTab === 'audio_recorder' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <Mic className="w-4 h-4" />
          3. Voice Memo
        </button>
        <button
          onClick={() => setActiveTab('datacrons')}
          className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeTab === 'datacrons' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          4. Lore & Data-Vaults
        </button>
      </div>

      {/* TAB 1: CHRONICLE FEED */}
      {activeTab === 'chronicle' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-[var(--color-text-muted)] uppercase">Filter By:</span>
            {['all', 'Travel Log', 'Crafting Milestone', 'Syndicate Intel', 'Personal Thought', 'Audio Memo'].map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded border transition-all ${
                  filterType === type ? 'bg-cyan-500 text-black border-cyan-400 font-bold' : 'bg-black/40 border-slate-800 text-slate-300'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Logs List */}
          <div className="space-y-3">
            {filteredLogs.length === 0 ? (
              <div className="glass-panel p-8 text-center text-slate-400 font-mono text-sm">
                No logs recorded under this classification. Jumps, crafting milestones, and custom memos will appear here.
              </div>
            ) : (
              filteredLogs.map(entry => (
                <div key={entry.id} className="glass-panel p-5 space-y-3 border border-[var(--color-border)] hover:border-cyan-500/50 transition-all">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2">
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase border ${getClassificationBadge(entry.classification)}`}>
                        {entry.classification}
                      </span>
                      <h3 className="font-bold text-white text-base">{entry.title}</h3>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-mono text-[var(--color-text-muted)]">
                      <span>{entry.stardate}</span>
                      <span>&bull; {entry.entryType}</span>
                      <button
                        onClick={() => handleDeleteLog(entry.id)}
                        className="text-red-400 hover:text-red-300 p-1"
                        title="Delete log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {entry.content}
                  </p>

                  {/* Audio Player if recorded */}
                  {entry.audioUrl && (
                    <div className="p-3 bg-black/60 border border-cyan-500/30 rounded flex items-center gap-3">
                      <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <audio controls src={(entry.audioUrl) || undefined} className="h-8 flex-1" />
                    </div>
                  )}

                  {entry.planetOrSector && (
                    <div className="text-[10px] font-mono text-cyan-400 flex items-center gap-1">
                      <span>Recorded at Sector/Planet:</span>
                      <span className="font-bold">{entry.planetOrSector}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: COMPOSE LOG */}
      {activeTab === 'new_entry' && (
        <form onSubmit={handleCreateLog} className="glass-panel p-6 space-y-4">
          <div className="border-b border-[var(--color-border)] pb-3">
            <span className="text-xs font-mono text-cyan-400 font-bold uppercase">Manual Encrypted Entry</span>
            <h2 className="text-xl font-black uppercase text-white tracking-wider mt-0.5">
              Draft Personal Captain's Log
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-bold text-[var(--color-text-muted)] mb-1">
                Log Subject / Headline:
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Encounter with Obsidian Hand Operative on Veyron Abyss"
                className="w-full px-4 py-2.5 rounded bg-black/60 border border-[var(--color-border)] text-white text-sm focus:border-cyan-400 focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase font-bold text-[var(--color-text-muted)] mb-1">
                  Entry Category:
                </label>
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded bg-black/60 border border-[var(--color-border)] text-white text-xs"
                >
                  <option value="Personal Thought">Personal Thought</option>
                  <option value="Travel Log">Travel Log</option>
                  <option value="Combat Record">Combat Record</option>
                  <option value="Syndicate Intel">Syndicate Intel</option>
                  <option value="Crafting Milestone">Crafting Milestone</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-[var(--color-text-muted)] mb-1">
                  Security Clearance:
                </label>
                <select
                  value={newClassification}
                  onChange={e => setNewClassification(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded bg-black/60 border border-[var(--color-border)] text-white text-xs"
                >
                  <option value="Unclassified">Unclassified</option>
                  <option value="Confidential">Confidential</option>
                  <option value="Top Secret">Top Secret</option>
                  <option value="Obsidian Eyes Only">Obsidian Eyes Only</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase font-bold text-[var(--color-text-muted)] mb-1">
              Log Transcript & Details:
            </label>
            <textarea
              value={newContent}
              onChange={e => setNewContent(e.target.value)}
              rows={5}
              placeholder="Record your thoughts, tactical observations, or promises made to companions..."
              className="w-full px-4 py-3 rounded bg-black/60 border border-[var(--color-border)] text-white text-xs leading-relaxed focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-black uppercase tracking-widest text-xs rounded-lg shadow-lg flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Save & Encrypt Log
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: VOICE MEMO RECORDER */}
      {activeTab === 'audio_recorder' && (
        <div className="glass-panel p-6 space-y-6">
          <div className="border-b border-[var(--color-border)] pb-3">
            <span className="text-xs font-mono text-cyan-400 font-bold uppercase">Sub-Space Comm Relay</span>
            <h2 className="text-2xl font-black uppercase text-white tracking-wider mt-0.5">
              Holo-Audio Voice Memo Recorder
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Record voice transmissions directly through your microphone. Recordings are filtered with simulated in-universe radio distortion and saved to your personal chronicle.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-8 bg-black/50 border border-cyan-500/30 rounded-2xl space-y-4">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center border-4 transition-all ${
              isRecording ? 'border-red-500 bg-red-950/60 animate-pulse scale-110' : 'border-cyan-400 bg-cyan-950/40'
            }`}>
              <Mic className={`w-10 h-10 ${isRecording ? 'text-red-400' : 'text-cyan-300'}`} />
            </div>

            <div className="text-center font-mono">
              <div className="text-lg font-bold text-white">
                {isRecording ? `RECORDING: ${recordingDuration}s` : audioBlobUrl ? 'AUDIO CAPTURED' : 'READY TO TRANSMIT'}
              </div>
              <div className="text-xs text-[var(--color-text-muted)]">
                {isRecording ? 'Encrypted carrier signal open...' : 'Click below to begin capturing microphone stream.'}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-wider text-xs rounded-lg flex items-center gap-2 shadow-lg"
                >
                  <Mic className="w-4 h-4" />
                  Start Recording
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold uppercase tracking-wider text-xs rounded-lg flex items-center gap-2 border border-slate-600"
                >
                  <Square className="w-4 h-4" />
                  Stop Recording
                </button>
              )}
            </div>

            {audioBlobUrl && (
              <div className="w-full max-w-md space-y-3 pt-4 border-t border-[var(--color-border)]">
                <audio controls src={(audioBlobUrl) || undefined} className="w-full" />
                <button
                  onClick={handleSaveAudioLog}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase tracking-widest text-xs rounded-lg flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Archive Voice Memo to Datapad
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: LORE & DATACRONS */}
      {activeTab === 'datacrons' && (
        <div className="space-y-4">
          <div className="p-4 bg-black/40 border border-cyan-500/30 rounded flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Chronocube Vault
              </h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                Encrypted lore unlocked from your journey.
              </p>
            </div>
            {datacrons.length === 0 && (
              <button 
                onClick={async () => {
                  if (!activeCharacter) return;
                  try {
                    const db = getDb();
                    for (const lore of FOUNDATIONAL_LORE) {
                      await addDoc(collection(db, 'data-vaults'), {
                        characterId: activeCharacter.id,
                        title: lore.title,
                        content: lore.content,
                        type: lore.type,
                        unlocked: true,
                        createdAt: Date.now()
                      });
                    }
                  } catch (e) { console.error("Error decrypting archives", e); }
                }}
                className="text-[10px] bg-cyan-500/20 text-cyan-400 px-3 py-1 border border-cyan-500/30 hover:bg-cyan-500 hover:text-black transition-colors uppercase tracking-widest font-bold"
              >
                Decrypt Foundational Archives
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="col-span-1 border border-[var(--color-border)] bg-black/30 overflow-y-auto max-h-[400px]">
              {datacrons.map(dc => (
                <button
                  key={dc.id}
                  onClick={() => setSelectedDatacron(dc)}
                  className={`w-full text-left p-3 border-b border-[var(--color-border)] hover:bg-[var(--color-primary)]/10 transition-colors flex items-center justify-between ${selectedDatacron?.id === dc.id ? 'bg-[var(--color-primary)]/20' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    {dc.type === 'aegis' ? <Shield className="text-blue-400 w-4 h-4" /> : dc.type === 'obsidian' ? <Star className="text-red-500 w-4 h-4" /> : <BookOpen className="text-yellow-500 w-4 h-4" />}
                    <span className="text-xs font-bold text-slate-200 uppercase truncate">{dc.title}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="col-span-2 border border-[var(--color-border)] bg-black/50 p-6 min-h-[400px]">
              {selectedDatacron ? (
                <div className="animate-fade-in">
                  <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-4 mb-4">
                    {selectedDatacron.type === 'aegis' ? <Shield className="text-blue-400 w-8 h-8" /> : selectedDatacron.type === 'obsidian' ? <Star className="text-red-500 w-8 h-8" /> : <BookOpen className="text-yellow-500 w-8 h-8" />}
                    <div>
                      <h2 className="text-lg font-bold text-white uppercase tracking-widest">{selectedDatacron.title}</h2>
                      <div className="text-xs text-[var(--color-primary)] uppercase tracking-widest">Type: {selectedDatacron.type}</div>
                    </div>
                  </div>
                  <div className="prose prose-invert max-w-none text-sm text-slate-300 whitespace-pre-wrap font-serif leading-relaxed">
                    {selectedDatacron.content}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50 space-y-4">
                  <BookOpen className="w-12 h-12" />
                  <p className="text-xs uppercase tracking-widest">Select a data-vault to decrypt.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
