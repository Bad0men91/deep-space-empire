const fs = require('fs');
let content = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');

content = content.replace(
  'onClick={() => { playTerminalSfx(\'click\'); handleClaimSalvage(); }} className="px-4 py-2 bg-yellow-600',
  'onClick={() => { playTerminalSfx(\'click\'); handleClaimSalvage(true); }} className="px-4 py-2 bg-yellow-600'
);

fs.writeFileSync('src/components/Navicomputer.tsx', content);
