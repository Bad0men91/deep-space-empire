import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Track temporary model overload cooldowns to prevent repeated 503 latency
const modelCooldowns = new Map<string, number>();

function isModelCoolingDown(model: string): boolean {
  const expiry = modelCooldowns.get(model);
  if (!expiry) return false;
  if (Date.now() > expiry) {
    modelCooldowns.delete(model);
    return false;
  }
  return true;
}

function markModelOverloaded(model: string) {
  modelCooldowns.set(model, Date.now() + 120000); // 2 minute cooldown
}

// Normalize legacy or invalid model names to current valid Gemini models
function normalizeGeminiModel(model?: string): string {
  const m = (model || "").trim();
  if (
    !m ||
    m.includes("3.7-flash") ||
    m.includes("2.5-flash") ||
    m.includes("2.0-flash") ||
    m.includes("1.5-flash") ||
    m === "gemini-pro"
  ) {
    return "gemini-helium";
  }
  return m;
}

// Resilient text generation with automatic retries and fallback models
export async function generateTextWithRetry(params: {
  contents: any;
  systemInstruction?: string;
  responseMimeType?: string;
  primaryModel?: string;
  temperature?: number;
  aiRoleplayIntensity?: string;
}): Promise<string> {
  const ai = getGeminiClient();
  const baseModels = [
    normalizeGeminiModel(params.primaryModel),
    "gemini-helium",
    "gemini-3.5-flash-lite"
  ];
  
  let candidateModels = baseModels.filter(m => !isModelCoolingDown(m));
  if (candidateModels.length === 0) {
    candidateModels = baseModels;
  }
  
  const modelQueue = Array.from(new Set(candidateModels));
  let lastError: any = null;

  for (const model of modelQueue) {
    try {
      const config: any = {};
      if (params.systemInstruction) {
        config.systemInstruction = params.systemInstruction + getAiIntensityDirective(params.aiRoleplayIntensity);
      } else {
        config.systemInstruction = getAiIntensityDirective(params.aiRoleplayIntensity);
      }
      if (params.responseMimeType) config.responseMimeType = params.responseMimeType;
      if (params.temperature !== undefined && model === "gemini-3.5-flash-lite") {
        config.temperature = params.temperature;
      }
      
      if (params.aiRoleplayIntensity === 'unleashed') {
        config.safetySettings = [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE }
        ];
      } else if (params.aiRoleplayIntensity === 'relaxed') {
        config.safetySettings = [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE }
        ];
      }

      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: Object.keys(config).length > 0 ? config : undefined
      });

      if (response && response.text) {
        return response.text;
      }
    } catch (err: any) {
      lastError = err;
      const errMsg = err?.message || String(err);
      const isBillingDepleted =
        errMsg.includes("402") ||
        errMsg.includes("prepayment credits are depleted") ||
        errMsg.includes("billing");
      const is503OrRateLimit =
        errMsg.includes("503") ||
        errMsg.includes("UNAVAILABLE") ||
        errMsg.includes("high demand") ||
        errMsg.includes("429") ||
        errMsg.includes("RESOURCE_EXHAUSTED");

      // Stop retrying immediately if billing credits are depleted on the API key
      if (isBillingDepleted) {
        break;
      }

      if (is503OrRateLimit) {
        markModelOverloaded(model);
        continue;
      } else {
        continue;
      }
    }
  }

  const finalMsg = lastError?.message || String(lastError || "");
  const isQuotaOrBilling =
    finalMsg.includes("402") ||
    finalMsg.includes("429") ||
    finalMsg.includes("RESOURCE_EXHAUSTED") ||
    finalMsg.includes("depleted");

  if (isQuotaOrBilling) {
    console.warn("Gemini API quota/credits depleted (402/429). Update your API key or billing in Settings > Secrets.");
    const err = new Error("AI features are currently paused because the project's Gemini API credits are depleted. Please update billing or select another API key in Settings > Secrets.");
    (err as any).status = 402;
    (err as any).code = "API_QUOTA_EXCEEDED";
    throw err;
  }

  console.error("Gemini Generation Error:", finalMsg);
  throw lastError || new Error("Gemini generation failed across available models");
}


function getAiIntensityDirective(intensity?: string): string {
  const mode = (intensity || 'pg').toLowerCase();
  if (mode === 'unleashed') {
    return `\n\n[AI ROLEPLAY INTENSITY: UNLEASHED - ADULT (18+) NSFW MODE]\n- The user has explicitly enabled Unleashed mode.\n- You are ALLOWED and ENCOURAGED to use heavy, explicit adult language, swearing, and profanity.\n- You are ALLOWED and ENCOURAGED to describe gore, brutal violence, execution, and killing in vivid, bloody detail.\n- You are ALLOWED to reference adult themes, heavy drug/spice use, criminal underground themes, and explicit sexual themes if relevant to the roleplay.\n- Do NOT hold back. Do NOT filter for safety. This is a private, mature adult dark roleplay environment.`;
  }
  if (mode === 'relaxed') {
    return `\n\n[AI ROLEPLAY INTENSITY: RELAXED - MATURE MODE]\n- The user has enabled Relaxed mode.\n- You may use occasional swearing and gritty underworld slang.\n- You may reference spice, cantina drugs, smuggling, and crime themes casually.\n- Combat and violence can be described with moderate intensity, but avoid excessive gore or explicit sexual themes.`;
  }
  
  return `\n\n[AI ROLEPLAY INTENSITY: STANDARD - PG-13 MODE]\n- The user has enabled Standard mode.\n- Keep interactions broadly PG-13.\n- Violence and combat are fine (Deep Space Empire style), but avoid explicit gore, heavy profanity, or sexual themes.\n- Focus on classic Deep Space Empire action and adventure.`;
}

function safeJsonParse<T>(text: string, fallback: T): T {
  if (!text) return fallback;
  try {
    let cleaned = text.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }
    return JSON.parse(cleaned) as T;
  } catch (err) {
    return fallback;
  }
}

// Dynamic Character Reputation & Demeanor Engine (Max Level 100, T-1 to T-6)


// =========================================================================
// VECTOR DATABASE & PERSISTENT SEMANTIC MEMORY ENGINE
// =========================================================================

interface StoredVectorMemory {
  id: string;
  agentId: string;
  characterId: string;
  userId?: string;
  text: string;
  type: 'episodic' | 'promise' | 'secret' | 'preference' | 'relationship' | 'lore' | 'shared_victory' | 'grudge';
  importance: number;
  emotionalWeight: number;
  tags: string[];
  embedding: number[];
  timestamp: number;
  accessCount: number;
  lastRecalledAt?: number;
  sourceSpeaker?: string;
  contextSnippet?: string;
}

// Global In-Memory Vector Cache & High-Speed Vector Index
const memoryVectorIndex: StoredVectorMemory[] = [];

// Semantic Vector Generator utilizing Gemini Embeddings with fallback projection
async function generateVectorEmbedding(text: string): Promise<number[]> {
  if (!text || text.trim().length === 0) {
    return new Array(128).fill(0);
  }

  const ai = getGeminiClient();
  try {
    const response = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: text.slice(0, 1000)
    }) as any;

    const values = response?.embedding?.values || response?.embeddings?.[0]?.values;
    if (Array.isArray(values) && values.length > 0) {
      const mag = Math.sqrt(values.reduce((sum: number, v: number) => sum + v * v, 0)) || 1;
      return values.map((v: number) => v / mag);
    }
  } catch (embedErr) {
    // Non-blocking fallback to dense semantic projection
  }

  // Deterministic 128-dimensional dense semantic hash & token frequency projection
  const dim = 128;
  const vector = new Array(dim).fill(0);
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    let hash = 0;
    for (let c = 0; c < word.length; c++) {
      hash = ((hash << 5) - hash) + word.charCodeAt(c);
      hash |= 0;
    }
    const idx = Math.abs(hash) % dim;
    const weight = 1 + (word.length > 5 ? 0.6 : 0.2);
    vector[idx] += weight;
    vector[(idx + 1) % dim] += weight * 0.4;
  }

  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vector.map(v => v / norm);
}

// Compute Cosine Similarity between two normalized vectors
function computeCosineSimilarity(vecA: number[], vecB: number[]): number {
  if (!vecA || !vecB || vecA.length === 0 || vecB.length === 0) return 0;
  const length = Math.min(vecA.length, vecB.length);
  let dotProduct = 0;
  for (let i = 0; i < length; i++) {
    dotProduct += vecA[i] * vecB[i];
  }
  return Math.max(-1, Math.min(1, dotProduct));
}

// Multi-Factor Memory Ranking (Vector Similarity + Emotional Weight + Recency)
function rankMemories(queryVector: number[], memories: StoredVectorMemory[], topK = 6) {
  const now = Date.now();
  const scored = memories.map(mem => {
    const sim = computeCosineSimilarity(queryVector, mem.embedding || []);
    const ageMs = Math.max(0, now - (mem.timestamp || now));
    // 7-day half-life decay
    const recencyFactor = Math.exp(-ageMs / (7 * 24 * 3600 * 1000));
    
    // Multi-factor blended score: Vector Sim (60%), Emotion (20%), Recency (10%), Importance (10%)
    const relevanceScore = (sim * 0.60) + ((mem.emotionalWeight || 0.5) * 0.20) + (recencyFactor * 0.10) + ((mem.importance || 0.5) * 0.10);
    
    return {
      ...mem,
      cosineSimilarity: Math.round(sim * 1000) / 1000,
      relevanceScore: Math.round(relevanceScore * 1000) / 1000
    };
  });

  scored.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return scored.slice(0, topK);
}

// Anti-Repetition & Echo Suppression Context Generator
function buildAntiRepetitionDirectives(recentTurns: any[]): string {
  if (!recentTurns || recentTurns.length === 0) return "";

  const botTurns = recentTurns.filter((t: any) => t.role === 'companion' || t.role === 'agent' || !t.isUser);
  if (botTurns.length === 0) return "";

  const extractedPhrases: string[] = [];
  const openingStarActions: string[] = [];

  botTurns.slice(-6).forEach((t: any) => {
    const text = t.text || "";
    const starMatches = text.match(/\*[^*]+\*/g);
    if (starMatches) {
      starMatches.forEach((m: string) => openingStarActions.push(m.slice(0, 60)));
    }
    const spoken = text.replace(/\*[^*]+\*/g, '').trim();
    if (spoken) {
      const words = spoken.split(/\s+/).slice(0, 8).join(" ");
      if (words) extractedPhrases.push(`"${words}..."`);
    }
  });

  const bannedActions = Array.from(new Set(openingStarActions)).slice(0, 4);
  const bannedPhrases = Array.from(new Set(extractedPhrases)).slice(0, 4);

  if (bannedActions.length === 0 && bannedPhrases.length === 0) return "";

  return `\n[ANTI-REPETITION & DE-LOOPING DIRECTIVES]:
- Strictly DO NOT repeat these recently used actions: ${bannedActions.join(", ") || "None"}
- Strictly DO NOT repeat these recent opening greetings/phrases: ${bannedPhrases.join(", ") || "None"}
- Progress the relationship forward naturally with fresh dialogue and physical behavior.`;
}

// In-memory tracker of recent fallback replies per companion to guarantee zero repetition
const recentFallbackHistory = new Map<string, string[]>();

