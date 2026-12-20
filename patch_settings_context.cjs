const fs = require('fs');
let content = fs.readFileSync('src/contexts/SettingsContext.tsx', 'utf8');

const typeDef = `export type TransmissionSpeed = "instant" | "fast" | "cinematic";
export type AiRoleplayIntensity = "pg" | "relaxed" | "unleashed";`;

content = content.replace('export type TransmissionSpeed = "instant" | "fast" | "cinematic";', typeDef);

const interfaceDef = `  transmissionSpeed: TransmissionSpeed;
  setTransmissionSpeed: (speed: TransmissionSpeed) => void;
  aiRoleplayIntensity: AiRoleplayIntensity;
  setAiRoleplayIntensity: (intensity: AiRoleplayIntensity) => void;`;

content = content.replace('  transmissionSpeed: TransmissionSpeed;\n  setTransmissionSpeed: (speed: TransmissionSpeed) => void;', interfaceDef);

const defaultState = `  const [transmissionSpeed, setTransmissionSpeed] = useState<TransmissionSpeed>("fast");
  const [aiRoleplayIntensity, setAiRoleplayIntensity] = useState<AiRoleplayIntensity>("pg");`;

content = content.replace('  const [transmissionSpeed, setTransmissionSpeed] = useState<TransmissionSpeed>("fast");', defaultState);

const useEffectBlock = `    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.theme) setTheme(parsed.theme);
      if (parsed.crtEnabled !== undefined) setCrtEnabled(parsed.crtEnabled);
      if (parsed.scanlinesEnabled !== undefined) setScanlinesEnabled(parsed.scanlinesEnabled);
      if (parsed.glowIntensity) setGlowIntensity(parsed.glowIntensity);
      if (parsed.textDensity) setTextDensity(parsed.textDensity);
      if (parsed.highContrast !== undefined) setHighContrast(parsed.highContrast);
      if (parsed.audioEnabled !== undefined) setAudioEnabled(parsed.audioEnabled);
      if (parsed.audioVolume !== undefined) setAudioVolume(parsed.audioVolume);
      if (parsed.ambientHum !== undefined) setAmbientHum(parsed.ambientHum);
      if (parsed.ambientHumVolume !== undefined) setAmbientHumVolume(parsed.ambientHumVolume);
      if (parsed.starfieldEnabled !== undefined) setStarfieldEnabled(parsed.starfieldEnabled);
      if (parsed.transmissionSpeed) setTransmissionSpeed(parsed.transmissionSpeed);
      if (parsed.autoCorrectEnabled !== undefined) setAutoCorrectEnabled(parsed.autoCorrectEnabled);
      if (parsed.aiRoleplayIntensity) setAiRoleplayIntensity(parsed.aiRoleplayIntensity);
    }`;

content = content.replace(/if \(saved\) \{[\s\S]*?\n    \}/, useEffectBlock);

const saveState = `      starfieldEnabled,
      transmissionSpeed,
      autoCorrectEnabled,
      aiRoleplayIntensity
    }));
  }, [`;

content = content.replace(/      starfieldEnabled,\n      transmissionSpeed,\n      autoCorrectEnabled\n    \}\)\);\n  \}, \[/, saveState);

const contextValue = `      autoCorrectEnabled,
      setAutoCorrectEnabled,
      personalDictionary,
      setPersonalDictionary,
      addDictionaryWord,
      removeDictionaryWord,
      resetPersonalDictionary,
      aiRoleplayIntensity,
      setAiRoleplayIntensity
    }}>`;

content = content.replace(/      autoCorrectEnabled,\n      setAutoCorrectEnabled,\n      personalDictionary,\n      setPersonalDictionary,\n      addDictionaryWord,\n      removeDictionaryWord,\n      resetPersonalDictionary\n    \}\}>/, contextValue);


fs.writeFileSync('src/contexts/SettingsContext.tsx', content);
