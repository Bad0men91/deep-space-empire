import * as fs from 'fs';
let file = fs.readFileSync('src/components/Navigation.tsx', 'utf8');

file = file.replace(
  "      where('userId', '==', auth.currentUser.uid),\n      orderBy('createdAt', 'desc')\n    );",
  "      where('userId', '==', auth.currentUser.uid)\n    );"
);

file = file.replace(
  "setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification)));",
  "setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification)).sort((a, b) => b.createdAt - a.createdAt));"
);

fs.writeFileSync('src/components/Navigation.tsx', file);
