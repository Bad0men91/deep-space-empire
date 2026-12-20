import { PlanetaryCoordinate, Commodity, DeepSpaceAnomaly, CraftingPart, CustomWeaponRecipe, TerritorySector, TurfOperation } from '../types';

export const GALAXY_PLANETS: PlanetaryCoordinate[] = [
  {
    "id": "Aethelgard Prime",
    "name": "Aethelgard Prime",
    "sector": "Core Worlds",
    "coordinates": {
      "x": 50,
      "y": 48
    },
    "fuelRequired": 15,
    "securityRating": "High Sec",
    "controllingFaction": "Dark Order",
    "hazardsLevel": 2,
    "description": "The glittering ecumenopolis capital, heavily monitored by Dark Order orbital garrisons.",
    "imageUrl": ""
  },
  {
    "id": "Valkor",
    "name": "Valkor",
    "sector": "Core Worlds",
    "coordinates": {
      "x": 48,
      "y": 55
    },
    "fuelRequired": 12,
    "securityRating": "Medium Sec",
    "controllingFaction": "Independent",
    "hazardsLevel": 3,
    "description": "Industrial starship manufacturing hub famous for fearless pilots, grav-bike races, and smuggler dens.",
    "imageUrl": ""
  },
  {
    "id": "Valdris",
    "name": "Valdris",
    "sector": "Valdris Sector",
    "coordinates": {
      "x": 30,
      "y": 30
    },
    "fuelRequired": 25,
    "securityRating": "Contested",
    "controllingFaction": "Iron Vanguard",
    "hazardsLevel": 4,
    "description": "The ancestral homeworld of warrior clans, defended by valdrium-clad sentinels and deep coverts.",
    "imageUrl": ""
  },
  {
    "id": "nar_shaddaa",
    "name": "Neon Spire",
    "sector": "Voss Expanse",
    "coordinates": {
      "x": 75,
      "y": 60
    },
    "fuelRequired": 30,
    "securityRating": "Anarchy",
    "controllingFaction": "Voss Consortium",
    "hazardsLevel": 5,
    "description": "The Smuggler's Moon, neon-soaked vertical crime metropolis ruled by bounty hunters, syndicates, and cartels.",
    "imageUrl": ""
  },
  {
    "id": "aeros cloud",
    "name": "Aeros Cloud",
    "sector": "Mid Rim",
    "coordinates": {
      "x": 35,
      "y": 65
    },
    "fuelRequired": 20,
    "securityRating": "Medium Sec",
    "controllingFaction": "Independent",
    "hazardsLevel": 2,
    "description": "A majestic gas giant harboring Cloud City and vast Helion gas extraction refineries.",
    "imageUrl": ""
  },
  {
    "id": "Solara Dune",
    "name": "Solara Dune",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 82,
      "y": 78
    },
    "fuelRequired": 35,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "Arid desert world under twin suns, teeming with moisture farmers, Dune-Raider raiders, and Dusthaven scum.",
    "imageUrl": ""
  },
  {
    "id": "Veyron Abyss",
    "name": "Veyron Abyss",
    "sector": "Unknown Regions",
    "coordinates": {
      "x": 88,
      "y": 22
    },
    "fuelRequired": 40,
    "securityRating": "Contested",
    "controllingFaction": "The Obsidian Hand",
    "hazardsLevel": 5,
    "description": "Ancient barren tomb world of the Obsidian, where dark side nexus energies fuel the rise of The Obsidian Hand.",
    "imageUrl": ""
  },
  {
    "id": "Cryos IV",
    "name": "Cryos IV",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 22,
      "y": 85
    },
    "fuelRequired": 35,
    "securityRating": "Contested",
    "controllingFaction": "Rebels",
    "hazardsLevel": 4,
    "description": "Desolate frozen wasteland housing concealed Free Star Coalition outposts and deadly indigenous Glacier Yetis.",
    "imageUrl": ""
  },
  {
    "id": "Pyroclast",
    "name": "Pyroclast",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 70,
      "y": 88
    },
    "fuelRequired": 38,
    "securityRating": "High Sec",
    "controllingFaction": "The Obsidian Hand",
    "hazardsLevel": 5,
    "description": "Volcanic magma world dominated by obsidian fortresses, dark alchemy forges, and mining syndicates.",
    "imageUrl": ""
  },
  {
    "id": "icoset",
    "name": "Icoset",
    "sector": "Core Worlds",
    "coordinates": {
      "x": 52,
      "y": 45
    },
    "fuelRequired": 18,
    "securityRating": "High Sec",
    "controllingFaction": "Dark Order",
    "hazardsLevel": 1,
    "description": "A densely populated urban center bordered by ancient forests, harboring a sacred hidden Aegis Citadel.",
    "imageUrl": ""
  },
  {
    "id": "origin spire",
    "name": "Origin Spire",
    "sector": "Deep Core",
    "coordinates": {
      "x": 55,
      "y": 50
    },
    "fuelRequired": 30,
    "securityRating": "Contested",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A mythical world rich in the Aether, known for its dangerous storms and ancient ruined Aegis academies.",
    "imageUrl": ""
  },
  {
    "id": "voss",
    "name": "Voss",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 75,
      "y": 25
    },
    "fuelRequired": 38,
    "securityRating": "Contested",
    "controllingFaction": "Independent",
    "hazardsLevel": 3,
    "description": "Mystical and neutral world inhabited by the Voss Mystics, known for their infallible visions of the future.",
    "imageUrl": ""
  },
  {
    "id": "dromund_kaas",
    "name": "Umbra Prime",
    "sector": "Unknown Regions",
    "coordinates": {
      "x": 85,
      "y": 18
    },
    "fuelRequired": 45,
    "securityRating": "High Sec",
    "controllingFaction": "The Obsidian Hand",
    "hazardsLevel": 5,
    "description": "Dark, stormy jungle world that serves as the capital of the resurgent Obsidian Dominion and The Obsidian Hand.",
    "imageUrl": ""
  },
  {
    "id": "Veridia",
    "name": "Veridia",
    "sector": "Mid Rim",
    "coordinates": {
      "x": 55,
      "y": 70
    },
    "fuelRequired": 20,
    "securityRating": "High Sec",
    "controllingFaction": "Independent",
    "hazardsLevel": 1,
    "description": "A peaceful, idyllic world of rolling plains and beautiful architecture.",
    "imageUrl": ""
  },
  {
    "id": "Sylvanor",
    "name": "Sylvanor",
    "sector": "Mid Rim",
    "coordinates": {
      "x": 70,
      "y": 60
    },
    "fuelRequired": 25,
    "securityRating": "Contested",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A heavily forested jungle world, home to the fierce and loyal Sylvanian species.",
    "imageUrl": ""
  },
  {
    "id": "bramble moon",
    "name": "Bramble Moon",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 15,
      "y": 50
    },
    "fuelRequired": 35,
    "securityRating": "Contested",
    "controllingFaction": "Independent",
    "hazardsLevel": 3,
    "description": "A forest moon teeming with giant trees and indigenous Bramble-Kin. Site of historic battles.",
    "imageUrl": ""
  },
  {
    "id": "Pelagios",
    "name": "Pelagios",
    "sector": "Wild Space",
    "coordinates": {
      "x": 92,
      "y": 80
    },
    "fuelRequired": 45,
    "securityRating": "High Sec",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A stormy, oceanic world located beyond the Outer Rim. Famous for its cloning facilities.",
    "imageUrl": ""
  },
  {
    "id": "chitin hive",
    "name": "Chitin Hive",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 85,
      "y": 82
    },
    "fuelRequired": 38,
    "securityRating": "Contested",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A barren rocky world with massive synth-unit foundries and brutal gladiatorial arenas.",
    "imageUrl": ""
  },
  {
    "id": "Mirefall",
    "name": "Mirefall",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 18,
      "y": 75
    },
    "fuelRequired": 40,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 5,
    "description": "A murky, swamp-covered world strong with the Aether. A place of exile for Aegis Masters.",
    "imageUrl": ""
  },
  {
    "id": "yavin_4",
    "name": "Crimson Moon IV",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 80,
      "y": 40
    },
    "fuelRequired": 30,
    "securityRating": "Contested",
    "controllingFaction": "Rebels",
    "hazardsLevel": 3,
    "description": "A jungle moon containing ancient Massassi temples, utilized as a hidden Rebel base.",
    "imageUrl": ""
  },
  {
    "id": "alderaan_debris",
    "name": "Aurelia Debris Field",
    "sector": "Core Worlds",
    "coordinates": {
      "x": 45,
      "y": 45
    },
    "fuelRequired": 15,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 5,
    "description": "An asteroid field that was once a beautiful pacifist world. Now heavily scavenged.",
    "imageUrl": ""
  },
  {
    "id": "steppehaven",
    "name": "Steppehaven",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 12,
      "y": 65
    },
    "fuelRequired": 35,
    "securityRating": "Medium Sec",
    "controllingFaction": "Dark Order",
    "hazardsLevel": 2,
    "description": "A remote prairie world that gave birth to early rebellion movements.",
    "imageUrl": ""
  },
  {
    "id": "pilgrim rock",
    "name": "Pilgrim Rock",
    "sector": "Mid Rim",
    "coordinates": {
      "x": 65,
      "y": 55
    },
    "fuelRequired": 25,
    "securityRating": "High Sec",
    "controllingFaction": "Dark Order",
    "hazardsLevel": 3,
    "description": "A cold desert moon sacred to those who follow the Aether, heavily occupied and mined.",
    "imageUrl": ""
  },
  {
    "id": "Cinderdrift",
    "name": "Cinderdrift",
    "sector": "Inner Rim",
    "coordinates": {
      "x": 40,
      "y": 70
    },
    "fuelRequired": 20,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A harsh desert world littered with the wreckage of massive ancient fleet battles.",
    "imageUrl": ""
  },
  {
    "id": "bloodmist",
    "name": "Bloodmist",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 85,
      "y": 35
    },
    "fuelRequired": 42,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 5,
    "description": "A dark, blood-red planet steeped in dark side magick and home to the Bloodmist Coven.",
    "imageUrl": ""
  },
  {
    "id": "ashcore",
    "name": "Ashcore",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 28,
      "y": 72
    },
    "fuelRequired": 32,
    "securityRating": "Medium Sec",
    "controllingFaction": "Rebels",
    "hazardsLevel": 4,
    "description": "A volcanic planet with vast subterranean cities and major starship manufacturing plants.",
    "imageUrl": ""
  },
  {
    "id": "mon_cala",
    "name": "Thalassa",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 90,
      "y": 50
    },
    "fuelRequired": 36,
    "securityRating": "Contested",
    "controllingFaction": "Rebels",
    "hazardsLevel": 3,
    "description": "An aquatic world famous for its master shipbuilders and sprawling underwater cities.",
    "imageUrl": ""
  },
  {
    "id": "Kaeloria",
    "name": "Kaeloria",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 80,
      "y": 70
    },
    "fuelRequired": 34,
    "securityRating": "Contested",
    "controllingFaction": "Independent",
    "hazardsLevel": 3,
    "description": "Homeworld of the Kaelorians, characterized by extreme temperatures and lucrative spice mines.",
    "imageUrl": ""
  },
  {
    "id": "Obsidian Rift",
    "name": "Obsidian Rift",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 95,
      "y": 90
    },
    "fuelRequired": 48,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 5,
    "description": "A desolate, forbidden world scarred by an ancient superweapon and littered with petrified warriors.",
    "imageUrl": ""
  },
  {
    "id": "illum",
    "name": "Illum",
    "sector": "Unknown Regions",
    "coordinates": {
      "x": 85,
      "y": 12
    },
    "fuelRequired": 50,
    "securityRating": "High Sec",
    "controllingFaction": "Dark Order",
    "hazardsLevel": 5,
    "description": "A frozen world rich in starcore crystals, heavily excavated to power superweapons.",
    "imageUrl": ""
  },
  {
    "id": "kryllia prime",
    "name": "Kryllia Prime",
    "sector": "Unknown Regions",
    "coordinates": {
      "x": 75,
      "y": 5
    },
    "fuelRequired": 60,
    "securityRating": "High Sec",
    "controllingFaction": "Independent",
    "hazardsLevel": 5,
    "description": "The icy, heavily fortified homeworld of the Kryllian Directorate, hidden deep in the Unknown Regions.",
    "imageUrl": ""
  },
  {
    "id": "null terminus",
    "name": "Null Terminus",
    "sector": "Unknown Regions",
    "coordinates": {
      "x": 98,
      "y": 2
    },
    "fuelRequired": 80,
    "securityRating": "Anarchy",
    "controllingFaction": "The Obsidian Hand",
    "hazardsLevel": 5,
    "description": "A hidden, lightning-swept Obsidian redoubt accessible only via specific wayfinders.",
    "imageUrl": ""
  },
  {
    "id": "canto_bight",
    "name": "Cantonica",
    "sector": "Corporate Sector",
    "coordinates": {
      "x": 85,
      "y": 30
    },
    "fuelRequired": 35,
    "securityRating": "High Sec",
    "controllingFaction": "Independent",
    "hazardsLevel": 1,
    "description": "A desert planet known for Gilded Spire, a luxurious casino city catering to the galaxy's ultra-rich.",
    "imageUrl": ""
  },
  {
    "id": "lotho_minor",
    "name": "Lotho Minor",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 20,
      "y": 35
    },
    "fuelRequired": 40,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 5,
    "description": "A massive junk planet completely covered in trash, acid rain, and hostile scavengers.",
    "imageUrl": ""
  },
  {
    "id": "xylar_prime",
    "name": "Xylar Prime",
    "sector": "Deep Void",
    "coordinates": {
      "x": -10,
      "y": 110
    },
    "fuelRequired": 85,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 5,
    "description": "A rogue planet drifting outside the galactic plane, emitting strange, hypnotic radio signals.",
    "imageUrl": ""
  },
  {
    "id": "aethelgard",
    "name": "Aethelgard",
    "sector": "Wild Space",
    "coordinates": {
      "x": 120,
      "y": -20
    },
    "fuelRequired": 95,
    "securityRating": "Contested",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A lush, bioluminescent paradise completely cut off from hyperspace lanes, accessible only by ancient compasses.",
    "imageUrl": ""
  },
  {
    "id": "Lumiflora",
    "name": "Lumiflora",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 86,
      "y": 42
    },
    "fuelRequired": 38,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A vibrant, bioluminescent jungle world covered in colossal fungal spires, home to fierce Acklays and Jungle Titan Maws.",
    "imageUrl": ""
  },
  {
    "id": "zeffo",
    "name": "Zeffo",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 32,
      "y": 28
    },
    "fuelRequired": 42,
    "securityRating": "Contested",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A stormy, windswept world of crumbling ancient Zeffo Sage tombs, ice caves, and Scazz dens.",
    "imageUrl": ""
  },
  {
    "id": "frontier spire",
    "name": "Frontier Spire",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 16,
      "y": 78
    },
    "fuelRequired": 36,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 3,
    "description": "A remote outpost on the galaxy's edge characterized by massive petrified spires and the bustling Black Spire Outpost.",
    "imageUrl": ""
  },
  {
    "id": "bogano",
    "name": "Bogano",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 25,
      "y": 62
    },
    "fuelRequired": 30,
    "securityRating": "Medium Sec",
    "controllingFaction": "Independent",
    "hazardsLevel": 2,
    "description": "A peaceful wetland mesa world lush with feather-grass and subterranean aquifers, guarded by indigenous Oggdo beasts.",
    "imageUrl": ""
  },
  {
    "id": "veldara",
    "name": "Veldara",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 42,
      "y": 18
    },
    "fuelRequired": 34,
    "securityRating": "Medium Sec",
    "controllingFaction": "Independent",
    "hazardsLevel": 2,
    "description": "A tranquil pastoral world of olive grasslands, blba trees, crystal caves, and ruins of the ancient Aegis Sanctuary.",
    "imageUrl": ""
  },
  {
    "id": "fang moon",
    "name": "Fang Moon (Demon Moon)",
    "sector": "Mid Rim",
    "coordinates": {
      "x": 58,
      "y": 38
    },
    "fuelRequired": 40,
    "securityRating": "Anarchy",
    "controllingFaction": "Iron Vanguard",
    "hazardsLevel": 5,
    "description": "The deadly jungle moon of Wildcrown teeming with vicious Boma beasts, Zakkegs, and ancient tomb fortresses of Valdris the Preserver.",
    "imageUrl": ""
  },
  {
    "id": "Kaldor",
    "name": "Kaldor",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 38,
      "y": 22
    },
    "fuelRequired": 32,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A post-orbital bombardment city world whose toxic Undercity is infested with terrifying mutated Rakghoul packs.",
    "imageUrl": ""
  },
  {
    "id": "rakata_prime",
    "name": "Rakata Prime (Lehon)",
    "sector": "Unknown Regions",
    "coordinates": {
      "x": 94,
      "y": 14
    },
    "fuelRequired": 55,
    "securityRating": "Contested",
    "controllingFaction": "The Obsidian Hand",
    "hazardsLevel": 5,
    "description": "An ancient tropical archipelago world where the Infinite Empire fell. Deep ocean shores harboring ancient Temple ruins and primal Titan Maws.",
    "imageUrl": ""
  },
  {
    "id": "ajan_kloss",
    "name": "Ajan Kloss",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 68,
      "y": 74
    },
    "fuelRequired": 35,
    "securityRating": "Contested",
    "controllingFaction": "Rebels",
    "hazardsLevel": 3,
    "description": "A secluded jungle world with thundering waterfalls, ancient temples, and concealed Rebel training grounds.",
    "imageUrl": ""
  },
  {
    "id": "Veyron Abyss",
    "name": "Veyron Abyss (Obsidian Wastes)",
    "sector": "Unknown Regions",
    "coordinates": {
      "x": 89,
      "y": 20
    },
    "fuelRequired": 45,
    "securityRating": "Anarchy",
    "controllingFaction": "The Obsidian Hand",
    "hazardsLevel": 5,
    "description": "A red-dust tomb world haunted by ancient Obsidian phantoms, dark Aether Nexus vortices, and prowling Tuk'ata packs.",
    "imageUrl": ""
  },
  {
    "id": "sylphoria",
    "name": "Sylphoria",
    "sector": "Deep Void",
    "coordinates": {
      "x": 115,
      "y": 92
    },
    "fuelRequired": 88,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "A mystical custom planet composed of floating anti-gravity sky-islands, aerial cloud dragons, and magnetic storms.",
    "imageUrl": ""
  },
  {
    "id": "vektor_iv",
    "name": "Vek'tor IV",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 76,
      "y": 84
    },
    "fuelRequired": 44,
    "securityRating": "High Sec",
    "controllingFaction": "Dark Order",
    "hazardsLevel": 5,
    "description": "A magma-cracked industrial fortress world surrounded by automated orbital smelting rings and magma wurms.",
    "imageUrl": ""
  },
  {
    "id": "cholganna",
    "name": "Cholganna",
    "sector": "Mid Rim",
    "coordinates": {
      "x": 62,
      "y": 68
    },
    "fuelRequired": 30,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 4,
    "description": "Untamed wilderness covered in giant bamboo rainforests. Homeworld of the deadly four-eyed Razor Lynx predator.",
    "imageUrl": ""
  },
  {
    "id": "vortex maw",
    "name": "Vortex Maw",
    "sector": "Outer Rim",
    "coordinates": {
      "x": 72,
      "y": 55
    },
    "fuelRequired": 35,
    "securityRating": "High Sec",
    "controllingFaction": "Voss Consortium",
    "hazardsLevel": 5,
    "description": "A treacherous, asteroid-battered world famous for its lucrative spice mines and the dangerous Rift Run.",
    "imageUrl": ""
  },
  {
    "id": "magnus_gatto_prime",
    "name": "Magnus-Gatto Prime",
    "sector": "Mythic Deep Void",
    "coordinates": {
      "x": 98,
      "y": 4
    },
    "fuelRequired": 120,
    "securityRating": "Anarchy",
    "controllingFaction": "Independent",
    "hazardsLevel": 5,
    "description": "An uncharted, legendary Earth-like paradise situated in the deepest fringes of the galactic void. Teeming with towering primeval redwoods, crystal waterfalls, and ancient apex beasts. It has little civilization aside from ancient Gatto & Magnus warrior tribes and sacred Force monoliths, known as the birthplace of Warlord Vexar Gatto and Archon Magnus.",
    "imageUrl": ""
  }
];

