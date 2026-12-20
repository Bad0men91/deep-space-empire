const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const regex1 = /                      \{rep\.fearIndex >= 70 && \(\n                        <span className="text-\[9px\] uppercase font-mono font-bold text-red-400 bg-red-950\/60 border border-red-800\/80 px-1\.5 py-0\.5 rounded flex items-center gap-1 shadow-sm">\n                          <Skull size=\{10\} \/> \{rep\.fearIndex\}% Dread Aura\n                        <\/span>\n                      \)\}\n                      \{rep\.respectIndex >= 85 && \(\n                        <span className="text-\[9px\] uppercase font-mono font-bold text-cyan-300 bg-cyan-950\/60 border border-cyan-800\/80 px-1\.5 py-0\.5 rounded flex items-center gap-1 shadow-sm">\n                          <Sparkles size=\{10\} \/> \{rep\.respectIndex\}% Reverence\n                        <\/span>\n                      \)\}/;
content = content.replace(regex1, '');

const regex2 = /                \{\/\* Dynamic Crowd \/ AI Scatter & Respect Atmospheric Effect \*\/\}\n                \{\(rep\.fearIndex >= 70 \|\| rep\.respectIndex >= 90\) && msg\.characterId !== 'ooc' && !locationId\.startsWith\('stronghold_'\) && !msg\.isIdleBark && \(\n                  <div className=\{`ml-8 md:ml-12 px-3 py-1\.5 rounded border text-\[11px\] font-serif italic \$\{rep\.auraTheme\.bg\} \$\{rep\.auraTheme\.border\} \$\{rep\.auraTheme\.text\} flex items-start gap-2 shadow-sm`\}>\n                    <Users size=\{13\} className="shrink-0 mt-0\.5" \/>\n                    <span>\n                      <strong className="not-italic font-sans uppercase font-bold text-\[9px\] tracking-wider mr-1\.5">\n                        Crowd Reaction:\n                      <\/strong>\n                      \{rep\.crowdScatterEffect\}\n                    <\/span>\n                  <\/div>\n                \)\}/;
content = content.replace(regex2, '');

const regex3 = /                  <span className="font-mono text-slate-300 font-normal text-\[9px\]">\n                    Fear: <strong className="text-red-400">\{rep\.fearIndex\}%<\/strong> \| Respect: <strong className="text-cyan-400">\{rep\.respectIndex\}%<\/strong>\n                  <\/span>/;
content = content.replace(regex3, '');

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
