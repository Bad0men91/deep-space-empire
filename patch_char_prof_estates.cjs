const fs = require('fs');
let content = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');

const target = `          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4 h-fit">
            <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Flag size={14} /> Galactic Reputation
            </h2>`;

const replacement = `          {/* Estates / Strongholds */}
          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4 h-fit">
            <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Home size={14} /> Estates & Strongholds
            </h2>
            {properties.length === 0 ? (
              <div className="text-[10px] opacity-60 uppercase tracking-widest bg-[#0b141e]/80 backdrop-blur-sm border border-[var(--color-border)] p-4 text-center">No properties owned.</div>
            ) : (
              <div className="space-y-2">
                {properties.map(prop => (
                  <button key={prop.firestoreId} onClick={() => navigate(\`/strongholds\`)} className="w-full text-left bg-[#0b141e]/80 backdrop-blur-sm p-3 border border-transparent hover:border-[#fcd34d] transition-colors flex items-center justify-between group">
                    <div className="flex flex-col">
                      <div className="text-sm font-bold text-white">{prop.name}</div>
                      <div className="text-[var(--color-primary-muted)] opacity-60 text-[9px] uppercase tracking-widest mt-1">Level {prop.level || 1} • {prop.id.replace(/_/g, ' ')}</div>
                    </div>
                    <ChevronLeft className="opacity-40 group-hover:opacity-100 group-hover:text-[#fcd34d] rotate-180 transition-colors" size={16} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4 h-fit">
            <h2 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-2 flex items-center gap-2">
              <Flag size={14} /> Galactic Reputation
            </h2>`;

content = content.replace(target, replacement);

if (!content.includes('import { Home } from "lucide-react"')) {
    content = content.replace("Star, Package, Flag,", "Star, Package, Flag, Home,");
}

fs.writeFileSync('src/components/CharacterProfile.tsx', content);
