const fs = require('fs');

const path = 'server.ts';
let code = fs.readFileSync(path, 'utf8');

// 1. Remove reputationDirective from all AI Prompts
code = code.replace(/const reputationDirective = "";/g, '');
code = code.replace(/\$\{reputationDirective\}/g, '');
code = code.replace(/const repDirective = "";/g, '');
code = code.replace(/\$\{repDirective\}/g, '');
code = code.replace(/taking into account that the protagonist has this reputation:\\n\\n/g, '');
code = code.replace(/\\n\\nKeep it 2 sentences\./g, '\\nKeep it 2 sentences.');
code = code.replace(/reacting authentically to their level, faction, fear, and respect./g, 'reacting authentically to them.');

// 2. Fix holonet-news
code = code.replace(
  /const \{ characterName, characterFaction, level, rpTier, reputationTitle \} = req.body \|\| \{\};/,
  'const { characterName, characterFaction } = req.body || {};'
);
code = code.replace(
  /\$\{characterName\} \(\$\{reputationTitle\}, Faction: \$\{characterFaction\}, Level \$\{level\}, Tier \$\{rpTier\}\)/,
  '${characterName} (Faction: ${characterFaction})'
);

// 3. Fix /api/ai/:action 
code = code.replace(
  /const \{ characterName, characterFaction, level, rpTier, locationName, playerCharacter, npcName, message \} = req.body \|\| \{\};/,
  'const { characterName, characterFaction, locationName, playerCharacter, npcName, message } = req.body || {};'
);

// 4. Remove all mentions of rpTier, aiRoleplayIntensity, level from AI endpoints
code = code.replace(/characterLevel,\s*level,\s*rpTier,\s*aiRoleplayIntensity,/g, '');
code = code.replace(/const isHouseAi =.*?;\n.*?\n.*?\n.*?\n.*?\n.*?}/gs, (match) => {
  return match.replace(/\$\{reputationDirective\}/g, '');
});

// Additional cleanup for companion-chat
code = code.replace(/level: \(msg as any\)\.characterLevel \|\| 1,/g, '');
code = code.replace(/rpTier: \(msg as any\)\.rpTier,/g, '');

fs.writeFileSync(path, code);
console.log("Cleaned up server.ts");
