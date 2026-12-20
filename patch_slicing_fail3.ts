import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/SlicingTerminal.tsx', 'utf-8');

const anchor = `      if (myChar) {
        await addDoc(collection(db, 'bounties'), {`;

const newCode = `      if (myChar) {
        import('../lib/reputation').then(({ updateReputation }) => {
          updateReputation(myChar.id, 'Empire', -5);
        });
        await addDoc(collection(db, 'bounties'), {`;

content = content.replace(anchor, newCode);
writeFileSync('src/components/SlicingTerminal.tsx', content);
