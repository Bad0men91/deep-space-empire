import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/TradeNetwork.tsx', 'utf-8');

const anchor = `  const handleSell = async (item: InventoryItem, currentPrice: number) => {
    if (!auth.currentUser) return;
    const db = getDb();
    
    if (confirm(\`Sell \${item.name} for \${currentPrice} ‡?\`)) {
      try {
        await deleteDoc(doc(db, 'inventory', item.id));
        if(!activeCharacter) return;
const userRef = doc(db, 'characters', activeCharacter.id);
        const userSnap = await getDoc(userRef);
        if(userSnap.exists()){
          await updateDoc(userRef, { credits: userSnap.data().credits + currentPrice });
        }`;

const newAnchor = `  const handleSell = async (item: InventoryItem, currentPrice: number) => {
    if (!auth.currentUser) return;
    const db = getDb();
    
    let finalPrice = currentPrice;
    if (activeCharacter?.perks?.includes('force_choke')) {
      finalPrice = Math.floor(currentPrice * 1.20);
    }
    
    if (confirm(\`Sell \${item.name} for \${finalPrice} ‡?\`)) {
      try {
        await deleteDoc(doc(db, 'inventory', item.id));
        if(!activeCharacter) return;
const userRef = doc(db, 'characters', activeCharacter.id);
        const userSnap = await getDoc(userRef);
        if(userSnap.exists()){
          await updateDoc(userRef, { credits: userSnap.data().credits + finalPrice });
        }`;
content = content.replace(anchor, newAnchor);

writeFileSync('src/components/TradeNetwork.tsx', content);
