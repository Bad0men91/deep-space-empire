const fs = require('fs');
let code = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

code = code.replace(
  "const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization'>('roleplay');",
  "const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization' | 'logs' | 'crew'>('roleplay');\n  const [shipLogs, setShipLogs] = useState<any[]>([]);\n  const [newLog, setNewLog] = useState('');\n  const [crewChat, setCrewChat] = useState<{sender: string, text: string}[]>([{sender: 'AI Crew', text: 'Ready for your orders, Captain.'}]);\n  const [crewInput, setCrewInput] = useState('');"
);

// Import icons
code = code.replace(
  "import { ChevronLeft, Wrench, Settings, MessageSquare, Package, PaintBucket } from 'lucide-react';",
  "import { ChevronLeft, Wrench, Settings, MessageSquare, Package, PaintBucket, Book, Users, Send } from 'lucide-react';"
);

// Add Tab Buttons
const buttonsReplacement = `
            {isOwner && (
              <button 
                onClick={() => setActiveTab('logs')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${
                  activeTab === 'logs' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#34d399] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }\`}
              >
                <Book size={14} className="inline mr-2" /> Logs
              </button>
            )}
            
            {isOwner && (
              <button 
                onClick={() => setActiveTab('crew')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${
                  activeTab === 'crew' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#a78bfa] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }\`}
              >
                <Users size={14} className="inline mr-2" /> AI Crew
              </button>
            )}
`;

code = code.replace(
  "          </div>\n        </div>\n\n        {activeTab === 'customization'",
  buttonsReplacement + "          </div>\n        </div>\n\n        {activeTab === 'customization'"
);

fs.writeFileSync('src/components/ShipManager.tsx', code);
