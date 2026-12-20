const fs = require('fs');

let content = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');

// I want to add an "Astrogation Sensor Array" below the planet description box.
const target = `<div className="p-3 bg-black/50 border border-[var(--color-border)] rounded space-y-1.5 font-mono">
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Controlling Faction:</span>
                    <span className="text-white font-bold">{selectedPlanet.controllingFaction}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Proximity Distance:</span>
                    <span className="text-cyan-300 font-bold">{selectedDistance} Lightyears</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Hyperlane Fuel Cost:</span>
                    <span className="text-emerald-400 font-bold">{selectedPlanet.fuelRequired}% Coaxium</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Astrogation Hazard Index:</span>
                    <span className="text-amber-400 font-bold">Class {selectedPlanet.hazardsLevel} / 5</span>
                  </div>
                </div>`;

const replacement = `<div className="p-3 bg-black/50 border border-[var(--color-border)] rounded space-y-1.5 font-mono">
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Controlling Faction:</span>
                    <span className="text-white font-bold">{selectedPlanet.controllingFaction}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Proximity Distance:</span>
                    <span className="text-cyan-300 font-bold">{selectedDistance} Lightyears</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Hyperlane Fuel Cost:</span>
                    <span className="text-emerald-400 font-bold">{selectedPlanet.fuelRequired}% Coaxium</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Astrogation Hazard Index:</span>
                    <span className="text-amber-400 font-bold">Class {selectedPlanet.hazardsLevel} / 5</span>
                  </div>
                </div>
                
                {/* Navicomputer Addon: Deep Space Sensor Array */}
                <div className="mt-3 p-3 bg-cyan-950/20 border border-cyan-500/30 rounded space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold flex items-center gap-1">
                      <Radar className="w-3 h-3" /> Sensor Array Addon
                    </span>
                    <span className="text-[9px] font-mono text-cyan-500/70">v2.14 ACTIVE</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-black/40 p-2 rounded border border-slate-800">
                      <span className="text-slate-500 block mb-1">Atmosphere</span>
                      <span className="text-slate-300">
                         {selectedPlanet.sector === 'Outer Rim' ? 'Arid / Storms' : 
                          selectedPlanet.sector === 'Core Worlds' ? 'Controlled / Clear' : 
                          selectedPlanet.hazardsLevel > 3 ? 'Toxic / Volcanic' : 'Standard O2'}
                      </span>
                    </div>
                    <div className="bg-black/40 p-2 rounded border border-slate-800">
                      <span className="text-slate-500 block mb-1">Orbital Traffic</span>
                      <span className={selectedPlanet.securityRating === 'Anarchy' ? 'text-red-400' : 'text-emerald-400'}>
                        {selectedPlanet.securityRating === 'Anarchy' ? 'Heavy Smuggling' : 
                         selectedPlanet.securityRating === 'High Sec' ? 'Military Blockade' : 'Standard Trade'}
                      </span>
                    </div>
                    <div className="col-span-2 bg-black/40 p-2 rounded border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-500">Comm Intercept:</span>
                      <span className="text-amber-400/80 italic animate-pulse">"{['Unidentified freighter, state your business.', 'Watch out for pirate activity in sector 4.', 'Bounty hunter spotted at coordinates 4-Alpha.', 'Requesting immediate resupply.'][selectedPlanet.hazardsLevel % 4]}"</span>
                    </div>
                  </div>
                </div>`;

content = content.replace(target, replacement);

fs.writeFileSync('src/components/Navicomputer.tsx', content);
