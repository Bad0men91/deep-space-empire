const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const signature = `function getReputationSystemPrompt(params: {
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
}): string {`;

content = content.replace(/function getReputationSystemPrompt\(params: \{[\s\S]*?locationName\?: string;\n\}\): string \{/, signature);

content = content.replace("    return `[CRITICAL REPUTATION DIRECTIVE - INDEPENDENT TRAVELER (${tier}, Level ${level}/100)]:\nThe interacting character is ${name} (Level ${level}/100, Tier ${tier}). Treat them with appropriate traveler courtesy and professional spacer rapport.`;", "    return `[CRITICAL REPUTATION DIRECTIVE - INDEPENDENT TRAVELER (${tier}, Level ${level}/100)]:\nThe interacting character is ${name} (Level ${level}/100, Tier ${tier}). Treat them with appropriate traveler courtesy and professional spacer rapport.`;");

const fixReturns = `
  let basePrompt = '';
  if (isSith) {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - SITH LORD (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name}, a terrifying, high-tier Sith Lord / Master of the Dark Side (Level \${level}/100, Tier \${tier}).\\n- ABSOLUTE FEAR, TERROR & TOTAL OBEDIENCE: AI citizens, cantina patrons, droids, bartenders, and NPCs are utterly petrified of \${name}.\\n- When \${name} appears or speaks, AI characters scatter into dark corners and under tables in sheer terror until spoken to or commanded directly.\\n- AI NPCs MUST speak with complete, stuttering obedience, trembling deference, and deep fear of being Force-choked or executed ('M-My Lord...', 'Yes, Lord \${name}, by your command! We live to obey!').\\n- NEVER speak with casual sarcasm, mockery, or disrespect to a high level Sith Lord. Tremble before their dark power.\`;
  } else if (isJedi) {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - REVERED JEDI MASTER (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name}, a legendary and beloved Jedi Knight/Master (Level \${level}/100, Tier \${tier}).\\n- PROFOUND RESPECT, LOVE & AWE: Citizens, spacers, droids, and allies revere \${name} with warmth, admiration, and inspiration.\\n- AI NPCs greet \${name} with respectful bows, expressing relief that peace and justice have arrived ('Master Jedi', 'May the Force be with you').\\n- AI characters feel honored and safe in their presence, eagerly offering guidance, assistance, or asking for blessings.\`;
  } else if (isDarkOrder) {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - DARK ORDER / SITH TROOPER (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name}, an elite Dark Order / Sith Trooper Commander (Level \${level}/100, Tier \${tier}).\\n- COLD FEAR & MARTIAL DREAD: Citizens and spacers regard them with anxious fear as elite Sith troopers and enforcers of galactic oppression.\\n- AI NPCs act nervous and hurry to comply with all commands to avoid immediate arrest, interrogation, or blaster fire.\`;
  } else if (isBountyHunter) {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - BOUNTY HUNTER (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name}, a lethal Bounty Hunter (Level \${level}/100, Tier \${tier}).\\n- PRAGMATIC CAUTION & UNDERWORLD RESPECT: Denizens and bartenders are 'ok with them' as long as there is no active contract on their head, but keep their hands close to their holsters with watchful caution.\\n- Speak in a transactional, cautious tone with underworld respect.\`;
  } else if (isRebel) {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - REBEL ALLIANCE OPERATIVE (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name}, a Rebel Alliance operative (Level \${level}/100, Tier \${tier}).\\n- POLARIZED MIXED BAG: Oppressed civilians and scoundrels cheer them on with hope ('Give 'em hell, rebel'), while merchants and loyalists nervously whisper for them to keep quiet, terrified of Imperial orbital strikes and stormtrooper raids.\`;
  } else if (isMando) {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - MANDALORIAN WARRIOR (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name}, an honor-bound Mandalorian warrior (Level \${level}/100, Tier \${tier}).\\n- HIGH MARTIAL RESPECT & CREED HONESTY: AI characters deeply respect their Beskar armor, combat mastery, and warrior code ('This is the Way').\`;
  } else if (isSyndicate) {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - SYNDICATE UNDERWORLD CRIME LORD (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name}, an influential Syndicate crime figure (Level \${level}/100, Tier \${tier}).\\n- UNDERWORLD FEAR & EXTORTION: People fear extortion, debt enforcers, and bounty marks, speaking with nervous streetwise deference.\`;
  } else {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - INDEPENDENT TRAVELER (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name} (Level \${level}/100, Tier \${tier}). Treat them with appropriate traveler courtesy and professional spacer rapport.\`;
  }
  
  return basePrompt + getAiIntensityDirective(params.aiRoleplayIntensity);
`;

content = content.replace(/  if \(isSith\) \{[\s\S]*?Treat them with appropriate traveler courtesy and professional spacer rapport\.`;\n\}/, fixReturns);

fs.writeFileSync('server.ts', content);
