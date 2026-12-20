const fs = require('fs');
let content = fs.readFileSync('src/data/galaxyData.ts', 'utf8');

const additionalPlanets = `  {
    id: 'icoset',
    name: 'Icoset',
    sector: 'Core Worlds',
    coordinates: { x: 52, y: 45 },
    fuelRequired: 18,
    securityRating: 'High Sec',
    controllingFaction: 'Dark Order',
    hazardsLevel: 1,
    description: 'A densely populated urban center bordered by ancient forests, harboring a sacred hidden Jedi Temple.',
    imageUrl: 'https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'tython',
    name: 'Tython',
    sector: 'Deep Core',
    coordinates: { x: 55, y: 50 },
    fuelRequired: 30,
    securityRating: 'Contested',
    controllingFaction: 'Independent',
    hazardsLevel: 4,
    description: 'A mythical world rich in the Force, known for its dangerous storms and ancient ruined Jedi academies.',
    imageUrl: 'https://images.unsplash.com/photo-1540198163009-7afda76a5224?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'voss',
    name: 'Voss',
    sector: 'Outer Rim',
    coordinates: { x: 75, y: 25 },
    fuelRequired: 28,
    securityRating: 'Medium Sec',
    controllingFaction: 'Rebels',
    hazardsLevel: 3,
    description: 'A vibrant, mountainous world with golden forests, currently acting as a hidden stronghold for the Resistance.',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'dromund_kaas',
    name: 'Dromund Kaas',
    sector: 'Sith Space',
    coordinates: { x: 92, y: 20 },
    fuelRequired: 45,
    securityRating: 'High Sec',
    controllingFaction: 'The Obsidian Hand',
    hazardsLevel: 5,
    description: 'A jungle world choked by eternal thunderstorms, serving as a bastion of Sith power and military warehouses.',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80'
  }
`;

// Insert additionalPlanets right before the closing bracket of GALAXY_PLANETS
const target = `  }
];

export const COMMODITIES_LIST`;

const replacement = `  },
${additionalPlanets}
];

export const COMMODITIES_LIST`;

content = content.replace(target, replacement);

fs.writeFileSync('src/data/galaxyData.ts', content);
