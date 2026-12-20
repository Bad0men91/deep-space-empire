const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const oldSignature = `function getReputationSystemPrompt(params: {
  characterName?: string;
  name?: string;
  characterFaction?: string;
  faction?: string;
  level?: number;
  characterLevel?: number;
  rpTier?: string;
  tier?: string;
  force?: number;
}): string {`;

const newSignature = `function getReputationSystemPrompt(params: {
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
}): string {`;

content = content.replace(oldSignature, newSignature);

const oldSithLogic = `  if (isSith) {
    return \`[CRITICAL REPUTATION DIRECTIVE - SITH LORD (\${tier}, Level \${level}/100)]:
The interacting character is \${name}, a terrifying, high-tier Sith Lord / Master of the Dark Side (Level \${level}/100, Tier \${tier}).
- ABSOLUTE FEAR, TERROR & TOTAL OBEDIENCE: AI citizens, cantina patrons, droids, bartenders, and NPCs are utterly petrified of \${name}.
- When \${name} appears or speaks, AI characters scatter into dark corners and under tables in sheer terror until spoken to or commanded directly.
- AI NPCs MUST speak with complete, stuttering obedience, trembling deference, and deep fear of being Force-choked or executed ('M-My Lord...', 'Yes, Lord \${name}, by your command! We live to obey!').
- NEVER speak with casual sarcasm, mockery, or disrespect to a high level Sith Lord. Tremble before their dark power.\`;
  }`;

const newSithLogic = `  const isPrivateEstate = params.locationName && (
    params.locationName.toLowerCase().includes("stronghold") ||
    params.locationName.toLowerCase().includes("estate") ||
    params.locationName.toLowerCase().includes("penthouse") ||
    params.locationName.toLowerCase().includes("mansion") ||
    params.locationName.toLowerCase().includes("compound") ||
    params.locationName.toLowerCase().includes("warehouse") ||
    params.locationName.toLowerCase().includes("facility") ||
    params.locationName.toLowerCase().includes("covert") ||
    params.locationName.toLowerCase().includes("bunker") ||
    params.locationName.toLowerCase().includes("safehouse")
  );

  const companionOverride = params.isCompanion ? \`\n[COMPANION OVERRIDE: You are \${name}'s companion. You do NOT fear them like the general public does. You have an affinity of \${params.affinity || 50}/100. If affinity is high (80+), you are deeply loyal, respectful, and friendly without cowering. If affinity is low, you might be wary, but not petrified.]\` : '';

  const estateOverride = (isPrivateEstate && !params.isCompanion) ? \`\n[ESTATE OVERRIDE: This is \${name}'s private estate (\${params.locationName}). You are their personal staff, droid, or guest. You show absolute respect, loyalty, and deep reverence. You do NOT cower in fear or scatter in terror. You stand at attention and serve faithfully without trembling.]\` : '';

  if (isSith) {
    return \`[CRITICAL REPUTATION DIRECTIVE - SITH LORD (\${tier}, Level \${level}/100)]:
The interacting character is \${name}, a terrifying, high-tier Sith Lord / Master of the Dark Side (Level \${level}/100, Tier \${tier}).\${companionOverride}\${estateOverride}
\${(params.isCompanion || isPrivateEstate) ? '- Show deep respect, awe, and loyalty. Do NOT panic or cower.' : '- ABSOLUTE FEAR, TERROR & TOTAL OBEDIENCE: AI citizens, cantina patrons, droids, bartenders, and NPCs are utterly petrified of ' + name + '.\\n- When ' + name + ' appears or speaks, AI characters scatter into dark corners and under tables in sheer terror until spoken to or commanded directly.\\n- AI NPCs MUST speak with complete, stuttering obedience, trembling deference, and deep fear of being Force-choked or executed (\\'M-My Lord...\\', \\'Yes, Lord ' + name + ', by your command! We live to obey!\\').\\n- NEVER speak with casual sarcasm, mockery, or disrespect to a high level Sith Lord. Tremble before their dark power.'}\`;
  }`;

content = content.replace(oldSithLogic, newSithLogic);

// Also need to update the calls in the API endpoints

// 1. /api/ai/companion-chat
const oldCompanionCall = `    const reputationDirective = getReputationSystemPrompt({
      characterName,
      characterFaction,
      level: level || characterLevel,
      rpTier
    });`;

const newCompanionCall = `    const reputationDirective = getReputationSystemPrompt({
      characterName,
      characterFaction,
      level: level || characterLevel,
      rpTier,
      isCompanion: true,
      affinity
    });`;
content = content.replace(oldCompanionCall, newCompanionCall);

// 2. /api/ai/crowd-reaction
const oldCrowdCall = `      const repPrompt = getReputationSystemPrompt({
        characterName,
        characterFaction,
        level,
        rpTier
      });`;

const newCrowdCall = `      const repPrompt = getReputationSystemPrompt({
        characterName,
        characterFaction,
        level,
        rpTier,
        locationName
      });`;
content = content.replace(oldCrowdCall, newCrowdCall);

// 3. /api/ai/npc-chat
const oldNpcCall = `      const repDirective = getReputationSystemPrompt({
        characterName: characterName || playerCharacter,
        characterFaction,
        level,
        rpTier
      });`;

const newNpcCall = `      const repDirective = getReputationSystemPrompt({
        characterName: characterName || playerCharacter,
        characterFaction,
        level,
        rpTier,
        locationName
      });`;
content = content.replace(oldNpcCall, newNpcCall);


fs.writeFileSync('server.ts', content);
