const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace("      rpTier\n      aiRoleplayIntensity\n    } = req.body || {};", "      rpTier,\n      aiRoleplayIntensity\n    } = req.body || {};");

fs.writeFileSync('server.ts', content);
