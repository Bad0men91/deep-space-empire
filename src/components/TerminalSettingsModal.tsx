import React, { useState } from "react";
import { 
  useSettings, 
  Theme, 
  GlowIntensity, 
  TextDensity, 
  TransmissionSpeed, 
  AiRoleplayIntensity,
  HoloGlitchIntensity,
  StarfieldSpeed,
  HoloScanSpeed,
  HoloColorTint 
} from "../contexts/SettingsContext";
import { 
  X, ShieldAlert, 
  Settings, 
  Tv, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Sliders, 
  Shield, 
  Eye, 
  Type, 
  Play, 
  Check, 
  Radio, 
  Compass,
  Cpu,
  BookOpen,
  Plus,
  Trash2,
  RotateCcw,
  Search,
  Wand2,
  HelpCircle,
  Layers,
  Zap,
  Activity,
  Crosshair,
  MousePointer,
  Scan,
  Boxes,
  Palette
} from "lucide-react";
import { correctAllText, findSuggestions, DEFAULT_PERSONAL_DICTIONARY } from "../lib/autocorrect";

interface TerminalSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FACTION_THEMES: { id: Theme; name: string; subtitle: string; color: string; bg: string }[] = [
  { id: "republic", name: "Starlight Concord", subtitle: "Cyan / Aethelgard Blue", color: "#22d3ee", bg: "#0a1218" },
  { id: "obsidian", name: "Obsidian Hunter", subtitle: "Crimson / Umbra Red", color: "#ef4444", bg: "#180a0a" },
  { id: "underworld", name: "Outer Rim Smuggler", subtitle: "Amber / Solara Gold", color: "#f59e0b", bg: "#18150a" },
  { id: "empire", name: "Deep Space Empire", subtitle: "Monochrome / Aetherium Silver", color: "#e5e7eb", bg: "#111111" },
  { id: "mandalorian", name: "Iron Vanguard", subtitle: "Emerald / Valdris Green", color: "#10b981", bg: "#061913" },
  { id: "syndicate", name: "Voss Syndicate", subtitle: "Neon / Neon Spire Violet", color: "#c084fc", bg: "#180d22" },
  { id: "aegis", name: "Aegis Sanctuary", subtitle: "Sage / Starcore Green", color: "#4ade80", bg: "#0c1a11" },
  { id: "chiss", name: "Kryllian Directorate", subtitle: "Ice / Deep Cobalt", color: "#60a5fa", bg: "#0b1528" },
];

const PRESET_PACKS: { name: string; icon: string; terms: string[] }[] = [
  {
    name: "Starblade Forms",
    icon: "⚔️",
    terms: ["Vanguard Stance", "Solar Arc", "Aegis Ward", "Zephyr Form", "Bastion Parry", "Tempest Cleave", "Equilibrium", "Vortex Fury", "Eclipse Edge", "Twin-Blade Flow", "Void Feint", "Phase Strike"]
  },
  {
    name: "Iron Vanguard Creed",
    icon: "🛡️",
    terms: ["Valdrium Plate", "Valkyrian", "Helm-Oath", "Clan Valdris", "Iron Dawn", "Forge-Bound", "Star-Forged", "Vanguard Charter", "Sky-Lancer", "Oath-Breaker"]
  },
  {
    name: "Underworld & Cartels",
    icon: "💰",
    terms: ["Shadow Collective", "Voss Consortium", "Crimson Veil", "Eclipse Cartel", "Hunters' Guild", "Cryostasis Pod", "Hyperflux Smuggler", "Nebula Dust", "Star-Spice"]
  },
  {
    name: "Aether Mysticism",
    icon: "✨",
    terms: ["Energy Absorption", "Fracture Sight", "Tactical Resonance", "Aether Veil", "Stasis Pulse", "Mind Echo", "Pain Ward", "Umbra Alchemy", "Chronocube Keeper"]
  }
];

