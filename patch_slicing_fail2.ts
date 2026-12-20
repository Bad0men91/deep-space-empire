import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/SlicingTerminal.tsx', 'utf-8');

const anchor = `            const myChar = charsSnap.docs.map(d => ({id: d.id, ...d.data()} as Character)).find(c => c.userId === auth.currentUser?.uid);`;

const newCode = `            const myChar = charsSnap.docs.map(d => ({id: d.id, ...d.data()} as Character)).find(c => c.userId === auth.currentUser?.uid);
            if (myChar) {
              import('../lib/reputation').then(({ updateReputation }) => {
                updateReputation(myChar.id, 'Empire', -5);
              });
            }`;

content = content.replace(anchor, newCode);
writeFileSync('src/components/SlicingTerminal.tsx', content);
