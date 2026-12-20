const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(/req\.body\.aiRoleplayIntensity/g, 'req.body.aiRoleplayIntensity, req.body.aiModel');

// Now, wherever generateTextWithRetry is called, we need to pass primaryModel: req.body.aiModel || 'gemini-3.1-flash-lite'
// But wait, they are all in their own scope.
// It's easier to just do a global replace for the common ones.

content = content.replace(/primaryModel: "gemini-3\.1-flash-lite"/g, 'primaryModel: req.body.aiModel || "gemini-3.1-flash-lite"');

// And for the ones that don't pass primaryModel currently:
content = content.replace(
  /const rawText = await generateTextWithRetry\(\{ contents: prompt \}\);/g,
  'const rawText = await generateTextWithRetry({ contents: prompt, primaryModel: req.body.aiModel || "gemini-3.1-flash-lite" });'
);

content = content.replace(
  /const rawJson = await generateTextWithRetry\(\{[\s\S]*?responseMimeType: "application\/json"[\s\S]*?\}\);/g,
  match => match.replace('responseMimeType', 'primaryModel: req.body.aiModel || "gemini-3.1-flash-lite",\n          responseMimeType')
);

fs.writeFileSync('server.ts', content);
