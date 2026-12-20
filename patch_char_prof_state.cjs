const fs = require('fs');
let content = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');

content = content.replace(
  'const [ships, setShips] = useState<Ship[]>([]);',
  'const [ships, setShips] = useState<Ship[]>([]);\n  const [properties, setProperties] = useState<any[]>([]);'
);

content = content.replace(
  "const shipsSnap = await getDocs(shipsQ);\n      setShips(shipsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Ship)));",
  "const shipsSnap = await getDocs(shipsQ);\n      setShips(shipsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Ship)));\n\n      const propsQ = query(collection(db, 'characters', id || '', 'properties'));\n      const propsSnap = await getDocs(propsQ);\n      setProperties(propsSnap.docs.map(d => ({ firestoreId: d.id, ...d.data() })));"
);

fs.writeFileSync('src/components/CharacterProfile.tsx', content);
