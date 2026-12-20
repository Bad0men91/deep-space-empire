const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /function getReputationSystemPrompt\(params: \{[\s\S]*?async function startServer\(\) \{/m;

const replacement = `function getReputationSystemPrompt(params: {
  characterName?: string;
  name?: string;
  characterFaction?: string;
  faction?: string;
  level?: number;
  characterLevel?: number;
  rpTier?: string;
  tier?: string;
  force?: number;
  isCompanion?: boolean;
  affinity?: number;
  locationName?: string;
  aiRoleplayIntensity?: string;
}): string {
  const name = params.characterName || params.name || 'Traveler';
  const factionStr = (params.characterFaction || params.faction || 'Independent');
  const level = params.characterLevel || params.level || 1;
  const tier = params.rpTier || params.tier || 'T-1';

  const basePrompt = \`\\n[CONTEXT: You are interacting with \${name} (\${factionStr}, Level \${level}, \${tier}). React naturally according to your own personality, their actions, and the current situation. Do not force generic reactions.]\`;

  return basePrompt + getAiIntensityDirective(params.aiRoleplayIntensity);
}

async function startServer() {`;

content = content.replace(regex, replacement);
fs.writeFileSync('server.ts', content);
