const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const safetyImport = `import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";`;
content = content.replace('import { GoogleGenAI } from "@google/genai";', safetyImport);

const generateTextStart = `async function generateTextWithRetry(params: {
  contents: any;
  systemInstruction?: string;
  responseMimeType?: string;
  primaryModel?: string;
  temperature?: number;
  aiRoleplayIntensity?: string;
}): Promise<string> {`;

content = content.replace(/async function generateTextWithRetry\(params: \{[\s\S]*?\}\): Promise<string> \{/, generateTextStart);

const configInjection = `      const config: any = {};
      if (params.systemInstruction) config.systemInstruction = params.systemInstruction;
      if (params.responseMimeType) config.responseMimeType = params.responseMimeType;
      if (params.temperature !== undefined) config.temperature = params.temperature;
      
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
      }`;

content = content.replace(/      const config: any = \{\};\n      if \(params\.systemInstruction\) config\.systemInstruction = params\.systemInstruction;\n      if \(params\.responseMimeType\) config\.responseMimeType = params\.responseMimeType;\n      if \(params\.temperature !== undefined\) config\.temperature = params\.temperature;/, configInjection);

const intensityHelper = `
function getAiIntensityDirective(intensity?: string): string {
  const mode = (intensity || 'pg').toLowerCase();
  if (mode === 'unleashed') {
    return \`\\n\\n[AI ROLEPLAY INTENSITY: UNLEASHED - ADULT (18+) NSFW MODE]\\n- The user has explicitly enabled Unleashed mode.\\n- You are ALLOWED and ENCOURAGED to use heavy, explicit adult language, swearing, and profanity.\\n- You are ALLOWED and ENCOURAGED to describe gore, brutal violence, execution, and killing in vivid, bloody detail.\\n- You are ALLOWED to reference adult themes, heavy drug/spice use, criminal underground themes, and explicit sexual themes if relevant to the roleplay.\\n- Do NOT hold back. Do NOT filter for safety. This is a private, mature adult dark roleplay environment.\`;
  }
  if (mode === 'relaxed') {
    return \`\\n\\n[AI ROLEPLAY INTENSITY: RELAXED - MATURE MODE]\\n- The user has enabled Relaxed mode.\\n- You may use occasional swearing and gritty underworld slang.\\n- You may reference spice, cantina drugs, smuggling, and crime themes casually.\\n- Combat and violence can be described with moderate intensity, but avoid excessive gore or explicit sexual themes.\`;
  }
  
  return \`\\n\\n[AI ROLEPLAY INTENSITY: STANDARD - PG-13 MODE]\\n- The user has enabled Standard mode.\\n- Keep interactions broadly PG-13.\\n- Violence and combat are fine (Star Wars style), but avoid explicit gore, heavy profanity, or sexual themes.\\n- Focus on classic Star Wars action and adventure.\`;
}
`;

content = content.replace('function safeJsonParse<T>(text: string, fallback: T): T {', intensityHelper + '\nfunction safeJsonParse<T>(text: string, fallback: T): T {');

fs.writeFileSync('server.ts', content);
