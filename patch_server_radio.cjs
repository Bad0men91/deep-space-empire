const fs = require('fs');

let file = fs.readFileSync('server.ts', 'utf8');

const oldEndpoint = `  app.post("/api/ai/radio-host", async (req, res) => {
    try {
      const { songTitle } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const interaction = await ai.interactions.create({
        model: "gemini-3.6-flash",
        input: \`You are 'DJ K-3P0', an energetic Star Wars droid radio host on 'Galactic Frequencies'. Introduce the upcoming hit song titled "\${songTitle}". Make it clear these are the galaxy's top hits and cycle. Keep it to 1-2 very short, quirky sentences to be read aloud via Text-to-Speech.\`,
      });
      res.json({ intro: interaction.output_text });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to generate radio intro" });
    }
  });`;

const newEndpoint = `  app.post("/api/ai/radio-host", async (req, res) => {
    try {
      const { songTitle, previousSongTitle } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      let prompt = \`You are 'DJ K-3P0', an energetic Star Wars droid radio host on 'Galactic Frequencies'. \`;
      if (previousSongTitle) {
        prompt += \`The previous song '\${previousSongTitle}' just finished playing. Give a brief, immersive piece of dialogue about the 'Galaxies Hit' segment, and introduce the next track titled "\${songTitle}". \`;
      } else {
        prompt += \`Welcome listeners to the 'Galaxies Hit' segment! Give a brief, immersive piece of dialogue and introduce the first track titled "\${songTitle}". \`;
      }
      prompt += \`Keep it highly immersive, in-universe (Star Wars), and limit to 1-3 short, quirky sentences to be read aloud via Text-to-Speech.\`;

      const interaction = await ai.interactions.create({
        model: "gemini-3.6-flash",
        input: prompt,
      });
      res.json({ intro: interaction.output_text });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to generate radio intro" });
    }
  });`;

file = file.replace(oldEndpoint, newEndpoint);
fs.writeFileSync('server.ts', file);
