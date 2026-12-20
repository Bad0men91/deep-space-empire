const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

// Add quarters to activeTab state
content = content.replace(
  "const [activeTab, setActiveTab] = useState<'systems' | 'storage' | 'ai' | 'facilities' | 'defense' | 'roleplay' | 'decorations'>('systems');",
  "const [activeTab, setActiveTab] = useState<'systems' | 'storage' | 'ai' | 'facilities' | 'defense' | 'roleplay' | 'decorations' | 'quarters'>('systems');"
);

// Add Companions Tab
const tabNavTarget = `                                    <button
                                        onClick={() => setActiveTab('decorations')}
                                        className={\`flex flex-col items-center gap-1 p-2 border-b-2 transition-colors \${activeTab === 'decorations' ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-slate-400 hover:text-white'}\`}
                                    >
                                        <Sparkles size={18} />
                                        <span className="text-[9px] uppercase tracking-widest font-bold">Decor</span>
                                    </button>`;

const tabNavReplacement = `${tabNavTarget}
                                    <button
                                        onClick={() => setActiveTab('quarters')}
                                        className={\`flex flex-col items-center gap-1 p-2 border-b-2 transition-colors \${activeTab === 'quarters' ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-slate-400 hover:text-white'}\`}
                                    >
                                        <Users size={18} />
                                        <span className="text-[9px] uppercase tracking-widest font-bold">Quarters</span>
                                    </button>`;
content = content.replace(tabNavTarget, tabNavReplacement);

fs.writeFileSync('src/components/Stronghold.tsx', content);
