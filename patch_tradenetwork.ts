import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/TradeNetwork.tsx', 'utf-8');

const anchorCargo = `  'Hyperdrive Parts': 4000,
  'Nerf Meat': 100
};`;

const newCargo = `  'Hyperdrive Parts': 4000,
  'Nerf Meat': 100,
  'Kyber Crystals (Illicit)': 25000,
  'Imperial Schematics': 50000,
  'Hutt Slag': 500
};`;
content = content.replace(anchorCargo, newCargo);

const anchorCargoArray = `const CARGO_TYPES = ['Coaxium', 'Spice', 'Beskar', 'Tibanna Gas', 'Scrap Metal', 'Glitterstim', 'Death Sticks', 'Rylothian Artwork', 'Rhydonium', 'Bacta', 'Cortosis', 'Hyperdrive Parts', 'Nerf Meat'];`;
const newCargoArray = `const CARGO_TYPES = ['Coaxium', 'Spice', 'Beskar', 'Tibanna Gas', 'Scrap Metal', 'Glitterstim', 'Death Sticks', 'Rylothian Artwork', 'Rhydonium', 'Bacta', 'Cortosis', 'Hyperdrive Parts', 'Nerf Meat', 'Kyber Crystals (Illicit)', 'Imperial Schematics', 'Hutt Slag'];`;
content = content.replace(anchorCargoArray, newCargoArray);


const anchorComponentStart = `export default function TradeNetwork() {
  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();
  const [character, setCharacter] = useState<Character | null>(null);
  const [currentPlanet, setCurrentPlanet] = useState(PLANETS[0]);`;

const newComponentStart = `export default function TradeNetwork() {
  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();
  const [character, setCharacter] = useState<Character | null>(null);
  
  const availablePlanets = useMemo(() => {
    const planets = [...PLANETS];
    if (activeCharacter?.reputation?.['Hutt'] && activeCharacter.reputation['Hutt'] >= 50) {
      planets.push('Nal Hutta (Hutt Ally Route)');
    }
    if (activeCharacter?.reputation?.['Empire'] && activeCharacter.reputation['Empire'] >= 50) {
      planets.push('Kuat Drive Yards (Empire Ally Route)');
    }
    if (activeCharacter?.reputation?.['Rebellion'] && activeCharacter.reputation['Rebellion'] >= 50) {
      planets.push('Yavin 4 (Rebel Ally Route)');
    }
    return planets;
  }, [activeCharacter]);
  
  const [currentPlanet, setCurrentPlanet] = useState(availablePlanets[0] || PLANETS[0]);
  
  useEffect(() => {
    if (!availablePlanets.includes(currentPlanet)) {
      setCurrentPlanet(availablePlanets[0] || PLANETS[0]);
    }
  }, [availablePlanets, currentPlanet]);`;

content = content.replace(anchorComponentStart, newComponentStart);

const anchorMapPlanets = `          <div className="flex flex-wrap gap-2 mb-6">
            {PLANETS.map(p => (
              <button 
                key={p}`;

const newMapPlanets = `          <div className="flex flex-wrap gap-2 mb-6">
            {availablePlanets.map(p => (
              <button 
                key={p}`;

content = content.replace(anchorMapPlanets, newMapPlanets);

const anchorCargoFilter = `                  const isVolatile = ['Spice', 'Death Sticks', 'Glitterstim'].includes(cargo);`;

const newCargoFilter = `                  const isVolatile = ['Spice', 'Death Sticks', 'Glitterstim', 'Kyber Crystals (Illicit)', 'Imperial Schematics'].includes(cargo);
                  
                  // Filter logic for exclusive cargo
                  if (cargo === 'Imperial Schematics' && (!activeCharacter?.reputation?.['Empire'] || activeCharacter.reputation['Empire'] < 50)) return null;
                  if (cargo === 'Kyber Crystals (Illicit)' && (!activeCharacter?.reputation?.['Hutt'] || activeCharacter.reputation['Hutt'] < 50)) return null;
                  `;

content = content.replace(anchorCargoFilter, newCargoFilter);

writeFileSync('src/components/TradeNetwork.tsx', content);