export const COMMODITIES_LIST: Commodity[] = [
  { id: 'tibanna_gas', name: 'Helion Gas', category: 'Energy', basePrice: 180, isContraband: false, description: 'Refined hypermatter pulse propellant and starship shield fuel.' },
  { id: 'hyperflux', name: 'Refined Hyperflux', category: 'Energy', basePrice: 650, isContraband: true, description: 'Extremely volatile and precious hyperdrive fuel substance.' },
  { id: 'ryll_spice', name: 'Ryll Spice', category: 'Contraband', basePrice: 420, isContraband: true, description: 'Unrefined psychoactive glitter-spice harvested from Kaeloria mines.' },
  { id: 'beskar_ore', name: 'Valdrium Ore Ingot', category: 'Metals', basePrice: 850, isContraband: false, description: 'Legendary Valkyrian iron with extreme kinetic and energy deflection.' },
  { id: 'bacta_tank', name: 'Bio-Gel Canisters', category: 'Medical', basePrice: 220, isContraband: false, description: 'High-grade synthetic healing fluid used throughout military field hospitals.' },
  { id: 'durasteel_plate', name: 'Titansteel Plates', category: 'Industrial', basePrice: 95, isContraband: false, description: 'Heavy structural armor plating for hulls and fortification bulkheads.' },
  { id: 'droid_processors', name: 'Military Synth-Unit Cores', category: 'Industrial', basePrice: 340, isContraband: false, description: 'High-speed cognitive compute units salvaged from combat battle synth-units.' },
  { id: 'blaster_gas', name: 'Ionized Pulse Gas', category: 'Energy', basePrice: 130, isContraband: false, description: 'Standard energized gas canisters for personal armaments and ship turrets.' }
];

