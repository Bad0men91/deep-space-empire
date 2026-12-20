const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const promptARegex = /const prompt = `You are \$\{companionName\}[\s\S]*?presenting you with a gift![\s\S]*?inner thoughts about the gift"[\s\S]*?\}`;/;
const promptBRegex = /const prompt = `You are \$\{companionName\}[\s\S]*?Voice: \$\{voiceTone\}[\s\S]*?inner thoughts about the interaction"[\s\S]*?\}`;/;

const matchA = code.match(promptARegex);
const matchB = code.match(promptBRegex);

if (!matchA || !matchB) {
  console.log("Could not find one or both prompts. Match A:", !!matchA, "Match B:", !!matchB);
  process.exit(1);
}

const promptAStr = matchA[0];
const promptBStr = matchB[0];

code = code.replace(promptARegex, "___PROMPT_A_PLACEHOLDER___");
code = code.replace(promptBRegex, "___PROMPT_B_PLACEHOLDER___");

code = code.replace("___PROMPT_A_PLACEHOLDER___", promptBStr);
code = code.replace("___PROMPT_B_PLACEHOLDER___", promptAStr);

fs.writeFileSync('server.ts', code);
console.log("Swapped successfully");
