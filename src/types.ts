export type Faction =
  | 'Free Star Coalition'
  | 'Obsidian Dominion'
  | 'The Obsidian Hand'
  | 'Iron Vanguard'
  | 'Deep Space Empire'
  | 'Aegis Order'
  | 'Obsidian Order'
  | 'Starlight Concord'
  | 'Independent'
  | 'Bounty Hunter'
  | 'Syndicate'
  | 'Rebels'
  | 'Dark Order'
  | 'Mandalorian';

export interface User {
  id: string;
  email: string;
  role: 'player' | 'admin';
  credits: number;
  bankBalance?: number;
  createdAt: number;
  isIdleBark?: boolean;
  
  // Customizable Deep Space Empire StarNet Profile
  displayName?: string;
  handle?: string;
  photoURL?: string;
  coverUrl?: string;
  bio?: string;
  status?: string;
  homeworld?: string;
  faction?: Faction | 'Obsidian Order' | 'Voss Consortium' | 'Kryllian Directorate' | string;
  title?: string;
  relationshipStatus?: string;
  partnerName?: string;
  oocInfo?: string;
  discordTag?: string;
  themeColor?: 'cyan' | 'crimson' | 'emerald' | 'amber' | 'purple' | 'beskar';
  badges?: string[];
  friendsCount?: number;
  postsCount?: number;
  lastSeen?: number;
  privacySetting?: 'public' | 'friends_only';
}

export interface HoloNetWallPost {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  targetUserId?: string; // If posted on someone else's wall
  targetUserName?: string;
  content: string;
  imageUrl?: string;
  category?: 'General' | 'Roleplay' | 'Trade' | 'Looking for Crew' | 'Lore' | 'OOC Comms' | 'Meme';
  reactions?: Record<string, string[]>; // reactionType -> array of userIds (e.g. 'beskar': ['uid1', 'uid2'])
  commentsCount?: number;
  createdAt: number;
  isPinned?: boolean;
}

export interface HoloNetComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  text: string;
  createdAt: number;
}

export interface DirectMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderHandle: string;
  senderAvatar: string;
  recipientId: string;
  text: string;
  imageUrl?: string;
  read: boolean;
  createdAt: number;
}

export interface DirectMessageThread {
  id: string;
  participants: string[]; // [userId1, userId2]
  participantData: Record<string, {
    name: string;
    handle: string;
    avatar: string;
  }>;
  lastMessageText: string;
  lastMessageSenderId: string;
  lastMessageAt: number;
  unreadCount?: Record<string, number>; // userId -> unread count
}

export interface Character {
  id: string;
  userId: string;
  name: string;
  faction: Faction;
  bio: string;
  imageUrl: string;
  level: number;
  credits?: number;
  bankBalance?: number;
  xp?: number;
  perks?: string[];
  force: number;
  strength: number;
  agility: number;
  intelligence: number;
  engineeringLevel?: number;
  engineeringXp?: number;
  engineeringTitle?: string;
  rpTier?: string;
  ruleViolation?: boolean;
  age?: string;
  sex?: string;
  species?: string;
  class?: string;
  height?: string;
  weight?: string;
  birthPlace?: string;
  currentPlanet?: string;
  location?: string;
  ship?: string;
  strongholdName?: string;
  friends?: string;
  enemies?: string;
  lover?: string;
  married?: boolean;
  spouse?: string;
  lightsaberConfig?: {
    crystalColor?: string;
    hilt?: string;
    emitter?: string;
    name?: string;
  };
  
  alignment?: number; // -100 to 100
  forcePowers?: string[];
  achievements?: string[];
  salvageMaterials?: Record<string, number>;
  cargoHold?: Record<string, number>;
  isJailed?: boolean;
  jailReason?: string;
  jailLocation?: string;
  jailedAt?: number;
  jailedBy?: string;
  jailSentence?: string;
  jailTimeServed?: number;
  activeLoan?: {
    amount: number;
    interestRate: number;
    totalDue: number;
    paidAmount?: number;
    dueDate: number;
    loanDate: number;
    isOverdue?: boolean;
    lender: string;
    warning: string;
    isCompanion?: boolean;
};
  loanHistory?: {
    id: string;
    amount: number;
    totalDue: number;
    paidDate: number;
    status: 'paid' | 'defaulted' | 'settled';
  }[];
  stats?: {
    rpMessages: number;
    pazaakPlayed: number;
    pazaakWon: number;
    sabaccPlayed?: number;
    sabaccWon?: number;
    dejarikPlayed?: number;
    dejarikWon?: number;
    sliceAttempts: number;
    sliceSuccesses: number;
    sliceStreak: number;
    syndicateAttempts: number;
    syndicateSuccesses: number;
    syndicateStreak: number;
    bountiesClaimed: number;
    casinoSpent: number;
    casinoWon: number;
    illicitTrades: number;
    jumpsCompleted?: number;
    derelictsExplored?: number;
    itemsCrafted?: number;
    modsInstalled?: number;
    turfOpsCompleted?: number;
  };
  createdAt: number;
}

export interface CompanionMemory {
  id: string;
  category: 'expedition' | 'gift' | 'battle' | 'confession' | 'milestone' | 'general';
  title: string;
  description: string;
  location?: string;
  quote?: string;
  affinityImpact?: number;
  timestamp: number;
}

export interface Companion {
  id: string;
  name: string;
  characterId?: string;
  avatarUrl?: string;
  personality: string;
  role?: string;
  relationshipStatus: 'stranger' | 'acquaintance' | 'friend' | 'flirting' | 'dating' | 'married' | 'enemies';
  affinity: number; // 0-100
  mood?: string;
  currentActivity?: string;
  stationedStrongholdId?: string;
  thoughts?: string;
  voiceTone?: string;
  favoriteGiftType?: string;
  backstory?: string;
  memories?: string[];
  detailedMemories?: CompanionMemory[];
  lastInteraction?: number;
  giftsCount?: number;
  childrenCount?: number;
}

export interface InheritedGenes {
  speciesMix: string;
  eyeColor: string;
  hairOrFeatures: string;
  forceResonance: 'Latent' | 'Sensitive' | 'Strong' | 'Dormant' | 'Untrained' | 'Adept';
  disposition: string;
  fatherHeritage: string;
  motherHeritage: string;
  specialTrait: string;
}

