import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/types.ts', 'utf-8');

const anchor = `  quartersLayout?: string;
  crewMorale?: number;
  hullHealth?: number;
  crewPay?: number;
}`;

const newAnchor = `  quartersLayout?: string;
  crewMorale?: number;
  hullHealth?: number;
  crewPay?: number;
  assignedCrew?: string[];
}`;

content = content.replace(anchor, newAnchor);
writeFileSync('src/types.ts', content);
