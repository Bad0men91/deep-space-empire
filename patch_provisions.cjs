const fs = require('fs');
let content = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

const target = `<h4 className="text-[10px] uppercase tracking-widest text-[#10b981] mb-4">Mess Hall & Provisions</h4>
                <div className="bg-black/50 border border-[#10b981]/30 p-4 mb-4">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <div className="text-xs font-bold text-white uppercase tracking-widest">Feed Crew</div>
                      <div className="text-[9px] text-[#10b981]">Boosts overall morale (+15%)</div>
                    </div>
                    <Utensils size={16} className="text-[#10b981]" />
                  </div>
                  <div className="space-y-2 h-40 overflow-y-auto custom-scrollbar">
                    {availableProvisions.length === 0 ? (
                       <div className="text-[10px] text-white/40 text-center py-4">No provisions available.</div>
                    ) : (
                      availableProvisions.map(prov => (
                        <div key={prov.id} className="flex justify-between items-center border border-[#10b981]/20 p-2 bg-[#10b981]/5">
                          <div className="text-[10px] font-bold text-white truncate max-w-[200px]">{prov.name}</div>
                          <button onClick={async () => {
                            if (!isOwner) return;
                            try {
                              
                              await deleteDoc(doc(getDb(), 'inventory', prov.id));
                              setAvailableProvisions(prev => prev.filter(p => p.id !== prov.id));
                              await updateDoc(doc(getDb(), 'ships', ship.id), { crewMorale: Math.min(100, (ship.crewMorale || 50) + 15) });
                              setShip(prev => prev ? {...prev, crewMorale: Math.min(100, (prev.crewMorale || 50) + 15)} : null);
                              
                              // Heal all crew
                              crewRoster.forEach(async c => {
                                await updateDoc(doc(getDb(), 'ship_crew', c.id), { morale: Math.min(100, (c.morale || 100) + 20) });
                              });
                              setCrewRoster(prev => prev.map(c => ({...c, morale: Math.min(100, (c.morale || 100) + 20)})));
                            } catch (e) { console.error(e); }
                          }} className="text-[#10b981] border border-[#10b981] px-2 py-1 text-[9px] font-bold uppercase hover:bg-[#10b981] hover:text-black transition-colors">Consume</button>
                        </div>
                      ))
                    )}
                  </div>
                </div>`;

const replacement = `<h4 className="text-[10px] uppercase tracking-widest text-[#10b981] mb-4">Mess Hall & Supply Cache</h4>
                
                <div className={\`bg-black/50 border p-4 mb-4 \${availableProvisions.length === 0 ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse' : availableProvisions.length < 3 ? 'border-yellow-500/50' : 'border-[#10b981]/30'}\`}>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <div className="text-xs font-bold text-white uppercase tracking-widest">Supply Status</div>
                      <div className={\`text-[9px] \${availableProvisions.length === 0 ? 'text-red-400 font-bold' : availableProvisions.length < 3 ? 'text-yellow-400' : 'text-[#10b981]'}\`}>
                        {availableProvisions.length === 0 ? 'CRITICAL: NO FOOD SUPPLIES' : availableProvisions.length < 3 ? 'WARNING: SUPPLIES RUNNING LOW' : 'SUPPLIES ADEQUATE'}
                      </div>
                    </div>
                    <Package size={16} className={availableProvisions.length === 0 ? 'text-red-500' : availableProvisions.length < 3 ? 'text-yellow-500' : 'text-[#10b981]'} />
                  </div>
                  
                  <div className="mb-4">
                     <div className="flex justify-between text-[10px] mb-1">
                       <span className="text-white/60">Inventory</span>
                       <span className={availableProvisions.length === 0 ? 'text-red-400' : 'text-[#10b981]'}>{availableProvisions.length} Caches</span>
                     </div>
                     <div className="flex gap-1 h-2 w-full">
                       {Array.from({length: 10}).map((_, i) => (
                         <div key={i} className={\`flex-1 \${i < availableProvisions.length ? 'bg-[#10b981]' : 'bg-gray-800'}\`}></div>
                       ))}
                     </div>
                  </div>

                  {availableProvisions.length === 0 && (
                    <div className="text-[9px] text-red-400 bg-red-500/10 p-2 border border-red-500/30 mb-4 flex items-start gap-2">
                      <Zap size={12} className="shrink-0 mt-0.5" />
                      <div>Crew is starving. Morale is actively deteriorating. Purchase provisions from the Market to restore order.</div>
                    </div>
                  )}

                  <div className="space-y-2 h-32 overflow-y-auto custom-scrollbar border-t border-white/5 pt-3">
                    {availableProvisions.length === 0 ? (
                       <div className="text-[10px] text-white/40 text-center py-4">Cache Empty.</div>
                    ) : (
                      availableProvisions.map(prov => (
                        <div key={prov.id} className="flex justify-between items-center border border-[#10b981]/20 p-2 bg-[#10b981]/5">
                          <div className="text-[10px] font-bold text-white truncate max-w-[150px]">{prov.name}</div>
                          <button onClick={async () => {
                            if (!isOwner) return;
                            try {
                              await deleteDoc(doc(getDb(), 'inventory', prov.id));
                              setAvailableProvisions(prev => prev.filter(p => p.id !== prov.id));
                              await updateDoc(doc(getDb(), 'ships', ship.id), { crewMorale: Math.min(100, (ship.crewMorale || 50) + 15) });
                              setShip(prev => prev ? {...prev, crewMorale: Math.min(100, (prev.crewMorale || 50) + 15)} : null);
                              
                              // Heal all crew
                              crewRoster.forEach(async c => {
                                await updateDoc(doc(getDb(), 'ship_crew', c.id), { morale: Math.min(100, (c.morale || 100) + 20) });
                              });
                              setCrewRoster(prev => prev.map(c => ({...c, morale: Math.min(100, (c.morale || 100) + 20)})));
                            } catch (e) { console.error(e); }
                          }} className="text-[#10b981] border border-[#10b981] px-2 py-1 text-[9px] font-bold uppercase hover:bg-[#10b981] hover:text-black transition-colors shrink-0">Feed Crew</button>
                        </div>
                      ))
                    )}
                  </div>
                </div>`;

const index = content.indexOf('<h4 className="text-[10px] uppercase tracking-widest text-[#10b981] mb-4">Mess Hall & Provisions</h4>');
if (index !== -1) {
  content = content.replace(target, replacement);
  fs.writeFileSync('src/components/ShipManager.tsx', content);
  console.log("Successfully replaced provisions UI.");
} else {
  console.log("Could not find target provisions UI.");
}
