const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

content = content.replace(
  "const compQ = query(collection(db, 'companions'), where('affinity', '>=', 80));",
  "const compQ = query(collection(db, 'companions'), where('stationedStrongholdId', '==', locationId.replace('stronghold_', '')));"
);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
