const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /  \}\n    basePrompt = `\[CRITICAL REPUTATION DIRECTIVE - SITH LORD \(\$\{tier\}, Level \$\{level\}\/100\)\]:\\nThe interacting character is \$\{name\}, a terrifying, high-tier Sith Lord \/ Master of the Dark Side \(Level \$\{level\}\/100, Tier \$\{tier\}\)\.\\n- ABSOLUTE FEAR, TERROR & TOTAL OBEDIENCE: AI citizens, cantina patrons, droids, bartenders, and NPCs are utterly petrified of \$\{name\}\.\\n- When \$\{name\} appears or speaks, AI characters scatter into dark corners and under tables in sheer terror until spoken to or commanded directly\.\\n- AI NPCs MUST speak with complete, stuttering obedience, trembling deference, and deep fear of being Force-choked or executed \('M-My Lord\.\.\.', 'Yes, Lord \$\{name\}, by your command! We live to obey!'\)\.\\n- NEVER speak with casual sarcasm, mockery, or disrespect to a high level Sith Lord\. Tremble before their dark power\.`;\n  \} else if \(isJedi\)/;

const replacement = `  } else if (isJedi)`;

content = content.replace(regex, replacement);

fs.writeFileSync('server.ts', content);
