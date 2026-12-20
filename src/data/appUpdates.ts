export interface UpdateItem {
  id: string;
  type: 'feature' | 'fix' | 'enhancement' | 'balance' | 'security';
  title: string;
  description: string;
  module?: string;
}

export interface AppRelease {
  version: string;
  build: string;
  date: string;
  title: string;
  summary: string;
  isLatest?: boolean;
  highlightBadges: string[];
  changes: UpdateItem[];
}

export const CURRENT_APP_VERSION = 'v2.2.0';
export const CURRENT_BUILD_STRING = 'BUILD-220-COMPANIONS';

export const APP_UPDATES_DATA: AppRelease[] = [
  {
    version: 'v2.2.0',
    build: 'BUILD-220-COMPANIONS',
    date: 'December 18, 2026',
    title: 'Rebuilt Basic Gemini Companions & Visible Text Limits',
    summary: 'Completely removed the tangled legacy companion code and rebuilt AI Companions from scratch on clean Basic Gemini (gemini-helium). Companions now respond naturally like real people in-character, with a clear bottom bar showing character limits and daily message allowances sized for a 10-player group.',
    isLatest: true,
    highlightBadges: ['Rebuilt Companions', 'Basic Gemini', 'Natural Dialogue', 'Text Limits Bar'],
    changes: [
      {
        id: '220-1',
        type: 'feature',
        title: 'AI Companions Rebuilt from Scratch',
        description: 'Replaced the tangled legacy companion routes and UI with a clean 2-pane console roster, 6 curated Deep Space Empire presets, custom companion creation, personality editing, and persistent Firestore chat logs.',
        module: 'Companions'
      },
      {
        id: '220-2',
        type: 'enhancement',
        title: 'Natural Human-Like Basic Gemini Replies',
        description: 'Switched companion chat to Basic Gemini (gemini-helium via the Interactions API) with concise, natural roleplay prompting and 10-turn conversation memory—removing vector memory bloat and broken JSON wrappers.',
        module: 'AI / Server'
      },
      {
        id: '220-3',
        type: 'feature',
        title: 'Bottom Text & Daily Message Limit Bar',
        description: 'Added an always-visible limit bar under the chat composer showing character count (500 max), personal daily allowance (20/day), and shared group daily pool (200/day for ~10 players).',
        module: 'Companions'
      }
    ]
  },
  {
    version: 'v2.1.0',
    build: 'BUILD-210-CONSOLE',
    date: 'December 18, 2026',
    title: 'AAA Console Interface & Full Controller Support',
    summary: 'Complete UI overhaul inspired by flagship AAA console games. Features a compact tactical HUD, full Xbox/PlayStation/Keyboard controller navigation, and complete removal of all generated and stock imagery in favor of crisp vector schematics.',
    isLatest: false,
    highlightBadges: ['AAA Console UI', 'Full Controller Support', 'Zero Generated Images', 'Compact Layout'],
    changes: [
      {
        id: '210-1',
        type: 'feature',
        title: 'Full Gamepad & Controller Engine',
        description: 'Added W3C Gamepad API support with 2D spatial focus navigation (D-Pad / Left Stick), Right Stick scrolling, LB/RB top categories, LT/RT sub-views, A/B confirm & back, X character cycling, and Y Quick Command palette with automatic Xbox/PlayStation/Keyboard button prompts.',
        module: 'Input / HUD'
      },
      {
        id: '210-2',
        type: 'enhancement',
        title: 'Compact AAA Console HUD & Navigation',
        description: 'Replaced nested hover dropdowns with a fast, compact console category bar, sub-navigation strip, quick-launch dashboard, and searchable Command Menu so every feature is reachable in one click or bumper press.',
        module: 'UI / Navigation'
      },
      {
        id: '210-3',
        type: 'enhancement',
        title: 'All Generated & Stock Images Removed',
        description: 'Removed all AI image generation pipelines and external stock image URLs across items, hangars, companions, beasts, and directories, replacing them with zero-cost tactical vector emblems and ship blueprint schematics.',
        module: 'Assets / API'
      },
      {
        id: '210-4',
        type: 'fix',
        title: 'TypeScript & Runtime Stability Fixes',
        description: 'Resolved update log schema mismatches, missing favicon 404 warnings, and React rendering warnings across the application shell.',
        module: 'Core / Build'
      }
    ]
  },
  {
    version: 'v2.0.1',
    build: 'BUILD-992-ECHO',
    date: 'August 24, 2026',
    title: 'Zero-Cost Optimization Mode',
    summary: 'Optimized the backend for zero-cost API operations by disabling background AI wandering algorithms and swapping expensive AI image generation for lightweight standard visuals.',
    highlightBadges: ['API Optimization', 'Zero Cost Mode', 'Background Processes Disabled'],
    changes: [
      {
        id: '1.4.1-1',
        type: 'enhancement',
        title: 'Disabled AI Image Generation',
        description: 'Removed costly AI item and hangar image generation calls to eliminate image API billing costs.',
        module: 'System/API'
      },
      {
        id: '1.4.1-2',
        type: 'enhancement',
        title: 'Disabled Wandering Autonomous AI',
        description: 'Disabled background ticking and planetary roaming intervals for NPC characters to keep API consumption strictly user-triggered.',
        module: 'System/LivingWorld'
      },
      {
        id: '1.4.1-3',
        type: 'enhancement',
        title: 'Removed Ambient Polling',
        description: 'Disabled background polling for cantina chatter and wild fauna encounters when idle.',
        module: 'Cantina/Chat'
      }
    ]
  },
  {
    version: 'v2.0.0',
    build: 'v2.0.0-COMPANION-AI-REWORK-AND-MODEL-STABILIZATION',
    date: 'August 20, 2026',
    title: 'The Companion AI Reforge & Core Model Stabilization Update',
    summary: 'A critical update that completely rebuilds the core Companion AI communication engine from the ground up. Companions have been fully restored to their distinct personalities, capable of rich, multi-paragraph roleplay, authentic physical staging, and dynamic conversation tracking without falling back to rigid one-liners. Core model pipelines have been stabilized across the entire application for vastly improved reliability.',
    isLatest: false,
    highlightBadges: [
      'Companion AI Rework',
      'Dynamic Personality Restoration',
      'Multi-Paragraph Roleplay Engine',
      'Model Pipeline Stabilization',
      'Invitation Navigation Fix'
    ],
    changes: [
      {
        id: '200-1',
        type: 'enhancement',
        title: 'Complete Companion AI Engine Rework',
        description: 'The companion chat system has been completely rebuilt to restore dynamic personality, emotional intelligence, and memory retention. Companions will now respond with expansive, multi-paragraph text weaving cinematic actions with character-specific dialogue.',
        module: 'Companions'
      },
      {
        id: '200-2',
        type: 'fix',
        title: 'Core AI Model Stabilization',
        description: 'Resolved a massive application-wide regression where AI systems were attempting to ping non-existent, hallucinated future models (e.g. gemini-3.7-flash), forcing all systems to use basic fallbacks. The engine is now hard-locked to stable, cutting-edge gemini-2.5-flash production models.',
        module: 'Core System'
      },
      {
        id: '200-3',
        type: 'fix',
        title: 'One-Liner Fallback Elimination',
        description: 'With the models stabilized and prompts overhauled, the notorious "one-liner" robotic fallback bug has been eliminated. Companions are talkative and engaging again.',
        module: 'Companions'
      },
      {
        id: '200-4',
        type: 'enhancement',
        title: 'Affinity & Generic Romance Stripped',
        description: 'Removed the underlying bug where high affinity scores forced companions to abandon their personalities and act out generic romantic tropes. They will now rigidly enforce their base personality (Valkyrian, Synth-Unit, Obsidian) even if you are married to them.',
        module: 'Companions'
      },
      {
        id: '200-5',
        type: 'fix',
        title: 'StarNet Invitation Navigation',
        description: 'Fixed an issue where accepting a stronghold or party invitation dropped players at the main estates menu. Invites now instantly transit players to the exact target location and venue.',
        module: 'Public Directory / Roleplay Hub'
      }
    ]
  },
  {
    version: 'v1.9.9',
    build: 'v1.9.9-GALACTIC-AI-ROAMING-FACTIONS-TERRITORY-WAR-AND-BEAST-SAFARI-OVERHAUL',
    date: 'August 19, 2026',
    title: 'The Galactic AI Roaming, Faction Skirmishes, Stronghold Clearance & Beast Safari Overhaul',
    summary: 'A revolutionary living galaxy expansion featuring autonomous AI operatives roaming between worlds, representing 8 factions (Dark Order, Obsidian Dominion, Aegis Order, Rebels, Iron Vanguard, Smugglers, Voss Consortium, Civilians), engaging in planetary skirmishes and smuggling runs that directly shift territory control percentages, interactive stronghold clearance checks with denial protocols and persuasion alternatives, live in-venue roleplay comms, and the complete 4-stage planetary beast safari hunt system.',
    isLatest: false,
    highlightBadges: [
      'Galactic AI Roaming Network',
      '8 Galactic AI Factions',
      'Autonomous Territory Clashes',
      'Direct AI Hail & Comms',
      'Stronghold Clearance & Denials',
      'In-Venue Roleplay Comms',
      'Beast Safari Expedition System',
      'Tamed Menagerie Persistence Fix'
    ],
    changes: [
      {
        id: '199-1',
        type: 'feature',
        title: 'Autonomous Galactic AI Roaming & Faction Network',
        description: 'AI operatives now inhabit the galaxy with real-time autonomous behaviors across 8 factions (Dark Order, Obsidian Dominion, Aegis Order, Rebels, Iron Vanguard, Smugglers, Voss Consortium, Civilians). They pilot unique starships, travel hyperlanes, conduct smuggling runs, establish outposts, and broadcast in-character transmissions on planetary frequencies.',
        module: 'Galactic Agents Hub'
      },
      {
        id: '199-2',
        type: 'feature',
        title: 'Dynamic AI Skirmishes & Territory War Impact',
        description: 'AI operatives from rival factions autonomously clash over planetary sectors (Force Duels, Valdrium Raids, Smuggler Checkpoint Runs, and Space Skirmishes). Each battle resolution calculates combat powers, logs battle transmissions to planetary roleplay feeds, and shifts sector dominion percentages in the Territory War system.',
        module: 'Galactic Agents Hub / Territory War'
      },
      {
        id: '199-3',
        type: 'feature',
        title: 'Direct In-Character AI Hail & Comms Dialogue',
        description: 'Players can open direct sub-space comms with any roaming AI operative across the galaxy. Players and AI can engage in deep in-character roleplay conversations, discuss local sector conditions, negotiate alliances, or exchange underworld intelligence.',
        module: 'Galactic Agents Hub'
      },
      {
        id: '199-4',
        type: 'feature',
        title: 'Stronghold Clearance Checks & Access Denial Protocol',
        description: 'Visiting AI-owned or sovereign strongholds in the Public Directory now enforces realistic security clearance checks based on faction affiliation and defense ratings. Players facing denial can attempt Diplomatic Charm, Security Slicing Override, or Underworld Bribes to gain authorized entry.',
        module: 'Public Directory'
      },
      {
        id: '199-5',
        type: 'feature',
        title: 'In-Venue Roleplay Comms inside Sovereign Strongholds',
        description: 'Added dedicated in-venue roleplay comms channels inside visited public strongholds and cantinas. Players can roleplay directly with AI venue hosts, resident patrons, and other visiting players with custom actions and speech.',
        module: 'Public Directory'
      },
      {
        id: '199-6',
        type: 'enhancement',
        title: '4-Stage Planetary Beast Safari Expedition System',
        description: 'Hunting beasts now requires traveling to the creature\'s native homeworld (e.g. Solara Dune for Dewbacks/Krayts, Sylvanor for Kinraths, Bloodmist for Titan Maws). Hunters embark on an engaging 4-stage safari: Biometric Spoor Tracking, Close-Range Stalking & Baiting, Combat/Pacification Encounter, and Beastmaster Naming Ceremony.',
        module: 'Beast Menagerie'
      },
      {
        id: '199-7',
        type: 'fix',
        title: 'Beast Menagerie Tamed Roster Local Persistence & Sync Fix',
        description: 'Fixed an issue where purchased or tamed beasts did not immediately reflect in the player\'s Menagerie roster. Implemented multi-tier caching and reactive local state updates ensuring newly acquired beasts appear instantly in the tamed stable.',
        module: 'Beast Menagerie'
      }
    ]
  },
  {
    version: 'v1.9.8',
    build: 'v1.9.8-GALACTIC-PUBLIC-DIRECTORY-WEDDING-SANCTUARY-AND-BLOODLINE-EXPANSION',
    date: 'August 19, 2026',
    title: 'The Galactic Public Directory, Matrimony Sanctuary & Bloodline Conception Overhaul',
    summary: 'A massive ecosystem overhaul featuring the fully reimagined Galactic Public Directory (browsing sovereign strongholds, sector cantinas, guild foundries, and luxury sky-villas with interactive room exploration, guestbooks, and tip jars), the complete Galactic Wedding Planner wizard with 7 romantic sanctuary venues, consecrated vows and rings, procedural child conception safeguards, and verified 31-track StarNet Radio charts.',
    isLatest: false,
    highlightBadges: [
      'Galactic Public Directory',
      'Stronghold Exploration & Guestbooks',
      'Property Registration',
      'Galactic Wedding Planner',
      '7 Sanctuary Venues',
      'Procedural Gene Fallbacks',
      '31 Suno Audio Tracks'
    ],
    changes: [
      {
        id: '198-1',
        type: 'feature',
        title: 'Galactic Public Directory & Sovereign Estates Registry',
        description: 'Complete overhaul of the /directory terminal. Players can now browse public sovereign strongholds, cantinas, guild citadels, trading outposts, and luxury sky-villas across every planetary sector (Aethelgard Prime, Veridia, Solara Dune, Aeros Cloud, Valdris, Veyron Abyss, Neon Spire, Aurelia). Includes multi-category filtering, sort by rating/visitors/docking fee, amenities badges, and verified owner prestige.',
        module: 'Public Directory'
      },
      {
        id: '198-2',
        type: 'feature',
        title: 'Interactive Stronghold Virtual Visit & Guestbook System',
        description: 'Enter any public stronghold to explore multi-room interiors (Stargazer Lounge, Private Cantina, Dueling Arena, Armory, VIP Suites). Visitors can sign persistent guestbook entries, leave credit tips in the owner\'s tip jar, listen to venue ambient music, and receive temporary Rest XP and combat harmony visit blessings.',
        module: 'Public Directory'
      },
      {
        id: '198-3',
        type: 'feature',
        title: 'Player Property Registration & Listing Terminal',
        description: 'Players can now list their own personal strongholds, cantinas, or guild halls directly onto the public StarNet directory with custom descriptions, amenity checklist tags, docking fees, and sector markers, attracting visitors and earning credit tips from across the galaxy.',
        module: 'Public Directory'
      },
      {
        id: '198-4',
        type: 'feature',
        title: 'Galactic Wedding Planner & Sacred Ceremonies',
        description: 'Integrated a complete 4-stage wedding wizard into Character Profile and Companions for 100 Affinity soulbound partners. Select from 7 romantic sanctuary venues (Veridia Varykino, Alderaanian Gardens, Aethelgard Prime Ballroom, Solara Dune Sunset Oasis, Veyron Abyss Altar, Aeros Cloud Belvedere, Valdris Foundry), exchange sacred oaths, forge consecrated rings, and receive official Marriage Certificates with shared bonuses (+25% Health/Force Regen, +15% Critical Synergy, +20% Trade Yields, +30% Rest XP).',
        module: 'AI Companions & Matrimony'
      },
      {
        id: '198-5',
        type: 'fix',
        title: 'Child Conception Procedural Synthesizer & State Redundancy',
        description: 'Resolved child conception stalls by implementing an instant procedural gene synthesizer fallback and optimistic local state updates with localStorage backup, ensuring smooth childbirth without database delay or generation errors.',
        module: 'Bloodlines & Family'
      },
      {
        id: '198-6',
        type: 'enhancement',
        title: '31 StarNet Radio Tracks with Real Titles & Artwork',
        description: 'Restored and verified all 31 Suno audio tracks with accurate original track titles, genre metadata, cover artwork, and direct CDN streaming across both Top 25 Charts and Underground Hits stations.',
        module: 'StarNet Radio'
      }
    ]
  },
  {
    version: 'v1.9.7',
    build: 'v1.9.7-GALACTIC-BLOODLINES-DYNASTY-AUTONOMOUS-AI-LIVING-EXPANSION',
    date: 'August 19, 2026',
    title: 'The Galactic Bloodlines, Dynasty Succession & Autonomous Living AI Expansion',
    summary: 'A revolutionary generational update introducing the Galactic Bloodlines system (conceiving children with 100 Affinity companions, dynamic genetic trait blending, locked childhood personalities until age 16, companion parenting posts, and dynasty succession to play as your grown heir), alongside autonomous planetary AI living their lives in roleplay comms and a comprehensive anti-repetition intelligence overhaul.',
    isLatest: false,
    highlightBadges: ['Galactic Bloodlines', 'Dynasty Succession', '100 Affinity Children', 'Locked Childhood Genes', 'Companion Parenting Logs', 'Autonomous Living AI', 'Strict Anti-Repetition Engine'],
    changes: [
      {
        id: '197-1',
        type: 'feature',
        title: 'Galactic Bloodlines & Generational Children',
        description: 'Players can now conceive children with AI companions who reach 100 Affinity. Children dynamically inherit blended physical traits, force resonance, disposition, and randomized base skills from both parents. Their childhood personality remains locked until age 16.',
        module: 'Bloodlines & Family'
      },
      {
        id: '197-2',
        type: 'feature',
        title: 'Dynamic Age-Adaptive Child Dialogue & Nurturing',
        description: 'Children grow through 5 distinct life stages: Age 0-2 (Infants only cry, coo, and snuggle), Age 3-5 (Toddlers speak short 2-4 word cute phrases), Age 6-10 (Children hold full curious conversations and ask about galaxy adventures), Age 11-15 (Adolescents train in combat, piloting, slicing, and Force disciplines), and Age 16+ (Adult Heirs with mature personalities).',
        module: 'Bloodlines & Family'
      },
      {
        id: '197-3',
        type: 'feature',
        title: 'AI Companion Co-Parenting & Family Journal Logs',
        description: 'AI companion spouses and lovers actively nurture children, react emotionally to your parenting choices, and make in-character family journal posts and StarNet updates detailing their daily life, lullabies, and pride in watching their child grow.',
        module: 'AI Companions'
      },
      {
        id: '197-4',
        type: 'feature',
        title: 'Dynasty Succession & Playable Heir Takeover',
        description: 'When a player character dies or chooses to pass on their mantle, they can take full control of their grown adult child (Age 16+) as their active playable character, inheriting family credits, ancestral lineage badges, and continuing the family dynasty into future generations.',
        module: 'Character Succession'
      },
      {
        id: '197-5',
        type: 'feature',
        title: 'Autonomous Planetary AI "Living" Inhabitants',
        description: 'Sector roleplay comms and planetary hubs now feature living AI inhabitants who hold persistent occupations, barter goods, dispute bounties, fight local skirmishes, build relationships, and gossip about planetary events, creating an unscripted living galaxy.',
        module: 'Planetary Roleplay'
      },
      {
        id: '197-6',
        type: 'fix',
        title: 'Strict Anti-Repetition Intelligence Engine',
        description: 'Overhauled establishment chatter and sector roleplay AI with strict anti-repetition constraints, randomized patron identities, high-variety procedural fallbacks, and contextual memory so NPCs never repeat the same lines.',
        module: 'AI Intelligence'
      }
    ]
  },
  {
    version: 'v1.9.6',
    build: 'v1.9.6-MARRIAGE-PERKS-AI-LOVER-AND-STARNET-RADIO-CHART-EXPANSION',
    date: 'August 19, 2026',
    title: 'The Marriage Perks, Soulbound Lover & StarNet Radio 31-Track Chart Expansion',
    summary: 'A monumental update bringing deep mechanical benefits for married companions and lovers, long-form multi-paragraph AI companion intelligence with emotional depth, a fully voiced AI Radio Host DJ with chart track knowledge, and the complete 31-track Suno galactic playlist categorized dynamically into a Top 25 Chart and Underground Hits with daily player voting.',
    isLatest: false,
    highlightBadges: ['Marriage & Lover Perks', 'Daily Spouse Care Package', 'Long-Form AI RP Intelligence', 'Voiced AI Radio Host DJ', '31 Suno Tracks', 'Top 25 vs Underground Charts', 'Daily Radio Track Voting'],
    changes: [
      {
        id: '196-1',
        type: 'feature',
        title: 'Marriage & Soulbound Lover Mechanical Perks',
        description: 'Married companions and lovers now grant powerful mechanical perks: +25% Health & Morale Regeneration, +15% Combat Shielding, +15% Critical Chance synergy, +20% Mission & Salvage Credit Yields, +30% Rest XP Cohabitation bonus, and a claimable Daily Spouse Care Package granting 5,000 Credits, medical stims, and rare materials every 20 hours.',
        module: 'AI Companions'
      },
      {
        id: '196-2',
        type: 'feature',
        title: 'High-Intelligence Multi-Paragraph Companion Roleplay',
        description: 'Expanded companion intelligence and generation limits to produce multi-paragraph, immersive roleplay posts with rich psychological nuance, environmental stage directions (*actions*), relationship-aware dialogue (unlocked intimate tones for spouses/lovers), and sustained long conversations without repetition.',
        module: 'AI Intelligence'
      },
      {
        id: '196-3',
        type: 'feature',
        title: '31-Track Galactic Suno Playlist & Dynamic Top 25 / Underground Charts',
        description: 'Integrated all 31 user-provided Suno tracks into the StarNet Radio database with authentic titles, genres, and audio streams. Implemented an authentic chart telemetry formula (Plays × 2 + Votes × 5 - Skips × 2) that dynamically ranks the Top 25 Galactic Hits and Underground Gems.',
        module: 'StarNet Radio'
      },
      {
        id: '196-4',
        type: 'feature',
        title: 'Fully Voiced AI Radio Host DJ with Track & Chart Awareness',
        description: 'Introduced the charismatic, fully voiced StarNet DJ (DJ Jax Starwave / Nova Krell). The radio host dynamically introduces tracks by their real chart position and title, sharing lore tidbits, cantina gossip, and sector weather reports before audio playback.',
        module: 'StarNet Radio'
      },
      {
        id: '196-5',
        type: 'feature',
        title: 'Daily Radio Track Voting System',
        description: 'Every real-world day, players can cast their vote for their favorite galactic track to boost its chart score and help underground hits climb into the coveted Top 25.',
        module: 'StarNet Radio'
      },
      {
        id: '196-6',
        type: 'fix',
        title: 'Cleaned Up Sidebar Navigation & Direct Messages Hierarchy',
        description: 'Eliminated redundant labels in the navigation sidebar, organizing IC encrypted comms, OOC direct messaging, cantinas, and radio stations with distinct icons and clear category groupings.',
        module: 'User Interface'
      }
    ]
  },
  {
    version: 'v1.9.5',
    build: 'v1.9.5-AI-DEEP-LORE-SENTIENCE-AND-LIVING-GALAXY-EXPANSION',
    date: 'August 19, 2026',
    title: 'The AI Deep Lore Sentience, Anti-Loop Matrix & Living Galaxy Autonomy Update',
    summary: 'A monumental AI intelligence and galactic life expansion resolving companion repetition loops with an advanced dynamic lore fallback engine, deep Deep Space Empire lore awareness (Iron Vanguard, Assassin Synth-Units, Valkorian Smugglers, Aegis Mystics, Slicers), autonomous AI galaxy roaming, companion estate & starship acquisitions, inter-companion crew banter, navigation tab deduplication, and multi-venue cantina atmospheres.',
    isLatest: false,
    highlightBadges: ['AI Deep Lore Sentience', 'Zero Dialogue Looping', 'Autonomous AI Roaming', 'Companion Estate Acquisitions', 'Crew Quarters Banter', 'Navigation Deduplication', 'Multi-Venue Cantina'],
    changes: [
      {
        id: '195-1',
        type: 'feature',
        title: 'Zero Dialogue Looping & Dynamic Lore Fallback Engine',
        description: 'Overhauled the AI companion dialogue pipeline with archetype-specific lore intelligence (HK Assassin Synth-Unit prefixes, Valkyrian honor code & Mando\'a speech, Valkorian smuggler swagger, Aegis mystical reflection, Slicer electronic warfare). Employs an anti-repetition memory buffer to permanently prevent repeating phrases, canned lines, or generic placeholders.',
        module: 'AI Companions'
      },
      {
        id: '195-2',
        type: 'feature',
        title: 'Autonomous AI Companion Galaxy Roaming & Asset Acquisitions',
        description: 'Companions can now autonomously roam the galaxy, travel between planetary sectors, visit player and AI-owned cantinas, acquire personal estates, starships, and outposts, run supply runs, and bring back rare artefacts, Valdrium ingots, and encrypted intelligence.',
        module: 'Galactic Living World'
      },
      {
        id: '195-3',
        type: 'feature',
        title: 'Inter-Companion Crew Banter & Lounge Roleplay',
        description: 'Companions stationed on your starship or stronghold now interact and roleplay with one another, debating galactic politics, discussing past combat missions, commenting on player decisions, and building relationship dynamics.',
        module: 'AI Companions'
      },
      {
        id: '195-4',
        type: 'fix',
        title: 'Navigation Hierarchy Deduplication & Organization',
        description: 'Cleaned up duplicate tabs in the navigation sidebar (resolved duplicated "Direct Messages (OOC)" and "Cantina" entries). Every item now occupies a distinct, clearly defined location in Personal, Exploration, Economy, Activities, or Social & RP categories.',
        module: 'User Interface'
      },
      {
        id: '195-5',
        type: 'enhancement',
        title: 'Multi-Atmosphere Cantina Hub (Underworld, Aethelgard Prime & Valdris)',
        description: 'Differentiated cantina venues with atmospheric themes: the gritty Neon Spire Underworld Speakeasy, the refined Aethelgard Prime Horizon VIP Skylounge, and the rugged Keldabe Valdrium Oasis on Valdris.',
        module: 'Social & RP'
      }
    ]
  },
  {
    version: 'v1.9.4',
    build: 'v1.9.4-ESTABLISHMENT-INTERIOR-ROLEPLAY-AND-STARNET-COMM-SUITE',
    date: 'August 19, 2026',
    title: 'The Holding Establishment Interior Roleplay & Galactic Business Suite',
    summary: 'Introduced the "Step Inside" interior roleplay view for all player and AI-owned cantinas, taverns, diners, and speakeasies. Features real-time establishment comms for player & AI patron chatter, AI bartender & server interaction, holographic music jukeboxes, drink menus, dice tables, and a StarNet Public Directory.',
    highlightBadges: ['Establishment Interior RP', 'Step Inside Venue', 'AI Bartender & Waitstaff', 'Real-Time Comms', 'Galactic Directory', 'StarNet Ad Broadcasts'],
    changes: [
      {
        id: '194-1',
        type: 'feature',
        title: 'Holding Establishment Interior "Step Inside" Roleplay View',
        description: 'Players and AI agents can physically enter any player or AI-owned business holding (Cantina, Tavern, Speakeasy, Casino, Outpost). Features interactive lounge seating, dedicated establishment comms, and active patron lists.',
        module: 'Holdings & Storefront'
      },
      {
        id: '194-2',
        type: 'feature',
        title: 'Galactic Establishment Public Directory & StarNet Advertising',
        description: 'Public searchable directory indexing all active establishments across the galaxy. Business owners can broadcast promotional holographic advertisements directly to the StarNet.',
        module: 'Economy & Commerce'
      },
      {
        id: '194-3',
        type: 'feature',
        title: 'Interactive Venue Amenities: Bar Menus, Jukeboxes & Dice Tables',
        description: 'Visitors inside any establishment can order signature drinks that confer active buffs, play Starfall chance dice with AI patrons, and toggle atmospheric music on the venue jukebox.',
        module: 'Social & RP'
      }
    ]
  },
  {
    version: 'v1.9.3',
    build: 'v1.9.3-PERSISTENT-VECTOR-MEMORY-AND-AUTONOMOUS-INVESTIGATION-SUITE',
    date: 'August 18, 2026',
    title: 'The AI Vector Memory, Autonomous Investigation & Galactic Living World Suite',
    summary: 'A monumental sentience and systems update introducing high-dimensional vector memory indexing with semantic recall for all AI agents, multi-stage autonomous bounty hunter planetary investigations with NPC interrogations and coordinate triangulation, dynamic galactic market economy fluctuations, procedural planetary crisis events, automated refinery 10-minute real-life cooldowns, and full viewport fixes for the cyber-warfare slicing interface.',
    highlightBadges: ['AI Vector Memory', 'Autonomous Bounty Tracking', 'Semantic Recall Engine', '10-Min Refinery Cycle', 'Slicing UI Fix', 'Galactic Living Economy', 'Planetary Crises'],
    changes: [
      {
        id: '193-1',
        type: 'feature',
        title: 'Persistent Vector Memory Layer & Semantic Recall Engine',
        description: 'AI agents and companions now possess long-term vector-embedded memories using 128-dimensional dense semantic vectors. Employs multi-factor memory ranking (vector similarity, emotional valence, recency decay with 7-day half-life, and importance weighting) alongside anti-repetition echo suppression directives to permanently prevent dialogue loops and preserve individual relationship histories across sessions.',
        module: 'AI Intelligence'
      },
      {
        id: '193-2',
        type: 'feature',
        title: 'Autonomous Bounty Hunter Investigation & Planetary Interrogations',
        description: 'When a bounty target location is unknown, AI bounty agents autonomously jump across outer-rim star systems, visit cantinas and starports, and conduct multi-turn interrogations with local AI NPCs (dockmasters, bartenders, information brokers). They piece together breadcrumb clues, triangulate coordinates, and transmit an encrypted intelligence dossier to the hiring commander.',
        module: 'Galactic Agents'
      },
      {
        id: '193-3',
        type: 'fix',
        title: 'Cyber-Warfare Slicing Terminal Viewport Bounds & Scroll Fix',
        description: 'Eliminated bottom UI clipping on the slicing cyber-intrusion modal across all screen resolutions and iframe contexts. All decrypted payload dossiers, siphoned credit totals, recovered salvage items, and the direct "Enter Stronghold Now" blast-door override button now render cleanly within a smooth internal scroll container with sticky controls.',
        module: 'Strongholds & Slicing'
      },
      {
        id: '193-4',
        type: 'balance',
        title: 'Automated Refinery 10-Minute Real-Life Collection Cooldown',
        description: 'Fixed an exploit where planetary outpost refineries could be clicked repeatedly for unlimited credits. Harvesters now strictly enforce a real-life 10-minute cooldown (600 seconds) between collections, complete with live synchronized countdown clocks, status banners, and automated Captains Log logistics filings.',
        module: 'Planetary Outposts'
      },
      {
        id: '193-5',
        type: 'feature',
        title: 'Dynamic Galactic Economy & Planetary Scarcity Engine',
        description: 'Simulates living macro-economic commodity trading across planetary markets. Trade goods (Hyperflux, Valdrium, Bio-Gel, Starcore) experience dynamic supply and demand shifts influenced by planetary embargoes, pirate blockades, and player trading volume.',
        module: 'Commerce'
      },
      {
        id: '193-6',
        type: 'feature',
        title: 'AI-Driven Planetary Events & Galactic Crises',
        description: 'Procedural planetary crises (Separatist synth-unit insurgencies, sandstorm blizzards, Vossian crime syndicates) emerge dynamically on star charts, generating high-yield tactical bounties and rescue operations.',
        module: 'Galaxy & Navicomputer'
      },
      {
        id: '193-7',
        type: 'enhancement',
        title: 'Alien & Synth-Unit Merchant Dynamic Bartering AI',
        description: 'Haggling engine integrated into planetary vendor stalls and black markets. Players can converse, persuade, or negotiate custom discounts based on persuasion skills, street cred, and faction standing.',
        module: 'Commerce'
      },
      {
        id: '193-8',
        type: 'feature',
        title: 'Real Multi-Location Investigation Posts & Public Cantina Radio Broadcasts',
        description: 'AI bounty hunters now physically broadcast real-time inquiries into planetary roleplay comms channels and the public StarNet Cantina chat on every star system they visit during an autonomous investigation, receiving live encrypted clue responses from local AI NPCs.',
        module: 'Galactic Agents'
      },
      {
        id: '193-9',
        type: 'fix',
        title: 'Galactic Agents Hub Modal Viewport Bounds & Scroll Optimization',
        description: 'Fixed the modal height and scrolling constraints on the Agent Mission Dispatch interface. Reconnaissance dossiers, step-by-step informant logs, and encrypted transmissions now scroll smoothly within comfortable viewports without any bottom truncation or cutoff.',
        module: 'Galactic Agents'
      }
    ]
  },
  {
    version: 'v1.9.2',
    build: 'v1.9.2-AUTONOMOUS-AI-INVESTIGATION-AND-SENTIENCE-EXPANSION',
    date: 'August 18, 2026',
    title: 'The Galactic AI Sentience & Autonomous Investigation Expansion',
    summary: 'A ground-breaking AI expansion introducing multi-stage autonomous bounty hunter investigations across planets with NPC interrogations and clue extraction, crew quarters companion inter-banter and situational reactions, dynamic hyperspace encounters, alien merchant haggling, and syndicate retaliation vendettas.',
    isLatest: false,
    highlightBadges: ['Autonomous Investigation', 'NPC Interrogations', 'Crew Inter-Banter', 'Situational Reactions', 'Haggling Engine', 'Faction Vendettas'],
    changes: [
      {
        id: '192-1',
        type: 'feature',
        title: 'Multi-Stage Autonomous Bounty Hunter Investigation Engine',
        description: 'When a target destination is unknown, AI bounty hunters autonomously jump between random sectors, cantinas, and starports. They interrogate local AI NPCs (bartenders, dockmasters, underworld slicers) with multi-turn inquiries, extract breadcrumb clues, triangulate coordinates, and deliver an encrypted intel dossier to the commander.',
        module: 'Galactic Agents'
      },
      {
        id: '192-2',
        type: 'feature',
        title: 'Autonomous Companion Initiative & Starship Lounge Inter-Banter',
        description: 'Companions now dynamically converse with one another in the Starship Lounge without requiring player prompts. Generates rich multi-turn banter based on crew personalities, relationship statuses, and galactic affairs.',
        module: 'Companions'
      },
      {
        id: '192-3',
        type: 'feature',
        title: 'Situational Voice Lines & Dynamic Mood Subtext',
        description: 'Companions now produce situational in-character reactions to planet landings, space combat victories, critical hull damage, and Light/Dark moral choices, with real-time mood shifts and inner thought telemetry.',
        module: 'Companions'
      },
      {
        id: '192-4',
        type: 'feature',
        title: 'Alien & Synth-Unit Merchant Haggling Engine',
        description: 'Integrated dynamic bartering AI into vendors and shadow markets. Players can negotiate prices, make persuasive arguments, or use faction influence to secure discounts and exclusive black-market wares.',
        module: 'Commerce'
      },
      {
        id: '192-5',
        type: 'feature',
        title: 'Procedural Hyperspace Encounters & Faction Vendettas',
        description: 'AI-driven hyperspace anomaly intercepts, pirate ambushes, customs boardings, and faction-dispatched retaliation hit squads triggered by player notoriety.',
        module: 'Spaceflight & Galaxy'
      }
    ]
  },
  {
    version: 'v1.9.1',
    build: 'v1.9.1-CYBER-INTRUSION-AND-INDUSTRIAL-HARVEST-HOTFIX',
    date: 'August 18, 2026',
    title: 'The Industrial Harvester & Cyber-Warfare Hotfix',
    summary: 'A precision balance and interface update resolving planetary outpost automated refinery cycling with real-life 10-minute accumulation cooldowns, repairing stronghold cyber-intrusion modal viewport bounds so breach payloads and blast door override buttons are seamlessly accessible, and synchronizing global estate guest lists.',
    isLatest: false,
    highlightBadges: ['10-Min Refinery Cycle', 'Slicing Modal Bounds Fix', 'Estate Guest Override', 'Harvest Telemetry'],
    changes: [
      {
        id: '191-1',
        type: 'balance',
        title: 'Automated Refinery 10-Minute Cooldown & Yield Stabilization',
        description: 'Planetary outpost harvesters now accumulate and refine resources on a real-life 10-minute cycle (600 seconds). Prevents instant credit spam while adding real-time countdown timers and logging refinery shipments to Captains Logs.',
        module: 'Planetary Outposts'
      },
      {
        id: '191-2',
        type: 'fix',
        title: 'Stronghold Cyber-Warfare Slicing Viewport & Layout Bounds',
        description: 'Resolved vertical viewport clipping on the Aratech Slicing Terminal modal. All siphoned vault credits, decrypted blueprints, and the direct "Enter Stronghold Now" bypass button now render cleanly within a smooth internal scroll container on all screen sizes.',
        module: 'Strongholds'
      },
      {
        id: '191-3',
        type: 'enhancement',
        title: 'Direct Blast-Door Infiltration Override',
        description: 'Successfully slicing another player or faction stronghold permanently inscribes your character ID into the estate security bypass ledger, enabling immediate interior access without owner approval.',
        module: 'Strongholds'
      }
    ]
  },
  {
    version: 'v1.9.0',
    build: 'v1.9.0-SENTIENCE-AND-CYBER-WARFARE-EXPANSION',
    date: 'August 18, 2026',
    title: 'The Sentience & Cyber-Warfare Expansion',
    summary: 'A monumental update delivering real-time Firestore isolated companion channels with episodic memories and physical roleplay, dynamic multi-asset player slicing for starships, estates and datapads with ICE-breaker minigames, verified real-user telemetry tracking for bounty hunters, universal open cantina concourses, and restored StarNet OOC direct comms.',
    isLatest: false,
    highlightBadges: ['Companion Memory & Isolation', 'Multi-Asset Slicing', 'Real-Player Bounty Telemetry', 'Universal Cantina', 'StarNet Direct Comms'],
    changes: [
      {
        id: '190-1',
        type: 'feature',
        title: 'Companion Real-Time Firestore Isolation & Memory',
        description: 'Companion conversations now persist in dedicated isolated Firestore records per companion and character. Upgraded to 16-turn context window with long-term episodic memories, physical body language, and zero dialogue loops.',
        module: 'Companions'
      },
      {
        id: '190-2',
        type: 'feature',
        title: 'Dynamic Multi-Asset Player Slicing Engine',
        description: 'Slice other players starships (decrypt nav-logs, salvage components), estates/strongholds (compromise security grids, siphon vault credits), and comm datapads with interactive cipher puzzles and AI cyber-intrusion narratives.',
        module: 'Slicing Hub'
      },
      {
        id: '190-3',
        type: 'feature',
        title: 'Verified Real-Player Telemetry for Bounty Agents',
        description: 'Autonomous tracking orders now resolve real player profiles (verified starship, active planetary system, real faction, and active bounties) so bounty hunters track and report verified player data.',
        module: 'Galactic Agents'
      },
      {
        id: '190-4',
        type: 'feature',
        title: 'Universal Outer-Rim Cantina Concourse',
        description: 'Open to all players and travelers with real-time public message broadcasting, AI bartenders, synth-unit waitstaff, the Bith holo-band, dice wagering tables, and drink buff enhancements.',
        module: 'Cantina'
      },
      {
        id: '190-5',
        type: 'fix',
        title: 'StarNet Direct Comms & OOC Messaging Resolution',
        description: 'Secured Firestore permissions and real-time delivery pipelines for private 1-on-1 Out-of-Character (OOC) direct messages, unread badge counters, and notifications.',
        module: 'StarNet DMs'
      }
    ]
  },
  {
    version: 'v1.8.0',
    build: 'v1.8.0-FORCE-AND-FAUNA-EXPANSION',
    date: 'August 17, 2026',
    title: 'The Aether & Fauna Expansion',
    summary: 'A mystical and primal update introducing the Aether Alignment system with Aegis/Obsidian skill trees, alongside the massive Beast Menagerie for taming, breeding, battling, and selling exotic galactic creatures.',
    isLatest: false,
    highlightBadges: ['Force Alignment', 'Skill Trees', 'Creature Taming', 'Geonosian Arena', 'Exotic Pet Storefronts'],
    changes: [
      {
        id: '180-1',
        type: 'feature',
        title: 'Light & Dark Force Alignment',
        description: 'A dynamic moral alignment system tracking light and dark side points based on your choices in roleplay channels, combat encounters, and companion quests.',
        module: 'Aether Trials'
      },
      {
        id: '180-2',
        type: 'feature',
        title: 'Force Skill Trees',
        description: 'Unlock active abilities like Aegis Mind Trick, Void Arc, and Telekinesis. Equip these powers to gain distinct advantages in Fleet Combat and slicing minigames.',
        module: 'Aether Trials'
      },
      {
        id: '180-3',
        type: 'feature',
        title: 'Master & Apprentice System',
        description: 'Take a companion character or a real fellow player as your Initiate or Obsidian Apprentice, forging a bond that shares combat perks and passive XP gains.',
        module: 'Social'
      },
      {
        id: '180-4',
        type: 'feature',
        title: 'Creature Taming & Galactic Bestiary',
        description: 'Track and tranquilize wild creatures across the galaxy, including Razor Lynx, Loth-cats, Titan Maws, and Varactyls. Add them to your expanding Beast Menagerie.',
        module: 'Menagerie'
      },
      {
        id: '180-5',
        type: 'feature',
        title: 'Geonosian Arena Battles & Breeding',
        description: 'Selectively breed your captured beasts for optimal health, speed, and damage stats, then pit them against rival creatures in underground Geonosian betting arenas.',
        module: 'Menagerie'
      },
      {
        id: '180-6',
        type: 'feature',
        title: 'Exotic Pet Storefronts',
        description: 'Link your menagerie directly to your Commercial Holdings. Assign price markups to your bred creatures and sell exotic pets to AI customers and other players for massive profit.',
        module: 'Holdings / Economy'
      }
    ]
  },
  {
    version: 'v1.7.0',
    build: 'v1.7.0-UNDERWORLD-ARMADA-EXPANSION',
    date: 'August 17, 2026',
    title: 'The Underworld & Armada Expansion',
    summary: 'A colossal update introducing three highly anticipated pillars: The Starship Modular Shipwright & Hangar Bay for deep vessel customization, the Syndicate Underworld & Smuggler Operations with dynamic NPC faction reputations, and the Public Stronghold Directory & Player-to-Player Holo-Trade.',
    isLatest: false,
    highlightBadges: ['Modular Shipwright', 'Smuggler Runs', 'Underworld Factions', 'Public Strongholds', 'P2P Holo-Trade'],
    changes: [
      {
        id: '170-1',
        type: 'feature',
        title: 'Starship Modular Shipwright & Hangar Bay',
        description: 'Expand your starship with deep modular outfitting. Install custom hyperdrive engines, deflector shield generators, cloaking devices, and medical bays. Apply bespoke hull paint schemes and explore expanded living ship interiors.',
        module: 'Shipwright / Hangar'
      },
      {
        id: '170-2',
        type: 'feature',
        title: 'Syndicate Underworld & Faction Reputation',
        description: 'Build dynamic reputation with the Voss Consortium, Eclipse Cartel, Voss Syndicate, Crimson Veil, and Valkyrian Clans. Earn their favor to unlock exclusive faction-locked blueprints, prototype weapons, and access to the deepest Black Markets.',
        module: 'Underworld Factions'
      },
      {
        id: '170-3',
        type: 'feature',
        title: 'Illicit Smuggling Runs & Cargo Interdiction',
        description: 'Evade planetary customs scans and navigate hazardous asteroid fields to deliver spice and forbidden tech to shadow drop points. Manage cargo risk against lucrative payout yields.',
        module: 'Smuggling Operations'
      },
      {
        id: '170-4',
        type: 'feature',
        title: 'Public Stronghold Directory & Guestbooks',
        description: 'List your sovereign strongholds on the galactic directory. Invite other pilots to visit your cantina, browse your personal trophy room, and leave guestbook holo-logs.',
        module: 'Public Strongholds'
      },
      {
        id: '170-5',
        type: 'feature',
        title: 'Direct Player-to-Player Holo-Trade',
        description: 'Engage in secure face-to-face barter trade terminals. Exchange credits, rare harvested materials, crafted sabers, and even starship deeds directly with other players.',
        module: 'P2P Trading'
      }
    ]
  },
  {
    version: 'v1.6.0',
    build: 'v1.6.0-SOVEREIGN-ENTERPRISE-EXPANSION',
    date: 'August 17, 2026',
    title: 'The Sovereign Enterprise, High-Roller Casino & Dynamic Starship Transit Expansion',
    summary: 'A monumental update connecting the entire galaxy: Dynamic Starship Hyperspace Travel with Roleplay Locking, Retail Storefronts with AI Customer Traffic & Staffing, High-Stakes Starfall & Vortex 20 Tournaments, Starcore Crystal Weapon Forging, Planetary Outpost Base-Building, and Live Bounty Tracking with Cryostasis Freezing.',
    isLatest: false,
    highlightBadges: ['Dynamic Ship Travel', 'Storefronts & AI Customers', 'High-Roller Starfall Casino', 'Starcore Forge & Chronocubes', 'Planetary Outposts', 'Cryostasis Bounty Freezing'],
    changes: [
      {
        id: '160-1',
        type: 'feature',
        title: 'Dynamic Starship Travel & Roleplay Sector Lock',
        description: 'Starship transit is now physically required to travel between worlds. When entering planetary roleplay sectors, your starship must first jump to the destination through real hyperspace astrogation, fuel consumption, and transit sequences.',
        module: 'Exploration / Starships'
      },
      {
        id: '160-2',
        type: 'feature',
        title: 'Retail Storefront Management & AI Customer Foot Traffic',
        description: 'Open active storefronts, hire specialized clerks and synth-units, stock shelves with weapons, armor, ale, and contraband, adjust profit markups, and watch real AI customers walk into your shop to buy goods and leave reviews.',
        module: 'Holdings / Storefront'
      },
      {
        id: '160-3',
        type: 'feature',
        title: 'VIP High-Roller Casino & Invitational Starfall Tournaments',
        description: 'Wager massive stakes at the Gilded Spire Sovereign Suite, Aeros Cloud Cloud City Open, and Neon Spire Underground Vortex 20 Ring. Play Valkor Spike Starfall with shift dice and claim rare starship deeds and starcore crystals.',
        module: 'Minigames / Casino'
      },
      {
        id: '160-4',
        type: 'feature',
        title: 'Starcore Crystal Forge & Ancient Chronocube Decryption Vault',
        description: 'Embark on Starcore resonance trials on Glacier Core, Veyron Abyss, and Pilgrim Rock. Inscribe bespoke masterwork starblades and pulse weapons, and decrypt ancient Aegis and Obsidian chronocubes through harmonic frequency alignment.',
        module: 'Crafting / Force'
      },
      {
        id: '160-5',
        type: 'feature',
        title: 'Planetary Outposts & Automated Resource Harvesters',
        description: 'Construct sovereign industrial bases across hostile worlds. Install automated Moisture Vaporators, Helion Gas Siphons, and Valdrium Foundries, manage power grids, and repel cartel pirate raids with heavy defense turbolasers.',
        module: 'Industrial Base'
      },
      {
        id: '160-6',
        type: 'feature',
        title: 'Bounty Hunting Investigation & Cryostasis Cryo-Freezing',
        description: 'Investigate crime scene evidence, interrogate cantina slicer informants, track fugitives, and encase targets into solid Cryostasis slabs for double Guild bounty payouts.',
        module: 'Bounties / Combat'
      }
    ]
  },
  {
    version: 'v1.5.0',
    build: 'v1.5.0-LIVING-GALAXY-EXPANSION',
    date: 'August 17, 2026',
    title: 'The Living Galaxy & Sovereign War Fleet Expansion',
    summary: 'Massive multi-pillar update featuring Interplanetary Supply Chains & Shadow Fronts, Capital Ship Tactical War Simulator, Galactic Senate & Living Economy, Companion Loyalty Storylines, and the Grav-Bike Racing Grand Prix League.',
    isLatest: false,
    highlightBadges: ['Supply Chain Logistics', 'Fleet War Simulator', 'Galactic Senate & Living Economy', 'Companion Story Arcs', 'Grav-Bike Racing League'],
    changes: [
      {
        id: '150-1',
        type: 'feature',
        title: 'Interplanetary Supply Chain Routes & Escorts',
        description: 'Establish automated cargo freighters between star systems, assign armed escort corvettes, manage pirate interdiction risks, and collect lucrative raw materials.',
        module: 'Holdings / Logistics'
      },
      {
        id: '150-2',
        type: 'feature',
        title: 'Syndicate Shadow Fronts & Franchising Network',
        description: 'Franchise your commercial brand across outer-rim hubs for daily royalty yields and open covert illicit shadow fronts laundering contraband with local cartel syndicates.',
        module: 'Holdings / Syndicates'
      },
      {
        id: '150-3',
        type: 'feature',
        title: 'Capital Ship Fleet Tactical Simulator',
        description: 'Command massive battlecruisers and dreadnoughts in real-time tactical engagements. Route reactor energy between weapons, shields, and engines, fire heavy turbolaser volleys, launch proton torpedoes, scramble fighter squadrons, and execute boarding actions.',
        module: 'Fleet War'
      },
      {
        id: '150-4',
        type: 'feature',
        title: 'Galactic Senate & Living Economy Engine',
        description: 'Debate and vote on planetary tariffs, embargoes, and trade subsidies. Passed decrees dynamically fluctuate galactic commodity prices in real time with breaking economic shocks and news feeds.',
        module: 'Politics / Economy'
      },
      {
        id: '150-5',
        type: 'feature',
        title: 'Companion Loyalty Quests & Holo-Comms Transceiver',
        description: 'Embark on deep, multi-stage moral storylines for every companion to unlock permanent completion perks. Scan deep-space sub-wave radio frequencies for military intel, distress beacons, and bounty coordinates.',
        module: 'Companions / Social'
      },
      {
        id: '150-6',
        type: 'feature',
        title: 'Galactic Grav-Bike & Ion-Racing Grand Prix',
        description: 'Enter high-velocity death races across iconic planetary tracks. Tune repulsor coils, afterburners, and cooling turbines in your personal tuning garage and ignite nitro overdrives at 850+ km/h.',
        module: 'Minigames / Racing'
      }
    ]
  },
  {
    version: 'v1.4.0',
    build: 'v1.4.0-COMMERCIAL-EMPIRE',
    date: 'August 17, 2026',
    title: 'Galactic Holdings & Commercial Enterprise Empire Expansion',
    summary: 'Massive overhaul to the Holdings tab introducing prime galactic real estate acquisition, full custom enterprise architect sandbox, modular facility upgrades, specialist hiring, StarNet marketing blitzes, and dynamic galactic incidents.',
    isLatest: false,
    highlightBadges: ['Holdings Overhaul', 'Real Estate Market', 'Custom Business Creator', 'Modular Upgrades', 'Galactic Incidents'],
    changes: [
      {
        id: '140-1',
        type: 'feature',
        title: 'Custom Enterprise Architect & Creation Sandbox',
        description: 'Players can incorporate and design their own commercial enterprises from scratch to their imagination—customizing name, slogans, insignias, banner hues, 8 industry categories, planetary bases, property tiers, specialization perks, and founding lore.',
        module: 'Holdings / Economy'
      },
      {
        id: '140-2',
        type: 'feature',
        title: 'Galactic Real Estate Registry & Property Market',
        description: 'Acquire prestigious commercial real estate across 10+ iconic planetary systems (Aethelgard Prime Underworld, Neon Spire Red Light Sector, Aeros Cloud Cloud City, Valdris Keldabe, Valkor Shipyards, Foundry IX Docks, and Solara Dune).',
        module: 'Real Estate'
      },
      {
        id: '140-3',
        type: 'feature',
        title: 'Dynamic Revenue Vault & Real-Time Profit Accumulator',
        description: 'Holdings generate passive hourly dividends scaling with facility scale, upgrades, staff, and active campaigns. Features an uncollected revenue vault with live ticker animations and instant "Collect All Profits" payouts.',
        module: 'Economy'
      },
      {
        id: '140-4',
        type: 'feature',
        title: 'Modular Subsystem Upgrades & Facility Scaling',
        description: 'Upgrade facility tiers from Level 1 to Level 10 Megacorp branches, plus 4 modular subsystems (Security Matrix, Synth-Unit Automation, Luxury & Ambience, and Supply Chain Logistics).',
        module: 'Holdings'
      },
      {
        id: '140-5',
        type: 'feature',
        title: 'Specialist Staff Roster & StarNet Marketing Blitzes',
        description: 'Hire mixologist synth-units, Saurian bouncers, Gran auditors, Twi\'lek hostesses, or assign companions to boost throughput. Launch sector-wide StarNet advertising blitzes to multiply profits up to 2.5x.',
        module: 'Holdings & Staff'
      },
      {
        id: '140-6',
        type: 'feature',
        title: 'Interactive Dynamic Galactic Incidents',
        description: 'Random sector occurrences (Imperial Customs Audits, Rival Syndicate Shakedowns, VIP Vossian Entourages, and Plasma Grid Surges) with choice-based risk/reward directive resolutions.',
        module: 'Holdings / Events'
      }
    ]
  },
  {
    version: 'v1.3.1',
    build: 'v1.3.1-GALACTIC-STABILITY',
    date: 'August 17, 2026',
    title: 'Core Stability, TypeScript Harmonization & App Updates Hub',
    summary: 'Comprehensive codebase health overhaul resolving runtime ErrorBoundary crashes, harmonizing Character types across modules, and introducing the StarNet App Updates changelog & notification center.',
    isLatest: false,
    highlightBadges: ['Stability Patch', 'ErrorBoundary Fix', 'App Updates Hub', 'Type Safety'],
    changes: [
      {
        id: '131-1',
        type: 'feature',
        title: 'App Updates & StarNet Patch Broadcast System',
        description: 'Added a dedicated "APP UPDATES" system tab featuring real-time changelogs, category filters, keyword search, build versioning indicators (v1.3.1), and automated What\'s New transmission alerts for new releases.',
        module: 'System & Navigation'
      },
      {
        id: '131-2',
        type: 'fix',
        title: 'ErrorBoundary Class Inheritance & State Fix',
        description: 'Resolved a critical "Component is not defined" runtime bug in main.tsx by implementing explicit React.Component typing and crash containment safeguards.',
        module: 'Core Runtime'
      },
      {
        id: '131-3',
        type: 'fix',
        title: 'Character & Syndicate Interface Harmonization',
        description: 'Fixed missing property errors across CharacterCreator, CharacterProfile, Navicomputer, LightsaberForge, SlicingTerminal, and TerritoryWar by standardizing species, class, lightsaberConfig, leaderName, and treasury properties.',
        module: 'Type System'
      },
      {
        id: '131-4',
        type: 'fix',
        title: 'Prison Detention Autocorrect & Comms Typing',
        description: 'Fixed string and cursor coordinate typing issues when transmitting autocorrected roleplay messages inside the high-security Prison Detention Block.',
        module: 'Prison & RP'
      },
      {
        id: '131-5',
        type: 'enhancement',
        title: 'Roleplay Idle-Bark Companion Safety',
        description: 'Fortified the automated AI companion idle-barking subroutines to safely cast and parse companion database records without undefined property crashes.',
        module: 'AI & Companions'
      },
      {
        id: '131-6',
        type: 'enhancement',
        title: 'Settings Context Deduplication',
        description: 'Cleaned up duplicate AI Roleplay Intensity and AI Model identifier states in SettingsContext to ensure instantaneous terminal configuration synchronization.',
        module: 'Settings'
      }
    ]
  },
  {
    version: 'v1.3.0',
    date: 'August 16, 2026',
    build: 'v1.3.0-HOLODISPATCH-COMMERCE',
    title: 'Holographic Dispatches, Invitations & Planetary Business Holdings',
    summary: 'Introduced official StarNet holographic event dispatches with custom RSVP seals, plus passive planetary commercial holdings (Foundries, Refineries, Cantinas, Shipyards) with hourly revenue generation.',
    highlightBadges: ['Holo Dispatches', 'Business Holdings', 'RSVP System', 'Passive Income'],
    changes: [
      {
        id: '130-1',
        type: 'feature',
        title: 'Holographic Event Dispatches & Invitation Letters',
        description: 'Players can now dispatch formal holographic invitations with custom themes (Gala, Military Briefing, Underground Summit, Imperial Ball), dress codes, security clearances, coordinates, and real-time RSVP acceptance tracking.',
        module: 'Social & Comms'
      },
      {
        id: '130-2',
        type: 'feature',
        title: 'Business Holdings & Planetary Commercial Management',
        description: 'Invest in real estate and production facilities across the galaxy (Aethelgard Prime Synth-Unit Foundry, Solara Dune Moisture Farm, Neon Spire Cantina, Valkorian Shipyard) to generate passive hourly credit profits and collect revenue.',
        module: 'Economy'
      },
      {
        id: '130-3',
        type: 'enhancement',
        title: 'StarNet Notifications Dispatch Modal',
        description: 'Integrated a quick "Dispatch Event" launcher directly inside the top navigation notification dropdown with a character search picker and live letter preview.',
        module: 'Navigation'
      }
    ]
  },
  {
    version: 'v1.2.9',
    date: 'August 14, 2026',
    build: 'v1.2.9-COMMODITY-WORKBENCH',
    title: 'Planetary Commodity Exchange & Modding Workbench',
    summary: 'Launched dynamic planetary market pricing with interplanetary cargo runs, alongside the Modding Workbench for upgrading gear, calibrating pulse weapons, and tuning starcore emitters.',
    highlightBadges: ['Planetary Exchange', 'Modding Workbench', 'Cybernetics', 'Salvage Economy'],
    changes: [
      {
        id: '129-1',
        type: 'feature',
        title: 'Planetary Commodity Exchange',
        description: 'Trade Helion Gas, Valdrium Ore, Hyperflux Fuel, Bio-Gel Canisters, and Starcore Crystals across planets with dynamic supply and demand market price fluctuations.',
        module: 'Economy'
      },
      {
        id: '129-2',
        type: 'feature',
        title: 'Engineering Modding Workbench',
        description: 'Craft, disassemble, and install weapon mods, overcharged power cells, reinforced plasteel plating, and cybernetic enhancements with dedicated Engineering XP progression.',
        module: 'Crafting'
      },
      {
        id: '129-3',
        type: 'balance',
        title: 'Cargo Hold Capacities & Salvage Drops',
        description: 'Expanded starship cargo holds to store raw commodities gathered from planetary expeditions and derelict vessel salvage missions.',
        module: 'Exploration'
      }
    ]
  },
  {
    version: 'v1.2.8',
    date: 'August 12, 2026',
    build: 'v1.2.8-TERRITORY-WARS',
    title: 'Syndicate Hegemony & Planetary Territory Wars',
    summary: 'Form syndicates, seize contested galactic sectors, amass criminal treasuries, and defend controlled zones against rival player organizations.',
    highlightBadges: ['Territory Wars', 'Syndicates', 'Turf Conquest', 'Faction Wars'],
    changes: [
      {
        id: '128-1',
        type: 'feature',
        title: 'Territory War Map & Turf Control',
        description: 'Fight for control over high-value galactic territories including the Lower Underworld, Smuggler\'s Moon, and Outer Rim Spice Corridors with active defense timers and turf payouts.',
        module: 'Social & Warfare'
      },
      {
        id: '128-2',
        type: 'feature',
        title: 'Syndicate Treasuries & Hierarchy',
        description: 'Syndicate leaders can manage membership rosters, collect member taxation, distribute war dividends, and unlock syndicate-wide faction perks.',
        module: 'Syndicates'
      },
      {
        id: '128-3',
        type: 'enhancement',
        title: 'War Alert StarNet Broadcasts',
        description: 'Territory contestations and successful conquests are automatically broadcasted across the StarNet News ticker.',
        module: 'StarNet'
      }
    ]
  },
  {
    version: 'v1.2.7',
    date: 'August 10, 2026',
    build: 'v1.2.7-COMPANIONS-STRONGHOLDS',
    title: 'Companion Affection System, Loyalty Quests & Strongholds',
    summary: 'Recruit unique companions, build deep relationships through dialogue and gifts, embark on personal loyalty quests, and station allies in custom strongholds.',
    highlightBadges: ['Companions', 'Affection System', 'Loyalty Quests', 'Player Strongholds'],
    changes: [
      {
        id: '127-1',
        type: 'feature',
        title: 'Dynamic Companion Roster & Affection System',
        description: 'Recruit Synth-Units, Aegis Initiates, Valkyrian Mercenaries, and Smugglers. Influence their loyalty through conversation choices, gift-giving, and shared combat.',
        module: 'Companions'
      },
      {
        id: '127-2',
        type: 'feature',
        title: 'Companion Loyalty Missions',
        description: 'Unlock character-specific backstory quests that reward legendary unique gear, permanent stat upgrades, and special companion abilities.',
        module: 'Companions'
      },
      {
        id: '127-3',
        type: 'feature',
        title: 'Galactic Strongholds & Garrison Stationing',
        description: 'Purchase and furnish planetary estates on Aethelgard Prime, Neon Spire, Umbra Prime, and Solara Dune with interactive amenities and companion garrisons.',
        module: 'Strongholds'
      },
      {
        id: '127-4',
        type: 'enhancement',
        title: 'AI Companion Idle Chatter',
        description: 'Stationed companions automatically generate ambient contextual banter and reactions in stronghold chat channels when rooms are idle.',
        module: 'AI'
      }
    ]
  },
  {
    version: 'v1.2.6',
    date: 'August 07, 2026',
    build: 'v1.2.6-STARSHIPS-FLEET',
    title: 'Starship Management, Interactive Interiors & Fleet Command',
    summary: 'Command iconic starships, navigate interactive multi-room ship interiors (Bridge, Medbay, Engine Room), and coordinate tactical fleet warfare.',
    highlightBadges: ['Starships', 'Deck Plans', 'Fleet Battles', 'Space Combat'],
    changes: [
      {
        id: '126-1',
        type: 'feature',
        title: 'Starship Hangar & Component Customization',
        description: 'Manage starfighter and freighter loadouts including Hyperdrives, Quad-Lasers, Deflector Shields, and Sub-light Engines.',
        module: 'Starships'
      },
      {
        id: '126-2',
        type: 'feature',
        title: 'Interactive 2D Starship Interior Deck Plans',
        description: 'Walk through Cockpits, Crew Quarters, Medical Bays, Cargo Holds, and Engineering Hubs with interactive station controls.',
        module: 'Starships'
      },
      {
        id: '126-3',
        type: 'feature',
        title: 'Fleet Command Naval Engagements',
        description: 'Direct capital ship fleets in tactical combat simulations against pirate flotillas and rival faction armadas for massive credit bounties.',
        module: 'Warfare'
      }
    ]
  },
  {
    version: 'v1.2.5',
    date: 'August 04, 2026',
    build: 'v1.2.5-GTN-SHADOWMARKET',
    title: 'Galactic Trade Network (GTN) & Underworld Shadow Market',
    summary: 'Player-to-player marketplace with live auction listings alongside a shadowy black market for illegal contraband and prototype schematics.',
    highlightBadges: ['Live Auctions', 'Player GTN', 'Contraband', 'Shadow Market'],
    changes: [
      {
        id: '125-1',
        type: 'feature',
        title: 'Galactic Trade Network (GTN)',
        description: 'List rare weapons, armor, crafting ingredients, and speeders on a galactic auction house with instant buyout options and search filtering.',
        module: 'Commerce'
      },
      {
        id: '125-2',
        type: 'feature',
        title: 'Underworld Shadow Market',
        description: 'Trade in restricted contraband, forged identichips, slicer spikes, and dangerous Obsidian artifacts with shifting daily inventories and underworld reputation checks.',
        module: 'Underworld'
      }
    ]
  },
  {
    version: 'v1.2.4',
    date: 'August 01, 2026',
    build: 'v1.2.4-NAVICOMPUTER-EXPEDITIONS',
    title: 'Navicomputer Hyperspace Exploration & Planetary Anomalies',
    summary: 'Plot hyperspace jump routes across known galaxy sectors, survive environmental anomalies, and defeat world bosses for rare loot drops.',
    highlightBadges: ['Hyperspace Jumps', 'Planetary Hazards', 'Boss Encounters', 'Loot Drops'],
    changes: [
      {
        id: '124-1',
        type: 'feature',
        title: 'Interactive Navicomputer Galactic Map',
        description: 'Navigate across Core Worlds, Deep Core, Outer Rim, and Wild Space with realistic hyperspace travel calculations and fuel costs.',
        module: 'Exploration'
      },
      {
        id: '124-2',
        type: 'feature',
        title: 'Planetary Hazards & World Boss Encounters',
        description: 'Survive asteroid fields, ion storms, and Dune Wyrm / Obsidian Wraith world boss encounters with animated loot rewards.',
        module: 'Exploration'
      }
    ]
  },
  {
    version: 'v1.2.3',
    date: 'July 28, 2026',
    build: 'v1.2.3-CANTINA-SLICING',
    title: 'Cantina Social Hub & Slicing Terminal Matrix Mini-Game',
    summary: 'Grab a Valkor Ale at the Cantina, listen to jukebox tunes, and slice encrypted data terminals in a cyberpunk-style code puzzle.',
    highlightBadges: ['Cantina Hub', 'Jukebox', 'Slicing Puzzles', 'Credit Hacking'],
    changes: [
      {
        id: '123-1',
        type: 'feature',
        title: 'Cantina Social Hub & Jukebox',
        description: 'Gather with players, buy exotic drinks with temporary character buffs, play cantina trivia, and queue up cantina tracks on the public jukebox.',
        module: 'Social'
      },
      {
        id: '123-2',
        type: 'feature',
        title: 'Terminal Slicing Matrix Mini-Game',
        description: 'Hack security nodes and financial terminals through a multi-tiered hexadecimal code-matching mini-game with firewall countermeasures.',
        module: 'Mini-Games'
      }
    ]
  },
  {
    version: 'v1.2.2',
    date: 'July 24, 2026',
    build: 'v1.2.2-CASINO-MINIGAMES',
    title: 'Casino Floor: Starfall Table, Vortex 20 Arena & Holographic Holo-Chess',
    summary: 'High-stakes galactic gambling suite featuring full implementations of Valkor Spike Starfall, Knights of the Old Republic Vortex 20, and Holo-Chess Holochess.',
    highlightBadges: ['Starfall Table', 'Vortex 20 Arena', 'Holo-Chess Holochess', 'High-Stakes Betting'],
    changes: [
      {
        id: '122-1',
        type: 'feature',
        title: 'Valkor Spike Starfall Table',
        description: 'Play Starfall with spike dice rolls, card drawing, pot raises, and authentic hand rankings (Pure Starfall, Idiot\'s Array, Rule of Two).',
        module: 'Casino'
      },
      {
        id: '122-2',
        type: 'feature',
        title: 'Vortex 20 Card Arena',
        description: 'Build custom side decks with positive, negative, and double flip modifier cards to reach 20 without busting.',
        module: 'Casino'
      },
      {
        id: '122-3',
        type: 'feature',
        title: 'Holo-Chess Holochess Board',
        description: 'Command holographic monsters (Kintan Strider, Mantellian Savrip, Ghhhk) on a circular strategy grid with custom attack abilities.',
        module: 'Mini-Games'
      }
    ]
  },
  {
    version: 'v1.2.1',
    date: 'July 20, 2026',
    build: 'v1.2.1-STARBLADE-FORGE-CHRONOCUBE',
    title: 'Starblade Forge & Ancient Chronocube Archive',
    summary: 'Craft and ignite custom starblades with visual blade effects and crystal resonance, alongside an ancient Aegis & Obsidian Chronocube archive.',
    highlightBadges: ['Starblade Forge', 'Starcore Crystals', 'Blade Audio', 'Chronocube Vault'],
    changes: [
      {
        id: '121-1',
        type: 'feature',
        title: 'Custom Starblade Forge',
        description: 'Customize hilts, emitters, focus lenses, and tune rare Starcore Crystals (Guardian Blue, Consular Green, Sentinel Yellow, Obsidian Crimson, Violet, Pure White, Obsidian Blade Obsidian) with authentic ignition & hum audio.',
        module: 'Equipment'
      },
      {
        id: '121-2',
        type: 'feature',
        title: 'Chronocube Lore Vault',
        description: 'Access guarded Aegis and Obsidian Chronocubes containing ancient Force philosophies, starblade combat form manuals (Form III: Aegis Ward, Form IV: Zephyr, Form VII: Vortex), and forgotten Umbra Alchemy.',
        module: 'Lore'
      }
    ]
  },
  {
    version: 'v1.2.0',
    date: 'July 15, 2026',
    build: 'v1.2.0-AI-ROLEPLAY-HUB',
    title: 'Galactic Roleplay Hub & Gemini AI Roleplay Engine',
    summary: 'The heart of Deep Space Empire. Real-time multi-room roleplay with dynamic dice rolls, action formatting, whisper comms, and the Gemini AI Roleplay Engine.',
    highlightBadges: ['Roleplay Hub', 'Gemini AI Engine', 'Custom Dice Rolling', 'Soundboard Audio'],
    changes: [
      {
        id: '120-1',
        type: 'feature',
        title: 'Multi-Room Galactic Roleplay Hub',
        description: 'Live text roleplaying across legendary locations (Aethelgard Prime Underworld, Aegis Sanctuary, Obsidian Spire, Solara Dune Oasis, Imperial Dreadnought Cruiser Bridge) with typing indicators and member rosters.',
        module: 'Roleplay'
      },
      {
        id: '120-2',
        type: 'feature',
        title: 'Gemini AI Roleplay Dungeon Master',
        description: 'Contextually aware AI roleplay responses supporting custom intensity modes (Subtle Companion, Immersive Co-Writer, Dynamic GM / Narrator).',
        module: 'AI'
      },
      {
        id: '120-3',
        type: 'feature',
        title: 'Dice Rolling & Action Soundboard',
        description: 'Execute skill checks with `/roll d20` or stat-based rolls with inline critical success/failure calculations and pulse/starblade sound effects.',
        module: 'Roleplay'
      }
    ]
  },
  {
    version: 'v1.1.5',
    date: 'July 10, 2026',
    build: 'v1.1.5-PRISON-AUTOCORRECT',
    title: 'Imperial Detention Block, Guard Watch & Deep Space Empire Autocorrect Engine',
    summary: 'Disciplinary detention block for rule violators with restricted comms and slicer jailbreaks, paired with an in-character Deep Space Empire terminology autocorrect engine.',
    highlightBadges: ['Detention Block', 'Jail Comms', 'Bail System', 'Deep Space Empire Autocorrect'],
    changes: [
      {
        id: '115-1',
        type: 'feature',
        title: 'Imperial Prison Detention Block',
        description: 'Enforces security containment on jailed characters with restricted comms channels, bail posting, sentence counters, and risky slicer prison break events.',
        module: 'Security'
      },
      {
        id: '115-2',
        type: 'feature',
        title: 'Deep Space Empire Terminology Autocorrect Engine',
        description: 'Live spelling autocorrect dictionary tailored for galactic roleplay (starblade, valdrium, hyperdrive, Aethelgard Prime) with personal custom word additions.',
        module: 'Utility'
      }
    ]
  },
  {
    version: 'v1.1.0',
    date: 'July 05, 2026',
    build: 'v1.1.0-BANK-BOUNTIES-MEMORIALS',
    title: 'Galactic Banking Clan, Bounty Board, Fallen Memorials & StarNet Radio',
    summary: 'Expanded galactic civilization systems including personal bank vaults, guild bounty postings, a memorial wall for fallen characters, and streaming StarNet Radio.',
    highlightBadges: ['Galactic Bank', 'Bounty Guild', 'Fallen Memorials', 'StarNet Radio'],
    changes: [
      {
        id: '110-1',
        type: 'feature',
        title: 'Galactic Banking Clan & Loan System',
        description: 'Secure credit deposits with interest accrual, credit transfers between characters, and high-risk loans with collection warnings.',
        module: 'Economy'
      },
      {
        id: '110-2',
        type: 'feature',
        title: 'Bounty Hunter Guild Board',
        description: 'Post alive/dead bounties on rival characters with credit rewards, track active contracts, and submit claim proof.',
        module: 'Activities'
      },
      {
        id: '110-3',
        type: 'feature',
        title: 'Fallen Warriors Memorial Archive',
        description: 'Honor permadeath or legendary fallen characters with permanent memorial plaques, eulogies, and tribute coin drops.',
        module: 'Memorials'
      },
      {
        id: '110-4',
        type: 'feature',
        title: 'StarNet Radio Synthesizer',
        description: 'Interactive radio player broadcasting dark ambient synthwave, cantina beats, and Imperial marches with customizable station presets.',
        module: 'Audio'
      }
    ]
  },
  {
    version: 'v1.0.0',
    date: 'July 01, 2026',
    build: 'v1.0.0-INITIAL-RELEASE',
    title: 'Deep Space Empire // Galactic Launch',
    summary: 'The foundational launch of Deep Space Empire — multi-faction character creator, interactive CRT terminal theme, Captain\'s Datapad, inventory store, and live chat foundations.',
    highlightBadges: ['Galactic Genesis', 'Multi-Faction Creator', 'Galactic CRT Theme', 'Captain\'s Datapad'],
    changes: [
      {
        id: '100-1',
        type: 'feature',
        title: 'Character Creator & Faction Allegiances',
        description: 'Create unique characters across 7 factions (Rebels, Dark Order, The Obsidian Hand, Valkyrian Enclave, Bounty Hunters, Syndicates, Independents) with Force, Strength, Agility, and Intelligence attributes.',
        module: 'Core'
      },
      {
        id: '100-2',
        type: 'feature',
        title: 'Captain\'s Datapad & Inventory Vault',
        description: 'Comprehensive character sheet tracking bio, equipment, credits, achievements, statistics, and lore logs.',
        module: 'Core'
      },
      {
        id: '100-3',
        type: 'feature',
        title: 'Galactic Store & Equipment Armory',
        description: 'Purchase pulse weapons, vibroblades, Aegis robes, Valkyrian valdrium plate, and medpacs from galactic vendors.',
        module: 'Economy'
      },
      {
        id: '100-4',
        type: 'feature',
        title: 'Retro-Futuristic CRT & Audio Engine',
        description: 'Immersive CRT scanlines, flicker effects, custom audio synthesis for clicks, hums, alerts, and responsive holo-panels.',
        module: 'Aesthetic'
      }
    ]
  }
];

export const LAST_SEEN_VERSION_KEY = 'swrp_last_seen_patch_version';

export function getUnreadUpdatesCount(): number {
  if (typeof window === 'undefined') return 0;
  const lastSeen = localStorage.getItem(LAST_SEEN_VERSION_KEY);
  if (!lastSeen) return 1; // User has not checked updates yet
  if (lastSeen !== CURRENT_APP_VERSION) return 1;
  return 0;
}

export function markUpdatesAsRead(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LAST_SEEN_VERSION_KEY, CURRENT_APP_VERSION);
}
