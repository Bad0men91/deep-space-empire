const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const splitStr = '      // COMPANION AI CHECK';
const parts = content.split(splitStr);

const bottomPart = parts[1];
const splitBottom = bottomPart.split('        }\n      }\n');

const replacement = `      // COMPANION AI CHECK
      if (activeChar.id !== 'ooc' && !activeChar.isCompanion) {
        const recentCharIds = Array.from(new Set(
          messages.slice(-20).map(m => m.characterId).filter(id => id && id !== 'ooc' && !id.startsWith('system_'))
        ));
        if (!recentCharIds.includes(activeChar.id)) {
          recentCharIds.push(activeChar.id);
        }
        
        const batchIds = recentCharIds.slice(-10);

        let allCompanions = [];
        let legacyComps = [];
        
        if (batchIds.length > 0) {
          import('firebase/firestore').then(async ({ query, collection, where, getDocs }) => {
            try {
              const compQ = query(collection(db, 'companions'), where('characterId', 'in', batchIds));
              const compSnap = await getDocs(compQ);
              allCompanions = compSnap.docs.map(d => ({id: d.id, ...d.data()}));
              
              const invQ = query(collection(db, 'inventory'), where('characterId', 'in', batchIds), where('category', 'in', ['droids', 'mercenaries']));
              const invSnap = await getDocs(invQ);
              legacyComps = invSnap.docs.map(d => ({id: d.id, ...d.data()}));
              
              let aiTriggered = false;
              for (const comp of allCompanions) {
                const triggerName = comp.name.split(' ')[0];
                if (triggerName && sentText.toLowerCase().includes(triggerName.toLowerCase())) {
                  setAiTyping(true);
                  aiTriggered = true;
                  
                  const ownerMsg = messages.find(m => m.characterId === comp.characterId);
                  const ownerName = ownerMsg ? ownerMsg.characterName : (myCharacters.find(c => c.id === comp.characterId)?.name || 'Their Master');

                  fetch('/api/ai/companion-chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      companionName: comp.name,
                      companionPersonality: comp.personality || 'Standard.',
                      aiRoleplayIntensity,
                      type: 'companion',
                      message: sentText,
                      playerCharacter: activeChar.name,
                      speakerId: activeChar.id,
                      ownerId: comp.characterId,
                      ownerName: ownerName,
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
                for (const comp of legacyComps) {
                   const triggerName = comp.droidName || (comp.category === 'mercenaries' ? comp.name.split(' ')[0] : null);
                   if (triggerName && sentText.toLowerCase().includes(triggerName.toLowerCase())) {
                      setAiTyping(true);
                      
                      const ownerMsg = messages.find(m => m.characterId === comp.characterId);
                      const ownerName = ownerMsg ? ownerMsg.characterName : (myCharacters.find(c => c.id === comp.characterId)?.name || 'Their Master');

                      fetch('/api/ai/companion-chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          companionName: triggerName,
                          companionPersonality: comp.droidPersonality || 'Standard.',
                          aiRoleplayIntensity,
                          type: comp.category,
                          price: comp.price || 0,
                          message: sentText,
                          playerCharacter: activeChar.name,
                          speakerId: activeChar.id,
                          ownerId: comp.characterId,
                          ownerName: ownerName,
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
            } catch(e) { console.error("Companion check failed:", e); }
          });
        }
      }`;

let remaining = splitBottom.slice(1).join('        }\n      }\n');
fs.writeFileSync('src/components/RoleplayChat.tsx', parts[0] + replacement + '\n' + remaining);
