const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

// replace body: JSON.stringify({ ... }) with body: JSON.stringify({ ... , aiRoleplayIntensity })
content = content.replace(
  /body: JSON\.stringify\(\{\n\s*location: locationName\s*\}\)/g, 
  "body: JSON.stringify({ location: locationName, aiRoleplayIntensity })"
);

content = content.replace(
  /body: JSON\.stringify\(\{\n\s*location: locationName,\s*atmosphere\s*\}\)/g, 
  "body: JSON.stringify({ location: locationName, atmosphere, aiRoleplayIntensity })"
);

content = content.replace(
  /characterName: activeChar \? activeChar\.name : 'Traveler'\n\s*\}\)/g, 
  "characterName: activeChar ? activeChar.name : 'Traveler',\n          aiRoleplayIntensity\n        })"
);

content = content.replace(
  /style: styleKey,\n\s*characterName: activeChar \? activeChar\.name : 'Traveler'\n\s*\}\)/g, 
  "style: styleKey,\n          characterName: activeChar ? activeChar.name : 'Traveler',\n          aiRoleplayIntensity\n        })"
);

content = content.replace(
  /companionPersonality: comp\.personality \|\| 'Standard\.',/g, 
  "companionPersonality: comp.personality || 'Standard.',\n                aiRoleplayIntensity,"
);

content = content.replace(
  /companionPersonality: comp\.droidPersonality \|\| 'Standard\.',/g, 
  "companionPersonality: comp.droidPersonality || 'Standard.',\n                    aiRoleplayIntensity,"
);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
