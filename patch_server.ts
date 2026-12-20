import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('server.ts', 'utf-8');

const hookAnchor = `  app.post("/api/ai/:action", async (req, res) => {`;
const newHookAnchor = `  app.post("/api/ai/companion-chat", async (req, res) => {
    try {
      const { message, characterName, companionName, personality, affinity, status } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = \`You are \${companionName}, a companion in a Star Wars RPG.
Your personality: \${personality}
Your current relationship status with \${characterName}: \${status} (Affinity: \${affinity}/100)

The player says: "\${message}"

Respond in-character. Then, evaluate how this interaction affects your affinity towards the player (-10 to +10).
Return your response in strict JSON format:
{
  "reply": "your in-character response",
  "affinityChange": number
}\`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });
      
      const data = JSON.parse(response.text || '{}');
      res.json({
        reply: data.reply || "I have nothing to say right now.",
        affinityChange: data.affinityChange || 0
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ reply: "Comm link error.", affinityChange: 0 });
    }
  });

  app.post("/api/ai/:action", async (req, res) => {`;

content = content.replace(hookAnchor, newHookAnchor);
writeFileSync('server.ts', content);
