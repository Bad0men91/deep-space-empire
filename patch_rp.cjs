const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

content = content.replace('} as Character;', '} as unknown as Character;');

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
