const fs = require('fs');
let code = fs.readFileSync('src/components/Store.tsx', 'utf8');

code = code.replace("import { doc, getDoc, updateDoc, increment, collection, addDoc } from 'firebase/firestore';", "import { doc, getDoc, updateDoc, increment, collection, addDoc } from 'firebase/firestore';\nimport { useCharacter } from '../contexts/CharacterContext';");
code = code.replace("const auth = getFirebaseAuth();", "const auth = getFirebaseAuth();\n  const { activeCharacter, setActiveCharacterId } = useCharacter();");
code = code.replace(/const userRef = doc\(db, 'users', auth\.currentUser\.uid\);/g, "if (!activeCharacter) { alert('Select a character first.'); return; }\n      const userRef = doc(db, 'characters', activeCharacter.id);");
code = code.replace(/collection\(db, 'users', auth\.currentUser\.uid, 'inventory'\)/g, "collection(db, 'inventory')");
code = code.replace(/collection\(db, 'users', auth\.currentUser\.uid, 'ships'\)/g, "collection(db, 'ships')");

// Wait, inventory and ships were per user subcollections, but now characters should own them.
// Let's change the addDoc payload instead, or use a character subcollection: `collection(db, 'characters', activeCharacter.id, 'inventory')`.
code = code.replace(/collection\(db, 'inventory'\)/g, "collection(db, 'characters', activeCharacter.id, 'inventory')");
code = code.replace(/collection\(db, 'ships'\)/g, "collection(db, 'characters', activeCharacter.id, 'ships')");

fs.writeFileSync('src/components/Store.tsx', code);
