const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const barkEndpoint = `
  app.post("/api/ai/companion-idle-bark", async (req, res) => {
    const { companionName, companionPersonality, locationName, affinity } = req.body || {};
    try {
      const prompt = \`You are \${companionName || 'a companion'}, relaxing in \${locationName || 'the stronghold'}.
Personality: \${companionPersonality || 'Loyal and observant'}
Affinity: \${affinity || 80}/100

The player is idle. You are walking around the estate or working on something.
Generate a SINGLE SHORT LINE (1-2 sentences max) of idle ambient dialogue you say out loud, or an action you do.
Make it lore-friendly to a Star Wars setting, acknowledging your surroundings or your relationship.
Format: just the dialogue or action text, no markdown.\`;

      const rawText = await generateTextWithRetry({ contents: prompt });
      res.json({ reply: rawText });
    } catch (err) {
      res.status(500).json({ error: "Failed" });
    }
  });
`;

content = content.replace('app.post("/api/ai/companion-chat", async (req, res) => {', barkEndpoint + '\n  app.post("/api/ai/companion-chat", async (req, res) => {');

fs.writeFileSync('server.ts', content);
