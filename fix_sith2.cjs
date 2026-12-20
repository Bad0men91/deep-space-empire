const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /    basePrompt = `\[CRITICAL REPUTATION DIRECTIVE - SITH LORD[\s\S]*?Tremble before their dark power\.'\}`;/;

const safeCode = `    const publicReactions = \`- ABSOLUTE FEAR, TERROR & TOTAL OBEDIENCE: AI citizens, cantina patrons, droids, bartenders, and NPCs are utterly petrified of \${name}.
- When \${name} appears or speaks, AI characters scatter into dark corners and under tables in sheer terror until spoken to or commanded directly.
- AI NPCs MUST speak with complete, stuttering obedience, trembling deference, and deep fear of being Force-choked or executed ('M-My Lord...', 'Yes, Lord \${name}, by your command! We live to obey!').
- NEVER speak with casual sarcasm, mockery, or disrespect to a high level Sith Lord. Tremble before their dark power.\`;

    basePrompt = \`[CRITICAL REPUTATION DIRECTIVE - SITH LORD (\${tier}, Level \${level}/100)]:
The interacting character is \${name}, a terrifying, high-tier Sith Lord / Master of the Dark Side (Level \${level}/100, Tier \${tier}).\${companionOverride}\${estateOverride}
\${(params.isCompanion || isPrivateEstate) ? '- Show deep respect, awe, and loyalty. Do NOT panic or cower.' : publicReactions}\`;`;

content = content.replace(regex, safeCode);

fs.writeFileSync('server.ts', content);
