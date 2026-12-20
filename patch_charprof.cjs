const fs = require('fs');
let code = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');

// I will just declare a fake `rep` everywhere if it errors, but it's better to just remove it
code = code.replace(/<div className="w-full bg-\[var\(--color-bg-alt\)\] rounded-full h-1\.5 mt-2 overflow-hidden">\s*<div\s*className={`h-full \$\{rep >= 50 \? 'bg-\[var\(--color-success\)\]' : rep < 0 \? 'bg-red-500' : 'bg-white\/50'\}`}\s*style=\{\{ width: `\$\{Math\.min\(100, Math\.max\(0, rep\)\)\}%` \}\}\s*\/>\s*<\/div>/g, '');
code = code.replace(/<div className="mt-4 pt-4 border-t border-\[var\(--color-border\)\] flex justify-between items-center">\s*<span className="text-xs text-\[var\(--color-text-muted\)\]">Faction Reputation<\/span>\s*<span className="text-sm font-bold text-white">\{rep\} \/ 100<\/span>\s*<\/div>/g, '');

// Since we replaced the `const rep = 0;` let's make sure it's completely gone.
code = code.replace(/const rep = 0;/g, '');

fs.writeFileSync('src/components/CharacterProfile.tsx', code);
