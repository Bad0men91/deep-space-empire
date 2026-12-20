const fs = require('fs');
let code = fs.readFileSync('src/components/AdminPanel.tsx', 'utf8');

code = code.replace(/const q = query\(collection\(db, 'users'\)/g, "const q = query(collection(db, 'characters')");
code = code.replace(/setUsers\(snap\.docs\.map\(d => \(\{ id: d\.id, \.\.\.d\.data\(\) \}\)\)\);/g, "setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));");
code = code.replace(/const userRef = doc\(db, 'users', userId\);/g, "const userRef = doc(db, 'characters', userId);");
code = code.replace(/Grant Credits to User/g, "Grant Credits to Character");
code = code.replace(/<td>\{user\.email\}<\/td>/g, "<td>{user.userId}</td>");

fs.writeFileSync('src/components/AdminPanel.tsx', code);
