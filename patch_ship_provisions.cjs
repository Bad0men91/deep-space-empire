const fs = require('fs');
let content = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

// 1. Add state for shipProvisions
content = content.replace(
  "const [availableProvisions, setAvailableProvisions] = useState<any[]>([]);",
  "const [availableProvisions, setAvailableProvisions] = useState<any[]>([]);\n  const [shipProvisions, setShipProvisions] = useState<any[]>([]);"
);

// 2. Fetch shipProvisions
const fetchTarget = `const invSnap = await getDocs(invQ);
          const allItems = invSnap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));`;

const fetchReplacement = `const invSnap = await getDocs(invQ);
          const allItems = invSnap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));

          const shipInvQ = query(collection(db, 'inventory'), where('shipId', '==', id), where('equipped', '==', true), where('category', '==', 'provisions'));
          const shipInvSnap = await getDocs(shipInvQ);
          const sProvs = shipInvSnap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));
          setShipProvisions(sProvs);`;

content = content.replace(fetchTarget, fetchReplacement);

// 3. Fix starvation mechanic to use shipProvisions instead of provisions
const starveTarget = `// Starvation mechanic: if empty provisions, hurt morale on load
          const provisions = allItems.filter(i => i.category === 'provisions');
          if (provisions.length === 0 && shipData.crewMorale > 0) {`;

const starveReplacement = `// Starvation mechanic: if empty provisions, hurt morale on load
          if (sProvs.length === 0 && shipData.crewMorale > 0) {`;

content = content.replace(starveTarget, starveReplacement);

fs.writeFileSync('src/components/ShipManager.tsx', content);
console.log("Patched fetching and state.");
