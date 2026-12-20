const fs = require('fs');
let code = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

code = code.replace(
  "const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay'>('roleplay');",
  "const [activeTab, setActiveTab] = useState<'engineering' | 'roleplay' | 'customization'>('roleplay');\n  const [customName, setCustomName] = useState('');\n  const [customColor, setCustomColor] = useState('');"
);

code = code.replace(
  "setShip(shipData);",
  "setShip(shipData);\n        setCustomName(shipData.name);\n        setCustomColor(shipData.color || '#e5e7eb');"
);

const customizationTabBtn = `
            {isOwner && (
              <button 
                onClick={() => setActiveTab('customization')}
                className={\`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border \${
                  activeTab === 'customization' 
                    ? 'bg-[#0b141e]/80 backdrop-blur-sm text-[#0ea5e9] border-[var(--color-border)]' 
                    : 'bg-transparent text-[var(--color-primary-muted)] border-transparent opacity-60 hover:opacity-100 hover:border-[var(--color-border)]'
                }\`}
              >
                <PaintBucket size={14} className="inline mr-2" /> Paint & Mod
              </button>
            )}
`;

code = code.replace(
  "</div>\n        </div>\n\n        {activeTab === 'roleplay'",
  customizationTabBtn + "          </div>\n        </div>\n\n        {activeTab === 'roleplay'"
);

const handleSaveCustomization = `
  const handleSaveCustomization = async () => {
    if (!ship || !auth.currentUser) return;
    try {
      const db = getDb();
      await updateDoc(doc(db, 'ships', ship.id), {
        name: customName,
        color: customColor
      });
      setShip({...ship, name: customName, color: customColor});
      alert('Ship customized successfully.');
    } catch(e) {
      console.error(e);
      alert('Failed to save customization.');
    }
  };
`;

code = code.replace(
  "const handleEquip = async (part: InventoryItem, slot: string) => {",
  handleSaveCustomization + "\n  const handleEquip = async (part: InventoryItem, slot: string) => {"
);

const customizationTabContent = `
        {activeTab === 'customization' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[var(--color-border)] max-w-lg mx-auto mt-4">
            <h3 className="text-sm font-bold text-[#0ea5e9] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
              <PaintBucket size={16} /> Cosmetic Modifications
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-2">Ship Designation</label>
                <input 
                  type="text"
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white p-3 font-mono focus:border-[#0ea5e9] focus:outline-none transition-colors"
                />
              </div>
              
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-2">Hull Paint Finish</label>
                <div className="flex gap-4 items-center">
                  <input 
                    type="color"
                    value={customColor}
                    onChange={e => setCustomColor(e.target.value)}
                    className="w-16 h-16 bg-transparent border-0 p-0 cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="h-12 w-full border border-[var(--color-border)]" style={{ backgroundColor: customColor }} />
                    <div className="text-[10px] text-center mt-1 font-mono">{customColor}</div>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={handleSaveCustomization}
                className="w-full bg-[var(--color-bg-deep)] border border-[#0ea5e9] text-[#0ea5e9] hover:bg-[#0ea5e9] hover:text-black transition-colors py-3 uppercase tracking-widest font-bold text-xs mt-4"
              >
                Apply Modifications
              </button>
            </div>
          </div>
        ) : activeTab === 'roleplay' ? (`

code = code.replace(
  "{activeTab === 'roleplay' ? (",
  customizationTabContent
);

// We need to match the added paren
code = code.replace(
  "</div>\n        )}",
  "</div>\n        )}"
);


fs.writeFileSync('src/components/ShipManager.tsx', code);
