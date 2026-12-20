import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/SlicingTerminal.tsx', 'utf-8');

const anchor = `  const [attemptsLeft, setAttemptsLeft] = useState(4);`;
const newAnchor = `  const [attemptsLeft, setAttemptsLeft] = useState(4);`;

const hookAnchor = `    setTargetWord(selectedWord);
    setAttemptsLeft(4);`;

const newHookAnchor = `    setTargetWord(selectedWord);
    setAttemptsLeft(activeCharacter?.perks?.includes('precognition') ? 6 : 4);`;
content = content.replace(hookAnchor, newHookAnchor);

const textAnchor = `      \`ENTER DECRYPTION KEY (4 attempts):\``;
const newTextAnchor = `      \`ENTER DECRYPTION KEY (\${activeCharacter?.perks?.includes('precognition') ? 6 : 4} attempts):\``;
content = content.replace(textAnchor, newTextAnchor);

writeFileSync('src/components/SlicingTerminal.tsx', content);
