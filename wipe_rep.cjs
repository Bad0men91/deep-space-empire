const fs = require('fs');

function wipeRep(file, regexes) {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    for (let r of regexes) {
      content = content.replace(r, '');
    }
    fs.writeFileSync(file, content);
  }
}

wipeRep('src/types.ts', [
  /reputation\?: Record<string, number>;/g,
  /reputation\?: number;/g,
  / \| 'reputation'/g,
]);

wipeRep('src/components/GalacticSenate.tsx', [
  / \+ \(activeCharacter\.reputation\?\.\[activeCharacter\.faction\] \|\| 10\) \/ 2/g
]);

wipeRep('src/components/Cantina.tsx', [
  /const reputation = \{ reputationTitle: "Spacer" \};\n/g,
  / • \$\{reputation\.reputationTitle\}/g,
]);

wipeRep('src/components/RoleplayChat.tsx', [
  /const rep = \{ reputationTitle: 'Spacer', level: 1, tier: 'T-1', auraTheme: \{ bg: 'bg-gray-800', border: 'border-gray-700', text: 'text-gray-300', icon: '👤' \} \};\n/g,
]);

wipeRep('src/components/HoloNetNews.tsx', [
  /const rep = \{ reputationTitle: "Citizen" \};\n/g,
  /reputationTitle: rep\.reputationTitle,?/g,
  /Sightings of \$\{rep\.reputationTitle\} /g,
  /Sightings of /g
]);

wipeRep('src/components/CharacterProfile.tsx', [
  /const rep = \(character\?\.reputation\?\.\[faction\.id\] \|\| 0\);\n/g,
  /<div className="mt-4 pt-4 border-t border-\[var\(--color-border\)\] flex justify-between items-center">\s*<span className="text-xs text-\[var\(--color-text-muted\)\]">Faction Reputation<\/span>\s*<span className="text-sm font-bold text-white">\{rep\} \/ 100<\/span>\s*<\/div>/g
]);

wipeRep('src/components/Store.tsx', [
  /if \(activeCharacter\?\.reputation\?\.\['Hutt'\] && activeCharacter\.reputation\['Hutt'\] >= 50\) \{\s*discount \+= 0\.15;\s*\}/g,
  /if \(activeCharacter\?\.reputation\?\.\['Empire'\] && activeCharacter\.reputation\['Empire'\] >= 50\) \{\s*discount \+= 0\.10;\s*\}/g,
  /if \(activeCharacter\?\.reputation\?\.\['Rebellion'\] && activeCharacter\.reputation\['Rebellion'\] >= 50\) \{\s*discount \+= 0\.10;\s*\}/g,
]);

wipeRep('src/components/TradeNetwork.tsx', [
  /if \(activeCharacter\?\.reputation\?\.\['Hutt'\] && activeCharacter\.reputation\['Hutt'\] >= 50\) \{\s*fee -= 0\.02;\s*\}/g,
  /if \(activeCharacter\?\.reputation\?\.\['Empire'\] && activeCharacter\.reputation\['Empire'\] >= 50\) \{\s*fee -= 0\.01;\s*\}/g,
  /if \(activeCharacter\?\.reputation\?\.\['Rebellion'\] && activeCharacter\.reputation\['Rebellion'\] >= 50\) \{\s*fee -= 0\.01;\s*\}/g,
]);

console.log("Wiped rep");
