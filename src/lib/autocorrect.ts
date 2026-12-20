// Star Wars & General English Smart Autocorrect Engine

export interface CorrectionSuggestion {
  original: string;
  replacement: string;
  index: number;
  length: number;
  isStarWarsTerm?: boolean;
  isPersonalDictionary?: boolean;
  category?: string;
}

// Default Starter Personal Dictionary for Star Wars Roleplay
export const DEFAULT_PERSONAL_DICTIONARY: string[] = [
  "Valdrium Plate",
  "Valkyric",
  "Starcore Crystal",
  "Form III: Aegis Ward",
  "Form IV: Zephyr",
  "Form VII: Eclipse",
  "Form VII: Vortex",
  "Form II: Solar Arc",
  "Form I: Vanguard",
  "Form VI: Equilibrium",
  "Dun Möch",
  "Shatterpoint",
  "Tutaminis",
  "Zakuul",
  "Relic Prime Prime",
  "Kaldor",
  "Kryllia Prime",
  "Umbra Prime",
  "Rift Run",
  "Vibro-axe",
  "Cortosis Weave",
  "Titansteel Plating",
  "Echani Style",
  "Vossian",
  "Bocce",
  "Kryllian Directorate",
  "Clan Kryze",
  "Clan Mudhorn",
  "Shadow Collective",
  "Bio-Gel Infusion",
  "Plasma Charge",
  "Comm-Relay ping",
  "StarNet Relay",
  "Slicer Probe",
  "Nav-Synth unit",
  "Valkorian Corvette",
  "YT-1300 Freighter",
  "Z-95 Headhunter",
  "Void Lancer",
  "Valkyrie Interceptor",
  "Hammerhead Bomber",
  "Dart Interceptor",
  "Valdrium spear",
  "Obsidian Blade",
  "Vanguard Arms VX-44",
  "MK-11 Pulse Rifle",
  "AR-15 Pulse",
  "Arc Crossbow",
  "Kestrel Sniper"
];

