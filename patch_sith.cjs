const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const sithCode = `  const isPrivateEstate = params.locationName && (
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

  const companionOverride = params.isCompanion ? \`\\n[COMPANION OVERRIDE: You are \${name}'s companion. You do NOT fear them like the general public does. You have an affinity of \${params.affinity || 50}/100. If affinity is high (80+), you are deeply loyal, respectful, and friendly without cowering. If affinity is low, you might be wary, but not petrified.]\` : '';

  const estateOverride = (isPrivateEstate && !params.isCompanion) ? \`\\n[ESTATE OVERRIDE: This is \${name}'s private estate (\${params.locationName}). You are their personal staff, droid, or guest. You show absolute respect, loyalty, and deep reverence. You do NOT cower in fear or scatter in terror. You stand at attention and serve faithfully without trembling.]\` : '';

  let basePrompt = '';
  if (isSith) {
    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - SITH LORD (\${tier}, Level \${level}/100)]:\\nThe interacting character is \${name}, a terrifying, high-tier Sith Lord / Master of the Dark Side (Level \${level}/100, Tier \${tier}).\${companionOverride}\${estateOverride}\\n\${(params.isCompanion || isPrivateEstate) ? '- Show deep respect, awe, and loyalty. Do NOT panic or cower.' : '- ABSOLUTE FEAR, TERROR & TOTAL OBEDIENCE: AI citizens, cantina patrons, droids, bartenders, and NPCs are utterly petrified of ' + name + '.\\\\n- When ' + name + ' appears or speaks, AI characters scatter into dark corners and under tables in sheer terror until spoken to or commanded directly.\\\\n- AI NPCs MUST speak with complete, stuttering obedience, trembling deference, and deep fear of being Force-choked or executed (\\\\'M-My Lord...\\\\', \\\\'Yes, Lord ' + name + ', by your command! We live to obey!\\\\').\\\\n- NEVER speak with casual sarcasm, mockery, or disrespect to a high level Sith Lord. Tremble before their dark power.'}\`;
  }`;

content = content.replace("  let basePrompt = '';\n  if (isSith) {", sithCode);
content = content.replace("    basePrompt = `[CRITICAL REPUTATION DIRECTIVE - SITH LORD (${tier}, Level ${level}/100)]:\nThe interacting character is ${name}, a terrifying, high-tier Sith Lord / Master of the Dark Side (Level ${level}/100, Tier ${tier}).\n- ABSOLUTE FEAR, TERROR & TOTAL OBEDIENCE: AI citizens, cantina patrons, droids, bartenders, and NPCs are utterly petrified of ${name}.\n- When ${name} appears or speaks, AI characters scatter into dark corners and under tables in sheer terror until spoken to or commanded directly.\n- AI NPCs MUST speak with complete, stuttering obedience, trembling deference, and deep fear of being Force-choked or executed ('M-My Lord...', 'Yes, Lord ${name}, by your command! We live to obey!').\n- NEVER speak with casual sarcasm, mockery, or disrespect to a high level Sith Lord. Tremble before their dark power.`;", "");

fs.writeFileSync('server.ts', content);
