import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { getDb } from './firebase';

const baseCategories = ['real estate', 'ships', 'vehicles', 'weapons', 'sabers', 'synth-units', 'mercenaries', 'ship parts', 'crew', 'provisions', 'fuel', 'creature gear', 'beasts'];
const prefixes = ["Valkorian", "Valkyrian", "Obsidian", "Aegis", "Dark Order", "Rebel", "Bounty Hunter", "Smuggler", "Ancient", "Prototype", "Heavy", "Light", "Tactical", "Stealth", "Assault", "Korathian", "Kaelorian", "Sylvanian", "Geonosian"];
const bases = {
  'real estate': ["Outpost", "Safehouse", "Bunker", "Cantina", "Penthouse", "Hidden Base", "Space Station", "Asteroid Base", "Moisture Farm", "Spice Mine", "Luxury Mansion", "Fortified Compound", "Private Island Retreat", "Sky Palace", "Underwater Base", "Cliffside Villa", "Forest Retreat", "Desert Oasis"],
  'ships': ["YT-1300 Freighter", "Valkyrie Interceptor Starfighter", "TIE/ln Space Superiority Starfighter", "Firespray-31-class Patrol and Attack Craft", "Dreadnought Cruiser", "Corvette", "Gunship", "Hammerhead Bomber Bomber", "Dart Interceptor Interceptor", "Luxury Yacht", "Heavy Dreadnought"],
  'vehicles': ["74-Z Hover-Cycle", "X-34 Landspeeder", "AT-ST Walker", "AAT Battle Tank", "Snowspeeder", "Grav-Bike", "Desert Skiff", "Hover Train", "Ion-Racer"],
  'weapons': ["VX-44 Heavy Pulse Pistol", "MK-11 Pulse Rifle", "EE-3 Carbine Rifle", "Arc Crossbow", "Class-A Plasma Charge", "Vibro-ax", "Z-6 Rotary Pulse Cannon", "Amban Phase-pulse Pulse"],
  'sabers': ["Starcore Crystal Starblade", "Void Hunter Spinning Saber", "Curved-hilt Starblade", "Crossguard Saber", "Shoto Saber", "Obsidian Blade Relic"],
  'synth-units': ["R2-series Nav-Synth", "3PO-series Protocol Synth-Unit", "IG-series Assassin Synth-Unit", "KX-series Security Synth-Unit", "2-1B Medical Synth-Unit", "Viper Probe Synth-Unit", "DUM-series Pit Synth-Unit"],
  'mercenaries': ["Bodyguard", "Bounty Hunter", "Smuggler", "Pilot", "Slicer", "Medic", "Mechanic", "Enforcer", "Sharpshooter"],
  'ship parts': ["Class 0.5 Hyperdrive", "Deflector Shield Generator", "Titansteel Hull Plating", "Quad Laser Cannons", "Twin Ion Engines", "Long-range Sensor Array", "Navcomputer Module", "Redundant Life Support"],
  'crew': ["Chief Engineer", "Mess Hall Chef", "Security Chief", "Comms Officer", "Maintenance Janitor", "Gunner", "First Mate", "Medical Officer"],
  'provisions': ["Ration Cubes", "Meiloorun Fruit", "Azure Nectar Keg", "Spotchka Barrel", "Spiced Valkor Ale", "Valkyrian Tihaar", "Polystarch Portion Bread", "Freeze-dried Nuna Meat"],
  'fuel': ["Hyperflux Hyperdrive Canister", "Refined Helion Fuel Cell", "Military Hyperflux Core", "Sublight Deuterium Tank", "Emergency Hyper-Fuel Pack"],
  'creature gear': ["Electro-Net Launcher", "Synthetic Pheromone Bait", "Sonic Pacification Whistle", "Cryo-Stasis Containment Trap", "Reinforced Titansteel Stun Cage", "Force-Attuned Taming Whistle"],
  'beasts': ["Tamed Steppe Lynx Companion", "Trained Massiff Guard Beast", "Steppe Hound Companion", "Bred Razor Lynx Stalker", "Armored Dune Lizard Mount", "Desert Sand Mammoth Beast"]
};
const suffixes = ["Mk I", "Mk II", "Mk III", "Mk IV", "Prime", "Elite", "Custom", "Scrap", "Refurbished", "Advanced", "Modified", "Surplus", "Stolen", "Classified"];