export default function TerminalSettingsModal({ isOpen, onClose }: TerminalSettingsModalProps) {
  const {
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
    autoCorrectEnabled,
    setAutoCorrectEnabled,
    personalDictionary,
    addDictionaryWord,
    aiRoleplayIntensity,
    setAiRoleplayIntensity,
    aiModel,
    setAiModel,
    removeDictionaryWord,
    resetPersonalDictionary,
    playSound,
  } = useSettings();

  const [activeTab, setActiveTab] = useState<"ai" | "autocorrect" | "theme" | "display" | "audio" | "system">("ai");
  const [newWordInput, setNewWordInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [addFeedback, setAddFeedback] = useState<string | null>(null);
  
  // Sandbox testing
  const [sandboxText, setSandboxText] = useState("teh mando atempted to slah with a lighsaber on courscant");
  const [sandboxFixedCount, setSandboxFixedCount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleAddWord = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newWordInput.trim()) return;

    const success = addDictionaryWord(newWordInput.trim());
    if (success) {
      setAddFeedback(`Added "${newWordInput.trim()}" to personal lexicon!`);
      setNewWordInput("");
      setTimeout(() => setAddFeedback(null), 3000);
    } else {
      setAddFeedback(`"${newWordInput.trim()}" already exists in lexicon.`);
      setTimeout(() => setAddFeedback(null), 3000);
    }
  };

  const handleLoadPreset = (terms: string[]) => {
    let addedCount = 0;
    terms.forEach((term) => {
      if (addDictionaryWord(term)) {
        addedCount++;
      }
    });
    setAddFeedback(`Imported ${addedCount} terms from preset pack.`);
    setTimeout(() => setAddFeedback(null), 3000);
  };

  const filteredDictionary = personalDictionary.filter(word => 
    word.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  const handleSandboxCorrection = () => {
    const res = correctAllText(sandboxText, personalDictionary);
    setSandboxText(res.correctedText);
    setSandboxFixedCount(res.count);
    playSound("chime");
    setTimeout(() => setSandboxFixedCount(null), 4000);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--color-bg-panel)] border-2 border-[var(--color-primary)] w-full max-w-2xl max-h-[92vh] flex flex-col shadow-[0_0_30px_rgba(var(--rgb-primary),0.3)] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 md:p-5 border-b border-[var(--color-border)] bg-[var(--color-bg-deep)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              <Cpu size={20} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-[var(--color-primary)] font-black uppercase tracking-widest text-base md:text-lg flex items-center gap-2">
                Holo-Terminal Configuration
              </h2>
              <p className="text-[10px] text-[var(--color-primary-muted)] opacity-80 uppercase tracking-widest">
                Datapad OS v4.9 • Smart Auto-Correct & Tactical Protocols
              </p>
            </div>
          </div>
          <button 
            onClick={() => { playSound("click"); onClose(); }}
            className="p-1 text-[var(--color-primary-muted)] hover:text-white hover:bg-[var(--color-primary)]/20 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[var(--color-border)] bg-[var(--color-bg-main)] text-xs font-bold uppercase tracking-wider overflow-x-auto hide-scrollbar no-scrollbar shrink-0 select-none">
          <button
            onClick={() => { playSound("click"); setActiveTab("autocorrect"); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "autocorrect"
                ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 font-black"
                : "border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100"
            }`}
          >
            <Sparkles size={14} className="text-yellow-400" /> Auto-Correct & Lexicon
          </button>
          <button
            onClick={() => { playSound("click"); setActiveTab("theme"); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "theme"
                ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 font-black"
                : "border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100"
            }`}
          >
            <Shield size={14} /> Factions & Colors
          </button>
          <button
            onClick={() => { playSound("click"); setActiveTab("display"); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "display"
                ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 font-black"
                : "border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100"
            }`}
          >
            <Tv size={14} /> Hologram & FX
          </button>
          <button
            onClick={() => { playSound("click"); setActiveTab("audio"); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "audio"
                ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 font-black"
                : "border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100"
            }`}
          >
            <Volume2 size={14} /> Audio
          </button>
          <button
            onClick={() => { playSound("click"); setActiveTab("system"); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "system"
                ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 font-black"
                : "border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100"
            }`}
          >
            <Type size={14} /> Flow & Text
          </button>
          <button
            onClick={() => { playSound("click"); setActiveTab("ai"); }}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === "ai"
                ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 font-black"
                : "border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100"
            }`}
          >
            <Cpu size={14} /> AI Engine
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-6">
          
          {/* TAB 0: SMART AUTO-CORRECT & PERSONAL DICTIONARY */}
          {activeTab === "autocorrect" && (
            <div className="space-y-6">
              
              {/* Master Toggle */}
              <div className="p-4 border-2 border-[var(--color-primary)] bg-[var(--color-bg-main)] shadow-[0_0_15px_rgba(var(--rgb-primary),0.1)] flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <Sparkles size={16} className="text-yellow-400" />
                    Smart Auto-Correct & Lore Guard
                    {autoCorrectEnabled && (
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 uppercase tracking-widest font-mono">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--color-primary-muted)] opacity-80 leading-relaxed">
                    Instantly catches typos, formats Deep Space Empire terminology, capitalizes factions, planets, and references your Personal Lexicon during live roleplay typing.
                  </p>
                </div>
                <button
                  onClick={() => setAutoCorrectEnabled(!autoCorrectEnabled)}
                  className={`w-14 h-7 border transition-colors flex items-center px-1 shrink-0 ${
                    autoCorrectEnabled ? "border-[var(--color-primary)] bg-[var(--color-primary)]/25" : "border-[var(--color-border)] bg-black/40"
                  }`}
                >
                  <div className={`w-5 h-5 bg-[var(--color-primary)] transition-transform flex items-center justify-center font-bold text-[10px] text-black ${autoCorrectEnabled ? "translate-x-6" : "opacity-40"}`}>
                    {autoCorrectEnabled ? "ON" : "OFF"}
                  </div>
                </button>
              </div>

              {/* Personal Dictionary Management */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-deep)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-primary)] flex items-center gap-2">
                      <BookOpen size={15} /> Personal Roleplay Lexicon
                    </h3>
                    <p className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest">
                      Custom terms, character aliases, dialects, weapons & fighting forms ({personalDictionary.length} terms loaded)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={resetPersonalDictionary}
                      title="Reset to default Deep Space Empire lexicon"
                      className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider border border-[var(--color-border)] hover:border-[var(--color-primary)] text-[var(--color-primary-muted)] hover:text-white flex items-center gap-1 bg-[var(--color-bg-main)] transition-colors"
                    >
                      <RotateCcw size={11} /> Reset Defaults
                    </button>
                  </div>
                </div>

                {/* Add New Word Form */}
                <form onSubmit={handleAddWord} className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Add custom word (e.g., Valdrium Plate, Form VII: Eclipse, Kaldor)..."
                      value={newWordInput}
                      onChange={(e) => setNewWordInput(e.target.value)}
                      className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] px-3 py-2 text-xs text-white placeholder-[var(--color-primary-muted)]/50 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-black text-xs uppercase tracking-wider px-4 py-2 hover:bg-white transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Plus size={14} /> Add Word
                  </button>
                </form>

                {addFeedback && (
                  <div className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 flex items-center gap-2">
                    <Check size={13} /> {addFeedback}
                  </div>
                )}

                {/* Preset Packs */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[10px] uppercase font-bold tracking-widest text-[var(--color-primary-muted)] opacity-80 flex items-center gap-1">
                    <Layers size={11} /> Quick-Load Lore Packs:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_PACKS.map((pack) => (
                      <button
                        key={pack.name}
                        onClick={() => handleLoadPreset(pack.terms)}
                        className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-[var(--color-bg-main)] border border-[var(--color-border)] hover:border-[var(--color-primary)] text-[var(--color-primary)] hover:text-white flex items-center gap-1.5 transition-colors"
                      >
                        <span>{pack.icon}</span>
                        <span>{pack.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Search & Word Chips */}
                <div className="space-y-2 pt-2">
                  <div className="relative">
                    <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-primary-muted)]" />
                    <input
                      type="text"
                      placeholder="Filter dictionary words..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] pl-8 pr-3 py-1.5 text-[11px] text-white placeholder-[var(--color-primary-muted)]/50 focus:border-[var(--color-primary)] focus:outline-none"
                    />
                  </div>

                  <div className="max-h-44 overflow-y-auto p-2 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex flex-wrap gap-1.5 content-start">
                    {filteredDictionary.length === 0 ? (
                      <div className="w-full py-4 text-center text-xs text-[var(--color-primary-muted)] opacity-60">
                        {searchQuery ? "No matching terms in lexicon" : "Your personal lexicon is empty"}
                      </div>
                    ) : (
                      filteredDictionary.map((word) => (
                        <span
                          key={word}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono bg-[var(--color-bg-panel)] border border-[var(--color-border)] hover:border-[var(--color-primary)] text-white group transition-colors"
                        >
                          <span>{word}</span>
                          <button
                            onClick={() => removeDictionaryWord(word)}
                            title={`Remove "${word}"`}
                            className="text-[var(--color-primary-muted)] hover:text-red-400 opacity-60 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Interactive Testing Sandbox */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                    <Wand2 size={14} className="text-[var(--color-primary)]" /> Live Spellcheck & Lexicon Sandbox
                  </div>
                  <button
                    onClick={handleSandboxCorrection}
                    className="px-3 py-1 text-[10px] uppercase font-black tracking-widest bg-[var(--color-primary)] text-[var(--color-bg-deep)] hover:bg-white transition-colors"
                  >
                    Run Auto-Fix Test
                  </button>
                </div>
                <p className="text-[10px] text-[var(--color-primary-muted)] opacity-70">
                  Type a sample post below to test autocorrect and your personal lexicon in real time.
                </p>
                <textarea
                  rows={3}
                  value={sandboxText}
                  onChange={(e) => setSandboxText(e.target.value)}
                  className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-2.5 text-xs text-white font-mono focus:border-[var(--color-primary)] focus:outline-none"
                />
                {sandboxFixedCount !== null && (
                  <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                    <Check size={13} /> Corrected {sandboxFixedCount} term(s) matching galactic dictionaries & personal lexicon.
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 1: FACTION THEMES */}
          {activeTab === "theme" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold mb-1">
                  Faction Protocol Frequency (Interface Theme)
                </h3>
                <p className="text-[11px] text-[var(--color-primary-muted)] opacity-70">
                  Select your allegiance or aesthetic protocol to shift all holographic emitters across the terminal.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {FACTION_THEMES.map((t) => {
                  const isSelected = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTheme(t.id)}
                      className={`p-3 border text-left flex items-center justify-between transition-all group ${
                        isSelected
                          ? "border-2 border-[var(--color-primary)] bg-[var(--color-primary)]/15 shadow-[0_0_15px_rgba(var(--rgb-primary),0.2)]"
                          : "border-[var(--color-border)] bg-[var(--color-bg-main)] hover:border-white/40"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-none border border-white/20 flex items-center justify-center shadow-sm"
                          style={{ backgroundColor: t.color }}
                        >
                          {isSelected && <Check size={16} className="text-black font-bold" />}
                        </div>
                        <div>
                          <div className="font-bold text-xs uppercase tracking-wider text-white group-hover:text-[var(--color-primary)]">
                            {t.name}
                          </div>
                          <div className="text-[9px] uppercase tracking-widest opacity-60">
                            {t.subtitle}
                          </div>
                        </div>
                      </div>
                      <div 
                        className="w-3 h-3 rounded-full border"
                        style={{ borderColor: t.color, backgroundColor: isSelected ? t.color : "transparent" }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: DISPLAY & HOLOGRAPHIC FX */}
          {activeTab === "display" && (
            <div className="space-y-6">
              
              {/* Header & Status Indicator */}
              <div className="p-4 border-2 border-[var(--color-primary)] bg-[var(--color-bg-main)] shadow-[0_0_15px_rgba(var(--rgb-primary),0.15)] flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                    <Tv size={16} className="text-[var(--color-primary)] animate-pulse" />
                    Hologram & Visual Emitter Matrix
                  </div>
                  <p className="text-[10px] text-[var(--color-primary-muted)] opacity-80 uppercase tracking-widest font-mono">
                    Volumetric Projections • Laser Sweeps • Tactical CRT • Hyperdrive
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-[var(--color-primary)]/15 border border-[var(--color-primary)]/40 px-3 py-1 text-[10px] font-mono text-[var(--color-primary)] uppercase tracking-wider font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  EMITTERS ACTIVE
                </div>
              </div>

              {/* SECTION 1: HOLOGRAPHIC PROJECTION & INTERFERENCE FX */}
              <div className="space-y-3">
                <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold flex items-center gap-2">
                  <Activity size={14} /> 1. Holographic Projection & Signal FX
                </div>

                {/* Laser Scan Sweep */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                        <Scan size={14} className="text-[var(--color-primary)]" /> Holo-Laser Scan Sweep Beam
                      </div>
                      <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                        Gliding translucent sensor laser scanning the terminal viewport
                      </div>
                    </div>
                    <button
                      onClick={() => setHoloScanSweepEnabled(!holoScanSweepEnabled)}
                      className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                        holoScanSweepEnabled ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                      }`}
                    >
                      <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${holoScanSweepEnabled ? "translate-x-5" : "opacity-40"}`} />
                    </button>
                  </div>
                  {holoScanSweepEnabled && (
                    <div className="pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-primary-muted)]">Sweep Velocity:</span>
                      <div className="flex gap-2">
                        {(["slow", "standard", "pulse"] as HoloScanSpeed[]).map((spd) => (
                          <button
                            key={spd}
                            onClick={() => setHoloScanSpeed(spd)}
                            className={`px-2.5 py-1 text-[10px] font-mono uppercase font-bold tracking-wider border transition-colors ${
                              holoScanSpeed === spd
                                ? "bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]"
                                : "border-[var(--color-border)] text-[var(--color-primary-muted)] hover:border-white/40"
                            }`}
                          >
                            {spd}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Hologram Glitch & Signal Jitter */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                        <Zap size={14} className="text-yellow-400" /> Holo-Glitch & Transmission Jitter
                      </div>
                      <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                        Periodic chronocube transmission signal displacement & micro-glitches
                      </div>
                    </div>
                    <button
                      onClick={() => setHoloGlitchEnabled(!holoGlitchEnabled)}
                      className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                        holoGlitchEnabled ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                      }`}
                    >
                      <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${holoGlitchEnabled ? "translate-x-5" : "opacity-40"}`} />
                    </button>
                  </div>
                  {holoGlitchEnabled && (
                    <div className="pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-primary-muted)]">Interference Level:</span>
                      <div className="flex gap-2">
                        {(["subtle", "tactical", "overdrive"] as HoloGlitchIntensity[]).map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => setHoloGlitchIntensity(lvl)}
                            className={`px-2.5 py-1 text-[10px] font-mono uppercase font-bold tracking-wider border transition-colors ${
                              holoGlitchIntensity === lvl
                                ? "bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]"
                                : "border-[var(--color-border)] text-[var(--color-primary-muted)] hover:border-white/40"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Volumetric 3D Holo Depth */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Boxes size={14} className="text-[var(--color-primary)]" /> Volumetric 3D Holo-Tilt Depth
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Subtle perspective parallax elevation when hovering over tactical cards
                    </div>
                  </div>
                  <button
                    onClick={() => setHolo3DDepthEnabled(!holo3DDepthEnabled)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      holo3DDepthEnabled ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${holo3DDepthEnabled ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>

                {/* Chromatic Aberration */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Layers size={14} className="text-[var(--color-primary)]" /> Chromatic Aberration (RGB Dispersion)
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Prismatic cyan/red edge dispersion on illuminated text and tactical headers
                    </div>
                  </div>
                  <button
                    onClick={() => setHoloChromaticAberration(!holoChromaticAberration)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      holoChromaticAberration ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${holoChromaticAberration ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>
              </div>

              {/* SECTION 2: TACTICAL HUD & TELEMETRY */}
              <div className="space-y-3">
                <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold flex items-center gap-2">
                  <Crosshair size={14} /> 2. Tactical HUD & Telemetry Reticles
                </div>

                {/* Telemetry Corner Brackets */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Crosshair size={14} className="text-[var(--color-primary)]" /> Tactical HUD Corner Reticles [ + ]
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Sci-fi holographic target brackets on tactical datapad windows
                    </div>
                  </div>
                  <button
                    onClick={() => setHoloTelemetryCorners(!holoTelemetryCorners)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      holoTelemetryCorners ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${holoTelemetryCorners ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>

                {/* Aurebesh Watermark */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Compass size={14} className="text-[var(--color-primary)]" /> Galactic Astral Script Telemetry Watermark
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Ambient coordinate telemetry data stream in background corners
                    </div>
                  </div>
                  <button
                    onClick={() => setAurebeshWatermark(!aurebeshWatermark)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      aurebeshWatermark ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${aurebeshWatermark ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>

                {/* Interactive Cursor Trail */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <MousePointer size={14} className="text-[var(--color-primary)]" /> Holographic Stardust Cursor Trail
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Interactive cyan particle sparks following mouse movement
                    </div>
                  </div>
                  <button
                    onClick={() => setHoloCursorTrail(!holoCursorTrail)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      holoCursorTrail ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${holoCursorTrail ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>
              </div>

              {/* SECTION 3: CORE CRT & PHOSPHOR EMITTERS */}
              <div className="space-y-3">
                <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold flex items-center gap-2">
                  <Tv size={14} /> 3. Core Display, Phosphor & High Contrast
                </div>

                {/* CRT Display Toggle */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Tv size={14} className="text-[var(--color-primary)]" /> Retro CRT Terminal Display
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Authentic cathode phosphor flicker & glass vignette
                    </div>
                  </div>
                  <button
                    onClick={() => setCrtEnabled(!crtEnabled)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      crtEnabled ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${crtEnabled ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>

                {/* Scanlines Toggle */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Sliders size={14} className="text-[var(--color-primary)]" /> Holographic Interlacing (Scanlines)
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Subtle horizontal raster scanlines across the viewport
                    </div>
                  </div>
                  <button
                    onClick={() => setScanlinesEnabled(!scanlinesEnabled)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      scanlinesEnabled ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${scanlinesEnabled ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>

                {/* HUD Glow Bloom */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white">Holo-Bloom Glow Intensity</div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Adjust neon particle luminance and text halo
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(["subtle", "standard", "overdrive"] as GlowIntensity[]).map((g) => (
                      <button
                        key={g}
                        onClick={() => setGlowIntensity(g)}
                        className={`px-3 py-2 text-xs uppercase font-bold tracking-wider border transition-colors ${
                          glowIntensity === g
                            ? "bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]"
                            : "border-[var(--color-border)] text-[var(--color-primary-muted)] hover:border-white/40"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* High Contrast */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Eye size={14} className="text-[var(--color-primary)]" /> High Contrast Tactical Readability
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Pure deep blacks & high-contrast crisp text without overlapping borders
                    </div>
                  </div>
                  <button
                    onClick={() => setHighContrast(!highContrast)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      highContrast ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${highContrast ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>
              </div>

              {/* SECTION 4: HYPERSPACE & LIGHTSPEED VELOCITY */}
              <div className="space-y-3">
                <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold flex items-center gap-2">
                  <Sparkles size={14} /> 4. Hyperspace & Deep Space Emitters
                </div>

                {/* Starfield Particles */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                        <Sparkles size={14} className="text-[var(--color-primary)]" /> Background Hyperspace Starfield
                      </div>
                      <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                        Dynamic deep space stars & hyperspace warp simulation
                      </div>
                    </div>
                    <button
                      onClick={() => setStarfieldEnabled(!starfieldEnabled)}
                      className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                        starfieldEnabled ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                      }`}
                    >
                      <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${starfieldEnabled ? "translate-x-5" : "opacity-40"}`} />
                    </button>
                  </div>
                  {starfieldEnabled && (
                    <div className="pt-2 border-t border-[var(--color-border)]/60 flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-primary-muted)]">Hyperdrive Velocity:</span>
                      <div className="flex gap-2">
                        {(["drift", "hypercruise", "lightspeed"] as StarfieldSpeed[]).map((spd) => (
                          <button
                            key={spd}
                            onClick={() => setStarfieldSpeed(spd)}
                            className={`px-2.5 py-1 text-[10px] font-mono uppercase font-bold tracking-wider border transition-colors ${
                              starfieldSpeed === spd
                                ? "bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]"
                                : "border-[var(--color-border)] text-[var(--color-primary-muted)] hover:border-white/40"
                            }`}
                          >
                            {spd === "drift" ? "Drift" : spd === "hypercruise" ? "Hyper-Cruise" : "Lightspeed 🚀"}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Custom Holocron Emission Tint */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Palette size={14} className="text-[var(--color-primary)]" /> Chronocube Emission Tint Override
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Force custom laser/holo wavelength override across the entire terminal
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: "theme", label: "Theme Default", color: "transparent" },
                      { id: "cyan", label: "Aethelgard Prime Cyan", color: "#00f0ff" },
                      { id: "crimson", label: "Obsidian Crimson", color: "#ff2a4b" },
                      { id: "emerald", label: "Glacier Core Emerald", color: "#00ff88" },
                      { id: "amber", label: "Solara Dune Amber", color: "#ffb703" },
                      { id: "violet", label: "Neon Spire", color: "#c084fc" },
                      { id: "beskar", label: "Valdrium White", color: "#f8fafc" },
                    ].map((tint) => (
                      <button
                        key={tint.id}
                        onClick={() => setHoloColorTint(tint.id as HoloColorTint)}
                        className={`px-2.5 py-1.5 text-[10px] uppercase font-bold tracking-wider border flex items-center gap-1.5 transition-colors ${
                          holoColorTint === tint.id
                            ? "bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]"
                            : "border-[var(--color-border)] text-[var(--color-primary-muted)] hover:border-white/40"
                        }`}
                      >
                        {tint.color !== "transparent" && (
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: tint.color }} />
                        )}
                        <span className="truncate">{tint.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: AUDIO SYNTHESIZER */}
          {activeTab === "audio" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold mb-1">
                  Synthetic Acoustic Interface
                </h3>
                <p className="text-[11px] text-[var(--color-primary-muted)] opacity-70">
                  Configure procedural WebAudio clicks, beeps, and starship reactor hums.
                </p>
              </div>

              {/* Master Audio Toggle */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                    <Volume2 size={14} className="text-[var(--color-primary)]" /> Master Interface Acoustics
                  </div>
                  <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                    Terminal chirps, comms beeps, and tactical alerts
                  </div>
                </div>
                <button
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                    audioEnabled ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                  }`}
                >
                  <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${audioEnabled ? "translate-x-5" : "opacity-40"}`} />
                </button>
              </div>

              {/* Sound Volume Slider */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-widest text-white">Chime & Click Volume</div>
                  <span className="text-xs font-mono text-[var(--color-primary)]">{Math.round(audioVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={audioVolume}
                  disabled={!audioEnabled}
                  onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
                  className="w-full h-1 bg-[var(--color-border)] rounded-none appearance-none cursor-pointer accent-[var(--color-primary)] disabled:opacity-40"
                />
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => playSound("click")}
                    disabled={!audioEnabled}
                    className="flex-1 py-1.5 px-2 text-[10px] uppercase font-bold tracking-wider border border-[var(--color-border)] bg-[var(--color-bg-panel)] hover:border-[var(--color-primary)] text-white disabled:opacity-40"
                  >
                    Test Click
                  </button>
                  <button
                    onClick={() => playSound("chime")}
                    disabled={!audioEnabled}
                    className="flex-1 py-1.5 px-2 text-[10px] uppercase font-bold tracking-wider border border-[var(--color-border)] bg-[var(--color-bg-panel)] hover:border-[var(--color-primary)] text-white disabled:opacity-40"
                  >
                    Test Chime
                  </button>
                  <button
                    onClick={() => playSound("holo")}
                    disabled={!audioEnabled}
                    className="flex-1 py-1.5 px-2 text-[10px] uppercase font-bold tracking-wider border border-[var(--color-border)] bg-[var(--color-bg-panel)] hover:border-[var(--color-primary)] text-white disabled:opacity-40"
                  >
                    Test Holo
                  </button>
                </div>
              </div>

              {/* Ambient Reactor Drone */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                      <Radio size={14} className="text-[var(--color-primary)]" /> Cockpit Reactor Ambient Hum
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                      Subtle sub-harmonic 55Hz starship room tone
                    </div>
                  </div>
                  <button
                    onClick={() => setAmbientHumEnabled(!ambientHum)}
                    className={`w-12 h-6 border transition-colors flex items-center px-1 ${
                      ambientHum ? "border-[var(--color-primary)] bg-[var(--color-primary)]/20" : "border-[var(--color-border)] bg-black/40"
                    }`}
                  >
                    <div className={`w-4 h-4 bg-[var(--color-primary)] transition-transform ${ambientHum ? "translate-x-5" : "opacity-40"}`} />
                  </button>
                </div>
                {ambientHum && (
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-[10px] text-[var(--color-primary-muted)] mb-1">
                      <span>Hum Level</span>
                      <span>{Math.round(ambientHumVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.05"
                      max="0.8"
                      step="0.05"
                      value={ambientHumVolume}
                      onChange={(e) => setAmbientHumVolume(parseFloat(e.target.value))}
                      className="w-full h-1 bg-[var(--color-border)] rounded-none appearance-none cursor-pointer accent-[var(--color-primary)]"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: DATA & TEXT FLOW */}
          {activeTab === "system" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold mb-1">
                  Data Stream & Typography
                </h3>
                <p className="text-[11px] text-[var(--color-primary-muted)] opacity-70">
                  Control text scale density and incoming transmission flow velocity.
                </p>
              </div>

              {/* Text Density */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-white">Terminal Text Scale & Density</div>
                  <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                    Adjust font size proportion across all tactical viewports
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(["compact", "standard", "large"] as TextDensity[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => setTextDensity(d)}
                      className={`px-3 py-2 text-xs uppercase font-bold tracking-wider border transition-colors ${
                        textDensity === d
                          ? "bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]"
                          : "border-[var(--color-border)] text-[var(--color-primary-muted)] hover:border-white/40"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transmission Speed */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-white">Transmission Stream Speed</div>
                  <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                    Simulate holographic teletype data feed speed in dialogues
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(["instant", "fast", "cinematic"] as TransmissionSpeed[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setTransmissionSpeed(s)}
                      className={`px-3 py-2 text-xs uppercase font-bold tracking-wider border transition-colors ${
                        transmissionSpeed === s
                          ? "bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]"
                          : "border-[var(--color-border)] text-[var(--color-primary-muted)] hover:border-white/40"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: AI ENGINE */}
          {activeTab === "ai" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold mb-1 flex items-center gap-2">
                  <Cpu size={14} /> AI Model Configuration
                </h3>
                <p className="text-[11px] text-[var(--color-primary-muted)] opacity-70">
                  Select the underlying cognitive core for roleplay and generative features.
                </p>
              </div>

              {/* AI Model Selection */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-white">Active Neural Model</div>
                  <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                    Choose between standard lightweight performance or advanced reasoning
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${aiModel === 'gemini-3.1-flash-lite' ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-white/40'}`}>
                    <input 
                      type="radio" 
                      name="aimodel" 
                      value="gemini-3.1-flash-lite"
                      checked={aiModel === 'gemini-3.1-flash-lite'}
                      onChange={() => setAiModel('gemini-3.1-flash-lite')}
                      className="accent-[var(--color-primary)]"
                    />
                    <div>
                      <div className="text-[11px] font-bold text-white uppercase tracking-wider">Gemini 3.1 Flash Lite</div>
                      <div className="text-[9px] text-[var(--color-primary-muted)] opacity-80 uppercase">Standard speed & reliability. Good for quick barks.</div>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${aiModel === 'gemini-3.7-flash' ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-white/40'}`}>
                    <input 
                      type="radio" 
                      name="aimodel" 
                      value="gemini-3.7-flash"
                      checked={aiModel === 'gemini-3.7-flash'}
                      onChange={() => setAiModel('gemini-3.7-flash')}
                      className="accent-[var(--color-primary)]"
                    />
                    <div>
                      <div className="text-[11px] font-bold text-white uppercase tracking-wider">Gemini 3.7 Flash</div>
                      <div className="text-[9px] text-[var(--color-primary-muted)] opacity-80 uppercase">Higher reasoning and richer atmospheric descriptions.</div>
                    </div>
                  </label>
                  
                  <label className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${aiModel === 'gemini-3.1-pro' ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-white/40'}`}>
                    <input 
                      type="radio" 
                      name="aimodel" 
                      value="gemini-3.1-pro"
                      checked={aiModel === 'gemini-3.1-pro'}
                      onChange={() => setAiModel('gemini-3.1-pro')}
                      className="accent-[var(--color-primary)]"
                    />
                    <div>
                      <div className="text-[11px] font-bold text-white uppercase tracking-wider">Gemini 3.1 Pro</div>
                      <div className="text-[9px] text-[var(--color-primary-muted)] opacity-80 uppercase">Maximum roleplay intelligence and narrative depth.</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Roleplay Intensity Mode */}
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-3 mt-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
                    <ShieldAlert size={14} className={aiRoleplayIntensity === "unleashed" ? "text-red-500" : "text-amber-500"} />
                    Narrative Intensity & Safety
                  </div>
                  <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 uppercase tracking-widest mt-0.5">
                    Adjusts behavioral filters for mature underworld and combat themes
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${aiRoleplayIntensity === 'pg' ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-white/40'}`}>
                    <input 
                      type="radio" 
                      name="intensity" 
                      value="pg"
                      checked={aiRoleplayIntensity === 'pg'}
                      onChange={() => setAiRoleplayIntensity('pg')}
                      className="accent-[var(--color-primary)]"
                    />
                    <div>
                      <div className="text-[11px] font-bold text-white uppercase tracking-wider">Standard (PG-13)</div>
                      <div className="text-[9px] text-[var(--color-primary-muted)] opacity-80">Strict safety. Normal Deep Space Empire action.</div>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${aiRoleplayIntensity === 'relaxed' ? 'border-amber-500 bg-amber-500/10' : 'border-[var(--color-border)] hover:border-white/40'}`}>
                    <input 
                      type="radio" 
                      name="intensity" 
                      value="relaxed"
                      checked={aiRoleplayIntensity === 'relaxed'}
                      onChange={() => setAiRoleplayIntensity('relaxed')}
                      className="accent-amber-500"
                    />
                    <div>
                      <div className="text-[11px] font-bold text-amber-500 uppercase tracking-wider">Relaxed (Mature)</div>
                      <div className="text-[9px] text-[var(--color-primary-muted)] opacity-80">Allows moderate swearing, spice smuggling, and underworld grit.</div>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${aiRoleplayIntensity === 'unleashed' ? 'border-red-500 bg-red-500/10' : 'border-[var(--color-border)] hover:border-white/40'}`}>
                    <input 
                      type="radio" 
                      name="intensity" 
                      value="unleashed"
                      checked={aiRoleplayIntensity === 'unleashed'}
                      onChange={() => setAiRoleplayIntensity('unleashed')}
                      className="accent-red-500"
                    />
                    <div>
                      <div className="text-[11px] font-bold text-red-500 uppercase tracking-wider">Unleashed (Adult 18+)</div>
                      <div className="text-[9px] text-[var(--color-primary-muted)] opacity-80">No holds barred. High violence, explicit themes, and heavy underworld combat.</div>
                    </div>
                  </label>
                </div>
              </div>

            </div>
          )}
        </div>
        {/* Footer */}
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-bg-deep)] flex items-center justify-between">
          <div className="text-[10px] text-[var(--color-primary-muted)] opacity-60 uppercase font-mono">
            Settings auto-saved to local memory crystal
          </div>
          <button
            onClick={() => { playSound("chime"); onClose(); }}
            className="bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-black text-xs uppercase tracking-widest px-6 py-2 hover:bg-white transition-colors"
          >
            Confirm & Close
          </button>
        </div>

      </div>
    </div>
  );
}
