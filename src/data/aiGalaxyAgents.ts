export interface GalacticAIAgent {
  id: string;
  name: string;
  title: string;
  faction: 'Dark Order' | 'Obsidian Dominion' | 'Aegis Order' | 'Rebels' | 'Iron Vanguard' | 'Smugglers' | 'Voss Consortium' | 'Civilians';
  avatar: string;
  currentPlanet: string;
  currentSector: string;
  starship: string;
  status: 'Patrolling' | 'Smuggling' | 'In Skirmish' | 'Trading' | 'Meditating' | 'Bounty Hunting' | 'Resting in Cantina' | 'Securing Stronghold';
  activityLog: string;
  combatPower: number;
  smugglingSkill: number;
  credits: number;
  personality: string;
  recentTransmission: string;
  lastActive: number;
}

export interface AISectorSkirmishEvent {
  id: string;
  timestamp: number;
  planet: string;
  sector: string;
  agent1: { name: string; faction: string; avatar: string };
  agent2: { name: string; faction: string; avatar: string };
  actionType: 'Skirmish' | 'Smuggle Run' | 'Valdrium Raid' | 'Aether Clash' | 'Trade Convoy' | 'Starfall Standoff';
  summary: string;
  territoryShift: {
    winningFaction: string;
    losingFaction: string;
    percentage: number;
  };
  icTransmission: string;
}

export const INITIAL_AI_AGENTS: GalacticAIAgent[] = [
  {
    id: 'ai-malakor',
    name: 'Lord Malakor',
    title: 'Dark Order Void Hunter Commander',
    faction: 'Dark Order',
    avatar: '',
    currentPlanet: 'Aethelgard Prime',
    currentSector: 'Core Worlds',
    starship: 'Dreadnought Eclipse-IX',
    status: 'Patrolling',
    activityLog: 'Enforcing planetary blockades and hunting dissident transceivers across the Senate district.',
    combatPower: 880,
    smugglingSkill: 15,
    credits: 450000,
    personality: 'Ruthless, imperious, and unwaveringly loyal to the supremacy of the Dark Order.',
    recentTransmission: 'All civilian freighters in Aethelgard Prime Sector 4 are subject to immediate biometric scan. Resistance will be met with orbital suppression.',
    lastActive: Date.now() - 120000
  },
  {
    id: 'ai-kyleen',
    name: 'Knight Kyleen Sunstrider',
    title: 'Aegis Shadow & Chronicler',
    faction: 'Aegis Order',
    avatar: '',
    currentPlanet: 'Glacier Core',
    currentSector: 'Unknown Regions',
    starship: 'Azure Starhopper Delta',
    status: 'Meditating',
    activityLog: 'Recovering ancient Starcore harmonics and shielding refugee transports in the Outer Rim.',
    combatPower: 840,
    smugglingSkill: 40,
    credits: 82000,
    personality: 'Calm, contemplative, guided by the Living Force and protective of the innocent.',
    recentTransmission: 'May the Aether guide all wanderers. The light endures even through the darkest obsidian storms.',
    lastActive: Date.now() - 180000
  },
  {
    id: 'ai-tor-vizsla',
    name: 'Warden Tor Vizsla',
    title: 'Clan Vizsla Vanguard Marshal',
    faction: 'Iron Vanguard',
    avatar: '',
    currentPlanet: 'Valdris',
    currentSector: 'Valdris Sector',
    starship: 'Kom\'rk Class Gauntlet Fighter',
    status: 'Securing Stronghold',
    activityLog: 'Refining raw Valdrium ingots at the Sundari Great Forge and drilling covert warriors.',
    combatPower: 910,
    smugglingSkill: 55,
    credits: 290000,
    personality: 'Steadfast, bound by the Valkyrian Creed, lethal with jetpack and heavy pulse.',
    recentTransmission: 'This is the Way. Any imperial or cartel trespassers within Valdris airspace will taste pure Valkyrian steel.',
    lastActive: Date.now() - 60000
  },
  {
    id: 'ai-dash-rendar',
    name: 'Captain Dash Rendar',
    title: 'Smuggler Kingpin & Ace Pilot',
    faction: 'Smugglers',
    avatar: '',
    currentPlanet: 'Neon Spire',
    currentSector: 'Voss Expanse',
    starship: 'Outrider Mark-III',
    status: 'Smuggling',
    activityLog: 'Slipping 400 crates of restricted Nebula Dust through the Valkorian security net.',
    combatPower: 760,
    smugglingSkill: 98,
    credits: 640000,
    personality: 'Charming, cocky, quick on the trigger, and always negotiating for more credits.',
    recentTransmission: 'If the Dark Order thinks their blockade can catch an Outrider, they need to recalibrate their nav-arrays! Keep the credits flowing, spacers.',
    lastActive: Date.now() - 90000
  },
  {
    id: 'ai-talia-nova',
    name: 'Commander Talia Nova',
    title: 'Rebel Cell Phoenix Leader',
    faction: 'Rebels',
    avatar: '',
    currentPlanet: 'Steppehaven',
    currentSector: 'Outer Rim',
    starship: 'Phoenix U-Wing Ghost',
    status: 'In Skirmish',
    activityLog: 'Disrupting supply depots and liberating prisoner transports on Steppehaven.',
    combatPower: 790,
    smugglingSkill: 75,
    credits: 110000,
    personality: 'Passionate, tactical insurgent fighting tirelessly to restore liberty to the stars.',
    recentTransmission: 'Phoenix Cell to all sympathetic spacers: The spark of hope cannot be extinguished. Stand ready for the dawn.',
    lastActive: Date.now() - 150000
  },
  {
    id: 'ai-darth-vesper',
    name: 'Archon Vesper',
    title: 'Obsidian Alchemist & Shadow Weaver',
    faction: 'Obsidian Dominion',
    avatar: '',
    currentPlanet: 'Veyron Abyss',
    currentSector: 'Unknown Regions',
    starship: 'Obsidian Scythe Infiltrator',
    status: 'Meditating',
    activityLog: 'Deciphering dark sorcery scrolls in the Valley of the Dark Lords.',
    combatPower: 940,
    smugglingSkill: 30,
    credits: 520000,
    personality: 'Sinister, ancient, commanding the esoteric dark energies of Veyron Abyss.',
    recentTransmission: 'Power is not given; it is seized through pain and bloodline legacy. Fools seek peace; the Obsidian embrace ultimate reign.',
    lastActive: Date.now() - 40000
  },
  {
    id: 'ai-baron-zarr',
    name: 'Baron Zarr the Vossian',
    title: 'Grand Shadow Syndicate Lord',
    faction: 'Voss Consortium',
    avatar: '',
    currentPlanet: 'Solara Dune',
    currentSector: 'Outer Rim',
    starship: 'Gilded Khetanna Yacht',
    status: 'Trading',
    activityLog: 'Collecting spice bounties, financing grav-bike tournaments, and hosting high-roller starfall.',
    combatPower: 650,
    smugglingSkill: 92,
    credits: 1850000,
    personality: 'Greedy, calculating, loves fine Valkorian wine and massive bounty commissions.',
    recentTransmission: 'Pateesa! If you bring me the head of that rogue bounty hunter, a mountain of uncut Nova Crystals awaits you in my vault.',
    lastActive: Date.now() - 300000
  },
  {
    id: 'ai-tressa-merch',
    name: 'Merchant Mistress Tressa',
    title: 'Interstellar Guild Trader',
    faction: 'Civilians',
    avatar: '',
    currentPlanet: 'Veridia',
    currentSector: 'Mid Rim',
    starship: 'Royal Gilded Freighter',
    status: 'Trading',
    activityLog: 'Shipping high-purity Bio-Gel and Veridia silks between Theed and Cloud City.',
    combatPower: 450,
    smugglingSkill: 60,
    credits: 780000,
    personality: 'Sophisticated, peaceful, always open for honest trade and cultural dialogue.',
    recentTransmission: 'Special shipment of Veridia crystal silks and Chandrilan wines just docked at Theed Hangar 4. Fair prices for all peaceful travelers!',
    lastActive: Date.now() - 210000
  }
];