export const CRAFTING_PARTS_CATALOG: CraftingPart[] = [
  {
    id: 'part_tuned_barrel',
    name: 'Precision Rifled Barrel',
    category: 'Barrel',
    type: 'weapon_part',
    tier: 1,
    description: 'A spiral-grooved chromium barrel that tightens particle bolt grouping and increases effective range.',
    requiredEngineering: 1,
    materialsCost: { durasteel: 4, blaster_gas: 2 },
    statModifiers: { damage: 8, critChance: 5 }
  },
  {
    id: 'part_overcharged_cell',
    name: 'Overcharged Plasma Capacitor',
    category: 'Power Cell',
    type: 'weapon_part',
    tier: 2,
    description: 'Modded power cell wired to deliver explosive high-yield discharges at the cost of heat build-up.',
    requiredEngineering: 2,
    materialsCost: { durasteel: 5, micro_circuit: 3, tibanna_gas: 2 },
    statModifiers: { damage: 16, coolingRate: -4, critChance: 8 }
  },
  {
    id: 'part_hair_trigger',
    name: 'Sensory Hair-Trigger Assembly',
    category: 'Trigger',
    type: 'weapon_part',
    tier: 2,
    description: 'Neural-feedback micro-switch that minimizes firing latency and boosts reaction speed.',
    requiredEngineering: 2,
    materialsCost: { micro_circuit: 4, plastoid: 3 },
    statModifiers: { critChance: 12 }
  },
  {
    id: 'part_stealth_baffle',
    name: 'Acoustic & Thermal Stealth Baffle',
    category: 'Baffle',
    type: 'weapon_part',
    tier: 3,
    description: 'Dampens muzzle flash and sonic crack, rendering discharges nearly invisible on scanner grids.',
    requiredEngineering: 3,
    materialsCost: { plastoid: 6, micro_circuit: 4, stealth_fiber: 2 },
    statModifiers: { stealth: 25, damage: -2 }
  },
  {
    id: 'part_beskar_reinforce',
    name: 'Forged Valdrium Reinforcement Layer',
    category: 'Plating',
    type: 'armor_part',
    tier: 4,
    description: 'Folded Valkyrian iron alloy plates capable of stopping direct pulse bolts and glancing starblade strikes.',
    requiredEngineering: 4,
    materialsCost: { beskar_flake: 5, durasteel: 8 },
    statModifiers: { defense: 35, durability: 50 }
  },
  {
    id: 'part_kyber_chamber',
    name: 'Starcore Resonance Focusing Chamber',
    category: 'Crystal Focus',
    type: 'weapon_part',
    tier: 5,
    description: 'Harmonically tuned chamber that focuses raw Aether Energy into an unyielding, plasma-cutting blade arc.',
    requiredEngineering: 5,
    materialsCost: { kyber_shard: 3, micro_circuit: 6, durasteel: 10 },
    statModifiers: { damage: 32, forceResonance: 40, critChance: 15 }
  },
  {
    id: 'part_shield_matrix',
    name: 'Deflector Micro-Emitter Matrix',
    category: 'Shield Matrix',
    type: 'armor_part',
    tier: 3,
    description: 'Personal deflector shield weave that absorbs kinetic shrapnel and redirects plasma impact.',
    requiredEngineering: 3,
    materialsCost: { micro_circuit: 5, tibanna_gas: 3, durasteel: 4 },
    statModifiers: { defense: 22 }
  }
];

