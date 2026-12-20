const fs = require('fs');
let content = fs.readFileSync('src/components/CaptainsDatapad.tsx', 'utf8');

const target = `      {activeTab === 'datacrons' && (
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
              <button 
                onClick={async () => {
                  if (!activeCharacter) return;
                  try {
                    const db = getDb();
                    for (const lore of FOUNDATIONAL_LORE) {
                      await addDoc(collection(db, 'datacrons'), {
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
                  className={\`w-full text-left p-3 border-b border-[var(--color-border)] hover:bg-[var(--color-primary)]/10 transition-colors flex items-center justify-between \${selectedDatacron?.id === dc.id ? 'bg-[var(--color-primary)]/20' : ''}\`}
                >
                  <div className="flex items-center gap-2">
                    {dc.type === 'jedi' ? <Shield className="text-blue-400 w-4 h-4" /> : dc.type === 'sith' ? <Star className="text-red-500 w-4 h-4" /> : <BookOpen className="text-yellow-500 w-4 h-4" />}
                    <span className="text-xs font-bold text-slate-200 uppercase truncate">{dc.title}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="col-span-2">
              {selectedDatacron ? (
                <div className="glass-panel p-6 h-full border border-cyan-500/30">
                  <div className="flex items-center justify-between border-b border-cyan-500/30 pb-4 mb-4">
                    <div className="flex items-center gap-3">
                      {selectedDatacron.type === 'jedi' ? <Shield className="text-blue-400 w-6 h-6" /> : selectedDatacron.type === 'sith' ? <Star className="text-red-500 w-6 h-6" /> : <BookOpen className="text-yellow-500 w-6 h-6" />}
                      <h3 className="text-xl font-bold text-white uppercase tracking-wider">{selectedDatacron.title}</h3>
                    </div>
                    <span className="text-[10px] text-cyan-400 font-mono tracking-widest bg-cyan-950/50 px-2 py-1 rounded">DECRYPTED DATA</span>
                  </div>
                  <div className="prose prose-invert max-w-none font-mono text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
                    {selectedDatacron.content}
                  </div>
                </div>
              ) : (
                <div className="glass-panel p-6 h-full flex flex-col items-center justify-center text-center opacity-50 border border-dashed border-slate-700">
                  <Lock className="w-12 h-12 text-slate-500 mb-4" />
                  <p className="text-xs font-mono uppercase tracking-widest text-slate-400">Select a decrypted datacron to view its contents.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}`;

const replacement = `      {activeTab === 'datacrons' && (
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="col-span-1 border border-[var(--color-border)] bg-black/30 overflow-y-auto max-h-[500px]">
              {FOUNDATIONAL_LORE.map(lore => {
                const isUnlocked = datacrons.some(d => d.title === lore.title);
                const reqMet = activeCharacter && activeCharacter.level >= lore.reqLevel;
                const activeDc = datacrons.find(d => d.title === lore.title);

                return (
                  <div key={lore.id} className={\`w-full text-left p-3 border-b border-[var(--color-border)] transition-colors flex flex-col gap-2 \${isUnlocked ? 'hover:bg-cyan-900/20' : 'opacity-70 bg-black/50'}\`}>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        {isUnlocked ? (
                          lore.type === 'jedi' ? <Shield className="text-blue-400 w-4 h-4 flex-shrink-0" /> : lore.type === 'sith' ? <Star className="text-red-500 w-4 h-4 flex-shrink-0" /> : <BookOpen className="text-yellow-500 w-4 h-4 flex-shrink-0" />
                        ) : (
                          <Lock className="text-slate-500 w-4 h-4 flex-shrink-0" />
                        )}
                        <span className={\`text-xs font-bold uppercase truncate \${isUnlocked ? 'text-slate-200' : 'text-slate-500'}\`}>{lore.title}</span>
                      </div>
                      {!isUnlocked && (
                        <span className="text-[10px] text-slate-500 ml-6 uppercase tracking-wider font-mono">
                          Req: Level {lore.reqLevel}
                        </span>
                      )}
                    </div>
                    
                    {isUnlocked ? (
                      <button
                        onClick={() => setSelectedDatacron(activeDc || null)}
                        className={\`text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded \${selectedDatacron?.title === lore.title ? 'bg-cyan-500 text-black' : 'bg-cyan-950 text-cyan-400 border border-cyan-500/30'}\`}
                      >
                        View Archive
                      </button>
                    ) : (
                      <button
                        disabled={!reqMet}
                        onClick={async () => {
                          if (!activeCharacter || !reqMet) return;
                          try {
                            const db = getDb();
                            await addDoc(collection(db, 'datacrons'), {
                              characterId: activeCharacter.id,
                              title: lore.title,
                              content: lore.content,
                              type: lore.type,
                              unlocked: true,
                              createdAt: Date.now()
                            });
                            playTerminalSfx();
                          } catch (e) {
                            console.error("Error decrypting archive", e);
                          }
                        }}
                        className={\`text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded transition-colors \${reqMet ? 'bg-green-900/50 text-green-400 border border-green-500/30 hover:bg-green-500 hover:text-black cursor-pointer' : 'bg-slate-900 text-slate-600 border border-slate-700 cursor-not-allowed'}\`}
                      >
                        {reqMet ? 'Decrypt Data' : 'Encrypted'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="col-span-2">
              {selectedDatacron ? (
                <div className="glass-panel p-6 h-full border border-cyan-500/30 overflow-y-auto max-h-[500px]">
                  <div className="flex items-center justify-between border-b border-cyan-500/30 pb-4 mb-4">
                    <div className="flex items-center gap-3">
                      {selectedDatacron.type === 'jedi' ? <Shield className="text-blue-400 w-6 h-6 flex-shrink-0" /> : selectedDatacron.type === 'sith' ? <Star className="text-red-500 w-6 h-6 flex-shrink-0" /> : <BookOpen className="text-yellow-500 w-6 h-6 flex-shrink-0" />}
                      <h3 className="text-xl font-bold text-white uppercase tracking-wider">{selectedDatacron.title}</h3>
                    </div>
                    <span className="text-[10px] text-cyan-400 font-mono tracking-widest bg-cyan-950/50 px-2 py-1 rounded">DECRYPTED DATA</span>
                  </div>
                  <div className="prose prose-invert max-w-none font-mono text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
                    {selectedDatacron.content}
                  </div>
                </div>
              ) : (
                <div className="glass-panel p-6 h-[500px] flex flex-col items-center justify-center text-center opacity-50 border border-dashed border-slate-700">
                  <Lock className="w-12 h-12 text-slate-500 mb-4" />
                  <p className="text-xs font-mono uppercase tracking-widest text-slate-400">Select a decrypted datacron to view its contents.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/CaptainsDatapad.tsx', content);
