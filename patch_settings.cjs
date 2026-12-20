const fs = require('fs');
let content = fs.readFileSync('src/contexts/SettingsContext.tsx', 'utf8');

// Add types
content = content.replace(
  '  transmissionSpeed: TransmissionSpeed;\n  setTransmissionSpeed: (speed: TransmissionSpeed) => void;',
  `  transmissionSpeed: TransmissionSpeed;
  setTransmissionSpeed: (speed: TransmissionSpeed) => void;
  aiRoleplayIntensity: AiRoleplayIntensity;
  setAiRoleplayIntensity: (intensity: AiRoleplayIntensity) => void;
  aiModel: string;
  setAiModel: (model: string) => void;`
);

// Add states
content = content.replace(
  '  const [transmissionSpeed, setTransmissionSpeedState] = useState<TransmissionSpeed>(() => {\n    return (localStorage.getItem("starwars-speed") as TransmissionSpeed) || "fast";\n  });',
  `  const [transmissionSpeed, setTransmissionSpeedState] = useState<TransmissionSpeed>(() => {
    return (localStorage.getItem("starwars-speed") as TransmissionSpeed) || "fast";
  });
  
  const [aiRoleplayIntensity, setAiRoleplayIntensityState] = useState<AiRoleplayIntensity>(() => {
    return (localStorage.getItem("starwars-ai-intensity") as AiRoleplayIntensity) || "pg";
  });
  
  const [aiModel, setAiModelState] = useState<string>(() => {
    return localStorage.getItem("starwars-ai-model") || "gemini-3.1-flash-lite";
  });`
);

// Add setters
content = content.replace(
  '  const setTransmissionSpeed = (sp: TransmissionSpeed) => {\n    setTransmissionSpeedState(sp);\n    playSound("click");\n  };',
  `  const setTransmissionSpeed = (sp: TransmissionSpeed) => {
    setTransmissionSpeedState(sp);
    playSound("click");
  };

  const setAiRoleplayIntensity = (intensity: AiRoleplayIntensity) => {
    setAiRoleplayIntensityState(intensity);
    localStorage.setItem("starwars-ai-intensity", intensity);
    playSound("click");
  };

  const setAiModel = (model: string) => {
    setAiModelState(model);
    localStorage.setItem("starwars-ai-model", model);
    playSound("click");
  };`
);

// Add to context provider value
content = content.replace(
  '        transmissionSpeed,\n        setTransmissionSpeed,',
  `        transmissionSpeed,
        setTransmissionSpeed,
        aiRoleplayIntensity,
        setAiRoleplayIntensity,
        aiModel,
        setAiModel,`
);

fs.writeFileSync('src/contexts/SettingsContext.tsx', content);
