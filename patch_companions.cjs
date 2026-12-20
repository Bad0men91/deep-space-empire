const fs = require('fs');
let content = fs.readFileSync('src/components/Companions.tsx', 'utf8');

// Add useNavigate import
content = content.replace("import { useSettings } from '../contexts/SettingsContext';", "import { useSettings } from '../contexts/SettingsContext';\nimport { useNavigate } from 'react-router-dom';");

// Add useNavigate hook inside the component
content = content.replace("export default function Companions() {\n  const { activeCharacter, updateCharacter } = useCharacter();", "export default function Companions() {\n  const { activeCharacter, updateCharacter } = useCharacter();\n  const navigate = useNavigate();");

// Add the "Invite to Stronghold" button
const targetButtonArea = `<button 
                  onClick={() => setShowLoyaltyMission(true)}
                  className={\`p-2 border transition-colors flex items-center gap-1 \${activeCompanion.affinity >= 80 ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black shadow-[0_0_15px_var(--color-primary)]' : 'border-[var(--color-border)] bg-[var(--color-bg-main)] text-white/30 cursor-not-allowed'}\`}
                  title={activeCompanion.affinity >= 80 ? "Start Loyalty Mission" : "Requires 80+ Affinity for Loyalty Mission"}
                >
                  <Sparkles size={16} />
                </button>`;

const newButtons = `<button 
                  onClick={() => setShowLoyaltyMission(true)}
                  className={\`p-2 border transition-colors flex items-center gap-1 \${activeCompanion.affinity >= 80 ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black shadow-[0_0_15px_var(--color-primary)]' : 'border-[var(--color-border)] bg-[var(--color-bg-main)] text-white/30 cursor-not-allowed'}\`}
                  title={activeCompanion.affinity >= 80 ? "Start Loyalty Mission" : "Requires 80+ Affinity for Loyalty Mission"}
                >
                  <Sparkles size={16} />
                </button>
                <button 
                  onClick={() => { if (activeCompanion.affinity >= 80) navigate('/strongholds'); }}
                  className={\`p-2 border transition-colors flex items-center gap-1 \${activeCompanion.affinity >= 80 ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-cyan-400 hover:bg-[var(--color-primary)] hover:text-black shadow-[0_0_15px_rgba(34,211,238,0.5)]' : 'border-[var(--color-border)] bg-[var(--color-bg-main)] text-white/30 cursor-not-allowed'}\`}
                  title={activeCompanion.affinity >= 80 ? "Invite to Stronghold Quarters" : "Requires 80+ Affinity to Invite to Stronghold"}
                >
                  <Home size={16} />
                </button>`;

content = content.replace(targetButtonArea, newButtons);

// Make sure Home icon is imported
if (!content.includes('Home,')) {
    content = content.replace('Heart,', 'Heart, Home,');
}

fs.writeFileSync('src/components/Companions.tsx', content);
