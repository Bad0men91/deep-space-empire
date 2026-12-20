import { CantinaDrink, CantinaPersona } from '../types';

export const CANTINA_DRINKS: CantinaDrink[] = [
  {
    id: 'drink_corellian_whiskey',
    name: 'Valkorian Reserve Whiskey',
    price: 150,
    description: 'Aged in charred oak casks from Valkor. Warm, smoky, with an unmistakable amber bite.',
    icon: '🥃',
    potency: 'Strong',
    buff: {
      title: 'Valkorian Grit',
      description: '+15% Morale & +10% Smuggling success chance for 45 minutes',
      durationMinutes: 45,
      statBonus: { moraleBoost: 15, luckBonus: 10 }
    },
    flavorText: 'The bartender slides a heavy crystal tumbler with a warm amber glow. You take a sip and feel the heat in your chest.'
  },
  {
    id: 'drink_tatooine_sunset',
    name: 'Solara Dune Twin Sunset',
    price: 90,
    description: 'Layered blend of fermented desert fruit, sparkling vaporator nectar, and a dash of spice rum.',
    icon: '🍹',
    potency: 'Light',
    buff: {
      title: 'Desert Refreshment',
      description: '+10% XP gain on roleplay & general activities for 60 minutes',
      durationMinutes: 60,
      statBonus: { xpMultiplier: 1.10 }
    },
    flavorText: 'A radiant cocktail with twin orange and violet layers. Fruity, crisp, and surprisingly invigorating.'
  },
  {
    id: 'drink_spotchka',
    name: 'Sorgan Spotchka',
    price: 120,
    description: 'Bioluminescent blue brew harvested from krill ponds. Glows softly in the dim cantina lighting.',
    icon: '🧪',
    potency: 'Strong',
    buff: {
      title: 'Bioluminescent Focus',
      description: '+20% Engineering & Slicing concentration for 45 minutes',
      durationMinutes: 45,
      statBonus: { luckBonus: 15 }
    },
    flavorText: 'The electric cyan liquid sparkles as the waitress sets it down. It goes down smooth with an effervescent tingle.'
  },
  {
    id: 'drink_blue_milk_fizz',
    name: 'Sand Mammoth Azure Nectar Fizz',
    price: 60,
    description: 'Homestead favorite whipped with chilled carbonation, vanilla beans, and sweet cream.',
    icon: '🥛',
    potency: 'Light',
    buff: {
      title: 'Comfort of Home',
      description: 'Cures fatigue, restores vitality, and grants calm demeanor',
      durationMinutes: 30,
      statBonus: { moraleBoost: 20 }
    },
    flavorText: 'Thick, frosty blue foam topped with spice sprinkles. A comforting classic from outer rim homesteads.'
  },
  {
    id: 'drink_mandalorian_tihaar',
    name: 'Valkyrian Tihaar',
    price: 300,
    description: 'Clear, potent spirit distilled from fermented fruit on Valdris. Burns like valdrium slag in the throat.',
    icon: '🍶',
    potency: 'Lethal',
    buff: {
      title: "Warrior's Resolve",
      description: '+25% Combat Power & intimidation aura in cantina conversations',
      durationMinutes: 60,
      statBonus: { charismaBoost: 25 }
    },
    flavorText: 'The liquid looks like water, but the vapors alone make your eyes water. One gulp, and a wave of pure warrior heat surges through you.'
  },
  {
    id: 'drink_reactor_core',
    name: 'Hyperdrive Reactor Core',
    price: 250,
    description: 'High-octane concoction served in an insulated beaker. Bubbles with tiny electromagnetic sparks.',
    icon: '⚡',
    potency: 'Lethal',
    buff: {
      title: 'Hyper-Reflexes',
      description: '+30% Speed in Grav-Bike Racing & Fleet Evasion for 30 minutes',
      durationMinutes: 30,
      statBonus: { luckBonus: 25 }
    },
    flavorText: 'Fizzes violently with green sparks. The first swallow shocks your senses awake like a jump through hyperspace!'
  },
  {
    id: 'drink_jawa_juice',
    name: 'Scav-Kin Ardees Juice',
    price: 45,
    description: 'Fermented grains mashed with Sand Mammoth hide yeast. Sour, funky, and extremely cheap.',
    icon: '🍺',
    potency: 'Light',
    buff: {
      title: 'Scavenger Luck',
      description: '+10% chance for rare salvage drops during expeditions',
      durationMinutes: 45,
      statBonus: { luckBonus: 10 }
    },
    flavorText: 'Served in a chipped tin mug. It smells like a Sandcrawler cargo hold, but has a surprisingly earthy kick.'
  },
  {
    id: 'drink_coruscant_mist',
    name: 'Aethelgard Prime Upper-Level Mist',
    price: 400,
    description: 'Luxury cocktail infused with cloud vapor and edible gold leaf from the Senate district.',
    icon: '🥂',
    potency: 'Exotic',
    buff: {
      title: 'High-Society Prestige',
      description: '+30% Charisma bonus in Senate trade and diplomatic encounters',
      durationMinutes: 60,
      statBonus: { charismaBoost: 30 }
    },
    flavorText: 'The waiter presents the shimmering crystal flute with a flourish. A delicate lavender fog cascades over the rim.'
  }
];

