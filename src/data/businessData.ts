import { 
  PropertyCatalogItem, 
  BusinessIndustry, 
  BusinessSpecialization, 
  BusinessStaffMember, 
  BusinessIncident, 
  PlayerBusiness 
} from '../types';

export const REAL_ESTATE_CATALOG: PropertyCatalogItem[] = [
  {
    id: 'prop-coruscant-cantina',
    name: 'Lower Sector Zero-Nine Neon Speakeasy',
    tagline: 'High-foot-traffic underground tavern nestled beneath the grand skyscraper bridges.',
    planet: 'Aethelgard Prime',
    sector: 'Underworld Sector Zero-Nine',
    industry: 'Cantina & Hospitality',
    propertyTier: 'Standard Shopfront',
    price: 35000,
    baseHourlyRate: 2800,
    vaultCapacity: 45000,
    initialSecurity: 45,
    iconName: 'Beer',
    featuredPerk: '+25% Patrons from Smugglers & Off-duty Troopers',
    recommendedSpecialization: 'High Margin Luxury',
    description: 'A glowing cyber-cantina complete with sunken booths, sound-dampened private rooms, and direct access to Sector Zero-Nine back alleys.',
    imageUrl: ''
  },
  {
    id: 'prop-narshaddaa-casino',
    name: 'Promenade High-Roller Starfall Club',
    tagline: 'Glittering casino suite perched above the Smuggler Moon neon canyons.',
    planet: 'Neon Spire',
    sector: 'Red Light Promenade',
    industry: 'Casino, Gaming & Info',
    propertyTier: 'Industrial Facility',
    price: 85000,
    baseHourlyRate: 6200,
    vaultCapacity: 95000,
    initialSecurity: 60,
    iconName: 'Coins',
    featuredPerk: '+40% High-Roller Wagering & Slicer Terminal Nodes',
    recommendedSpecialization: 'Black Market Connected',
    description: 'An elite gambling den outfitted with magnetic Valkor Spike tables, holo-roulette wheels, and discreet VIP extraction chutes.',
    imageUrl: ''
  },
  {
    id: 'prop-corellia-shipyard',
    name: 'Coronet Orbital Drydock Slipway #4',
    tagline: 'Heavy starship refit hangar capable of overhauling freighters and gunships.',
    planet: 'Valkor',
    sector: 'Coronet City Shipyards',
    industry: 'Starship Drydock & Engineering',
    propertyTier: 'Industrial Facility',
    price: 110000,
    baseHourlyRate: 7800,
    vaultCapacity: 120000,
    initialSecurity: 70,
    iconName: 'Wrench',
    featuredPerk: '+30% Engine & Hyperdrive Tuning Contracts',
    recommendedSpecialization: 'Mass Volume Throughput',
    description: 'Massive magnetic tractor gantries and automated welding arms designed to service high-end Valkorian Engineering freighters.',
    imageUrl: ''
  },
  {
    id: 'prop-tatooine-moisture',
    name: 'Dusthaven Vaporator & Hover-Skiff Mod Compound',
    tagline: 'Desert oasis outpost providing precious water and high-velocity repulsorlift tuning.',
    planet: 'Solara Dune',
    sector: 'Dusthaven Outer Suburbs',
    industry: 'Resource Extraction & Gas',
    propertyTier: 'Standard Shopfront',
    price: 25000,
    baseHourlyRate: 2100,
    vaultCapacity: 35000,
    initialSecurity: 35,
    iconName: 'Zap',
    featuredPerk: '+50% Water Siphon Margins during Heatwaves',
    recommendedSpecialization: 'Automated Synth-Unit Run',
    description: 'Adobe dome structure equipped with 12 industrial GX-8 moisture vaporators and a sand-shielded hover-skiff mechanic garage.',
    imageUrl: ''
  },
  {
    id: 'prop-bespin-tibanna',
    name: 'Cloud City Helion Gas Siphon Platform 9',
    tagline: 'High-altitude processing rig harvesting pure spin-sealed Helion gas from Aeros Cloud clouds.',
    planet: 'Aeros Cloud',
    sector: 'Helion Gas Harvesting Belt',
    industry: 'Resource Extraction & Gas',
    propertyTier: 'Galactic Megaplex',
    price: 220000,
    baseHourlyRate: 14500,
    vaultCapacity: 250000,
    initialSecurity: 80,
    iconName: 'Flame',
    featuredPerk: 'Supplies Pulse Foundries & Starship Fleet Fuel',
    recommendedSpecialization: 'Mass Volume Throughput',
    description: 'A floating carbon-freezing and gas liquefaction platform suspended in the breathable upper stratum of Cloud City.',
    imageUrl: ''
  },
  {
    id: 'prop-mandalore-foundry',
    name: 'Keldabe Valdrium & Munitions Armory',
    tagline: 'Ancestral Valkyrian smithy forging heavy armor, vibroblades, and pulse repeaters.',
    planet: 'Valdris',
    sector: 'Keldabe Industrial Ward',
    industry: 'Manufacturing & Arms',
    propertyTier: 'Industrial Facility',
    price: 135000,
    baseHourlyRate: 9200,
    vaultCapacity: 150000,
    initialSecurity: 90,
    iconName: 'Shield',
    featuredPerk: '+35% Warrior Clan Armor Commission Bonuses',
    recommendedSpecialization: 'Syndicate Protected',
    description: 'Reinforced titansteel forge with plasma smelters and precision forging anvils, guarded by automated defense sentries.',
    imageUrl: ''
  },
  {
    id: 'prop-dromundkaas-alchemy',
    name: 'Kaas City Dark Cybernetics & Bio-Gel Sanatorium',
    tagline: 'Discreet clinic specializing in military cyber-implants and experimental genetic therapies.',
    planet: 'Umbra Prime',
    sector: 'Citadel Shadow Concourse',
    industry: 'Cybernetics & Medical',
    propertyTier: 'Standard Shopfront',
    price: 65000,
    baseHourlyRate: 4900,
    vaultCapacity: 80000,
    initialSecurity: 75,
    iconName: 'Activity',
    featuredPerk: '+45% Elite Cybernetic Implant Surgery Profits',
    recommendedSpecialization: 'High Margin Luxury',
    description: 'Sterile, dark-slate laboratory outfitted with Kolto immersion tanks, neuro-slicing surgical pods, and synthetic limb modders.',
    imageUrl: ''
  },
  {
    id: 'prop-fondor-droid',
    name: 'Foundry IX Binary Synth-Unit Assembly Complex',
    tagline: 'Mass manufacturing line producing labor synth-units, battle units, and astromechs.',
    planet: 'Foundry IX',
    sector: 'Orbital Assembly Ring',
    industry: 'Manufacturing & Arms',
    propertyTier: 'Galactic Megaplex',
    price: 180000,
    baseHourlyRate: 12800,
    vaultCapacity: 200000,
    initialSecurity: 85,
    iconName: 'Cpu',
    featuredPerk: '-50% Synth-Unit Maintenance & Autonomous Production',
    recommendedSpecialization: 'Automated Synth-Unit Run',
    description: 'High-speed conveyor belts and cognitive matrix programmers capable of assembling 100 industrial synth-units per rotation.',
    imageUrl: ''
  },
  {
    id: 'prop-naboo-boutique',
    name: 'Theed Royal Silk & Artisan Emporium',
    tagline: 'Opulent boutique retailing hand-woven Veridia silks, rare jewelry, and sculpted art.',
    planet: 'Veridia',
    sector: 'Theed River Esplanade',
    industry: 'Cantina & Hospitality',
    propertyTier: 'Small Kiosk',
    price: 20000,
    baseHourlyRate: 1900,
    vaultCapacity: 30000,
    initialSecurity: 50,
    iconName: 'Sparkles',
    featuredPerk: '+30% Aristocrat & Diplomat Spending',
    recommendedSpecialization: 'High Margin Luxury',
    description: 'Arched marble pavilion overlooking the Solleu River, catering to galactic senators and affluent travelers.',
    imageUrl: ''
  },
  {
    id: 'prop-kashyyyk-timber',
    name: 'Rwookrrorro Wroshyr Processing & Herbarium',
    tagline: 'Eco-harvesting station cultivating rare Shadowland medicinal flora and Wroshyr timber.',
    planet: 'Sylvanor',
    sector: 'Upper Canopy Enclave',
    industry: 'Resource Extraction & Gas',
    propertyTier: 'Standard Shopfront',
    price: 45000,
    baseHourlyRate: 3400,
    vaultCapacity: 60000,
    initialSecurity: 65,
    iconName: 'Home',
    featuredPerk: '+40% Natural Bio-Gel Alternative Pharmaceutical Sales',
    recommendedSpecialization: 'Mass Volume Throughput',
    description: 'Suspended treetop station with organic drying chambers and planetary botanical transport shuttles.',
    imageUrl: ''
  },
  {
    id: 'prop-underworld-datahaven',
    name: 'Shadow Net Slicer Data Haven & Intel Relay',
    tagline: 'Underground decryption fortress intercepting corporate and galactic transmissions.',
    planet: 'Neon Spire',
    sector: 'Denthis Slicer Core',
    industry: 'Underworld & Contraband',
    propertyTier: 'Standard Shopfront',
    price: 55000,
    baseHourlyRate: 4200,
    vaultCapacity: 75000,
    initialSecurity: 55,
    iconName: 'Terminal',
    featuredPerk: 'Generates Black Market Blackmail & Secret Schematics',
    recommendedSpecialization: 'Black Market Connected',
    description: 'Sub-basement cooled by liquid nitrogen, filled with quantum servers decrypting interstellar StarNet traffic.',
    imageUrl: ''
  },
  {
    id: 'prop-mercenary-garrison',
    name: 'Outer Rim Mercenary Dispatch & Bounty Barracks',
    tagline: 'Heavily fortified garrison supplying private security contractors and bounty hunters.',
    planet: 'Solara Dune',
    sector: 'Anchorhead Frontier',
    industry: 'Security & Mercenary Guild',
    propertyTier: 'Industrial Facility',
    price: 75000,
    baseHourlyRate: 5400,
    vaultCapacity: 90000,
    initialSecurity: 95,
    iconName: 'Target',
    featuredPerk: 'Reduces Raid Chances to 0% & Takes Guard Contracts',
    recommendedSpecialization: 'Syndicate Protected',
    description: 'Blast-shielded bunker featuring firing ranges, armories, and a StarNet bounty board feed directly linked to the Guild.',
    imageUrl: ''
  }
];

