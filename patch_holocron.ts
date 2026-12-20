import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/HolocronVault.tsx', 'utf-8');

const importAnchor = `import { useSettings } from '../contexts/SettingsContext';`;
const newImportAnchor = `import { useSettings } from '../contexts/SettingsContext';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { doc, getDoc, updateDoc, increment, arrayUnion } from 'firebase/firestore';`;
content = content.replace(importAnchor, newImportAnchor);

const topAnchor = `export default function HolocronVault() {
  const [alignment, setAlignment] = useState<'light'|'dark'>('light');`;
const newTopAnchor = `export default function HolocronVault() {
  const { activeCharacter } = useCharacter();
  const [alignment, setAlignment] = useState<'light'|'dark'>('light');`;
content = content.replace(topAnchor, newTopAnchor);

const functionsAnchor = `  const askHolocron = async (e: React.FormEvent) => {`;
const newFunctionsAnchor = `
  const FORCE_POWERS = [
    { id: 'jedi_mind_trick', name: 'Jedi Mind Trick', side: 'light', desc: '10% discount across the Galactic Store.', cost: 50000 },
    { id: 'precognition', name: 'Precognition', side: 'light', desc: 'Grants +2 attempts in the Slicing Minigame.', cost: 75000 },
    { id: 'sith_intimidation', name: 'Sith Intimidation', side: 'dark', desc: 'Higher payouts when completing Syndicate Operations.', cost: 50000 },
    { id: 'force_choke', name: 'Force Choke', side: 'dark', desc: 'Ignore 1 Imperial Blockade evasion failure.', cost: 75000 }
  ];

  const handleUnlockPower = async (powerId: string, cost: number) => {
    if (!activeCharacter) return alert("Select a character first.");
    const db = getDb();
    const charRef = doc(db, 'characters', activeCharacter.id);
    const snap = await getDoc(charRef);
    if (!snap.exists()) return;
    
    const credits = snap.data().credits || 0;
    if (credits < cost) return alert("Insufficient credits to unlock this ancient knowledge.");
    if (snap.data().perks?.includes(powerId)) return alert("You already possess this knowledge.");

    await updateDoc(charRef, {
      credits: increment(-cost),
      perks: arrayUnion(powerId)
    });
    alert("Knowledge unlocked.");
  };

  const askHolocron = async (e: React.FormEvent) => {`;
content = content.replace(functionsAnchor, newFunctionsAnchor);

const viewAnchor = `      <div className="flex-1 grid md:grid-cols-2 gap-8 items-center mb-8">
        
        {/* 3D Holocron Render */}`;

const newViewAnchor = `      <div className="grid md:grid-cols-3 gap-8 mb-8">
        
        {/* Force Powers Shop */}
        <div className="md:col-span-1 flex flex-col gap-4">
          <h2 className="text-xl font-bold uppercase tracking-widest" style={{ color: alignment === 'light' ? '#22d3ee' : '#ef4444' }}>
            Ancient Knowledge
          </h2>
          {FORCE_POWERS.filter(p => p.side === alignment).map(power => {
            const hasPower = activeCharacter?.perks?.includes(power.id);
            return (
              <div key={power.id} className="glass-panel border p-4 flex flex-col gap-2" style={{ borderColor: alignment === 'light' ? 'rgba(34,211,238,0.3)' : 'rgba(239,68,68,0.3)' }}>
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-white uppercase tracking-wider text-sm">{power.name}</h3>
                  <span className="text-[10px] font-mono opacity-80">{power.cost} ‡</span>
                </div>
                <p className="text-xs opacity-70 mb-2">{power.desc}</p>
                <button 
                  onClick={() => handleUnlockPower(power.id, power.cost)}
                  disabled={hasPower || !activeCharacter}
                  className="w-full py-2 text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                  style={{ 
                    backgroundColor: hasPower ? 'transparent' : (alignment === 'light' ? 'rgba(34,211,238,0.2)' : 'rgba(239,68,68,0.2)'),
                    color: alignment === 'light' ? '#22d3ee' : '#ef4444',
                    border: '1px solid',
                    borderColor: alignment === 'light' ? '#22d3ee' : '#ef4444'
                  }}
                >
                  {hasPower ? 'Mastered' : 'Unlock'}
                </button>
              </div>
            );
          })}
        </div>
        
        <div className="md:col-span-2 grid md:grid-cols-2 gap-8 items-center">
        {/* 3D Holocron Render */}`;
content = content.replace(viewAnchor, newViewAnchor);

const endDivAnchor = `      </div>
    </div>
  );`;

const newEndDivAnchor = `        </div>
      </div>
    </div>
  );`;
content = content.replace(endDivAnchor, newEndDivAnchor);


writeFileSync('src/components/HolocronVault.tsx', content);
