const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

const hook = `  useEffect(() => {
    fetchProperties();
  }, [auth.currentUser, activeCharacter]);`;

const newHook = `  useEffect(() => {
    fetchProperties();
    fetchCompanions();
  }, [auth.currentUser, activeCharacter]);

  const fetchCompanions = async () => {
    if (!auth.currentUser || !activeCharacter) return;
    const db = getDb();
    try {
      const q = query(collection(db, 'companions'), where('characterId', '==', activeCharacter.id));
      const snap = await getDocs(q);
      const comps = snap.docs.map(d => ({ ...d.data(), id: d.id } as Companion));
      setCompanions(comps);
    } catch (e) {
      console.error(e);
    }
  };

  const stationCompanion = async (comp: Companion, strongholdId: string) => {
    const db = getDb();
    try {
      await updateDoc(doc(db, 'companions', comp.id), {
        stationedStrongholdId: strongholdId,
        currentActivity: 'Resting in quarters.'
      });
      fetchCompanions();
    } catch (e) {
      console.error(e);
    }
  };
  
  const removeCompanion = async (comp: Companion) => {
    const db = getDb();
    try {
      await updateDoc(doc(db, 'companions', comp.id), {
        stationedStrongholdId: null,
        currentActivity: 'Awaiting orders.'
      });
      fetchCompanions();
    } catch (e) {
      console.error(e);
    }
  };
`;

content = content.replace(hook, newHook);

const quartersView = `                                        {companions.length === 0 ? (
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
                                        )}`;

const newQuartersView = `                                        {companions.filter(c => c.stationedStrongholdId === activeProperty.id).length === 0 ? (
                                             <div className="text-[10px] text-white/50 uppercase tracking-widest text-center py-8 border border-dashed border-white/20">
                                                 No companions residing in this stronghold.
                                             </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {companions.filter(c => c.stationedStrongholdId === activeProperty.id).map(comp => (
                                                     <div key={comp.id} className="bg-black/60 border border-[var(--color-border)] p-4 rounded flex gap-4">
                                                         <div className="w-16 h-16 rounded overflow-hidden border border-[var(--color-primary)]">
                                                             <img src={comp.avatarUrl || 'https://images.unsplash.com/photo-1542646271-e945c84d7202?q=80&w=200&h=200&auto=format&fit=crop'} className="w-full h-full object-cover" />
                                                         </div>
                                                         <div className="flex-1">
                                                             <div className="font-bold text-white text-sm">{comp.name}</div>
                                                             <div className="text-[9px] uppercase tracking-widest text-[var(--color-primary)] mb-2">{comp.role}</div>
                                                             <div className="text-[10px] text-white/70 italic line-clamp-2">{comp.currentActivity || 'Resting in their quarters.'}</div>
                                                             <button 
                                                               onClick={() => removeCompanion(comp)}
                                                               className="text-[10px] text-red-400 hover:text-red-300 mt-2 uppercase tracking-widest block"
                                                             >
                                                               Dismiss from Stronghold
                                                             </button>
                                                         </div>
                                                     </div>
                                                ))}
                                            </div>
                                        )}

                                        <div className="mt-8">
                                            <h4 className="text-[11px] font-bold text-white uppercase tracking-widest border-b border-white/20 pb-2 mb-4">Available Companions (Affinity 80+)</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {companions.filter(c => c.affinity >= 80 && c.stationedStrongholdId !== activeProperty.id).map(comp => (
                                                     <div key={comp.id} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-3 rounded flex gap-3 items-center justify-between opacity-80 hover:opacity-100 transition-opacity">
                                                         <div className="flex items-center gap-3">
                                                           <div className="w-10 h-10 rounded overflow-hidden border border-white/20">
                                                               <img src={comp.avatarUrl || 'https://images.unsplash.com/photo-1542646271-e945c84d7202?q=80&w=200&h=200&auto=format&fit=crop'} className="w-full h-full object-cover" />
                                                           </div>
                                                           <div>
                                                               <div className="font-bold text-white text-[11px]">{comp.name}</div>
                                                               <div className="text-[9px] uppercase tracking-widest text-[var(--color-primary-muted)]">{comp.role}</div>
                                                           </div>
                                                         </div>
                                                         <button 
                                                           onClick={() => stationCompanion(comp, activeProperty.id)}
                                                           className="px-3 py-1.5 bg-[var(--color-primary)]/10 border border-[var(--color-primary)] text-[var(--color-primary)] text-[9px] uppercase tracking-widest hover:bg-[var(--color-primary)] hover:text-black transition-colors"
                                                         >
                                                           Assign to Quarters
                                                         </button>
                                                     </div>
                                                ))}
                                                {companions.filter(c => c.affinity >= 80 && c.stationedStrongholdId !== activeProperty.id).length === 0 && (
                                                    <div className="text-[10px] text-white/40 italic">No available companions meet the affinity requirement.</div>
                                                )}
                                            </div>
                                        </div>`;

content = content.replace(quartersView, newQuartersView);
fs.writeFileSync('src/components/Stronghold.tsx', content);
