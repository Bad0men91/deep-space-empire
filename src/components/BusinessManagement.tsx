import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { 
  PlayerBusiness, 
  PropertyCatalogItem, 
  Companion, 
  BusinessIncident 
} from '../types';
import { 
  RANDOM_INCIDENTS_POOL, 
  calculateAccruedVaultRevenue, 
  calculateBusinessHourlyRate 
} from '../data/businessData';
import BusinessPortfolioView from './business/BusinessPortfolioView';
import RealEstateCatalogView from './business/RealEstateCatalogView';
import SupplyChainRouteView from './business/SupplyChainRouteView';
import SyndicateFranchiseView from './business/SyndicateFranchiseView';
import StorefrontManagementView from './business/StorefrontManagementView';
import EstablishmentRoleplayView from './business/EstablishmentRoleplayView';
import GalacticEstablishmentDirectoryView from './business/GalacticEstablishmentDirectoryView';
import CustomBusinessArchitectModal from './business/CustomBusinessArchitectModal';
import BusinessDetailDrawer from './business/BusinessDetailDrawer';
import IncidentResolutionModal from './business/IncidentResolutionModal';
import { 
  Building2, 
  Coins, 
  Sparkles, 
  Store, 
  Briefcase, 
  TrendingUp, 
  HelpCircle,
  AlertCircle,
  Truck,
  Building,
  ShoppingBag,
  Beer,
  Radio,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playUiClick, playCreditChime, playUpgradeFanfare } from '../lib/audio';
import { SupplyRoute, FranchiseContract, ShadowFrontOp } from '../types';

