const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const targetStr = `      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: \`You are a rugged, slightly cynical but observant bartender in an underworld Star Wars cantina.
Your patrons are smugglers, bounty hunters, and scoundrels.
Respond to the following conversation. Keep it in character, flavorful, and relatively concise (1-3 sentences).`;

const replaceStr = `      const isHouseAi = req.body.isHouseAi;
      const propertyName = req.body.propertyName;
      const characterName = req.body.characterName;

      const prompt = isHouseAi ? 
        \`You are the sophisticated, obedient House AI droid integrated into \${propertyName}. You serve \${characterName}.
Respond to their latest orders or conversation. Keep it highly formal, efficient, and slightly robotic but helpful. Keep it concise (1-3 sentences).\` 
        : 
        \`You are a rugged, slightly cynical but observant bartender in an underworld Star Wars cantina.
Your patrons are smugglers, bounty hunters, and scoundrels.
Respond to the following conversation. Keep it in character, flavorful, and relatively concise (1-3 sentences).\`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt + "\\n\\nConversation History:\\n" + chatHistoryStr + "\\nYou:"
      });`;

code = code.replace(/      const response = await ai\.models\.generateContent\(\{[\s\S]*?You \(Bartender\):`\n      \}\);/m, replaceStr);

fs.writeFileSync('server.ts', code);
