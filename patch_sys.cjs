const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /      const config: any = \{\};\n      if \(params\.systemInstruction\) config\.systemInstruction = params\.systemInstruction;/;
const replacement = `      const config: any = {};
      if (params.systemInstruction) {
        config.systemInstruction = params.systemInstruction + getAiIntensityDirective(params.aiRoleplayIntensity);
      } else {
        config.systemInstruction = getAiIntensityDirective(params.aiRoleplayIntensity);
      }`;

content = content.replace(regex, replacement);

fs.writeFileSync('server.ts', content);
