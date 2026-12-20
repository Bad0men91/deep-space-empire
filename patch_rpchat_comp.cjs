const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const target = `      // COMPANION AI CHECK (Droids & Mercenaries)
      if (activeChar.id !== 'ooc') {
        const invQ = query(collection(db, 'inventory'), where('characterId', '==', activeChar.id), where('category', 'in', ['droids', 'mercenaries']));
        const invSnap = await getDocs(invQ);
        const companions = invSnap.docs.map(d => ({id: d.id, ...d.data()} as any));
        
        for (const comp of companions) {
          const triggerName = comp.droidName || (comp.category === 'mercenaries' ? comp.name.split(' ')[0] : null);
          if (triggerName && sentText.toLowerCase().includes(triggerName.toLowerCase())) {
            setAiTyping(true);
            fetch('/api/ai/companion-chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                companionName: triggerName,
                companionPersonality: comp.droidPersonality || 'Standard.',
                type: comp.category,
                price: comp.price || 0,
                message: sentText,
                playerCharacter: activeChar.name,
                characterFaction: activeChar.faction,
                level: activeChar.level,
                rpTier: activeChar.rpTier
              })
            }).then(res => res.json()).then(async data => {
              if (data.reply) {
                await addDoc(collection(db, 'roleplay_messages'), {
                  locationId,
                  userId: 'system-ai',
                  characterId: 'system_comp_' + comp.id,
                  characterName: triggerName,
                  characterFaction: comp.category === 'droids' ? 'Droid Companion' : 'Hired Mercenary',
                  text: data.reply,
                  createdAt: Date.now(),
                  avatarUrl: comp.droidImageUrl || comp.imageUrl || ''
                });
              }
              setAiTyping(false);
            }).catch(() => setAiTyping(false));
            break;
          }
        }
      }`;

const replacement = `      // COMPANION AI CHECK
      if (activeChar.id !== 'ooc') {
        const compQ = query(collection(db, 'companions'), where('characterId', '==', activeChar.id), where('affinity', '>=', 70));
        const compSnap = await getDocs(compQ);
        const newCompanions = compSnap.docs.map(d => ({id: d.id, ...d.data()} as Companion));
        
        // Also check legacy inventory droids/mercenaries just in case
        const invQ = query(collection(db, 'inventory'), where('characterId', '==', activeChar.id), where('category', 'in', ['droids', 'mercenaries']));
        const invSnap = await getDocs(invQ);
        const legacyCompanions = invSnap.docs.map(d => ({id: d.id, ...d.data()} as any));

        let aiTriggered = false;

        for (const comp of newCompanions) {
          const triggerName = comp.name.split(' ')[0]; // First name
          if (triggerName && sentText.toLowerCase().includes(triggerName.toLowerCase())) {
            setAiTyping(true);
            aiTriggered = true;
            fetch('/api/ai/companion-chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                companionName: comp.name,
                companionPersonality: comp.personality || 'Standard.',
                type: 'companion',
                message: sentText,
                playerCharacter: activeChar.name,
                characterFaction: activeChar.faction,
                level: activeChar.level,
                rpTier: activeChar.rpTier
              })
            }).then(res => res.json()).then(async data => {
              if (data.reply) {
                await addDoc(collection(db, 'roleplay_messages'), {
                  locationId,
                  userId: 'system-ai',
                  characterId: 'system_comp_' + comp.id,
                  characterName: comp.name,
                  characterFaction: comp.role || 'Companion',
                  text: data.reply,
                  createdAt: Date.now(),
                  avatarUrl: comp.avatarUrl || ''
                });
              }
              setAiTyping(false);
            }).catch(() => setAiTyping(false));
            break;
          }
        }

        if (!aiTriggered) {
          for (const comp of legacyCompanions) {
             const triggerName = comp.droidName || (comp.category === 'mercenaries' ? comp.name.split(' ')[0] : null);
             if (triggerName && sentText.toLowerCase().includes(triggerName.toLowerCase())) {
                setAiTyping(true);
                fetch('/api/ai/companion-chat', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    companionName: triggerName,
                    companionPersonality: comp.droidPersonality || 'Standard.',
                    type: comp.category,
                    price: comp.price || 0,
                    message: sentText,
                    playerCharacter: activeChar.name,
                    characterFaction: activeChar.faction,
                    level: activeChar.level,
                    rpTier: activeChar.rpTier
                  })
                }).then(res => res.json()).then(async data => {
                  if (data.reply) {
                    await addDoc(collection(db, 'roleplay_messages'), {
                      locationId,
                      userId: 'system-ai',
                      characterId: 'system_comp_' + comp.id,
                      characterName: triggerName,
                      characterFaction: comp.category === 'droids' ? 'Droid Companion' : 'Hired Mercenary',
                      text: data.reply,
                      createdAt: Date.now(),
                      avatarUrl: comp.droidImageUrl || comp.imageUrl || ''
                    });
                  }
                  setAiTyping(false);
                }).catch(() => setAiTyping(false));
                break;
             }
          }
        }
      }`;

content = content.replace(target, replacement);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
