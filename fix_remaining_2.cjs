const fs = require('fs');

// 2. CharacterProfile.tsx
let cp = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');
cp = cp.replace(
  /setEditedChar\(\{[\s\S]*?bio: activeCharacter\.bio \|\| ""\s*\}\);/g,
  `setEditedChar({ ...activeCharacter } as any);`
);
fs.writeFileSync('src/components/CharacterProfile.tsx', cp);

// Navicomputer
let nc = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');
nc = nc.replace(
  /onCollectLoot\(e\)/g,
  'onCollectLoot({ id: e.id, name: e.name, loot: e.loot || "" })'
);
nc = nc.replace(
  /onClick=\{() => handleTriggerEvent\}/g,
  'onClick={() => handleTriggerEvent()}'
);
nc = nc.replace(
  /onClick=\{e\.hazard \? handleTriggerEvent : handleTriggerBoss\}/g,
  'onClick={() => e.hazard ? handleTriggerEvent() : handleTriggerBoss()}'
);
fs.writeFileSync('src/components/Navicomputer.tsx', nc);

