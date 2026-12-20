import { BeastTemplate, CatchingEquipment } from '../types';

export const CATCHING_EQUIPMENT_CATALOG: CatchingEquipment[] = [
  {
    id: 'catch_electro_net',
    name: 'Electro-Net Launcher',
    category: 'trap',
    tier: 1,
    catchBonusPct: 20,
    pacifyBonusPct: 10,
    priceCredits: 1200,
    description: 'Fires an energized monofilament shock net that entangles small-to-medium nimble beasts without causing permanent injury.',
    iconName: 'Zap',
    imageUrl: ''
  },
  {
    id: 'catch_pheromone_bait',
    name: 'Synthetic Pheromone Bait',
    category: 'bait',
    tier: 1,
    catchBonusPct: 15,
    pacifyBonusPct: 35,
    priceCredits: 800,
    description: 'A canister of broad-spectrum biological attractants. Drastically reduces creature agitation and prevents wild beasts from fleeing.',
    iconName: 'Sparkles',
    imageUrl: ''
  },
  {
    id: 'catch_sonic_lure',
    name: 'Sonic Pacification Whistle',
    category: 'lure',
    tier: 2,
    catchBonusPct: 25,
    pacifyBonusPct: 30,
    priceCredits: 3500,
    description: 'Emits an ultrasonic sub-audible harmonic wave that soothes aggressive predator instincts and opens psychological bonds.',
    iconName: 'Radio',
    imageUrl: ''
  },
  {
    id: 'catch_cryo_trap',
    name: 'Cryo-Stasis Containment Trap',
    category: 'trap',
    tier: 3,
    catchBonusPct: 40,
    pacifyBonusPct: 20,
    priceCredits: 8500,
    description: 'Deploys a sub-zero containment field that rapidly cools a creature into harmless suspended animation for secure transport.',
    iconName: 'Box',
    imageUrl: ''
  },
  {
    id: 'catch_heavy_cage',
    name: 'Reinforced Titansteel Stun Cage',
    category: 'cage',
    tier: 4,
    catchBonusPct: 55,
    pacifyBonusPct: 15,
    priceCredits: 22000,
    description: 'Heavy-duty magnetic field cage with reinforced shock dampers. Mandatory equipment for capturing Alpha and Mythic Apex behemoths.',
    iconName: 'Shield',
    imageUrl: ''
  },
  {
    id: 'catch_force_whistle',
    name: 'Force-Attuned Taming Whistle',
    category: 'whistle',
    tier: 4,
    catchBonusPct: 65,
    pacifyBonusPct: 50,
    priceCredits: 45000,
    description: 'Forged with Starcore slivers. Bridges the Beastmaster telepathic mind-link with the wild creature through the living Force.',
    iconName: 'Sparkles',
    imageUrl: ''
  }
];

