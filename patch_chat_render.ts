import { readFileSync, writeFileSync } from 'fs';

let content = readFileSync('src/components/RoleplayChat.tsx', 'utf-8');

const oldRender = `        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-[var(--color-primary-muted)] opacity-50 font-mono text-xs">
            No active comms...
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className="flex gap-4 group">
              <div className="w-10 h-10 bg-[var(--color-bg-panel)] border border-[var(--color-border)] flex-shrink-0 overflow-hidden">
                {msg.characterImageUrl ? (
                  <img src={msg.characterImageUrl} alt={msg.characterName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center opacity-50">
                    <User size={20} />
                  </div>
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

const newRender = `        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-[var(--color-primary-muted)] opacity-50 font-mono text-xs">
            No active comms...
          </div>
        ) : (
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
              <div className="w-10 h-10 bg-[var(--color-bg-panel)] border border-[var(--color-border)] flex-shrink-0 overflow-hidden">
                {msg.characterImageUrl ? (
                  <img src={msg.characterImageUrl} alt={msg.characterName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center opacity-50">
                    <User size={20} />
                  </div>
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
                ) : msg.type === 'roll' ? (
                   <div className="bg-black/50 border border-[var(--color-primary)]/50 p-2 inline-block rounded my-1">
                      <span className="text-[10px] text-[var(--color-primary)] font-bold uppercase tracking-widest">{msg.characterName} </span>
                      <span className="font-mono text-white text-sm">{msg.text}</span>
                   </div>
                ) : (
                   <p className="text-[var(--color-primary-muted)] opacity-80 text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                )}
              </div>
            </div>
          )
        })
        )}`;

content = content.replace(oldRender, newRender);
writeFileSync('src/components/RoleplayChat.tsx', content);
