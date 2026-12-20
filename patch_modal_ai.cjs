const fs = require('fs');
let content = fs.readFileSync('src/components/TerminalSettingsModal.tsx', 'utf8');

// Ensure 'ai' is in the useState type and default to 'ai' for testing
content = content.replace(
  /const \[activeTab, setActiveTab\] = useState<.*?>\(.*?\);/,
  'const [activeTab, setActiveTab] = useState<"ai" | "autocorrect" | "theme" | "display" | "audio" | "system">("ai");'
);

// Add the AI Engine button to the navbar
if (!content.includes('setActiveTab("ai")')) {
  content = content.replace(
    /          <button\n            onClick=\{\(\) => \{ playSound\("click"\); setActiveTab\("system"\); \}\}[\s\S]*?<\/button>/,
    `$&
          <button
            onClick={() => { playSound("click"); setActiveTab("ai"); }}
            className={\`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 \$\{
              activeTab === "ai"
                ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 font-black"
                : "border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100"
            }\`}
          >
            <Cpu size={14} /> AI Engine
          </button>`
  );
}

// Ensure the variables are imported from context
content = content.replace(
  /    aiRoleplayIntensity,[\s\S]*?setAiRoleplayIntensity,/,
  `    aiRoleplayIntensity,
    setAiRoleplayIntensity,
    aiModel,
    setAiModel,`
);

// Add the AI tab content
if (!content.includes('activeTab === "ai"')) {
  const aiTabContent = `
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
                  <label className={\`flex items-center gap-3 p-3 border cursor-pointer transition-colors \$\{aiModel === 'gemini-3.1-flash-lite' ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-white/40'\}\`}>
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

                  <label className={\`flex items-center gap-3 p-3 border cursor-pointer transition-colors \$\{aiModel === 'gemini-3.7-flash' ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-white/40'\}\`}>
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
                  
                  <label className={\`flex items-center gap-3 p-3 border cursor-pointer transition-colors \$\{aiModel === 'gemini-3.1-pro' ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-white/40'\}\`}>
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
                  <label className={\`flex items-center gap-3 p-3 border cursor-pointer transition-colors \$\{aiRoleplayIntensity === 'pg' ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] hover:border-white/40'\}\`}>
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
                      <div className="text-[9px] text-[var(--color-primary-muted)] opacity-80">Strict safety. Normal Star Wars action.</div>
                    </div>
                  </label>

                  <label className={\`flex items-center gap-3 p-3 border cursor-pointer transition-colors \$\{aiRoleplayIntensity === 'relaxed' ? 'border-amber-500 bg-amber-500/10' : 'border-[var(--color-border)] hover:border-white/40'\}\`}>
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

                  <label className={\`flex items-center gap-3 p-3 border cursor-pointer transition-colors \$\{aiRoleplayIntensity === 'unleashed' ? 'border-red-500 bg-red-500/10' : 'border-[var(--color-border)] hover:border-white/40'\}\`}>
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
`;
  content = content.replace(
    /        <\/div>\n        \{\/\* Footer \*\/\}/,
    aiTabContent + '        </div>\n        {/* Footer */}'
  );
}

fs.writeFileSync('src/components/TerminalSettingsModal.tsx', content);
