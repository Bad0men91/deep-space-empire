const fs = require('fs');

const path = 'server.ts';
let code = fs.readFileSync(path, 'utf8');

// 1. Remove reputationDirective from all AI Prompts
code = code.replace(/const reputationDirective = "";\n/g, '');
code = code.replace(/\$\{reputationDirective\}\n?/g, '');
code = code.replace(/const repDirective = "";\n/g, '');
code = code.replace(/\$\{repDirective\}\n?/g, '');
code = code.replace(/taking into account that the protagonist has this reputation:\\n\\n/g, '');
code = code.replace(/\\n\\nKeep it 2 sentences\./g, '\\nKeep it 2 sentences.');
code = code.replace(/reacting authentically to their level, faction, fear, and respect./g, 'reacting authentically to them.');

// 2. Fix holonet-news
code = code.replace(
  /const \{ characterName, characterFaction, level, rpTier, reputationTitle \} = req\.body \|\| \{\};/g,
  'const { characterName, characterFaction } = req.body || {};'
);
code = code.replace(
  /\$\{characterName\} \(\$\{reputationTitle\}, Faction: \$\{characterFaction\}, Level \$\{level\}, Tier \$\{rpTier\}\)/g,
  '${characterName} (Faction: ${characterFaction})'
);

// 3. Fix /api/ai/:action 
code = code.replace(
  /const \{ characterName, characterFaction, level, rpTier, locationName, playerCharacter, npcName, message \} = req\.body \|\| \{\};/g,
  'const { characterName, characterFaction, locationName, playerCharacter, npcName, message } = req.body || {};'
);
// Remove specific prompts that reference high level sith lords etc in store-chat and pazaak-dealer
code = code.replace(/If a high level Sith Lord, offer discounts in stuttering fear; if a Jedi, bow respectfully; if a bounty hunter, be professional and watchful\./g, '');
code = code.replace(/If dealing against a high level Sith Lord, sweat nervously; if a Jedi, be respectful\./g, '');

// 4. Remove all mentions of rpTier, aiRoleplayIntensity, level from AI endpoints
code = code.replace(/characterLevel,\s*level,\s*rpTier,\s*aiRoleplayIntensity,/g, '');

fs.writeFileSync(path, code);
console.log("Cleaned up server.ts");
