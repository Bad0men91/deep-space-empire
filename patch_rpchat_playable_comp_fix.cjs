const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const target = `      // Also fetch companions with affinity >= 70
      try {
        if (chars.length > 0) {
           const compQ = query(collection(db, 'companions'), where('characterId', '==', chars[0].id), where('affinity', '>=', 70));
           const compSnap = await getDocs(compQ);
           const companions = compSnap.docs.map(d => {
             const data = d.data();
             return {
                id: d.id,
                name: data.name + ' (Companion)',
                faction: data.role || 'Companion',
                imageUrl: data.avatarUrl || '',
                level: 1,
                rpTier: 'T-1',
                userId: auth.currentUser!.uid
             } as Character;
           });
           allPlayable = [...allPlayable, ...companions];
        }
      } catch (err) {
        console.error("Error loading companions for chat", err);
      }`;

const replacement = `      // Also fetch companions with affinity >= 70
      try {
        if (chars.length > 0) {
           const charIds = chars.map(c => c.id);
           const compQ = query(collection(db, 'companions'), where('characterId', 'in', charIds), where('affinity', '>=', 70));
           const compSnap = await getDocs(compQ);
           const companions = compSnap.docs.map(d => {
             const data = d.data();
             return {
                id: d.id,
                name: data.name + ' (Companion)',
                faction: data.role || 'Companion',
                imageUrl: data.avatarUrl || '',
                level: 1,
                rpTier: 'T-1',
                userId: auth.currentUser!.uid
             } as Character;
           });
           allPlayable = [...allPlayable, ...companions];
        }
      } catch (err) {
        console.error("Error loading companions for chat", err);
      }`;

content = content.replace(target, replacement);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
