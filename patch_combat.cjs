const fs = require('fs');
let content = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');

const target = `              {activeAnomaly.rooms && (
                <div className="space-y-3 pt-2">
                  <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold">
                    Boarding & Tactical Room Search:
                  </div>`;

const replacement = `              {combatPhase !== 'none' && (
                <div className="space-y-4 pt-4 border-t border-red-500/30">
                  {combatPhase === 'planning' && (
                    <div className="animate-fade-in">
                      <h3 className="text-sm font-bold uppercase text-[var(--color-primary)] tracking-widest mb-3 flex items-center gap-2">
                        <Crosshair size={16} /> Route Emergency Power
                      </h3>
                      <p className="text-[10px] text-slate-300 mb-4">
                        Distribute ship power (100 total) to engines (Evasion), shields (Survival), or weapons (Destruction).
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                         <div className="bg-black/60 border border-[var(--color-border)] p-3 rounded">
                           <div className="flex justify-between items-center mb-2">
                             <div className="text-xs font-bold uppercase text-cyan-400 flex items-center gap-1"><Zap size={14}/> Engines</div>
                             <div className="font-mono text-xs">{powerAllocation.engines}%</div>
                           </div>
                           <input type="range" min="0" max="100" value={powerAllocation.engines} 
                             onChange={e => setPowerAllocation(p => ({...p, engines: parseInt(e.target.value)}))} 
                             className="w-full accent-cyan-400" />
                         </div>
                         <div className="bg-black/60 border border-[var(--color-border)] p-3 rounded">
                           <div className="flex justify-between items-center mb-2">
                             <div className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1"><Shield size={14}/> Shields</div>
                             <div className="font-mono text-xs">{powerAllocation.shields}%</div>
                           </div>
                           <input type="range" min="0" max="100" value={powerAllocation.shields} 
                             onChange={e => setPowerAllocation(p => ({...p, shields: parseInt(e.target.value)}))} 
                             className="w-full accent-emerald-400" />
                         </div>
                         <div className="bg-black/60 border border-[var(--color-border)] p-3 rounded">
                           <div className="flex justify-between items-center mb-2">
                             <div className="text-xs font-bold uppercase text-red-400 flex items-center gap-1"><Crosshair size={14}/> Weapons</div>
                             <div className="font-mono text-xs">{powerAllocation.weapons}%</div>
                           </div>
                           <input type="range" min="0" max="100" value={powerAllocation.weapons} 
                             onChange={e => setPowerAllocation(p => ({...p, weapons: parseInt(e.target.value)}))} 
                             className="w-full accent-red-400" />
                         </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="text-[10px] uppercase font-mono text-slate-400">
                          Total Power: <span className={powerAllocation.engines + powerAllocation.shields + powerAllocation.weapons > 100 ? 'text-red-500' : 'text-emerald-400'}>{powerAllocation.engines + powerAllocation.shields + powerAllocation.weapons}/100</span>
                        </div>
                        <div className="flex gap-2">
                          {activeAnomaly.type === 'Interdiction Gravity Well' && (
                             <button onClick={() => { playTerminalSfx('click'); handleClaimSalvage(); }} className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-black font-bold uppercase tracking-wider text-xs rounded transition-colors">
                               Pay Tribute ({activeAnomaly.tributeDemand} ‡)
                             </button>
                          )}
                          <button 
                            onClick={resolveCombat} 
                            disabled={powerAllocation.engines + powerAllocation.shields + powerAllocation.weapons !== 100}
                            className="px-6 py-2 bg-red-600 hover:bg-red-500 disabled:bg-red-900/50 disabled:text-white/30 text-white font-bold uppercase tracking-wider text-xs rounded transition-colors"
                          >
                            Engage
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {combatPhase === 'resolving' && (
                     <div className="animate-fade-in p-4 bg-black/80 border border-[var(--color-border)] font-mono text-xs space-y-2">
                       {anomalyLogs.map((log, i) => (
                         <div key={i} className={log.includes('CRITICAL') || log.includes('DESTROYED') ? 'text-red-400 font-bold' : log.includes('VICTORY') || log.includes('ESCAPED') ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                           > {log}
                         </div>
                       ))}
                       {combatResult && (
                          <div className="pt-4 flex justify-end">
                            <button onClick={combatResult === 'destroyed' ? () => window.location.reload() : handleClaimSalvage} className="px-4 py-2 bg-[var(--color-primary)] hover:bg-white text-black font-bold uppercase tracking-widest text-[10px] rounded transition-colors">
                              {combatResult === 'destroyed' ? 'Restart Simulation' : 'Resume Coordinates'}
                            </button>
                          </div>
                       )}
                     </div>
                  )}
                </div>
              )}

              {activeAnomaly.rooms && combatPhase === 'none' && (
                <div className="space-y-3 pt-2">
                  <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold">
                    Boarding & Tactical Room Search:
                  </div>`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/Navicomputer.tsx', content);
