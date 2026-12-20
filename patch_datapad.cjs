const fs = require('fs');
let content = fs.readFileSync('src/components/CaptainsDatapad.tsx', 'utf8');

const importTarget = `import { CaptainLogEntry } from '../types';`;
const importReplacement = `import { CaptainLogEntry, Datacron } from '../types';`;
content = content.replace(importTarget, importReplacement);

const tabTarget = `  const [activeTab, setActiveTab] = useState<'chronicle' | 'new_entry' | 'audio_recorder'>('chronicle');`;
const tabReplacement = `  const [activeTab, setActiveTab] = useState<'chronicle' | 'new_entry' | 'audio_recorder' | 'datacrons'>('chronicle');
  const [datacrons, setDatacrons] = useState<Datacron[]>([]);
  const [selectedDatacron, setSelectedDatacron] = useState<Datacron | null>(null);

  useEffect(() => {
    if (!activeCharacter) return;
    const db = getDb();
    const q = query(collection(db, 'datacrons'), where('characterId', '==', activeCharacter.id));
    const unsub = onSnapshot(q, (snap) => {
      setDatacrons(snap.docs.map(d => ({ id: d.id, ...d.data() } as Datacron)));
    });
    return () => unsub();
  }, [activeCharacter]);
`;
content = content.replace(tabTarget, tabReplacement);

const buttonTarget = `        <button
          onClick={() => setActiveTab('audio_recorder')}
          className={\`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 \${
            activeTab === 'audio_recorder' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }\`}
        >
          <Mic className="w-4 h-4" /> Voice Memo
        </button>
      </div>`;
const buttonReplacement = `        <button
          onClick={() => setActiveTab('audio_recorder')}
          className={\`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 \${
            activeTab === 'audio_recorder' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }\`}
        >
          <Mic className="w-4 h-4" /> Voice Memo
        </button>
        <button
          onClick={() => setActiveTab('datacrons')}
          className={\`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 \${
            activeTab === 'datacrons' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }\`}
        >
          <BookOpen className="w-4 h-4" /> Lore & Datacrons
        </button>
      </div>`;
content = content.replace(buttonTarget, buttonReplacement);

const endTarget = `        </div>
      )}
    </div>
  );
}`;
const endReplacement = `        </div>
      )}

      {/* TAB 4: LORE & DATACRONS */}
      {activeTab === 'datacrons' && (
        <div className="space-y-4">
          <div className="p-4 bg-black/40 border border-cyan-500/30 rounded flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Holocron Vault
              </h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">
                Encrypted lore unlocked from your journey.
              </p>
            </div>
            {datacrons.length === 0 && (
              <div className="text-xs text-yellow-500/80 italic">No datacrons unlocked yet.</div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="col-span-1 border border-[var(--color-border)] bg-black/30 overflow-y-auto max-h-[400px]">
              {datacrons.map(dc => (
                <button
                  key={dc.id}
                  onClick={() => setSelectedDatacron(dc)}
                  className={\`w-full text-left p-3 border-b border-[var(--color-border)] hover:bg-[var(--color-primary)]/10 transition-colors flex items-center justify-between \${selectedDatacron?.id === dc.id ? 'bg-[var(--color-primary)]/20' : ''}\`}
                >
                  <div className="flex items-center gap-2">
                    {dc.type === 'jedi' ? <Shield className="text-blue-400 w-4 h-4" /> : dc.type === 'sith' ? <Star className="text-red-500 w-4 h-4" /> : <BookOpen className="text-yellow-500 w-4 h-4" />}
                    <span className="text-xs font-bold text-slate-200 uppercase truncate">{dc.title}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="col-span-2 border border-[var(--color-border)] bg-black/50 p-6 min-h-[400px]">
              {selectedDatacron ? (
                <div className="animate-fade-in">
                  <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-4 mb-4">
                    {selectedDatacron.type === 'jedi' ? <Shield className="text-blue-400 w-8 h-8" /> : selectedDatacron.type === 'sith' ? <Star className="text-red-500 w-8 h-8" /> : <BookOpen className="text-yellow-500 w-8 h-8" />}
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
                  <p className="text-xs uppercase tracking-widest">Select a datacron to decrypt.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}`;
content = content.replace(endTarget, endReplacement);

fs.writeFileSync('src/components/CaptainsDatapad.tsx', content);
