const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const target = `      // COMPANION AI CHECK
      if (activeChar.id !== 'ooc') {`;

const replacement = `      // COMPANION AI CHECK
      if (activeChar.id !== 'ooc' && !activeChar.isCompanion) {`;

content = content.replace(target, replacement);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
