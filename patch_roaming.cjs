const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// replace autonomous-tick
code = code.replace(/app\.post\("\/api\/ai\/agents\/autonomous-tick"[\s\S]*?\/\/ ==========================================/g, `app.post("/api/ai/agents/autonomous-tick", async (req, res) => {
    res.json({ actionType: "travel", newPlanet: req.body?.agent?.currentPlanet || "Coruscant", newActivity: "Idling.", creditsDelta: 0, xpGained: 0, holonetHeadline: "", cantinaMessage: "" });
  });

  // ==========================================`);

fs.writeFileSync('server.ts', code);
