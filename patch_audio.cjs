const fs = require('fs');
let app = fs.readFileSync('src/main.tsx', 'utf8');

if (!app.includes('./lib/audio')) {
  app = `import './lib/audio';\n` + app;
  fs.writeFileSync('src/main.tsx', app);
}
