const fs = require('fs');
let content = fs.readFileSync('src/types.ts', 'utf8');
content = content.replace("  currentActivity?: string;", "  currentActivity?: string;\n  stationedStrongholdId?: string;");
fs.writeFileSync('src/types.ts', content);
