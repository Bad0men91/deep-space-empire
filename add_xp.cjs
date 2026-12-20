const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const xpLogic = `      await addDoc(collection(db, 'roleplay_messages'), msgData);
      
      if (activeChar.id !== 'ooc') {
        const xpGained = Math.max(1, Math.floor(sentText.length / 20));
        import('firebase/firestore').then(({ doc, updateDoc, increment }) => {
          updateDoc(doc(db, 'characters', activeChar.id), { xp: increment(xpGained) });
        });
      }
`;

content = content.replace("await addDoc(collection(db, 'roleplay_messages'), msgData);", xpLogic);
fs.writeFileSync('src/components/RoleplayChat.tsx', content);
