const fs = require('fs');
let content = fs.readFileSync('src/types.ts', 'utf8');

const newTypes = `
export interface Syndicate {
  id: string;
  name: string;
  description: string;
  founderId: string;
  credits: number;
  createdAt: number;
}

export interface SyndicateMember {
  id: string; // userId
  syndicateId: string;
  role: 'owner' | 'member';
  joinedAt: number;
}
`;

content += newTypes;
fs.writeFileSync('src/types.ts', content);
