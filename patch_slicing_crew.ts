import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/SlicingTerminal.tsx', 'utf-8');

const anchor = `  useEffect(() => {
    const fetchTargets = async () => {`;
const newAnchor = `  const [hasSlicerCrew, setHasSlicerCrew] = useState(false);

  useEffect(() => {
    const fetchCrewBuffs = async () => {
      if (!activeCharacter) return;
      const db = getDb();
      try {
        const shipsQ = query(collection(db, 'ships'), where('characterId', '==', activeCharacter.id));
        const shipsSnap = await getDocs(shipsQ);
        const ships = shipsSnap.docs.map(d => d.data() as any);
        const assignedCrewIds = ships.flatMap(s => s.assignedCrew || []);
        
        if (assignedCrewIds.length > 0) {
          const invQ = query(collection(db, 'inventory'), where('characterId', '==', activeCharacter.id));
          const invSnap = await getDocs(invQ);
          const crew = invSnap.docs.map(d => d.data()).filter(i => assignedCrewIds.includes(i.itemId || i.id));
          
          // Check if any assigned crew has "Slicer" in their name
          const hasSlicer = crew.some(c => c.name.toLowerCase().includes('slicer'));
          setHasSlicerCrew(hasSlicer);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchCrewBuffs();
  }, [activeCharacter]);

  useEffect(() => {
    const fetchTargets = async () => {`;
content = content.replace(anchor, newAnchor);

const attemptsAnchor = `    setAttemptsLeft(activeCharacter?.perks?.includes('precognition') ? 6 : 4);`;
const newAttemptsAnchor = `    
    let baseAttempts = 4;
    if (activeCharacter?.perks?.includes('precognition')) baseAttempts += 2;
    if (hasSlicerCrew) baseAttempts += 1;
    setAttemptsLeft(baseAttempts);`;
content = content.replace(attemptsAnchor, newAttemptsAnchor);

const textAnchor = `      \`ENTER DECRYPTION KEY (\${activeCharacter?.perks?.includes('precognition') ? 6 : 4} attempts):\``;
const newTextAnchor = `      \`ENTER DECRYPTION KEY (\${4 + (activeCharacter?.perks?.includes('precognition') ? 2 : 0) + (hasSlicerCrew ? 1 : 0)} attempts):\``;
content = content.replace(textAnchor, newTextAnchor);

writeFileSync('src/components/SlicingTerminal.tsx', content);
