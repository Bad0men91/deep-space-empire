const fs = require('fs');
let code = fs.readFileSync('src/components/BountyBoard.tsx', 'utf8');

code = code.replace(
  "const bountyUnsub = onSnapshot(q, snap => {",
  "const bountyUnsub = onSnapshot(q, snap => {"
);
// wait, I can just replace the whole onSnapshot block

code = code.replace(
  "    const bountyUnsub = onSnapshot(q, snap => {\n      setBounties(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bounty)));\n    });",
  "    const bountyUnsub = onSnapshot(q, snap => {\n      setBounties(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bounty)));\n    }, err => {\n      console.error('Bounty fetch error:', err);\n      // Fallback without ordering if index is missing\n      const fallbackQ = query(collection(db, 'bounties'));\n      onSnapshot(fallbackQ, fallbackSnap => {\n        setBounties(fallbackSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bounty)));\n      });\n    });"
);

fs.writeFileSync('src/components/BountyBoard.tsx', code);
