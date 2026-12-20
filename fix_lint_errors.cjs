const fs = require('fs');

function wipe(file, replacements) {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    for (let r of replacements) {
      content = content.replace(r[0], r[1]);
    }
    fs.writeFileSync(file, content);
  }
}

// 1. Store.tsx
wipe('src/components/Store.tsx', [
  [/if \(activeCharacter\?\.reputation\?\.\['Hutt'\] && activeCharacter\.reputation\['Hutt'\] >= 50\) \{\n?\s*discount \+= 0\.15;\n?\s*\}/g, ''],
  [/if \(activeCharacter\?\.reputation\?\.\['Empire'\] && activeCharacter\.reputation\['Empire'\] >= 50\) \{\n?\s*discount \+= 0\.10;\n?\s*\}/g, ''],
  [/if \(activeCharacter\?\.reputation\?\.\['Rebellion'\] && activeCharacter\.reputation\['Rebellion'\] >= 50\) \{\n?\s*discount \+= 0\.10;\n?\s*\}/g, '']
]);

// 2. TradeNetwork.tsx
wipe('src/components/TradeNetwork.tsx', [
  [/if \(activeCharacter\?\.reputation\?\.\['Hutt'\] && activeCharacter\.reputation\['Hutt'\] >= 50\) \{\n?\s*fee -= 0\.02;\n?\s*\}/g, ''],
  [/if \(activeCharacter\?\.reputation\?\.\['Empire'\] && activeCharacter\.reputation\['Empire'\] >= 50\) \{\n?\s*fee -= 0\.01;\n?\s*\}/g, ''],
  [/if \(activeCharacter\?\.reputation\?\.\['Rebellion'\] && activeCharacter\.reputation\['Rebellion'\] >= 50\) \{\n?\s*fee -= 0\.01;\n?\s*\}/g, '']
]);

// 3. achievements.ts
wipe('src/lib/achievements.ts', [
  [/if \(character\.reputation\) \{\n\s*const reps = Object\.values\(character\.reputation\);\n\s*if \(reps\.length >= 3 && reps\.every\(r => r >= 50\)\) earned\.add\('max_reputation'\);\n\s*\}/g, '']
]);

// 4. businessData.ts
wipe('src/data/businessData.ts', [
  [/bonusType: 'reputation'/g, "bonusType: 'revenue'"]
]);

// 5. CharacterProfile.tsx
wipe('src/components/CharacterProfile.tsx', [
  [/\<div className="mt-4 pt-4 border-t border-\[var\(--color-border\)\] flex justify-between items-center"\>\s*\<span className="text-xs text-\[var\(--color-text-muted\)\]"\>Faction Reputation\<\/span>\s*\<span className="text-sm font-bold text-white"\>\{rep\} \/ 100\<\/span>\s*\<\/div\>/g, ''],
  [/const rep = \(character\?\.reputation\?\.\[faction\.id\] \|\| 0\);\n/g, ''],
  [/<div className="w-full bg-\[var\(--color-bg-alt\)\] rounded-full h-1\.5 mt-2 overflow-hidden">\s*<div\s*className={`h-full \$\{rep >= 50 \? 'bg-\[var\(--color-success\)\]' : rep < 0 \? 'bg-red-500' : 'bg-white\/50'\}`}\s*style=\{\{ width: `\$\{Math\.min\(100, Math\.max\(0, rep\)\)\}%` \}\}\s*\/>\s*<\/div>/g, '']
]);

// 6. RoleplayChat.tsx
wipe('src/components/RoleplayChat.tsx', [
  [/const rep = \{ reputationTitle: 'Spacer', level: 1, tier: 'T-1', auraTheme: \{ bg: 'bg-gray-800', border: 'border-gray-700', text: 'text-gray-300', icon: '👤' \} \};\n?/g, ''],
  [/\{rep\.auraTheme\.bg\} \{rep\.auraTheme\.border\} \{rep\.auraTheme\.text\}/g, 'bg-gray-800 border-gray-700 text-gray-300'],
  [/<span>\{rep\.auraTheme\.icon\}<\/span>\s*<span>\{rep\.reputationTitle\} \(Lv\.\{rep\.level\} \/\/ \{rep\.tier\}\)<\/span>/g, '<span>Lv.{(msg as any).characterLevel || 1}</span>'],
  [/<span>\{rep\.auraTheme\.icon\}<\/span>\s*<span>\{rep\.reputationTitle\} \(\{rep\.tier\}\)<\/span>/g, '<span>{(charObj as any)?.level ? `Lv.${(charObj as any).level}` : "Unknown"}</span>']
]);

console.log("Fixed TS Errors");