export const WEAPON_RECIPES: CustomWeaponRecipe[] = [
  {
    id: 'recipe_blaster_pistol',
    name: 'Custom Heavy Pulse Pistol',
    baseCategory: 'Pulse Pistol',
    requiredLevel: 1,
    requiredEngineering: 1,
    slots: { slot1: 'Receiver', slot2: 'Barrel', slot3: 'Power Cell', slot4: 'Trigger' }
  },
  {
    id: 'recipe_sniper_rifle',
    name: 'Long-Range Disruptor Rifle',
    baseCategory: 'Sniper Rifle',
    requiredLevel: 3,
    requiredEngineering: 2,
    slots: { slot1: 'Receiver', slot2: 'Barrel', slot3: 'Power Cell', slot4: 'Scope' }
  },
  {
    id: 'recipe_vibroblade',
    name: 'Valdrium-Edged Sonic Edge',
    baseCategory: 'Sonic Edge',
    requiredLevel: 2,
    requiredEngineering: 2,
    slots: { slot1: 'Plating', slot2: 'Trigger', slot3: 'Power Cell' }
  },
  {
    id: 'recipe_mandalorian_armor',
    name: 'Custom Armored Combat Rig',
    baseCategory: 'Heavy Armor',
    requiredLevel: 4,
    requiredEngineering: 3,
    slots: { slot1: 'Plating', slot2: 'Lining', slot3: 'Shield Matrix' }
  },
  {
    id: 'recipe_kyber_saber',
    name: 'Attuned Starcore Starblade',
    baseCategory: 'Starblade / Starcore Weapon',
    requiredLevel: 5,
    requiredEngineering: 4,
    slots: { slot1: 'Receiver', slot2: 'Crystal Focus', slot3: 'Power Cell' }
  }
];

