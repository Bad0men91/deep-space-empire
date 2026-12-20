const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// replace hangar view
code = code.replace(/app\.post\("\/api\/ai\/generate-hangar-view"[\s\S]*?\/\/ Item Image Generation Queue/, `app.post("/api/ai/generate-hangar-view", async (req, res) => {
    res.json({ imageUrl: "https://images.unsplash.com/photo-1614729939124-03290b5509ce?q=80&w=800" });
  });

  // Item Image Generation Queue`);

// replace item image queue processing
code = code.replace(/const processQueue = async \(\) => \{[\s\S]*?isProcessingQueue = false;\n  \};/, `const processQueue = async () => {
    if (isProcessingQueue || imageQueue.length === 0) return;
    isProcessingQueue = true;
    while (imageQueue.length > 0) {
      const task = imageQueue.shift();
      if (!task) continue;
      task.resolve("https://images.unsplash.com/photo-1596727147705-61a532a659bd?q=80&w=400");
    }
    isProcessingQueue = false;
  };`);

fs.writeFileSync('server.ts', code);
