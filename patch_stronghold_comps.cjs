const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

content = content.replace(
  "const [characterInventory, setCharacterInventory] = useState<InventoryItem[]>([]);",
  "const [characterInventory, setCharacterInventory] = useState<InventoryItem[]>([]);\n  const [companions, setCompanions] = useState<Companion[]>([]);"
);

fs.writeFileSync('src/components/Stronghold.tsx', content);