export const SECTORS_LIST: TerritorySector[] = [
  {
    id: 'core_worlds',
    name: 'Core Worlds Sector',
    region: 'Core Worlds',
    controllingFaction: 'Dark Order',
    influence: {
      'Dark Order': 65,
      'The Obsidian Hand': 15,
      'Rebels': 12,
      'Iron Vanguard': 8
    },
    flashpointActive: true,
    flashpointDescription: 'Dark Order blockade over orbital cargo routes. Rebel saboteurs attempting to slice defense grids.',
    defenseFleetStrength: 85,
    tributeYieldDaily: 2500
  },
  {
    id: 'outer_rim',
    name: 'Outer Rim Territories',
    region: 'Outer Rim',
    controllingFaction: 'Rebels',
    influence: {
      'Dark Order': 25,
      'The Obsidian Hand': 20,
      'Rebels': 45,
      'Iron Vanguard': 10
    },
    flashpointActive: false,
    defenseFleetStrength: 45,
    tributeYieldDaily: 1800
  },
  {
    id: 'hutt_space',
    name: 'Voss Expanse & Shadow Corridor',
    region: 'Voss Expanse',
    controllingFaction: 'The Obsidian Hand',
    influence: {
      'Dark Order': 10,
      'The Obsidian Hand': 55,
      'Rebels': 15,
      'Iron Vanguard': 20
    },
    flashpointActive: true,
    flashpointDescription: 'The Obsidian Hand enforcers are aggressively subjugating local spice lords to construct a secret fleet.',
    defenseFleetStrength: 70,
    tributeYieldDaily: 3200
  },
  {
    id: 'mandalore_sector',
    name: 'Valdris Enclave Sector',
    region: 'Valdris Sector',
    controllingFaction: 'Iron Vanguard',
    influence: {
      'Dark Order': 15,
      'The Obsidian Hand': 15,
      'Rebels': 10,
      'Iron Vanguard': 60
    },
    flashpointActive: false,
    defenseFleetStrength: 90,
    tributeYieldDaily: 2100
  },
  {
    id: 'unknown_regions',
    name: 'The Unknown Regions & Veyron Abyss Rift',
    region: 'Unknown Regions',
    controllingFaction: 'The Obsidian Hand',
    influence: {
      'Dark Order': 20,
      'The Obsidian Hand': 68,
      'Rebels': 5,
      'Iron Vanguard': 7
    },
    flashpointActive: true,
    flashpointDescription: 'Obsidian alchemical beacons detected. The Obsidian Hand is extracting forbidden dark chronocubes.',
    defenseFleetStrength: 92,
    tributeYieldDaily: 4000
  }
];

