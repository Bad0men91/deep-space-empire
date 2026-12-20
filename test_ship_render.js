import { readFileSync } from 'fs';
const code = readFileSync('src/components/ShipManager.tsx', 'utf8');
const lines = code.split('\n');
lines.forEach((line, i) => {
  if (line.includes('undefined') || line.includes('null')) {
    // just looking
  }
});
console.log("Lines:", lines.length);
