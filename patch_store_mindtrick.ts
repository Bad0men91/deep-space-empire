import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/Store.tsx', 'utf-8');

const itemMapAnchor = `        {filteredItems.map(item => (
          <div key={item.id} className="glass-panel border border-[var(--color-border)] flex flex-col hover:border-[var(--color-primary)] transition-colors group overflow-hidden">`;

const newItemMapAnchor = `        {filteredItems.map(item => {
          const hasMindTrick = activeCharacter?.perks?.includes('jedi_mind_trick');
          const finalPrice = hasMindTrick ? Math.floor(item.price * 0.9) : item.price;
          
          return (
          <div key={item.id} className="glass-panel border border-[var(--color-border)] flex flex-col hover:border-[var(--color-primary)] transition-colors group overflow-hidden">`;
content = content.replace(itemMapAnchor, newItemMapAnchor);

const priceDisplayAnchor = `                  <span className="font-mono text-sm group-hover:text-[var(--color-primary)] transition-colors">{item.price.toLocaleString()} ‡</span>`;
const newPriceDisplayAnchor = `                  <span className="font-mono text-sm group-hover:text-[var(--color-primary)] transition-colors">
                    {hasMindTrick && <span className="line-through opacity-50 mr-2 text-xs">{item.price.toLocaleString()}</span>}
                    {finalPrice.toLocaleString()} ‡
                  </span>`;
content = content.replace(priceDisplayAnchor, newPriceDisplayAnchor);

// Now patch the purchase logic to use finalPrice
const purchaseAnchor = `  const handlePurchase = async (item: StoreItem) => {
    if (!auth.currentUser) return alert("Must be logged in");
    if (!(activeCharacter?.id)) return alert("Must select a character to receive the item");

    const db = getDb();
    if (!activeCharacter) { alert('Select a character first.'); return; }
      const userRef = doc(db, 'characters', activeCharacter.id);
    
    try {
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) return;
      
      const credits = userDoc.data().credits || 0;
      if (credits < item.price) {`;

const newPurchaseAnchor = `  const handlePurchase = async (item: StoreItem) => {
    if (!auth.currentUser) return alert("Must be logged in");
    if (!(activeCharacter?.id)) return alert("Must select a character to receive the item");

    const hasMindTrick = activeCharacter?.perks?.includes('jedi_mind_trick');
    const finalPrice = hasMindTrick ? Math.floor(item.price * 0.9) : item.price;

    const db = getDb();
    if (!activeCharacter) { alert('Select a character first.'); return; }
      const userRef = doc(db, 'characters', activeCharacter.id);
    
    try {
      const userDoc = await getDoc(userRef);
      if (!userDoc.exists()) return;
      
      const credits = userDoc.data().credits || 0;
      if (credits < finalPrice) {`;
content = content.replace(purchaseAnchor, newPurchaseAnchor);

const deductAnchor = `      // Deduct credits
      await updateDoc(userRef, {
        credits: increment(-item.price)
      });`;

const newDeductAnchor = `      // Deduct credits
      await updateDoc(userRef, {
        credits: increment(-finalPrice)
      });`;
content = content.replace(deductAnchor, newDeductAnchor);

const mapEndAnchor = `              </div>
            </div>
          </div>
        ))}
      </div>`;

const newMapEndAnchor = `              </div>
            </div>
          </div>
        );})}
      </div>`;
content = content.replace(mapEndAnchor, newMapEndAnchor);

writeFileSync('src/components/Store.tsx', content);
