const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

const target = `{activeTab === 'decorations' && (`;
const replacement = `{activeTab === 'quarters' && (
                                    <div className="space-y-6 animate-fade-in">
                                        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                                            <h3 className="text-sm font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2">
                                                <Users size={16} /> Companion Quarters
                                            </h3>
                                        </div>
                                        {companions.length === 0 ? (
                                             <div className="text-[10px] text-white/50 uppercase tracking-widest text-center py-8">
                                                 No companions residing in this stronghold.
                                             </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {companions.map(comp => (
                                                     <div key={comp.id} className="bg-black/60 border border-[var(--color-border)] p-4 rounded flex gap-4">
                                                         <div className="w-16 h-16 rounded overflow-hidden border border-[var(--color-primary)]">
                                                             <img src={comp.avatarUrl || 'https://images.unsplash.com/photo-1542646271-e945c84d7202?q=80&w=200&h=200&auto=format&fit=crop'} className="w-full h-full object-cover" />
                                                         </div>
                                                         <div className="flex-1">
                                                             <div className="font-bold text-white text-sm">{comp.name}</div>
                                                             <div className="text-[9px] uppercase tracking-widest text-[var(--color-primary)] mb-2">{comp.role}</div>
                                                             <div className="text-[10px] text-white/70 italic line-clamp-2">{comp.currentActivity || 'Resting in their quarters.'}</div>
                                                         </div>
                                                     </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                                
                                {activeTab === 'decorations' && (`

content = content.replace(target, replacement);
fs.writeFileSync('src/components/Stronghold.tsx', content);
