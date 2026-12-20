import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/HolocronVault.tsx', 'utf-8');

const anchor = `{ id: 'force_choke', name: 'Force Choke', side: 'dark', desc: 'Ignore 1 Imperial Blockade evasion failure.', cost: 75000 }`;
const newAnchor = `{ id: 'force_choke', name: 'Force Choke', side: 'dark', desc: 'Provides a 20% bonus when selling Cargo in the Trade Network.', cost: 75000 }`;
content = content.replace(anchor, newAnchor);

writeFileSync('src/components/HolocronVault.tsx', content);
