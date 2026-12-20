const fs = require('fs');

const files = [
  'src/components/CasinoGames.tsx',
  'src/components/Pazaak.tsx',
  'src/components/Cantina.tsx',
  'src/components/ShadowMarket.tsx',
  'src/components/ShipManager.tsx',
  'src/components/Syndicates.tsx',
  'src/components/TradeNetwork.tsx'
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let code = fs.readFileSync(file, 'utf8');

  if (!code.includes("useCharacter")) {
    if (code.includes("import { useSettings }")) {
      code = code.replace("import { useSettings } from '../contexts/SettingsContext';", "import { useSettings } from '../contexts/SettingsContext';\nimport { useCharacter } from '../contexts/CharacterContext';");
    } else {
      code = code.replace(/import React(.*?);/g, "import React$1;\nimport { useCharacter } from '../contexts/CharacterContext';");
    }
  }

  code = code.replace("const auth = getFirebaseAuth();", "const auth = getFirebaseAuth();\n  const { activeCharacter } = useCharacter();");

  // userRef to characterRef replacements
  code = code.replace(/const uRef = doc\(db, 'users', auth\.currentUser\.uid\);/g, "if(!activeCharacter) return;\nconst uRef = doc(db, 'characters', activeCharacter.id);");
  code = code.replace(/const userRef = doc\(db, 'users', auth\.\w+\.uid\);/g, "if(!activeCharacter) return;\nconst userRef = doc(db, 'characters', activeCharacter.id);");
  code = code.replace(/const userRef = doc\(getDb\(\), 'users', auth\.currentUser!\.uid\);/g, "if(!activeCharacter) return;\nconst userRef = doc(getDb(), 'characters', activeCharacter.id);");
  code = code.replace(/doc\(getDb\(\), 'users', auth\.currentUser!\.uid\)/g, "(activeCharacter ? doc(getDb(), 'characters', activeCharacter.id) : doc(getDb(), 'dummy', 'dummy'))");
  code = code.replace(/doc\(db, 'users', auth\.currentUser\.uid\)/g, "(activeCharacter ? doc(db, 'characters', activeCharacter.id) : doc(db, 'dummy', 'dummy'))");

  fs.writeFileSync(file, code);
}