export default function BusinessManagement() {
  const { activeCharacter, updateActiveCharacter, characters } = useCharacter();
  
  // Navigation tabs: portfolio | galactic_directory | catalog | supply_chain | franchise | storefront
  const [activeTab, setActiveTab] = useState<'portfolio' | 'galactic_directory' | 'catalog' | 'supply_chain' | 'franchise' | 'storefront'>('portfolio');

  // Currently entered establishment (roleplay comms / interior view)
  const [enteringEstablishment, setEnteringEstablishment] = useState<PlayerBusiness | null>(null);

  // Businesses state
  const [businesses, setBusinesses] = useState<PlayerBusiness[]>([]);
  const [loading, setLoading] = useState(true);

  // Supply routes, Franchises, and Shadow fronts state
  const [supplyRoutes, setSupplyRoutes] = useState<SupplyRoute[]>(() => {
    const saved = localStorage.getItem('player_supply_routes');
    return saved ? JSON.parse(saved) : [];
  });
  const [franchises, setFranchises] = useState<FranchiseContract[]>(() => {
    const saved = localStorage.getItem('player_franchises');
    return saved ? JSON.parse(saved) : [];
  });
  const [shadowFronts, setShadowFronts] = useState<ShadowFrontOp[]>(() => {
    const saved = localStorage.getItem('player_shadow_fronts');
    return saved ? JSON.parse(saved) : [];
  });

  // Save changes to localStorage for instant persistence
  useEffect(() => {
    localStorage.setItem('player_supply_routes', JSON.stringify(supplyRoutes));
  }, [supplyRoutes]);

  useEffect(() => {
    localStorage.setItem('player_franchises', JSON.stringify(franchises));
  }, [franchises]);

  useEffect(() => {
    localStorage.setItem('player_shadow_fronts', JSON.stringify(shadowFronts));
  }, [shadowFronts]);

  // Modals & Drawers state
  const [selectedBusiness, setSelectedBusiness] = useState<PlayerBusiness | null>(null);
  const [isArchitectOpen, setIsArchitectOpen] = useState(false);
  const [activeIncidentData, setActiveIncidentData] = useState<{
    business: PlayerBusiness;
    incident: BusinessIncident;
  } | null>(null);

  // Companions state for stationing
  const [companions, setCompanions] = useState<Companion[]>([]);

  // 1. Real-time Firestore sync for businesses of active character
  useEffect(() => {
    if (!activeCharacter) {
      setBusinesses([]);
      setLoading(false);
      return;
    }

    const db = getDb();
    const q = query(
      collection(db, 'player_businesses'),
      where('characterId', '==', activeCharacter.id)
    );

    const unsub = onSnapshot(q, (snap) => {
      const bizList = snap.docs.map(d => ({ id: d.id, ...d.data() } as PlayerBusiness));
      setBusinesses(bizList);
      setLoading(false);

      // Keep selectedBusiness in sync if opened
      if (selectedBusiness) {
        const found = bizList.find(b => b.id === selectedBusiness.id);
        if (found) setSelectedBusiness(found);
      }
    }, (err) => {
      console.warn("Could not listen to player_businesses in real-time, using local state", err);
      setLoading(false);
    });

    return () => unsub();
  }, [activeCharacter?.id]);

  // 2. Fetch available companions for the character
  useEffect(() => {
    if (!activeCharacter) return;
    const db = getDb();
    const q = query(
      collection(db, 'companions'),
      where('characterId', '==', activeCharacter.id)
    );

    const unsub = onSnapshot(q, (snap) => {
      const compList = snap.docs.map(d => ({ id: d.id, ...d.data() } as Companion));
      setCompanions(compList);
    }, (err) => {
      console.warn("Could not fetch companions", err);
    });

    return () => unsub();
  }, [activeCharacter?.id]);

  // 3. Periodic dynamic incident spawner (Chance of random encounter at a business)
  useEffect(() => {
    if (!businesses.length) return;

    const interval = setInterval(() => {
      // 25% chance every 45 seconds to generate an incident on a random business that has none
      if (Math.random() < 0.25) {
        const candidateBusinesses = businesses.filter(b => !b.activeIncident);
        if (candidateBusinesses.length > 0) {
          const targetBiz = candidateBusinesses[Math.floor(Math.random() * candidateBusinesses.length)];
          const randomTemplate = RANDOM_INCIDENTS_POOL[Math.floor(Math.random() * RANDOM_INCIDENTS_POOL.length)];
          
          const newIncident: BusinessIncident = {
            id: `inc-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            title: randomTemplate.title,
            description: randomTemplate.description,
            severity: randomTemplate.severity,
            planet: targetBiz.planet,
            options: randomTemplate.options,
            expiresAt: Date.now() + (2 * 60 * 60 * 1000) // 2 hours
          };

          handleUpdateBusiness({
            ...targetBiz,
            activeIncident: newIncident
          });
        }
      }
    }, 45000);

    return () => clearInterval(interval);
  }, [businesses]);

  // Handler: Purchase property from Real Estate Catalog
  const handlePurchaseProperty = async (property: PropertyCatalogItem) => {
    if (!activeCharacter) return;
    const currentCredits = activeCharacter.credits || 0;
    if (currentCredits < property.price) {
      alert("Insufficient credits to acquire property!");
      return;
    }

    try {
      const db = getDb();
      const docRef = doc(collection(db, 'player_businesses'));

      const newBusiness: PlayerBusiness = {
        id: docRef.id,
        characterId: activeCharacter.id,
        userId: activeCharacter.userId,
        name: property.name,
        tagline: property.tagline,
        description: property.description,
        industry: property.industry,
        planet: property.planet,
        sectorName: property.sector,
        level: 1,
        propertyTier: property.propertyTier,
        specialization: property.recommendedSpecialization,
        iconName: property.iconName,
        bannerColor: '#f59e0b',
        baseHourlyRate: property.baseHourlyRate,
        vault: 0,
        vaultCapacity: property.vaultCapacity,
        lastCollected: Date.now(),
        totalLifetimeRevenue: 0,
        upgrades: {
          security: 1,
          automation: 1,
          luxury: 1,
          logistics: 1
        },
        staff: [],
        hiredSpecialists: [],
        securityRating: property.initialSecurity,
        customerSatisfaction: 85,
        createdAt: Date.now()
      };

      // Save business doc first, then deduct credits
      await setDoc(docRef, newBusiness);

      await updateActiveCharacter({
        credits: currentCredits - property.price
      });

      setActiveTab('portfolio');
    } catch (err: any) {
      console.error("Error creating business deed in Firestore:", err);
      throw err;
    }
  };

  // Handler: Create Custom Enterprise from Architect
  const handleCreateCustomBusiness = async (newBizData: Omit<PlayerBusiness, 'id'>) => {
    if (!activeCharacter) return;

    try {
      const db = getDb();
      const docRef = doc(collection(db, 'player_businesses'));

      const newBusiness: PlayerBusiness = {
        ...newBizData,
        id: docRef.id,
        characterId: activeCharacter.id,
        userId: activeCharacter.userId
      };

      // Deduct property creation cost from character
      const tierCosts: Record<string, number> = {
        'Small Kiosk': 20000,
        'Standard Shopfront': 45000,
        'Industrial Facility': 95000,
        'Galactic Megaplex': 195000
      };
      const cost = tierCosts[newBusiness.propertyTier] || 45000;
      const currentCredits = activeCharacter.credits || 0;

      await setDoc(docRef, newBusiness);

      await updateActiveCharacter({
        credits: Math.max(0, currentCredits - cost)
      });

      setActiveTab('portfolio');
    } catch (err: any) {
      console.error("Error creating custom enterprise:", err);
      alert(`Enterprise creation failed: ${err?.message || 'Permission denied'}`);
    }
  };

  // Handler: Update an existing business in Firestore
  const handleUpdateBusiness = async (updated: PlayerBusiness) => {
    try {
      const db = getDb();
      const docRef = doc(db, 'player_businesses', updated.id);
      await updateDoc(docRef, { ...updated });
    } catch (err) {
      console.error("Failed to update business in Firestore:", err);
    }
  };

  // Handler: Collect single business vault revenue
  const handleCollectBusiness = async (businessId: string, amount: number) => {
    if (!activeCharacter || amount <= 0) return;
    const currentCredits = activeCharacter.credits || 0;

    try {
      // Credit character's balance
      await updateActiveCharacter({
        credits: currentCredits + amount
      });

      // Reset business vault and update lastCollected
      const targetBiz = businesses.find(b => b.id === businessId);
      if (targetBiz) {
        await handleUpdateBusiness({
          ...targetBiz,
          vault: 0,
          lastCollected: Date.now(),
          totalLifetimeRevenue: (targetBiz.totalLifetimeRevenue || 0) + amount
        });
      }
    } catch (err) {
      console.error("Failed to collect revenue:", err);
    }
  };

  // Handler: Collect all businesses vault revenue at once
  const handleCollectAll = async () => {
    if (!activeCharacter) return;
    let totalAccrued = 0;

    try {
      const updatePromises = businesses.map(biz => {
        const accrued = calculateAccruedVaultRevenue(biz);
        totalAccrued += accrued;

        return handleUpdateBusiness({
          ...biz,
          vault: 0,
          lastCollected: Date.now(),
          totalLifetimeRevenue: (biz.totalLifetimeRevenue || 0) + accrued
        });
      });

      if (totalAccrued > 0) {
        const currentCredits = activeCharacter.credits || 0;
        await updateActiveCharacter({
          credits: currentCredits + totalAccrued
        });
        await Promise.all(updatePromises);
      }
    } catch (err) {
      console.error("Failed to collect all revenue:", err);
    }
  };

  // Handler: Liquidate business asset
  const handleLiquidateBusiness = async (businessId: string, liquidationValue: number) => {
    if (!activeCharacter) return;

    try {
      const db = getDb();
      await deleteDoc(doc(db, 'player_businesses', businessId));

      const currentCredits = activeCharacter.credits || 0;
      await updateActiveCharacter({
        credits: currentCredits + liquidationValue
      });
    } catch (err) {
      console.error("Failed to liquidate business:", err);
    }
  };

  // Handler: Open incident resolution modal
  const handleOpenIncident = (business: PlayerBusiness) => {
    if (!business.activeIncident) return;
    setActiveIncidentData({
      business,
      incident: business.activeIncident
    });
  };

  // Handler: Resolve incident choices
  const handleResolveIncident = async (chosenOptionIdx: number, success: boolean, reward: number, cost: number) => {
    if (!activeCharacter || !activeIncidentData) return;

    const { business } = activeIncidentData;
    const currentCredits = activeCharacter.credits || 0;
    const netCreditChange = reward - cost;

    if (netCreditChange !== 0) {
      await updateActiveCharacter({
        credits: Math.max(0, currentCredits + netCreditChange)
      });
    }

    // Clear active incident on business
    await handleUpdateBusiness({
      ...business,
      activeIncident: null,
      securityRating: success 
        ? Math.min(100, (business.securityRating || 50) + 5) 
        : Math.max(10, (business.securityRating || 50) - 5)
    });

    setActiveIncidentData(null);
  };

  // Handler: Add supply chain route
  const handleAddRoute = async (routeData: Omit<SupplyRoute, 'id' | 'establishedAt'>) => {
    if (!activeCharacter) return;
    const newRoute: SupplyRoute = {
      ...routeData,
      id: `route-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      establishedAt: Date.now()
    };
    setSupplyRoutes(prev => [newRoute, ...prev]);
  };

  // Handler: Remove supply chain route
  const handleRemoveRoute = async (routeId: string) => {
    setSupplyRoutes(prev => prev.filter(r => r.id !== routeId));
  };

  // Handler: Upgrade freighter
  const handleUpgradeFreighter = async (routeId: string) => {
    setSupplyRoutes(prev => prev.map(r => {
      if (r.id === routeId) {
        return {
          ...r,
          escortFighters: Math.min(4, r.escortFighters + 1),
          synergyMultiplier: r.synergyMultiplier + 0.1,
          pirateThreatPercent: Math.max(5, r.pirateThreatPercent - 10)
        };
      }
      return r;
    }));
  };

  // Handler: License Franchise
  const handleLicenseFranchise = async (contractData: Omit<FranchiseContract, 'id' | 'establishedAt'>) => {
    const newContract: FranchiseContract = {
      ...contractData,
      id: `fran-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      establishedAt: Date.now()
    };
    setFranchises(prev => [newContract, ...prev]);
  };

  // Handler: Establish Shadow Front
  const handleEstablishShadowFront = async (frontData: Omit<ShadowFrontOp, 'id' | 'lastCollected'>) => {
    const newFront: ShadowFrontOp = {
      ...frontData,
      id: `shadow-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      lastCollected: Date.now()
    };
    setShadowFronts(prev => [newFront, ...prev]);
  };

  // Handler: Collect Shadow Loot
  const handleCollectShadowLoot = async (frontId: string) => {
    const front = shadowFronts.find(f => f.id === frontId);
    if (!front || !activeCharacter) return;

    const lootAmount = front.illicitHourlyYield;
    const currentCredits = activeCharacter.credits || 0;
    await updateActiveCharacter({
      credits: currentCredits + lootAmount
    });

    setShadowFronts(prev => prev.map(f => {
      if (f.id === frontId) {
        return {
          ...f,
          imperialHeat: Math.min(100, f.imperialHeat + 15),
          lastCollected: Date.now()
        };
      }
      return f;
    }));
    alert(`Recovered ${lootAmount.toLocaleString()} Ᵽ in illicit black-market profits! (Imperial Heat rose by +15%)`);
  };

  // Handler: Bribe Imperial Authorities
  const handleBribeImperialAuthorities = async (frontId: string) => {
    if (!activeCharacter) return;
    const currentCredits = activeCharacter.credits || 0;
    const bribeCost = 5000;
    if (currentCredits < bribeCost) {
      alert("Insufficient credits to bribe Imperial inspectors!");
      return;
    }

    await updateActiveCharacter({
      credits: currentCredits - bribeCost
    });

    setShadowFronts(prev => prev.map(f => {
      if (f.id === frontId) {
        return {
          ...f,
          imperialHeat: Math.max(0, f.imperialHeat - 25)
        };
      }
      return f;
    }));
    alert("Imperial patrol officers bribed! Heat reduced by -25%.");
  };

  if (!activeCharacter) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6 text-center">
        <div className="max-w-md p-8 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <Building2 className="w-12 h-12 text-amber-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Commercial Holdings Terminal</h2>
          <p className="text-sm text-zinc-400">
            Please select or create an active character to manage commercial properties and business operations.
          </p>
        </div>
      </div>
    );
  }

  const ownedNames = businesses.map(b => b.name);
  const playerCredits = activeCharacter.credits || 0;

  return (
    <div className="min-h-screen bg-black text-zinc-100 pb-24">
      {/* Background Holographic Grid Accent */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/10 via-black to-black pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Main Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-800/80">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                Galactic Commerce & Holdings
              </span>
              <span className="text-xs text-zinc-400">Enterprise Empire Management</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <Building2 className="w-8 h-8 text-amber-400" />
              <span>Commercial Holdings Terminal</span>
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl">
              Construct, acquire, and oversee commercial operations across the galaxy. Manage staff, launch StarNet marketing campaigns, upgrade facilities, and harvest passive credit dividends.
            </p>
          </div>

          {/* Credits Balance Pill */}
          <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-xl flex items-center gap-4 shrink-0">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Operational Capital</div>
              <div className="text-xl font-extrabold text-amber-400">
                {playerCredits.toLocaleString()} <span className="text-xs text-zinc-400 font-semibold">Credits</span>
              </div>
            </div>
          </div>
        </div>

        {/* If user is inside an establishment (cantina/tavern/holding view), render full interior roleplay suite */}
        {enteringEstablishment ? (
          <EstablishmentRoleplayView
            business={enteringEstablishment}
            playerName={activeCharacter.name}
            playerFaction={activeCharacter.faction || 'Independent'}
            playerCredits={playerCredits}
            playerAvatarUrl={activeCharacter.imageUrl || ''}
            isOwner={enteringEstablishment.characterId === activeCharacter.id}
            onBack={() => setEnteringEstablishment(null)}
            onUpdateBusiness={handleUpdateBusiness}
            onCreditTransaction={async (delta: number) => {
              await updateActiveCharacter({
                credits: Math.max(0, playerCredits + delta)
              });
            }}
          />
        ) : (
          <>
            {/* Primary View Switcher Tabs */}
            <div className="flex flex-wrap items-center gap-3 border-b border-zinc-800 pb-2">
              <button
                onClick={() => {
                  playUiClick();
                  setActiveTab('portfolio');
                }}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                  activeTab === 'portfolio'
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>My Holdings ({businesses.length})</span>
              </button>

              <button
                onClick={() => {
                  playUiClick();
                  setActiveTab('galactic_directory');
                }}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                  activeTab === 'galactic_directory'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/20 font-black'
                    : 'text-amber-400/90 hover:text-amber-300 hover:bg-zinc-900 border border-amber-500/30'
                }`}
              >
                <Beer className="w-4 h-4" />
                <span>Galactic Venues & Taverns</span>
              </button>

              <button
                onClick={() => {
                  playUiClick();
                  setActiveTab('catalog');
                }}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                  activeTab === 'catalog'
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Real Estate Market</span>
              </button>

              <button
                onClick={() => {
                  playUiClick();
                  setActiveTab('supply_chain');
                }}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                  activeTab === 'supply_chain'
                    ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Truck className="w-4 h-4" />
                <span>Supply Lines ({supplyRoutes.length})</span>
              </button>

              <button
                onClick={() => {
                  playUiClick();
                  setActiveTab('franchise');
                }}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                  activeTab === 'franchise'
                    ? 'bg-purple-500 text-black shadow-lg shadow-purple-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>Franchises & Shadows ({franchises.length + shadowFronts.length})</span>
              </button>

              <button
                onClick={() => {
                  playUiClick();
                  setActiveTab('storefront');
                }}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                  activeTab === 'storefront'
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Storefront & AI Customers</span>
              </button>
            </div>

            {/* Tab 1: Portfolio View */}
            {activeTab === 'portfolio' && (
              <BusinessPortfolioView
                businesses={businesses}
                playerCredits={playerCredits}
                onSelectBusiness={(b) => setSelectedBusiness(b)}
                onEnterEstablishment={(b) => setEnteringEstablishment(b)}
                onCollectBusiness={handleCollectBusiness}
                onCollectAll={handleCollectAll}
                onOpenCustomArchitect={() => setIsArchitectOpen(true)}
                onBrowseRealEstate={() => setActiveTab('catalog')}
                onOpenIncident={handleOpenIncident}
              />
            )}

            {/* Tab 2: Galactic Establishments & Taverns Directory */}
            {activeTab === 'galactic_directory' && (
              <GalacticEstablishmentDirectoryView
                onEnterEstablishment={(b) => setEnteringEstablishment(b)}
                playerBusinesses={businesses}
              />
            )}

            {/* Tab 3: Real Estate Catalog */}
            {activeTab === 'catalog' && (
              <RealEstateCatalogView
                playerCredits={playerCredits}
                ownedBusinessNames={ownedNames}
                onPurchaseProperty={handlePurchaseProperty}
                onOpenCustomArchitect={() => setIsArchitectOpen(true)}
              />
            )}

        {/* Tab 3: Supply Chain Routes */}
        {activeTab === 'supply_chain' && (
          <SupplyChainRouteView
            businesses={businesses}
            playerCredits={playerCredits}
            routes={supplyRoutes}
            onAddRoute={handleAddRoute}
            onRemoveRoute={handleRemoveRoute}
            onUpgradeFreighter={handleUpgradeFreighter}
          />
        )}

        {/* Tab 4: Franchises & Shadow Fronts */}
        {activeTab === 'franchise' && (
          <SyndicateFranchiseView
            businesses={businesses}
            playerCredits={playerCredits}
            franchises={franchises}
            shadowFronts={shadowFronts}
            onLicenseFranchise={handleLicenseFranchise}
            onEstablishShadowFront={handleEstablishShadowFront}
            onCollectShadowLoot={handleCollectShadowLoot}
            onBribeImperialAuthorities={handleBribeImperialAuthorities}
          />
        )}

        {/* Tab 5: Retail Storefront & AI Customers */}
        {activeTab === 'storefront' && (
          <div className="space-y-6">
            {businesses.length > 0 ? (
              <StorefrontManagementView
                business={businesses[0]}
                onUpdateBusiness={(updated) => {
                  setBusinesses(prev => prev.map(b => b.id === updated.id ? updated : b));
                }}
              />
            ) : (
              <div className="p-12 rounded-3xl bg-zinc-900/80 border border-zinc-800 text-center space-y-4">
                <Store className="w-12 h-12 text-emerald-400 mx-auto opacity-70" />
                <h3 className="text-xl font-bold text-white">No Registered Commercial Storefronts</h3>
                <p className="text-sm text-zinc-400 max-w-md mx-auto">
                  Acquire or establish your first business holding from the Real Estate Market or Custom Architect to unlock staff hiring, retail shelving, and live AI customer foot traffic.
                </p>
                <button
                  onClick={() => {
                    playUiClick();
                    setActiveTab('catalog');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider"
                >
                  Browse Real Estate Catalog
                </button>
              </div>
            )}
          </div>
        )}
        </>
        )}

        {/* Custom Business Architect Sandbox Modal */}
        <AnimatePresence>
          {isArchitectOpen && (
            <CustomBusinessArchitectModal
              playerCredits={playerCredits}
              onClose={() => setIsArchitectOpen(false)}
              onCreateBusiness={handleCreateCustomBusiness}
            />
          )}
        </AnimatePresence>

        {/* Business Detail & Upgrades Drawer */}
        <AnimatePresence>
          {selectedBusiness && (
            <BusinessDetailDrawer
              business={selectedBusiness}
              playerCredits={playerCredits}
              availableCompanions={companions}
              onClose={() => setSelectedBusiness(null)}
              onEnterEstablishment={(b) => setEnteringEstablishment(b)}
              onUpdateBusiness={handleUpdateBusiness}
              onCollectRevenue={handleCollectBusiness}
              onLiquidateBusiness={handleLiquidateBusiness}
              onOpenIncident={handleOpenIncident}
            />
          )}
        </AnimatePresence>

        {/* Interactive Dynamic Incident Resolution Modal */}
        <AnimatePresence>
          {activeIncidentData && (
            <IncidentResolutionModal
              incident={activeIncidentData.incident}
              businessName={activeIncidentData.business.name}
              playerCredits={playerCredits}
              onResolve={handleResolveIncident}
              onClose={() => setActiveIncidentData(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
