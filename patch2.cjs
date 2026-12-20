const fs = require('fs');
let content = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');
const target = `<div className="grid grid-cols-1 md:grid-cols-2 gap-8">\n        <div className="space-y-8">\n          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4">`;
const replacement = `<div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          {/* FORCE ALIGNMENT & POWERS */}
          {character.force > 20 && (
            <div className="glass-panel border border-[var(--color-border)] p-6 relative overflow-hidden">
               {/* Background Glow */}
               <div className={\`absolute top-0 inset-x-0 h-1 transition-all duration-1000 \${(character.alignment || 0) < 0 ? 'bg-red-500 shadow-[0_0_20px_red]' : (character.alignment || 0) > 0 ? 'bg-blue-400 shadow-[0_0_20px_#60a5fa]' : 'bg-white'}\`} />
               
               <div className="flex flex-col md:flex-row gap-8 items-center">
                 <div className="flex-1 w-full space-y-4">
                   <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/70 flex justify-between">
                     <span>Force Alignment</span>
                     <span className={(character.alignment || 0) < -50 ? 'text-red-500 font-black' : (character.alignment || 0) > 50 ? 'text-blue-400 font-black' : 'text-white'}>
                       {(character.alignment || 0) < -50 ? 'Dark Side' : (character.alignment || 0) > 50 ? 'Light Side' : 'Gray / Balanced'} ({(character.alignment || 0)})
                     </span>
                   </h2>
                   
                   <div className="h-3 w-full bg-black border border-white/20 relative rounded-full overflow-hidden">
                     <div className="absolute inset-y-0 left-1/2 w-[1px] bg-white/50 z-10" />
                     {/* The bar fills from the center out */}
                     <div 
                       className="absolute inset-y-0 bg-red-600 shadow-[0_0_10px_red] transition-all duration-1000" 
                       style={{ 
                         right: '50%', 
                         width: \`\${Math.max(0, ((character.alignment || 0) * -1))}%\` 
                       }} 
                     />
                     <div 
                       className="absolute inset-y-0 bg-blue-500 shadow-[0_0_10px_blue] transition-all duration-1000" 
                       style={{ 
                         left: '50%', 
                         width: \`\${Math.max(0, (character.alignment || 0))}%\` 
                       }} 
                     />
                   </div>
                   <div className="flex justify-between text-[9px] uppercase tracking-widest text-white/40">
                     <span className="flex items-center gap-1"><Moon size={10} className="text-red-500" /> Dark</span>
                     <span className="flex items-center gap-1">Light <Sun size={10} className="text-blue-400" /></span>
                   </div>
                 </div>
                 
                 <div className="md:w-64 w-full pl-0 md:pl-8 md:border-l border-[var(--color-border)]">
                   <h3 className="text-[10px] uppercase font-bold text-[var(--color-primary)] tracking-widest mb-3 flex items-center gap-2">
                     <Zap size={12} /> Force Abilities
                   </h3>
                   {(!character.forcePowers || character.forcePowers.length === 0) ? (
                     <div className="text-[10px] text-white/50 italic">No abilities unlocked.</div>
                   ) : (
                     <div className="flex flex-wrap gap-2">
                       {character.forcePowers.map(p => (
                         <span key={p} className="text-[9px] uppercase tracking-widest px-2 py-1 bg-white/5 border border-white/10 text-white/80">
                           {p}
                         </span>
                       ))}
                     </div>
                   )}
                 </div>
               </div>
            </div>
          )}
          <div className="glass-panel border border-[var(--color-border)] p-6 flex flex-col space-y-4">`;
content = content.replace(target, replacement);
fs.writeFileSync('src/components/CharacterProfile.tsx', content);
