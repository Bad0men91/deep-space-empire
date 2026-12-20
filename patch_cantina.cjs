const fs = require('fs');
let content = fs.readFileSync('src/components/Cantina.tsx', 'utf8');

const regex1 = /              <div className="flex items-center gap-3 text-\[9px\] font-mono text-slate-300">\n                <span>Fear: <strong className="text-red-400">\{reputation\.fearIndex\}%<\/strong><\/span>\n                <span>Respect: <strong className="text-cyan-400">\{reputation\.respectIndex\}%<\/strong><\/span>\n                <span className="text-amber-300\/80">\{reputation\.obedienceRating\}<\/span>\n              <\/div>/;
content = content.replace(regex1, '');

const regex2 = /      \{\/\* Atmospheric Room Demeanor Alert \*\/\}\n      <div className=\{`p-3 rounded border text-xs font-serif italic \$\{reputation\.auraTheme\.bg\} \$\{reputation\.auraTheme\.border\} \$\{reputation\.auraTheme\.text\} flex items-start gap-2\.5 shadow-md`\}>\n        <Users size=\{16\} className="shrink-0 mt-0\.5" \/>\n        <div>\n          <strong className="not-italic font-sans uppercase tracking-wider text-\[10px\] block font-bold mb-0\.5">\n            Atmospheric Crowd Stance:\n          <\/strong>\n          \{reputation\.crowdScatterEffect\}\n        <\/div>\n      <\/div>/;
content = content.replace(regex2, '');

fs.writeFileSync('src/components/Cantina.tsx', content);
