const fs = require('fs');

const file = 'server.ts';
const code = fs.readFileSync(file, 'utf8');

const regexChatEndpoint = /app\.post\("\/api\/ai\/companion-chat".*?\n  \}\);\n/s;
const regexGiftEndpoint = /app\.post\("\/api\/ai\/companion-gift".*?\n  \}\);\n/s;

let newChatEndpoint = `
  app.post("/api/ai/companion-chat", async (req, res) => {
    const { 
      message = "Hello", 
      history = [], 
      affinity = 20, 
      status = "Ally", 
      mood = "Attentive", 
      currentActivity = "Resting in quarters", 
      voiceTone = "Expressive and authentic", 
      backstory = "A reliable ally with personal history.", 
      memories = [],
      characterFaction,
      characterLevel,
      level,
      rpTier,
      aiRoleplayIntensity,
      ownerId,
      ownerName,
      speakerId,
      currentLocation,
      shipName,
      conversationSummary
    } = req.body || {};

    const companionName = req.body.companionName || req.body.name || req.body.droidName || "Companion";
    const role = req.body.role || req.body.type || (req.body.droidName ? "Droid Companion" : "Hired Mercenary");
    const personality = req.body.personality || req.body.companionPersonality || req.body.droidPersonality || "Loyal and sharp-witted";
    const characterName = req.body.characterName || req.body.playerCharacter || req.body.playerName || "Traveler";
    const isOwner = !ownerId || (speakerId === ownerId);

    try {
      const recentHistory = (history || []).slice(-16);
      const historyText = recentHistory.length > 0 
        ? recentHistory.map((h: any) => \`\${h.role === 'user' || h.isUser ? characterName : companionName}: \${h.text}\`).join("\\n")
        : "No prior turns in this session.";
      
      const memoriesList = (memories && memories.length > 0)
        ? memories.slice(-10).map((m: string) => \`- \${m}\`).join("\\n")
        : "No key past memories recorded yet.";

      const queryVec = await generateVectorEmbedding(message);
      const targetAgentId = req.body.companionId || companionName;
      const targetCharId = req.body.characterId || characterName;
      
      const candidateMemories: StoredVectorMemory[] = memoryVectorIndex.filter(m => 
        (m.agentId === targetAgentId || m.agentId === companionName) &&
        (m.characterId === targetCharId || m.characterId === characterName)
      );

      if (Array.isArray(req.body.detailedMemories)) {
        for (const dm of req.body.detailedMemories) {
          if (dm && dm.text && !candidateMemories.some(c => c.text === dm.text)) {
            const emb = (Array.isArray(dm.embedding) && dm.embedding.length > 0) 
              ? dm.embedding 
              : await generateVectorEmbedding(dm.text);
            const node: StoredVectorMemory = {
              id: dm.id || \`mem_\${Date.now()}_\${Math.random().toString(36).slice(2, 7)}\`,
              agentId: targetAgentId,
              characterId: targetCharId,
              text: dm.text,
              type: dm.type || 'episodic',
              importance: dm.importance || 0.8,
              emotionalWeight: dm.emotionalWeight || 0.7,
              tags: dm.tags || ['interaction'],
              embedding: emb,
              timestamp: dm.timestamp || Date.now(),
              accessCount: (dm.accessCount || 0) + 1
            };
            candidateMemories.push(node);
            memoryVectorIndex.push(node);
          }
        }
      }

      const rankedVectorMemories = rankMemories(queryVec, candidateMemories, 6);
      const vectorMemoryListStr = rankedVectorMemories.length > 0
        ? rankedVectorMemories.map(m => \`- [VECTOR RECALL (Cosine: \${m.cosineSimilarity}, Weight: \${m.relevanceScore}) | Type: \${m.type.toUpperCase()}]: \${m.text}\`).join("\\n")
        : memoriesList;

      const antiLoopDirective = buildAntiRepetitionDirectives(history);
      
      const prompt = \`You are \${companionName}, a dynamic companion in a Star Wars roleplay universe.
--- COMPANION IDENTITY ---
Name: \${companionName}
Role: \${role}
Personality: \${personality}
Voice: \${voiceTone}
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
}\`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json"
        });

        const fallback = generateDynamicCompanionLoreFallback({
          companionName,
          role,
          personality,
          characterName,
          message,
          affinity,
          status,
          history,
          currentLocation,
          shipName,
          mood
        });
        const data = safeJsonParse(rawJson, fallback);

        if (data.newMemory && typeof data.newMemory === 'string' && data.newMemory.trim().length > 5) {
          generateVectorEmbedding(data.newMemory).then(newVec => {
            const memoryNode: StoredVectorMemory = {
              id: \`vmem_\${Date.now()}_\${Math.random().toString(36).slice(2, 7)}\`,
              agentId: targetAgentId,
              characterId: targetCharId,
              text: data.newMemory,
              type: 'episodic',
              importance: 0.85,
              emotionalWeight: 0.75,
              tags: ['interaction', companionName.toLowerCase()],
              embedding: newVec,
              timestamp: Date.now(),
              accessCount: 1,
              sourceSpeaker: companionName
            };
            memoryVectorIndex.push(memoryNode);
          }).catch(() => {});
        }

        res.json({
          reply: data.reply || fallback.reply,
          affinityChange: typeof data.affinityChange === "number" ? data.affinityChange : 2,
          mood: data.mood || fallback.mood,
          currentActivity: data.currentActivity || fallback.currentActivity,
          thought: data.thought || fallback.thought,
          newMemory: data.newMemory || null,
          conversationTopic: data.conversationTopic || null,
          recalledMemories: rankedVectorMemories.map(m => ({
            id: m.id,
            text: m.text,
            type: m.type,
            cosineSimilarity: m.cosineSimilarity,
            relevanceScore: m.relevanceScore,
            timestamp: m.timestamp
          }))
        });
      } catch (geminiErr) {
        const fallback = generateDynamicCompanionLoreFallback({
          companionName,
          role,
          personality,
          characterName,
          message,
          affinity,
          history,
          currentLocation,
          shipName,
          mood
        });
        res.json({
          reply: fallback.reply,
          affinityChange: fallback.affinityChange,
          mood: fallback.mood,
          currentActivity: fallback.currentActivity,
          thought: fallback.thought,
          newMemory: null,
          recalledMemories: rankedVectorMemories.map(m => ({
            id: m.id,
            text: m.text,
            type: m.type,
            cosineSimilarity: m.cosineSimilarity,
            relevanceScore: m.relevanceScore,
            timestamp: m.timestamp
          }))
        });
      }
    } catch (e) {
      const fallback = generateDynamicCompanionLoreFallback({
        companionName: req.body?.companionName || "Companion",
        role: req.body?.role || "Ally",
        personality: req.body?.personality || "Loyal",
        characterName: req.body?.characterName || "Spacer",
        message: req.body?.message || "",
        affinity: req.body?.affinity || 20
      });
      res.json({ 
        reply: fallback.reply, 
        affinityChange: 1,
        mood: fallback.mood,
        currentActivity: fallback.currentActivity,
        thought: fallback.thought
      });
    }
  });
`;

