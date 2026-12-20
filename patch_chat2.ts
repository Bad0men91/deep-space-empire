import { readFileSync, writeFileSync } from 'fs';

let content = readFileSync('src/components/RoleplayChat.tsx', 'utf-8');

const oldHandleSendBlock = `      if (sentText.startsWith('/me ')) {
        type = 'action';
        sentText = sentText.substring(4);
      } else if (sentText.startsWith('/roll')) {
        type = 'roll';
        const parts = sentText.split(' ');
        let max = 20;
        let count = 1;
        if (parts[1]) {
           const match = parts[1].toLowerCase().match(/^(\\d+)d(\\d+)$/);
           if (match) {
             count = Math.min(10, parseInt(match[1]));
             max = parseInt(match[2]);
           } else {
             const m2 = parts[1].match(/^d(\\d+)$/);
             if (m2) max = parseInt(m2[1]);
             else max = parseInt(parts[1]) || 20;
           }
        }
        let results = [];
        let total = 0;
        for (let i = 0; i < count; i++) {
           const r = Math.floor(Math.random() * max) + 1;
           results.push(r);
           total += r;
        }
        const strResults = count > 1 ? \`[\${results.join(', ')}] = \${total}\` : \`\${total}\`;
        sentText = \`rolled a d\${max}: \${strResults}\`;
      } else if (sentText.startsWith('/scene ') && isAdmin) {
        type = 'scene';
        sentText = sentText.substring(7);
      }`;

const newHandleSendBlock = `      if (sentText.startsWith('/me ')) {
        type = 'action';
        sentText = sentText.substring(4);
      } else if (sentText.startsWith('/scene ') && isAdmin) {
        type = 'scene';
        sentText = sentText.substring(7);
      }`;

content = content.replace(oldHandleSendBlock, newHandleSendBlock);

// Now patch the rendering logic.
const oldRender = `        ) : (
          messages.map(msg => (
            <div key={msg.id} className="flex gap-4">
              <div className="w-10 h-10 bg-[var(--color-bg-panel)] border border-[var(--color-border)] flex-shrink-0 flex items-center justify-center overflow-hidden">
                {msg.characterImageUrl ? (
                  <img referrerPolicy="no-referrer" src={msg.characterImageUrl || undefined} alt={msg.characterName} className="w-full h-full object-cover" />
                ) : (
                  <User size={20} className="opacity-40 text-white" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm font-bold text-white uppercase tracking-wider">{msg.characterName}</span>
                  {msg.characterFaction && (
                    <span className="text-[9px] text-[var(--color-primary)] uppercase tracking-widest opacity-80">[{msg.characterFaction}]</span>
                  )}
                  <span className="text-[9px] text-white/40 ml-2">{new Date(msg.createdAt).toLocaleTimeString()}</span>
                </div>
                <p className="text-[var(--color-primary-muted)] opacity-80 text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))
        )}`;

const newRender = `        ) : (
          messages.map(msg => {
            if (msg.type === 'scene') {
               return (
                  <div key={msg.id} className="my-4 py-4 border-y border-[var(--color-primary)]/30 text-center relative group">
                    <div className="absolute inset-0 bg-[var(--color-primary)]/5 pointer-events-none" />
                    <span className="text-[9px] font-bold text-[var(--color-primary)] uppercase tracking-[0.3em] mb-2 block">Scene Description</span>
                    <p className="text-[#fcd34d] font-serif italic text-base leading-relaxed max-w-3xl mx-auto px-4">{msg.text}</p>
                  </div>
               );
            }
            return (
            <div key={msg.id} className="flex gap-4 group">
              <div className="w-10 h-10 bg-[var(--color-bg-panel)] border border-[var(--color-border)] flex-shrink-0 flex items-center justify-center overflow-hidden">
                {msg.characterImageUrl ? (
                  <img referrerPolicy="no-referrer" src={msg.characterImageUrl || undefined} alt={msg.characterName} className="w-full h-full object-cover" />
                ) : (
                  <User size={20} className="opacity-40 text-white" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm font-bold text-white uppercase tracking-wider">{msg.characterName}</span>
                  {msg.characterFaction && (
                    <span className="text-[9px] text-[var(--color-primary)] uppercase tracking-widest opacity-80">[{msg.characterFaction}]</span>
                  )}
                  <span className="text-[9px] text-white/40 ml-2">{new Date(msg.createdAt).toLocaleTimeString()}</span>
                </div>
                {msg.type === 'action' ? (
                   <p className="text-white/70 italic text-sm leading-relaxed whitespace-pre-wrap">{msg.characterName} {msg.text}</p>
                ) : (
                   <p className="text-[var(--color-primary-muted)] opacity-80 text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                )}
              </div>
            </div>
            );
          })
        )}`;

content = content.replace(oldRender, newRender);

writeFileSync('src/components/RoleplayChat.tsx', content);
