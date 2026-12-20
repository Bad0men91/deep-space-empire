const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const target = `Voice: \${voiceTone}
Backstory: \${backstory}
Current Mood: \${mood}
Current Activity: \${currentActivity}
Location: \${currentLocation || "Starship quarters or stronghold"}
Ship: \${shipName || "Command vessel"}

--- CONTEXT ---
Recalled Memories:
\${vectorMemoryListStr}
\${conversationSummary ? \`Prior Context:\\n\${conversationSummary}\` : ""}

Recent Chat Log:
\${historyText}

--- NEW MESSAGE FROM \${characterName} ---
"\${message}"

--- ROLEPLAY DIRECTIVES ---
1. STRICT PERSONALITY ENFORCEMENT: You MUST sound exactly like your specific character identity. If you are a Mandalorian, talk about honor and beskar. If you are a droid, use clinical and lethal terms. If you are a smuggler, be witty and rebellious. 
2. BE DYNAMIC & CONVERSATIONAL: React emotionally based on your specific backstory. Show, don't just tell. 
3. MULTI-PARAGRAPH RESPONSES: Provide a detailed, immersive response. Include at least 2 paragraphs. Weave physical actions (*in asterisks*) with your spoken dialogue ("in quotes"). Describe the environment, your body language, and your tone of voice. NEVER give a one-line response.
4. NO REPETITION: Do not repeat greetings, catchphrases, or recent actions. Advance the conversation.
\${antiLoopDirective}

Return strictly JSON matching this schema:
{
  "reply": "*action description*\\n\\n\\"spoken dialogue\\"\\n\\n*more actions*",
  "mood": "your current emotional state",
  "currentActivity": "what you are doing now",
  "thought": "your private inner thoughts about the interaction",
  "newMemory": "a 1-sentence meaningful memory takeaway (if something important happened), or null",
  "conversationTopic": "the current subject matter"
}`;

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

code = code.replace(target, replacement);
fs.writeFileSync('server.ts', code);