let newGiftEndpoint = `
  // Dynamic Companion Gift Reaction
  app.post("/api/ai/companion-gift", async (req, res) => {
    const { 
      companionName = "your companion", 
      personality = "Loyal", 
      role = "Companion", 
      giftName = "Item", 
      giftType = "Special", 
      giftValue = 100, 
      characterName = "Traveler", 
      affinity = 15 
    } = req.body || {};

    try {
      const prompt = \`You are \${companionName}, a dynamic companion in a Star Wars roleplay universe.
--- COMPANION IDENTITY ---
Name: \${companionName}
Role: \${role}
Personality: \${personality}

--- CONTEXT ---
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
}\`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.9
        });
        const data = safeJsonParse(rawJson, {
          reaction: \`*Accepts the \${giftName} with genuine warmth and admiration* This is truly considerate of you, \${characterName}. I will keep this close.\`,
          affinityChange: 8,
          mood: "Appreciative",
          thought: \`Touched by the gesture of receiving \${giftName}.\`
        });
        res.json({
          reaction: data.reaction || \`*Accepts the gift with a gracious nod* Thank you, \${characterName}.\`,
          affinityChange: typeof data.affinityChange === "number" ? data.affinityChange : 8,
          mood: data.mood || "Appreciative",
          thought: data.thought || "A thoughtful gift."
        });
      } catch (geminiErr) {
        res.json({
          reaction: \`*Examines the \${giftName} with a fond smile* Thank you, \${characterName}. You didn't have to, but I appreciate the thought.\`,
          affinityChange: 5,
          mood: "Pleased",
          thought: "A surprising but welcome gesture."
        });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to generate gift reaction" });
    }
  });
`;

let finalCode = code;
// Make sure we successfully rip out the old functions before injecting new ones
if (regexChatEndpoint.test(finalCode) && regexGiftEndpoint.test(finalCode)) {
  finalCode = finalCode.replace(regexChatEndpoint, newChatEndpoint);
  finalCode = finalCode.replace(regexGiftEndpoint, newGiftEndpoint);
  fs.writeFileSync(file, finalCode);
  console.log("Replaced successfully!");
} else {
  console.log("Could not find functions to replace.");
}
