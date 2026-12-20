const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');
content = content.replace(/  return basePrompt \+ getAiIntensityDirective\(params\.aiRoleplayIntensity\);\n*async function startServer\(\) \{/, "  return basePrompt + getAiIntensityDirective(params.aiRoleplayIntensity);\n}\nasync function startServer() {");
fs.writeFileSync('server.ts', content);