const getCategoryDescription = (category: string, name: string) => {
  switch (category) {
    case 'fuel':
      return `High-grade ${name.toLowerCase()} for hyperdrive jumps and sublight engine burn. Can be loaded into ship hyperdrive tanks to replenish fuel reserves.`;
    case 'real estate':
      return `A stunning and exclusive ${name.toLowerCase()}, featuring advanced security, private landing zones, encrypted long-range comms, and opulent living quarters. A perfect stronghold for those with discerning taste.`;
    case 'ships':
      return `A heavily upgraded ${name.toLowerCase()} featuring military-grade shielding, enhanced sublight engines, and hidden smuggling compartments.`;
    case 'weapons':
    case 'sabers':
      return `A lethal, high-performance ${name.toLowerCase()} used by elite operatives. It offers precision, stopping power, and is highly illegal in most core systems.`;
    case 'vehicles':
      return `A fast, rugged ${name.toLowerCase()} designed for harsh planetary environments. Perfect for scouting or evading local authorities.`;
    case 'creature gear':
      return `Specialized beastmaster equipment. Essential for tracking, pacifying, and safely containing wild fauna on uncolonized worlds.`;
    case 'beasts':
      return `A healthy, domesticated or wild-captured creature. Can be trained for combat, deployed in the Geonosian Arena, or kept as a faithful companion.`;
    case 'synth-units':
      return `A highly capable ${name.toLowerCase()} with an advanced heuristic processor, loyal to its owner and exceptionally skilled in its primary function.`;
    default:
      return `A high-quality ${name.toLowerCase()} found on the galactic market. Reliable and highly sought after by those traversing the Outer Rim.`;
  }
};

