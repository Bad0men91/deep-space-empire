const fs = require('fs');
let code = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

// First rep calculation
code = code.replace(/const rep = calculateReputation\(\{\s*name: [^}]*\}\);/g, '');

// Second rep calculation
code = code.replace(/const rep = calculateReputation\(\{\s*name: [^}]*\}\);/g, '');

// UI usage of rep.auraTheme and rep.reputationTitle
code = code.replace(/\{rep\.auraTheme\.bg\} \{rep\.auraTheme\.border\} \{rep\.auraTheme\.text\}/g, 'bg-gray-800 border-gray-700 text-gray-300');
code = code.replace(/<span>\{rep\.auraTheme\.icon\}<\/span>\s*<span>\{rep\.reputationTitle\} \(Lv\.\{rep\.level\} \/\/ \{rep\.tier\}\)<\/span>/g, '<span>Lv.{(msg as any).characterLevel || 1}</span>');

code = code.replace(/\{rep\.auraTheme\.bg\} \{rep\.auraTheme\.border\} \{rep\.auraTheme\.text\}/g, 'bg-gray-800 border-gray-700 text-gray-300');
code = code.replace(/<span>\{rep\.auraTheme\.icon\}<\/span>\s*<span>\{rep\.reputationTitle\} \(\{rep\.tier\}\)<\/span>/g, '<span>{(charObj as any)?.level ? `Lv.${(charObj as any).level}` : "Unknown"}</span>');

fs.writeFileSync('src/components/RoleplayChat.tsx', code);
