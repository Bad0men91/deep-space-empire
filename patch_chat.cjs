const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

content = content.replace(
  "{(rep.fearIndex >= 70 || rep.respectIndex >= 90) && msg.characterId !== 'ooc' && (",
  "{(rep.fearIndex >= 70 || rep.respectIndex >= 90) && msg.characterId !== 'ooc' && !locationId.startsWith('stronghold_') && !msg.isIdleBark && ("
);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
