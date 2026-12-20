const fs = require('fs');
let code = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');

code = code.replace(/const percent = Math\.min\(100, Math\.max\(0, \(rep \+ 100\) \/ 2\)\);\n/g, 'const percent = 50;\n');
code = code.replace(/<span style=\{\{ color: rep < 0 \? '#ef4444' : rep > 0 \? '#10b981' : '#9ca3af' \}\}>\n\s*\{rep < 0 \? 'Hostile' : rep > 0 \? 'Friendly' : 'Neutral'\} \(\{rep\}\)\n\s*<\/span>/g, '<span style={{ color: "#9ca3af" }}>Neutral (0)</span>');

fs.writeFileSync('src/components/CharacterProfile.tsx', code);
