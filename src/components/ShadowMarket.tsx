import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, getDoc, deleteDoc, where, setDoc } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { Store, Coins, AlertCircle, ShoppingCart, Tag } from 'lucide-react';
import { InventoryItem } from '../types';

interface MarketListing {
  id: string;
  sellerId: string;
  sellerName: string;
  item: InventoryItem;
  price: number;
  createdAt: number;
  status: 'active' | 'sold';
}

export default function ShadowMarket() {
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [userCredits, setUserCredits] = useState(0);
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const [sellModal, setSellModal] = useState(false);
  const [myInventory, setMyInventory] = useState<InventoryItem[]>([]);
  const [sellItem, setSellItem] = useState<InventoryItem | null>(null);
  const [sellPrice, setSellPrice] = useState<number | ''>('');

  const auth = getFirebaseAuth();
  const { activeCharacter } = useCharacter();
  const db = getDb();

  useEffect(() => {
    if (!auth.currentUser) return;
    
    // Get user details
    if(!activeCharacter) return;
    const uRef = doc(db, 'characters', activeCharacter.id);
    const unsubUser = onSnapshot(uRef, (docSnap) => {
      if (docSnap.exists()) {
        setUserCredits(docSnap.data().credits || 0);
        setUserName(docSnap.data().name || 'Unknown');
      }
    });

    const invQ = query(collection(db, 'inventory'), where('characterId', '==', activeCharacter.id));
    const unsubInv = onSnapshot(invQ, (snap) => {
      setMyInventory(snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem)));
    });

    // Get listings
    const q = query(collection(db, 'market_listings'), orderBy('createdAt', 'desc'));
    const unsubMarket = onSnapshot(q, (snap) => {
      setListings(snap.docs.map(d => ({ id: d.id, ...d.data() } as MarketListing)));
      setLoading(false);
    });

    return () => {
      unsubUser();
      unsubInv();
      unsubMarket();
    };
  }, [activeCharacter, auth.currentUser]);

  const handleListForSale = async () => {
    if (!sellItem || !sellPrice || sellPrice <= 0 || !auth.currentUser) return;
    
    try {
      if (!activeCharacter) return;
      // Remove item from inventory
      await deleteDoc(doc(db, 'inventory', sellItem.id));

      // Add to market
      await addDoc(collection(db, 'market_listings'), {
        sellerId: activeCharacter.id,
        sellerName: userName,
        item: sellItem,
        price: Number(sellPrice),
        createdAt: Date.now(),
        status: 'active'
      });

      setSellModal(false);
      setSellItem(null);
      setSellPrice('');
    } catch (e) {
      console.error(e);
      alert("Failed to list item.");
    }
  };

  const handleBuy = async (listing: MarketListing) => {
    if (!auth.currentUser || listing.sellerId === activeCharacter?.id) return;
    if (userCredits < listing.price) {
      alert("Not enough credits!");
      return;
    }

    try {
      if (!activeCharacter) return;
      // Deduct credits
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: userCredits - listing.price
      });
      // Add item to buyer
      await setDoc(doc(db, 'inventory', listing.item.id || ('inv_' + Date.now())), {
        ...listing.item,
        characterId: activeCharacter.id,
        userId: auth.currentUser.uid
      });

      // Add credits to seller (requires transaction or admin function ideally, but we'll do simple client side for demo)
      const sellerRef = doc(db, 'characters', listing.sellerId);
      const sellerSnap = await getDoc(sellerRef);
      if (sellerSnap.exists()) {
        await updateDoc(sellerRef, {
          credits: (sellerSnap.data().credits || 0) + listing.price
        });
      }

      // Mark listing as sold or delete
      await deleteDoc(doc(db, 'market_listings', listing.id));
      alert(`Successfully purchased ${listing.item.name}!`);
      
      // Update Reputation for illegal trading
      
    } catch (e) {
      console.error(e);
      alert("Purchase failed.");
    }
  };

  const activeListings = listings.filter(l => l.status === 'active');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-[#f43f5e] tracking-widest uppercase flex items-center gap-3">
            <ShoppingCart className="text-[#f43f5e]" /> The Shadow Market
          </h1>
          <p className="text-[10px] tracking-[0.2em] uppercase text-white/60">Player-to-Player Trading Terminal</p>
        </div>
        <button 
          onClick={() => setSellModal(true)}
          className="bg-[var(--color-bg-panel)] border border-[#f43f5e] text-[#f43f5e] hover:bg-[#f43f5e] hover:text-white px-4 py-2 uppercase tracking-widest text-xs font-bold transition-colors flex items-center gap-2"
        >
          <Tag size={14} /> Sell Item
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-10 opacity-50 uppercase tracking-widest text-xs">Loading listings...</div>
        ) : activeListings.length === 0 ? (
          <div className="col-span-full bg-[var(--color-bg-panel)] border border-dashed border-[var(--color-border)] p-10 text-center flex flex-col items-center justify-center text-[var(--color-primary-muted)]">
            <ShoppingCart size={48} className="opacity-20 mb-4" />
            <p className="uppercase tracking-widest text-xs">The market is currently empty.</p>
          </div>
        ) : (
          activeListings.map(listing => (
            <div key={listing.id} className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-4 flex flex-col gap-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
                <Store size={64} />
              </div>
              <div className="z-10">
                <h3 className="text-[var(--color-primary)] font-bold uppercase tracking-wider">{listing.item.name}</h3>
                <p className="text-[10px] text-white/50 uppercase tracking-widest mb-2">Seller: {listing.sellerName}</p>
                <div className="text-sm text-white/80 line-clamp-2">{listing.item.description}</div>
              </div>
              
              <div className="mt-auto pt-4 border-t border-[var(--color-border)] flex items-center justify-between z-10">
                <div className="flex items-center gap-1 text-[#fcd34d] font-bold">
                  <Coins size={14} /> {(listing.price || 0).toLocaleString()}
                </div>
                {listing.sellerId === activeCharacter?.id ? (
                  <button 
                    onClick={async () => {
                      await setDoc(doc(db, 'inventory', listing.item.id || ('inv_' + Date.now())), {
                        ...listing.item,
                        characterId: activeCharacter!.id,
                        userId: auth.currentUser!.uid
                      });
                      await deleteDoc(doc(db, 'market_listings', listing.id));
                    }}
                    className="text-[10px] uppercase tracking-widest border border-[var(--color-border)] px-3 py-1 hover:bg-[var(--color-border)] transition-colors"
                  >
                    Cancel
                  </button>
                ) : (
                  <button 
                    onClick={() => handleBuy(listing)}
                    disabled={userCredits < listing.price}
                    className="bg-[var(--color-bg-deep)] border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black px-4 py-1 text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-[var(--color-primary)]"
                  >
                    {userCredits < listing.price ? 'Too Poor' : 'Buy'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {sellModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--color-bg-main)] border border-[var(--color-border)] p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-[#f43f5e] uppercase tracking-widest mb-4">List an Item</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1">Select Item to Sell</label>
                <select
                  className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white p-2 text-sm outline-none focus:border-[var(--color-primary)]"
                  value={sellItem?.id || ''}
                  onChange={e => setSellItem(myInventory.find(i => i.id === e.target.value) || null)}
                >
                  <option value="">-- Choose Item --</option>
                  {myInventory.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              {sellItem && (
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1">Price (Credits)</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white p-2 text-sm outline-none focus:border-[var(--color-primary)]"
                    value={sellPrice}
                    onChange={e => setSellPrice(Number(e.target.value))}
                    placeholder="Enter price..."
                  />
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <button 
                  onClick={() => { setSellModal(false); setSellItem(null); setSellPrice(''); }}
                  className="flex-1 border border-[var(--color-border)] text-white/70 hover:bg-[var(--color-border)] py-2 text-xs uppercase tracking-widest transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleListForSale}
                  disabled={!sellItem || !sellPrice || sellPrice <= 0}
                  className="flex-1 bg-[#f43f5e] text-white hover:bg-[#e11d48] py-2 text-xs uppercase tracking-widest font-bold transition-colors disabled:opacity-50"
                >
                  Confirm Listing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
