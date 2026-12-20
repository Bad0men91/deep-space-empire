const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const newRoute = `  app.post("/api/ai/cantina/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      let chatHistoryStr = history.map(h => \`\${h.sender}: \${h.text}\`).join('\\n');
      
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: \`You are a rugged, slightly cynical but observant bartender in an underworld Star Wars cantina.
Your patrons are smugglers, bounty hunters, and scoundrels.
Respond to the following conversation. Keep it in character, flavorful, and relatively concise (1-3 sentences).

Conversation History:
\${chatHistoryStr}
You (Bartender):\`
      });
      
      res.json({ response: response.text });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Bartender is ignoring you." });
    }
  });

`;

code = code.replace('  app.post("/api/ai/news",', newRoute + '  app.post("/api/ai/news",');
fs.writeFileSync('server.ts', code);
