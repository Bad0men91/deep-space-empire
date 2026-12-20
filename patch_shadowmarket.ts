import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/ShadowMarket.tsx', 'utf-8');

const anchor = `      // Mark listing as sold or delete
      await deleteDoc(doc(db, 'market_listings', listing.id));
      alert(\`Successfully purchased \${listing.item.name}!\`);`;

const newCode = `      // Mark listing as sold or delete
      await deleteDoc(doc(db, 'market_listings', listing.id));
      alert(\`Successfully purchased \${listing.item.name}!\`);
      
      // Update Reputation for illegal trading
      import('../lib/reputation').then(({ updateReputation }) => {
        updateReputation(activeCharacter.id, 'Hutt', 2);
        updateReputation(activeCharacter.id, 'Empire', -1);
      });`;

content = content.replace(anchor, newCode);
writeFileSync('src/components/ShadowMarket.tsx', content);
