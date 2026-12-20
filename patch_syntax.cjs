const fs = require('fs');
let content = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');

content = content.replace(
  '> {log}',
  '{\'>\'} {log}'
);

fs.writeFileSync('src/components/Navicomputer.tsx', content);