export interface ChildSkillSet {
  combat: number;      // 0 - 100
  piloting: number;    // 0 - 100
  tracking: number;    // 0 - 100
  slicing: number;     // 0 - 100
  persuasion: number;  // 0 - 100
  engineering: number; // 0 - 100
  force: number;       // 0 - 100
}

export interface ChildCareLog {
  id: string;
  author: 'companion' | 'player' | 'child';
  authorName: string;
  actionType: 'feed' | 'teach' | 'lullaby' | 'train' | 'play' | 'milestone' | 'age_up';
  text: string;
  timestamp: number;
}

export interface BloodlineChild {
  id: string;
  userId: string;
  name: string;
  characterId: string;       // Parent character ID
  characterName: string;     // Parent character Name
  companionId: string;       // AI Companion parent ID
  companionName: string;     // AI Companion parent Name
  companionAvatar: string;
  gender: 'Male' | 'Female' | 'Non-Binary';
  birthDate: number;
  age: number;               // Age in years (0 - 18+)
  growthStage: 'Infant' | 'Toddler' | 'Child' | 'Adolescent' | 'Adult Heir';
  personality: string;       // Locked until age 16, derived from parents
  personalityLocked: boolean; // True if age < 16
  inheritedGenes: InheritedGenes;
  skills: ChildSkillSet;
  avatarUrl: string;
  mood: string;
  health: number;
  happiness: number;         // 0 - 100
  careLogs: ChildCareLog[];
  favoriteToyOrRelic?: string;
  isHeir: boolean;
  legacyTitle?: string;
  createdAt: number;
}

export interface InventoryItem {
  id: string;
  userId: string;
  characterId: string;
  itemId: string;
  name: string;
  category: string;
  description: string;
  equipped: boolean;
  locationId?: string;
  imageUrl?: string;
  droidName?: string;
  droidPersonality?: string;
  droidImageUrl?: string;
  price?: number;
  upgrades?: string[];
  rarity?: 'Common' | 'Uncommon' | 'Rare' | 'Masterwork' | 'Relic' | 'Artifact';
  isCustomCrafted?: boolean;
  craftedBy?: string;
  installedMods?: Record<string, string>;
  stats?: {
    damage?: number;
    critChance?: number;
    durability?: number;
    stealth?: number;
    defense?: number;
    coolingRate?: number;
    forceResonance?: number;
  };
}

export interface Ship {
  id: string;
  userId: string;
  characterId: string;
  name: string;
  model: string;
  imageUrl?: string;
  color?: string;
  quartersLayout?: string;
  crewMorale?: number;
  hullHealth?: number;
  crewPay?: number;
  assignedCrew?: string[];
  hyperdriveRating?: number; // e.g. 1.0, 0.5 (faster)
  fuelCoaxium?: number; // 0-100
  smugglerHatchInstalled?: boolean;
  smugglerHatchCapacity?: number;
  cargoCapacity?: number;
  shieldStrength?: number;
  stations?: Record<string, string>;
}

export interface ShipPart {
  id: string;
  userId: string;
  shipId: string;
  itemId: string;
  name: string;
  type: string;
  slot: string; // e.g., 'engine', 'weapons', 'shields', 'hyperdrive', 'smuggler_hatch'
}

export interface StoreItem {
  id: string;
  name: string;
  category: 'real estate' | 'ships' | 'vehicles' | 'weapons' | 'sabers' | 'droids' | 'mercenaries' | 'ship parts' | 'crew' | 'provisions' | 'crafting parts' | 'commodities' | 'fuel';
  price: number;
  description: string;
  imageUrl?: string;
  stats?: Record<string, any>;
  rarity?: 'Common' | 'Uncommon' | 'Rare' | 'Masterwork' | 'Relic';
}

export interface RoleplayMessage {
  id: string;
  locationId: string;
  userId: string;
  characterId: string;
  characterName: string;
  characterImageUrl?: string;
  characterFaction?: string;
  text: string;
  type?: string;
  createdAt: number;
}

export interface UserEventInvitation {
  id: string;
  hostUserId: string;
  hostCharacterId?: string;
  hostName: string;
  hostAvatar?: string;
  eventType: 'Galactic Ball' | 'Estate Party' | 'Imperial Gala' | 'Wedding' | 'Underworld Summit' | 'Cantina Bash' | 'Podrace Celebration' | 'Coronation' | 'Custom';
  title: string;
  venueName: string; // e.g. "Coruscant Penthouse", "Mandalorian Stronghold", "Cloud City Sky Villa"
  planetOrSector: string;
  dressCode?: string; // e.g. "Imperial Black Tie", "Beskar Armor & Capes", "Casual Smuggler"
  letterContent: string; // The rich letter written by the host
  sealBadge?: 'Gold Seal' | 'Obsidian Emblem' | 'Aegis Crest' | 'Valkyrian Sigil' | 'Crimson Veil' | 'Royal Platinum';
  recipientUserId: string; // or 'all' for public broadcast
  recipientName?: string;
  status: 'pending' | 'accepted' | 'declined';
  rsvpMessage?: string;
  createdAt: number;
  eventDate?: string;
}

export interface BountyIntelPost {
  id?: string;
  hiringUserId: string;
  hiringCharacterId?: string;
  hiringCharacterName?: string;
  agentId: string;
  agentName: string;
  agentAvatar: string;
  agentTitle?: string;
  targetName: string;
  targetFaction?: string;
  targetLocation: string;
  targetCoordinates: string;
  targetShip: string;
  targetActivity?: string;
  stealthStatus: 'Unnoticed' | 'Suspected' | 'Direct Visual Lock' | string;
  recommendedAction?: string;
  interrogationLogs?: Array<{
    step: number;
    planet: string;
    action: string;
    interrogation?: {
      npcName: string;
      npcRole: string;
      question: string;
      clueRevealed: string;
    };
  }>;
  intelReport: string;
  hunterTransmission?: string;
  timestamp: number;
  isRead?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: number;
  link?: string;
  type?: 'general' | 'invitation' | 'bounty' | 'syndicate' | 'transmission' | 'fuel' | 'private_intel' | 'intel';
  invitationId?: string;
  invitationData?: UserEventInvitation;
  intelId?: string;
  intelData?: Partial<BountyIntelPost>;
  senderName?: string;
  senderAvatar?: string;
  senderTitle?: string;
  actionLabel?: string;
  actionUrl?: string;
}

