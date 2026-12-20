import React, { useState, useEffect } from 'react';
import { useCharacter } from '../../contexts/CharacterContext';
import { getDb } from '../../lib/firebase';
import { doc, updateDoc, increment, collection, addDoc, onSnapshot, query, where } from 'firebase/firestore';
import { 
  PlayerBusiness, 
  StorefrontStockItem, 
  StorefrontStaffMember, 
  CustomerTransactionRecord 
} from '../../types';
import { 
  Store, 
  Coins, 
  Users, 
  TrendingUp, 
  Plus, 
  Trash2, 
  Star, 
  ShoppingBag, 
  ShieldCheck, 
  Smile, 
  Tag, 
  Sparkles, 
  CheckCircle2, 
  UserPlus, 
  Bot, 
  Flame, 
  Award,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTerminalSfx } from '../../lib/terminalAudio';
import { playUiClick, playCreditChime, playUpgradeFanfare } from '../../lib/audio';

const DEFAULT_CATALOG_ITEMS: StorefrontStockItem[] = [
  {
    id: 'stock_1',
    name: 'Modified VX-44 Heavy Pulse',
    category: 'Weapons',
    baseCost: 1200,
    sellingPrice: 2400,
    stockQuantity: 18,
    unitsSold: 42,
    totalRevenue: 100800,
    rarity: 'Rare'
  },
  {
    id: 'stock_2',
    name: 'Valkyrian Valdrium Plated Bracers',
    category: 'Armor',
    baseCost: 3500,
    sellingPrice: 6800,
    stockQuantity: 8,
    unitsSold: 15,
    totalRevenue: 102000,
    rarity: 'Masterwork'
  },
  {
    id: 'stock_3',
    name: 'Valkorian Reserve Aged Cantina Ale',
    category: 'Cantina Drinks',
    baseCost: 150,
    sellingPrice: 450,
    stockQuantity: 65,
    unitsSold: 180,
    totalRevenue: 81000,
    rarity: 'Common'
  },
  {
    id: 'stock_4',
    name: 'Class-1.0 Hyperdrive Motivator Ring',
    category: 'Ship Parts',
    baseCost: 4200,
    sellingPrice: 8500,
    stockQuantity: 5,
    unitsSold: 9,
    totalRevenue: 76500,
    rarity: 'Rare'
  }
];

const AVAILABLE_STAFF_CANDIDATES: StorefrontStaffMember[] = [
  {
    id: 'staff_1',
    name: 'Vaxen Karr',
    role: 'Storefront Clerk',
    hourlyWage: 60,
    efficiencyBoostPct: 15,
    customerTrafficBoostPct: 20,
    morale: 95,
    avatarUrl: ''
  },
  {
    id: 'staff_2',
    name: '2-RX Protocol Cashier',
    role: 'Cashier Synth-Unit',
    hourlyWage: 35,
    efficiencyBoostPct: 25,
    customerTrafficBoostPct: 10,
    morale: 100,
    avatarUrl: ''
  },
  {
    id: 'staff_3',
    name: 'Gorak (Valkyrian Enforcer)',
    role: 'Security Enforcer',
    hourlyWage: 90,
    efficiencyBoostPct: 10,
    customerTrafficBoostPct: 15,
    morale: 88,
    avatarUrl: ''
  },
  {
    id: 'staff_4',
    name: 'Zeela Vex',
    role: 'Marketing Slicer',
    hourlyWage: 120,
    efficiencyBoostPct: 20,
    customerTrafficBoostPct: 40,
    morale: 92,
    avatarUrl: ''
  }
];

const AI_CUSTOMER_NAMES = [
  { name: 'Senator Borsk Fey\'lya', archetype: 'Aethelgard Prime Senator' as const, avatar: '', comment: 'Exquisite merchandise! The Senate delegation will be frequent patrons.' },
  { name: 'Kaelen "Jumper" Voss', archetype: 'Smuggler Pilot' as const, avatar: '', comment: 'Great pulse components. Flew in from Vortex Maw just to buy out their stock!' },
  { name: 'Tarik Olar', archetype: 'Valkyrian Merc' as const, avatar: '', comment: 'Quality craftsmanship worthy of Clan Olar. Fair prices.' },
  { name: 'Captain Denvers', archetype: 'Imperial Officer' as const, avatar: '', comment: 'Clean establishment with swift transaction protocols.' }
];

