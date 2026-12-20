import * as fs from 'fs';
let file = fs.readFileSync('src/components/EncryptedComms.tsx', 'utf8');

file = file.replace(
  "where('conversationId', '==', convId),\n      orderBy('createdAt', 'asc')",
  "where('conversationId', '==', convId)"
);

file = file.replace(
  "setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));",
  "setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.createdAt - b.createdAt));"
);

fs.writeFileSync('src/components/EncryptedComms.tsx', file);
