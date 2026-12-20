const fs = require('fs');
let code = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

code = code.replace(
  "> {log}",
  "{'>'} {log}"
);

fs.writeFileSync('src/components/ShipManager.tsx', code);
