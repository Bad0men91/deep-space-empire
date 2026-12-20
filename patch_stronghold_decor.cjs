const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

// 1. Add 'decorations' to activeTab state
content = content.replace(
  "const [activeTab, setActiveTab] = useState<'systems' | 'storage' | 'ai' | 'facilities' | 'defense' | 'roleplay'>('systems');",
  "const [activeTab, setActiveTab] = useState<'systems' | 'storage' | 'ai' | 'facilities' | 'defense' | 'roleplay' | 'decorations'>('systems');"
);

// 2. Add Decorations to the tab navigation
const tabNavTarget = `<button
                                        onClick={() => setActiveTab('defense')}
                                        className={\`flex flex-col items-center gap-1 p-2 border-b-2 transition-colors \${activeTab === 'defense' ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-slate-400 hover:text-white'}\`}
                                    >
                                        <ShieldAlert size={18} />
                                        <span className="text-[9px] uppercase tracking-widest font-bold">Defenses</span>
                                    </button>`;

const tabNavReplacement = `${tabNavTarget}
                                    <button
                                        onClick={() => setActiveTab('decorations')}
                                        className={\`flex flex-col items-center gap-1 p-2 border-b-2 transition-colors \${activeTab === 'decorations' ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-slate-400 hover:text-white'}\`}
                                    >
                                        <Sparkles size={18} />
                                        <span className="text-[9px] uppercase tracking-widest font-bold">Decor</span>
                                    </button>`;

content = content.replace(tabNavTarget, tabNavReplacement);

// 3. Add Decorations Tab Content
const tabContentTarget = `{activeTab === 'systems' && (`;
const tabContentReplacement = `{activeTab === 'decorations' && (
                                    <div className="space-y-6 animate-fade-in">
                                        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                                            <h3 className="text-sm font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2">
                                                <Sparkles size={16} /> Interior Decor & Trophies
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {Object.entries(activeCharacter?.salvageMaterials || {}).map(([mat, qty]) => {
                                                if (qty > 0 && mat.includes('trophy')) {
                                                    return (
                                                        <div key={mat} className="bg-black/60 border border-[var(--color-border)] p-3 text-center rounded flex flex-col items-center">
                                                            <div className="w-12 h-12 mb-2 bg-black/40 rounded flex items-center justify-center p-1">
                                                                <ItemImage itemId={mat} className="w-full h-full object-contain" />
                                                            </div>
                                                            <span className="text-[10px] uppercase font-bold text-slate-300 capitalize">{mat.replace(/_/g, ' ')}</span>
                                                            <button className="mt-2 px-3 py-1 bg-[var(--color-primary)] text-black text-[9px] uppercase font-bold rounded">Place</button>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            })}
                                            {/* Static Mock Decorations for now */}
                                            {['Mandalorian_Armor_Stand', 'Sith_Holocron_Display', 'Hutt_Cartel_Banner'].map(decor => (
                                                 <div key={decor} className="bg-black/60 border border-emerald-900/50 p-3 text-center rounded flex flex-col items-center opacity-50 hover:opacity-100 transition-opacity">
                                                     <div className="w-12 h-12 mb-2 bg-black/40 rounded flex items-center justify-center p-1">
                                                         <ItemImage itemId={decor} className="w-full h-full object-contain grayscale" />
                                                     </div>
                                                     <span className="text-[10px] uppercase font-bold text-slate-300 capitalize">{decor.replace(/_/g, ' ')}</span>
                                                     <button className="mt-2 px-3 py-1 bg-black text-emerald-400 border border-emerald-900 text-[9px] uppercase font-bold rounded">Craft (Needs parts)</button>
                                                 </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                {activeTab === 'systems' && (`

content = content.replace(tabContentTarget, tabContentReplacement);
fs.writeFileSync('src/components/Stronghold.tsx', content);
