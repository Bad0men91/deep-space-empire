import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/Store.tsx', 'utf-8');

const anchor = `      if (item.category === 'ships') {
        const newShipRef = doc(collection(db, 'ships'));`;

const newCode = `      // Reputation update (legal market benefits Empire/Republic)
      import('../lib/reputation').then(({ updateReputation }) => {
        updateReputation(activeCharacter.id, 'Empire', 1);
        updateReputation(activeCharacter.id, 'Hutt', -1);
      });

      if (item.category === 'ships') {
        const newShipRef = doc(collection(db, 'ships'));`;

content = content.replace(anchor, newCode);
writeFileSync('src/components/Store.tsx', content);
