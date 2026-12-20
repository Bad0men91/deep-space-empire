const fs = require('fs');
let code = fs.readFileSync('src/components/Store.tsx', 'utf8');

code = code.replace(/selectedCharacter/g, "(activeCharacter?.id)");
code = code.replace(/const \[characters, setCharacters\] = useState<Character\[\]>\(\[\]\);/g, "const { characters } = useCharacter();");
code = code.replace(/const \[\(activeCharacter\?\.id\), setSelectedCharacter\] = useState<string>\(''\);/g, "");

fs.writeFileSync('src/components/Store.tsx', code);