export interface Syndicate {
  id: string;
  name: string;
  description: string;
  founderId: string;
  founderName?: string;
  leaderName?: string;
  founderCharacterId?: string;
  founderCharacterName?: string;
  credits: number;
  treasuryCredits?: number;
  level?: number;
  
  turfInfluence?: Record<string, number>; // sectorId -> percent (0-100)
  createdAt: number;
  bannerColor?: string;
  tagline?: string;
  rules?: string;
  welcomeLetter?: string;
  welcomeGiftCredits?: number;
  welcomeGiftItemName?: string;
  fleetAssetsCount?: number;
  recruitingOpen?: boolean;
  factionAlignment?: string;
}

export interface SyndicateMember {
  id: string; // doc id
  userId: string;
  characterId: string;
  characterName: string;
  characterAvatar?: string;
  characterFaction?: string;
  characterLevel?: number;
  syndicateId: string;
  role: 'owner' | 'leader' | 'officer' | 'enforcer' | 'smuggler' | 'member' | 'recruit';
  joinedAt: number;
  donatedCredits?: number;
  welcomeGiftClaimed?: boolean;
}

export interface SyndicateJoinRequest {
  id: string;
  syndicateId: string;
  userId: string;
  characterId: string;
  characterName: string;
  characterAvatar?: string;
  characterFaction?: string;
  characterLevel?: number;
  applicationNote?: string;
  createdAt: number;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface SyndicateAdventure {
  id: string;
  syndicateId: string;
  leaderCharacterId: string;
  leaderCharacterName: string;
  leaderCharacterAvatar?: string;
  title: string;
  destination: string;
  threatLevel: 'Low' | 'Moderate' | 'Dangerous' | 'Lethal' | 'Cosmic';
  maxSquadSize: number;
  requiredLevel: number;
  costPerMember: number;
  rewardCreditsTotal: number;
  rewardXp: number;
  description: string;
  participants: Array<{
    characterId: string;
    characterName: string;
    characterAvatar?: string;
    characterFaction?: string;
    joinedAt: number;
  }>;
  status: 'recruiting' | 'in_progress' | 'completed' | 'failed';
  createdAt: number;
  completedAt?: number;
  logSummary?: string;
}

/* =========================================================================
   2. NAVICOMPUTER & DEEP SPACE ANOMALIES TYPES
   ========================================================================= */
export interface PlanetaryCoordinate {
  id: string;
  name: string;
  sector: string;
  coordinates: { x: number; y: number };
  fuelRequired: number;
  securityRating: 'High Sec' | 'Medium Sec' | 'Anarchy' | 'Contested';
  controllingFaction: 'Dark Order' | 'The Obsidian Hand' | 'Rebels' | 'Iron Vanguard' | 'Voss Consortium' | 'Independent';
  hazardsLevel: number;
  description: string;
  imageUrl?: string;
}

export interface DeepSpaceAnomaly {
  id: string;
  type: 'Derelict Ship' | 'Interdiction Gravity Well' | 'Pirate Ambush' | 'Distress Beacon' | 'Ion Storm' | 'Smuggler Cache';
  title: string;
  description: string;
  shipClass?: string;
  threatLevel: 'Low' | 'Moderate' | 'Dangerous' | 'Lethal';
  salvageYield?: {
    credits?: number;
    materials?: Record<string, number>;
    rarePart?: string;
  };
  interdictionFaction?: string;
  tributeDemand?: number;
  rooms?: Array<{
    id: string;
    name: string;
    explored: boolean;
    hazard?: string;
    loot?: string;
    logText?: string;
  }>;
}

/* =========================================================================
   3. SABACC (CORELLIAN SPIKE) & DEJARIK TYPES
   ========================================================================= */
export interface SabaccCard {
  id: string;
  value: number; // -10 to +10, or 0 (Sylop)
  suit: 'Positive' | 'Negative' | 'Eclipse Wild';
  name: string;
  isSylop?: boolean;
}

export interface SabaccPlayerState {
  id: string;
  name: string;
  isAi: boolean;
  avatar?: string;
  credits: number;
  hand: SabaccCard[];
  lockedCards: SabaccCard[]; // Protected from Sabacc Shift inside the interference field
  currentBet: number;
  folded: boolean;
  hasStood: boolean;
  personality?: string;
  lastAction?: string;
}

export interface DejarikPiece {
  id: string;
  name: string;
  side: 'player' | 'ai';
  type: 'Ghhhk' | 'KlorSlug' | 'MantellianSavrip' | 'Grimtaash' | 'Houjix' | 'NgOk' | 'KintanStrider' | 'Mudo';
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  range: number;
  position: { ring: number; slot: number }; // Circular board coords
  icon: string;
}

/* =========================================================================
   4. WEAPON & ARMOR WORKBENCH & CRAFTING TYPES
   ========================================================================= */
export interface CraftingPart {
  id: string;
  name: string;
  category: 'Receiver' | 'Barrel' | 'Power Cell' | 'Scope' | 'Trigger' | 'Plating' | 'Lining' | 'Shield Matrix' | 'Crystal Focus' | 'Baffle';
  type: 'weapon_part' | 'armor_part' | 'special';
  tier: 1 | 2 | 3 | 4 | 5;
  description: string;
  requiredEngineering: number;
  materialsCost: Record<string, number>; // e.g. { 'durasteel': 5, 'micro_circuit': 2 }
  statModifiers: {
    damage?: number;
    coolingRate?: number;
    critChance?: number;
    stealth?: number;
    defense?: number;
    forceResonance?: number;
    durability?: number;
  };
}

export interface CustomWeaponRecipe {
  id: string;
  name: string;
  baseCategory: 'Pulse Pistol' | 'Heavy Pulse Rifle' | 'Sniper Rifle' | 'Sonic Edge' | 'Starblade / Starcore Weapon' | 'Disruptor' | 'Heavy Armor' | 'Stealth Rig';
  requiredLevel: number;
  requiredEngineering: number;
  slots: {
    slot1: string; // e.g. Receiver
    slot2: string; // e.g. Barrel
    slot3: string; // e.g. Power Cell / Crystal
    slot4?: string; // Optional Mod / Scope
  };
}

/* =========================================================================
   5. DYNAMIC PLANETARY ECONOMY & COMMODITIES TYPES
   ========================================================================= */
export interface Commodity {
  id: string;
  name: string;
  category: 'Industrial' | 'Energy' | 'Medical' | 'Contraband' | 'Metals';
  basePrice: number;
  isContraband: boolean;
  description: string;
}

export interface PlanetaryMarketPrice {
  planetId: string;
  planetName: string;
  securityLevel: 'High Sec' | 'Medium Sec' | 'Anarchy';
  prices: Record<string, { buy: number; sell: number; supply: 'Scarce' | 'Normal' | 'Abundant' }>;
  specialDemand?: string;
}

/* =========================================================================
   6. FACTION TERRITORY WAR & SECTOR HEATMAP TYPES
   ========================================================================= */
export interface TerritorySector {
  id: string;
  name: string;
  region: 'Core Worlds' | 'Mid Rim' | 'Outer Rim' | 'Unknown Regions' | 'Voss Expanse' | 'Valdris Sector';
  controllingFaction: 'Dark Order' | 'The Obsidian Hand' | 'Rebels' | 'Iron Vanguard' | 'Voss Consortium' | 'Independent' | string;
  influence: {
    'Dark Order': number;
    'The Obsidian Hand': number;
    'Rebels': number;
    'Iron Vanguard': number;
    [customSyndicate: string]: number;
  };
  flashpointActive: boolean;
  flashpointDescription?: string;
  defenseFleetStrength: number;
  tributeYieldDaily: number;
}

export interface TurfOperation {
  id: string;
  sectorId: string;
  sectorName: string;
  name: string;
  type: 'Smuggle' | 'Sabotage' | 'Slice Relay' | 'Raid Garrison' | 'Extortion';
  requiredLevel: number;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme';
  influenceGain: number;
  creditReward: number;
  riskPenalty: number;
  description: string;
}

/* =========================================================================
   7. CAPTAIN'S DATAPAD & HOLO-JOURNAL TYPES
   ========================================================================= */
export interface CaptainLogEntry {
  id: string;
  characterId: string;
  characterName: string;
  title: string;
  entryType: 'Travel Log' | 'Combat Record' | 'Crafting Milestone' | 'Personal Thought' | 'Syndicate Intel' | 'Audio Memo';
  planetOrSector?: string;
  content: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
  classification: 'Unclassified' | 'Confidential' | 'Top Secret' | 'Obsidian Eyes Only';
  stardate: string;
  timestamp: number;
  starred?: boolean;
}

export type BusinessIndustry = 
  | 'Cantina & Hospitality' 
  | 'Manufacturing & Arms' 
  | 'Starship Drydock & Engineering' 
  | 'Underworld & Contraband' 
  | 'Casino, Gaming & Info' 
  | 'Cybernetics & Medical' 
  | 'Resource Extraction & Gas' 
  | 'Security & Mercenary Guild';

export type BusinessSpecialization = 
  | 'High Margin Luxury' 
  | 'Mass Volume Throughput' 
  | 'Syndicate Protected' 
  | 'Automated Synth-Unit Run' 
  | 'Black Market Connected';

export interface BusinessStaffMember {
  id: string;
  name: string;
  role: string;
  species?: string;
  avatarUrl?: string;
  isCompanion?: boolean;
  companionId?: string;
  wageHourly: number;
  bonusType: 'revenue' | 'security' | 'efficiency';
  bonusPercent: number;
}

export interface BusinessIncident {
  id: string;
  title: string;
  description: string;
  severity: 'Minor' | 'Moderate' | 'Critical' | 'VIP Opportunity';
  planet: string;
  options: {
    label: string;
    description: string;
    costCredits?: number;
    rewardCredits?: number;
    successRate: number; // 0-100
    outcomeText: string;
  }[];
  expiresAt: number;
}

export interface PlayerBusiness {
  id: string;
  characterId: string;
  userId?: string;
  name: string;
  tagline?: string;
  description?: string;
  industry: BusinessIndustry;
  type?: string;
  planet: string;
  sectorName?: string;
  level: number;
  propertyTier: 'Small Kiosk' | 'Standard Shopfront' | 'Industrial Facility' | 'Galactic Megaplex';
  specialization?: BusinessSpecialization;
  iconName?: string;
  bannerColor?: string;
  imageUrl?: string;
  
