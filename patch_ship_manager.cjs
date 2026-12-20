const fs = require('fs');
let content = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

// Add import
const importTarget = `import RoleplayChat from './RoleplayChat';`;
const importReplacement = `import RoleplayChat from './RoleplayChat';\nimport StarshipInterior from './StarshipInterior';`;
content = content.replace(importTarget, importReplacement);

// Add 'interior' to activeTab type
const tabTarget = `const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization' | 'logs' | 'crew' | 'combat' | 'hangar' | 'quarters' | 'systems'>('systems');`;
const tabReplacement = `const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization' | 'logs' | 'crew' | 'combat' | 'hangar' | 'quarters' | 'systems' | 'interior'>('systems');`;
content = content.replace(tabTarget, tabReplacement);

// Add tab button
const buttonTarget = `            {isOwner && (
              <button 
                onClick={() => setActiveTab('quarters')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${
                  activeTab === 'quarters' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#10b981] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }\`}
              >
                <Package size={14} className="inline mr-2" /> Quarters
              </button>
            )}`;
const buttonReplacement = `            {isOwner && (
              <button 
                onClick={() => setActiveTab('quarters')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${
                  activeTab === 'quarters' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#10b981] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }\`}
              >
                <Package size={14} className="inline mr-2" /> Quarters
              </button>
            )}
            {isOwner && (
              <button 
                onClick={() => setActiveTab('interior')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${
                  activeTab === 'interior' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-cyan-500 border-cyan-500' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }\`}
              >
                <Users size={14} className="inline mr-2" /> Bridge
              </button>
            )}`;
content = content.replace(buttonTarget, buttonReplacement);

// Render the new tab
const renderTarget = `        ) : activeTab === 'quarters' ? (`;
const renderReplacement = `        ) : activeTab === 'interior' ? (
          <StarshipInterior ship={ship} />
        ) : activeTab === 'quarters' ? (`;
content = content.replace(renderTarget, renderReplacement);

fs.writeFileSync('src/components/ShipManager.tsx', content);
