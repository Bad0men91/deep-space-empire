const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /app\.post\("\/api\/ai\/holocron"[\s\S]*?app\.post\("\/api\/ai\/pazaak-dealer"[\s\S]*?}\);/g;
const match = content.match(regex);

if (match) {
  content = content.replace(match[0], '');
  
  const insertIndex = content.indexOf('// Vite middleware for development');
  content = content.slice(0, insertIndex) + match[0] + '\n\n  ' + content.slice(insertIndex);
  
  fs.writeFileSync('server.ts', content);
  console.log("Moved routes up successfully");
} else {
  console.log("Could not find the routes block to move");
}
