import React, { createContext, useContext, useEffect, useState } from "react";
import { playTerminalSound, setAmbientHum } from "../lib/terminalAudio";
import { getStoredPersonalDictionary, saveStoredPersonalDictionary, DEFAULT_PERSONAL_DICTIONARY } from "../lib/autocorrect";
import { safeLocalGet, safeLocalSet } from "../lib/storage";

export type Theme = 
  | "republic" 
  | "obsidian" 
  | "underworld" 
  | "empire" 
  | "mandalorian" 
  | "syndicate" 
  | "aegis" 
  | "chiss";

export type GlowIntensity = "subtle" | "standard" | "overdrive";
export type TextDensity = "compact" | "standard" | "large";
export type TransmissionSpeed = "instant" | "fast" | "cinematic";
export type AiRoleplayIntensity = "pg" | "relaxed" | "unleashed";
export type HoloGlitchIntensity = "subtle" | "tactical" | "overdrive";
export type StarfieldSpeed = "drift" | "hypercruise" | "lightspeed";
export type HoloScanSpeed = "slow" | "standard" | "pulse";
export type HoloColorTint = "theme" | "cyan" | "crimson" | "emerald" | "amber" | "violet" | "beskar";

interface SettingsContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  crtEnabled: boolean;
  setCrtEnabled: (enabled: boolean) => void;
  scanlinesEnabled: boolean;
  setScanlinesEnabled: (enabled: boolean) => void;
  glowIntensity: GlowIntensity;
  setGlowIntensity: (glow: GlowIntensity) => void;
  textDensity: TextDensity;
  setTextDensity: (density: TextDensity) => void;
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  // Enhanced Holographic & FX Settings
  holoGlitchEnabled: boolean;
  setHoloGlitchEnabled: (enabled: boolean) => void;
  holoGlitchIntensity: HoloGlitchIntensity;
  setHoloGlitchIntensity: (intensity: HoloGlitchIntensity) => void;
  holoScanSweepEnabled: boolean;
  setHoloScanSweepEnabled: (enabled: boolean) => void;
  holoScanSpeed: HoloScanSpeed;
  setHoloScanSpeed: (speed: HoloScanSpeed) => void;
  holo3DDepthEnabled: boolean;
  setHolo3DDepthEnabled: (enabled: boolean) => void;
  holoChromaticAberration: boolean;
  setHoloChromaticAberration: (enabled: boolean) => void;
  holoTelemetryCorners: boolean;
  setHoloTelemetryCorners: (enabled: boolean) => void;
  holoCursorTrail: boolean;
  setHoloCursorTrail: (enabled: boolean) => void;
  starfieldSpeed: StarfieldSpeed;
  setStarfieldSpeed: (speed: StarfieldSpeed) => void;
  aurebeshWatermark: boolean;
  setAurebeshWatermark: (enabled: boolean) => void;
  holoColorTint: HoloColorTint;
  setHoloColorTint: (tint: HoloColorTint) => void;
  audioEnabled: boolean;
  setAudioEnabled: (enabled: boolean) => void;
  audioVolume: number;
  setAudioVolume: (volume: number) => void;
  ambientHum: boolean;
  setAmbientHumEnabled: (enabled: boolean) => void;
  ambientHumVolume: number;
  setAmbientHumVolume: (volume: number) => void;
  starfieldEnabled: boolean;
  setStarfieldEnabled: (enabled: boolean) => void;
  transmissionSpeed: TransmissionSpeed;
  setTransmissionSpeed: (speed: TransmissionSpeed) => void;
  aiRoleplayIntensity: AiRoleplayIntensity;
  setAiRoleplayIntensity: (intensity: AiRoleplayIntensity) => void;
  aiModel: string;
  setAiModel: (model: string) => void;
  autoCorrectEnabled: boolean;
  setAutoCorrectEnabled: (enabled: boolean) => void;
  personalDictionary: string[];
  setPersonalDictionary: (words: string[]) => void;
  addDictionaryWord: (word: string) => boolean;
  removeDictionaryWord: (word: string) => void;
  resetPersonalDictionary: () => void;
  playSound: (type: "beep" | "click" | "chime" | "warning" | "holo" | "power") => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = safeLocalGet("starwars-theme");
    if (!stored) return "republic";
    if (/^s[i]th$/i.test(stored)) return "obsidian";
    if (/^j[e]di$/i.test(stored)) return "aegis";
    return stored as Theme;
  });

  const [crtEnabled, setCrtEnabledState] = useState<boolean>(() => {
    return safeLocalGet("starwars-crt") === "true";
  });

  const [scanlinesEnabled, setScanlinesEnabledState] = useState<boolean>(() => {
    return safeLocalGet("starwars-scanlines") === "true";
  });

  const [glowIntensity, setGlowIntensityState] = useState<GlowIntensity>(() => {
    return (safeLocalGet("starwars-glow") as GlowIntensity) || "subtle";
  });

  const [textDensity, setTextDensityState] = useState<TextDensity>(() => {
    return (safeLocalGet("starwars-density") as TextDensity) || "compact";
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    return safeLocalGet("starwars-contrast") === "true";
  });

  // Enhanced Holo & FX state (clean AAA console defaults: subtle & non-distracting)
  const [holoGlitchEnabled, setHoloGlitchEnabledState] = useState<boolean>(() => {
    return safeLocalGet("starwars-holo-glitch") === "true";
  });

  const [holoGlitchIntensity, setHoloGlitchIntensityState] = useState<HoloGlitchIntensity>(() => {
    return (safeLocalGet("starwars-holo-glitch-int") as HoloGlitchIntensity) || "subtle";
  });

  const [holoScanSweepEnabled, setHoloScanSweepEnabledState] = useState<boolean>(() => {
    return safeLocalGet("starwars-holo-scan") === "true";
  });

  const [holoScanSpeed, setHoloScanSpeedState] = useState<HoloScanSpeed>(() => {
    return (safeLocalGet("starwars-holo-scan-spd") as HoloScanSpeed) || "slow";
  });

  const [holo3DDepthEnabled, setHolo3DDepthEnabledState] = useState<boolean>(() => {
    return safeLocalGet("starwars-holo-3d") === "true";
  });

  const [holoChromaticAberration, setHoloChromaticAberrationState] = useState<boolean>(() => {
    return safeLocalGet("starwars-holo-chromatic") === "true";
  });

  const [holoTelemetryCorners, setHoloTelemetryCornersState] = useState<boolean>(() => {
    return safeLocalGet("starwars-holo-telemetry") === "true";
  });

  const [holoCursorTrail, setHoloCursorTrailState] = useState<boolean>(() => {
    return safeLocalGet("starwars-holo-cursor") === "true";
  });

  const [starfieldSpeed, setStarfieldSpeedState] = useState<StarfieldSpeed>(() => {
    return (safeLocalGet("starwars-starfield-spd") as StarfieldSpeed) || "drift";
  });

  const [aurebeshWatermark, setAurebeshWatermarkState] = useState<boolean>(() => {
    return false;
  });

  const [holoColorTint, setHoloColorTintState] = useState<HoloColorTint>(() => {
    return (safeLocalGet("starwars-holo-tint") as HoloColorTint) || "theme";
  });

  const [audioEnabled, setAudioEnabledState] = useState<boolean>(() => {
    const val = safeLocalGet("starwars-audio");
    return val === null ? true : val === "true";
  });

  const [audioVolume, setAudioVolumeState] = useState<number>(() => {
    const val = safeLocalGet("starwars-audio-vol");
    return val ? parseFloat(val) : 0.5;
  });

  const [ambientHum, setAmbientHumState] = useState<boolean>(() => {
    return safeLocalGet("starwars-ambient-hum") === "true";
  });

  const [ambientHumVolume, setAmbientHumVolumeState] = useState<number>(() => {
    const val = safeLocalGet("starwars-ambient-vol");
    return val ? parseFloat(val) : 0.2;
  });

  const [starfieldEnabled, setStarfieldEnabledState] = useState<boolean>(() => {
    const val = safeLocalGet("starwars-starfield");
    return val === null ? true : val === "true";
  });

  const [transmissionSpeed, setTransmissionSpeedState] = useState<TransmissionSpeed>(() => {
    return (safeLocalGet("starwars-speed") as TransmissionSpeed) || "fast";
  });
  
  const [aiRoleplayIntensity, setAiRoleplayIntensityState] = useState<AiRoleplayIntensity>(() => {
    return (safeLocalGet("starwars-ai-intensity") as AiRoleplayIntensity) || "pg";
  });
  
  const [aiModel, setAiModelState] = useState<string>(() => {
    return safeLocalGet("starwars-ai-model") || "gemini-3.1-flash-lite";
  });

  const [autoCorrectEnabled, setAutoCorrectEnabledState] = useState<boolean>(() => {
    const val = safeLocalGet("starwars-autocorrect");
    return val === null ? true : val === "true";
  });

  const [personalDictionary, setPersonalDictionaryState] = useState<string[]>(() => {
    return getStoredPersonalDictionary();
  });

  // Apply attributes to documentElement
  useEffect(() => {
    safeLocalSet("starwars-theme", theme);
    if (theme === "republic") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme]);

  useEffect(() => {
    safeLocalSet("starwars-crt", crtEnabled.toString());
  }, [crtEnabled]);

  useEffect(() => {
    safeLocalSet("starwars-scanlines", scanlinesEnabled.toString());
  }, [scanlinesEnabled]);

  useEffect(() => {
    safeLocalSet("starwars-glow", glowIntensity);
    document.documentElement.setAttribute("data-glow", glowIntensity);
  }, [glowIntensity]);

  useEffect(() => {
    safeLocalSet("starwars-density", textDensity);
    document.documentElement.setAttribute("data-density", textDensity);
  }, [textDensity]);

  useEffect(() => {
    safeLocalSet("starwars-contrast", highContrast.toString());
    document.documentElement.setAttribute("data-high-contrast", highContrast.toString());
  }, [highContrast]);

  useEffect(() => {
    safeLocalSet("starwars-holo-glitch", holoGlitchEnabled.toString());
    document.documentElement.setAttribute("data-holo-glitch", holoGlitchEnabled.toString());
  }, [holoGlitchEnabled]);

  useEffect(() => {
    safeLocalSet("starwars-holo-glitch-int", holoGlitchIntensity);
  }, [holoGlitchIntensity]);

  useEffect(() => {
    safeLocalSet("starwars-holo-scan", holoScanSweepEnabled.toString());
    document.documentElement.setAttribute("data-holo-scan", holoScanSweepEnabled.toString());
  }, [holoScanSweepEnabled]);

  useEffect(() => {
    safeLocalSet("starwars-holo-scan-spd", holoScanSpeed);
  }, [holoScanSpeed]);

  useEffect(() => {
    safeLocalSet("starwars-holo-3d", holo3DDepthEnabled.toString());
    document.documentElement.setAttribute("data-holo-3d", holo3DDepthEnabled.toString());
  }, [holo3DDepthEnabled]);

  useEffect(() => {
    safeLocalSet("starwars-holo-chromatic", holoChromaticAberration.toString());
    document.documentElement.setAttribute("data-holo-chromatic", holoChromaticAberration.toString());
  }, [holoChromaticAberration]);

  useEffect(() => {
    safeLocalSet("starwars-holo-telemetry", holoTelemetryCorners.toString());
    document.documentElement.setAttribute("data-holo-telemetry", holoTelemetryCorners.toString());
  }, [holoTelemetryCorners]);

  useEffect(() => {
    safeLocalSet("starwars-holo-cursor", holoCursorTrail.toString());
  }, [holoCursorTrail]);

  useEffect(() => {
    safeLocalSet("starwars-starfield-spd", starfieldSpeed);
  }, [starfieldSpeed]);

  useEffect(() => {
    safeLocalSet("starwars-holo-aurebesh", aurebeshWatermark.toString());
  }, [aurebeshWatermark]);

  useEffect(() => {
    safeLocalSet("starwars-holo-tint", holoColorTint);
    if (holoColorTint === "theme") {
      document.documentElement.removeAttribute("data-holo-tint");
    } else {
      document.documentElement.setAttribute("data-holo-tint", holoColorTint);
    }
  }, [holoColorTint]);

  useEffect(() => {
    safeLocalSet("starwars-audio", audioEnabled.toString());
  }, [audioEnabled]);

  useEffect(() => {
    safeLocalSet("starwars-audio-vol", audioVolume.toString());
  }, [audioVolume]);

  useEffect(() => {
    safeLocalSet("starwars-ambient-hum", ambientHum.toString());
    setAmbientHum(ambientHum, ambientHumVolume);
  }, [ambientHum, ambientHumVolume]);

  useEffect(() => {
    safeLocalSet("starwars-ambient-vol", ambientHumVolume.toString());
  }, [ambientHumVolume]);

  useEffect(() => {
    safeLocalSet("starwars-starfield", starfieldEnabled.toString());
  }, [starfieldEnabled]);

  useEffect(() => {
    safeLocalSet("starwars-speed", transmissionSpeed);
  }, [transmissionSpeed]);

  useEffect(() => {
    safeLocalSet("starwars-autocorrect", autoCorrectEnabled.toString());
  }, [autoCorrectEnabled]);

  useEffect(() => {
    saveStoredPersonalDictionary(personalDictionary);
  }, [personalDictionary]);

  const playSound = (type: "beep" | "click" | "chime" | "warning" | "holo" | "power") => {
    if (audioEnabled) {
      playTerminalSound(type, audioVolume);
    }
  };

  const setTheme = (t: Theme) => {
    setThemeState(t);
    playSound("holo");
  };

  const setCrtEnabled = (v: boolean) => {
    setCrtEnabledState(v);
    playSound("click");
  };

  const setScanlinesEnabled = (v: boolean) => {
    setScanlinesEnabledState(v);
    playSound("click");
  };

  const setGlowIntensity = (g: GlowIntensity) => {
    setGlowIntensityState(g);
    playSound("click");
  };

  const setTextDensity = (d: TextDensity) => {
    setTextDensityState(d);
    playSound("click");
  };

  const setHighContrast = (c: boolean) => {
    setHighContrastState(c);
    playSound("click");
  };

  const setHoloGlitchEnabled = (v: boolean) => {
    setHoloGlitchEnabledState(v);
    playSound("holo");
  };

  const setHoloGlitchIntensity = (i: HoloGlitchIntensity) => {
    setHoloGlitchIntensityState(i);
    playSound("click");
  };

  const setHoloScanSweepEnabled = (v: boolean) => {
    setHoloScanSweepEnabledState(v);
    playSound("holo");
  };

  const setHoloScanSpeed = (s: HoloScanSpeed) => {
    setHoloScanSpeedState(s);
    playSound("click");
  };

  const setHolo3DDepthEnabled = (v: boolean) => {
    setHolo3DDepthEnabledState(v);
    playSound("click");
  };

  const setHoloChromaticAberration = (v: boolean) => {
    setHoloChromaticAberrationState(v);
    playSound("click");
  };

  const setHoloTelemetryCorners = (v: boolean) => {
    setHoloTelemetryCornersState(v);
    playSound("click");
  };

  const setHoloCursorTrail = (v: boolean) => {
    setHoloCursorTrailState(v);
    playSound("click");
  };

  const setStarfieldSpeed = (s: StarfieldSpeed) => {
    setStarfieldSpeedState(s);
    playSound("click");
  };

  const setAurebeshWatermark = (v: boolean) => {
    setAurebeshWatermarkState(v);
    playSound("click");
  };

  const setHoloColorTint = (tint: HoloColorTint) => {
    setHoloColorTintState(tint);
    playSound("holo");
  };

  const setAudioEnabled = (a: boolean) => {
    setAudioEnabledState(a);
    if (a) playTerminalSound("chime", audioVolume);
  };

  const setAudioVolume = (v: number) => {
    setAudioVolumeState(v);
  };

  const setAmbientHumEnabled = (h: boolean) => {
    setAmbientHumState(h);
    playSound("click");
  };

  const setAmbientHumVolume = (v: number) => {
    setAmbientHumVolumeState(v);
  };

  const setStarfieldEnabled = (s: boolean) => {
    setStarfieldEnabledState(s);
    playSound("click");
  };

  const setTransmissionSpeed = (sp: TransmissionSpeed) => {
    setTransmissionSpeedState(sp);
    playSound("click");
  };

  const setAiRoleplayIntensity = (intensity: AiRoleplayIntensity) => {
    setAiRoleplayIntensityState(intensity);
    safeLocalSet("starwars-ai-intensity", intensity);
    playSound("click");
  };

  const setAiModel = (model: string) => {
    setAiModelState(model);
    safeLocalSet("starwars-ai-model", model);
    playSound("click");
  };

  const setAutoCorrectEnabled = (enabled: boolean) => {
    setAutoCorrectEnabledState(enabled);
    playSound("click");
  };

  const setPersonalDictionary = (words: string[]) => {
    setPersonalDictionaryState(words);
  };

  const addDictionaryWord = (rawWord: string): boolean => {
    const trimmed = rawWord.trim();
    if (!trimmed) return false;
    
    // Check if already exists case-insensitively
    const exists = personalDictionary.some(w => w.toLowerCase() === trimmed.toLowerCase());
    if (exists) return false;

    const updated = [trimmed, ...personalDictionary];
    setPersonalDictionaryState(updated);
    playSound("chime");
    return true;
  };

  const removeDictionaryWord = (wordToRemove: string) => {
    const updated = personalDictionary.filter(
      w => w.toLowerCase() !== wordToRemove.toLowerCase()
    );
    setPersonalDictionaryState(updated);
    playSound("click");
  };

  const resetPersonalDictionary = () => {
    setPersonalDictionaryState(DEFAULT_PERSONAL_DICTIONARY);
    playSound("holo");
  };

  return (
    <SettingsContext.Provider
      value={{
        theme,
        setTheme,
        crtEnabled,
        setCrtEnabled,
        scanlinesEnabled,
        setScanlinesEnabled,
        glowIntensity,
        setGlowIntensity,
        textDensity,
        setTextDensity,
        highContrast,
        setHighContrast,
        holoGlitchEnabled,
        setHoloGlitchEnabled,
        holoGlitchIntensity,
        setHoloGlitchIntensity,
        holoScanSweepEnabled,
        setHoloScanSweepEnabled,
        holoScanSpeed,
        setHoloScanSpeed,
        holo3DDepthEnabled,
        setHolo3DDepthEnabled,
        holoChromaticAberration,
        setHoloChromaticAberration,
        holoTelemetryCorners,
        setHoloTelemetryCorners,
        holoCursorTrail,
        setHoloCursorTrail,
        starfieldSpeed,
        setStarfieldSpeed,
        aurebeshWatermark,
        setAurebeshWatermark,
        holoColorTint,
        setHoloColorTint,
        audioEnabled,
        setAudioEnabled,
        audioVolume,
        setAudioVolume,
        ambientHum,
        setAmbientHumEnabled,
        ambientHumVolume,
        setAmbientHumVolume,
        starfieldEnabled,
        setStarfieldEnabled,
        transmissionSpeed,
        setTransmissionSpeed,
        aiRoleplayIntensity,
        setAiRoleplayIntensity,
        aiModel,
        setAiModel,
        autoCorrectEnabled,
        setAutoCorrectEnabled,
        personalDictionary,
        setPersonalDictionary,
        addDictionaryWord,
        removeDictionaryWord,
        resetPersonalDictionary,
        playSound,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
