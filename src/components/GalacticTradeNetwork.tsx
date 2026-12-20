import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, updateDoc, increment, getDoc } from 'firebase/firestore';
import { GTNListing } from '../types';
import { ShoppingCart, Tag, Coins, Clock, Search, Filter, Plus, Package, X, ShieldAlert, Globe } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';
import ItemImage from './ItemImage';

export default function GalacticTradeNetwork() {
  const { activeCharacter } = useCharacter();
  const [listings, setListings] = useState<GTNListing[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedItemName, setSelectedItemName] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [listingPrice, setListingPrice] = useState(100);

  useEffect(() => {
    const db = getDb();
    const q = query(collection(db, 'gtn_listings'));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as GTNListing));
      // Sort by newest
      data.sort((a, b) => b.listedAt - a.listedAt);
      setListings(data);
    });
    return () => unsub();
  }, []);

  const handleBuy = async (listing: GTNListing) => {
    if (!activeCharacter) return;
    if (activeCharacter.id === listing.sellerId) {
      alert("You cannot buy your own listing!");
      return;
    }
    if (activeCharacter.credits < listing.price) {
      alert("Insufficient credits!");
      return;
    }
    playTerminalSfx('confirm');

    const db = getDb();
    try {
      // Deduct from buyer
      const buyerRef = doc(db, 'characters', activeCharacter.id);
      await updateDoc(buyerRef, {
        credits: increment(-listing.price),
        [`salvageMaterials.${listing.itemName}`]: increment(listing.quantity)
      });

      // Add to seller
      const sellerRef = doc(db, 'characters', listing.sellerId);
      const sellerSnap = await getDoc(sellerRef);
      if (sellerSnap.exists()) {
        await updateDoc(sellerRef, {
          credits: increment(listing.price)
        });
      }

      // Add receipt to seller's log
      await addDoc(collection(db, 'captain_logs'), {
        characterId: listing.sellerId,
        characterName: listing.sellerName,
        title: `GTN Sale: ${listing.itemName}`,
        entryType: 'Commerce',
        planetOrSector: 'Galactic Trade Network',
        content: `Sold ${listing.quantity}x ${listing.itemName} for ${listing.price} credits.`,
        classification: 'Public',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      // Remove listing
      await deleteDoc(doc(db, 'gtn_listings', listing.id));
      alert(`Purchased ${listing.quantity}x ${listing.itemName} for ${listing.price} credits!`);
    } catch (err) {
      console.error(err);
      alert("Transaction failed. Item may have been purchased already.");
    }
  };

  const handleCancel = async (id: string) => {
     playTerminalSfx('error');
     const db = getDb();
     const listing = listings.find(l => l.id === id);
     if (!listing || !activeCharacter) return;

     try {
       // Return item to seller
       const sellerRef = doc(db, 'characters', activeCharacter.id);
       await updateDoc(sellerRef, {
         [`salvageMaterials.${listing.itemName}`]: increment(listing.quantity)
       });
       await deleteDoc(doc(db, 'gtn_listings', id));
     } catch (err) {
       console.error(err);
     }
  };

  const handleCreateListing = async () => {
    if (!activeCharacter || !selectedItemName || selectedQuantity < 1 || listingPrice < 1) return;
    
    const hasEnough = (activeCharacter.salvageMaterials?.[selectedItemName] || 0) >= selectedQuantity;
    if (!hasEnough) {
      alert("You don't have enough of that item to list.");
      return;
    }

    playTerminalSfx('click');
    const db = getDb();
    
    try {
      // Deduct from inventory
      const charRef = doc(db, 'characters', activeCharacter.id);
      await updateDoc(charRef, {
        [`salvageMaterials.${selectedItemName}`]: increment(-selectedQuantity)
      });

      // Create listing
      await addDoc(collection(db, 'gtn_listings'), {
        sellerId: activeCharacter.id,
        sellerName: activeCharacter.name,
        itemName: selectedItemName,
        category: 'material', // simplifying for now
        quantity: selectedQuantity,
        price: listingPrice,
        listedAt: Date.now()
      });

      setShowCreateModal(false);
      setSelectedItemName('');
      setListingPrice(100);
      setSelectedQuantity(1);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredListings = listings.filter(l => 
    l.itemName.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (filterCategory === 'all' || l.category === filterCategory)
  );

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-fade-in pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[var(--color-border)] pb-4">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-widest text-[var(--color-primary)] flex items-center gap-3">
            <Globe className="w-8 h-8" />
            Galactic Trade Network
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Live Player-to-Player Market Exchange
          </p>
        </div>
        
        <button 
          onClick={() => { playTerminalSfx('click'); setShowCreateModal(true); }}
          className="px-6 py-3 bg-[var(--color-primary)] hover:bg-white text-black font-bold uppercase tracking-widest text-xs rounded transition-colors flex items-center gap-2"
        >
          <Plus size={16} /> Create Listing
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items..."
            className="w-full bg-black/40 border border-[var(--color-border)] rounded pl-10 pr-4 py-2 text-white font-mono text-sm focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
      </div>

      <div className="glass-panel border border-[var(--color-border)] rounded overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/60 border-b border-[var(--color-border)] text-[10px] uppercase tracking-widest text-slate-400">
              <th className="p-4 font-bold">Item</th>
              <th className="p-4 font-bold">Seller</th>
              <th className="p-4 font-bold">Qty</th>
              <th className="p-4 font-bold text-right">Price</th>
              <th className="p-4 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {filteredListings.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400 font-mono text-sm italic">
                  No active listings found on the GTN.
                </td>
              </tr>
            ) : (
              filteredListings.map(listing => {
                const isMine = listing.sellerId === activeCharacter?.id;
                return (
                  <tr key={listing.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-black/60 border border-[var(--color-border)] rounded flex items-center justify-center p-1">
                          <ItemImage itemId={listing.itemName} name={listing.itemName} category={listing.category} imageUrl="" collectionName="items" className="w-full h-full object-contain opacity-70 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <span className="font-bold text-slate-200 capitalize text-sm">{listing.itemName.replace(/_/g, ' ')}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-mono text-[var(--color-primary)]">{listing.sellerName}</span>
                    </td>
                    <td className="p-4 text-slate-300 font-mono text-sm">x{listing.quantity}</td>
                    <td className="p-4 text-right">
                      <span className="text-[#fcd34d] font-bold font-mono text-sm flex items-center justify-end gap-1">
                        {listing.price.toLocaleString()} <Coins size={14} />
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {isMine ? (
                        <button onClick={() => handleCancel(listing.id)} className="px-3 py-1 bg-red-950/50 text-red-400 hover:bg-red-900 hover:text-white text-[10px] uppercase tracking-wider rounded border border-red-900/50 transition-colors">
                          Cancel
                        </button>
                      ) : (
                        <button onClick={() => handleBuy(listing)} className="px-4 py-1.5 bg-emerald-950/50 text-emerald-400 hover:bg-emerald-600 hover:text-black font-bold text-[10px] uppercase tracking-wider rounded border border-emerald-900/50 transition-colors flex items-center gap-2 ml-auto">
                          <ShoppingCart size={12} /> Buy
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showCreateModal && activeCharacter && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-[#05070a] border border-[var(--color-primary)] p-6 w-full max-w-md space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-[var(--color-primary)] uppercase tracking-widest flex items-center gap-2">
                <Tag size={18} /> Create Listing
              </h2>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-slate-400 mb-2">Select Item to Sell</label>
                <select 
                  value={selectedItemName} 
                  onChange={e => setSelectedItemName(e.target.value)}
                  className="w-full bg-black/40 border border-[var(--color-border)] rounded p-2 text-white font-mono text-sm focus:border-[var(--color-primary)] focus:outline-none"
                >
                  <option value="">-- Select Material --</option>
                  {Object.entries(activeCharacter.salvageMaterials || {}).map(([mat, qty]) => {
                    if (Number(qty) > 0) {
                      return <option key={mat} value={mat}>{mat.replace(/_/g, ' ')} (Owned: {qty})</option>;
                    }
                    return null;
                  })}
                </select>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-[10px] uppercase tracking-widest text-slate-400 mb-2">Quantity</label>
                  <input 
                    type="number" min="1" 
                    max={activeCharacter.salvageMaterials?.[selectedItemName] || 1}
                    value={selectedQuantity}
                    onChange={e => setSelectedQuantity(parseInt(e.target.value) || 1)}
                    className="w-full bg-black/40 border border-[var(--color-border)] rounded p-2 text-white font-mono text-sm focus:border-[var(--color-primary)] focus:outline-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-[10px] uppercase tracking-widest text-slate-400 mb-2">Total Price (‡)</label>
                  <input 
                    type="number" min="1" 
                    value={listingPrice}
                    onChange={e => setListingPrice(parseInt(e.target.value) || 100)}
                    className="w-full bg-black/40 border border-[var(--color-border)] rounded p-2 text-yellow-400 font-mono text-sm focus:border-yellow-400 focus:outline-none"
                  />
                </div>
              </div>

              <button 
                onClick={handleCreateListing}
                disabled={!selectedItemName || selectedQuantity < 1 || listingPrice < 1}
                className="w-full py-3 bg-[var(--color-primary)] hover:bg-white disabled:bg-slate-800 text-black font-bold uppercase tracking-widest text-sm transition-colors mt-2"
              >
                Post to Network
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
