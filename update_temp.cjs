const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// The `companion-chat` endpoint has a call to generateTextWithRetry
// I want to add `temperature: 0.9` to it.
code = code.replace(
  /primaryModel: req\.body\.aiModel \|\| "gemini-3\.7-flash",\s*responseMimeType: "application\/json"\s*}\);/g,
  'primaryModel: req.body.aiModel || "gemini-3.7-flash",\n          responseMimeType: "application/json",\n          temperature: 0.95\n        });'
);

fs.writeFileSync('server.ts', code);