export const SPECIALIST_CANDIDATES: BusinessStaffMember[] = [
  {
    id: 'staff-bartender-droid',
    name: 'EV-9D3 "Tips"',
    role: 'Master Mixologist Synth-Unit',
    species: 'EV-Series Protocol Synth-Unit',
    avatarUrl: '',
    wageHourly: 120,
    bonusType: 'revenue',
    bonusPercent: 20
  },
  {
    id: 'staff-trandoshan-bouncer',
    name: 'Krazzusk the Unbroken',
    role: 'Chief Head-Cracker & Enforcer',
    species: 'Saurian',
    avatarUrl: '',
    wageHourly: 180,
    bonusType: 'security',
    bonusPercent: 35
  },
  {
    id: 'staff-gran-accountant',
    name: 'Mawhonic Chek',
    role: 'Lead Financial Auditor & Tax Evader',
    species: 'Gran',
    avatarUrl: '',
    wageHourly: 150,
    bonusType: 'efficiency',
    bonusPercent: 25
  },
  {
    id: 'staff-slicer-tech',
    name: 'Nyx Vance',
    role: 'Cybersecurity Architect & Terminal Slicer',
    species: 'Human (Cyborg)',
    avatarUrl: '',
    wageHourly: 210,
    bonusType: 'revenue',
    bonusPercent: 30
  },
  {
    id: 'staff-twilek-hostess',
    name: 'Aylaa Rhi',
    role: 'VIP Concierge & Celebrity Liaison',
    species: 'Twi\'lek (Lethan Red)',
    avatarUrl: '',
    wageHourly: 140,
    bonusType: 'revenue',
    bonusPercent: 25
  },
  {
    id: 'staff-mandalorian-quartermaster',
    name: 'Torren Vizsla',
    role: 'Armory Quartermaster & Logistics Tactician',
    species: 'Valkyrian',
    avatarUrl: '',
    wageHourly: 240,
    bonusType: 'security',
    bonusPercent: 40
  },
  {
    id: 'staff-ugnaught-machinist',
    name: 'Grug the Fixer',
    role: 'Hyperdrive & Power Conduit Overhauler',
    species: 'Ugnaught',
    avatarUrl: '',
    wageHourly: 110,
    bonusType: 'efficiency',
    bonusPercent: 30
  }
];

