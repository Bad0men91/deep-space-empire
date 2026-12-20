import { SenateDecree, GalacticEconomicShock } from '../types';

export const INITIAL_SENATE_DECREES: SenateDecree[] = [
  {
    id: 'dec-1',
    title: 'Core World Luxury & Rare Mineral Tariff Act',
    sponsorFaction: 'Rebels',
    category: 'Tariff',
    description: 'Levies an aggressive 25% import tariff on non-essential luxury items and Corusca gems shipped into Core worlds to fund refugee relief.',
    targetPlanet: 'Aethelgard Prime',
    economicImpactText: '+35% Sale price on Corusca Gems & Luxury Vintages on Core Worlds; +10% business revenue for high-tier venues.',
    commodityModifiers: {
      'Corusca Gems': 1.35,
      'Luxury Goods': 1.25,
      'Bio-Gel': 0.90
    },
    businessTaxDelta: 0.05,
    securityRatingDelta: 10,
    votesFor: 1420,
    votesAgainst: 890,
    status: 'Enacted',
    expiresAt: Date.now() + 48 * 3600 * 1000
  },
  {
    id: 'dec-2',
    title: 'Outer Rim Fuel & Helion Gas Deregulation Accord',
    sponsorFaction: 'Merchant Guild',
    category: 'Subsidy',
    description: 'Eliminates Imperial transit taxes across the Aeros Cloud-Vortex Maw hyperlane corridor, lowering hyperdrive fuel costs and boosting industrial logistics.',
    targetPlanet: 'Aeros Cloud',
    economicImpactText: '-20% Hyperdrive coolant costs; +30% yield to Industrial & Mining facilities galaxy-wide.',
    commodityModifiers: {
      'Helion Gas': 0.80,
      'Hyperdrive Cores': 0.85,
      'Titansteel Plating': 1.15
    },
    businessTaxDelta: -0.05,
    securityRatingDelta: -5,
    votesFor: 2310,
    votesAgainst: 1100,
    status: 'Enacted',
    expiresAt: Date.now() + 72 * 3600 * 1000
  },
  {
    id: 'dec-3',
    title: 'Voss Consortium Contraband Interdiction Bill',
    sponsorFaction: 'Dark Order',
    category: 'Contraband Crackdown',
    description: 'Deploys Imperial Dreadnought Cruiser blockades along Voss Expanse hyperlanes to seize unregistered nebula dust spice, illegal cybernetics, and unregistered weapons.',
    targetPlanet: 'Neon Spire',
    economicImpactText: '+65% Black Market spice values; +30 Imperial Heat on Shadow Front operations in Voss Expanse.',
    commodityModifiers: {
      'Nebula Dust Spice': 1.65,
      'Unregistered Pulse Weapons': 1.40,
      'Slicing Spikes': 1.30
    },
    businessTaxDelta: 0.08,
    securityRatingDelta: 25,
    votesFor: 1850,
    votesAgainst: 1620,
    status: 'Active Vote',
    expiresAt: Date.now() + 18 * 3600 * 1000
  },
  {
    id: 'dec-4',
    title: 'Valkyrian Valdrium Export Ban & Forge Subsidies',
    sponsorFaction: 'Iron Vanguard',
    category: 'Embargo',
    description: 'Prohibits off-world export of raw Valdrium iron while providing tax exemptions to traditional Valkyrian smithing guilds.',
    targetPlanet: 'Valdris',
    economicImpactText: '+80% Value of Valkyrian Valdrium armor & modifications; -15% equipment repair costs at Valkyrian enclaves.',
    commodityModifiers: {
      'Valdrium Ore': 1.80,
      'Valkyrian Armor': 1.50,
      'Thermal Detonators': 1.10
    },
    businessTaxDelta: -0.10,
    securityRatingDelta: 15,
    votesFor: 920,
    votesAgainst: 1150,
    status: 'Active Vote',
    expiresAt: Date.now() + 24 * 3600 * 1000
  },
  {
    id: 'dec-5',
    title: 'Forge-Ring & Foundry IX Heavy Shipyard Defense Subvention',
    sponsorFaction: 'Dark Order',
    category: 'Subsidy',
    description: 'Subsidizes capital warship drydocks across Forge-Ring and Foundry IX to fast-track battlecruiser refits and orbital defenses.',
    targetPlanet: 'Forge-Ring',
    economicImpactText: '+25% Profit margins on starship drydocks and military engineering outposts.',
    commodityModifiers: {
      'Titansteel Plating': 1.30,
      'Hyperdrive Cores': 1.20,
      'Starship Parts': 1.40
    },
    businessTaxDelta: -0.05,
    securityRatingDelta: 20,
    votesFor: 1680,
    votesAgainst: 940,
    status: 'Active Vote',
    expiresAt: Date.now() + 36 * 3600 * 1000
  },
  {
    id: 'dec-6',
    title: 'Pelagios Bio-Cloning & Medical Research Regulation',
    sponsorFaction: 'Rebels',
    category: 'Tariff',
    description: 'Imposes ethical monitoring and bio-quarantine inspections across Pelagios ocean laboratories and pharmaceutical synthesizers.',
    targetPlanet: 'Pelagios',
    economicImpactText: '+30% Bio-Gel and medical cybernetic costs across Outer Rim clinics.',
    commodityModifiers: {
      'Bio-Gel': 1.30,
      'Cybernetic Implants': 1.25,
      'Medical Supplies': 1.35
    },
    businessTaxDelta: 0.04,
    securityRatingDelta: 10,
    votesFor: 1210,
    votesAgainst: 1390,
    status: 'Active Vote',
    expiresAt: Date.now() + 30 * 3600 * 1000
  }
];

