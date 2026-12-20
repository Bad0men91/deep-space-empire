const fs = require('fs');
let code = fs.readFileSync('src/components/SlicingTerminal.tsx', 'utf8');

code = code.replace("import { getDb, getFirebaseAuth } from '../lib/firebase';", "import { getDb, getFirebaseAuth } from '../lib/firebase';\nimport { useCharacter } from '../contexts/CharacterContext';");
code = code.replace("const auth = getFirebaseAuth();", "const auth = getFirebaseAuth();\n  const { activeCharacter } = useCharacter();");

code = code.replace(/const myUserRef = doc\(db, 'users', auth\.currentUser\.uid\);/g, "if (!activeCharacter) { alert('No active character.'); return; }\n      const myUserRef = doc(db, 'characters', activeCharacter.id);");

// Slicing terminal needs to get a random target CHARACTER, not USER!
code = code.replace(/const usersRef = collection\(db, 'users'\);/g, "const usersRef = collection(db, 'characters');");
code = code.replace(/const usersSnap = await getDocs\(usersRef\);/g, "const usersSnap = await getDocs(usersRef);");
code = code.replace(/const allUsers = usersSnap\.docs\.map/g, "const allUsers = usersSnap.docs.map");

// wait, the random target is picked from users. So if I just change the collection to 'characters', it picks a random character.
// And target credits will be `targetSnap.data().credits`. That works nicely.
// Let's replace 'users' with 'characters' for the target doc.
code = code.replace(/const targetUserRef = doc\(db, 'users', targetId\);/g, "const targetUserRef = doc(db, 'characters', targetId);");

// Let's fix the hackedTarget type.
// It has `user: any`. It will now contain a character.
// The code uses `hackedTarget.user.credits`. This works for both.

fs.writeFileSync('src/components/SlicingTerminal.tsx', code);
