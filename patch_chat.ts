import { readFileSync, writeFileSync } from 'fs';

let content = readFileSync('src/components/RoleplayChat.tsx', 'utf-8');

const oldHandleSend = `    try {
      const msgData = {
        locationId,
        userId: auth.currentUser.uid,
        characterId: activeChar.id,
        characterName: activeChar.name,
        characterImageUrl: activeChar.imageUrl || '',
        characterFaction: activeChar.faction,
        text: inputText.trim(),
        createdAt: Date.now()
      };
      
      const sentText = inputText.trim();
      setInputText('');
            await addDoc(collection(db, 'roleplay_messages'), msgData);`;

const newHandleSend = `    try {
      let sentText = inputText.trim();
      setInputText('');
      
      let type = 'standard';
      
      if (sentText.startsWith('/me ')) {
        type = 'action';
        sentText = sentText.substring(4);
      } else if (sentText.startsWith('/roll')) {
        type = 'roll';
        const parts = sentText.split(' ');
        let max = 20;
        let count = 1;
        if (parts[1]) {
           const match = parts[1].toLowerCase().match(/^(\\d+)d(\\d+)$/);
           if (match) {
             count = Math.min(10, parseInt(match[1]));
             max = parseInt(match[2]);
           } else {
             const m2 = parts[1].match(/^d(\\d+)$/);
             if (m2) max = parseInt(m2[1]);
             else max = parseInt(parts[1]) || 20;
           }
        }
        let results = [];
        let total = 0;
        for (let i = 0; i < count; i++) {
           const r = Math.floor(Math.random() * max) + 1;
           results.push(r);
           total += r;
        }
        const strResults = count > 1 ? \`[\${results.join(', ')}] = \${total}\` : \`\${total}\`;
        sentText = \`rolled a d\${max}: \${strResults}\`;
      } else if (sentText.startsWith('/scene ') && isAdmin) {
        type = 'scene';
        sentText = sentText.substring(7);
      }

      const msgData = {
        locationId,
        userId: auth.currentUser.uid,
        characterId: activeChar.id,
        characterName: activeChar.name,
        characterImageUrl: activeChar.imageUrl || '',
        characterFaction: activeChar.faction,
        text: sentText,
        type: type, // 'standard', 'action', 'roll', 'scene'
        createdAt: Date.now()
      };
      
      await addDoc(collection(db, 'roleplay_messages'), msgData);`;

content = content.replace(oldHandleSend, newHandleSend);
writeFileSync('src/components/RoleplayChat.tsx', content);
