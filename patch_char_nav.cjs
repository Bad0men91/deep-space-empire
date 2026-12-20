const fs = require('fs');
let content = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');

content = content.replace(
    "onClick={() => navigate(\`/strongholds\`)}",
    "onClick={() => navigate(\`/strongholds\`, { state: { openPropertyId: prop.firestoreId } })}"
);

fs.writeFileSync('src/components/CharacterProfile.tsx', content);