interface StorefrontManagementViewProps {
  business: PlayerBusiness;
  onUpdateBusiness: (updated: PlayerBusiness) => void;
}

export default function StorefrontManagementView({
  business,
  onUpdateBusiness
}: StorefrontManagementViewProps) {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [catalog, setCatalog] = useState<StorefrontStockItem[]>(() => {
    const saved = localStorage.getItem(`storefront_catalog_${business.id}`);
    return saved ? JSON.parse(saved) : DEFAULT_CATALOG_ITEMS;
  });

  const [staff, setStaff] = useState<StorefrontStaffMember[]>(() => {
    const saved = localStorage.getItem(`storefront_staff_${business.id}`);
    return saved ? JSON.parse(saved) : [AVAILABLE_STAFF_CANDIDATES[0], AVAILABLE_STAFF_CANDIDATES[1]];
  });

  const [transactions, setTransactions] = useState<CustomerTransactionRecord[]>(() => {
    const saved = localStorage.getItem(`storefront_transactions_${business.id}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<StorefrontStockItem['category']>('Weapons');
  const [newItemCost, setNewItemCost] = useState(1000);
  const [newItemPrice, setNewItemPrice] = useState(2200);
  const [newItemQty, setNewItemQty] = useState(15);
  const [activeTab, setActiveTab] = useState<'shelves' | 'customers' | 'staff' | 'public_market'>('shelves');

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem(`storefront_catalog_${business.id}`, JSON.stringify(catalog));
  }, [catalog, business.id]);

  useEffect(() => {
    localStorage.setItem(`storefront_staff_${business.id}`, JSON.stringify(staff));
  }, [staff, business.id]);

  useEffect(() => {
    localStorage.setItem(`storefront_transactions_${business.id}`, JSON.stringify(transactions));
  }, [transactions, business.id]);

  // AI Customer Traffic Simulator: Periodically generates real customers buying items
  useEffect(() => {
    if (catalog.length === 0) return;

    const interval = setInterval(() => {
      // Check if stock available
      const inStockItems = catalog.filter(c => c.stockQuantity > 0);
      if (inStockItems.length === 0) return;

      const randomItem = inStockItems[Math.floor(Math.random() * inStockItems.length)];
      const randomCust = AI_CUSTOMER_NAMES[Math.floor(Math.random() * AI_CUSTOMER_NAMES.length)];
      const qtyPurchased = Math.min(randomItem.stockQuantity, Math.floor(Math.random() * 2) + 1);
      const totalPaid = randomItem.sellingPrice * qtyPurchased;

      const newTx: CustomerTransactionRecord = {
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        customerName: randomCust.name,
        customerArchetype: randomCust.archetype,
        customerAvatar: randomCust.avatar,
        itemName: randomItem.name,
        quantity: qtyPurchased,
        totalPaid,
        timestamp: Date.now(),
        reviewComment: randomCust.comment,
        ratingStars: 5
      };

      // Update catalog quantities and total revenue
      setCatalog(prev => prev.map(item => {
        if (item.id === randomItem.id) {
          return {
            ...item,
            stockQuantity: item.stockQuantity - qtyPurchased,
            unitsSold: item.unitsSold + qtyPurchased,
            totalRevenue: item.totalRevenue + totalPaid
          };
        }
        return item;
      }));

      setTransactions(prev => [newTx, ...prev.slice(0, 19)]); // keep last 20

      // Add revenue directly to business vault and character stats
      if (activeCharacter) {
        const db = getDb();
        updateDoc(doc(db, 'player_businesses', business.id), {
          vault: increment(totalPaid),
          totalLifetimeRevenue: increment(totalPaid)
        }).catch(err => console.warn(err));

        onUpdateBusiness({
          ...business,
          vault: (business.vault || 0) + totalPaid,
          totalLifetimeRevenue: (business.totalLifetimeRevenue || 0) + totalPaid
        });
      }
    }, 18000); // AI customer visits every 18 seconds!

    return () => clearInterval(interval);
  }, [catalog, business, activeCharacter]);

  const handleAddNewItem = () => {
    if (!newItemName.trim() || !activeCharacter) return;
    const totalCost = newItemCost * newItemQty;
    if ((activeCharacter.credits || 0) < totalCost) {
      alert(`Insufficient credits! Stocking ${newItemQty} units costs ${totalCost.toLocaleString()} credits.`);
      return;
    }

    try {
      playUiClick();
      const newItem: StorefrontStockItem = {
        id: `item_${Date.now()}`,
        name: newItemName,
        category: newItemCategory,
        baseCost: newItemCost,
        sellingPrice: newItemPrice,
        stockQuantity: newItemQty,
        unitsSold: 0,
        totalRevenue: 0,
        rarity: 'Rare'
      };

      setCatalog(prev => [...prev, newItem]);
      updateActiveCharacter({
        credits: (activeCharacter.credits || 0) - totalCost
      });

      setIsAddingItem(false);
      setNewItemName('');
      playCreditChime();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRestockItem = (itemId: string) => {
    if (!activeCharacter) return;
    const item = catalog.find(c => c.id === itemId);
    if (!item) return;

    const restockQty = 10;
    const cost = item.baseCost * restockQty;
    if ((activeCharacter.credits || 0) < cost) {
      alert(`Restocking requires ${cost.toLocaleString()} credits.`);
      return;
    }

    playUiClick();
    setCatalog(prev => prev.map(c => c.id === itemId ? { ...c, stockQuantity: c.stockQuantity + restockQty } : c));
    updateActiveCharacter({
      credits: (activeCharacter.credits || 0) - cost
    });
    playCreditChime();
  };

  const handleHireStaff = (candidate: StorefrontStaffMember) => {
    if (staff.some(s => s.id === candidate.id)) return;
    playUpgradeFanfare();
    setStaff(prev => [...prev, candidate]);
  };

  const handleFireStaff = (staffId: string) => {
    playUiClick();
    setStaff(prev => prev.filter(s => s.id !== staffId));
  };

  const totalStoreRevenue = catalog.reduce((sum, item) => sum + item.totalRevenue, 0);
  const totalUnitsSold = catalog.reduce((sum, item) => sum + item.unitsSold, 0);

  return (
    <div className="space-y-6">
      {/* Top Storefront Stat Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-slate-950/80 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Storefront Status</span>
            <span className="text-sm font-bold text-emerald-400 font-mono flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              OPEN & TRANSACTING
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Total Store Sales</span>
            <span className="text-sm font-bold text-cyan-300 font-mono">{totalStoreRevenue.toLocaleString()} CR</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Hired Staff</span>
            <span className="text-sm font-bold text-purple-300 font-mono">{staff.length} Active Employees</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Units Sold</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">{totalUnitsSold} Merchandise</span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => { playUiClick(); setActiveTab('shelves'); }}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-mono font-bold uppercase transition ${
            activeTab === 'shelves'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
          }`}
        >
          <Tag className="w-4 h-4 text-amber-400" />
          Stock Shelves & Pricing ({catalog.length})
        </button>

        <button
          onClick={() => { playUiClick(); setActiveTab('customers'); }}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-mono font-bold uppercase transition ${
            activeTab === 'customers'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
          }`}
        >
          <Users className="w-4 h-4 text-cyan-400" />
          AI Customer Live Feed ({transactions.length})
        </button>

        <button
          onClick={() => { playUiClick(); setActiveTab('staff'); }}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-mono font-bold uppercase transition ${
            activeTab === 'staff'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
          }`}
        >
          <UserPlus className="w-4 h-4 text-purple-400" />
          Staff & Payroll ({staff.length})
        </button>
      </div>

      {/* Tab: Stock Shelves */}
      {activeTab === 'shelves' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              Retail Product Inventory
            </h3>

            <button
              onClick={() => { playUiClick(); setIsAddingItem(true); }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-mono font-bold text-xs uppercase transition shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" />
              Stock New Merchandise
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {catalog.map(item => {
              const profitMargin = Math.round(((item.sellingPrice - item.baseCost) / item.baseCost) * 100);
              return (
                <div key={item.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-amber-400 border border-slate-700">
                        {item.category}
                      </span>
                      <h4 className="text-base font-bold text-white font-mono mt-1.5">{item.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${item.stockQuantity > 0 ? 'text-emerald-400 bg-emerald-950/60' : 'text-red-400 bg-red-950/60'}`}>
                      {item.stockQuantity > 0 ? `${item.stockQuantity} In Stock` : 'OUT OF STOCK'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Unit Cost</span>
                      <span className="text-slate-300 font-bold">{item.baseCost.toLocaleString()} CR</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Retail Price</span>
                      <span className="text-amber-400 font-bold">{item.sellingPrice.toLocaleString()} CR</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Markup</span>
                      <span className="text-emerald-400 font-bold">+{profitMargin}%</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs font-mono">
                    <span className="text-slate-400">Total Sold: {item.unitsSold} ({item.totalRevenue.toLocaleString()} CR)</span>
                    <button
                      onClick={() => handleRestockItem(item.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 hover:text-amber-300 text-xs font-mono font-bold"
                    >
                      + Restock 10 Units
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: AI Customer Live Feed */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              Live AI Customer Purchasing Stream
            </h3>
            <span className="text-xs font-mono text-cyan-400 animate-pulse">
              ● Live Galactic Foot Traffic Active
            </span>
          </div>

          <div className="space-y-3">
            {transactions.map(tx => (
              <div key={tx.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={(tx.customerAvatar) || undefined} alt={tx.customerName} className="w-10 h-10 rounded-full border border-cyan-500/40 object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-white font-mono">{tx.customerName}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400">
                        {tx.customerArchetype}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 italic">
                      "{tx.reviewComment}"
                    </p>
                    <span className="text-[10px] text-slate-500 font-mono block mt-1">
                      Bought {tx.quantity}x {tx.itemName}
                    </span>
                  </div>
                </div>

                <div className="text-right font-mono flex-shrink-0">
                  <span className="text-sm font-bold text-emerald-400 block">+{tx.totalPaid.toLocaleString()} CR</span>
                  <div className="flex items-center justify-end gap-0.5 text-amber-400 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {transactions.length === 0 && (
              <div className="p-8 rounded-xl bg-slate-900 border border-slate-800 text-center text-xs font-mono text-slate-400">
                Customers are currently walking the promenade. The next patron will purchase merchandise shortly.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Staff Management */}
      {activeTab === 'staff' && (
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              Active Storefront Employees ({staff.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {staff.map(member => (
                <div key={member.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img src={(member.avatarUrl) || undefined} alt={member.name} className="w-12 h-12 rounded-xl object-cover border border-purple-500/40" />
                    <div>
                      <h4 className="font-bold text-xs text-white font-mono">{member.name}</h4>
                      <span className="text-[10px] font-mono text-purple-400 block">{member.role}</span>
                      <span className="text-[10px] font-mono text-emerald-400 block">+{member.customerTrafficBoostPct}% Traffic • {member.hourlyWage} CR/hr</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleFireStaff(member.id)}
                    className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-800 transition"
                    title="Terminate Contract"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Available Hiring Pool */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-400" />
              Available Specialist Candidates
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {AVAILABLE_STAFF_CANDIDATES.filter(c => !staff.some(s => s.id === c.id)).map(candidate => (
                <div key={candidate.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img src={(candidate.avatarUrl) || undefined} alt={candidate.name} className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
                    <div>
                      <h4 className="font-bold text-xs text-white font-mono">{candidate.name}</h4>
                      <span className="text-[10px] font-mono text-amber-400 block">{candidate.role}</span>
                      <span className="text-[10px] font-mono text-slate-400 block">Wage: {candidate.hourlyWage} CR/hr • +{candidate.customerTrafficBoostPct}% Foot Traffic</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleHireStaff(candidate)}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs uppercase"
                  >
                    Hire Staff
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Stock New Merchandise */}
      {isAddingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-amber-500/40 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-amber-300 font-mono">Stock New Product Line</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Merchandise Name</label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Helion Gas Canister"
                  className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1">Category</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value as any)}
                    className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs outline-none focus:border-amber-400"
                  >
                    <option value="Weapons">Weapons</option>
                    <option value="Armor">Armor</option>
                    <option value="Ship Parts">Ship Parts</option>
                    <option value="Cantina Drinks">Cantina Drinks</option>
                    <option value="Contraband">Contraband</option>
                    <option value="Luxury & Art">Luxury & Art</option>
                    <option value="Raw Alloys">Raw Alloys</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1">Wholesale Unit Cost</label>
                  <input
                    type="number"
                    value={newItemCost}
                    onChange={(e) => setNewItemCost(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1">Retail Selling Price</label>
                  <input
                    type="number"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1">Initial Stock Quantity</label>
                  <input
                    type="number"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setIsAddingItem(false)}
                className="px-4 py-2 text-xs font-mono text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleAddNewItem}
                className="px-6 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-mono font-bold text-xs uppercase"
              >
                Purchase & Stock ({(newItemCost * newItemQty).toLocaleString()} CR)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
