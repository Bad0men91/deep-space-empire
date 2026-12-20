import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/Store.tsx', 'utf-8');

const anchor = `  const filteredItems = items.filter(item => {`;

const newCode = `  const allAvailableItems = [...items];
  
  if (activeCharacter?.reputation?.['Hutt'] && activeCharacter.reputation['Hutt'] >= 50) {
    allAvailableItems.push({
      id: 'hutt_spice_cruiser_ex',
      name: 'Hutt Cartel Spice Cruiser',
      category: 'ships',
      price: 250000,
      description: 'An exclusive, heavily armored cruiser usually reserved for high-ranking Cartel lieutenants. [Hutt Ally Exclusive]'
    } as StoreItem);
    allAvailableItems.push({
      id: 'hutt_heavy_blaster_ex',
      name: 'Cartel Enforcer Heavy Blaster',
      category: 'weapons',
      price: 15000,
      description: 'A devastating weapon favored by Hutt enforcers. Unregistered and highly illegal. [Hutt Ally Exclusive]'
    } as StoreItem);
  }

  if (activeCharacter?.reputation?.['Empire'] && activeCharacter.reputation['Empire'] >= 50) {
    allAvailableItems.push({
      id: 'imperial_tie_defender_ex',
      name: 'TIE/d "Defender" Multi-Role Starfighter',
      category: 'ships',
      price: 500000,
      description: 'An experimental, high-performance Imperial starfighter with deflector shields and hyperdrive. [Empire Ally Exclusive]'
    } as StoreItem);
    allAvailableItems.push({
      id: 'imperial_officer_droid_ex',
      name: 'KX-series Security Droid',
      category: 'droids',
      price: 85000,
      description: 'A towering Imperial security droid programmed for tactical analysis and brutal enforcement. [Empire Ally Exclusive]'
    } as StoreItem);
  }
  
  if (activeCharacter?.reputation?.['Rebellion'] && activeCharacter.reputation['Rebellion'] >= 50) {
    allAvailableItems.push({
      id: 'rebel_u_wing_ex',
      name: 'UT-60D U-wing Starfighter',
      category: 'ships',
      price: 180000,
      description: 'A dedicated troop transport and gunship pivotal to Alliance special operations. [Rebel Ally Exclusive]'
    } as StoreItem);
  }

  const filteredItems = allAvailableItems.filter(item => {`;

content = content.replace(anchor, newCode);
writeFileSync('src/components/Store.tsx', content);