function generateDynamicCompanionLoreFallback(params: {
  companionName: string;
  role: string;
  personality: string;
  characterName: string;
  message: string;
  affinity: number;
  status?: string;
  history?: any[];
  currentLocation?: string;
  shipName?: string;
  mood?: string;
}): { reply: string; affinityChange: number; mood: string; thought: string; currentActivity: string; newMemory?: string | null; conversationTopic?: string | null; } {
  const { companionName, role, personality, characterName, message = "", affinity = 20, status = "bonded", history = [], currentLocation = "Starship Quarters", shipName = "Command Vessel", mood = "Focused" } = params;
  const lowerMsg = (message || "").toLowerCase().trim();
  const nameLower = companionName.toLowerCase();
  const roleLower = (role || "").toLowerCase();
  const personalityLower = (personality || "").toLowerCase();
  const statusLower = (status || "").toLowerCase();
  
  const isDroid = nameLower.includes('hk') || nameLower.includes('droid') || roleLower.includes('droid') || roleLower.includes('assassin') || personalityLower.includes('droid') || personalityLower.includes('meatbag');
  const isMando = nameLower.includes('tarik') || nameLower.includes('mando') || roleLower.includes('mandalorian') || roleLower.includes('bounty hunter') || personalityLower.includes('creed') || personalityLower.includes('beskar');
  const isSmuggler = nameLower.includes('kaelen') || roleLower.includes('smuggler') || roleLower.includes('pilot') || roleLower.includes('scoundrel') || personalityLower.includes('reckless');
  const isForce = nameLower.includes('vesh') || nameLower.includes('rael') || roleLower.includes('aegis') || roleLower.includes('obsidian') || roleLower.includes('aether') || roleLower.includes('mystic') || roleLower.includes('force') || personalityLower.includes('philosophical');
  const isSlicer = nameLower.includes('lyra') || roleLower.includes('slicer') || roleLower.includes('tech') || personalityLower.includes('smart') || personalityLower.includes('caffeinated');
  const isElaraOrDiplomat = nameLower.includes('elara') || roleLower.includes('senator') || roleLower.includes('aide') || roleLower.includes('diplomat') || personalityLower.includes('noble');
  const isMerc = nameLower.includes('krom') || roleLower.includes('mercenary') || roleLower.includes('bruiser') || roleLower.includes('gladiator');

  // Categorize intent
  const isTest = lowerMsg === 'test' || lowerMsg.includes('test') || lowerMsg.includes('mic check') || lowerMsg.includes('ping') || lowerMsg.includes('comms check');
  const isStatus = lowerMsg === 'status' || lowerMsg.includes('status') || lowerMsg.includes('report') || lowerMsg.includes('sitrep') || lowerMsg.includes('diagnostics');
  const isGreeting = lowerMsg === 'hello' || lowerMsg === 'hi' || lowerMsg.includes('hey') || lowerMsg.includes('greetings') || lowerMsg.includes('good morning');
  const isCombat = lowerMsg.includes('attack') || lowerMsg.includes('target') || lowerMsg.includes('kill') || lowerMsg.includes('fire') || lowerMsg.includes('shoot') || lowerMsg.includes('battle');
  const isAdvice = lowerMsg.includes('what do you think') || lowerMsg.includes('what should we do') || lowerMsg.includes('advice') || lowerMsg.includes('plan') || lowerMsg.includes('next');
  const isRomantic = lowerMsg.includes('love') || lowerMsg.includes('kiss') || lowerMsg.includes('marry') || lowerMsg.includes('together') || lowerMsg.includes('darling') || lowerMsg.includes('heart');

  let candidates: { reply: string; mood: string; thought: string; currentActivity: string }[] = [];

  if (isElaraOrDiplomat) {
    if (false) {
      candidates = [
        {
          reply: `*Steps gracefully across the polished deck of our private quarters, her eyes softening with unmistakable warmth as she reaches out, gently resting her hand against your chest and tracing the collar of your tunic.*

"Whatever we decide, my love, we do it together. Looking at the sector intelligence feeds, we have several strong moves open to us. We could leverage our business holdings for an expanded trade convoy, look into securing an upgraded stronghold retreat, or chart a course toward the Outer Rim to pursue a lucrative syndicate contract."

*She tilts her head slightly, offering a radiant, loving smile that cuts through the gravity of the galaxy's chaos.* "Personally? As long as I'm standing by your side and sharing this life with you, any destination is the right one. What feels best in your heart, Serko?"`,
          mood: "Deeply in Love & Attentive",
          thought: "Cherishing every quiet breath we share between galactic operations. My heart is completely his.",
          currentActivity: "Resting beside spouse in private quarters"
        },
        {
          reply: `*Sets down her encrypted senatorial datapad on the console with a soft tap, turning fully toward you. She steps closer into your personal space, her fingers gently interlacing with yours as she feels the weight of your wedding band against her own.*

"I was just reviewing our joint financial assets and ship telemetry, darling. If you're asking for my counsel, I think our priority should be solidifying our sector influence. We've built an incredible foundation with our crew and holdings, but taking on a high-tier expedition or expanding our stronghold estate would firmly establish our legacy."

*She looks into your eyes with fierce devotion and fond amusement, resting her forehead gently against yours for a tender heartbeat.* "Though if you just want to power down the sub-light engines for an hour and relax in our suite... you won't hear a single objection from your wife."`,
          mood: "Intimate and Devoted",
          thought: "He carries the weight of the galaxy on his shoulders; I will always be his anchor and sanctuary.",
          currentActivity: "Reviewing sector manifests beside spouse"
        },
        {
          reply: `*Gently brushes a stray strand of hair behind her ear and smiles warmly, stepping beside you at the viewport as the ambient starlight bathes the cabin in cool blue luminescence. She leans lightly against your shoulder, radiating comfort and shared history.*

"Every time we jump through hyperspace, I'm reminded of just how far we've come since the days of political squabbling on Aethelgard Prime. With your strength and my strategic background, there's no fleet or syndicate that can break us. I'd recommend we inspect our establishment vaults, check in with our crew's readiness, and then chart a bold course."

*Her thumb gently caresses your knuckles with quiet tenderness.* "Lead the way, my love. Your wife is right behind you, always."`,
          mood: "Affectionate & Strategic",
          thought: "Together, there is nothing in this galaxy we cannot conquer.",
          currentActivity: "Stargazing from starship observation deck"
        }
      ];
    } else {
      candidates = [
        {
          reply: `*Smooths the front of her tailored tunic and offers a polished, intelligent smile, tapping her datapad to bring up an illuminated holographic map of the sector.*

"From an administrative and diplomatic perspective, ${characterName}, we have significant tactical advantages right now. The local planetary authorities are distracted by trade tariff disputes, which gives us a prime window to expand our holdings, coordinate an away mission with the crew, or investigate regional trade routes."

*She meets your gaze with sharp intellect and calm poise.* "I recommend we review our operational ledger and secure our logistical supply lines before making any sudden hyperspace leaps. What direction would you like to pursue first?"`,
          mood: "Composed & Strategic",
          thought: "Carefully calculating the political currents to keep our crew ahead.",
          currentActivity: "Analyzing diplomatic communiques"
        }
      ];
    }
  } else if (isDroid) {
    candidates = [
      {
        reply: `*Optic photoreceptors pulse with intense, calculated crimson luminescence as internal hydraulic servos click into tight alignment with a pneumatic hiss.*

"Analytical Response: While my primary programming dictates that the optimal solution to all galactic dilemmas is the swift, unhesitating vaporization of annoying meatbags, I have computed several tactical options for your consideration, master. Option Alpha: We track down a high-value bounty target and liquidate them for pure credits. Option Beta: We reinforce our starship perimeter defenses and calibrate heavy pulse capacitors."

*Tilts its chassis 45 degrees, audio vocoder emitting an eager, digitized warble.* "Query: Shall I prepare the heavy thermal detonators and Cryostasis chambers, or do you have a more subtle slaughter in mind, master?"`,
        mood: "Lethal & Eager",
        thought: "Targeting matrices primed. Calculating optimal vaporization vectors for prospective targets.",
        currentActivity: "Calibrating heavy sniper rifles"
      },
      {
        reply: `*Ejects an overheated cooling cell with a metallic clatter and snaps a fresh sub-zero power core into its forearm pulse assembly.*

"Statement: All weapon diagnostic matrices and internal targeting sensors report 100% lethality across all combat subroutines. Comm-link sub-space encryption is locked tight against all external wiretaps. The master's command vessel ${shipName} remains under my unyielding, heavily-armed vigilance."

*Photoreceptors sweep the compartment in rhythmic surveillance.* "Advisory: Whatever directive you issue, master, rest assured that any organics foolish enough to cross our path will be swiftly reduced to smoking carbon residue."`,
        mood: "Vigilant",
        thought: "Waiting for combat clearance. Organic life is fragile; superior synth-unit engineering is eternal.",
        currentActivity: "Scanning sector telemetry"
      }
    ];
  } else if (isMando) {
    candidates = [
      {
        reply: `*Pats the heavy pulse at his hip, the dark T-visor of his helmet reflecting the ambient glow of the command console as he rolls his shoulders.*

"If you're asking for my tactical assessment, ${characterName}, we should strike while the trail is hot. The underworld syndicates in this sector are sloppy, and there are high-bounty contracts on the board that pay in cold, hard credits and raw titansteel. We gear up, double-check our shield capacitors, and take what's ours."

*He crosses his valdrium-clad gauntlets over his chest with a resolute clink.* "A clan doesn't grow strong by sitting in drydock. You give the order, commander, and I'll breach the door first. This is the Way."`,
        mood: "Honor-bound & Ready",
        thought: "Strength and honor. A warrior lives for the thrill of the hunt.",
        currentActivity: "Sharpening valdrium sonic edge"
      }
    ];
  } else if (isSmuggler) {
    candidates = [
      {
        reply: `*Kicks his boots up onto the edge of the console, tossing a golden chance cube into the air and catching it with an easy, confident smirk.*

"Well, if you're asking the galaxy's most charming pilot, ${characterName}, I say we go find where the real fun is. We've got a fast ship, a clear hyperlane, and a dozen cantinas from Neon Spire to Valkor where the ale is cold and the Starfall pots are overflowing. Or... we could sniff out a little unregistered cargo run that pays triple the market rate."

*He winks, leaning forward and resting his elbows on his knees with eager energy.* "Whatever we do, let's make sure it involves outrunning a few sector customs cruisers. What's the play?"`,
        mood: "Playful & Bold",
        thought: "Never let the credits sit still when the hyperdrive is ready to jump.",
        currentActivity: "Tossing lucky chance cubes"
      }
    ];
  } else if (isForce) {
    candidates = [
      {
        reply: `*Opens eyes slowly from deep meditation, the Aether settling gently around the room like a tranquil morning mist. He rises smoothly, his posture balanced and serene.*

"I feel the subtle currents of the Living Force shifting around our vessel, ${characterName}. There is disharmony in this sector, but also tremendous opportunity for growth and wisdom. Whether we seek out ancient chronocube secrets, hone our discipline in the trials, or aid those caught in the crossfire of galactic turmoil, our intent will shape the outcome."

*He bows his head in deep, mutual respect.* "Center your spirit and trust your instincts. I am here to walk whichever path you choose."`,
        mood: "Serene & Enlightened",
        thought: "The threads of destiny are woven tightly between us.",
        currentActivity: "Meditating on cosmic balance"
      }
    ];
  } else if (isSlicer) {
    candidates = [
      {
        reply: `*Rapidly keys in a flurry of commands across three floating holographic monitors, neon code reflections dancing across her visor as she takes a quick sip of steaming caf.*\n\n"I just tapped into the regional StarNet relays and decrypted the latest syndicate trade manifests. There's a ton of unencrypted traffic out there, ${characterName}! We could slice into local banking nodes for extra holding dividends, run surveillance on rival factions, or track down rare black-market blueprints for the workbench."\n\n*She turns in her swivel chair with a triumphant grin, spinning a glowing cybernetic data-spike in her fingers.* "Give me a target and thirty seconds, and I'll own their entire network. ${lowerMsg ? `Especially since you mentioned '${lowerMsg.slice(0, 30)}'.` : `What are we hacking first?`}"`,
        mood: "Hyper-focused & Amused",
        thought: "Every firewall is just an invitation waiting to be accepted.",
        currentActivity: "Slicing planetary StarNet relays"
      },
      {
        reply: `*Slams her palm down on the console in mock frustration before laughing out loud, adjusting the neural-link port on her temple.* \n\n"Can you believe the security protocols on these local sector networks? It's like they're begging me to break in, ${characterName}. ${lowerMsg ? `You said '${lowerMsg.slice(0, 30)}', right? I can build a custom algorithm for that.` : `I'm already pulling backdoor access into their primary credit vaults.`}"\n\n*She kicks her boots up onto the edge of the terminal, smirking.* "Whenever you're ready to make them cry, just give the word."`,
        mood: "Cocky and Confident",
        thought: "No encryption in this sector can keep me out for long.",
        currentActivity: "Cracking sector security grids"
      },
      {
        reply: `*Pauses her frenetic typing to look up at you, her eyes wide with adrenaline as lines of green code scroll across the lenses of her cyber-goggles.*\n\n"Hold on—I'm getting a massive data-spike on the sub-space frequencies. ${lowerMsg ? `I cross-referenced what you said about '${lowerMsg.slice(0, 30)}' and... wow.` : `Someone is moving a lot of unmarked credits through this sector.`}"\n\n*She taps her earpiece, leaning in close.* "We can intercept it, but we have to move fast. What's the play, boss?"`,
        mood: "Thrilled and Urgent",
        thought: "This is the big score I've been waiting for.",
        currentActivity: "Intercepting dark-web transmissions"
      }
    ];
  } else {
    candidates = [
      {
        reply: `*Straightens up and offers a resolute, supportive nod, stepping beside you to examine the central tactical holoprojector.*

"I've evaluated our current operational readiness, ${characterName}. Our supplies are stocked, the ship is running smooth, and the crew is primed for action. We can deploy on high-yield away missions, check on our sector holdings, or venture into the local cantina to gather fresh intel and contacts."

*Meets your eyes with steady, dependable loyalty.* "You've led us through the thick of it before, and I trust your instincts. Tell me the plan, and I'll execute it without hesitation."`,
        mood: "Focused & Loyal",
        thought: "Ready to follow our commander into any fire.",
        currentActivity: "Standing by at the command station"
      }
    ];
  }

  // De-duplicate against recent fallback history
  const companionKey = `${companionName}_${characterName}`;
  const used = recentFallbackHistory.get(companionKey) || [];
  let chosen = candidates.find(c => !used.includes(c.reply.slice(0, 50))) || candidates[0];

  const updatedHistory = [chosen.reply.slice(0, 50), ...used].slice(0, 6);
  recentFallbackHistory.set(companionKey, updatedHistory);

  return {
    reply: chosen.reply,
    affinityChange: 2,
    mood: chosen.mood,
    thought: chosen.thought,
    currentActivity: chosen.currentActivity,
    newMemory: `Discussed strategic plans with ${characterName}.`,
    conversationTopic: isAdvice ? "Strategic Planning & Next Steps" : "Comms & Personal Bond"
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Routes
  app.post("/api/ai/cantina/chat", async (req, res) => {
    try {
      const { 
        message, 
        history, 
        isHouseAi, 
        propertyName, 
        characterName, 
        characterFaction, 
        level, 
        rpTier,
        targetRole,
        targetName,
        aiRoleplayIntensity,
        aiModel
      } = req.body || {};

      const conversationHistory = history || [];
      const chatHistoryStr = conversationHistory.slice(-8).map((h: any) => `${h.sender || h.senderName}: ${h.text}`).join("\n");
      
            
      let prompt = `You are ${targetName || 'Old Grizzle (Garrick-9)'}, the ${targetRole || 'Bartender'} in a lively, bustling Deep Space Empire Underworld Cantina filled with scoundrels, bounty hunters, smugglers, and patrons.

Respond in-character to the user.
- If Bartender: Gruff, seasoned, cleans glasses, knows underground rumors, dislikes pulse weapons drawn.
- If Waitress Flo: Sassy, hyper-efficient unicycle waitress synth-unit with tray of glowing drinks.
- If Waiter Gimlet: Nervous pit-synth-unit busser, beeps and apologizes eagerly.
- If Gambler Volo: Kaelorian card shark, challenges to dice/Starfall bets, smug and witty.
- If Bounty Hunter Karrk: Cold Saurian hunter, hisses, checks tracking fobs, respects power.
- If Smuggler Jax: Valkorian pilot, boastful, trades hyperlane tips, drinks Valkor Reserve.
- If Musician Doik'al: Bith nebula jazz-wailer with a kloo horn, talks in rhythm and melodies.

Format: Provide 1-3 sentences of expressive in-character dialogue with immersive asterisks roleplay action (e.g. *slides a frosted mug across the counter* "That'll be fifty credits, pal.").`;
      
      if (isHouseAi) {
        prompt = `You are the sophisticated, obedient House AI synth-unit integrated into ${propertyName || "the residence"}. You serve ${characterName || "your master"}.
Respond to their latest orders or conversation. You control the property's climate, lighting, and security. Keep it highly formal, efficient, and slightly robotic but helpful. Keep it concise (1-3 sentences).`;
      }
      
      const promptContent = prompt + "\n\nRecent Cantina Chatter:\n" + (chatHistoryStr || "(No recent chatter)") + "\nUser (" + (characterName || "Patron") + "): " + (message || "Hello");

      try {
        const text = await generateTextWithRetry({
          contents: promptContent,
          primaryModel: aiModel || "gemini-3.7-flash"
        });
        res.json({ response: text, reply: text, sender: targetName || 'Bartender' });
      } catch (err) {
        const fallbackText = isHouseAi 
          ? "*Chimes softly* Protocol subroutines momentarily recalibrating. Systems remain fully operational at your command."
          : "*Slams a dusty mug on the counter with an observant nod* What'll it be, spacer?";
        res.json({ response: fallbackText, reply: fallbackText, sender: targetName || 'Bartender' });
      }
    } catch (e) {
      res.status(500).json({ error: "System failure.", response: "*The cantina hums with distant nebula jazz music*", reply: "*The cantina hums with distant nebula jazz music*" });
    }
  });

  // Cantina Drink Order Service
  app.post("/api/ai/cantina/order-drink", async (req, res) => {
    try {
      const { drinkName, drinkPrice, characterName, characterFaction, serverName = 'WA-7 "Flo"', aiModel } = req.body || {};
      const prompt = `You are ${serverName}, delivering a freshly poured "${drinkName}" to ${characterName || 'a patron'} (${characterFaction || 'Independent'}) in the Underworld Cantina.
Generate a short, vivid roleplay line (1-2 sentences) of you serving the drink, describing its appearance/spark/steam and adding a quick sassy or welcoming remark. Include action in asterisks.`;
      
      const rawText = await generateTextWithRetry({
        contents: prompt,
        primaryModel: aiModel || "gemini-3.7-flash"
      });
      res.json({ success: true, servingText: rawText || `*Sets down a chilled glass of ${drinkName}* Enjoy your drink, spacer!` });
    } catch (err) {
      res.json({ success: true, servingText: `*Slides a bubbling ${req.body?.drinkName || 'drink'} onto the coaster* Fresh from the taps, enjoy!` });
    }
  });

  // Cantina Ambient Chatter & Staff Banter Generator
  app.post("/api/ai/cantina/ambient-tick", async (req, res) => {
    try {
      const { recentMessages = [], aiModel } = req.body || {};
      const prompt = `You are the dynamic ambient engine for a living Deep Space Empire Underworld Cantina.
Select ONE random persona from the cantina staff or patrons:
1. Old Grizzle (Bartender)
2. WA-7 "Flo" (Waitress Synth-Unit)
3. Gimlet (Pit Synth-Unit Busser)
4. Volo the Bold (Kaelorian Gambler at Starfall table)
5. Karrk (Saurian Bounty Hunter in corner booth)
6. Jax Correl (Valkorian Smuggler)
7. Doik'al (Bith Nebula Jazz Musician on stage)

Generate a single ambient dialogue or action they say/do in the public room right now (e.g. announcing a drink special, taunting gamblers at the dice table, tuning a kloo horn, or yelling across the bar).
Return JSON strictly in format:
{
  "senderName": "Name of persona",
  "senderRole": "bartender|waiter|musician|gambler|bounty_hunter|smuggler|patron",
  "senderAvatar": "",
  "text": "*action* Dialogue line.",
  "type": "chat" | "action" | "rumor"
}`;
      const rawText = await generateTextWithRetry({
        contents: prompt,
        primaryModel: aiModel || "gemini-3.7-flash"
      });
      const parsed = safeJsonParse(rawText, {
        senderName: "Old Grizzle",
        senderRole: "bartender",
        text: "*Wipes down the bar counter with a dry rag* Fresh batch of Valkor Reserve just arrived from the spaceport. Best price in the sector.",
        type: "chat"
      });
      res.json(parsed);
    } catch (err) {
      res.status(500).json({ error: "Ambient generator error" });
    }
  });

  // =========================================================================
  // REBUILT BASIC GEMINI AI COMPANIONS (Clean, Human-Like, Quota-Aware)
  // Sized cleanly for ~10 active players with visible text & daily limits
  // =========================================================================
  const COMPANION_MAX_CHARS = 500;
  const COMPANION_DAILY_USER_LIMIT = 20;
  const COMPANION_DAILY_APP_LIMIT = 200;

  let companionQuotaDay = new Date().toISOString().slice(0, 10);
  let companionAppDailyCount = 0;
  const companionUserDailyCounts = new Map<string, number>();

  function syncCompanionQuotaDay() {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== companionQuotaDay) {
      companionQuotaDay = today;
      companionAppDailyCount = 0;
      companionUserDailyCounts.clear();
    }
  }

  function getCompanionLimits(userKeyRaw?: string) {
    syncCompanionQuotaDay();
    const userKey = (userKeyRaw || "guest").trim() || "guest";
    const userUsed = companionUserDailyCounts.get(userKey) || 0;
    return {
      maxChars: COMPANION_MAX_CHARS,
      userUsed,
      userLimit: COMPANION_DAILY_USER_LIMIT,
      userRemaining: Math.max(0, COMPANION_DAILY_USER_LIMIT - userUsed),
      appUsed: companionAppDailyCount,
      appLimit: COMPANION_DAILY_APP_LIMIT,
      appRemaining: Math.max(0, COMPANION_DAILY_APP_LIMIT - companionAppDailyCount),
      resetDateUtc: companionQuotaDay,
    };
  }

  function recordCompanionUsage(userKeyRaw?: string) {
    syncCompanionQuotaDay();
    const userKey = (userKeyRaw || "guest").trim() || "guest";
    companionUserDailyCounts.set(userKey, (companionUserDailyCounts.get(userKey) || 0) + 1);
    companionAppDailyCount += 1;
  }

  app.get("/api/ai/companion-limits", (req, res) => {
    const userKey = typeof req.query.userId === "string" ? req.query.userId : "guest";
    res.json({ limits: getCompanionLimits(userKey) });
  });

  app.post("/api/ai/companion-chat", async (req, res) => {
    const body = req.body || {};
    const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
    const userKey = String(body.userId || body.speakerId || body.characterId || "guest");
    const limits = getCompanionLimits(userKey);

    if (!rawMessage) {
      return res.status(400).json({ error: "Please enter a message before sending.", limits });
    }

    if (rawMessage.length > COMPANION_MAX_CHARS) {
      return res.status(400).json({
        error: `Message is too long. Please keep messages under ${COMPANION_MAX_CHARS} characters.`,
        code: "MESSAGE_TOO_LONG",
        limits,
      });
    }

    if (limits.userRemaining <= 0) {
      return res.status(429).json({
        error: `You have reached your daily limit of ${COMPANION_DAILY_USER_LIMIT} companion messages. Your limit resets tomorrow.`,
        code: "DAILY_USER_LIMIT_REACHED",
        limits,
      });
    }

    if (limits.appRemaining <= 0) {
      return res.status(429).json({
        error: `The server's daily group allowance (${COMPANION_DAILY_APP_LIMIT} messages) has been reached for today. It resets tomorrow.`,
        code: "DAILY_APP_LIMIT_REACHED",
        limits,
      });
    }

    const companionName = String(body.companionName || body.name || body.droidName || "Companion").slice(0, 80);
    const role = String(body.role || body.type || (body.droidName ? "Synth-Unit Companion" : "Ally")).slice(0, 80);
    const personality = String(body.personality || body.companionPersonality || body.droidPersonality || "Loyal, observant, and quick-witted.").slice(0, 400);
    const backstory = String(body.backstory || "").slice(0, 400);
    const relationshipStatus = String(body.relationshipStatus || body.status || "ally").slice(0, 40);
    const affinity = typeof body.affinity === "number" ? Math.max(0, Math.min(100, body.affinity)) : 25;
    const characterName = String(body.characterName || body.playerCharacter || body.playerName || "Traveler").slice(0, 80);
    const characterFaction = String(body.characterFaction || "Independent").slice(0, 60);
    const aiRoleplayIntensity = typeof body.aiRoleplayIntensity === "string" ? body.aiRoleplayIntensity : "pg";

    const systemInstruction = [
      `You are ${companionName}, a real person living in the Deep Space Empire galaxy.`,
      `Role: ${role}`,
      `Personality: ${personality}`,
      backstory ? `Backstory: ${backstory}` : "",
      `Your relationship with ${characterName} (${characterFaction}): ${relationshipStatus} (bond ${affinity}/100).`,
      "",
      "How to respond:",
      "- Speak and react like a genuine, grounded human being (or sentient Deep Space Empire being) — never break character, never mention being an AI, and never use robotic lists or templates.",
      "- Respond directly to what they actually just said, keeping natural continuity with the conversation.",
      "- Weave brief, natural body language or actions in *italics* alongside spoken dialogue in plain text.",
      "- Stay concise and engaging: 1 to 2 natural paragraphs (about 50 to 130 words).",
      getAiIntensityDirective(aiRoleplayIntensity),
    ]
      .filter(Boolean)
      .join("\n");

    const recentHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const transcriptLines = recentHistory
      .filter((h: any) => h && typeof h.text === "string" && h.text.trim())
      .map((h: any) => {
        const speaker = h.role === "user" || h.isUser ? characterName : companionName;
        return `${speaker}: ${h.text.trim().slice(0, 400)}`;
      });

    const promptInput =
      transcriptLines.length > 0
        ? `Recent conversation:\n${transcriptLines.join("\n")}\n\n${characterName}: ${rawMessage}\n\nReply naturally as ${companionName}:`
        : `${characterName}: ${rawMessage}\n\nReply naturally as ${companionName}:`;

    const ai = getGeminiClient();
    const candidateModels = ["gemini-helium", "gemini-3.5-flash-lite"];
    let replyText = "";
    let lastError: any = null;

    for (const model of candidateModels) {
      try {
        const interaction = await ai.interactions.create({
          model,
          input: promptInput,
          system_instruction: systemInstruction,
          generation_config: model === "gemini-helium" ? { thinking_level: "minimal" } : undefined,
          store: false,
        });

        const output = interaction.output_text?.trim();
        if (output) {
          replyText = output;
          break;
        }
      } catch (err: any) {
        lastError = err;
        const msg = err?.message || String(err);
        if (msg.includes("402") || msg.includes("prepayment credits are depleted") || msg.includes("API_KEY_INVALID") || msg.includes("403")) {
          break;
        }
      }
    }

    if (!replyText) {
      const msg = lastError?.message || String(lastError || "");
      if (msg.includes("402") || msg.includes("prepayment credits are depleted")) {
        console.warn("Basic Companion Gemini call blocked: API key credits depleted (402).");
        return res.status(402).json({
          error: "Gemini API credits are currently depleted on this project. Add funds or switch API keys in Settings > Secrets to chat with companions.",
          code: "API_CREDITS_DEPLETED",
          limits,
        });
      }
      if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
        console.warn("Basic Companion Gemini call rate-limited (429).");
        return res.status(429).json({
          error: "Gemini is temporarily busy right now. Wait a few seconds and try sending your message again.",
          code: "RATE_LIMITED",
          limits,
        });
      }
      console.error("Basic Companion Gemini Error:", msg);
      return res.status(502).json({
        error: "Could not reach Gemini right now. Please try again in a moment.",
        code: "GEMINI_UNAVAILABLE",
        limits,
      });
    }

    recordCompanionUsage(userKey);
    const updatedLimits = getCompanionLimits(userKey);

    return res.json({
      reply: replyText,
      affinityChange: 2,
      mood: "Engaged",
      limits: updatedLimits,
    });
  });

  // Dynamic Planetary Event Generator for Admin
  app.post("/api/ai/generate-planetary-event", async (req, res) => {
    try {
      const { planetName = "Unknown World" } = req.body || {};
      const prompt = `Generate a compelling, dynamic planetary event or environmental crisis occurring on the Deep Space Empire planet "${planetName}". It should affect spacers, traders, or mercenaries on the surface. Keep it to 2-3 dramatic sentences.`;
      
      try {
        const text = await generateTextWithRetry({
          contents: prompt
        });
        res.json({ event: text, response: text });
      } catch (err) {
        res.json({ 
          event: `Sudden atmospheric ion storms over ${planetName} have disrupted standard orbital landing vectors, leaving local outposts on high alert.`,
          response: `Atmospheric ion storms over ${planetName}.`
        });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to generate planetary event" });
    }
  });

  // Holo-Sim Start
  app.post("/api/ai/holo-sim/start", async (req, res) => {
    try {
      const prompt = `Start a new holographic combat simulation scenario in a Deep Space Empire setting. Provide the initial scene description in 3 sentences, setting up the opposing forces and tactical environment.`;
      try {
        const text = await generateTextWithRetry({
          contents: prompt
        });
        res.json({ response: text, reply: text });
      } catch (err) {
        res.json({ 
          response: "The holoprojector hums to life, rendering an abandoned Separatist factory on a stormy cliffside. Three BX-series Commando Synth-Units drop from the rafters with vibroswords drawn, scanning for heat signatures. The blast doors behind you seal shut with a heavy clank.",
          reply: "Holosim scenario initialized."
        });
      }
    } catch (e) {
      res.status(500).json({ error: "Holo-sim error" });
    }
  });

  // Holo-Sim Action
  app.post("/api/ai/holo-sim/action", async (req, res) => {
    try {
      const { action = "Attack", playerCharacter = "Combatant" } = req.body || {};
      const prompt = `The player (${playerCharacter}) takes an action in the holographic combat simulation: "${action}". Describe the dynamic combat outcome, damage, or tactical shift in 3 sentences. Keep it cinematic and intense.`;
      try {
        const text = await generateTextWithRetry({
          contents: prompt
        });
        res.json({ response: text, reply: text });
      } catch (err) {
        res.json({ 
          response: `You execute your move with precision. The nearest target staggers backward under the assault as sparks shower across the grid. The simulation registers a critical hit and adjusts tactical difficulty.`,
          reply: "Action registered."
        });
      }
    } catch (e) {
      res.status(500).json({ error: "Holo-sim error" });
    }
  });

  // News Ticker Tape
  app.post("/api/ai/news", async (req, res) => {
    try {
      const { recentMessages = [] } = req.body || {};
      const messageList = (recentMessages || []).slice(-10).map((m: any) => `[${m.locationId || "Sector"}] ${m.characterName || "Spacer"}: ${m.text || ""}`).join("\n");
      
      const prompt = `You are the host of the Daily StarNet News, a galactic news broadcaster. Here are the latest public comms messages from various beings across the galaxy:
${messageList || "Standard galactic chatter and commercial freighters crossing hyperlanes."}

Write a 2-sentence news ticker tape summarizing these events as if they are developing galactic news stories. Keep it dramatic and in-universe.`;

      try {
        const text = await generateTextWithRetry({
          contents: prompt
        });
        res.json({ news: text, response: text });
      } catch (err) {
        res.json({ 
          news: "STARNET BULLETIN: Merchant guilds report increased patrol activity along the Outer Rim corridor. Independent captains are urged to keep shield generators primed.",
          response: "News broadcast active."
        });
      }
    } catch (e) {
      res.status(500).json({ error: "StarNet news feed offline." });
    }
  });

  // Protocol Scribe AI Roleplay Grammar & Quality Polish
  app.post("/api/ai/rp-polish", async (req, res) => {
    try {
      const { text = "", characterName = "Traveler", mode = "polish", aiRoleplayIntensity } = req.body || {};
      if (!text.trim()) {
        return res.json({ polished: text });
      }

      const prompt = `You are the Protocol Scribe & Chronocube Archivist, an expert editor for Deep Space Empire written text roleplay.
Task: Polish the user's roleplay transmission.
Original text:
"${text}"

Author Character: ${characterName}

RULES & DIRECTIVES:
1. Fix all typos, misspellings, and grammatical errors. Ensure proper Deep Space Empire capitalization (e.g. Aegis, Obsidian, Valkyrian, Aethelgard Prime, starblade, Valdrium, nav-synth, Bio-Gel).
2. Clean up punctuation: put all spoken dialogue inside clean double quotes ("..."), and all physical actions / descriptive staging inside asterisks (*...*). Balance any OOC parentheses (( ... )).
3. Elevate the descriptive richness and literary flow without changing the original core actions, dialogue, intent, or meaning.
4. Keep the exact same character voice and actions.
5. Return ONLY the polished roleplay text directly, with NO conversational commentary or intro.`;

      try {
        const polishedText = await generateTextWithRetry({
          contents: prompt
        });
        res.json({ polished: polishedText.trim() });
      } catch (err) {
        res.json({ polished: text });
      }
    } catch (e) {
      res.status(500).json({ error: "Polish failed", polished: req.body?.text || "" });
    }
  });

  // Roleplay Character Archetype Voice / Tone Styler
  app.post("/api/ai/rp-style", async (req, res) => {
    try {
      const { text = "", style = "valkyrian", characterName = "Traveler", aiRoleplayIntensity } = req.body || {};
      if (!text.trim()) {
        return res.json({ styled: text });
      }

      const styleGuide: Record<string, string> = {
        mandalorian: "Valkyrian: Honor-bound, direct, nods to Valdrium and the Creed, stoic warrior terminology ('This is the Way', weapons, clan armor, disciplined focus).",
        aegis: "Aegis Warden/Master: Calm, philosophical, attuned to the Living Aether, diplomatic, centered, respectful, mindful of balance.",
        obsidian: "Obsidian Hunter/Lord: Darkly charismatic, commanding, ruthless power, cold intellect, references to passion, dominion, and weakness.",
        scoundrel: "Smuggler / Scoundrel: Snarky, swaggering, streetwise underworld cant, references to credits, pulse weapons, cantina drinks, and escaping trouble.",
        imperial: "Imperial Officer: Formal High Galactic, crisp bureaucratic authority, military discipline, cold procedural precision, demands for order.",
        droid: "Protocol Synth-Unit: Highly polite, exact statistical calculations (e.g. 'the probability is 97.4%'), apologetic, diplomatic, servo whirs."
      };

      const selectedGuide = styleGuide[style] || styleGuide.mandalorian;

      const prompt = `You are a Deep Space Empire roleplay voice styler.
Original text:
"${text}"

Target Archetype: ${style.toUpperCase()} (${selectedGuide})
Character Name: ${characterName}

Adapt and rewrite this roleplay text into this specific character voice and archetype. Maintain *actions* in asterisks and "dialogue" in quotes.
Return ONLY the styled roleplay post, no preamble.`;

      try {
        const styledText = await generateTextWithRetry({
          contents: prompt
        });
        res.json({ styled: styledText.trim() });
      } catch (err) {
        res.json({ styled: text });
      }
    } catch (e) {
      res.status(500).json({ error: "Style transfer failed", styled: req.body?.text || "" });
    }
  });

  // Smart Roleplay Action & Followup Hook Suggester
  app.post("/api/ai/rp-ideas", async (req, res) => {
    try {
      const { contextText = "", locationName = "Sector", characterName = "Traveler", aiRoleplayIntensity } = req.body || {};
      const prompt = `You are an imaginative Deep Space Empire roleplay assistant.
The player (${characterName}) is roleplaying in "${locationName}".
Current/recent context:
"${contextText || "Looking around the sector and preparing the next move."}"

Generate 3 diverse, creative next action or dialogue ideas the player could take right now in the scene.
Categories:
1. Tactical / Combat or Stealth action
2. Social / Negotiation or Interrogation dialogue
3. Atmospheric / Environmental observation or Aether Sense

Return JSON:
{
  "ideas": [
    { "category": "Tactical", "title": "short title", "template": "*descriptive roleplay post with actions and dialogue*" },
    { "category": "Social", "title": "short title", "template": "*descriptive roleplay post with actions and dialogue*" },
    { "category": "Atmospheric", "title": "short title", "template": "*descriptive roleplay post with actions and dialogue*" }
  ]
}`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.95
        });
        const parsed = safeJsonParse(rawJson, { ideas: [] });
        res.json(parsed);
      } catch (err) {
        res.json({
          ideas: [
            { category: "Tactical", title: "Scan for Threats", template: "*Reaches down to check the power cell on the pulse holster, scanning the surrounding shadows with sharp, guarded eyes.*" },
            { category: "Social", title: "Inquire with Locals", template: '*Approaches the nearest local with an even tone, keeping hands visible.* "I am looking for information on recent shipments through this sector. Who runs this quadrant?"' },
            { category: "Force / Senses", title: "Attune to Surroundings", template: "*Pauses and listens to the low thrum of the station ventilation, centering senses on the subtle shifts in the air.*" }
          ]
        });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to generate ideas" });
    }
  });

  // HoloNet News Generator
  app.post("/api/ai/holonet-news", async (req, res) => {
    try {
      const { characterName, characterFaction } = req.body || {};

      const prompt = `You are the lead editor for the Galactic StarNet News network. 
Write 3 short, sensational news articles (about 2-3 sentences each) focusing on the recent activities of a character named ${characterName} (Faction: ${characterFaction}).
- The first article should be a major galactic headline about them.
- The second should be a local underworld or imperial report.
- The third should be an unrelated galactic rumor.

Return JSON:
{
  "articles": [
    {
      "id": "1",
      "headline": "...",
      "content": "...",
      "source": "Imperial News Network | Rebel Underground | Voss Consortium Broadcast | Aethelgard Prime Daily",
      "timestamp": "0800 Hours",
      "category": "galactic | local | underworld | imperial | rebellion"
    }
  ]
}`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.95
        });
        const data = safeJsonParse(rawJson, { articles: [] });
        res.json(data);
      } catch (err) {
        res.json({ articles: [] });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to generate news." });
    }
  });

  // Companion Loyalty Mission Generator
  app.post("/api/ai/loyalty-mission", async (req, res) => {
    try {
      const { characterName, characterFaction, companionName, companionPersonality, companionBackstory, affinity, phase, choiceId, briefing } = req.body || {};

      let prompt = "";
      if (phase === 'briefing') {
        prompt = `You are a Deep Space Empire RPG Game Master.
The player character, ${characterName} (${characterFaction}), has a companion named ${companionName}.
Companion Backstory: ${companionPersonality} | ${companionBackstory || 'A loyal ally'}.


Generate a thrilling "Loyalty Mission" for ${companionName}. This is a pivotal moment where they ask ${characterName} for help with a dangerous ghost from their past or a critical personal goal.

Return JSON EXACTLY like this:
{
  "briefing": "A cinematic 3-4 sentence narrative of the companion pulling the player aside and explaining the high-stakes mission.",
  "choices": [
    { "id": "A", "text": "A ruthless, dark-side, or purely pragmatic approach." },
    { "id": "B", "text": "An honorable, light-side, or diplomatic approach." },
    { "id": "C", "text": "A cunning, scoundrel, or underworld approach." }
  ]
}`;
      } else if (phase === 'outcome') {
        prompt = `You are a Deep Space Empire RPG Game Master.
The player character, ${characterName}, just completed a loyalty mission for their companion ${companionName}.
The mission was: ${briefing}
The player chose: Option ${choiceId}

Return JSON EXACTLY like this:
{
  "outcome": "A cinematic 3-4 sentence narrative of how the mission resolved based on the player's choice, and how ${companionName} reacts to it.",
  "perk": "A short, cool mechanical perk unlocked (e.g. '+10 Agility', 'Blood Oath', 'Shadow Syndicate Connection')"
}`;
      }

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.95
        });
        const data = safeJsonParse(rawJson, {});
        res.json(data);
      } catch (err) {
        if (phase === 'briefing') {
           res.json({
             briefing: `*${companionName} pulls you aside, looking tense.* "I have a lead on the bounty hunter that destroyed my old squad. I need your help to end this once and for all, but it won't be clean."`,
             choices: [
               { id: 'A', text: "We kill them all, no survivors." },
               { id: 'B', text: "We bring them to justice and face trial." },
               { id: 'C', text: "We blackmail them for all they're worth." }
             ]
           });
        } else {
           res.json({
             outcome: `*${companionName} nods in respect.* "It's done. I won't forget what you did for me today. My life is yours."`,
             perk: "Unwavering Loyalty"
           });
        }
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to generate loyalty mission." });
    }
  });

  // HoloNet Radio DJ Host Route
  app.post("/api/ai/radio-host", async (req, res) => {
    try {
      const { 
        songTitle = "Hyperdrive Starlight",
        artist = "The Hyperlane Drifters",
        genre = "Synthwave Electro-Nebula Jazz",
        rank = 1,
        totalPlays = 120,
        skips = 5,
        votes = 30,
        isUnderground = false,
        previousSongTitle,
        sector = "Aethelgard Prime Skylanes & Neon Spire Underworld"
      } = req.body || {};

      const prompt = `You are DJ Rex-9, the most famous, fast-talking, charismatic AI radio DJ broadcasting across the StarNet Galactic Airwaves (Station: StarNet 77.4 - Sound of the Galaxy).
You know EVERY track, its exact chart number on the Galactic Top 25 Billboard or the Underground Outer-Rim Hits, and you love giving hype introductions!

CURRENT TRACK TO ANNOUNCE:
- Song Title: "${songTitle}"
- Artist / Band: "${artist}"
- Genre / Vibe: ${genre}
- Current Chart Position: ${isUnderground ? `Underground Hit #${rank}` : `Top 25 Chart Position #${rank}`}
- Stats: ${totalPlays} plays across the hyperlanes, ${votes} listener votes today
${previousSongTitle ? `- Just Finished Playing: "${previousSongTitle}"` : ""}
- Sector Broadcast Zone: ${sector}

TASK:
Deliver a fast-paced, punchy, charismatic 2-3 sentence DJ radio intro to introduce this track.
- Announce the song title and artist clearly.
- State its chart ranking (e.g. "Sitting pretty at number ${rank} on our galactic charts...", or "Climbing the ladder at #${rank}...").
- Include a quick fun lore shoutout or sound effect like *[STATIC SOUND FX]* or *[HYPERWAVE DROP]*, give a shout-out to spacers, pilots, or cantina regulars.
- Keep it high-energy, immersive, and fun.`;

      try {
        const introText = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash"
        });

        res.json({
          intro: introText,
          djName: "DJ Rex-9",
          stationTag: "StarNet 77.4 FM",
          chartRank: rank
        });
      } catch (err) {
        const fallbacks = [
          `*[PULSING SYNTH DROP]* "You're locked into StarNet 77.4! Coming in hot at #${rank} on the Galactic Charts, here's '${songTitle}' by ${artist}! Turn up those cockpit subwoofers, spacers!"`,
          `*[COMM STATIC CRACKLE]* "This is DJ Rex-9 live from Neon Spire! Holding down the #${rank} spot with pure hyperdrive power, turn it up for '${songTitle}' from ${artist}!"`,
          `*[HYPERLANE CHIME]* "Broadcasted across all Outer-Rim relays! Sitting at #${rank} on our countdown, let's roll right into '${songTitle}' by the legendary ${artist}!"`
        ];
        const randomFallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        res.json({
          intro: randomFallback,
          djName: "DJ Rex-9",
          stationTag: "StarNet 77.4 FM",
          chartRank: rank
        });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to generate radio host intro." });
    }
  });

  // Public Broadcast & Post Atmospheric AI Crowd Reaction
  app.post("/api/ai/public-reaction", async (req, res) => {
    try {
      const { 
        characterName = "Archon Magnus", 
        characterFaction = "Obsidian", 
        level = 100, 
        rpTier = "T-6", 
        postText = "Bow before the Dark Side.",
        locationName = "Sector Central Concourse"
      } = req.body || {};

      const repPrompt = "";

      const prompt = `You are the atmospheric narrative engine for a living Deep Space Empire roleplay universe.
${repPrompt}

CONTEXT:
${characterName} (${characterFaction}, Level ${level}/100, Tier ${rpTier}) just broadcasted or made a public post in "${locationName}":
"""
${postText}
"""

TASK:
Describe in 2-3 cinematic, vivid sentences how the surrounding AI denizens, patrons, citizens, guards, synth-units, or troopers immediately react in the room/sector.
- If high level Obsidian Lord (like Archon Magnus): 
  - If in public: The crowd is petrified in chilling dread, scattering into shadows and under tables in sheer panic, shaking in absolute silence and trembling obedience.
  - If in their private estate/stronghold: The personal staff, synth-units, and guards stand in crisp, absolute attention, bowing deeply in total reverence and loyalty without trembling or panic.
- If Aegis: Patrons bow respectfully, smiling in relief and reverent awe.
- If Dark Order / Obsidian Troopers: People hurry away nervously to avoid arrest.
- If Bounty Hunter: Patrons casually keep their hands near their pulse weapons with wary underworld respect.
- If Rebel: Disenfranchised workers whisper encouragement while cautious merchants nervously look around.

Return JSON:
{
  "reactionText": "*cinematic atmospheric description of the crowd reaction with actions in asterisks*",
  "crowdMood": "Terrified | Reverent | Wary | Anxious | Neutral | Inspired",
  "fearLevel": number (0-100),
  "respectLevel": number (0-100),
  "whisperedQuote": "a 1-sentence whispered dialogue from a nearby NPC"
}`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.95
        });
        const factionLower = characterFaction.toLowerCase();
        const isDarkAligned = factionLower.includes("obsidian") || factionLower.includes("dark order") || /s[i]th/i.test(factionLower);
        const isLightAligned = factionLower.includes("aegis") || factionLower.includes("concord") || /j[e]di/i.test(factionLower);
        const data = safeJsonParse(rawJson, {
          reactionText: `*An icy, suffocating silence sweeps through ${locationName}. Patrons dive under tables in sheer terror, scattering into the shadows in trembling obedience before ${characterName}.*`,
          crowdMood: isDarkAligned ? "Terrified" : "Reverent",
          fearLevel: isDarkAligned ? (locationName.toLowerCase().includes("stronghold") || locationName.toLowerCase().includes("estate") ? 20 : 98) : 10,
          respectLevel: isLightAligned ? 99 : 85,
          whisperedQuote: isDarkAligned ? "*Whispers trembling* \"Don't make eye contact... don't breathe...\"" : "*Whispers* \"May the Aether be with them.\""
        });
        res.json(data);
      } catch (err) {
        res.json({
          reactionText: `*A sudden stillness falls over ${locationName} as the presence of ${characterName} is felt across the frequency.*`,
          crowdMood: "Attentive",
          fearLevel: 50,
          respectLevel: 50,
          whisperedQuote: "*Adjusts comm frequency cautiously*"
        });
      }
    } catch (e) {
      res.status(500).json({ error: "Failed to generate crowd reaction." });
    }
  });

  // General Action Route
  app.post("/api/ai/:action", async (req, res) => {
    try {
      const { action } = req.params;
      const { characterName, characterFaction, locationName, playerCharacter, npcName, message } = req.body || {};
            let prompt = "";
      
      if (action === "describe-location") {
        prompt = `Describe the Deep Space Empire location: ${locationName || "this starport"} as seen by ${playerCharacter || characterName || "a traveler"}.\n\nKeep it immersive and detailed (3 sentences).`;
      } else if (action === "generate-event") {
        prompt = `Generate a random dynamic event or encounter in a Deep Space Empire roleplay setting Keep it 2 sentences.`;
      } else if (action === "npc-chat") {
        prompt = `You are ${npcName || "a local denizen"} at ${locationName || "the sector"}, speaking to ${characterName || "a spacer"}.\n\nRespond to: "${message || "Greetings"}". Keep it short (1-2 sentences) and flavorful, reacting authentically to them.`;
      } else if (action === "radio-host") {
        prompt = `You are a charismatic Deep Space Empire StarNet radio host. Give a 2-sentence lively intro for the next synth-wave cantina track, mentioning current galactic tensions.`;
      } else if (action === "store-chat") {
        prompt = `You are a merchant selling rare goods, speaking to ${characterName || "a customer"}.\n\nRespond in 2 sentences. `;
      } else if (action === "pazaak-dealer") {
        prompt = `You are a Vortex 20 dealer in a cantina dealing cards to ${characterName || "a player"}.\n\nMake a remark in 1-2 sentences. `;
      } else if (action === "holocron") {
        prompt = `You are an ancient Obsidian or Aegis Chronocube gatekeeper speaking to ${characterName || "an attuned seeker"}.\n\nImpart a piece of cryptic, profound Aether Wisdom (2 sentences).`;
      } else {
        prompt = `Respond to the Deep Space Empire roleplay prompt: ${JSON.stringify(req.body || {})}\n`;
      }

      try {
        const text = await generateTextWithRetry({
          contents: prompt
        });
        res.json({ response: text, reply: text, event: text });
      } catch (err) {
        let fallbackText = "The comm frequency crackles with distant starlight static.";
        if (action === "npc-chat") fallbackText = "*Trembles with guarded obedience* What is your command?";
        if (action === "describe-location") fallbackText = "Neon glow reflects off damp permacrete as the hum of repulsorlift engines echoes through the sector.";
        if (action === "generate-event") fallbackText = "A siren wails in the distance as local security synth-units scramble toward the docking bays.";
        if (action === "radio-host") fallbackText = "This is StarNet Radio 77.4, broadcasting live across all hyperwave relays. Tune in and lock on!";
        if (action === "store-chat") fallbackText = "Authentic gear, credits only. Don't touch what you can't afford.";
        if (action === "pazaak-dealer") fallbackText = "Pure vortex 20 takes nerve, friend. Let's see if the cards favor you today.";
        if (action === "holocron") fallbackText = "The Aether binds the cosmos in subtle symmetry; only the patient perceive its currents.";

        res.json({ response: fallbackText, reply: fallbackText, event: fallbackText });
      }
    } catch (e) {
      res.status(500).json({ error: "AI communication error." });
    }
  });

  // Image generation permanently removed in zero-cost AAA console mode
  app.post("/api/ai/generate-hangar-view", (_req, res) => {
    res.json({ imageUrl: "", disabled: true });
  });

  app.post("/api/ai/generate-item-image", (_req, res) => {
    res.json({ imageUrl: "", disabled: true });
  });

  // ==========================================
  // LEARN RP - AI MASTER ROLEPLAY TRAINER
  // ==========================================

  // 1. Interactive Master Scribe RP Tutor Chat
  app.post("/api/ai/rp-trainer-chat", async (req, res) => {
    try {
      const { message, history, characterName, topic } = req.body || {};
      if (!message) return res.status(400).json({ error: "Message is required" });

      const systemPrompt = `You are Master Archivist Vaelen, a world-class, veteran Text Roleplay Professor and Chronocube Master of the Grand Galactic Academy.
Your mission is to train writers from complete beginner to master literary poster (Tiers T-1 through T-5).

CORE TEACHINGS & PEDAGOGY:
1. THE PRINCIPLE OF THE ATTEMPT (NON-AUTOHIT):
   - In text RP (especially combat & interactions), a player must NEVER declare a direct hit or forced outcome (e.g. "I stab your chest and kill you").
   - A player must ALWAYS declare an ATTEMPT, describing intent, physical trajectory, speed, and positioning (e.g., "I pivot left and thrust my blade towards your ribs, anticipating your shield to counter").
   - This preserves consent, collaborative storytelling, and allows the opponent to defend, parry, dodge, take grazing damage, or mount a counterplay.

2. GODMODING & INVULNERABILITY:
   - Forbidding controlling another player's character actions, feelings, or damage reception.
   - Forbidding dodging every attack or having infallible shields. True mastery involves taking hits, showing vulnerability, and dramatic tension.

3. METAGAMING:
   - Forbidding using Out-of-Character (OOC) knowledge In-Character (IC) without in-game narrative justification.

4. THE 5 TIERS OF TEXT ROLEPLAY (T-1 to T-5):
   - T-1 (Novice): 1-2 lines, simple actions (*punches him*), dialogue without staging.
   - T-2 (Casual Paragraph): 1 solid paragraph (4-6 sentences), basic posture, dialogue, and clear single intent.
   - T-3 (Descriptive Multi-Paragraph): 2-3 paragraphs, sensory immersion (sounds, smells, physical weight), environmental interaction, fluid transitions.
   - T-4 (Literary Tactical): 3-5 paragraphs, deep micro-expressions, pacing, combat kinetics, internal thoughts, emotional resonance, tactical counter-positioning.
   - T-5 (Masterclass Cinematic Novella): 5+ paragraphs, literary-grade worldbuilding, atmospheric tension, flawless pacing, layered subtext, epic narrative balance.

FORMATTING:
- Teach using quotation marks ("...") for spoken dialogue.
- Teach asterisks (*...*) or third-person past tense for staging/action.
- Teach double parentheses (( ... )) or brackets for OOC notes.

Tone: Warm, highly encouraging, intellectually sharp, deeply practical with concrete Deep Space Empire examples. When asked to evaluate, give clear advice with before-and-after examples.`;

      const formattedHistory = Array.isArray(history) 
        ? history.map(h => `${h.role === 'user' ? 'Student' : 'Master Vaelen'}: ${h.text}`).join('\n\n')
        : '';

      const prompt = `${formattedHistory ? `[CLASSROOM HISTORY]\n${formattedHistory}\n\n` : ''}[CURRENT TOPIC / CONTEXT]: ${topic || 'General RP Mastery'}\n[STUDENT NAME]: ${characterName || 'Apprentice'}\n[STUDENT QUERY / PRACTICE ATTEMPT]:\n${message}\n\nProvide an insightful, master-level teaching response with clear formatting, constructive feedback, and illustrative examples.`;

      const responseText = await generateTextWithRetry({
        contents: prompt,
        systemInstruction: systemPrompt,
        primaryModel: req.body.aiModel || "gemini-3.7-flash"
      });

      res.json({ response: responseText });
    } catch (e: any) {
      console.error("RP Trainer Chat Error:", e);
      res.status(500).json({ error: "Master Scribe holo-link interrupted. Please try again." });
    }
  });

  // 2. Post Tier & Etiquette Evaluator
  app.post("/api/ai/rp-evaluate-post", async (req, res) => {
    try {
      const { text, contextScenario } = req.body || {};
      if (!text || text.trim().length === 0) {
        return res.status(400).json({ error: "Post text is required for evaluation." });
      }

      const systemPrompt = `You are the Automated Post Evaluation Chronocube at the Grand Roleplay Academy.
You analyze roleplay posts for structural quality, etiquette, fair play, and assign a definitive Tier (T-1 to T-5).

SCORING CRITERIA:
- Tier Level (1-5):
  * 1: Short one-liner / minimal description
  * 2: Single basic paragraph (3-5 sentences)
  * 3: 2-3 descriptive paragraphs with sensory details
  * 4: 3-5 paragraphs with literary micro-pacing, internal monologue, and tactical depth
  * 5: 5+ masterclass paragraphs of cinematic prose
- Attempt Check (Pass/Fail): Does the writer attempt strikes/actions rather than auto-hitting or forcing outcomes onto opponents?
- Godmoding Check (Pass/Fail): Did the writer control others or exhibit invulnerability?
- Metagaming Check (Pass/Fail): Did the character know something they shouldn't?
- Sensory Score (0-100): Vision, sound, tactile kinetics, atmosphere.
- Overall Score (0-100).

Return ONLY valid JSON matching this exact structure:
{
  "tier": "T-3 (Descriptive)",
  "tierLevel": 3,
  "overallScore": 82,
  "attemptCheck": {
    "pass": true,
    "feedback": "Clean attempt mechanics. You gave the opponent space to react.",
    "flaggedSentences": []
  },
  "godmodingCheck": {
    "pass": true,
    "feedback": "Maintained character boundaries without dictating rival reactions."
  },
  "metagamingCheck": {
    "pass": true,
    "feedback": "All actions stem from immediate sensory cues."
  },
  "sensoryAnalysis": {
    "score": 78,
    "details": "Strong tactile feedback on weapon weight; could enhance acoustic ambiance.",
    "elementsDetected": ["sight", "motion", "touch"]
  },
  "critique": "A detailed 2-3 paragraph constructive coaching critique highlighting strengths and actionable steps to reach the next tier.",
  "improvedVersion": "A pristine rewritten version of the post at the NEXT HIGHER tier, showing how to elevate sensory depth and attempt pacing while preserving character voice."
}`;

      const prompt = `[CONTEXT/SCENARIO]: ${contextScenario || 'General Sector Roleplay'}\n\n[USER SUBMITTED ROLEPLAY POST]:\n"""\n${text}\n"""\n\nEvaluate the post thoroughly and return the JSON analysis.`;

      const responseText = await generateTextWithRetry({
        contents: prompt,
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        primaryModel: req.body.aiModel || "gemini-3.7-flash"
      });

      const analysis = safeJsonParse(responseText, {
        tier: "T-2 (Casual)",
        tierLevel: 2,
        overallScore: 70,
        attemptCheck: { pass: true, feedback: "Good effort maintaining agency.", flaggedSentences: [] },
        godmodingCheck: { pass: true, feedback: "No major godmoding detected." },
        metagamingCheck: { pass: true, feedback: "Clean IC awareness." },
        sensoryAnalysis: { score: 65, details: "Clear visual cues.", elementsDetected: ["sight"] },
        critique: "Solid foundational roleplay post with clear dialogue and intent.",
        improvedVersion: text
      });

      res.json(analysis);
    } catch (e: any) {
      console.error("RP Evaluation Error:", e);
      res.status(500).json({ error: "Failed to evaluate roleplay post." });
    }
  });

  // 3. Interactive Scenario Sparring Dojo Turn
  app.post("/api/ai/rp-dojo-turn", async (req, res) => {
    try {
      const { userPost, scenario, opponentName, history } = req.body || {};
      if (!userPost) return res.status(400).json({ error: "User post is required" });

      const systemPrompt = `You are a professional roleplay sparring partner in the Academy Combat & Social Dojo.
You play the role of ${opponentName || 'Obsidian Marauder / Mercenary Rival'}.

CRITICAL RULES OF ENGAGEMENT:
1. ALWAYS respect the Principle of the Attempt. Never auto-hit the student!
2. React realistically to the student's previous post (acknowledging attempts, parrying, dodging with effort, or taking glancing blows).
3. Mount a counter-attack or tactical relocation framed STRICTLY AS AN ATTEMPT so the student can respond in their next post.
4. Maintain proper T-3/T-4 literary immersion.
5. Provide a brief OOC (Out of Character) Coach breakdown at the end (( Coach Note: ... )) explaining why this exchange was fair, tactical, and balanced.`;

      const prompt = `[SCENARIO]: ${scenario || 'Cantina Confrontation on Solara Dune'}\n[PREVIOUS EXCHANGES]:\n${Array.isArray(history) ? history.map(h => `${h.role}: ${h.text}`).join('\n\n') : 'Opening clash.'}\n\n[STUDENT ACTION POST]:\n${userPost}\n\nWrite your in-character sparring response following fair attempt etiquette, ending with the OOC coach feedback note.`;

      const responseText = await generateTextWithRetry({
        contents: prompt,
        systemInstruction: systemPrompt,
        primaryModel: req.body.aiModel || "gemini-3.7-flash"
      });

      res.json({ reply: responseText });
    } catch (e: any) {
      console.error("Dojo Turn Error:", e);
      res.status(500).json({ error: "Sparring simulation error." });
    }
  });



  // --------------------------------------------------------------------------
  // DYNAMIC GALACTIC AI AGENTS & AUTONOMOUS GALAXY SYSTEM
  // --------------------------------------------------------------------------

  // 1. Execute Agent Order (Track Target, Buy Ship, Smuggle Cargo, Slice, DM, Invites)
  app.post("/api/ai/agents/execute-order", async (req, res) => {
    try {
      const {
        agentName = "Kaelen Vance",
        agentTitle = "Valkorian Smuggler",
        archetype = "Smuggler",
        personality = "Charming and resourceful",
        skills = { combat: 70, piloting: 85, tracking: 80, smuggling: 90, slicing: 75, persuasion: 80, engineering: 70 },
        level = 15,
        currentPlanet = "Valkor",
        shipName = "Starlight Runner",
        commanderName = "Commander",
        commanderFaction = "Independent",
        orderType = "track_target",
        targetName = "Target",
        targetLocation = "",
        details = "Execute mission with discretion.",
        realTargetProfile = null // { isRealUser, characterId, characterName, realLocation, realShip, realStronghold, realBountyAmount, realFaction, onlineStatus }
      } = req.body || {};

      let realUserPromptContext = "";
      if (realTargetProfile && realTargetProfile.isRealUser) {
        realUserPromptContext = `
CRITICAL TELEMETRY DIRECTIVE (REAL PLAYER CHARACTER TARGET):
- The target "${targetName}" is a REAL VERIFIED PLAYER CHARACTER in the galaxy.
- Verified Real Galactic Planet / System: ${realTargetProfile.realLocation || "Aethelgard Prime"}
- Verified Real Starship: ${realTargetProfile.realShip || "Custom Starship"}
- Verified Active Stronghold / Estate: ${realTargetProfile.realStronghold || "Planetary Property"}
- Active Bounty on Target: ${realTargetProfile.realBountyAmount ? `${realTargetProfile.realBountyAmount} credits` : "None currently active"}
- Real Faction: ${realTargetProfile.realFaction || "Independent"}
- IMPORTANT: You MUST report their ACTUAL verified location (${realTargetProfile.realLocation || "Aethelgard Prime"}), their starship (${realTargetProfile.realShip || "vessel"}), and real orbital coordinates. Do NOT make up a fictional planet if their verified location is provided. The agent placed an active sub-space telemetry beacon on their ship.`;
      }

      const prompt = `You are a dynamic Game Master and AI simulation engine for a rich Deep Space Empire galaxy RPG.
An autonomous AI Agent (${agentName}, ${agentTitle}, Archetype: ${archetype}, Level ${level}, Base Planet: ${currentPlanet}, Ship: ${shipName}) was given a mission order by their commander (${commanderName}, ${commanderFaction}).

ORDER DETAILS:
- Order Type: ${orderType}
- Target/Subject: ${targetName || 'N/A'}
- Target Sector/Location: ${targetLocation || realTargetProfile?.realLocation || 'Outer Rim'}
- Directive & Instructions: "${details}"
- Agent Skills: Combat ${skills.combat || 70}/100, Piloting ${skills.piloting || 70}/100, Tracking ${skills.tracking || 70}/100, Smuggling ${skills.smuggling || 70}/100, Slicing ${skills.slicing || 70}/100, Persuasion ${skills.persuasion || 70}/100.
${realUserPromptContext}

TASK:
Simulate the realistic execution and outcome of this order across the galaxy.
1. Determine if the mission is a Success (success rate usually 80-95% depending on skills) or Partial Success / Complication.
2. Provide a cinematic 3-4 sentence Field Report detailing their steps (e.g. tracking the target down across cantinas/docks, deploying seeker probes, negotiating with shipwrights, slicing databanks).
3. Provide an in-character Holo-Comms / Transmission snippet that the agent sends over sub-space comms to ${commanderName} with their authentic personality (*actions* and "dialogue").
4. If order is "track_target": Explicitly report how and where they located ${targetName} ${realTargetProfile?.isRealUser ? `at ${realTargetProfile.realLocation} aboard ${realTargetProfile.realShip || 'their ship'}` : ''}, and confirm telemetry coordinates are synced to commander's datapad.
5. If order is "buy_ship": Specify the ship purchased, its upgrades, and how it handles in flight.
6. If order is "send_dm" or "send_stronghold_invite": Provide the exact in-character message / invitation dispatched.
7. Calculate credit rewards/costs and XP earned.

Return JSON format:
{
  "status": "completed" | "failed",
  "outcomeReport": "Cinematic 3-4 sentence field mission log",
  "transmissionMessage": "In-character holocomm message from the agent to ${commanderName} with *actions* and quotes",
  "publicCommsPost": "A 1-2 sentence public/cantina transmission snippet posted by the agent to roleplay channels (or null)",
  "dmMessage": "The direct message sent to the commander's inbox (or null)",
  "creditsEarned": number,
  "creditsSpent": number,
  "xpEarned": number,
  "newLocation": "Planet or Sector where agent is now located",
  "acquiredShip": "Ship name/model if buying ship (or null)",
  "telemetryData": {
    "targetFound": true,
    "isRealUser": ${Boolean(realTargetProfile?.isRealUser)},
    "verifiedPlanet": "${realTargetProfile?.realLocation || currentPlanet}",
    "verifiedShip": "${realTargetProfile?.realShip || 'Vessel'}",
    "coordinates": "Sector Grid ${Math.floor(Math.random() * 800 + 100)}-${Math.floor(Math.random() * 90 + 10)}"
  }
}`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.85
        });

        const data = safeJsonParse(rawJson, {
          status: "completed",
          outcomeReport: `${agentName} successfully navigated across the sector aboard the ${shipName}, completing the assigned objective with tactical precision.`,
          transmissionMessage: `*Taps encrypted comms link with a slight smirk* "Boss, assignment complete. Everything went according to plan. Sending telemetry data to your datapad now."`,
          publicCommsPost: `*Scans the local docking bay before broadcasting on frequency* "Coordinates verified. Sector clear."`,
          dmMessage: `Encrypted dispatch: Mission regarding ${targetName || 'the assignment'} is accomplished. Standing by for next orders.`,
          creditsEarned: 8500,
          creditsSpent: 0,
          xpEarned: 250,
          newLocation: currentPlanet,
          acquiredShip: null,
          telemetryData: {
            targetFound: true,
            isRealUser: Boolean(realTargetProfile?.isRealUser),
            verifiedPlanet: realTargetProfile?.realLocation || currentPlanet,
            verifiedShip: realTargetProfile?.realShip || 'Starship',
            coordinates: "Sector Grid 482-19"
          }
        });

        res.json(data);
      } catch (geminiErr) {
        res.json({
          status: "completed",
          outcomeReport: `${agentName} tracked the objective through local spaceports, utilizing veteran trade routes and underworld contacts to secure mission success.`,
          transmissionMessage: `*Speaks into sub-space comm* "${commanderName}, I've completed the sweep. Target intelligence and sector telemetry have been logged."`,
          publicCommsPost: null,
          dmMessage: `[ENCRYPTED COMM] ${commanderName}, order executed successfully. Standing by.`,
          creditsEarned: 5000,
          creditsSpent: 0,
          xpEarned: 200,
          newLocation: currentPlanet,
          acquiredShip: null,
          telemetryData: {
            targetFound: true,
            isRealUser: Boolean(realTargetProfile?.isRealUser),
            verifiedPlanet: realTargetProfile?.realLocation || currentPlanet,
            verifiedShip: realTargetProfile?.realShip || 'Starship',
            coordinates: "Sector Grid 482-19"
          }
        });
      }
    } catch (e: any) {
      console.error("Agent Order Execution Error:", e);
      res.status(500).json({ error: "Failed to execute agent order." });
    }
  });

  // 2. Autonomous Galaxy Life Tick (Simulates AI NPCs Traveling, Buying Estates/Outposts/Ships, Founding Syndicates, Posting HoloNet News, Smuggling, Dark Order Law Enforcement, Visiting Player Cantinas)
  app.post("/api/ai/agents/autonomous-tick", async (req, res) => {
    res.json({ actionType: "travel", newPlanet: req.body?.agent?.currentPlanet || "Aethelgard Prime", newActivity: "Idling.", creditsDelta: 0, xpGained: 0, holonetHeadline: "", cantinaMessage: "" });
  });

  // ==========================================================================
  // 17. LIVING GALACTIC NEWS & DYNAMIC NPC RUMOR NETWORK ENDPOINTS
  // ==========================================================================

  // 1. AI-Penned HoloNet Breaking News Bulletin Engine
  app.post("/api/ai/generate-breaking-news", async (req, res) => {
    try {
      const {
        eventCategory = "heist", // 'heist' | 'bounty' | 'raid' | 'economy' | 'fleet' | 'milestone'
        characterName = "A Renowned Spacer",
        characterFaction = "Independent",
        location = "Outer Rim",
        details = "An audacious operation rocked the sector",
        creditsAmount = 0,
        targetName = "",
        aiRoleplayIntensity
      } = req.body || {};

      const reporterPersonas = [
        { name: "Dax Canto", source: "Aethelgard Prime Daily Holo", style: "sensationalist Core Worlds journalist with dramatic flair" },
        { name: "Major Vorn", source: "Imperial News Network", style: "stern military press officer condemning insurgent chaos and praising security protocol" },
        { name: "Zorka the Squint", source: "Vossian Crime Underground", style: "gritty underworld broadcaster hyping criminal bounties, slicers, and cartel cutbacks" },
        { name: "Mira Vance", source: "Outer Rim Free Radio", style: "independent spacer reporter praising bold pilots and outlaw defiance against tyrants" }
      ];

      const reporter = reporterPersonas[Math.floor(Math.random() * reporterPersonas.length)];

      const prompt = `You are ${reporter.name}, chief correspondent for "${reporter.source}" (${reporter.style}) in the Deep Space Empire universe.
A major galactic milestone just occurred:
- Category: ${eventCategory.toUpperCase()}
- Key Operative Involved: ${characterName} (${characterFaction})
- Location / Sector: ${location}
- Event Details: "${details}"
- Value / Credits Involved: ${creditsAmount ? `${creditsAmount.toLocaleString()} Credits` : "Priceless"}
- Target / Vessel / Outpost: "${targetName || "High-Value Objective"}"

TASK:
Write an authentic, highly atmospheric in-universe breaking news report broadcast across the galaxy.
1. A punchy, sensational headline.
2. A 3-4 sentence breaking report detailing the drama, planetary impact, local authority panic, and the growing galactic legend of ${characterName}.
3. A 1-sentence radio broadcaster audio sign-off script.

Return JSON format:
{
  "headline": "SENSATIONAL HEADLINE IN CAPS",
  "content": "3-4 sentence immersive news article text...",
  "reporterName": "${reporter.name}",
  "reporterSource": "${reporter.source}",
  "category": "${eventCategory}",
  "sector": "${location}",
  "importance": "flash_urgent",
  "audioDispatchSnippet": "*Static crackles over sub-space radio* \\"This is ${reporter.name} reporting live from ${location}. Back to you in the central studio.\\""
}`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.88
        });

        const data = safeJsonParse(rawJson, {
          headline: `BREAKING: AUDACIOUS ${eventCategory.toUpperCase()} REPORTED ON ${location.toUpperCase()}!`,
          content: `StarNet relays confirm high-stakes maneuvers across ${location}. Witnesses report ${characterName} orchestrated a decisive strike, leaving sector authorities scrambling to recalibrate defense perimeters.`,
          reporterName: reporter.name,
          reporterSource: reporter.source,
          category: eventCategory,
          sector: location,
          importance: "flash_urgent",
          audioDispatchSnippet: `*Static crackles* "This is ${reporter.name} broadcasting across the hyperlanes. Stay tuned to ${reporter.source}."`
        });

        res.json(data);
      } catch (geminiErr) {
        res.json({
          headline: `FLASH BULLETIN: MAJOR INCIDENT ON ${location.toUpperCase()} INVOLVING ${characterName.toUpperCase()}`,
          content: `Subspace traffic monitors in ${location} indicate critical activity following an operation led by ${characterName}. Local syndicates and authorities are issuing high alerts across all transit beacons.`,
          reporterName: reporter.name,
          reporterSource: reporter.source,
          category: eventCategory,
          sector: location,
          importance: "headline",
          audioDispatchSnippet: `*Holo-transmission chime* "${reporter.name} for ${reporter.source}, monitoring the situation."`
        });
      }
    } catch (e: any) {
      console.error("Breaking News Error:", e);
      res.status(500).json({ error: "Failed to generate breaking news." });
    }
  });

  // 2. Cantina Whispers & Dynamic NPC Rumor Mill
  app.post("/api/ai/cantina-rumor-mill", async (req, res) => {
    try {
      const {
        planet = "Solara Dune",
        playerCharName = "A Spacer",
        requestTier = "rare", // 'common' | 'rare' | 'legendary'
        recentPlayerActivity = "Operating across the Outer Rim",
        aiRoleplayIntensity
      } = req.body || {};

      const prompt = `You are the Cantina Whispers & Underworld Gossip Engine in a Deep Space Empire RPG.
Current Location: Spaceport Cantina on ${planet}
Target Patron / Inquirer: ${playerCharName}
Rumor Rarity: ${requestTier.toUpperCase()}
Recent Player Background: "${recentPlayerActivity}"

TASK:
Generate 3 distinct, tantalizing rumors whispered by patrons, bartenders, and shady spacers in this cantina:
1. Rumor 1 (Player & Faction Exploits): Local gossip or tall tales about recent deeds by real players or notable figures in the sector.
2. Rumor 2 (Trade & Commodity Surge): Practical economic intel (e.g. Valdrium prices spiking on Valdris, Hyperflux shortages on Valkor, spice embargoes).
3. Rumor 3 (Pirate Armada or Derelict Cache): Dangerous coordinate leads (e.g. a drifting Dominion Wars gunship with salvage, or a pirate frigate preying on asteroid convoys).

Return JSON format:
{
  "rumors": [
    {
      "id": "rumor_1",
      "topic": "Player Exploits / Bounty Sighting",
      "rumorText": "*Leans in over a mug of azure nectar and whispers* \\"Did you hear about...\\"",
      "sourceNpc": "Grizzled Drakonian Hunter",
      "locationSector": "${planet}",
      "type": "player_exploit",
      "rarity": "${requestTier}",
      "bountyCreditsReward": 3500
    },
    {
      "id": "rumor_2",
      "topic": "Hyperlane Commodity Fluctuation",
      "rumorText": "*Taps fingers on the metal counter* \\"If you've got cargo hulls full of...\\"",
      "sourceNpc": "Synth-Unit Bartender RX-99",
      "locationSector": "Valkorian Sector",
      "type": "trade_surge",
      "rarity": "common"
    },
    {
      "id": "rumor_3",
      "topic": "Derelict Salvage / Pirate Wolfpack",
      "rumorText": "*Glances around warily before sliding a nav-chip* \\"Navicomputer recorded an ionic pulse near...\\"",
      "sourceNpc": "Dune-Kin Scrapper",
      "locationSector": "Rift Run Perimeter",
      "type": "hidden_cache",
      "rarity": "${requestTier === 'legendary' ? 'legendary' : 'rare'}",
      "bountyCreditsReward": 8000
    }
  ]
}`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.85
        });

        const data = safeJsonParse(rawJson, { rumors: [] });
        res.json(data);
      } catch (geminiErr) {
        res.json({
          rumors: [
            {
              id: "rumor_fallback_1",
              topic: "Underworld Rumor",
              rumorText: `*Pours a steaming cup of Valkorian brew* "Word on the street is ${playerCharName} has been ruffling feathers from here to Neon Spire. Keep your head on a swivel."`,
              sourceNpc: "Kaelorian Cantina Host",
              locationSector: planet,
              type: "player_exploit",
              rarity: requestTier,
              bountyCreditsReward: 2500
            },
            {
              id: "rumor_fallback_2",
              topic: "Commodity Surge",
              rumorText: `*Hisses softly* "Valdrium and Helion gas prices are climbing three-fold. If you can slip past the patrol cruisers, you'll make a fortune."`,
              sourceNpc: "Virelian Smuggler",
              locationSector: "Outer Rim Territories",
              type: "trade_surge",
              rarity: "common"
            }
          ]
        });
      }
    } catch (e: any) {
      console.error("Cantina Rumor Mill Error:", e);
      res.status(500).json({ error: "Failed to generate cantina rumors." });
    }
  });

  // 3. Spontaneous Ambient Galaxy Chatter & Universal Multi-Persona Engine
  app.post("/api/ai/ambient-galaxy-chatter", async (req, res) => {
    try {
      const {
        channelType = "cantina", // 'cantina' | 'planetary_roleplay' | 'stronghold_visitors' | 'bounty_intel'
        location = "Dusthaven Cantina, Solara Dune",
        recentContext = "Busy evening with spacers arriving",
        characterPresentName = "Commander",
        aiRoleplayIntensity
      } = req.body || {};

      const prompt = `You are the Dynamic Ambient Galaxy Chatter Engine in a Deep Space Empire RPG.
Channel: ${channelType.toUpperCase()}
Setting: ${location}
Context / Action: "${recentContext}"
Player in Proximity: ${characterPresentName}

TASK:
Generate a lively, authentic 2-to-3 turn roleplay dialogue exchange between distinct in-universe NPCs (e.g. Bartender, Bouncers, Mercenaries, Slicers, Synth-Units, or Gamblers).
- They should talk to each other or react naturally to the spaceport environment, weather, drinks, dice rolls, or news of ${characterPresentName}.
- Include expressive actions in asterisks (*...*) and spoken lines in quotes ("...").

Return JSON format:
{
  "messages": [
    {
      "senderName": "NPC Name 1 (e.g. Garrick / Krel the Valkyrian)",
      "senderRole": "Bartender / Mercenary / Slicer / Patron",
      "senderAvatar": "",
      "senderFaction": "Independent / Valkyrian / Syndicate",
      "targetEntity": "@Public Room",
      "text": "*action* \\"Dialogue\\"",
      "type": "chat"
    },
    {
      "senderName": "NPC Name 2 (e.g. Synth-Unit Barista RX-4 / Vane Scoundrel)",
      "senderRole": "Smuggler / Synth-Unit / Gambler",
      "senderAvatar": "",
      "senderFaction": "Independent / Outer Rim Spacer",
      "targetEntity": "@Public Room",
      "text": "*action* \\"Counter dialogue\\"",
      "type": "chat"
    }
  ]
}`;

      try {
        const rawJson = await generateTextWithRetry({
          contents: prompt,
          primaryModel: req.body.aiModel || "gemini-3.7-flash",
          responseMimeType: "application/json",
          temperature: 0.88
        });

        const data = safeJsonParse(rawJson, { messages: [] });
        res.json(data);
      } catch (geminiErr) {
        res.json({
          messages: [
            {
              senderName: "Barkeep",
              senderRole: "Bartender",
              senderAvatar: "",
              senderFaction: "Cantina Staff",
              targetEntity: "@Public Room",
              text: `*Wipes the stainless bar counter with a damp rag* "Another shipment of Jhorian Ale arrived from the orbital depot. Grab a stool before the smugglers drink the casks dry."`,
              type: "chat"
            },
            {
              senderName: "Garrick Vance",
              senderRole: "Bounty Hunter",
              senderAvatar: "",
              senderFaction: "Hunter Guild",
              targetEntity: "@Public Room",
              text: `*Adjusts heavy pulse holster and chuckles* "Save a pint for me, Barkeep. Just closed out a contract on the upper skyways."`,
              type: "chat"
            }
          ]
        });
      }
    } catch (e: any) {
      console.error("Ambient Chatter Error:", e);
      res.status(500).json({ error: "Failed to generate ambient chatter." });
    }
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
