const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

const target = `  const [activeTab, setActiveTab] = useState<'systems'|'storage'|'ai'|'facilities'|'defense'|'roleplay'|'quarters'|'decorations'>('systems');
  const [companions, setCompanions] = useState<Companion[]>([]);`;

const replacement = `  const [activeTab, setActiveTab] = useState<'systems'|'storage'|'ai'|'facilities'|'defense'|'roleplay'|'quarters'|'decorations'>('systems');
  const [companions, setCompanions] = useState<Companion[]>([]);

  useEffect(() => {
    if (!activeCharacter?.id) return;
    const compQ = query(collection(db, 'companions'), where('characterId', '==', activeCharacter.id));
    const unsub = onSnapshot(compQ, (snap) => {
        setCompanions(snap.docs.map(d => ({id: d.id, ...d.data()} as Companion)));
    });
    return () => unsub();
  }, [activeCharacter?.id]);`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/Stronghold.tsx', content);