export const CANTINA_STAFF_AND_PATRONS: CantinaPersona[] = [
  {
    id: 'staff_wuher',
    name: 'Old Grizzle (Garrick-9)',
    role: 'Bartender',
    species: 'Human Cyborg / Outer-Rim Veteran',
    avatarUrl: '',
    locationInCantina: 'Bar Counter',
    personality: 'Gruff, cynical, but possesses a deep knowledge of underworld gossip and hyperlane politics. Hates pulse weapons drawn indoors.',
    greeting: "Keep your pulse weapons holstered, spacers. If you've got credits, I've got drinks. What'll it be?",
    dialogueStyle: 'Direct, gritty, unbothered by tough guys, observant.',
    specialtyAction: 'Wipes down glass with greasy rag and slides a cold drink across the polished bar.',
    currentStatus: 'Tending the main taps & keeping an eye on the door'
  },
  {
    id: 'staff_flo',
    name: 'WA-7 "Flo"',
    role: 'Waitress',
    species: 'Waitress Synth-Unit (Unicycle chassis)',
    avatarUrl: '',
    locationInCantina: 'Serving Floor',
    personality: 'Sassy, hyper-efficient, balance-wheel rolling between tables with trays of sizzling platters and glowing glasses.',
    greeting: "Order up, honey! Try not to spill on the carpet, took me three cycles to scrub the pulse burns out.",
    dialogueStyle: 'Chirpy, sarcastic, bustling, motherly to polite tippers.',
    specialtyAction: 'Deftly balances 6 glowing drink carafes on a single metallic tray while zipping between booths.',
    currentStatus: 'Taking booth orders & delivering rounds'
  },
  {
    id: 'staff_gimlet',
    name: 'Gimlet',
    role: 'Waiter',
    species: 'Repurposed DUM-Series Pit Synth-Unit',
    avatarUrl: '',
    locationInCantina: 'Serving Floor',
    personality: 'Eager to please, constantly folding its legs in panic when bounty hunters glare, but surprisingly fast at clearing plates.',
    greeting: "*Beep-chirp!* Table service ready! Please do not disassemble server unit!",
    dialogueStyle: 'Nervous robotic beeps with enthusiastic translated vocalizer.',
    specialtyAction: 'Hastily snatches empty glasses and wipes the table with frantic spinning brushes.',
    currentStatus: 'Busser on duty & delivering fried meiloorun snacks'
  },
  {
    id: 'patron_volo',
    name: "Volo the Bold",
    role: 'Gambler',
    species: "Kaelorian Card Shark",
    avatarUrl: '',
    locationInCantina: 'Starfall Table',
    personality: 'Smug, charismatic, loves betting credits on chance cubes and Starfall card flips. Always looking for a new mark.',
    greeting: "Pull up a chair, friend! Fortune favors those with the guts to toss the cubes. How many credits are you putting on the felt?",
    dialogueStyle: 'Charming, sly, witty, loves taunting conservative bettors.',
    specialtyAction: 'Shuffles a deck of glowing holographic cards with a fluid flick of the wrist.',
    currentStatus: 'Hosting Starfall & high-stakes dice game at Booth 4'
  },
  {
    id: 'patron_karrk',
    name: 'Karrk the Scale-Hunter',
    role: 'Bounty Hunter',
    species: 'Saurian Hunter',
    avatarUrl: '',
    locationInCantina: 'Dark Corner Booth',
    personality: 'Cold, predatory, tallies Jagannath points for the Scorekeeper. Respects warriors, disdains cowards.',
    greeting: "*Hiss* You smell like fresh hyperdrive grease. Unless you have a puck on your head, stay out of my line of sight.",
    dialogueStyle: 'Deep guttural hisses, threatening, business-minded.',
    specialtyAction: 'Checks a flashing Guild tracking fob under the table.',
    currentStatus: 'Reviewing active sector bounty pucks in the shadow booth'
  },
  {
    id: 'patron_jax',
    name: 'Jax Correl',
    role: 'Smuggler',
    species: 'Valkorian Freelancer',
    avatarUrl: '',
    locationInCantina: 'Bar Counter',
    personality: 'Charming rogue, boastful about his modified light freighter, always knows which Imperial or Republic patrols are taking bribes.',
    greeting: "Hey partner! You look like someone who knows how to keep their mouth shut when the cargo manifest is blank. Pull up a stool.",
    dialogueStyle: 'Cocky, witty, full of tall space tales and contraband rumors.',
    specialtyAction: 'Fiddles with a lucky Valkorian dice charm attached to his belt.',
    currentStatus: 'Nursing a Valkor Reserve & trading blockade tips'
  },
  {
    id: 'patron_doikal',
    name: "Doik'al the Wailer",
    role: 'Musician',
    species: 'Bith Virtuoso',
    avatarUrl: '',
    locationInCantina: 'Holo Stage',
    personality: 'Passionate Nebula Jazz-box artist and Kloo horn soloist. Lives for the rhythm of the galaxy.',
    greeting: "*Horn trill* The acoustics in this dive are harsh, but the nebula jazz-wail must go on! What tune can I spin for your ears?",
    dialogueStyle: 'Poetic, rhythmic, enthusiastic about melodies and tempo.',
    specialtyAction: 'Blows a high melodic flourish on a polished brass Kloo horn.',
    currentStatus: 'Leading the cantina band on the holographic stage'
  }
];

