import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/SlicingTerminal.tsx', 'utf-8');

const anchor = `          // Punish user: Notify admin and create bounty`;
const newCode = `          // Punish user: Notify admin and create bounty
          if (myChar) {
            import('../lib/reputation').then(({ updateReputation }) => {
              updateReputation(myChar.id, 'Empire', -5);
            });
          }`;

content = content.replace(anchor, newCode);
writeFileSync('src/components/SlicingTerminal.tsx', content);
