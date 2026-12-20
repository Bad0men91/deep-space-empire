const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const newsRoute = `
  app.post("/api/ai/news", async (req, res) => {
    try {
      const { recentMessages } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = \`You are the host of the Daily Holonet News, a galactic news broadcaster. Here are the latest public comms messages from various beings across the galaxy:
\${recentMessages.map(m => \`[\${m.location}] \${m.name}: \${m.text}\`).join('\\n')}

Write a 2-sentence news ticker tape summarizing these events as if they are developing galactic news stories. Keep it dramatic and in-universe.\`;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt
      });
      res.json({ news: response.text });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Holonet news feed offline." });
    }
  });
`;

content = content.replace('// Vite middleware', newsRoute + '\n  // Vite middleware');
fs.writeFileSync('server.ts', content);
