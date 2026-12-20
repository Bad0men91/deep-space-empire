import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/SlicingTerminal.tsx', 'utf-8');

// Fix the success block
const oldSuccess = `        // Reputation changes
        if (myChar) {
          import('../lib/reputation').then(({ updateReputation }) => {
            updateReputation(myChar.id, 'Hutt', 2);
            updateReputation(myChar.id, 'Empire', -2);
          });
        }`;

const newSuccess = `        // Reputation changes
        if (activeCharacter) {
          import('../lib/reputation').then(({ updateReputation }) => {
            updateReputation(activeCharacter.id, 'Hutt', 2);
            updateReputation(activeCharacter.id, 'Empire', -2);
          });
        }`;
content = content.replace(oldSuccess, newSuccess);

// Fix the fail block
const oldFailBlock = `          // Punish user: Notify admin and create bounty
          if (myChar) {
            import('../lib/reputation').then(({ updateReputation }) => {
              updateReputation(myChar.id, 'Empire', -5);
            });
          }`;

const newFailBlock = `          // Punish user: Notify admin and create bounty`;

content = content.replace(oldFailBlock, newFailBlock);

writeFileSync('src/components/SlicingTerminal.tsx', content);
