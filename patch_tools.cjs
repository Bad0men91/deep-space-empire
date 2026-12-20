const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const polishReplace = `      const res = await fetch('/api/ai/rp-polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: inputText,
          characterName: activeChar.name,
          aiRoleplayIntensity
        })
      });`;
content = content.replace(/      const res = await fetch\('\/api\/ai\/rp-polish', {\n        method: 'POST',\n        headers: \{ 'Content-Type': 'application\/json' \},\n        body: JSON.stringify\(\{ \n          text: inputText,\n          characterName: activeChar\.name\n        \}\)\n      \}\);/, polishReplace);

const styleReplace = `      const res = await fetch('/api/ai/rp-style', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: inputText,
          characterName: activeChar.name,
          characterFaction: activeCharObj?.faction,
          style: currentStyle,
          aiRoleplayIntensity
        })
      });`;
content = content.replace(/      const res = await fetch\('\/api\/ai\/rp-style', {\n        method: 'POST',\n        headers: \{ 'Content-Type': 'application\/json' \},\n        body: JSON.stringify\(\{ \n          text: inputText,\n          characterName: activeChar\.name,\n          characterFaction: activeCharObj\?\.faction,\n          style: currentStyle\n        \}\)\n      \}\);/, styleReplace);

const ideasReplace = `      const res = await fetch('/api/ai/rp-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationName,
          characterName: activeChar.name,
          characterFaction: activeCharObj?.faction,
          level: activeCharObj?.level || 1,
          rpTier: activeCharObj?.rpTier || 'T-1',
          aiRoleplayIntensity
        })
      });`;
content = content.replace(/      const res = await fetch\('\/api\/ai\/rp-ideas', {\n        method: 'POST',\n        headers: \{ 'Content-Type': 'application\/json' \},\n        body: JSON.stringify\({\n          locationName,\n          characterName: activeChar\.name,\n          characterFaction: activeCharObj\?\.faction,\n          level: activeCharObj\?\.level \|\| 1,\n          rpTier: activeCharObj\?\.rpTier \|\| 'T-1'\n        \}\)\n      \}\);/, ideasReplace);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
