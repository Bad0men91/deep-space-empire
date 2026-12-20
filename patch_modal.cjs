const fs = require('fs');
let content = fs.readFileSync('src/components/TerminalSettingsModal.tsx', 'utf8');

const newTabBtn = `          <button
            onClick={() => { playSound("click"); setActiveTab("ai"); }}
            className={\`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap shrink-0 \$\{
              activeTab === "ai"
                ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary)]/10 font-black"
                : "border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100"
            }\`}
          >
            <Cpu size={14} /> AI Engine
          </button>`;

content = content.replace(
  '            <Sliders size={14} /> Typography & Streams\n          </button>',
  `            <Sliders size={14} /> Typography & Streams\n          </button>\n${newTabBtn}`
);

// We also need to add 'ai' to the initial state type
content = content.replace(
  'const [activeTab, setActiveTab] = useState<"autocorrect" | "theme" | "display" | "audio" | "system">("autocorrect");',
  'const [activeTab, setActiveTab] = useState<"autocorrect" | "theme" | "display" | "audio" | "system" | "ai">("ai");'
);

fs.writeFileSync('src/components/TerminalSettingsModal.tsx', content);
