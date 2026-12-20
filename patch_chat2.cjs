const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const importSettings = `import { useSettings } from '../contexts/SettingsContext';\nimport CasinoGames from './CasinoGames';`;
content = content.replace("import CasinoGames from './CasinoGames';", importSettings);

const useContextHook = `  const { autoCorrectEnabled: contextAutoCorrect, aiRoleplayIntensity } = useSettings();
  
  const [messages, setMessages] = useState<RoleplayMessage[]>([]);`;
content = content.replace('  const [messages, setMessages] = useState<RoleplayMessage[]>([]);', useContextHook);


const fetchCompanionBark = `              const res = await fetch('/api/ai/companion-idle-bark', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  companionName: randomComp.name,
                  companionPersonality: randomComp.personality,
                  locationName,
                  affinity: randomComp.affinity,
                  aiRoleplayIntensity
                })`;
content = content.replace(/              const res = await fetch\('\/api\/ai\/companion-idle-bark', {\n                method: 'POST',\n                headers: \{ 'Content-Type': 'application\/json' \},\n                body: JSON.stringify\({\n                  companionName: randomComp\.name,\n                  companionPersonality: randomComp\.personality,\n                  locationName,\n                  affinity: randomComp\.affinity\n                \}\)/, fetchCompanionBark);

const fetchDescribeLocation = `      const res = await fetch('/api/ai/describe-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locationName, aiRoleplayIntensity })
      });`;
content = content.replace(/      const res = await fetch\('\/api\/ai\/describe-location', {\n        method: 'POST',\n        headers: \{ 'Content-Type': 'application\/json' \},\n        body: JSON.stringify\(\{ locationName \}\)\n      \}\);/, fetchDescribeLocation);

const fetchGenerateEvent = `      const res = await fetch('/api/ai/generate-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          locationName,
          characterName: activeChar.name,
          characterLevel: activeCharObj?.level || 1,
          characterFaction: activeCharObj?.faction,
          rpTier: activeCharObj?.rpTier || 'T-1',
          aiRoleplayIntensity
        })
      });`;
content = content.replace(/      const res = await fetch\('\/api\/ai\/generate-event', {\n        method: 'POST',\n        headers: \{ 'Content-Type': 'application\/json' \},\n        body: JSON.stringify\({\n          locationName,\n          characterName: activeChar\.name,\n          characterLevel: activeCharObj\?\.level \|\| 1,\n          characterFaction: activeCharObj\?\.faction,\n          rpTier: activeCharObj\?\.rpTier \|\| 'T-1'\n        \}\)\n      \}\);/, fetchGenerateEvent);

const fetchCompanionChat1 = `            fetch('/api/ai/companion-chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                companionName: comp.name,
                companionPersonality: comp.personality || 'Standard.',
                affinity: comp.affinity,
                status: comp.relationshipStatus,
                mood: comp.mood,
                currentActivity: comp.currentActivity,
                message: sentText,
                history: (messages || []).slice(-6).map(m => ({ sender: m.characterName, text: m.text })),
                characterName: activeChar.name,
                characterFaction: activeChar.faction,
                level: activeCharObj?.level || 1,
                rpTier: activeCharObj?.rpTier || 'T-1',
                aiRoleplayIntensity
              })`;
content = content.replace(/            fetch\('\/api\/ai\/companion-chat', {\n              method: 'POST',\n              headers: \{ 'Content-Type': 'application\/json' \},\n              body: JSON.stringify\({\n                companionName: comp\.name,\n                companionPersonality: comp\.personality \|\| 'Standard\.',\n                affinity: comp\.affinity,\n                status: comp\.relationshipStatus,\n                mood: comp\.mood,\n                currentActivity: comp\.currentActivity,\n                message: sentText,\n                history: \(messages \|\| \[\]\)\.slice\(-6\)\.map\(m => \(\{ sender: m\.characterName, text: m\.text \}\)\),\n                characterName: activeChar\.name,\n                characterFaction: activeChar\.faction,\n                level: activeCharObj\?\.level \|\| 1,\n                rpTier: activeCharObj\?\.rpTier \|\| 'T-1'\n              \}\)/, fetchCompanionChat1);

const fetchCompanionChat2 = `                fetch('/api/ai/companion-chat', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    companionName: triggerName,
                    companionPersonality: comp.droidPersonality || 'Standard.',
                    type: comp.category,
                    affinity: 50,
                    status: 'Ally',
                    message: sentText,
                    history: (messages || []).slice(-6).map(m => ({ sender: m.characterName, text: m.text })),
                    characterName: activeChar.name,
                    characterFaction: activeChar.faction,
                    level: activeCharObj?.level || 1,
                    rpTier: activeCharObj?.rpTier || 'T-1',
                    aiRoleplayIntensity
                  })`;
content = content.replace(/                fetch\('\/api\/ai\/companion-chat', {\n                  method: 'POST',\n                  headers: \{ 'Content-Type': 'application\/json' \},\n                  body: JSON.stringify\({\n                    companionName: triggerName,\n                    companionPersonality: comp\.droidPersonality \|\| 'Standard\.',\n                    type: comp\.category,\n                    affinity: 50,\n                    status: 'Ally',\n                    message: sentText,\n                    history: \(messages \|\| \[\]\)\.slice\(-6\)\.map\(m => \(\{ sender: m\.characterName, text: m\.text \}\)\),\n                    characterName: activeChar\.name,\n                    characterFaction: activeChar\.faction,\n                    level: activeCharObj\?\.level \|\| 1,\n                    rpTier: activeCharObj\?\.rpTier \|\| 'T-1'\n                  \}\)/, fetchCompanionChat2);


fs.writeFileSync('src/components/RoleplayChat.tsx', content);
