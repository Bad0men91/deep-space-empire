export interface DirectoryRoom {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  features: string[];
}

export interface DirectoryGuestbookEntry {
  id: string;
  directoryId: string;
  visitorId: string;
  visitorName: string;
  visitorAvatar?: string;
  visitorFaction?: string;
  message: string;
  rating?: number;
  tipAmount?: number;
  timestamp: number;
}

export interface DirectoryListing {
  id: string;
  name: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar?: string;
  ownerFaction?: string;
  category: 'stronghold' | 'cantina' | 'guild_hall' | 'luxury_estate' | 'trading_post' | 'temple' | 'hangar';
  categoryLabel: string;
  sector: string;
  location: string;
  description: string;
  rating: number;
  reviewsCount: number;
  visitors: number;
  dockingFee: number;
  securityLevel: 'Sovereign' | 'Max Sec' | 'High Sec' | 'Standard' | 'Lawless';
  coverImage: string;
  amenities: string[];
  rooms: DirectoryRoom[];
  verified: boolean;
  isPlayerProperty?: boolean;
  totalTipsEarned?: number;
  createdAt: number;
}

export const SECTOR_OPTIONS = [
  'All Sectors',
  'Aethelgard Prime',
  'Veridia',
  'Solara Dune',
  'Aeros Cloud',
  'Valdris',
  'Neon Spire',
  'Veyron Abyss',
  'Aurelia',
  'Sylvanor',
  'Glacier Core',
  'Outer Rim'
];

export const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Venues' },
  { id: 'stronghold', label: 'Sovereign Strongholds' },
  { id: 'cantina', label: 'Cantinas & Lounges' },
  { id: 'guild_hall', label: 'Guild & Clan Foundries' },
  { id: 'luxury_estate', label: 'Luxury Sky-Villas' },
  { id: 'trading_post', label: 'Trade Hubs & Markets' },
  { id: 'temple', label: 'Ancient Temples & Sanctuaries' },
  { id: 'hangar', label: 'Starship Hangars & Shipyards' }
];

