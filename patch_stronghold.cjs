const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

content = content.replace('const props = snap.docs.map(d => ({ ...d.data(), firestoreId: d.id }));', 'const props = snap.docs.map(d => ({ ...d.data(), firestoreId: d.id } as any));');

fs.writeFileSync('src/components/Stronghold.tsx', content);
