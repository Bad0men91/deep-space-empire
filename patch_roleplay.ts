import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/RoleplayChat.tsx', 'utf-8');

const anchor = `      // AI NPC Chat (fallback)`;
const newAnchor = `      // Companion Auto-Reply
      const compQ = query(collection(db, 'companions'), where('characterId', '==', activeChar.id));
      const compSnap = await getDocs(compQ);
      const companions = compSnap.docs.map(d => d.data());
      
      let companionTriggered = false;
      for (const comp of companions) {
        if (sentText.toLowerCase().includes(comp.name.toLowerCase().split(' ')[0])) {
          companionTriggered = true;
          setAiTyping(true);
          fetch('/api/ai/companion-chat', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({
               message: sentText,
               characterName: activeChar.name,
               companionName: comp.name,
               personality: comp.personality,
               affinity: comp.affinity,
               status: comp.relationshipStatus
             })
           }).then(res => res.json()).then(async data => {
             if (data.reply) {
                await addDoc(collection(db, 'roleplay_messages'), {
                  locationId,
                  userId: 'system-ai',
                  characterId: comp.id,
                  characterName: comp.name,
                  characterImageUrl: comp.avatarUrl || '',
                  characterFaction: 'Companion',
                  text: data.reply,
                  createdAt: Date.now()
                });
             }
           }).finally(() => setAiTyping(false));
          break; // Only trigger one companion
        }
      }

      if (companionTriggered) return;

      // AI NPC Chat (fallback)`;

content = content.replace(anchor, newAnchor);
writeFileSync('src/components/RoleplayChat.tsx', content);
