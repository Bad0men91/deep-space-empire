const fs = require('fs');
let content = fs.readFileSync('src/lib/seedStore.ts', 'utf8');
content = content.replace(
  "  let needsReseed = true;\n  snapshot.forEach(doc => {\n    if (doc.data().name.includes('Greez Dritus')) needsReseed = false;\n  });",
  "  let needsReseed = false;\n  snapshot.forEach(doc => {\n    if (!doc.data().imageUrl && doc.data().category !== 'crew') needsReseed = true;\n  });"
);
fs.writeFileSync('src/lib/seedStore.ts', content);
console.log("Patched reseed logic.");
