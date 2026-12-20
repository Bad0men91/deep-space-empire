import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/RoleplayChat.tsx', 'utf-8');

const hookAnchor = `      setNewMessage('');
      
      // Companion Auto-Reply`;
const newHookAnchor = `      setNewMessage('');
      
      // Stat update
      try {
        const charRef = doc(db, 'characters', activeChar.id);
        const snap = await getDoc(charRef);
        if (snap.exists()) {
          const currentStats = snap.data().stats || {};
          await updateDoc(charRef, {
            'stats.rpMessages': (currentStats.rpMessages || 0) + 1
          });
        }
      } catch(e) {}

      // Companion Auto-Reply`;

content = content.replace(hookAnchor, newHookAnchor);
writeFileSync('src/components/RoleplayChat.tsx', content);
