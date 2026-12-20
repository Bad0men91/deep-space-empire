const fs = require('fs');
let content = fs.readFileSync('src/components/CaptainsDatapad.tsx', 'utf8');

const target = `    const unsub = onSnapshot(q, (snap) => {
      setDatacrons(snap.docs.map(d => ({ id: d.id, ...d.data() } as Datacron)));
    });`;

const replacement = `    const unsub = onSnapshot(q, (snap) => {
      setDatacrons(snap.docs.map(d => ({ id: d.id, ...d.data() } as Datacron)));
    }, (error) => {
      console.error("Error fetching datacrons:", error);
    });`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/CaptainsDatapad.tsx', content);
