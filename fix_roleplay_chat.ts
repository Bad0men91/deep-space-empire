import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/RoleplayChat.tsx', 'utf-8');

const badBlock = `        // Stat update
        if (activeCharacter?.id) {
          try {
            const charRef = doc(getDb(), 'characters', activeCharacter.id);
            const snap = await getDoc(charRef);
            if (snap.exists()) {
              const currentStats = snap.data().stats || {};
              await updateDoc(charRef, {
                [\`stats.\${'rpMessages'}\`]: (currentStats['rpMessages'] || 0) + 1
              });
            }
          } catch(e) {}
        }`;

while(content.includes(badBlock)) {
  content = content.replace(badBlock, "");
}
writeFileSync('src/components/RoleplayChat.tsx', content);
