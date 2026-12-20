const fs = require('fs');
let code = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

// Just declare `rep` before it's used in these scopes
code = code.replace(/const isSpecialScene = msg\.type === 'scene';/g, "const isSpecialScene = msg.type === 'scene';\n            const rep = { reputationTitle: 'Spacer', level: 1, tier: 'T-1', auraTheme: { bg: 'bg-gray-800', border: 'border-gray-700', text: 'text-gray-300', icon: '👤' } };");

code = code.replace(/const charObj = myCharacters\.find\(c => c\.id === activeTransmittingChar\.id\);/g, "const charObj = myCharacters.find(c => c.id === activeTransmittingChar.id);\n              const rep = { reputationTitle: 'Spacer', level: 1, tier: 'T-1', auraTheme: { bg: 'bg-gray-800', border: 'border-gray-700', text: 'text-gray-300', icon: '👤' } };");

fs.writeFileSync('src/components/RoleplayChat.tsx', code);
