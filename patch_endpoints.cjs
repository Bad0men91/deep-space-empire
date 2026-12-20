const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

// 1. describe-location
content = content.replace(
  "    } = req.body || {};",
  "      aiRoleplayIntensity\n    } = req.body || {};"
);
// Above replace might match multiple things. Let's do it specifically.

const describeLocationReg = /app\.post\("\/api\/ai\/describe-location", async \(req, res\) => \{\n    try \{\n      const \{\n        locationName = "Coruscant Underlevels",\n        characterName = "Traveler",\n        characterFaction = "Independent",\n        level = 1,\n        rpTier = "T-1"\n      \} = req\.body \|\| \{\};/;
content = content.replace(describeLocationReg, `app.post("/api/ai/describe-location", async (req, res) => {\n    try {\n      const {\n        locationName = "Coruscant Underlevels",\n        characterName = "Traveler",\n        characterFaction = "Independent",\n        level = 1,\n        rpTier = "T-1",\n        aiRoleplayIntensity\n      } = req.body || {};`);

content = content.replace(/const text = await generateTextWithRetry\(\{[\s\S]*?temperature: 0\.8\n      \}\);/, `const text = await generateTextWithRetry({\n        primaryModel: "gemini-3.1-flash-lite",\n        contents: [{ role: "user", parts: [{ text: prompt }] }],\n        systemInstruction: "You are the atmospheric narrative engine for a living Star Wars roleplay universe.",\n        temperature: 0.8,\n        aiRoleplayIntensity\n      });`);

// 2. generate-event
const generateEventReg = /app\.post\("\/api\/ai\/generate-event", async \(req, res\) => \{\n    try \{\n      const \{\n        locationName = "Sector",\n        characterName = "Traveler",\n        characterFaction = "Independent",\n        level = 1,\n        rpTier = "T-1"\n      \} = req\.body \|\| \{\};/;
content = content.replace(generateEventReg, `app.post("/api/ai/generate-event", async (req, res) => {\n    try {\n      const {\n        locationName = "Sector",\n        characterName = "Traveler",\n        characterFaction = "Independent",\n        level = 1,\n        rpTier = "T-1",\n        aiRoleplayIntensity\n      } = req.body || {};`);

content = content.replace(/const text = await generateTextWithRetry\(\{\n        contents: \[\{ role: "user", parts: \[\{ text: prompt \}\] \}\],\n        systemInstruction: "You are a Star Wars narrative AI DM\.",\n        temperature: 0\.85\n      \}\);/, `const text = await generateTextWithRetry({\n        contents: [{ role: "user", parts: [{ text: prompt }] }],\n        systemInstruction: "You are a Star Wars narrative AI DM.",\n        temperature: 0.85,\n        aiRoleplayIntensity\n      });`);

// 3. companion-chat
const companionChatReg = /app\.post\("\/api\/ai\/companion-chat", async \(req, res\) => \{\n    try \{\n      const \{\n        message = "",\n        history = \[\],\n        status = "Ally",\n        mood = "Neutral",\n        currentActivity = "Awaiting orders\.",\n        characterFaction = "Independent",\n        level = 1,\n        rpTier = "T-1"\n      \} = req\.body \|\| \{\};\n\n      const companionName = req\.body\.companionName/
content = content.replace(companionChatReg, `app.post("/api/ai/companion-chat", async (req, res) => {\n    try {\n      const {\n        message = "",\n        history = [],\n        status = "Ally",\n        mood = "Neutral",\n        currentActivity = "Awaiting orders.",\n        characterFaction = "Independent",\n        level = 1,\n        rpTier = "T-1",\n        aiRoleplayIntensity\n      } = req.body || {};\n\n      const companionName = req.body.companionName`);

content = content.replace(/const responseText = await generateTextWithRetry\(\{\n        contents: historyContents,\n        systemInstruction: sysPrompt,\n        temperature: 0\.8\n      \}\);/, `const responseText = await generateTextWithRetry({\n        contents: historyContents,\n        systemInstruction: sysPrompt,\n        temperature: 0.8,\n        aiRoleplayIntensity\n      });`);

// 4. companion-idle-bark
const companionBarkReg = /app\.post\("\/api\/ai\/companion-idle-bark", async \(req, res\) => \{\n    try \{\n      const \{ companionName, companionPersonality, locationName, affinity \} = req\.body \|\| \{\};/;
content = content.replace(companionBarkReg, `app.post("/api/ai/companion-idle-bark", async (req, res) => {\n    try {\n      const { companionName, companionPersonality, locationName, affinity, aiRoleplayIntensity } = req.body || {};`);

content = content.replace(/const responseText = await generateTextWithRetry\(\{\n        contents: \[\{ role: "user", parts: \[\{ text: prompt \}\] \}\],\n        systemInstruction: sysPrompt,\n        temperature: 0\.8\n      \}\);/, `const responseText = await generateTextWithRetry({\n        contents: [{ role: "user", parts: [{ text: prompt }] }],\n        systemInstruction: sysPrompt,\n        temperature: 0.8,\n        aiRoleplayIntensity\n      });`);

// 5. rp-polish
const polishReg = /const \{ text = "", characterName = "Traveler", mode = "polish" \} = req\.body \|\| \{\};/
content = content.replace(polishReg, `const { text = "", characterName = "Traveler", mode = "polish", aiRoleplayIntensity } = req.body || {};`);

content = content.replace(/const responseText = await generateTextWithRetry\(\{\n        contents: \[\{ role: "user", parts: \[\{ text: prompt \}\] \}\],\n        systemInstruction: "You are an elite Star Wars roleplay writer\.",\n        temperature: 0\.6\n      \}\);/, `const responseText = await generateTextWithRetry({\n        contents: [{ role: "user", parts: [{ text: prompt }] }],\n        systemInstruction: "You are an elite Star Wars roleplay writer.",\n        temperature: 0.6,\n        aiRoleplayIntensity\n      });`);

// 6. rp-style
const styleReg = /const \{ text = "", style = "mandalorian", characterName = "Traveler" \} = req\.body \|\| \{\};/
content = content.replace(styleReg, `const { text = "", style = "mandalorian", characterName = "Traveler", aiRoleplayIntensity } = req.body || {};`);

content = content.replace(/const responseText = await generateTextWithRetry\(\{\n        contents: \[\{ role: "user", parts: \[\{ text: prompt \}\] \}\],\n        systemInstruction: "You are a master Star Wars narrative adapter\.",\n        temperature: 0\.7\n      \}\);/, `const responseText = await generateTextWithRetry({\n        contents: [{ role: "user", parts: [{ text: prompt }] }],\n        systemInstruction: "You are a master Star Wars narrative adapter.",\n        temperature: 0.7,\n        aiRoleplayIntensity\n      });`);

// 7. rp-ideas
const ideasReg = /const \{ contextText = "", locationName = "Sector", characterName = "Traveler" \} = req\.body \|\| \{\};/
content = content.replace(ideasReg, `const { contextText = "", locationName = "Sector", characterName = "Traveler", aiRoleplayIntensity } = req.body || {};`);

content = content.replace(/const responseText = await generateTextWithRetry\(\{\n        contents: \[\{ role: "user", parts: \[\{ text: prompt \}\] \}\],\n        systemInstruction: "You are a creative Star Wars roleplay brainstorming assistant\.",\n        temperature: 0\.85\n      \}\);/, `const responseText = await generateTextWithRetry({\n        contents: [{ role: "user", parts: [{ text: prompt }] }],\n        systemInstruction: "You are a creative Star Wars roleplay brainstorming assistant.",\n        temperature: 0.85,\n        aiRoleplayIntensity\n      });`);

fs.writeFileSync('server.ts', content);
