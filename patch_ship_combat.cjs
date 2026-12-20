const fs = require('fs');
let code = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

// Update State
code = code.replace(
  "const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization' | 'logs' | 'crew'>('roleplay');",
  "const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization' | 'logs' | 'crew' | 'combat'>('roleplay');\n  const [combatLog, setCombatLog] = useState<string[]>(['SIMULATION INITIALIZED.', 'AWAITING TARGET.']);\n  const [enemyHealth, setEnemyHealth] = useState(100);\n  const [shipHealth, setShipHealth] = useState(100);\n  const [inCombat, setInCombat] = useState(false);"
);

// Update Imports
code = code.replace(
  "import { ChevronLeft, Wrench, Settings, MessageSquare, Package, PaintBucket, Book, Users, Send, Bot } from 'lucide-react';",
  "import { ChevronLeft, Wrench, Settings, MessageSquare, Package, PaintBucket, Book, Users, Send, Bot, Crosshair } from 'lucide-react';"
);

// Add Tab Button
const combatButton = `
            {isOwner && (
              <button 
                onClick={() => setActiveTab('combat')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${
                  activeTab === 'combat' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#ef4444] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }\`}
              >
                <Crosshair size={14} className="inline mr-2" /> Combat Sim
              </button>
            )}
`;

code = code.replace(
  "          </div>\n        </div>\n\n        {activeTab === 'customization'",
  combatButton + "          </div>\n        </div>\n\n        {activeTab === 'customization'"
);

// Add Content
const combatContent = `
        ) : activeTab === 'combat' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[#ef4444]/50 max-w-3xl mx-auto mt-4 font-mono shadow-[0_0_20px_rgba(239,68,68,0.1)]">
            <h3 className="text-sm font-bold text-[#ef4444] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[#ef4444]/30 pb-2">
              <Crosshair size={16} /> Tactical Engagement Simulator
            </h3>
            
            <div className="flex gap-4 mb-6">
              <div className="flex-1 bg-black border border-[#ef4444]/30 p-4">
                <div className="text-[10px] uppercase tracking-widest text-[#ef4444] mb-2">My Ship Hull</div>
                <div className="h-4 bg-gray-900 border border-[#ef4444]/50 w-full overflow-hidden">
                  <div className="h-full bg-[#ef4444] transition-all" style={{ width: \`\${Math.max(0, shipHealth)}%\` }}></div>
                </div>
                <div className="text-right mt-1 text-xs text-[#ef4444]">{shipHealth}%</div>
              </div>
              <div className="flex-1 bg-black border border-[#ef4444]/30 p-4">
                <div className="text-[10px] uppercase tracking-widest text-orange-400 mb-2">Target Hull</div>
                <div className="h-4 bg-gray-900 border border-orange-400/50 w-full overflow-hidden">
                  <div className="h-full bg-orange-400 transition-all" style={{ width: \`\${Math.max(0, enemyHealth)}%\` }}></div>
                </div>
                <div className="text-right mt-1 text-xs text-orange-400">{enemyHealth}%</div>
              </div>
            </div>

            <div className="bg-black border border-[#ef4444]/30 p-4 h-48 overflow-y-auto custom-scrollbar mb-6">
              {combatLog.map((log, i) => (
                <div key={i} className={\`text-xs mb-1 \${log.includes('CRITICAL') ? 'text-orange-400 font-bold' : log.includes('SIMULATION') ? 'text-[#ef4444] opacity-50' : 'text-[#ef4444]'}\`}>
                  > {log}
                </div>
              ))}
            </div>
            
            <div className="flex gap-2 justify-center">
              {!inCombat ? (
                <button 
                  onClick={() => {
                    setInCombat(true);
                    setShipHealth(100);
                    setEnemyHealth(100);
                    setCombatLog(['SIMULATION STARTED', 'ENGAGING PIRATE VESSEL']);
                  }}
                  className="bg-[#ef4444] text-black px-8 py-3 text-xs uppercase font-bold tracking-widest hover:bg-white transition-colors"
                >
                  Start Simulation
                </button>
              ) : (
                <button 
                  onClick={() => {
                    const dmg = Math.floor(Math.random() * 20) + 10;
                    const eDmg = Math.floor(Math.random() * 15) + 5;
                    
                    const newEHealth = enemyHealth - dmg;
                    const newSHealth = shipHealth - eDmg;
                    
                    setEnemyHealth(newEHealth);
                    setShipHealth(newSHealth);
                    
                    setCombatLog(prev => [
                      ...prev, 
                      \`FIRING LASERS... TARGET TOOK \${dmg} DAMAGE\`,
                      \`WARNING: INCOMING FIRE. HULL TOOK \${eDmg} DAMAGE\`
                    ]);
                    
                    if (newEHealth <= 0) {
                      setCombatLog(prev => [...prev, 'CRITICAL HIT! TARGET DESTROYED.']);
                      setInCombat(false);
                    } else if (newSHealth <= 0) {
                      setCombatLog(prev => [...prev, 'CRITICAL FAILURE. HULL BREACH. SIMULATION FAILED.']);
                      setInCombat(false);
                    }
                  }}
                  className="bg-black border border-[#ef4444] text-[#ef4444] hover:bg-[#ef4444] hover:text-black px-8 py-3 text-xs uppercase font-bold tracking-widest transition-colors flex items-center gap-2"
                >
                  <Crosshair size={14} /> Fire Weapons
                </button>
              )}
            </div>
          </div>
`;

code = code.replace(
  "        ) : activeTab === 'roleplay' ? (",
  combatContent + "\n        ) : activeTab === 'roleplay' ? ("
);

fs.writeFileSync('src/components/ShipManager.tsx', code);
