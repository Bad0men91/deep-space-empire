const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// The replacement was failing due to exact spacing in the template literal. 
// We will replace using regex to avoid whitespace issues.
const regex = /Voice: \$\{voiceTone\}(.*?)Return strictly JSON matching this schema:.*?\{.*?\}/s;
const replacement = `--- CONTEXT ---
Your captain, \${characterName}, is presenting you with a gift!
Gift Name: \${giftName}
Gift Category: \${giftType}
Gift Value: \${giftValue} credits
Current Relationship Level (Affinity): \${affinity}/100

--- ROLEPLAY DIRECTIVES ---
1. STRICT PERSONALITY ENFORCEMENT: You MUST sound exactly like your specific character identity.
2. React to the specific gift: Evaluate how your character would feel about this specific item based on their personality and role. 
3. Determine Affinity Impact: Determine how much your relationship score changes (-10 to +20).
4. MULTI-PARAGRAPH RESPONSES: Provide a detailed, immersive response. Weave physical actions (*in asterisks*) with your spoken dialogue ("in quotes").

Return strictly JSON matching this schema:
{
  "reaction": "*action description*\\n\\n\\"spoken dialogue\\"\\n\\n*more actions*",
  "affinityChange": 10,
  "mood": "your current emotional state after receiving this",
  "thought": "your private inner thoughts about the gift"
}`;

code = code.replace(regex, replacement);
fs.writeFileSync('server.ts', code);