export function getStoredPersonalDictionary(): string[] {
  try {
    const raw = localStorage.getItem("starwars-personal-dictionary");
    if (!raw) {
      localStorage.setItem("starwars-personal-dictionary", JSON.stringify(DEFAULT_PERSONAL_DICTIONARY));
      return DEFAULT_PERSONAL_DICTIONARY;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_PERSONAL_DICTIONARY;
  } catch {
    return DEFAULT_PERSONAL_DICTIONARY;
  }
}

export function saveStoredPersonalDictionary(words: string[]): void {
  try {
    localStorage.setItem("starwars-personal-dictionary", JSON.stringify(words));
  } catch (e) {
    console.error("Failed to save personal dictionary", e);
  }
}

// Common English spelling errors dictionary
const ENGLISH_DICTIONARY: Record<string, string> = {
  // Common typos & misspellings
  'teh': 'the',
  'taht': 'that',
  'thier': 'their',
  'there': 'there',
  'theyre': "they're",
  'wierd': 'weird',
  'recieve': 'receive',
  'recieved': 'received',
  'recieving': 'receiving',
  'beleive': 'believe',
  'beleived': 'believed',
  'beleiving': 'believing',
  'seperate': 'separate',
  'seperated': 'separated',
  'definately': 'definitely',
  'definate': 'definite',
  'occured': 'occurred',
  'occuring': 'occurring',
  'untill': 'until',
  'untilll': 'until',
  'alot': 'a lot',
  'alright': 'all right',
  'could of': 'could have',
  'would of': 'would have',
  'should of': 'should have',
  'truely': 'truly',
  'tommorrow': 'tomorrow',
  'tomorow': 'tomorrow',
  'goverment': 'government',
  'dissapear': 'disappear',
  'dissapeared': 'disappeared',
  'embarass': 'embarrass',
  'embarassed': 'embarrassed',
  'neccessary': 'necessary',
  'necesary': 'necessary',
  'accommodate': 'accommodate',
  'accomodate': 'accommodate',
  'acheive': 'achieve',
  'acheived': 'achieved',
  'accross': 'across',
  'adress': 'address',
  'agressive': 'aggressive',
  'apparantly': 'apparently',
  'appearence': 'appearance',
  'arguement': 'argument',
  'assasin': 'assassin',
  'assasinate': 'assassinate',
  'basicly': 'basically',
  'becomming': 'becoming',
  'begining': 'beginning',
  'buisness': 'business',
  'calender': 'calendar',
  'colleague': 'colleague',
  'collegue': 'colleague',
  'completly': 'completely',
  'concious': 'conscious',
  'curiousity': 'curiosity',
  'decission': 'decision',
  'definitly': 'definitely',
  'dilema': 'dilemma',
  'enviroment': 'environment',
  'existance': 'existence',
  'familar': 'familiar',
  'finaly': 'finally',
  'foreward': 'forward',
  'fourty': 'forty',
  'foward': 'forward',
  'freind': 'friend',
  'freinds': 'friends',
  'furthur': 'further',
  'gaurentee': 'guarantee',
  'gaurantee': 'guarantee',
  'garantee': 'guarantee',
  'glamourous': 'glamorous',
  'greatful': 'grateful',
  'gaurd': 'guard',
  'gaurds': 'guards',
  'happened': 'happened',
  'happend': 'happened',
  'harrass': 'harass',
  'heirarchy': 'hierarchy',
  'humerous': 'humorous',
  'immediatly': 'immediately',
  'incidently': 'incidentally',
  'independant': 'independent',
  'interupt': 'interrupt',
  'interupted': 'interrupted',
  'irresistable': 'irresistible',
  'knowlege': 'knowledge',
  'liasion': 'liaison',
  'millenium': 'millennium',
  'mispell': 'misspell',
  'mispelled': 'misspelled',
  'neice': 'niece',
  'noticable': 'noticeable',
  'occassion': 'occasion',
  'occassionally': 'occasionally',
  'occurance': 'occurrence',
  'peice': 'piece',
  'persue': 'pursue',
  'persuing': 'pursuing',
  'posession': 'possession',
  'prefered': 'preferred',
  'privilege': 'privilege',
  'privelege': 'privilege',
  'propably': 'probably',
  'probaly': 'probably',
  'realy': 'really',
  'recommand': 'recommend',
  'recomended': 'recommended',
  'relavent': 'relevant',
  'religous': 'religious',
  'remeber': 'remember',
  'resistence': 'resistance',
  'rythm': 'rhythm',
  'secratary': 'secretary',
  'sieze': 'seize',
  'siezed': 'seized',
  'sensative': 'sensitive',
  'succesful': 'successful',
  'suprise': 'surprise',
  'suprised': 'surprised',
  'tendancy': 'tendency',
  'therefor': 'therefore',
  'threshhold': 'threshold',
  'tommorow': 'tomorrow',
  'tounge': 'tongue',
  'unforseen': 'unforeseen',
  'unfortunatly': 'unfortunately',
  'vengence': 'vengeance',
  'villian': 'villain',
  'weild': 'wield',
  'weilding': 'wielding',
  'weilded': 'wielded',
  'wether': 'whether',
  'writting': 'writing',
  'yeild': 'yield',
  'youre': "you're",
  'dont': "don't",
  'cant': "can't",
  'wont': "won't",
  'didnt': "didn't",
  'doesnt': "doesn't",
  'isnt': "isn't",
  'arent': "aren't",
  'wasnt': "wasn't",
  'werent': "weren't",
  'hasnt': "hasn't",
  'havent': "haven't",
  'hadnt': "hadn't",
  'couldnt': "couldn't",
  'wouldnt': "wouldn't",
  'shouldnt': "shouldn't",
  'atack': 'attack',
  'atacked': 'attacked',
  'atacking': 'attacking',
  'defese': 'defense',
  'atempt': 'attempt',
  'atempted': 'attempted',
  'atempting': 'attempting',
  'dodgd': 'dodged',
  'parryed': 'parried',
  'strikt': 'struck',
  'dueling': 'dueling',
  'slah': 'slash',
  'slahed': 'slashed',
  'sheild': 'shield',
  'sheilds': 'shields',
  'defelct': 'deflect',
  'defelcted': 'deflected',
  'ignit': 'ignite',
  'ignited': 'ignited',
  'lighsaber': 'starblade',
  'blater': 'pulse',
  'synth-unit': 'synth-unit',
  'synth-units': 'synth-units',
  'charater': 'character',
  'charaters': 'characters',
};

// Comprehensive Star Wars lexicon & correct capitalizations/spellings
const STAR_WARS_DICTIONARY: Record<string, string> = {
  // Core Factions, Orders & Groups
  'Aegis': 'Aegis',
  'Obsidian': 'Obsidian',
  'valkyrian': 'Valkyrian',
  'iron vanguard': 'Iron Vanguard',
  'mando': 'Mando',
  'mandos': 'Mandos',
  'initiate': 'Initiate',
  'padwan': 'Initiate',
  'initiates': 'Initiates',
  'void hunter': 'Void Hunter',
  'void hunters': 'Void Hunters',
  'inquisitorius': 'Inquisitorius',
  'acolyte': 'Acolyte',
  'acolytes': 'Acolytes',
  'rebel': 'Rebel',
  'rebels': 'Rebels',
  'rebellion': 'Rebellion',
  'Deep Space Empire': 'Deep Space Empire',
  'the empire': 'the Empire',
  'empire': 'Empire',
  'first order': 'First Order',
  'starlight concord': 'Starlight Concord',
  'the republic': 'the Republic',
  'republic': 'Republic',
  'separatist': 'Separatist',
  'separatists': 'Separatists',
  'cis': 'CIS',
  'death watch': 'Death Watch',
  'eclipse cartel': 'Eclipse Cartel',
  'Voss Syndicate': 'Voss Syndicate',
  'Voss Brokers': 'Voss Brokers',
  'pyke': 'Pyke',
  'Voss Consortium': 'Voss Consortium',
  'crimson veil': 'Crimson Veil',
  'shadow collective': 'Shadow Collective',
  'bounty hunters guild': "Bounty Hunters' Guild",
  'nightbrothers': 'Nightbrothers',
  'bloodmist coven': 'Bloodmist Coven',
  'bloodmist mystic': 'Bloodmist Mystic',
  'dathomiri': 'Dathomiri',
  'Kryllian Directorate': 'Kryllian Directorate',

  // Species
  'wookie': 'Sylvanian',
  'sylvanian': 'Sylvanian',
  'sylvanians': 'Sylvanians',
  'wookies': 'Sylvanians',
  'twilek': "Kaelorian",
  'twileks': "Kaelorians",
  'twi-lek': "Kaelorian",
  'twi lek': "Kaelorian",
  'aurelian': 'Aurelian',
  'aurelians': 'Aurelian',
  'Kryllian': 'Kryllian',
  'virelian': 'Virelian',
  'virelians': 'Virelians',
  'saurian': 'Saurian',
  'saurians': 'Saurians',
  'chitin': 'Chitin-Kin',
  'pelagian': 'Pelagian',
  'pelagians': 'Pelagians',
  'verdant': 'Verdant-Kin',
  'aero-kin': 'Aero-Kin',
  'keldor': 'Aero-Kin',
  'thalassian': 'Thalassian',
  'subterran': 'Subterran',
  'subterrans': 'Subterrans',
  'korathian': 'Korathian',
  'korathians': 'Korathians',
  'bramble-kin': 'Bramble-Kin',
  'scav-kin': 'Scav-Kin',
  'dune-raider': 'Dune-Raider',
  'dune-raiders': 'Dune-Raiders',
  'vesperian': 'Vesperian',
  'vesperians': 'Vesperians',
  'drakonian': 'Drakonian',
  'drakonians': 'Drakonians',
  'tide-born': 'Tide-Born',
  'fen-walker': 'Fen-Walker',
  'fen-walkers': 'Fen-Walkers',
  'veridian': 'Veridian',
  'veridians': 'Veridians',
  'iron-tusk': 'Iron-Tusk',
  'void-drifter': 'Void-Drifter',
  'shapeshifter': 'Shapeshifter',
  'deep-kin': 'Deep-Kin',

  // Planets & Sectors
  'aethelgard prime': 'Aethelgard Prime',
  'solara dune': 'Solara Dune',
  'sylvanor': 'Sylvanor',
  'pyroclast': 'Pyroclast',
  'chitin hive': 'Chitin Hive',
  'valdris': 'Valdris',
  'veridia': 'Veridia',
  'neon spire': 'Neon Spire',
  'valkor': 'Valkor',
  'aeros cloud': 'Aeros Cloud',
  'bramble moon': 'Bramble Moon',
  'aurelia': 'Aurelia',
  'pelagios': 'Pelagios',
  'bloodmist': 'Bloodmist',
  'glacier core': 'Glacier Core',
  'veyron abyss': 'Veyron Abyss',
  'steppehaven': 'Steppehaven',
  'coral vault': 'Coral Vault',
  'null terminus': 'Null Terminus',
  'solaris prime': 'Solaris Prime',
  'mirefall': 'Mirefall',
  'cryos iv': 'Cryos IV',
  'thalassa': 'Thalassa',
  'sinkhole prime': 'Sinkhole Prime',
  'haven spire': 'Haven Spire',
  'forge-ring': 'Forge-Ring',
  'foundry ix': 'Foundry IX',
  'kaldor': 'Kaldor',
  'oceanis': 'Oceanis',
  'obsidian rift': 'Obsidian Rift',
  'origin spire': 'Origin Spire',
  'solitude spire': 'Solitude Spire',

  // Tech, Weapons & Gear
  'starblade': 'starblade',
  'lightsabre': 'starblade',
  'light saber': 'starblade',
  'light-saber': 'starblade',
  'starblades': 'starblades',
  'Obsidian Blade': 'Obsidian Blade',
  'dark saber': 'Obsidian Blade',
  'valdrium': 'Valdrium',
  'valdrium iron': 'Valdrium iron',
  'titansteel': 'titansteel',
  'dura steel': 'titansteel',
  'dura-steel': 'titansteel',
  'plasteel': 'plasteel',
  'cortosis': 'cortosis',
  'hyperflux': 'Hyperflux',
  'coaxiam': 'Hyperflux',
  'hyperdrive': 'hyperdrive',
  'hyper-drive': 'hyperdrive',
  'hyper drive': 'hyperdrive',
  'nav-synth': 'nav-synth',
  'astro-mech': 'nav-synth',
  'astro mech': 'nav-synth',
  'sonic edge': 'sonic edge',
  'vibro blade': 'sonic edge',
  'vibro-blade': 'sonic edge',
  'sonic greatsword': 'sonic greatsword',
  'vibro-sword': 'sonic greatsword',
  'vibroknife': 'vibroknife',
  'plasma charge': 'plasma charge',
  'thermal detonators': 'thermal detonators',
  'detonator': 'detonator',
  'pulse': 'pulse',
  'pulse pistol': 'pulse pistol',
  'pulse rifle': 'pulse rifle',
  'pulse weapons': 'pulse weapons',
  'StarNet': 'StarNet',
  'holo net': 'StarNet',
  'holo-net': 'StarNet',
  'chronocube': 'chronocube',
  'chronocubes': 'chronocubes',
  'comm-relay': 'comm-relay',
  'comm link': 'comm-relay',
  'comm-link': 'comm-relay',
  'comlinks': 'comlinks',
  'datapad': 'datapad',
  'data pad': 'datapad',
  'datapads': 'datapads',
  'bio-gel': 'bio-gel',
  'bio-gel tank': 'bio-gel tank',
  'optic-rangefinder': 'optic-rangefinder',
  'macro-binoculars': 'optic-rangefinder',
  'repulsorlift': 'repulsorlift',
  'repulsor': 'repulsor',
  'turbolaser': 'turbolaser',
  'turbo laser': 'turbolaser',
  'turbolasers': 'turbolasers',
  'deflector shield': 'deflector shield',
  'deflector shields': 'deflector shields',
  'ion cannon': 'ion cannon',
  'slugthrower': 'slugthrower',
  'slug thrower': 'slugthrower',
  'holo-chess': 'Holo-Chess',
  'dejaric': 'Holo-Chess',
  'starfall': 'Starfall',
  'sabbac': 'Starfall',
  'sabaac': 'Starfall',
  'helion': 'Helion',
  'tibana': 'Helion',
  'helion gas': 'Helion gas',
  'starcore': 'Starcore',
  'starcore crystal': 'Starcore Crystal',
  'starcore crystals': 'Starcore Crystals',
  'hover-skiff': 'hover-skiff',
  'landspeeder': 'landspeeder',
  'land hover-skiff': 'landspeeder',
  'airspeeder': 'airspeeder',
  'grav-bike': 'grav-bike',
  'speeders': 'speeders',

  // Notable Terms, Titles & Lore
  'midi-chlorians': 'midi-chlorians',
  'midichlorians': 'midi-chlorians',
  'midi chlorians': 'midi-chlorians',
  'the aether': 'the Aether',
  'aether surge': 'Aether Surge',
  'force pull': 'Force pull',
  'force grip': 'Force grip',
  'umbra grip': 'Umbra Grip',
  'void arc': 'Void Arc',
  'force jump': 'Force jump',
  'aether dash': 'Aether Dash',
  'force heal': 'Force heal',
  'force-sensitive': 'Aether-touched',
  'aether-touched': 'Aether-touched',
  'dark side': 'dark side',
  'light side': 'light side',
  'hyperspace': 'hyperspace',
  'parsec': 'parsec',
  'parsecs': 'parsecs',
  'rift run': 'Rift Run',
  'vortex maw': 'Vortex Maw',
  'empire trooper': 'empire trooper',
  'empire troopers': 'empire troopers',
  'clone trooper': 'clone trooper',
  'clone troopers': 'clone troopers',
  'death trooper': 'death trooper',
  'death troopers': 'death troopers',
  'dark lord': 'Dark Lord',
  'grand master': 'Grand Master',
  'grand moff': 'Grand Moff',
  'moff': 'Moff',
  'admiral': 'Admiral',
  'Archon': 'Archon',
  'this is the way': 'This is the Way.',
  'this is the way.': 'This is the Way.',
  'i have a bad feeling about this': 'I have a bad feeling about this...',
  'may the aether be with you': 'May the Aether be with you.',
  'dank farrik': 'Dank farrik',
  'dank farrik!': 'Dank farrik!',
  'karabast': 'Karabast',
  'karabast!': 'Karabast!',
  'kriff': 'kriff',
  'kriffing': 'kriffing',
};

// Quick Sound Effect Soundboard Insertions for Star Wars RP
export const STAR_WARS_SFX = [
  { label: 'Starblade Ignite', text: '*snap-hiss of an igniting plasma blade*' },
  { label: 'Starblade Clash', text: '*crackling sizzle of locked starblade blades*' },
  { label: 'Pulse Discharge', text: '*sharp pew-pew pulse discharge echoing across the chamber*' },
  { label: 'Comm-Relay Static', text: '*burst of comm-relay static and high-pitched encryption chime*' },
  { label: 'Synth-Unit Servos', text: '*mechanical whir-click of pneumatic synth-unit joints*' },
  { label: 'Force Hum', text: '*deep, resonant hum as the Aether ripples through the room*' },
  { label: 'Nav-Synth Whistle', text: '*urgent series of alarmed trills, chirps, and binary beeps*' },
  { label: 'Plasma Charge', text: '*ominous high-pitched rhythmic arming ping of a plasma charge*' },
  { label: 'Heavy Breathing', text: '*deep, mechanical respirator inhale and exhale*' },
  { label: 'Sylvanian Roar', text: '*ferocious, guttural roar rattling the bulkheads*' },
  { label: 'Sub-light Engines', text: '*throbbing rumble of sub-light sub-drives kicking into overdrive*' },
  { label: 'Hyperspace Jump', text: '*muffled sonic boom as starlight stretches into brilliant blue streaks*' }
];

// In-Universe Slang, Idioms & Curses
export const STAR_WARS_SLANG = [
  { text: 'Dank farrik!', desc: 'Common expletive of frustration / surprise' },
  { text: 'Kriffing', desc: 'Galactic underworld curse adjective' },
  { text: 'Karabast!', desc: 'Lasat / Outer Rim expression of alarm' },
  { text: 'This is the Way.', desc: 'Sacred Valkyrian Creed affirmation' },
  { text: 'By the Aether!', desc: 'Expressing shock or solemnity' },
  { text: 'Nerf herder', desc: 'Classic scoundrel insult' },
  { text: 'Echuta!', desc: 'Rude Vossian dismissal' },
  { text: 'Wizard!', desc: 'Outer Rim slang for impressive or cool' },
  { text: 'Obsidian spit!', desc: 'Smuggler curse for terrible luck' },
  { text: 'Blast it!', desc: 'Frustrated exclamation' },
  { text: 'I have a bad feeling about this...', desc: 'Iconic ominous prediction' },
  { text: 'Scrap-heap!', desc: 'Derogatory term for malfunctioning synth-unit' }
];

// Roleplay Action Starters / Templates
export const ROLEPLAY_STARTERS = [
  {
    category: 'Combat / Stance',
    label: 'Ignite & Form',
    template: '*Steps forward with measured breathing, drawing the hilt from the belt clip. With a crisp snap-hiss, the brilliant blade flashes to life, casting vibrant reflections across the titansteel deck. Taking a low, balanced opening stance, eyes narrow with lethal focus.*'
  },
  {
    category: 'Combat / Stance',
    label: 'Pulse Draw',
    template: '*A hand hovers inches above the modified heavy pulse pistol strapped to the thigh holster. Fingers twitch as the chamber hums with charged Helion energy, tracking the target with cool, calculated precision.*'
  },
  {
    category: 'Cantina / Social',
    label: 'Order at Counter',
    template: '*Slides onto a worn stool near the cantina counter, tossing a clinking handful of imperial credits onto the scuffed surface.* "A glass of Valkor Reserve, clean glass if you have one. And keep the chatter quiet."'
  },
  {
    category: 'Social / Negotiation',
    label: 'Smuggler Bargain',
    template: '*Leans back against the bulkhead with an easy, confident smirk, arms crossed over a worn leather jacket.* "Look, spacer, credits speak louder than threats out here in the Outer Rim. What is this job really worth to you?"'
  },
  {
    category: 'Force / Introspection',
    label: 'Aether Sense',
    template: '*Closes eyes and lowers head slightly, drawing a long, centering breath. The ambient noise of the sector fades away as ripples in the Living Force pulse outward like waves upon water, searching for nearby presences.*'
  },
  {
    category: 'Arrival / Vehicle',
    label: 'Hyperspace Exit',
    template: '*The viewport flashes as stretched starlight snaps back into static pinpricks of light. The sublight thrusters roar to life as the vessel drops out of hyperspace into high orbit above the designated world.*'
  },
  {
    category: 'Stealth / Slicing',
    label: 'Terminal Breach',
    template: '*Crouches beneath the security terminal, sliding a customized datapad with a slicer bypass probe into the dataport. Amber telemetry codes waterfall across the screen as security firewalls begin to dissolve.*'
  }
];

// Helper to preserve capitalization
function matchCasing(original: string, replacement: string): string {
  if (!original || !replacement) return replacement;
  
  // All uppercase: TEH -> THE
  if (original === original.toUpperCase() && original.length > 1) {
    return replacement.toUpperCase();
  }
  
  // Capitalized: Teh -> The
  if (original[0] === original[0].toUpperCase()) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  
  return replacement.toLowerCase();
}

/**
 * Build an index map from user's personal dictionary words
 */
function buildPersonalDictionaryMap(customWords?: string[]): Map<string, string> {
  const map = new Map<string, string>();
  const words = customWords && customWords.length > 0 ? customWords : getStoredPersonalDictionary();
  for (const word of words) {
    if (word && word.trim()) {
      map.set(word.trim().toLowerCase(), word.trim());
    }
  }
  return map;
}

/**
 * Checks a single word against Personal Dictionary + Star Wars + English dictionaries
 */
export function correctWord(
  word: string, 
  customDictionary?: string[]
): { corrected: string; wasCorrected: boolean; isStarWars: boolean; isPersonalDictionary: boolean } {
  const cleanWord = word.trim().replace(/^['"*(]+|['"*),.?!;:]+$/g, '');
  if (!cleanWord) return { corrected: word, wasCorrected: false, isStarWars: false, isPersonalDictionary: false };
  
  const lower = cleanWord.toLowerCase();
  
  // 1. Check User's Personal Dictionary First
  const personalMap = buildPersonalDictionaryMap(customDictionary);
  if (personalMap.has(lower)) {
    const target = personalMap.get(lower)!;
    if (cleanWord !== target) {
      const prefix = word.slice(0, word.indexOf(cleanWord));
      const suffix = word.slice(word.indexOf(cleanWord) + cleanWord.length);
      return { corrected: prefix + target + suffix, wasCorrected: true, isStarWars: true, isPersonalDictionary: true };
    }
    // If it already matches the personal dictionary perfectly, leave it as correct!
    return { corrected: word, wasCorrected: false, isStarWars: true, isPersonalDictionary: true };
  }

  // 2. Check Star Wars dictionary
  if (STAR_WARS_DICTIONARY[lower]) {
    const target = STAR_WARS_DICTIONARY[lower];
    if (cleanWord !== target) {
      const prefix = word.slice(0, word.indexOf(cleanWord));
      const suffix = word.slice(word.indexOf(cleanWord) + cleanWord.length);
      return { corrected: prefix + target + suffix, wasCorrected: true, isStarWars: true, isPersonalDictionary: false };
    }
  }

  // 3. Check English dictionary
  if (ENGLISH_DICTIONARY[lower]) {
    const rawTarget = ENGLISH_DICTIONARY[lower];
    const cased = matchCasing(cleanWord, rawTarget);
    if (cleanWord !== cased) {
      const prefix = word.slice(0, word.indexOf(cleanWord));
      const suffix = word.slice(word.indexOf(cleanWord) + cleanWord.length);
      return { corrected: prefix + cased + suffix, wasCorrected: true, isStarWars: false, isPersonalDictionary: false };
    }
  }

  return { corrected: word, wasCorrected: false, isStarWars: false, isPersonalDictionary: false };
}

/**
 * Scans a full text string and returns all detected suggestions
 */
export function findSuggestions(text: string, customDictionary?: string[]): CorrectionSuggestion[] {
  if (!text || text.trim().length === 0) return [];

  const suggestions: CorrectionSuggestion[] = [];
  const personalMap = buildPersonalDictionaryMap(customDictionary);

  // Tokenize words with position tracking
  const wordRegex = /\b[A-Za-z0-9'-]+\b/g;
  let match: RegExpExecArray | null;

  while ((match = wordRegex.exec(text)) !== null) {
    const word = match[0];
    const index = match.index;
    const lower = word.toLowerCase();

    // Check Personal Dictionary
    if (personalMap.has(lower)) {
      const target = personalMap.get(lower)!;
      if (word !== target) {
        suggestions.push({
          original: word,
          replacement: target,
          index,
          length: word.length,
          isStarWarsTerm: true,
          isPersonalDictionary: true,
          category: 'Personal Lexicon'
        });
      }
      continue;
    }

    // Check Star Wars dictionary
    if (STAR_WARS_DICTIONARY[lower]) {
      const target = STAR_WARS_DICTIONARY[lower];
      if (word !== target) {
        suggestions.push({
          original: word,
          replacement: target,
          index,
          length: word.length,
          isStarWarsTerm: true,
          isPersonalDictionary: false,
          category: 'Deep Space Empire Term'
        });
        continue;
      }
    }

    // Check English dictionary
    if (ENGLISH_DICTIONARY[lower]) {
      const target = matchCasing(word, ENGLISH_DICTIONARY[lower]);
      if (word !== target) {
        suggestions.push({
          original: word,
          replacement: target,
          index,
          length: word.length,
          isStarWarsTerm: false,
          isPersonalDictionary: false,
          category: 'Spelling Fix'
        });
      }
    }
  }

  return suggestions;
}

/**
 * Automatically applies instant autocorrect to the last finished word when user hits space or punctuation
 */
export function autoCorrectLastWord(
  currentText: string,
  cursorPosition: number,
  customDictionary?: string[]
): { newText: string; newCursor: number; correctedWord?: { from: string; to: string } } {
  if (cursorPosition <= 1) return { newText: currentText, newCursor: cursorPosition };

  // Look backwards from cursor to find the word just completed
  const beforeCursor = currentText.slice(0, cursorPosition);
  const afterCursor = currentText.slice(cursorPosition);

  // Match the word preceding the triggering character
  const match = beforeCursor.match(/([A-Za-z0-9'-]+)([\s.,!?;:)]+)$/);
  if (!match) return { newText: currentText, newCursor: cursorPosition };

  const wordToTest = match[1];
  const trailingChars = match[2];
  const wordStartIndex = beforeCursor.length - trailingChars.length - wordToTest.length;

  const result = correctWord(wordToTest, customDictionary);
  if (result.wasCorrected && result.corrected !== wordToTest) {
    const updatedBefore = beforeCursor.slice(0, wordStartIndex) + result.corrected + trailingChars;
    const newCursorPos = updatedBefore.length;
    return {
      newText: updatedBefore + afterCursor,
      newCursor: newCursorPos,
      correctedWord: { from: wordToTest, to: result.corrected }
    };
  }

  return { newText: currentText, newCursor: cursorPosition };
}

/**
 * Automatically scans and corrects an entire draft / text block at once
 */
export function correctAllText(
  text: string, 
  customDictionary?: string[]
): { correctedText: string; count: number } {
  if (!text) return { correctedText: '', count: 0 };
  
  const suggestions = findSuggestions(text, customDictionary);
  if (suggestions.length === 0) return { correctedText: text, count: 0 };

  // Sort descending by index so replacements don't shift preceding offsets
  const sorted = [...suggestions].sort((a, b) => b.index - a.index);
  let result = text;
  let count = 0;

  for (const s of sorted) {
    result = result.slice(0, s.index) + s.replacement + result.slice(s.index + s.length);
    count++;
  }

  return { correctedText: result, count };
}

