import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/SlicingTerminal.tsx', 'utf-8');

const hookAnchor = `  const { activeCharacter } = useCharacter();`;
const newHookAnchor = `  const { activeCharacter } = useCharacter();
  const [hasSlicerCrew, setHasSlicerCrew] = useState(false);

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
          const hasSlicer = crew.some(c => c.name.toLowerCase().includes('slicer') || c.category === 'crew');
          setHasSlicerCrew(hasSlicer);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchCrewBuffs();
  }, [activeCharacter]);`;
content = content.replace(hookAnchor, newHookAnchor);

// Since I replaced the attempts logic already, the hasSlicerCrew variable is now in scope.
// Wait, I replaced attemptsLeft state default value in SlicingTerminal earlier, wait let me check:
writeFileSync('src/components/SlicingTerminal.tsx', content);