export const MARKETING_CAMPAIGNS = [
  {
    id: 'mkt-holonet-ad',
    name: 'Sector-Wide StarNet Broadcast',
    description: 'Broadcast dynamic 3D holographic advertisements into starport passenger concourses.',
    cost: 5000,
    durationHours: 6,
    multiplier: 1.5,
    icon: 'Radio'
  },
  {
    id: 'mkt-cantina-whispers',
    name: 'Underworld Word-of-Mouth Network',
    description: 'Pay cantina bards and grav-racers to spread rumors about your exclusive products.',
    cost: 12000,
    durationHours: 12,
    multiplier: 1.8,
    icon: 'MessageSquare'
  },
  {
    id: 'mkt-vip-gala',
    name: 'Galactic Grand Opening & VIP Gala',
    description: 'Host an extravagant celebration attracting senators, syndicate bosses, and celebrities.',
    cost: 30000,
    durationHours: 24,
    multiplier: 2.5,
    icon: 'Sparkles'
  }
];

export const RANDOM_INCIDENTS_POOL = [
  {
    title: 'Aethelgard Prime Sector Customs Inspection',
    description: 'A squad of Imperial Customs inspectors has arrived demanding to audit shipping manifests and cargo holds.',
    severity: 'Moderate' as const,
    options: [
      {
        label: 'Slip 2,500 Cr Bribe to Chief Inspector',
        description: 'Ensures immediate clean stamp of approval with zero scrutiny.',
        costCredits: 2500,
        rewardCredits: 0,
        successRate: 100,
        outcomeText: 'The inspector pocketed the credit chip with a nod and stamped all manifests fully certified.'
      },
      {
        label: 'Present Legitimate Manifests & Stand Firm',
        description: 'Challenge the inspection legally. Requires clean operations.',
        costCredits: 0,
        rewardCredits: 1500,
        successRate: 70,
        outcomeText: 'Your immaculate records left them empty-handed. Impressed by your compliance, they refunded the inspection fee!'
      }
    ]
  },
  {
    title: 'Rival Gang Protection Shakedown',
    description: 'Enforcers from a local syndicate are lingering outside your entrance intimidating wealthy patrons and demanding tribute.',
    severity: 'Critical' as const,
    options: [
      {
        label: 'Deploy Facility Security to Drive Them Off',
        description: 'Engage in a swift show of force to defend your territory.',
        costCredits: 0,
        rewardCredits: 4000,
        successRate: 80,
        outcomeText: 'Your stationed enforcers quickly disarmed the thugs and looted their credit chits as a lesson!'
      },
      {
        label: 'Negotiate a Temporary Peace Fee (3,000 Cr)',
        description: 'Avoid a shootout by paying off their lieutenant for this rotation.',
        costCredits: 3000,
        rewardCredits: 0,
        successRate: 100,
        outcomeText: 'The syndicate withdrew peacefully, allowing patron foot traffic to resume immediately.'
      }
    ]
  },
  {
    title: 'Wealthy Vossian Patron Arrives with Entourage',
    description: 'A lavish repulsor-sled carrying an influential Vossian crime lord has parked at your venue seeking exclusive accommodations.',
    severity: 'VIP Opportunity' as const,
    options: [
      {
        label: 'Provide Extravagant VIP Service & Reserve Stock',
        description: 'Break out the vintage Valkorian reserve and top-shelf accommodations.',
        costCredits: 1500,
        rewardCredits: 10000,
        successRate: 90,
        outcomeText: 'The Vossian was thoroughly amused and showered your staff with a massive credit tip and underworld favor!'
      },
      {
        label: 'Standard Polite Accommodations',
        description: 'Treat them respectfully without spending extra funds on luxury provisions.',
        costCredits: 0,
        rewardCredits: 3500,
        successRate: 100,
        outcomeText: 'The Vossian enjoyed a calm rotation and settled their generous tab before departing.'
      }
    ]
  },
  {
    title: 'Interstellar Power Grid Plasma Surge',
    description: 'A plasma conduit fluctuation in the planetary grid is threatening to blow your facility power generators.',
    severity: 'Minor' as const,
    options: [
      {
        label: 'Overhaul Transformers & Install Surge Dampeners (2,000 Cr)',
        description: 'Permanent fix that prevents future brownouts.',
        costCredits: 2000,
        rewardCredits: 0,
        successRate: 100,
        outcomeText: 'Power stabilized and machinery now runs with 10% greater efficiency!'
      },
      {
        label: 'Reroute Power Manually Through Backup Conduits',
        description: 'Risky manual bypass to avoid spending credits.',
        costCredits: 0,
        rewardCredits: 1000,
        successRate: 65,
        outcomeText: 'Your makeshift patch held! You saved on repair fees and kept production humming.'
      }
    ]
  }
];