export const BEAST_SPECIES_CATALOG: BeastTemplate[] = [
  // --- MYTHIC APEX BEASTS (Magnus-Gatto Prime & Mythic Worlds) ---
  {
    id: 'beast_gattomagnus_behemoth',
    species: 'Gattomagnus Primal Behemoth',
    defaultName: 'Apex Gatto Behemoth',
    rarity: 'Mythic Apex',
    nativePlanets: ['Magnus-Gatto Prime'],
    biome: 'Primeval Redwood Sanctuary & Obsidian Ridges',
    habitatDescription: 'Colossal six-legged primal beast with armored chitin plates and Force-conductive bone crests. Native to the untouched wilderness of Warlord Vexar Gatto and Archon Magnus birthplace.',
    baseHealth: 1250,
    baseSpeed: 55,
    baseDamage: 380,
    temperament: 'Apex Predator',
    catchDifficulty: 10,
    preferredBait: 'Starcore-Infused Meat & Primal Herbs',
    requiredGearTier: 4,
    abilities: [
      { name: 'Primal Thunder Stomp', description: 'Crushes the earth, causing massive kinetic shockwave and 2-turn stun.', iconName: 'Flame', damageBoost: 80, effect: 'stun' },
      { name: 'Ancient Obsidian Chitin', description: 'Hardened scales reflect 40% incoming pulse and starblade strikes.', iconName: 'Shield', effect: 'shield' },
      { name: 'Twin Obsidian Roar', description: 'Unleashes a blood-curdling roar echoing the fury of the ancient Dark Lords.', iconName: 'Zap', damageBoost: 60, effect: 'roar' }
    ],
    marketValue: 350000,
    imageUrl: '',
    colorGradient: 'from-amber-600 via-red-900 to-black'
  },
  {
    id: 'beast_gatto_shadow_stalker',
    species: 'Gatto Shadow-Stalker',
    defaultName: 'Obsidian Stalker',
    rarity: 'Mythic Apex',
    nativePlanets: ['Magnus-Gatto Prime', 'Aethelgard'],
    biome: 'Primeval Mist Highlands & Shadow Nexus',
    habitatDescription: 'Feline shadow predator that can phase through natural cloaking fields. Revered by the ancient Gatto beastmaster clans.',
    baseHealth: 750,
    baseSpeed: 98,
    baseDamage: 290,
    temperament: 'Fierce',
    catchDifficulty: 9,
    preferredBait: 'Synthetic Pheromone Bait',
    requiredGearTier: 4,
    abilities: [
      { name: 'Void Pounce', description: 'Teleports behind the target with lightning velocity, delivering critical slash.', iconName: 'Zap', damageBoost: 75, effect: 'charge' },
      { name: 'Shadow Cloak', description: 'Blends into optical shadows, boosting dodge by 60%.', iconName: 'Eye', effect: 'shield' }
    ],
    marketValue: 240000,
    imageUrl: '',
    colorGradient: 'from-purple-900 via-indigo-950 to-black'
  },
  {
    id: 'beast_magnus_obsidian_wurm',
    species: 'Magnus Obsidian Wurm',
    defaultName: 'Dread Earth-Wurm',
    rarity: 'Mythic Apex',
    nativePlanets: ['Magnus-Gatto Prime'],
    biome: 'Deep Magma Fissures & Iron-Totem Valleys',
    habitatDescription: 'Subterranean armored serpent that tunnels through basalt rock beneath the tribal homelands of Archon Magnus.',
    baseHealth: 1400,
    baseSpeed: 45,
    baseDamage: 340,
    temperament: 'Apex Predator',
    catchDifficulty: 9,
    preferredBait: 'Ionized Mineral Chunks',
    requiredGearTier: 4,
    abilities: [
      { name: 'Basalt Tremor', description: 'Burrows underground and erupts beneath enemies.', iconName: 'Flame', damageBoost: 90, effect: 'stun' },
      { name: 'Molten Acid Spray', description: 'Spews superheated magma bile that dissolves armor.', iconName: 'Zap', damageBoost: 50, effect: 'poison' }
    ],
    marketValue: 280000,
    imageUrl: '',
    colorGradient: 'from-red-900 via-orange-950 to-stone-900'
  },

  // --- ALPHA TIER BEASTS ---
  {
    id: 'beast_bull_rancor',
    species: 'Bull Titan Maw',
    defaultName: 'Gorefang',
    rarity: 'Alpha',
    nativePlanets: ['Bloodmist', 'Lumiflora', 'Lehon / Rakata Prime'],
    biome: 'Swamps of Sacrifice & Fungal Jungles',
    habitatDescription: 'Massive hulking bipedal carnivore with thick hide capable of withstanding heavy pulse bolts.',
    baseHealth: 950,
    baseSpeed: 30,
    baseDamage: 260,
    temperament: 'Apex Predator',
    catchDifficulty: 8,
    preferredBait: 'Raw Sand Mammoth Haunch',
    requiredGearTier: 3,
    abilities: [
      { name: 'Titan Maw Crush', description: 'Smashes foes with dual claws for catastrophic damage.', iconName: 'Flame', damageBoost: 70, effect: 'stun' },
      { name: 'Thick Armored Hide', description: 'Reduces all incoming kinetic damage by 30%.', iconName: 'Shield', effect: 'shield' }
    ],
    marketValue: 140000,
    imageUrl: '',
    colorGradient: 'from-stone-700 via-amber-950 to-stone-900'
  },
  {
    id: 'beast_acklay',
    species: 'Mantis Stalker',
    defaultName: 'Razor-Claw',
    rarity: 'Alpha',
    nativePlanets: ['Lumiflora', 'Chitin Hive'],
    biome: 'Fungal Groves & Petranaki Arena Grounds',
    habitatDescription: 'Six-legged crustacean reptilian predator with razor-sharp scythe forelimbs and razor teeth.',
    baseHealth: 680,
    baseSpeed: 82,
    baseDamage: 220,
    temperament: 'Fierce',
    catchDifficulty: 7,
    preferredBait: 'Spiced Meat',
    requiredGearTier: 3,
    abilities: [
      { name: 'Scythe Strike', description: 'Impales target with razor-sharp chitin claws.', iconName: 'Crosshair', damageBoost: 55, effect: 'charge' },
      { name: 'Venomous Hiss', description: 'Terrifies enemies, lowering their attack accuracy.', iconName: 'Zap', effect: 'roar' }
    ],
    marketValue: 95000,
    imageUrl: '',
    colorGradient: 'from-emerald-800 via-teal-950 to-slate-900'
  },
  {
    id: 'beast_terentatek',
    species: 'Void Fiend',
    defaultName: 'Blood-Drinker',
    rarity: 'Alpha',
    nativePlanets: ['Veyron Abyss', 'Origin Spire', 'Umbra Prime', 'Veyron Abyss'],
    biome: 'Valley of the Dark Lords & Ruined Academies',
    habitatDescription: 'Monstrous creature warped by the dark side of the Aether that feeds on the blood of Force-sensitives. Highly resistant to Force attacks.',
    baseHealth: 1100,
    baseSpeed: 40,
    baseDamage: 280,
    temperament: 'Apex Predator',
    catchDifficulty: 9,
    preferredBait: 'Starcore-Infused Meat',
    requiredGearTier: 4,
    abilities: [
      { name: 'Force Immunity Aura', description: 'Completely shrugs off hostile Force mind tricks and slows.', iconName: 'Shield', effect: 'force_aura' },
      { name: 'Dune-Raider Cleave', description: 'Sweeps massive spiked tusks through defensive ranks.', iconName: 'Flame', damageBoost: 65, effect: 'charge' }
    ],
    marketValue: 190000,
    imageUrl: '',
    colorGradient: 'from-red-950 via-slate-900 to-black'
  },
  {
    id: 'beast_krayt_wyrmling',
    species: 'Dune Wyrm Wyrmling',
    defaultName: 'Dune Sovereign',
    rarity: 'Alpha',
    nativePlanets: ['Solara Dune', 'Cinderdrift'],
    biome: 'Deep Dune Sea & Sinking Fields',
    habitatDescription: 'Juvenile desert apex leviathan known to produce precious dragon pearls in its gizzard.',
    baseHealth: 880,
    baseSpeed: 50,
    baseDamage: 250,
    temperament: 'Apex Predator',
    catchDifficulty: 8,
    preferredBait: 'Live Dune Lizard Bait',
    requiredGearTier: 3,
    abilities: [
      { name: 'Venom Spit', description: 'Ejects caustic digestive enzymes that burn through metal.', iconName: 'Zap', damageBoost: 50, effect: 'poison' },
      { name: 'Dune Thrash', description: 'Churns the sand beneath foes, knocking them off balance.', iconName: 'Flame', effect: 'stun' }
    ],
    marketValue: 160000,
    imageUrl: '',
    colorGradient: 'from-amber-700 via-orange-950 to-stone-900'
  },

  // --- RARE BEASTS ---
  {
    id: 'beast_loth_wolf',
    species: 'Steppe Hound',
    defaultName: 'Silvermane',
    rarity: 'Rare',
    nativePlanets: ['Steppehaven', 'Magnus-Gatto Prime'],
    biome: 'Grass Plains & Sacred Mountain Valleys',
    habitatDescription: 'Majestic Force-connected giant canines with mysterious hyper-spatial traversing abilities.',
    baseHealth: 480,
    baseSpeed: 95,
    baseDamage: 160,
    temperament: 'Territorial',
    catchDifficulty: 6,
    preferredBait: 'Loth-Fruit & Fresh Game',
    requiredGearTier: 2,
    abilities: [
      { name: 'Force Howl', description: 'Disorients enemies with resonant telepathic waves.', iconName: 'Radio', damageBoost: 35, effect: 'roar' },
      { name: 'Hyperspace Dash', description: 'Surges forward with instantaneous speed, dodging next incoming attack.', iconName: 'Zap', effect: 'shield' }
    ],
    marketValue: 65000,
    imageUrl: '',
    colorGradient: 'from-cyan-900 via-slate-900 to-blue-950'
  },
  {
    id: 'beast_nexu',
    species: 'Razor Lynx',
    defaultName: 'Ghost-Fang',
    rarity: 'Rare',
    nativePlanets: ['Cholganna', 'Sylvanor', 'Lumiflora'],
    biome: 'Bamboo Forests & Lower Shadowlands',
    habitatDescription: 'Agile four-eyed predatory cat with quill-spiked back, split tail, and needle teeth.',
    baseHealth: 380,
    baseSpeed: 92,
    baseDamage: 145,
    temperament: 'Fierce',
    catchDifficulty: 6,
    preferredBait: 'Fresh Meat Haunch',
    requiredGearTier: 2,
    abilities: [
      { name: 'Bleeding Rake', description: 'Tears deep lacerations that bleed over 3 rounds.', iconName: 'Flame', damageBoost: 40, effect: 'poison' },
      { name: 'Tree Pounce', description: 'Strikes from high elevation with critical kinetic force.', iconName: 'Crosshair', damageBoost: 45, effect: 'charge' }
    ],
    marketValue: 48000,
    imageUrl: '',
    colorGradient: 'from-orange-600 via-red-900 to-slate-900'
  },
  {
    id: 'beast_varactyl',
    species: 'Ridge Runner',
    defaultName: 'Boga',
    rarity: 'Rare',
    nativePlanets: ['Sinkhole Prime', 'Sylvanor', 'Aethelgard'],
    biome: 'Sinkhole Cliffs & Forest Canopy',
    habitatDescription: 'Large herbivorous reptavian with magnificent feather crests. Legendary for steep cliff scaling and high-speed mount riding.',
    baseHealth: 540,
    baseSpeed: 96,
    baseDamage: 90,
    temperament: 'Docile',
    catchDifficulty: 5,
    preferredBait: 'Meiloorun Fruit & Sweet Berries',
    requiredGearTier: 2,
    abilities: [
      { name: 'War Cry Call', description: 'Inspires rider and allies, boosting movement speed by 25%.', iconName: 'Radio', effect: 'roar' },
      { name: 'Talon Kick', description: 'Defensive thrust with powerful rear talons.', iconName: 'Zap', damageBoost: 30, effect: 'stun' }
    ],
    marketValue: 52000,
    imageUrl: '',
    colorGradient: 'from-teal-600 via-emerald-900 to-slate-950'
  },
  {
    id: 'beast_ysalamiri',
    species: 'Null-Lizard',
    defaultName: 'Null-Bubble',
    rarity: 'Rare',
    nativePlanets: ['Myrkr', 'Aethelgard', 'Magnus-Gatto Prime'],
    biome: 'Great Ormik Tree Groves',
    habitatDescription: 'Furry lizard-like creatures that naturally generate a Force-neutralizing bubble to hide from vornskrs.',
    baseHealth: 220,
    baseSpeed: 15,
    baseDamage: 20,
    temperament: 'Docile',
    catchDifficulty: 7,
    preferredBait: 'Nutrient Tree Moss',
    requiredGearTier: 2,
    abilities: [
      { name: 'Force Null Field', description: 'Creates a 10-meter dead zone where Aether Powers cannot be cast.', iconName: 'Shield', effect: 'force_aura' }
    ],
    marketValue: 85000,
    imageUrl: '',
    colorGradient: 'from-amber-500 via-stone-800 to-slate-900'
  },
  {
    id: 'beast_tukata',
    species: "Tuk'ata (Obsidian Hound)",
    defaultName: 'Dread-Stalker',
    rarity: 'Rare',
    nativePlanets: ['Veyron Abyss', 'Veyron Abyss', 'Umbra Prime'],
    biome: 'Ancient Tombs & Obsidian Ruins',
    habitatDescription: 'Fierce, highly intelligent Obsidian hounds endowed with poison stingers, horned ridges, and pack telepathy.',
    baseHealth: 420,
    baseSpeed: 88,
    baseDamage: 150,
    temperament: 'Fierce',
    catchDifficulty: 6,
    preferredBait: 'Spiced Meat',
    requiredGearTier: 2,
    abilities: [
      { name: 'Dark Poison Stinger', description: 'Stabs with venomous tail that slows and drains vitality.', iconName: 'Zap', damageBoost: 35, effect: 'poison' },
      { name: 'Pack Frenzy', description: 'Boosts attack power when fighting alongside other beasts.', iconName: 'Flame', damageBoost: 40, effect: 'charge' }
    ],
    marketValue: 58000,
    imageUrl: '',
    colorGradient: 'from-red-900 via-rose-950 to-black'
  },

  // --- UNCOMMON BEASTS ---
  {
    id: 'beast_massiff',
    species: 'Massiff',
    defaultName: 'Snarl',
    rarity: 'Uncommon',
    nativePlanets: ['Solara Dune', 'Chitin Hive', 'Cinderdrift'],
    biome: 'Canyons & Rocky Encampments',
    habitatDescription: 'Stocky quadruped reptile-canine with spiny hide, used as guard beasts by Sand People and bounty hunters.',
    baseHealth: 310,
    baseSpeed: 70,
    baseDamage: 85,
    temperament: 'Territorial',
    catchDifficulty: 4,
    preferredBait: 'Raw Sand Mammoth Scraps',
    requiredGearTier: 1,
    abilities: [
      { name: 'Bone Crushing Bite', description: 'Bites into armor plating with heavy jaw pressure.', iconName: 'Crosshair', damageBoost: 25, effect: 'stun' }
    ],
    marketValue: 18000,
    imageUrl: '',
    colorGradient: 'from-amber-600 via-stone-800 to-stone-900'
  },
  {
    id: 'beast_blurrg',
    species: 'Crag Runner',
    defaultName: 'Chomp',
    rarity: 'Uncommon',
    nativePlanets: ['Bramble Moon', 'Kaeloria', 'Solara Dune'],
    biome: 'Savannahs, Scrublands & Forest Flats',
    habitatDescription: 'Two-legged stout draft beasts with massive gaping jaws and thick hides. Reliable and stubborn mounts.',
    baseHealth: 450,
    baseSpeed: 55,
    baseDamage: 75,
    temperament: 'Skittish',
    catchDifficulty: 3,
    preferredBait: 'Sweet Tubers & Grain',
    requiredGearTier: 1,
    abilities: [
      { name: 'Headbutt Charge', description: 'Rams into enemies with heavy skull.', iconName: 'Shield', damageBoost: 25, effect: 'charge' }
    ],
    marketValue: 15000,
    imageUrl: '',
    colorGradient: 'from-lime-700 via-emerald-950 to-slate-900'
  },
  {
    id: 'beast_gundark',
    species: 'Crag Brute',
    defaultName: 'Brawler',
    rarity: 'Uncommon',
    nativePlanets: ['Vanqor', 'Sylvanor', 'Umbra Prime'],
    biome: 'Subterranean Caverns & Jungle Valleys',
    habitatDescription: 'Four-armed primate brute known across the galaxy for extreme physical ferocity and acute hearing.',
    baseHealth: 510,
    baseSpeed: 65,
    baseDamage: 120,
    temperament: 'Fierce',
    catchDifficulty: 5,
    preferredBait: 'Fresh Meat',
    requiredGearTier: 2,
    abilities: [
      { name: 'Four-Armed Pummel', description: 'Unleashes a flurry of strikes with four muscular fists.', iconName: 'Flame', damageBoost: 40, effect: 'stun' }
    ],
    marketValue: 28000,
    imageUrl: '',
    colorGradient: 'from-orange-800 via-amber-950 to-stone-900'
  },

  // --- COMMON BEASTS ---
  {
    id: 'beast_loth_cat',
    species: 'Steppe Lynx',
    defaultName: 'Scrappy',
    rarity: 'Common',
    nativePlanets: ['Steppehaven', 'Aethelgard Prime', 'Veridia'],
    biome: 'Grassy Hills & Spaceport Back-Alleys',
    habitatDescription: 'Small feline predator with wide expressive eyes and sharp temper. Excellent rodent hunters and loyal ship mascots.',
    baseHealth: 110,
    baseSpeed: 95,
    baseDamage: 30,
    temperament: 'Skittish',
    catchDifficulty: 2,
    preferredBait: 'Azure Nectar Bowl & Dried Fish',
    requiredGearTier: 1,
    abilities: [
      { name: 'Quick Reflexes', description: 'Dojack evasive leap, reducing trap damage.', iconName: 'Zap', effect: 'shield' }
    ],
    marketValue: 4500,
    imageUrl: '',
    colorGradient: 'from-amber-400 to-orange-600'
  },
  {
    id: 'beast_dewback',
    species: 'Dune Lizard',
    defaultName: 'Slowpoke',
    rarity: 'Common',
    nativePlanets: ['Solara Dune', 'Cinderdrift', 'Chitin Hive'],
    biome: 'Dune Plains & Moisture Farms',
    habitatDescription: 'Large, docile green reptiles native to desert climates. Ideal mounts for arid conditions.',
    baseHealth: 420,
    baseSpeed: 35,
    baseDamage: 45,
    temperament: 'Docile',
    catchDifficulty: 2,
    preferredBait: 'Moisture Vapor & Scrub Grass',
    requiredGearTier: 1,
    abilities: [
      { name: 'Tail Sweep', description: 'Sweeps heavy tail across low attackers.', iconName: 'Shield', damageBoost: 15, effect: 'stun' }
    ],
    marketValue: 7500,
    imageUrl: '',
    colorGradient: 'from-emerald-700 via-stone-800 to-stone-900'
  },
  {
    id: 'beast_bantha',
    species: 'Sand Mammoth',
    defaultName: 'Woolly',
    rarity: 'Common',
    nativePlanets: ['Solara Dune', 'Sylvanor', 'Bramble Moon'],
    biome: 'Canyons & Grasslands',
    habitatDescription: 'Mammoth shaggy beasts with spiral horns, highly prized for azure nectar and heavy cargo haulage.',
    baseHealth: 600,
    baseSpeed: 25,
    baseDamage: 55,
    temperament: 'Docile',
    catchDifficulty: 2,
    preferredBait: 'Grain Bales',
    requiredGearTier: 1,
    abilities: [
      { name: 'Horn Trample', description: 'Slow, heavy charge that knocks targets flat.', iconName: 'Flame', damageBoost: 25, effect: 'charge' }
    ],
    marketValue: 9000,
    imageUrl: '',
    colorGradient: 'from-stone-600 via-amber-950 to-stone-900'
  }
];