export const SEEDED_DIRECTORY_LISTINGS: DirectoryListing[] = [
  {
    id: 'seed-coruscant-spire',
    name: 'Celestial Spire Palace & Sky Ballroom',
    ownerId: 'npc-coruscant-noble',
    ownerName: 'Grand Senatorial Consortium',
    ownerAvatar: '',
    ownerFaction: 'Starlight Concord',
    category: 'luxury_estate',
    categoryLabel: 'Luxury Sky-Villa',
    sector: 'Aethelgard Prime',
    location: 'Upper Level 5127, Senate District',
    description: 'An opulent multi-tier glass sky-palace suspended above the endless golden sunset traffic lanes of Aethelgard Prime. Features floating crystal chandeliers, panoramic skyline verandas, and a private orchestral amphitheater.',
    rating: 4.95,
    reviewsCount: 342,
    visitors: 48920,
    dockingFee: 250,
    securityLevel: 'High Sec',
    coverImage: '',
    amenities: ['Rest XP +35%', 'Galactic Trade Kiosk', 'Bio-Gel Recovery Pod', 'Holo-Jukebox', 'Champagne Bar', 'Orchestra Amphitheater'],
    verified: true,
    totalTipsEarned: 184500,
    createdAt: 1724000000000,
    rooms: [
      {
        id: 'r1',
        name: 'The Golden Starlight Atrium',
        description: 'Soaring triple-height armorglass windows framing the glowing hover-skiff lanes of the Federal District.',
        imageUrl: '',
        features: ['Panoramic Viewports', 'Floating Water Fountains', 'Senator Velvet Loungers']
      },
      {
        id: 'r2',
        name: 'Grand Celestial Ballroom',
        description: 'Polished obsidian dance floor illuminated by harmonic light prisms and live jazz holo-performers.',
        imageUrl: '',
        features: ['Holo-Jukebox', 'Valkorian Brandy Cellar', 'Holo-Chess Holographic Table']
      },
      {
        id: 'r3',
        name: 'Master Stargazer Penthouse Suite',
        description: 'Private luxury residence with anti-gravity rest pods and encrypted subspace transmission terminals.',
        imageUrl: '',
        features: ['Rest XP +35% Aura', 'Private Bio-Gel Tank', 'Encrypted Datapad Safe']
      }
    ]
  },
  {
    id: 'seed-naboo-retreat',
    name: 'Varykino Waterfalls Sanctuary & Villa',
    ownerId: 'npc-naboo-royal',
    ownerName: 'Lady Themis of Theed',
    ownerAvatar: '',
    ownerFaction: 'Rebels',
    category: 'stronghold',
    categoryLabel: 'Sovereign Stronghold',
    sector: 'Veridia',
    location: 'Lake Country Isles',
    description: 'Ancient romantic marble loggias overlooking crystal blue waterfalls, weeping willows, and floating water-lilies. A sanctuary of peace, soulbound meditation, and diplomatic tranquility.',
    rating: 4.98,
    reviewsCount: 512,
    visitors: 62100,
    dockingFee: 0,
    securityLevel: 'Sovereign',
    coverImage: '',
    amenities: ['Force Harmony +30%', 'Health Regen +25%', 'Romantic Wedding Pergola', 'Meditation Gardens', 'Fen-Walker Pearl Pond', 'Speedboat Hangar'],
    verified: true,
    totalTipsEarned: 245000,
    createdAt: 1723000000000,
    rooms: [
      {
        id: 'nr1',
        name: 'Waterfall View Marble Loggia',
        description: 'Classic domed porticos opening up to roaring crystalline waterfalls and warm Mediterranean breezes.',
        imageUrl: '',
        features: ['Lake Country Vista', 'Carved Rosewood Benches', 'Harmonic Flute Chimes']
      },
      {
        id: 'nr2',
        name: 'Theed Royal Library & Tea Lounge',
        description: 'Centuries of botanical history, poetry scrolls, and rare herbal teas served by royal handmaidens.',
        imageUrl: '',
        features: ['Historical Chronocubes', 'Tea Sampling Bar', 'Silk Sun-Beds']
      }
    ]
  },
  {
    id: 'seed-tatooine-oasis',
    name: 'Twin-Suns Nomad Oasis & Outlaw Cantina',
    ownerId: 'npc-tatooine-smuggler',
    ownerName: 'Vorn "Dustdevil" Thorne',
    ownerAvatar: '',
    ownerFaction: 'Bounty Hunter',
    category: 'cantina',
    categoryLabel: 'Cantina & Lounge',
    sector: 'Solara Dune',
    location: 'Dune Sea Mesa Outpost 4',
    description: 'A fortified sandstone oasis built into a subterranean cavern beneath twin setting suns. The rowdiest spot on Solara Dune for high-stakes Starfall, bounty contracts, and cold azure nectar on tap.',
    rating: 4.82,
    reviewsCount: 890,
    visitors: 94300,
    dockingFee: 50,
    securityLevel: 'Lawless',
    coverImage: '',
    amenities: ['High Stakes Starfall', 'Bounty Dispatch Terminal', 'Spiced Valkorian Rum', 'Grav-Bike Repair Bay', 'Cantina Band Jukebox', 'Smuggler Hideout'],
    verified: true,
    totalTipsEarned: 312000,
    createdAt: 1722000000000,
    rooms: [
      {
        id: 'tr1',
        name: 'The Desert Tavern & Pit Bar',
        description: 'Rough-hewn stone bar with smoking hookah vaporizers, brass tap towers, and lively scoundrels.',
        imageUrl: '',
        features: ['Cold Azure Nectar on Tap', 'Starfall Round Tables', 'Bounty Hunter Wall']
      },
      {
        id: 'tr2',
        name: 'Subterranean Grav-Bike Garage',
        description: 'Hydraulic repair lifts, turbo thruster tuning bays, and smell of ionized racing fuel.',
        imageUrl: '',
        features: ['Grav-Bike Engine Dyno', 'Pulse Refurbishing Kit', 'Underground Exit Tunnel']
      }
    ]
  },
  {
    id: 'seed-mandalore-foundry',
    name: 'Iron Forge Citadel of Valdris',
    ownerId: 'npc-mandalorian-clan',
    ownerName: 'Clan Vizsla & Kryze Enclave',
    ownerAvatar: '',
    ownerFaction: 'Valkyrian',
    category: 'guild_hall',
    categoryLabel: 'Clan Foundry & Guild Hall',
    sector: 'Valdris',
    location: 'Sundari Sub-Level Foundry',
    description: 'Consecrated ancient foundry where valdrium iron is smelted by master armorers under ancestral banners. Houses a warrior sparring pit, weapon racks, and solemn creed shrine.',
    rating: 4.96,
    reviewsCount: 670,
    visitors: 53100,
    dockingFee: 100,
    securityLevel: 'Max Sec',
    coverImage: '',
    amenities: ['Valdrium Armor Forge', 'Warrior Sparring Ring', 'Damage Resistance +20%', 'Clan Arsenal', 'Creed Oath Altar', 'Jetpack Charging Bay'],
    verified: true,
    totalTipsEarned: 198000,
    createdAt: 1721000000000,
    rooms: [
      {
        id: 'mr1',
        name: 'The Great Valdrium Hearth',
        description: 'Roaring geothermal molten furnaces where sacred armor plates are hammered to shape.',
        imageUrl: '',
        features: ['Sacred Valdrium Anvil', 'War Clan Banners', 'Thermal Shield Baffles']
      },
      {
        id: 'mr2',
        name: 'Dueling Circle of Honor',
        description: 'Circular sand ring flanked by crossed vibroblades and spectator gallery for ritual combat.',
        imageUrl: '',
        features: ['Combat Training Dummy', 'Sonic Edge Rack', 'Shield Generator Testing']
      }
    ]
  },
  {
    id: 'seed-korriban-citadel',
    name: 'Shadow Citadel & Obsidian Altar of Veyron Abyss',
    ownerId: 'npc-obsidian-overlord',
    ownerName: 'Lord Malakor Bloodline',
    ownerAvatar: '',
    ownerFaction: 'Obsidian Order',
    category: 'temple',
    categoryLabel: 'Ancient Temple & Citadel',
    sector: 'Veyron Abyss',
    location: 'Valley of the Dark Lords',
    description: 'A looming black basalt monolith carved directly into the crimson cliffs of Veyron Abyss. Whispers of ancient dark side spirits echo through obsidian corridors illuminated by red plasma braziers.',
    rating: 4.88,
    reviewsCount: 420,
    visitors: 38200,
    dockingFee: 300,
    securityLevel: 'Max Sec',
    coverImage: '',
    amenities: ['Dark Aether Power +25%', 'Umbra Alchemy Lab', 'Forbidden Chronocube Vault', 'Obsidian Throne', 'Crimson Meditation Room', 'Combat Crit +15%'],
    verified: true,
    totalTipsEarned: 220000,
    createdAt: 1720000000000,
    rooms: [
      {
        id: 'kr1',
        name: 'Hall of Red Runes & Sarcophagi',
        description: 'Towering Obsidian statues guarding tomb entryways surrounded by glowing crimson runes.',
        imageUrl: '',
        features: ['Ancient Obsidian Sarcophagi', 'Void Arc Conduits', 'Red Starcore Chamber']
      }
    ]
  },
  {
    id: 'seed-nar-shaddaa-market',
    name: 'Golden Promenade Black Market & High-Roller Den',
    ownerId: 'npc-hutt-syndicate',
    ownerName: 'Barada the Voss Consortium',
    ownerAvatar: '',
    ownerFaction: 'Syndicate',
    category: 'trading_post',
    categoryLabel: 'Trade Hub & Black Market',
    sector: 'Neon Spire',
    location: 'Promenade Sky Level 99',
    description: 'Neon-soaked cyber market buzzing with illicit arms dealers, spice merchants, and rare artifact auctions. The place where any question can be answered for the right price in unmarked credits.',
    rating: 4.79,
    reviewsCount: 1200,
    visitors: 142000,
    dockingFee: 150,
    securityLevel: 'Lawless',
    coverImage: '',
    amenities: ['Black Market Vendor', 'Credit Laundering Terminal', 'Vortex 20 High Stakes', 'Illegal Weapon Mods', 'Neon Cocktail Lounge', 'Slicing Deck'],
    verified: true,
    totalTipsEarned: 450000,
    createdAt: 1719000000000,
    rooms: [
      {
        id: 'nr1',
        name: 'The Neon Bazar & Auction Floor',
        description: 'Vibrant cyberpunk alleyways filled with glowing holo-signs, foreign traders, and luxury booths.',
        imageUrl: '',
        features: ['Artifact Auction Stage', 'Vortex 20 High Table', 'Encrypted Comms Booth']
      }
    ]
  },
  {
    id: 'seed-bespin-cloud',
    name: 'Cloud City Belvedere & Helion Star-Lounge',
    ownerId: 'npc-bespin-baron',
    ownerName: 'Baron Administrator Vance',
    ownerAvatar: '',
    ownerFaction: 'Independent',
    category: 'luxury_estate',
    categoryLabel: 'Luxury Sky-Villa',
    sector: 'Aeros Cloud',
    location: 'Upper Stratosphere Level 300',
    description: 'Floating glass terraces wrapped in pastel sunset clouds and soft gas lanterns. Features live saxophone and kloo horn music with panoramic vistas of the endless orange cloudscape.',
    rating: 4.93,
    reviewsCount: 480,
    visitors: 58000,
    dockingFee: 120,
    securityLevel: 'Standard',
    coverImage: '',
    amenities: ['Rest XP +30%', 'Helion Cocktails', 'Jazz Holo-Lounge', 'Starfall Terrace', 'Anti-Grav Sightseeing Pod', 'Luxury Guest Suites'],
    verified: true,
    totalTipsEarned: 175000,
    createdAt: 1718000000000,
    rooms: [
      {
        id: 'br1',
        name: 'Floating Cloud-Edge Balcony',
        description: 'Open-air balcony with gentle warm breeze and unforgettable views of Aeros Cloud twin moons.',
        imageUrl: '',
        features: ['Cloudscape Loungers', 'Helion Gas Lanterns', 'Cocktail Service Synth-Unit']
      }
    ]
  },
  {
    id: 'seed-alderaan-gardens',
    name: 'Aurelia Starlight Orchid Botanical Estate',
    ownerId: 'npc-alderaan-consort',
    ownerName: 'House of Organa Estates',
    ownerAvatar: '',
    ownerFaction: 'Rebels',
    category: 'stronghold',
    categoryLabel: 'Sovereign Stronghold',
    sector: 'Aurelia',
    location: 'Mount Juran Foothills',
    description: 'Snow-capped mountain vistas surrounding blooming gardens of rare starlight orchids and royal court pavilions. Celebrated for high diplomacy and classical arts.',
    rating: 4.97,
    reviewsCount: 390,
    visitors: 41000,
    dockingFee: 0,
    securityLevel: 'Sovereign',
    coverImage: '',
    amenities: ['Diplomacy Gain +25%', 'Orchid Greenhouse', 'Royal Classical Salon', 'Stargazing Telescope', 'Peace Harmony Aura', 'Tea Pavilions'],
    verified: true,
    totalTipsEarned: 160000,
    createdAt: 1717000000000,
    rooms: [
      {
        id: 'ar1',
        name: 'Starlight Orchid Glass Pavilion',
        description: 'Luminescent flowers that glow in starlight, accompanied by gentle harp melodies.',
        imageUrl: '',
        features: ['Luminescent Flora', 'Acoustic Harp Synth-Unit', 'Mountain Skyport']
      }
    ]
  }
];
