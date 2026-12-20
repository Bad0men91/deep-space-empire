const fs = require('fs');
let code = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

const fetchInvReplacement = `  const [characterInventory, setCharacterInventory] = useState<InventoryItem[]>([]);

  const fetchInventory = async () => {
    if (!auth.currentUser || !activeCharacter || !activeProperty) return;
    const db = getDb();
    try {
      const invQ = query(collection(db, 'inventory'), 
        where('characterId', '==', activeCharacter.id)
      );
      const snap = await getDocs(invQ);
      const allItems = snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));
      
      setInventory(allItems.filter(i => i.locationId === activeProperty.id));
      setCharacterInventory(allItems.filter(i => !i.locationId || i.locationId === ''));
    } catch (err) {
      console.error("Error fetching inventory:", err);
    }
  };

  const transferItem = async (item: InventoryItem, toVault: boolean) => {
    const db = getDb();
    try {
        await updateDoc(doc(db, 'inventory', item.id), {
            locationId: toVault ? activeProperty.id : ''
        });
        fetchInventory();
    } catch (e) {
        console.error(e);
        alert("Failed to transfer item.");
    }
  };`;

code = code.replace(/  const fetchInventory = async \(\) => \{[\s\S]*?  \};/m, fetchInvReplacement);

const storageTabReplacement = `                {activeTab === 'storage' && (
                    <div className="space-y-8">
                        <div>
                            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4 mb-4">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--color-primary)] flex items-center gap-2">
                                    <Package size={16} /> Secure Vault
                                </h3>
                                <div className="text-xs font-mono text-white/60">{inventory.length} Items Stored</div>
                            </div>
                            
                            {inventory.length === 0 ? (
                                <div className="p-12 text-center border border-dashed border-[var(--color-border)] opacity-50">
                                    <Package size={32} className="mx-auto mb-2 opacity-50" />
                                    <p className="text-[10px] uppercase tracking-widest">Vault is empty.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {inventory.map(item => (
                                        <div key={item.id} className="p-3 border border-[var(--color-border)] bg-black/20 flex flex-col">
                                            <div className="font-bold text-[var(--color-primary)] text-sm mb-1 uppercase tracking-wider">{item.name}</div>
                                            <div className="text-[10px] text-white/50 uppercase tracking-widest mb-2">{item.category}</div>
                                            <button 
                                                onClick={() => transferItem(item, false)}
                                                className="mt-auto pt-2 text-[10px] uppercase tracking-widest text-white/70 hover:text-[var(--color-primary)] border-t border-[var(--color-border)] text-left"
                                            >
                                                &uarr; Retrieve to Inventory
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4 mb-4">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-white/80 flex items-center gap-2">
                                    Your Pockets
                                </h3>
                                <div className="text-xs font-mono text-white/60">{characterInventory.length} Items</div>
                            </div>
                            
                            {characterInventory.length === 0 ? (
                                <div className="p-8 text-center opacity-50">
                                    <p className="text-[10px] uppercase tracking-widest">No items in pockets.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {characterInventory.map(item => (
                                        <div key={item.id} className="p-3 border border-[var(--color-border)] bg-black/40 flex flex-col opacity-80 hover:opacity-100 transition-opacity">
                                            <div className="font-bold text-white text-sm mb-1 uppercase tracking-wider">{item.name}</div>
                                            <div className="text-[10px] text-white/50 uppercase tracking-widest mb-2">{item.category}</div>
                                            <button 
                                                onClick={() => transferItem(item, true)}
                                                className="mt-auto pt-2 text-[10px] uppercase tracking-widest text-[#fcd34d] hover:text-white border-t border-[var(--color-border)] text-left"
                                            >
                                                &darr; Store in Vault
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}`;

code = code.replace(/                \{activeTab === 'storage' && \([\s\S]*?                \)\}/m, storageTabReplacement);

fs.writeFileSync('src/components/Stronghold.tsx', code);