export const INITIAL_MARKET_SHOCKS: GalacticEconomicShock[] = [
  {
    id: 'shock-1',
    headline: 'Hyperlane Pirate Raid near Foundry IX Shipyards',
    planet: 'Foundry IX',
    impactDescription: 'A daring raid by the Obsidian Hand disrupted three heavy freighter convoys, creating an acute shortage of capital ship components.',
    commodityChange: 'Starship Hull Alloys & Hyperdrive Parts',
    priceDeltaPercent: 42,
    timestamp: Date.now() - 15 * 60 * 1000,
    active: true
  },
  {
    id: 'shock-2',
    headline: 'Bio-Gel Harvesting Surge in Thyferra Depths',
    planet: 'Thyferra',
    impactDescription: 'New deep-sea bacterial strains yielded record quantities of medical-grade Bio-Gel, saturating galactic clinics.',
    commodityChange: 'Medical Bio-Gel Tanks',
    priceDeltaPercent: -28,
    timestamp: Date.now() - 45 * 60 * 1000,
    active: true
  },
  {
    id: 'shock-3',
    headline: 'Imperial Garrison Lockdown on Solara Dune Dusthaven',
    planet: 'Solara Dune',
    impactDescription: 'Customs inspections halted moisture and vaporator equipment shipments, causing street prices to soar.',
    commodityChange: 'Moisture Vaporators & Survival Rations',
    priceDeltaPercent: 35,
    timestamp: Date.now() - 90 * 60 * 1000,
    active: true
  },
  {
    id: 'shock-4',
    headline: 'Starcore Crystal Discoveries on Glacier Core Caverns',
    planet: 'Glacier Core',
    impactDescription: 'Seismic tremors exposed ancient crystal veins, triggering a rush of Force relic hunters and starblade crafters.',
    commodityChange: 'Starcore Crystals & Force Relics',
    priceDeltaPercent: 55,
    timestamp: Date.now() - 120 * 60 * 1000,
    active: true
  },
  {
    id: 'shock-5',
    headline: 'Wroshyr Sap Extraction Boom on Sylvanor',
    planet: 'Sylvanor',
    impactDescription: 'Favorable seasons in the upper canopies boosted pharmaceutical botanical shipments across the Mid-Rim.',
    commodityChange: 'Wroshyr Medicinal Flora',
    priceDeltaPercent: -22,
    timestamp: Date.now() - 150 * 60 * 1000,
    active: true
  }
];