export const AI_FACTION_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'Dark Order': { bg: 'bg-red-950/60', text: 'text-red-400', border: 'border-red-500/40' },
  'Obsidian Dominion': { bg: 'bg-purple-950/60', text: 'text-purple-400', border: 'border-purple-500/40' },
  'Aegis Order': { bg: 'bg-blue-950/60', text: 'text-blue-400', border: 'border-blue-500/40' },
  'Rebels': { bg: 'bg-amber-950/60', text: 'text-amber-400', border: 'border-amber-500/40' },
  'Iron Vanguard': { bg: 'bg-cyan-950/60', text: 'text-cyan-400', border: 'border-cyan-500/40' },
  'Smugglers': { bg: 'bg-emerald-950/60', text: 'text-emerald-400', border: 'border-emerald-500/40' },
  'Voss Consortium': { bg: 'bg-yellow-950/60', text: 'text-yellow-400', border: 'border-yellow-500/40' },
  'Civilians': { bg: 'bg-slate-900/60', text: 'text-slate-300', border: 'border-slate-600/40' }
};

export const AI_ROAM_PLANETS = [
  'Aethelgard Prime', 'Valdris', 'Neon Spire', 'Solara Dune', 'Aeros Cloud', 
  'Veyron Abyss', 'Veridia', 'Sylvanor', 'Steppehaven', 'Glacier Core', 'Bloodmist'
];
