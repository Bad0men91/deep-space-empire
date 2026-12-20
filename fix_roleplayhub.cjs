const fs = require('fs');

let fileContent = fs.readFileSync('src/components/RoleplayHub.tsx', 'utf8');

// Replace GALAXY_MAP with importing GALAXY_PLANETS
fileContent = fileContent.replace(
  "import { PLANETS as DEFAULT_PLANETS } from '../lib/locations';",
  "import { PLANETS as DEFAULT_PLANETS } from '../lib/locations';\nimport { GALAXY_PLANETS } from '../data/galaxyData';"
);

// Remove the hardcoded GALAXY_MAP
fileContent = fileContent.replace(
  /\/\/ Rough galactic coordinates for known planets \(0-1000 scale\)[\s\S]*?};\n\n/,
  ""
);

// Replace mapping logic inside fetchLocations
fileContent = fileContent.replace(
  /finalPlanets = finalPlanets.map\(p => {[\s\S]*?}\);/,
  `finalPlanets = finalPlanets.map(p => {
        const matchingData = GALAXY_PLANETS.find(gp => gp.name === p.name);
        if (matchingData) {
          return { ...p, x: matchingData.coordinates.x * 10, y: matchingData.coordinates.y * 10 };
        } else {
          return { ...p, x: 100 + Math.random() * 800, y: 100 + Math.random() * 800 };
        }
      });`
);

// We need to also add the new planets to locations.ts if they are missing
// So they appear in RoleplayHub
fs.writeFileSync('src/components/RoleplayHub.tsx', fileContent);
console.log("Updated RoleplayHub.tsx");
