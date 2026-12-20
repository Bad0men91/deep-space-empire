const fs = require('fs');
let code = fs.readFileSync('src/components/HoloSim.tsx', 'utf8');

code = code.replace("import { doc, getDoc, updateDoc } from 'firebase/firestore';", "import { doc, getDoc, updateDoc } from 'firebase/firestore';\nimport { useCharacter } from '../contexts/CharacterContext';");
code = code.replace("const auth = getFirebaseAuth();", "const auth = getFirebaseAuth();\n  const { activeCharacter } = useCharacter();");
code = code.replace(/const uRef = doc\(db, 'users', auth\.currentUser\.uid\);/g, "if (!activeCharacter) return;\n          const uRef = doc(db, 'characters', activeCharacter.id);");

fs.writeFileSync('src/components/HoloSim.tsx', code);
