const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const targetCrowdInstruction = `- If high level Sith Lord (like Darth Magnus): The crowd is petrified in chilling dread, scattering into shadows and under tables in sheer panic, shaking in absolute silence and trembling obedience.`;

const replacementCrowdInstruction = `- If high level Sith Lord (like Darth Magnus): 
  - If in public: The crowd is petrified in chilling dread, scattering into shadows and under tables in sheer panic, shaking in absolute silence and trembling obedience.
  - If in their private estate/stronghold: The personal staff, droids, and guards stand in crisp, absolute attention, bowing deeply in total reverence and loyalty without trembling or panic.`;

content = content.replace(targetCrowdInstruction, replacementCrowdInstruction);

const targetCrowdFallback = `          reactionText: \`*An icy, suffocating silence sweeps through \${locationName}. Patrons dive under tables in sheer terror, scattering into the shadows in trembling obedience before \${characterName}.*\`,
          crowdMood: characterFaction.toLowerCase().includes("sith") ? "Terrified" : "Reverent",
          fearLevel: characterFaction.toLowerCase().includes("sith") ? 98 : 10,
          respectLevel: characterFaction.toLowerCase().includes("jedi") ? 99 : 85,
          whisperedQuote: characterFaction.toLowerCase().includes("sith") ? "*Whispers trembling* \\"Don't make eye contact... don't breathe...\\"" : "*Whispers* \\"May the Force be with them.\\""`;

const replacementCrowdFallback = `          reactionText: \`*An icy, suffocating silence sweeps through \${locationName}. Patrons dive under tables in sheer terror, scattering into the shadows in trembling obedience before \${characterName}.*\`,
          crowdMood: characterFaction.toLowerCase().includes("sith") ? "Terrified" : "Reverent",
          fearLevel: characterFaction.toLowerCase().includes("sith") ? (locationName.toLowerCase().includes("stronghold") || locationName.toLowerCase().includes("estate") ? 20 : 98) : 10,
          respectLevel: characterFaction.toLowerCase().includes("jedi") ? 99 : 85,
          whisperedQuote: characterFaction.toLowerCase().includes("sith") ? "*Whispers trembling* \\"Don't make eye contact... don't breathe...\\"" : "*Whispers* \\"May the Force be with them.\\""`;

content = content.replace(targetCrowdFallback, replacementCrowdFallback);

fs.writeFileSync('server.ts', content);