export function calculateBusinessHourlyRate(biz: PlayerBusiness): number {
  let rate = biz.baseHourlyRate || 1000;
  
  // Level multiplier: +20% per level above 1
  const levelBonus = (biz.level - 1) * 0.20;
  rate = rate * (1 + levelBonus);

  // Property tier multiplier
  if (biz.propertyTier === 'Standard Shopfront') rate *= 1.25;
  if (biz.propertyTier === 'Industrial Facility') rate *= 1.6;
  if (biz.propertyTier === 'Galactic Megaplex') rate *= 2.2;

  // Upgrades multiplier
  if (biz.upgrades) {
    if (biz.upgrades.automation) rate *= (1 + biz.upgrades.automation * 0.10);
    if (biz.upgrades.luxury) rate *= (1 + biz.upgrades.luxury * 0.12);
    if (biz.upgrades.logistics) rate *= (1 + biz.upgrades.logistics * 0.08);
  }

  // Staff bonuses
  if (biz.hiredSpecialists && biz.hiredSpecialists.length > 0) {
    biz.hiredSpecialists.forEach(s => {
      if (s.bonusType === 'revenue' || s.bonusType === 'efficiency') {
        rate *= (1 + s.bonusPercent / 100);
      }
    });
  }

  // Specialization bonus
  if (biz.specialization === 'High Margin Luxury') rate *= 1.25;
  if (biz.specialization === 'Mass Volume Throughput') rate *= 1.30;
  if (biz.specialization === 'Automated Synth-Unit Run') rate *= 1.15;
  if (biz.specialization === 'Black Market Connected') rate *= 1.20;

  // Active marketing campaign
  if (biz.activeCampaign && biz.activeCampaign.endsAt > Date.now()) {
    rate *= biz.activeCampaign.multiplier;
  }

  return Math.round(rate);
}

export function calculateAccruedVaultRevenue(biz: PlayerBusiness): number {
  const now = Date.now();
  const lastCollected = biz.lastCollected || biz.createdAt || (now - 3600000);
  const elapsedHours = Math.max(0, (now - lastCollected) / (1000 * 60 * 60));
  const hourlyRate = calculateBusinessHourlyRate(biz);
  
  const accrued = Math.round(elapsedHours * hourlyRate);
  const maxCap = (biz.vaultCapacity || 50000) * (1 + (biz.level - 1) * 0.3);
  
  return Math.min(accrued, maxCap);
}

export function calculateBusinessPropertyValue(biz: PlayerBusiness): number {
  let value = (biz.baseHourlyRate || 1000) * 15;
  value += (biz.level - 1) * 10000;
  
  if (biz.upgrades) {
    Object.values(biz.upgrades).forEach(lvl => {
      value += lvl * 6000;
    });
  }
  
  return Math.round(value);
}
