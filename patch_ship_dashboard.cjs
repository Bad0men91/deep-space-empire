const fs = require('fs');
let content = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

// 1. Update imports if needed
content = content.replace("import { ChevronLeft", "import { Activity, Shield, Cpu, Zap, Heart, Utensils, UserPlus, ChevronLeft");

// 2. Add 'systems' to activeTab state and states for crew
content = content.replace(
  "const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization' | 'logs' | 'crew' | 'combat' | 'hangar' | 'quarters'>('roleplay');",
  "const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization' | 'logs' | 'crew' | 'combat' | 'hangar' | 'quarters' | 'systems'>('systems');\n  const [crewRoster, setCrewRoster] = useState<any[]>([]);\n  const [availableCrew, setAvailableCrew] = useState<any[]>([]);\n  const [availableProvisions, setAvailableProvisions] = useState<any[]>([]);"
);

// 3. Update loadShip to fetch crew and provisions
const loadShipTarget = `        const partsQ = query(collection(db, 'ship_parts'), where('shipId', '==', id));
        const partsSnap = await getDocs(partsQ);
        setParts(partsSnap.docs.map(d => ({ id: d.id, ...d.data() } as ShipPart)));`;

const loadShipReplacement = `        const partsQ = query(collection(db, 'ship_parts'), where('shipId', '==', id));
        const partsSnap = await getDocs(partsQ);
        setParts(partsSnap.docs.map(d => ({ id: d.id, ...d.data() } as ShipPart)));
        
        const crewQ = query(collection(db, 'ship_crew'), where('shipId', '==', id));
        const crewSnap = await getDocs(crewQ);
        setCrewRoster(crewSnap.docs.map(d => ({ id: d.id, ...d.data() })));`;
content = content.replace(loadShipTarget, loadShipReplacement);

const invTarget = `          setAvailableParts(allItems.filter(i => i.category === 'ship parts'));
          setDecorations(allItems);`;
const invReplacement = `          setAvailableParts(allItems.filter(i => i.category === 'ship parts'));
          setAvailableCrew(allItems.filter(i => i.category === 'crew'));
          setAvailableProvisions(allItems.filter(i => i.category === 'provisions'));
          setDecorations(allItems);`;
content = content.replace(invTarget, invReplacement);

// 4. Add the Systems Tab Button
const tabsTarget = `{isOwner && (
              <button 
                onClick={() => setActiveTab('engineering')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${`;
const tabsReplacement = `{isOwner && (
              <button 
                onClick={() => setActiveTab('systems')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${
                  activeTab === 'systems' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#38bdf8] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }\`}
              >
                <Activity size={14} className="inline mr-2" /> Systems
              </button>
            )}
            {isOwner && (
              <button 
                onClick={() => setActiveTab('engineering')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${`;
content = content.replace(tabsTarget, tabsReplacement);

// 5. Build the Systems Tab content
const systemsContent = `
        {activeTab === 'systems' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[#38bdf8]/50 max-w-4xl mx-auto mt-4 font-mono shadow-[0_0_20px_rgba(56,189,248,0.1)]">
            <h3 className="text-sm font-bold text-[#38bdf8] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[#38bdf8]/30 pb-2">
              <Activity size={16} /> Diagnostic Telemetry
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: 'Hull Integrity', icon: Shield, value: shipHealth, color: shipHealth < 30 ? 'text-red-500' : shipHealth < 60 ? 'text-yellow-500' : 'text-blue-400' },
                { name: 'Shield Capacitors', icon: Zap, value: Math.min(100, shipHealth + (ship?.crewMorale || 0)/2), color: shipHealth < 50 ? 'text-red-500' : 'text-cyan-400' },
                { name: 'Engine Output', icon: Cpu, value: Math.max(10, (ship?.crewMorale || 50)), color: (ship?.crewMorale || 50) < 40 ? 'text-orange-500' : 'text-green-400' }
              ].map((sys, idx) => (
                <div key={idx} className={\`border border-[#38bdf8]/30 p-4 bg-black/50 \${(ship?.crewMorale || 50) < 40 ? 'animate-pulse' : ''}\`}>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#38bdf8] mb-4">
                    <sys.icon size={14} /> {sys.name}
                  </div>
                  <div className={\`text-4xl font-black \${sys.color} mb-2\`}>
                    {Math.floor(sys.value)}%
                  </div>
                  <div className="h-1 bg-gray-900 w-full overflow-hidden">
                    <div className={\`h-full transition-all \${sys.color.replace('text-', 'bg-')}\`} style={{ width: \`\${Math.floor(sys.value)}%\` }}></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 border border-[#38bdf8]/30 p-4 bg-black/50">
              <div className="text-[10px] uppercase tracking-widest text-[#38bdf8] mb-2">Diagnostic Logs</div>
              <div className="text-xs text-blue-200/60 space-y-1">
                <div className={(ship?.crewMorale || 50) < 40 ? 'text-orange-400' : ''}>[SYS] Morale core synchronization: {(ship?.crewMorale || 50)}%</div>
                <div>[SYS] Reactor nominal. Output stable.</div>
                {shipHealth < 100 && <div className="text-red-400">[WARN] Hull stress detected from previous engagements.</div>}
                {(ship?.crewMorale || 50) < 50 && <div className="text-yellow-400">[WARN] Crew inefficiency impacting systems. Suggest provisioning.</div>}
              </div>
            </div>
          </div>
        ) : activeTab === 'customization' ? (`;
content = content.replace("{activeTab === 'customization' ? (", systemsContent);

fs.writeFileSync('src/components/ShipManager.tsx', content);
