import * as fs from 'fs';
let file = fs.readFileSync('src/components/CasinoGames.tsx', 'utf8');

file = file.replace(/\\`/g, '`');
file = file.replace(/\\\$/g, '$');

fs.writeFileSync('src/components/CasinoGames.tsx', file);