  // Economy & Vault
  baseHourlyRate: number;
  vault: number;
  vaultCapacity: number;
  lastCollected: number;
  totalLifetimeRevenue?: number;
  
  // Upgrades
  upgrades?: Record<string, number>; // upgradeKey -> level (e.g. security: 2, automation: 3, luxury: 1)
  
  // Staff & Companions
  staff: string[]; // Companion or staff IDs
  hiredSpecialists?: BusinessStaffMember[];
  
  // Marketing & Boosts
  activeCampaign?: {
    name: string;
    multiplier: number;
    endsAt: number;
  };
  
  // Active Incidents
  activeIncident?: BusinessIncident | null;
  
  // Operational stats
  securityRating?: number; // 0-100
  customerSatisfaction?: number; // 0-100
  createdAt: number;
}

export interface PropertyCatalogItem {
  id: string;
  name: string;
  tagline: string;
  planet: string;
  sector: string;
  industry: BusinessIndustry;
  propertyTier: 'Small Kiosk' | 'Standard Shopfront' | 'Industrial Facility' | 'Galactic Megaplex';
  price: number;
  baseHourlyRate: number;
  vaultCapacity: number;
  initialSecurity: number;
  description: string;
  imageUrl?: string;
  iconName: string;
  featuredPerk: string;
  recommendedSpecialization: BusinessSpecialization;
}

export interface GTNListing {
  id: string;
  sellerId: string;
  sellerName: string;
  itemName: string;
  category: 'weapon' | 'material' | 'artifact' | 'consumable' | 'decoration';
  quantity: number;
  price: number; // Price total
  listedAt: number;
  image?: string;
}

// ----------------------------------------------------
// 1. Commercial Supply Chains & Shadow Fronts
// ----------------------------------------------------
export interface SupplyRoute {
  id: string;
  characterId: string;
  sourceBusinessId: string;
  targetBusinessId: string;
  sourceName: string;
  targetName: string;
  sourcePlanet: string;
  targetPlanet: string;
  cargoType: 'Raw Ore' | 'Refined Helion' | 'Cybernetic Parts' | 'Spice Vintages' | 'Starship Alloys';
  freighterType: 'Light Courier' | 'Armored Bulk Hauler' | 'Stealth Smuggler Runner';
  escortFighters: number;
  synergyMultiplier: number; // e.g. 1.35 = +35% bonus
  hourlyBonusCredits: number;
  riskLevel: 'Low' | 'Moderate' | 'Dangerous';
  pirateThreatPercent: number;
  status: 'Active' | 'Disrupted' | 'Under Attack';
  establishedAt: number;
}

export interface FranchiseContract {
  id: string;
  businessId: string;
  businessName: string;
  targetPlanet: string;
  partnerFaction: string;
  franchiseeName: string;
  weeklyRoyaltyRate: number;
  contractTier: 'Outpost Kiosk' | 'Sector Hub' | 'Planetary Franchise';
  riskOfSabotage: number;
  establishedAt: number;
}

export interface ShadowFrontOp {
  id: string;
  businessId: string;
  businessName: string;
  frontType: 'Spice Smuggling Backroom' | 'Counterfeit Cyberware Lab' | 'Eclipse Cartel Slicing Den' | 'Arms Caching Depot';
  illicitHourlyYield: number;
  imperialHeat: number; // 0-100
  defenseRating: number;
  isRaided: boolean;
  bribeStatus: boolean;
  lastCollected: number;
}

// ----------------------------------------------------
// 2. Fleet Tactical Battles & Capital Ship Simulator
// ----------------------------------------------------
export interface CapitalShipBattleState {
  playerShip: {
    name: string;
    class: 'Corvette' | 'Frigate' | 'Dreadnought Cruiser' | 'Thalassian Cruiser' | 'Valkyrian Dreadnought';
    hull: number;
    maxHull: number;
    shields: {
      fore: number;
      aft: number;
      port: number;
      starboard: number;
    };
    maxShield: number;
    powerGrid: {
      weapons: number; // 1-5
      shields: number; // 1-5
      engines: number; // 1-5
    };
    torpedoes: number;
    fightersDeployed: number;
    maxFighters: number;
  };
  enemyShip: {
    name: string;
    faction: 'Imperial Fleet' | 'Pirate Warlord' | 'Obsidian Armada' | 'Vossian Syndicate Fleet' | 'Rogue Dreadnought';
    class: string;
    hull: number;
    maxHull: number;
    shields: number;
    maxShield: number;
    tacticalThreat: 'Standard' | 'Elite' | 'Boss Flagship';
    intent: 'Charging Turbolasers' | 'Launching Fighters' | 'Locking Torpedoes' | 'Regenerating Deflectors';
  };
  combatLog: { id: string; text: string; type: 'player' | 'enemy' | 'system' | 'critical'; timestamp: number }[];
  turn: number;
  isResolved: boolean;
  victory: boolean | null;
  boardingInProgress: boolean;
  salvageReward?: { credits: number; scrap: number; rareBlueprint?: string };
}

// ----------------------------------------------------
// 3. Dynamic Living Economy & Galactic Senate Decrees
// ----------------------------------------------------
export interface SenateDecree {
  id: string;
  title: string;
  sponsorFaction: Faction | 'Merchant Guild' | 'Corporate Sector' | 'Bio-Gel Cartel';
  category: 'Tariff' | 'Embargo' | 'Subsidy' | 'Security Surge' | 'Contraband Crackdown';
  description: string;
  targetPlanet: string; // or 'Galactic Wide'
  economicImpactText: string;
  commodityModifiers: Record<string, number>; // e.g. { 'Tibanna Gas': 1.4, 'Spice': 0.6 }
  businessTaxDelta: number; // e.g. -0.05 or +0.10
  securityRatingDelta: number;
  votesFor: number;
  votesAgainst: number;
  status: 'Active Vote' | 'Enacted' | 'Vetoed';
  expiresAt: number;
  playerVote?: 'FOR' | 'AGAINST';
}

export interface GalacticEconomicShock {
  id: string;
  headline: string;
  planet: string;
  impactDescription: string;
  commodityChange: string;
  priceDeltaPercent: number; // e.g. +45 or -30
  timestamp: number;
  active: boolean;
}

// ----------------------------------------------------
// 4. Companion Loyalty Questlines & Holo-Pad Comms
// ----------------------------------------------------
export interface CompanionQuestStage {
  stageNumber: number;
  title: string;
  narrativeText: string;
  planetLocation: string;
  choices: {
    id: string;
    text: string;
    alignment: 'Light' | 'Dark' | 'Pragmatic';
    affinityGain: number;
    rewardCredits?: number;
    consequenceText: string;
  }[];
}

export interface CompanionLoyaltyQuest {
  id: string;
  companionId: string;
  companionName: string;
  companionAvatar: string;
  questTitle: string;
  summary: string;
  currentStage: number;
  totalStages: number;
  stages: CompanionQuestStage[];
  isCompleted: boolean;
  completedAt?: number;
  rewardPerkName: string;
  rewardPerkDescription: string;
}

export interface HoloPadFrequency {
  frequency: string;
  channelName: string;
  sender: string;
  faction: string;
  signalStrength: number; // 0-100
  title: string;
  audioTransmission: string;
  isDistressBeacon: boolean;
  decryptionDifficulty?: 'Low' | 'High' | 'Classified';
  coordinates?: string;
  bountyCredits?: number;
}

// ----------------------------------------------------
// 5. Galactic Swoop Racing League
// ----------------------------------------------------
export interface SwoopCircuit {
  id: string;
  name: string;
  planet: string;
  difficulty: 'Rookie' | 'Pro' | 'Grand Prix' | 'Outlaw Circuit';
  lengthKm: number;
  hazards: string[];
  trackDescription: string;
  recordHolder: string;
  recordTimeSeconds: number;
  entryFee: number;
  firstPrizeCredits: number;
  bgGradient: string;
}

export interface PlayerSwoopBike {
  name: string;
  chassisModel: string;
  repulsorCoilsLevel: number;
  afterburnerLevel: number;
  gyroSteeringLevel: number;
  hullPlatingLevel: number;
  coolingTurbineLevel: number;
  customPaintColor: string;
  totalRaces: number;
  totalWins: number;
  totalCreditsWon: number;
}

export interface Datacron {
  id: string;
  title: string;
  content: string;
  type: 'aegis' | 'obsidian' | 'republic' | 'empire' | 'smuggler' | 'unknown';
  unlocked: boolean;
  unlockRequirement?: string;
  createdAt: number;
}

// ----------------------------------------------------
// 1. High-Roller Casino & Sabacc / Pazaak Tournaments
// ----------------------------------------------------
export interface CasinoTournament {
  id: string;
  title: string;
  gameType: 'Valkorian Spike Starfall' | 'Vortex 20 High Stakes' | 'Holo-Chess Master Grand Prix';
  location: string;
  venueName: string;
  entryFee: number;
  prizePool: number;
  rareWagerItemName?: string;
  difficulty: 'Amateur' | 'Professional' | 'High Roller' | 'Underworld Legend';
  rounds: number;
  description: string;
  dealerName: string;
  dealerPersonality: string;
  status: 'available' | 'in_progress' | 'won' | 'eliminated';
  currentRound?: number;
}

// ----------------------------------------------------
// 2. Kyber Crystal Forge & Holocron Decryption
// ----------------------------------------------------
export interface KyberTrialSite {
  id: string;
  planet: string;
  siteName: string;
  affinity: 'Light Side' | 'Dark Side' | 'Balanced';
  trialDescription: string;
  crystalReward: string;
  crystalColorHex: string;
  resonatingAttribute: string;
  requiredForcePower: number;
  isUnlocked: boolean;
}

export interface CustomWeaponBuild {
  id: string;
  weaponType: 'Single Starblade' | 'Double Saberstaff' | 'Crossguard' | 'Heavy Pulse Pistol' | 'Precision Pulse Rifle';
  customName: string;
  crystalOrCore: string;
  emitterOrBarrel: string;
  hiltOrChassis: string;
  colorHex: string;
  tuningResonance: string;
  combatStylePerk: string;
  damageRating: number;
  critChance: number;
  durability: number;
  craftedAt: number;
}

export interface HolocronCipher {
  id: string;
  title: string;
  era: 'Ancient Concord' | 'High Concord' | 'Ancient Obsidian Dominion' | 'Primeval Void Empire' | 'Old Republic' | 'High Republic' | 'Rakatan Infinite Empire';
  alignment: 'Light' | 'Dark' | 'Ancient Gray';
  difficulty: number;
  encryptedNodes: { id: number; symbol: string; active: boolean; frequencyTarget: number }[];
  rewardPower: string;
  rewardPowerDesc: string;
  loreScrollText: string;
  isDecrypted: boolean;
}

// ----------------------------------------------------
// 3. Planetary Outposts & Harvesters
// ----------------------------------------------------
export interface PlanetaryOutpost {
  id: string;
  characterId: string;
  userId: string;
  planet: string;
  outpostName: string;
  tier: 'Outpost Camp' | 'Reinforced Base' | 'Sovereign Citadel';
  powerGrid: number; // e.g. 100
  powerUsed: number;
  defenseRating: number;
  shieldActive: boolean;
  harvesters: HarvesterUnit[];
  defenseTurrets: DefenseTurretUnit[];
  storedResources: Record<string, number>;
  lastHarvestTimestamp: number;
  activeRaidThreat?: {
    raiderFaction: string;
    threatPower: number;
    creditsAtRisk: number;
    expiresAt: number;
  } | null;
  createdAt: number;
}

export interface HarvesterUnit {
  id: string;
  type: 'Moisture Vaporator' | 'Helion Gas Siphon' | 'Valdrium Foundry' | 'Solar Induction Matrix' | 'Durasteel Extractor';
  resourceGenerated: string;
  ratePerHour: number;
  powerConsumption: number;
  level: number;
}

export interface DefenseTurretUnit {
  id: string;
  name: string;
  type: 'Laser Cannon Emplacement' | 'Ion Defense Grid' | 'Ray Shield Generator' | 'Security Synth-Unit Garrison';
  defenseBonus: number;
  powerConsumption: number;
  level: number;
}

// ----------------------------------------------------
// 4. Bounty Investigation & Carbonite Freezing
// ----------------------------------------------------
export interface BountyHuntInvestigation {
  id: string;
  targetName: string;
  alias: string;
  wantedFor: string;
  targetAvatarUrl: string;
  bountyCredits: number;
  guildReputationReward: number;
  suspectedPlanet: string;
  difficulty: 'Moderate' | 'Dangerous' | 'Lethal' | 'Legendary';
  cluesFound: string[];
  totalCluesNeeded: number;
  informantStatus: 'uncontacted' | 'bribed' | 'intimidated' | 'cooperating';
  targetLocationKnown: boolean;
  status: 'investigating' | 'ready_for_capture' | 'captured_carbonite' | 'claimed';
  capturedCarboniteDate?: number;
}

// ----------------------------------------------------
// 5. Storefront & Real Enterprise Management
// ----------------------------------------------------
export interface StorefrontStockItem {
  id: string;
  name: string;
  category: 'Weapons' | 'Armor' | 'Ship Parts' | 'Cantina Drinks' | 'Medical' | 'Contraband' | 'Luxury & Art' | 'Raw Alloys';
  baseCost: number;
  sellingPrice: number;
  stockQuantity: number;
  unitsSold: number;
  totalRevenue: number;
  iconName?: string;
  rarity?: 'Common' | 'Uncommon' | 'Rare' | 'Masterwork';
}

export interface StorefrontStaffMember {
  id: string;
  name: string;
  role: 'Storefront Clerk' | 'Cashier Synth-Unit' | 'Master Craftsman' | 'Security Enforcer' | 'Marketing Slicer' | 'Executive Manager';
  hourlyWage: number;
  efficiencyBoostPct: number;
  customerTrafficBoostPct: number;
  morale: number; // 0-100
  avatarUrl: string;
}

export interface CustomerTransactionRecord {
  id: string;
  customerName: string;
  customerArchetype: 'Aethelgard Prime Senator' | 'Smuggler Pilot' | 'Valkyrian Merc' | 'Bounty Hunter' | 'Moisture Farmer' | 'Imperial Officer' | 'Cantina Regular';
  customerAvatar: string;
  itemName: string;
  quantity: number;
  totalPaid: number;
  timestamp: number;
  reviewComment?: string;
  ratingStars: number;
}

export interface PlayerStorefrontData {
  businessId: string;
  businessName: string;
  ownerCharacterId: string;
  ownerCharacterName: string;
  planet: string;
  catalog: StorefrontStockItem[];
  staff: StorefrontStaffMember[];
  recentTransactions: CustomerTransactionRecord[];
  customerFootTrafficPerHour: number;
  customerSatisfactionPct: number;
  dailyStorefrontRevenue: number;
  isOpen: boolean;
  promoDiscountActive: boolean;
  promoDiscountPct: number;
}

// ----------------------------------------------------
// 7. Galactic Beast Menagerie & Creature Catching Types
// ----------------------------------------------------
export type BeastRarity = 'Common' | 'Uncommon' | 'Rare' | 'Alpha' | 'Mythic Apex';
export type BeastTemperament = 'Docile' | 'Skittish' | 'Territorial' | 'Fierce' | 'Apex Predator';

export interface BeastAbility {
  name: string;
  description: string;
  iconName: string;
  damageBoost?: number;
  effect?: 'stun' | 'poison' | 'shield' | 'roar' | 'charge' | 'force_aura';
}

export interface BeastTemplate {
  id: string;
  species: string;
  defaultName: string;
  rarity: BeastRarity;
  nativePlanets: string[];
  biome: string;
  habitatDescription: string;
  baseHealth: number;
  baseSpeed: number;
  baseDamage: number;
  temperament: BeastTemperament;
  catchDifficulty: number; // 1-10
  preferredBait: string;
  requiredGearTier: number; // 1-4
  abilities: BeastAbility[];
  marketValue: number;
  imageUrl?: string;
  colorGradient: string;
}

export interface TamedBeast {
  id: string;
  characterId: string;
  userId?: string;
  species: string;
  nickname: string;
  rarity: BeastRarity;
  originPlanet: string;
  level: number;
  xp: number;
  maxXp: number;
  health: number;
  maxHealth: number;
  speed: number;
  damage: number;
  loyalty: number; // 0-100
  hunger: number; // 0-100
  temperament: BeastTemperament;
  abilities: BeastAbility[];
  colorGradient: string;
  imageUrl?: string;
  marketValue: number;
  isActiveCombatPet?: boolean;
  isMounted?: boolean;
  capturedAt: number;
  winLossRatio?: { wins: number; losses: number };
  pedigree?: string;
}

export interface CatchingEquipment {
  id: string;
  name: string;
  category: 'trap' | 'bait' | 'lure' | 'whistle' | 'cage';
  tier: number; // 1 to 4
  catchBonusPct: number;
  pacifyBonusPct: number;
  priceCredits: number;
  description: string;
  iconName: string;
  imageUrl?: string;
  usesRemaining?: number;
}

export interface WildFaunaEncounter {
  id: string;
  species: string;
  rarity: BeastRarity;
  planet: string;
  health: number;
  maxHealth: number;
  agitation: number; // 0 (calm) to 100 (enraged/fleeing)
  temperament: BeastTemperament;
  catchDifficulty: number;
  preferredBait: string;
  description: string;
  imageUrl?: string;
  colorGradient: string;
}

// ----------------------------------------------------
// DYNAMIC AI AGENTS & AUTONOMOUS GALAXY OPERATIVES
// ----------------------------------------------------

export interface AiAgentSkillSet {
  combat: number;      // 1 - 100
  piloting: number;    // 1 - 100
  tracking: number;    // 1 - 100
  smuggling: number;   // 1 - 100
  slicing: number;     // 1 - 100
  persuasion: number;  // 1 - 100
  engineering: number; // 1 - 100
}

export interface AiAgentShip {
  name: string;
  model: string;
  class: string;
  hyperdriveRating: number;
  shieldStrength: number;
  cargoCapacity: number;
  imageUrl?: string;
  weapons: string[];
}

export interface AiAgentOrder {
  id: string;
  agentId: string;
  agentName: string;
  commanderUserId: string;
  commanderCharacterId: string;
  commanderCharacterName: string;
  orderType: 'track_target' | 'buy_ship' | 'smuggle_cargo' | 'slice_terminal' | 'send_dm' | 'send_stronghold_invite' | 'patrol_sector' | 'found_syndicate' | 'recruit_crew' | 'custom';
  targetName?: string;
  targetLocation?: string;
  details: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  outcomeReport?: string;
  rewardCredits?: number;
  rewardXp?: number;
  createdAt: number;
  completedAt?: number;
}

export interface AiAgentActionLog {
  id: string;
  agentId: string;
  agentName: string;
  agentAvatar?: string;
  actionType: 'travel' | 'buy_ship' | 'syndicate_found' | 'roleplay_comms' | 'send_dm' | 'track_character' | 'smuggle_run' | 'bounty_hunt' | 'stronghold_invite';
  planet: string;
  summary: string;
  transmissionSnippet?: string;
  recipientId?: string;
  recipientName?: string;
  timestamp: number;
}

export interface AiAgent {
  id: string;
  name: string;
  title: string;
  archetype: 'Smuggler' | 'Bounty Hunter' | 'Slicer' | 'Mercenary' | 'Obsidian Hunter' | 'Valkyrian Scout' | 'Aegis Wanderer' | 'Shadow Trader' | 'Assassin Synth-Unit' | 'Corporate Spy';
  faction: Faction | string;
  avatarUrl: string;
  personality: string;
  backstory: string;
  voiceTone: string;
  demeanor: string;
  
