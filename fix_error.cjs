const fs = require('fs');

let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  /console\.error\("Gemini Generation Error:", lastError\);\n\s*throw lastError \|\| new Error\("Gemini generation failed across available models"\);/g,
  `console.error("Gemini Generation Error:", lastError?.message || lastError);
  if (lastError?.message?.includes("429") || lastError?.message?.includes("RESOURCE_EXHAUSTED") || lastError?.message?.includes("depleted")) {
    if (params.responseMimeType === "application/json") {
      return JSON.stringify({ reply: "My comms array is failing... I cannot reach the network (Your API key is out of credits or rate limited).", mood: "Offline", currentActivity: "Rebooting systems", thought: "The holonet is down.", error: "API_QUOTA_EXCEEDED" });
    }
    return "My comms array is failing... I cannot reach the network (Your API key is out of credits or rate limited).";
  }
  throw lastError || new Error("Gemini generation failed across available models");`
);

fs.writeFileSync('server.ts', code);
