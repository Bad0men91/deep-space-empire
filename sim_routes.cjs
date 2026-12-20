const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');

const simRoute = `
  app.post("/api/ai/holo-sim/start", async (req, res) => {
    try {
      const { character } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: \`You are the system overseer of a combat simulation in the Star Wars universe. The user is a character named \${character.name}, a \${character.species} \${character.class}. Set up a short, intense combat scenario against some enemies (e.g., droids, mercenaries, or wildlife). Describe the environment and the immediate threat. Do not wait for input before starting the attack.\`
      });
      res.json({ response: response.text });
    } catch (e) {
      res.status(500).json({ error: "Sim malfunction" });
    }
  });

  app.post("/api/ai/holo-sim/action", async (req, res) => {
    try {
      const { action, history, character } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      let chatHistoryStr = history.map(h => \`\${h.role === 'user' ? 'Player' : 'Overseer'}: \${h.text}\`).join('\\n');
      
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: \`You are the Overseer of a Star Wars text roleplay combat simulation. The player (\${character.name}, a \${character.class}) just did: "\${action}". 
        Here is the recent history:
        \${chatHistoryStr}
        
        Evaluate the player's action. If they succeed and defeat the enemies, end the simulation with a victory message and include the exact phrase "SIMULATION_VICTORY". 
        If they do something very stupid or take too much damage, kill them and include the exact phrase "SIMULATION_DEFEAT".
        Otherwise, progress the combat normally with the next enemy action. Keep it to 1-2 paragraphs.\`
      });
      
      let text = response.text;
      let status = 'active';
      let reward = 0;
      
      if (text.includes('SIMULATION_VICTORY')) {
        status = 'success';
        text = text.replace('SIMULATION_VICTORY', '');
        reward = Math.floor(Math.random() * 2000) + 1000;
      } else if (text.includes('SIMULATION_DEFEAT')) {
        status = 'failed';
        text = text.replace('SIMULATION_DEFEAT', '');
      }

      res.json({ response: text, status, reward });
    } catch (e) {
      res.status(500).json({ error: "Sim malfunction" });
    }
  });
`;

content = content.replace('// Vite middleware', simRoute + '\n  // Vite middleware');
fs.writeFileSync('server.ts', content);
