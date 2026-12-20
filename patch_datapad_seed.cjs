const fs = require('fs');
let content = fs.readFileSync('src/components/CaptainsDatapad.tsx', 'utf8');

// Add import
const importTarget = `import { playTerminalSfx } from '../lib/terminalAudio';`;
const importReplacement = `import { playTerminalSfx } from '../lib/terminalAudio';\nimport { FOUNDATIONAL_LORE } from '../lib/loreData';`;
content = content.replace(importTarget, importReplacement);

const seedTarget = `            {datacrons.length === 0 && (
              <div className="text-xs text-yellow-500/80 italic">No datacrons unlocked yet.</div>
            )}`;
const seedReplacement = `            {datacrons.length === 0 && (
              <button 
                onClick={async () => {
                  if (!activeCharacter) return;
                  try {
                    const db = getDb();
                    for (const lore of FOUNDATIONAL_LORE) {
                      await addDoc(collection(db, 'datacrons'), {
                        characterId: activeCharacter.id,
                        title: lore.title,
                        content: lore.content,
                        type: lore.type,
                        unlocked: true,
                        createdAt: Date.now()
                      });
                    }
                  } catch (e) { console.error("Error decrypting archives", e); }
                }}
                className="text-[10px] bg-cyan-500/20 text-cyan-400 px-3 py-1 border border-cyan-500/30 hover:bg-cyan-500 hover:text-black transition-colors uppercase tracking-widest font-bold"
              >
                Decrypt Foundational Archives
              </button>
            )}`;
content = content.replace(seedTarget, seedReplacement);

fs.writeFileSync('src/components/CaptainsDatapad.tsx', content);