// Helper function to pick random wild fauna on any planet
export function getWildFaunaForPlanet(planetName: string): BeastTemplate[] {
  // Check exact native planets
  const exactMatches = BEAST_SPECIES_CATALOG.filter(b => 
    b.nativePlanets.some(p => p.toLowerCase() === planetName.toLowerCase())
  );
  if (exactMatches.length > 0) return exactMatches;

  // Fallback planetary ecosystem distribution
  const planetLower = planetName.toLowerCase();
  if (planetLower.includes('gatto') || planetLower.includes('magnus') || planetLower.includes('aethelgard')) {
    return BEAST_SPECIES_CATALOG.filter(b => b.rarity === 'Mythic Apex' || b.rarity === 'Alpha' || b.species.includes('Steppe Hound') || b.species.includes('Null-Lizard'));
  }
  if (planetLower.includes('Lumiflora') || planetLower.includes('Sylvanor') || planetLower.includes('bloodmist') || planetLower.includes('Mirefall')) {
    return BEAST_SPECIES_CATALOG.filter(b => b.rarity === 'Alpha' || b.rarity === 'Rare' || b.species.includes('Razor Lynx') || b.species.includes('Titan Maw') || b.species.includes('Mantis Stalker'));
  }
  if (planetLower.includes('Veyron Abyss') || planetLower.includes('Veyron Abyss') || planetLower.includes('dromund')) {
    return BEAST_SPECIES_CATALOG.filter(b => b.species.includes("Tuk'ata") || b.species.includes('Void Fiend'));
  }
  if (planetLower.includes('Solara Dune') || planetLower.includes('Cinderdrift') || planetLower.includes('chitin hive')) {
    return BEAST_SPECIES_CATALOG.filter(b => b.species.includes('Dune Lizard') || b.species.includes('Sand Mammoth') || b.species.includes('Massiff') || b.species.includes('Dune Wyrm'));
  }
  
  // Default general wilderness fauna
  return BEAST_SPECIES_CATALOG.filter(b => b.rarity === 'Common' || b.rarity === 'Uncommon' || b.rarity === 'Rare');
}
