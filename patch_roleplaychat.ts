import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/RoleplayChat.tsx', 'utf-8');

const anchor = `  const [aiTyping, setAiTyping] = useState(false);`;

const newCode = `  const [aiTyping, setAiTyping] = useState(false);
  const [atmosphere, setAtmosphere] = useState('Standard Atmospheric Conditions');

  useEffect(() => {
    const atmospheres: Record<string, string[]> = {
      'Tatooine': ['Twin Suns Setting, Severe Sandstorm Warning', 'Scorching Heat, High Visibility', 'Cool Desert Night, Still Air'],
      'Coruscant': ['Acid Rain, Low Visibility', 'Heavy Air Traffic, Smog Warning', 'Clear Night, Neon Glow'],
      'Hoth': ['Sub-zero Temperatures, Blizzard Conditions', 'Clear Skies, Extreme Cold', 'Ice Storm, Limited Sensor Range'],
      'Nar Shaddaa': ['Smog, High Criminal Activity', 'Neon Glare, Chemical Rain', 'Underworld Shadows, Humid'],
      'Mandalore': ['Ash Fall, High Radiation', 'Desolate Winds, Glassed Surface', 'Clear Skies, Harsh Sunlight'],
      'Kashyyyk': ['Dense Canopy, Humid', 'Torrential Rain, Poor Visibility', 'Dappled Sunlight, Active Fauna'],
      'Endor': ['Misty Morning, Heavy Canopy', 'Cool Night, Clear Stars', 'Gentle Breeze, High Humidity'],
      'Naboo': ['Clear Skies, Pleasant Breeze', 'Light Rain, Humid', 'Warm Evening, Mild Conditions'],
      'Corellia': ['Industrial Smog, Overcast', 'Rainy, Shipyard Activity High', 'Clear Skies, Cool Breeze'],
      'Mustafar': ['Volcanic Ash, Extreme Heat', 'Lava Eruptions, Toxic Fumes', 'Smoldering Heat, Low Visibility'],
      'Geonosis': ['Scorching Heat, High Radiation', 'Sandstorm Warning, Poor Visibility', 'Dry and Arid, Still Air']
    };
    
    const key = Object.keys(atmospheres).find(k => locationName.includes(k));
    const options = key ? atmospheres[key] : ['Standard Atmosphere', 'Clear Conditions', 'Minor Atmospheric Disturbances'];
    
    const day = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    setAtmosphere(options[day % options.length]);
  }, [locationName]);`;

content = content.replace(anchor, newCode);

const uiAnchor = `      <div className="bg-[var(--color-bg-deep)] border-b border-[var(--color-border)] p-4 shrink-0 flex items-center justify-between">
        <h2 className="text-white font-bold uppercase tracking-widest">{locationName}</h2>
        <div className="flex gap-2">`;

const newUi = `      <div className="bg-[var(--color-bg-deep)] border-b border-[var(--color-border)] p-4 shrink-0 flex items-center justify-between">
        <div>
           <h2 className="text-white font-bold uppercase tracking-widest">{locationName}</h2>
           <p className="text-[10px] text-[var(--color-primary)] font-mono uppercase tracking-widest mt-1 opacity-80">Local Conditions: {atmosphere}</p>
        </div>
        <div className="flex gap-2">`;

content = content.replace(uiAnchor, newUi);

writeFileSync('src/components/RoleplayChat.tsx', content);