  // Status & Location
  currentPlanet: string;
  currentSector: string;
  currentActivity: string;
  status: 'active_traveling' | 'on_mission' | 'patrolling' | 'resting_in_cantina' | 'recruited';
  
  // Progression & Stats
  level: number;
  xp: number;
  skills: AiAgentSkillSet;
  credits: number;
  morale: number; // 0 - 100
  
  // Equipment & Starship
  ship?: AiAgentShip;
  equippedWeapon?: string;
  equippedArmor?: string;
  
  // Syndicate & Recruitment
  syndicateId?: string;
  syndicateName?: string;
  isRecruited: boolean;
  recruitedByUserId?: string;
  recruitedByCharacterId?: string;
  recruitedByCharacterName?: string;
  recruitmentCost: number; // credits to hire
  
  // Autonomous Goals & Memory
  primaryGoal: string;
  activeOrderId?: string;
  currentOrder?: AiAgentOrder;
  recentTransmissions?: string[];
  lastActionTimestamp: number;
  
  // Stronghold (if high level)
  strongholdName?: string;
  strongholdPlanet?: string;
}

/* =========================================================================
   14. UNDERWORLD CANTINA TYPES (PUBLIC & DYNAMIC AI)
   ========================================================================= */
export interface CantinaDrink {
  id: string;
  name: string;
  price: number;
  description: string;
  icon: string;
  potency: 'Light' | 'Strong' | 'Exotic' | 'Lethal';
  buff: {
    title: string;
    description: string;
    durationMinutes: number;
    statBonus?: {
      xpMultiplier?: number;
      luckBonus?: number;
      moraleBoost?: number;
      charismaBoost?: number;
    };
  };
  flavorText: string;
}

export interface CantinaMessage {
  id?: string;
  userId: string;
  userEmail?: string;
  characterId?: string;
  senderName: string;
  senderRole: 'patron' | 'bartender' | 'waiter' | 'musician' | 'gambler' | 'bounty_hunter' | 'smuggler' | 'visitor';
  senderAvatar?: string;
  senderFaction?: string;
  senderTitle?: string;
  isAi?: boolean;
  targetEntity?: string; // '@Bartender', '@Waiter Flo', '@Volo the Gambler', '@Jax the Smuggler', '@Doikal the Musician', '@Karrk Hunter', 'ALL'
  text: string;
  type: 'chat' | 'action' | 'drink_order' | 'dice_game' | 'music_request' | 'brawl' | 'rumor';
  drinkOrdered?: CantinaDrink;
  diceRoll?: {
    playerRoll: number;
    aiRoll?: number;
    wager?: number;
    outcomeText: string;
  };
  createdAt: number;
}

export interface CantinaPersona {
  id: string;
  name: string;
  role: 'Bartender' | 'Waiter' | 'Waitress' | 'Gambler' | 'Bounty Hunter' | 'Smuggler' | 'Musician' | 'Patron';
  species: string;
  avatarUrl: string;
  locationInCantina: 'Bar Counter' | 'Serving Floor' | 'Starfall Table' | 'Dark Corner Booth' | 'Holo Stage' | 'Entrance';
  personality: string;
  greeting: string;
  dialogueStyle: string;
  specialtyAction: string;
  currentStatus: string;
}

/* =========================================================================
   15. AGENT PERSISTENT VECTOR MEMORY & SEMANTIC MATRIX
   ========================================================================= */
export interface AgentVectorMemory {
  id?: string;
  agentId: string;
  characterId: string;
  userId?: string;
  text: string;
  type: 'episodic' | 'promise' | 'secret' | 'preference' | 'relationship' | 'lore' | 'shared_victory' | 'grudge';
  importance: number; // 0.0 - 1.0
  emotionalWeight: number; // 0.0 - 1.0
  tags: string[];
  embedding?: number[]; // Vector embedding
  cosineSimilarity?: number; // Computed during query retrieval
  relevanceScore?: number; // Blended multi-factor score
  timestamp: number;
  accessCount: number;
  lastRecalledAt?: number;
  sourceSpeaker?: string;
  contextSnippet?: string;
}

/* =========================================================================
   16. LIVING GALACTIC NEWS & DYNAMIC NPC RUMOR NETWORK
   ========================================================================= */
export interface HoloNetNewsItem {
  id?: string;
  headline: string;
  content: string;
  reporterName: string;
  reporterSource: 'Imperial News Network' | 'Aethelgard Prime Daily Holo' | 'Vossian Crime Underground' | 'Outer Rim Free Radio' | 'Rebel Underground Net' | string;
  category: 'breaking' | 'heist' | 'bounty' | 'raid' | 'economy' | 'fleet' | 'underworld';
  sector?: string;
  importance: 'flash_urgent' | 'headline' | 'bulletin' | 'ticker';
  relatedCharacterName?: string;
  relatedAction?: string;
  createdAt: number;
  audioDispatchSnippet?: string;
}

export interface CantinaRumor {
  id: string;
  topic: string;
  rumorText: string;
  sourceNpc: string;
  locationSector: string;
  type: 'player_exploit' | 'trade_surge' | 'pirate_fleet' | 'hidden_cache' | 'bounty_tip';
  rarity: 'common' | 'rare' | 'legendary';
  bountyCreditsReward?: number;
  discoveredBy?: string;
  timestamp: number;
}

/* =========================================================================
   17. HOLDING ESTABLISHMENT COMMS & ROLEPLAY TYPES
   ========================================================================= */
export interface EstablishmentMessage {
  id?: string;
  establishmentId: string;
  businessId: string;
  businessName: string;
  userId: string;
  characterId?: string;
  senderName: string;
  senderAvatar?: string;
  senderFaction?: string;
  senderRole?: string; // 'owner' | 'patron' | 'barkeep' | 'bounty_hunter' | 'ai_patron' | 'companion'
  text: string;
  type: 'chat' | 'action' | 'order_drink' | 'tip' | 'dice_roll' | 'announcement';
  isAi?: boolean;
  tipAmount?: number;
  drinkOrdered?: string;
  diceRollResult?: { player: number; opponent?: number; outcome?: string };
  createdAt: number;
}

export interface TavernCustomDrink {
  id: string;
  name: string;
  price: number;
  description: string;
  effectBuff: string;
  iconName: string;
  rarity: 'Standard' | 'Premium' | 'Exotic' | 'Outlaw';
}

export interface HoloNetAdvertisement {
  id?: string;
  businessId: string;
  businessName: string;
  ownerCharacterId: string;
  ownerName: string;
  planet: string;
  sector: string;
  headline: string;
  tagline: string;
  industry: string;
  campaignTier: 'Planetary Holo-Flyer' | 'Sector StarNet Broadcast' | 'Galaxy Prime Time Blitz';
  multiplier: number;
  imageUrl?: string;
  promotionalOffer?: string;
  cost: number;
  durationHours: number;
  expiresAt: number;
  createdAt: number;
}

export interface CompanionRoamingMission {
  id: string;
  companionId: string;
  companionName: string;
  missionType: 'tavern_crawl' | 'dark_order_patrol' | 'smuggling_run' | 'bounty_scout' | 'salvage_expedition';
  targetPlanet: string;
  status: 'roaming' | 'completed';
  startedAt: number;
  durationMinutes: number;
  encountersLogged: string[];
  creditsEarned: number;
  materialsEarned?: Record<string, number>;
  newMemoriesFormed: string[];
}

export interface AiHolding {
  id: string;
  ownerAgentId: string;
  ownerAgentName: string;
  ownerAvatarUrl: string;
  holdingType: 'Estate Citadel' | 'Planetary Outpost' | 'Stronghold Compound' | 'Smuggler Haven' | 'Starship Drydock';
  planet: string;
  sector: string;
  name: string;
  valuation: number;
  purchasedAt: number;
  description: string;
  defenseRating: number;
  imageUrl?: string;
}