export const CANTINA_JUKEBOX_SONGS = [
  { id: 'song_mad_about_me', title: "Mad About Me (Dusthaven Anthem)", artist: "Figrin D'an & the Modal Nodes", genre: "Classic Nebula Jazz", duration: "2:45" },
  { id: 'song_nar_shaddaa_nights', title: "Neon Spire Neon Drift", artist: "The Voss Consortium Horns", genre: "Underworld Synth", duration: "3:15" },
  { id: 'song_corellian_groove', title: "Valkorian Smuggler's Run", artist: "Jax & The Hyperdrive 5", genre: "Space Rock", duration: "2:50" },
  { id: 'song_obsidian_cyberwave', title: "Veyron Abyss Darkwave Bass", artist: "Void Hunter Beats", genre: "Dark Cyber-Club", duration: "3:40" },
  { id: 'song_mando_hymn', title: "Vode An (Cantina Remix)", artist: "Clan Keldau Drummers", genre: "Battle Chant Nebula Jazz", duration: "3:05" }
];

export const CANTINA_RUMORS_POOL = [
  "Rumor has it a derelict Imperial transport was spotted adrift in the Outer Rim with unencrypted spice manifests.",
  "The Bounty Guild just bumped the reward for rogue slicers operating out of Neon Spire by 50,000 credits!",
  "A Eclipse Cartel syndicate outpost on Solara Dune was raided by Valkyrian covert warriors last night.",
  "Word from the Valkorian shipyards is that new hyperdrive booster mods are hitting the shadow market this rotation.",
  "They say a shadowy Obsidian Hunter was seen entering the Aethelgard Prime underworld seeking ancient chronocube shards."
];