export const TURF_OPERATIONS_CATALOG: TurfOperation[] = [
  {
    id: 'op_smuggle',
    sectorId: 'core_worlds',
    sectorName: 'Core Worlds Sector',
    name: 'Run Dark Order Blockade',
    type: 'Smuggle',
    requiredLevel: 1,
    difficulty: 'Easy',
    influenceGain: 6,
    creditReward: 750,
    riskPenalty: 150,
    description: 'Slip through planetary customs with high-value munitions to establish underworld supply lines.'
  },
  {
    id: 'op_sabotage',
    sectorId: 'core_worlds',
    sectorName: 'Core Worlds Sector',
    name: 'Sabotage Dark Order Relay',
    type: 'Sabotage',
    requiredLevel: 2,
    difficulty: 'Medium',
    influenceGain: 12,
    creditReward: 1400,
    riskPenalty: 300,
    description: 'Plant thermal charges on the primary StarNet military relay, degrading enemy response times.'
  },
  {
    id: 'op_slice_obsidian',
    sectorId: 'hutt_space',
    sectorName: 'Voss Expanse & Shadow Corridor',
    name: 'Infiltrate Obsidian Hand Network',
    type: 'Slice Relay',
    requiredLevel: 3,
    difficulty: 'Hard',
    influenceGain: 18,
    creditReward: 2200,
    riskPenalty: 500,
    description: 'Slice into encrypted shadow terminals to expose assassination targets and siphon dark credits.'
  },
  {
    id: 'op_raid_garrison',
    sectorId: 'unknown_regions',
    sectorName: 'The Unknown Regions',
    name: 'Raid Obsidian Hand Alchemical Forge',
    type: 'Raid Garrison',
    requiredLevel: 4,
    difficulty: 'Extreme',
    influenceGain: 25,
    creditReward: 3800,
    riskPenalty: 900,
    description: 'Lead an assault on a forbidden laboratory to seize starcore fragments and dismantle Obsidian power.'
  },
  {
    id: 'op_extort',
    sectorId: 'outer_rim',
    sectorName: 'Outer Rim Territories',
    name: 'Secure Underworld Protection Ring',
    type: 'Extortion',
    requiredLevel: 2,
    difficulty: 'Easy',
    influenceGain: 8,
    creditReward: 950,
    riskPenalty: 200,
    description: 'Demand protection tribute from local moisture cartels and freelance scrap merchants.'
  }
];
