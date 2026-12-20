import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/Syndicates.tsx', 'utf-8');

const hookAnchor = `  const [activeTab, setActiveTab] = useState<'available'|'history'|'manage'>('available');`;
const newHookAnchor = `  const [activeTab, setActiveTab] = useState<'available'|'history'|'manage'>('available');
  const [hasMercCrew, setHasMercCrew] = useState(false);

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
          
          const hasMerc = crew.some(c => c.category === 'mercenaries');
          setHasMercCrew(hasMerc);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchCrewBuffs();
  }, [activeCharacter]);`;
content = content.replace(hookAnchor, newHookAnchor);

const riskAnchor = `    const roll = Math.floor(Math.random() * 100) + 1;
    const isSuccess = roll > op.risk;`;

const newRiskAnchor = `    const roll = Math.floor(Math.random() * 100) + 1;
    // Mercenaries lower risk by 10%
    const effectiveRisk = hasMercCrew ? Math.max(0, op.risk - 10) : op.risk;
    const isSuccess = roll > effectiveRisk;`;
content = content.replace(riskAnchor, newRiskAnchor);

const uiAnchor = `<span className="text-red-400">Risk: {op.risk}%</span>`;
const newUiAnchor = `<span className="text-red-400">
                            Risk: {hasMercCrew ? Math.max(0, op.risk - 10) : op.risk}%
                            {hasMercCrew && <span className="text-xs ml-1 text-[#22d3ee]">(-10%)</span>}
                          </span>`;
content = content.replace(uiAnchor, newUiAnchor);

writeFileSync('src/components/Syndicates.tsx', content);
