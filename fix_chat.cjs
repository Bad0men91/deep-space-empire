const fs = require('fs');

let chat = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');
chat = chat.replace(/const interval = setInterval\(async \(\) => \{[\s\S]*?\}, 45000\);/g, '/* Idle Barks Disabled */');
chat = chat.replace(/const wildInterval = setInterval\(async \(\) => \{[\s\S]*?\}, 90000\);/g, '/* Wild Fauna Disabled */');
chat = chat.replace(/clearInterval\(interval\);/g, '');
chat = chat.replace(/clearInterval\(wildInterval\);/g, '');
fs.writeFileSync('src/components/RoleplayChat.tsx', chat);
