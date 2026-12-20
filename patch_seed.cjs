const fs = require('fs');
let content = fs.readFileSync('src/lib/seedStore.ts', 'utf8');
content = content.replace(
  "description: `A ${name.toLowerCase()} found on the galactic market. Quality and reliability may vary.`,\n    });",
  "description: `A ${name.toLowerCase()} found on the galactic market. Quality and reliability may vary.`,\n      imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(name + ' star wars sci-fi ' + category)}?width=300&height=300&nologo=true`\n    });"
);
fs.writeFileSync('src/lib/seedStore.ts', content);