export const seedStoreIfNeeded = async (isAdmin: boolean) => {
  const db = getDb();
  
  const storeRef = collection(db, 'store_items');
  const snapshot = await getDocs(storeRef);
  
  const hasMansion = snapshot.docs.some(doc => (doc.data().name || '').includes('Mansion') || (doc.data().name || '').includes('Villa'));
  
  if (snapshot.size > 20 && hasMansion) {
    return;
  }
  
  if (snapshot.size > 0 && !hasMansion) {
    console.log("Clearing old store items for V3 update...");
    const batchDelete = writeBatch(db);
    let i = 0;
    snapshot.forEach(doc => {
       if (i < 400) { 
         batchDelete.delete(doc.ref);
         i++;
       }
    });
    await batchDelete.commit();
  }
  
  console.log("Seeding store with items...");
  
  const batch = writeBatch(db);
  
  const manualItems = [
    {
      name: "Greez Dritus (Pilot & Chef)",
      category: "crew",
      price: 15000,
      description: "A Latero who loves to cook and fly. Adds flavor to the ship and handles the yoke when things get messy.",
      imageUrl: ""
    },
    {
      name: "T3-M4 (Nav-Synth / Mechanic)",
      category: "crew",
      price: 25000,
      description: "Exceptional slicer and mechanic. Keeps the hyperdrive purring even after taking heavy turbo laser fire.",
      imageUrl: ""
    },
    {
      name: "Cobb Vanth (Security)",
      category: "crew",
      price: 30000,
      description: "A lawman who takes no nonsense. Excellent shot, great morale booster, but drinks a lot of spotchka.",
      imageUrl: ""
    },
    {
      name: "Ration Crate (Standard)",
      category: "provisions",
      price: 500,
      description: "A month's worth of standard Republic ration cubes. Edible, but barely. Keeps hunger at bay.",
      imageUrl: ""
    },
    {
      name: "Premium Valkorian Provisions",
      category: "provisions",
      price: 2500,
      description: "High-quality meats, fruits, and Valkorian wine. Significantly boosts crew morale when consumed.",
      imageUrl: ""
    },
    {
      name: "Hyperdrive Hyperflux Fuel Canister (Full Tank Refuel)",
      category: "fuel",
      price: 2000,
      description: "A pressurized canister of pure hyper-matter hyperflux. Completely tops off any starship hyperdrive fuel reserve to 100% capacity.",
      imageUrl: ""
    },
    {
      name: "Refined Helion Fuel Cell (+50% Fuel)",
      category: "fuel",
      price: 1000,
      description: "High-yield sublight and hyperspace booster cell mined from the gas giants of Aeros Cloud. Replenishes 50 units of ship fuel.",
      imageUrl: ""
    },
    {
      name: "Emergency Sublight Hyperflux Flask (+25% Fuel)",
      category: "fuel",
      price: 500,
      description: "Standard spacer emergency reserve canister. Replenishes 25 units of ship fuel to get out of stranded orbits.",
      imageUrl: ""
    },
    {
      name: "Electro-Net Launcher (Tier 1)",
      category: "creature gear",
      price: 1200,
      description: "Fires an energized monofilament shock net that entangles agile beasts without permanent injury.",
      imageUrl: ""
    },
    {
      name: "Synthetic Pheromone Bait Canister",
      category: "creature gear",
      price: 800,
      description: "Broad-spectrum biological attractant. Drastically pacifies wild creatures and prevents them from fleeing.",
      imageUrl: ""
    },
    {
      name: "Cryo-Stasis Containment Trap (Tier 3)",
      category: "creature gear",
      price: 8500,
      description: "Deploys a sub-zero containment field that rapidly freezes a creature into harmless stasis for transport.",
      imageUrl: ""
    },
    {
      name: "Reinforced Titansteel Stun Cage (Tier 4)",
      category: "creature gear",
      price: 22000,
      description: "Heavy magnetic field cage with reinforced shock dampers. Mandatory for Alpha and Mythic Apex behemoths.",
      imageUrl: ""
    },
    {
      name: "Force-Attuned Taming Whistle (Tier 4)",
      category: "creature gear",
      price: 45000,
      description: "Forged with Starcore slivers. Establishes a telepathic mind-link with wild beasts through the living Force.",
      imageUrl: ""
    },
    {
      name: "Tamed Steppe Lynx (Companion)",
      category: "beasts",
      price: 4500,
      description: "Spunky and affectionate feline native to Steppehaven. Excellent companion and rodent hunter.",
      imageUrl: ""
    },
    {
      name: "Trained Guard Massiff",
      category: "beasts",
      price: 18000,
      description: "Armored desert reptilian guard beast. Loyal protector with bone-crushing jaw strength.",
      imageUrl: ""
    },
    {
      name: "Wild-Captured Razor Lynx Stalker",
      category: "beasts",
      price: 48000,
      description: "Fierce four-eyed predatory cat from the deep bamboo forests of Cholganna. High agility and lethal claws.",
      imageUrl: ""
    }
  ];

  manualItems.forEach(item => {
    const docRef = doc(storeRef);
    batch.set(docRef, item);
  });
  
  const items = [];
  
  for (let i = 0; i < 200; i++) {
    const category = baseCategories[Math.floor(Math.random() * baseCategories.length)];
    const catBases = bases[category as keyof typeof bases];
    
    let name = '';
    const nameFormat = Math.random();
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const base = catBases[Math.floor(Math.random() * catBases.length)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    if (nameFormat < 0.33) name = `${prefix} ${base}`;
    else if (nameFormat < 0.66) name = `${base} ${suffix}`;
    else name = `${prefix} ${base} ${suffix}`;
    
    let price = Math.floor(Math.random() * 10000) + 1000;
    if (category === 'ships' || category === 'real estate') price *= 10;
    if (category === 'sabers' || category === 'synth-units') price *= 2;
    if (category === 'provisions') price = Math.floor(price / 10) + 50;
    
    items.push({
      name,
      category,
      price,
      description: getCategoryDescription(category, name),
      imageUrl: ""
    });
  }

  items.forEach(item => {
    const docRef = doc(storeRef);
    batch.set(docRef, item);
  });

  await batch.commit();
};
