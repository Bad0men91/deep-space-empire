const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

const targetNav = `                <button 
                    onClick={() => setActiveTab('roleplay')}
                    className={\`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors \${activeTab === 'roleplay' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}\`}
                >
                    <Users size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Roleplay</span>
                </button>`;

const newNav = `                <button 
                    onClick={() => setActiveTab('decorations')}
                    className={\`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors \${activeTab === 'decorations' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}\`}
                >
                    <Sparkles size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Decor</span>
                </button>
                <button 
                    onClick={() => setActiveTab('quarters')}
                    className={\`p-4 text-left border-b border-[var(--color-border)] flex items-center gap-3 transition-colors \${activeTab === 'quarters' ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]' : 'text-white/60 hover:bg-white/5'}\`}
                >
                    <Users size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Quarters</span>
                </button>
` + targetNav;

content = content.replace(targetNav, newNav);

fs.writeFileSync('src/components/Stronghold.tsx', content);
