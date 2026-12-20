import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/HolocronVault.tsx', 'utf-8');

const anchor = `export default function HolocronVault() {
  const [alignment, setAlignment] = useState<'light' | 'dark'>('light');`;
const newAnchor = `export default function HolocronVault() {
  const { activeCharacter } = useCharacter();
  const [alignment, setAlignment] = useState<'light' | 'dark'>('light');`;
content = content.replace(anchor, newAnchor);

writeFileSync('src/components/HolocronVault.tsx', content);
