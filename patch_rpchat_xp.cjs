const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const target = `            if (activeChar.id !== 'ooc') {
        const xpGained = Math.max(1, Math.floor(sentText.length / 20));
        import('firebase/firestore').then(({ doc, updateDoc, increment }) => {
          updateDoc(doc(db, 'characters', activeChar.id), { xp: increment(xpGained) });
        });
      }`;

const replacement = `            if (activeChar.id !== 'ooc' && !activeChar.isCompanion) {
        const xpGained = Math.max(1, Math.floor(sentText.length / 20));
        import('firebase/firestore').then(({ doc, updateDoc, increment }) => {
          updateDoc(doc(db, 'characters', activeChar.id), { xp: increment(xpGained) });
        });
      }`;

content = content.replace(target, replacement);

const targetMapping = `                id: d.id,
                name: data.name + ' (Companion)',
                faction: data.role || 'Companion',
                imageUrl: data.avatarUrl || '',
                level: 1,
                rpTier: 'T-1',
                userId: auth.currentUser!.uid`;

const replacementMapping = `                id: d.id,
                name: data.name + ' (Companion)',
                faction: data.role || 'Companion',
                imageUrl: data.avatarUrl || '',
                level: 1,
                rpTier: 'T-1',
                userId: auth.currentUser!.uid,
                isCompanion: true`;

content = content.replace(targetMapping, replacementMapping);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
