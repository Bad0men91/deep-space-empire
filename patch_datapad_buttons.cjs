const fs = require('fs');
let content = fs.readFileSync('src/components/CaptainsDatapad.tsx', 'utf8');

const target = `        <button
          onClick={() => setActiveTab('audio_recorder')}
          className={\`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 \${
            activeTab === 'audio_recorder' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }\`}
        >
          <Mic className="w-4 h-4" />
          3. Voice Memo Recorder & Filter
        </button>
      </div>`;

const replacement = `        <button
          onClick={() => setActiveTab('audio_recorder')}
          className={\`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 \${
            activeTab === 'audio_recorder' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }\`}
        >
          <Mic className="w-4 h-4" />
          3. Voice Memo
        </button>
        <button
          onClick={() => setActiveTab('datacrons')}
          className={\`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 \${
            activeTab === 'datacrons' ? 'bg-cyan-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }\`}
        >
          <BookOpen className="w-4 h-4" />
          4. Lore & Datacrons
        </button>
      </div>`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/CaptainsDatapad.tsx', content);
