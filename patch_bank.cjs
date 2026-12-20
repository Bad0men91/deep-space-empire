const fs = require('fs');
let code = fs.readFileSync('src/components/GalacticBank.tsx', 'utf8');

// Import useCharacter
code = code.replace("import { doc, getDoc, updateDoc, increment, addDoc, collection, query, orderBy, getDocs, limit } from 'firebase/firestore';", "import { doc, getDoc, updateDoc, increment, addDoc, collection, query, orderBy, getDocs, limit } from 'firebase/firestore';\nimport { useCharacter } from '../contexts/CharacterContext';");

// Remove local state credits and bankBalance, use context
code = code.replace("const [credits, setCredits] = useState(0);\n  const [bankBalance, setBankBalance] = useState(0);", "const { activeCharacter } = useCharacter();");
code = code.replace("const credits = 0;", "");
code = code.replace("const bankBalance = 0;", "");

// Fix fetchUserData
code = code.replace(/const fetchUserData = async \(\) => \{[\s\S]*?setBankBalance.*?;\n    \}\n  \};/g, "const fetchUserData = async () => {\n  };");
code = code.replace("useEffect(() => {\n    fetchUserData();\n  }, [auth.currentUser]);", "useEffect(() => {\n    fetchUserData();\n  }, [auth.currentUser, activeCharacter]);");

// Replace all usages of credits and bankBalance with activeCharacter?.credits and activeCharacter?.bankBalance
code = code.replace(/setCredits.*?;/g, "");
code = code.replace(/setBankBalance.*?;/g, "");

code = code.replace(/credits \+ bankBalance/g, "(activeCharacter?.credits || 0) + (activeCharacter?.bankBalance || 0)");
code = code.replace(/bankBalance\)\.toLocaleString/g, "(activeCharacter?.bankBalance || 0)).toLocaleString");
code = code.replace(/credits\)\.toLocaleString/g, "(activeCharacter?.credits || 0)).toLocaleString");
code = code.replace(/\{credits\.toLocaleString\(\)\}/g, "{(activeCharacter?.credits || 0).toLocaleString()}");
code = code.replace(/val > credits/g, "val > (activeCharacter?.credits || 0)");
code = code.replace(/val > bankBalance/g, "val > (activeCharacter?.bankBalance || 0)");

// Fix handleTransaction
code = code.replace(/const userRef = doc\(db, 'users', auth\.currentUser\.uid\);/g, "if (!activeCharacter) return;\n    const userRef = doc(db, 'characters', activeCharacter.id);");
code = code.replace(/collection\(db, 'users', auth\.currentUser\.uid, 'transactions'\)/g, "collection(db, 'characters', activeCharacter.id, 'transactions')");

fs.writeFileSync('src/components/GalacticBank.tsx', code);
