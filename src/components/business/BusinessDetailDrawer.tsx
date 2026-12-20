import React, { useState } from 'react';
import { 
  PlayerBusiness, 
  BusinessStaffMember, 
  Companion 
} from '../../types';
import { 
  SPECIALIST_CANDIDATES, 
  MARKETING_CAMPAIGNS, 
  calculateBusinessHourlyRate, 
  calculateAccruedVaultRevenue, 
  calculateBusinessPropertyValue 
} from '../../data/businessData';
import { 
  Building2, 
  Coins, 
  Shield, 
  Cpu, 
  Sparkles, 
  Truck, 
  Users, 
  Radio, 
  AlertTriangle, 
  ArrowUpCircle, 
  X, 
  Trash2, 
  Clock, 
  TrendingUp, 
  CheckCircle2, 
  UserPlus, 
  UserMinus, 
  Award,
  Zap,
  Activity,
  Flame,
  Wrench,
  Beer,
  Terminal,
  Target
} from 'lucide-react';
import { motion } from 'motion/react';
import { playUiClick, playCreditChime, playUpgradeFanfare, playAlert } from '../../lib/audio';

interface BusinessDetailDrawerProps {
  business: PlayerBusiness;
  playerCredits: number;
  availableCompanions: Companion[];
  onClose: () => void;
  onEnterEstablishment?: (business: PlayerBusiness) => void;
  onUpdateBusiness: (updated: PlayerBusiness) => Promise<void>;
  onCollectRevenue: (businessId: string, amount: number) => Promise<void>;
  onLiquidateBusiness: (businessId: string, liquidationValue: number) => Promise<void>;
  onOpenIncident: (business: PlayerBusiness) => void;
}

export default function BusinessDetailDrawer({
  business,
  playerCredits,
  availableCompanions,
  onClose,
  onEnterEstablishment,
  onUpdateBusiness,
  onCollectRevenue,
  onLiquidateBusiness,
  onOpenIncident
}: BusinessDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'upgrades' | 'staff' | 'marketing' | 'danger'>('overview');
  const [isProcessing, setIsProcessing] = useState(false);

  const hourlyRate = calculateBusinessHourlyRate(business);
  const accruedVault = calculateAccruedVaultRevenue(business);
  const liquidationValue = calculateBusinessPropertyValue(business);

  // Upgrade costs
  const nextLevelCost = business.level * 25000;
  const currentSecurityLevel = business.upgrades?.security || 1;
  const currentAutomationLevel = business.upgrades?.automation || 1;
  const currentLuxuryLevel = business.upgrades?.luxury || 1;
  const currentLogisticsLevel = business.upgrades?.logistics || 1;

  const securityUpgradeCost = currentSecurityLevel * 8000;
  const automationUpgradeCost = currentAutomationLevel * 10000;
  const luxuryUpgradeCost = currentLuxuryLevel * 12000;
  const logisticsUpgradeCost = currentLogisticsLevel * 9000;

  // Handle vault collection
  const handleCollect = async () => {
    if (accruedVault <= 0) return;
    setIsProcessing(true);
    playCreditChime();

    try {
      await onCollectRevenue(business.id, accruedVault);
      const updated: PlayerBusiness = {
        ...business,
        vault: 0,
        lastCollected: Date.now(),
        totalLifetimeRevenue: (business.totalLifetimeRevenue || 0) + accruedVault
      };
      await onUpdateBusiness(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle facility level upgrade
  const handleUpgradeLevel = async () => {
    if (playerCredits < nextLevelCost) {
      alert("Insufficient credits to upgrade facility tier.");
      return;
    }
    if (business.level >= 10) {
      alert("Facility has attained maximum Galactic Megacorp tier!");
      return;
    }

    setIsProcessing(true);
    playUpgradeFanfare();

    try {
      const updated: PlayerBusiness = {
        ...business,
        level: business.level + 1,
        vaultCapacity: Math.round(business.vaultCapacity * 1.3),
        securityRating: Math.min(100, (business.securityRating || 50) + 5)
      };
      await onUpdateBusiness(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle modular upgrade
  const handleModularUpgrade = async (type: 'security' | 'automation' | 'luxury' | 'logistics', cost: number) => {
    if (playerCredits < cost) {
      alert("Insufficient credits for this upgrade.");
      return;
    }

    const currentLvl = business.upgrades?.[type] || 1;
    if (currentLvl >= 5) {
      alert("Subsystem has reached maximum tier (Level 5).");
      return;
    }

    setIsProcessing(true);
    playUpgradeFanfare();

    try {
      const newUpgrades = {
        ...(business.upgrades || { security: 1, automation: 1, luxury: 1, logistics: 1 }),
        [type]: currentLvl + 1
      };

      const updated: PlayerBusiness = {
        ...business,
        upgrades: newUpgrades,
        securityRating: type === 'security' 
          ? Math.min(100, (business.securityRating || 50) + 12) 
          : business.securityRating
      };
      await onUpdateBusiness(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle hiring specialist
  const handleHireSpecialist = async (specialist: BusinessStaffMember) => {
    const existing = business.hiredSpecialists || [];
    if (existing.some(s => s.id === specialist.id)) {
      alert("Specialist is already stationed at this facility.");
      return;
    }
    if (existing.length >= 4) {
      alert("Staff roster is at maximum capacity (4 specialists).");
      return;
    }

    setIsProcessing(true);
    playUiClick();

    try {
      const updated: PlayerBusiness = {
        ...business,
        hiredSpecialists: [...existing, specialist]
      };
      await onUpdateBusiness(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle dismissing specialist
  const handleDismissSpecialist = async (staffId: string) => {
    setIsProcessing(true);
    playUiClick();

    try {
      const updated: PlayerBusiness = {
        ...business,
        hiredSpecialists: (business.hiredSpecialists || []).filter(s => s.id !== staffId)
      };
      await onUpdateBusiness(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle launching marketing campaign
  const handleLaunchCampaign = async (campaign: typeof MARKETING_CAMPAIGNS[0]) => {
    if (playerCredits < campaign.cost) {
      alert("Insufficient credits to fund this marketing broadcast.");
      return;
    }

    setIsProcessing(true);
    playCreditChime();

    try {
      const updated: PlayerBusiness = {
        ...business,
        activeCampaign: {
          name: campaign.name,
          multiplier: campaign.multiplier,
          endsAt: Date.now() + (campaign.durationHours * 60 * 60 * 1000)
        }
      };
      await onUpdateBusiness(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle liquidation
  const handleLiquidate = async () => {
    const confirmed = window.confirm(
      `Are you certain you wish to liquidate "${business.name}"? You will reclaim ${liquidationValue.toLocaleString()} Credits (70% asset value). This action cannot be reversed.`
    );
    if (!confirmed) return;

    setIsProcessing(true);
    try {
      await onLiquidateBusiness(business.id, liquidationValue);
      onClose();
    } catch (e) {
      console.error(e);
      setIsProcessing(false);
    }
  };

  const isCampaignActive = business.activeCampaign && business.activeCampaign.endsAt > Date.now();
  const campaignTimeLeftHours = isCampaignActive 
    ? Math.max(0, (business.activeCampaign!.endsAt - Date.now()) / (1000 * 60 * 60)).toFixed(1)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/75 backdrop-blur-sm">
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full max-w-2xl h-full bg-zinc-950 border-l border-zinc-800 text-zinc-100 flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Drawer Header */}
        <div className="p-6 border-b border-zinc-800/80 bg-zinc-900/70 relative">
          <button 
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4 pr-12">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center border shadow-lg shrink-0"
              style={{
                backgroundColor: `${business.bannerColor || '#f59e0b'}20`,
                borderColor: business.bannerColor || '#f59e0b',
                color: business.bannerColor || '#f59e0b'
              }}
            >
              {business.iconName === 'Beer' && <Beer className="w-7 h-7" />}
              {business.iconName === 'Wrench' && <Wrench className="w-7 h-7" />}
              {business.iconName === 'Shield' && <Shield className="w-7 h-7" />}
              {business.iconName === 'Coins' && <Coins className="w-7 h-7" />}
              {business.iconName === 'Flame' && <Flame className="w-7 h-7" />}
              {business.iconName === 'Zap' && <Zap className="w-7 h-7" />}
              {business.iconName === 'Activity' && <Activity className="w-7 h-7" />}
              {business.iconName === 'Cpu' && <Cpu className="w-7 h-7" />}
              {business.iconName === 'Terminal' && <Terminal className="w-7 h-7" />}
              {business.iconName === 'Target' && <Target className="w-7 h-7" />}
              {(!business.iconName || business.iconName === 'Building2') && <Building2 className="w-7 h-7" />}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Level {business.level}
                </span>
                <span className="text-xs text-zinc-400">{business.planet} • {business.sectorName || 'Central Hub'}</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                  {business.industry}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-wide">{business.name}</h2>
              <p className="text-xs text-zinc-400 italic">"{business.tagline || 'Premier galactic commercial venture'}"</p>
              
              {onEnterEstablishment && (
                <div className="pt-2">
                  <button
                    onClick={() => {
                      playUiClick();
                      onClose();
                      onEnterEstablishment(business);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 active:scale-95 transition-all"
                  >
                    <Beer className="w-4 h-4" />
                    <span>Step Inside Venue & Roleplay Comms</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-2 mt-5 border-t border-zinc-800/80 pt-4 overflow-x-auto text-xs">
            {[
              { id: 'overview', label: 'Vault & Overview', icon: Coins },
              { id: 'upgrades', label: 'Facility Upgrades', icon: ArrowUpCircle },
              { id: 'staff', label: 'Stationed Staff', icon: Users },
              { id: 'marketing', label: 'Marketing Blitz', icon: Radio },
              { id: 'danger', label: 'Holding Dossier', icon: Building2 }
            ].map(tab => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    playUiClick();
                    setActiveTab(tab.id as any);
                  }}
                  className={`px-3 py-2 rounded-xl font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {/* Active Incident Warning if Present */}
          {business.activeIncident && (
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/60 flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-amber-300 uppercase">Emergency Incident Pending</div>
                  <div className="text-xs text-zinc-300">{business.activeIncident.title}</div>
                </div>
              </div>
              <button
                onClick={() => onOpenIncident(business)}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-lg shadow transition-colors shrink-0"
              >
                Respond Now
              </button>
            </div>
          )}

          {/* TAB 1: OVERVIEW & VAULT */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Live Vault Card */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-zinc-900 to-zinc-950 border border-amber-500/30 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-amber-400" />
                    <span className="text-xs uppercase font-bold tracking-wider text-amber-400">
                      Uncollected Revenue Vault
                    </span>
                  </div>
                  <span className="text-xs text-zinc-400">
                    Cap: {business.vaultCapacity.toLocaleString()} Cr
                  </span>
                </div>

                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-3xl font-black text-white tracking-tight">
                      {accruedVault.toLocaleString()} <span className="text-amber-400 text-lg">Credits</span>
                    </div>
                    <div className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Net Yield:</span>
                      <span className="text-emerald-400 font-bold">+{hourlyRate.toLocaleString()} Credits / hour</span>
                    </div>
                  </div>

                  <button
                    disabled={accruedVault <= 0 || isProcessing}
                    onClick={handleCollect}
                    className={`px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg ${
                      accruedVault > 0 && !isProcessing
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-amber-500/25 active:scale-95'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-4 h-4" />
                    <span>Collect Profits</span>
                  </button>
                </div>

                {/* Progress bar towards cap */}
                <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                  <div 
                    className="h-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${Math.min(100, (accruedVault / business.vaultCapacity) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Operational Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <div className="text-zinc-500 text-[10px] uppercase font-semibold">Security Index</div>
                  <div className="text-base font-bold text-cyan-400">{business.securityRating || 50}%</div>
                  <div className="text-[10px] text-zinc-400">Raid resistance</div>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <div className="text-zinc-500 text-[10px] uppercase font-semibold">Active Staff</div>
                  <div className="text-base font-bold text-amber-400">{business.hiredSpecialists?.length || 0} / 4</div>
                  <div className="text-[10px] text-zinc-400">Specialists on duty</div>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <div className="text-zinc-500 text-[10px] uppercase font-semibold">Marketing Status</div>
                  <div className={`text-base font-bold ${isCampaignActive ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {isCampaignActive ? `${business.activeCampaign!.multiplier}x Active` : 'Inactive'}
                  </div>
                  <div className="text-[10px] text-zinc-400">
                    {campaignTimeLeftHours ? `${campaignTimeLeftHours}h remaining` : 'No active blitz'}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <div className="text-zinc-500 text-[10px] uppercase font-semibold">Lifetime Profit</div>
                  <div className="text-base font-bold text-emerald-400">
                    {(business.totalLifetimeRevenue || 0).toLocaleString()} Cr
                  </div>
                  <div className="text-[10px] text-zinc-400">Total generated</div>
                </div>
              </div>

              {/* Specialization & Lore Card */}
              <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase font-bold text-zinc-400">Enterprise Specialization</span>
                  <span className="text-xs font-bold text-amber-400">{business.specialization || 'Standard Operations'}</span>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{business.description}</p>
              </div>
            </div>
          )}

          {/* TAB 2: UPGRADES */}
          {activeTab === 'upgrades' && (
            <div className="space-y-6">
              {/* Facility Level Upgrade Box */}
              <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">Facility Scale Tier (Level {business.level}/10)</h4>
                      <p className="text-xs text-zinc-400">Expands physical footprint, vault storage capacity, and base throughput.</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-400">Tier {business.level}</span>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-zinc-800/80">
                  <div className="text-xs text-zinc-300">
                    Next Tier Yield: <span className="text-emerald-400 font-bold">+20% Base Output</span>
                  </div>
                  <button
                    disabled={business.level >= 10 || playerCredits < nextLevelCost || isProcessing}
                    onClick={handleUpgradeLevel}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      business.level < 10 && playerCredits >= nextLevelCost && !isProcessing
                        ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-md'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    {business.level >= 10 ? 'Max Level' : `Upgrade Facility (${nextLevelCost.toLocaleString()} Cr)`}
                  </button>
                </div>
              </div>

              {/* Subsystem Modular Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Modular Subsystems (Max Level 5)</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Security Upgrade */}
                  <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-cyan-400" />
                        <span className="font-bold text-sm text-white">Security Suite</span>
                      </div>
                      <span className="text-xs font-bold text-cyan-400">Lvl {currentSecurityLevel}/5</span>
                    </div>
                    <p className="text-xs text-zinc-400">Blast doors, automated turret grids, and Cartel non-aggression contracts.</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-zinc-400">+12% Security</span>
                      <button
                        disabled={currentSecurityLevel >= 5 || playerCredits < securityUpgradeCost || isProcessing}
                        onClick={() => handleModularUpgrade('security', securityUpgradeCost)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          currentSecurityLevel < 5 && playerCredits >= securityUpgradeCost
                            ? 'bg-cyan-500 hover:bg-cyan-400 text-black'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        {currentSecurityLevel >= 5 ? 'Max' : `${securityUpgradeCost.toLocaleString()} Cr`}
                      </button>
                    </div>
                  </div>

                  {/* Automation Upgrade */}
                  <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-amber-400" />
                        <span className="font-bold text-sm text-white">Automation & Synth-Units</span>
                      </div>
                      <span className="text-xs font-bold text-amber-400">Lvl {currentAutomationLevel}/5</span>
                    </div>
                    <p className="text-xs text-zinc-400">Labor synth-units and automated conveyor arms operating around the clock.</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-zinc-400">+10% Revenue</span>
                      <button
                        disabled={currentAutomationLevel >= 5 || playerCredits < automationUpgradeCost || isProcessing}
                        onClick={() => handleModularUpgrade('automation', automationUpgradeCost)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          currentAutomationLevel < 5 && playerCredits >= automationUpgradeCost
                            ? 'bg-amber-500 hover:bg-amber-400 text-black'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        {currentAutomationLevel >= 5 ? 'Max' : `${automationUpgradeCost.toLocaleString()} Cr`}
                      </button>
                    </div>
                  </div>

                  {/* Luxury & Ambience */}
                  <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-purple-400" />
                        <span className="font-bold text-sm text-white">Luxury & Ambience</span>
                      </div>
                      <span className="text-xs font-bold text-purple-400">Lvl {currentLuxuryLevel}/5</span>
                    </div>
                    <p className="text-xs text-zinc-400">Holo-chandeliers, high-roller booths, and rare vintage decor.</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-zinc-400">+12% High Roller Tips</span>
                      <button
                        disabled={currentLuxuryLevel >= 5 || playerCredits < luxuryUpgradeCost || isProcessing}
                        onClick={() => handleModularUpgrade('luxury', luxuryUpgradeCost)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          currentLuxuryLevel < 5 && playerCredits >= luxuryUpgradeCost
                            ? 'bg-purple-500 hover:bg-purple-400 text-black'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        {currentLuxuryLevel >= 5 ? 'Max' : `${luxuryUpgradeCost.toLocaleString()} Cr`}
                      </button>
                    </div>
                  </div>

                  {/* Supply Chain Logistics */}
                  <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-emerald-400" />
                        <span className="font-bold text-sm text-white">Supply Logistics</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-400">Lvl {currentLogisticsLevel}/5</span>
                    </div>
                    <p className="text-xs text-zinc-400">Direct planetary pipeline feeds and wholesale bulk smuggler contracts.</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-zinc-400">+8% Margin Efficiency</span>
                      <button
                        disabled={currentLogisticsLevel >= 5 || playerCredits < logisticsUpgradeCost || isProcessing}
                        onClick={() => handleModularUpgrade('logistics', logisticsUpgradeCost)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          currentLogisticsLevel < 5 && playerCredits >= logisticsUpgradeCost
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-black'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        {currentLogisticsLevel >= 5 ? 'Max' : `${logisticsUpgradeCost.toLocaleString()} Cr`}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: STAFF & COMPANIONS */}
          {activeTab === 'staff' && (
            <div className="space-y-6">
              {/* Stationed Staff Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Stationed Specialists ({business.hiredSpecialists?.length || 0} / 4 Slots)
                  </h4>
                </div>

                {(!business.hiredSpecialists || business.hiredSpecialists.length === 0) ? (
                  <div className="p-6 rounded-2xl bg-zinc-900/40 border border-dashed border-zinc-800 text-center space-y-2">
                    <Users className="w-8 h-8 text-zinc-600 mx-auto" />
                    <div className="text-sm font-semibold text-zinc-300">No Specialists Stationed</div>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                      Hire galactic specialists or assign companions below to boost facility security, revenue, and tips.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {business.hiredSpecialists.map((staff) => (
                      <div key={staff.id} className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img 
                            src={staff.avatarUrl || undefined} 
                            alt={staff.name} 
                            className="w-10 h-10 rounded-xl object-cover border border-zinc-700"
                          />
                          <div>
                            <div className="font-bold text-sm text-white">{staff.name}</div>
                            <div className="text-[11px] text-zinc-400">{staff.role}</div>
                            <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">
                              +{staff.bonusPercent}% {staff.bonusType}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDismissSpecialist(staff.id)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                          title="Relieve from Duty"
                        >
                          <UserMinus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Hireable Galactic Specialist Candidates */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Available Galactic Specialist Candidates</h4>
                <div className="grid grid-cols-1 gap-2.5">
                  {SPECIALIST_CANDIDATES.map((cand) => {
                    const isAlreadyHired = business.hiredSpecialists?.some(s => s.id === cand.id);
                    const isFull = (business.hiredSpecialists?.length || 0) >= 4;

                    return (
                      <div key={cand.id} className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img 
                            src={(cand.avatarUrl) || undefined} 
                            alt={cand.name} 
                            className="w-10 h-10 rounded-xl object-cover border border-zinc-700"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-white">{cand.name}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">{cand.species}</span>
                            </div>
                            <div className="text-xs text-zinc-400">{cand.role}</div>
                            <div className="text-[11px] text-amber-300 font-semibold mt-0.5">
                              Perk: +{cand.bonusPercent}% {cand.bonusType} bonus
                            </div>
                          </div>
                        </div>

                        <button
                          disabled={isAlreadyHired || isFull || isProcessing}
                          onClick={() => handleHireSpecialist(cand)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            !isAlreadyHired && !isFull
                              ? 'bg-amber-500 hover:bg-amber-400 text-black'
                              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                          }`}
                        >
                          {isAlreadyHired ? 'Stationed' : isFull ? 'Roster Full' : 'Hire Specialist'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MARKETING BLITZ */}
          {activeTab === 'marketing' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-white">Galactic StarNet Marketing Blitzes</h4>
                <p className="text-xs text-zinc-400">Launch sector-wide advertising campaigns to multiply customer traffic and vault profits.</p>
              </div>

              {isCampaignActive && (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 uppercase">Active Campaign Running</span>
                    <span className="text-xs font-extrabold text-emerald-300">{business.activeCampaign!.multiplier}x Multiplier</span>
                  </div>
                  <div className="text-sm font-bold text-white">{business.activeCampaign!.name}</div>
                  <div className="text-xs text-zinc-400">Ends in approximately {campaignTimeLeftHours} hours</div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3">
                {MARKETING_CAMPAIGNS.map((camp) => {
                  const canAfford = playerCredits >= camp.cost;

                  return (
                    <div key={camp.id} className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            <Radio className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm">{camp.name}</div>
                            <div className="text-xs text-emerald-400 font-semibold">{camp.multiplier}x Profit Boost ({camp.durationHours} Hours)</div>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-amber-400">{camp.cost.toLocaleString()} Cr</span>
                      </div>

                      <p className="text-xs text-zinc-400">{camp.description}</p>

                      <div className="flex items-center justify-end pt-1">
                        <button
                          disabled={!canAfford || isProcessing}
                          onClick={() => handleLaunchCampaign(camp)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                            canAfford && !isProcessing
                              ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-md'
                              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                          }`}
                        >
                          Launch Blitz ({camp.cost.toLocaleString()} Cr)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: DOSSIER & LIQUIDATION */}
          {activeTab === 'danger' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-3">
                <h4 className="text-sm font-bold text-white">Commercial Holding Dossier</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800">
                    <span className="text-zinc-500 uppercase text-[10px]">Property Tier</span>
                    <div className="font-semibold text-zinc-200">{business.propertyTier}</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800">
                    <span className="text-zinc-500 uppercase text-[10px]">Location</span>
                    <div className="font-semibold text-zinc-200">{business.planet}</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800">
                    <span className="text-zinc-500 uppercase text-[10px]">Total Valuation</span>
                    <div className="font-semibold text-amber-400">{liquidationValue.toLocaleString()} Cr</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800">
                    <span className="text-zinc-500 uppercase text-[10px]">Incorporated On</span>
                    <div className="font-semibold text-zinc-200">{new Date(business.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              </div>

              {/* Liquidation / Divestment */}
              <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-900/50 space-y-3">
                <div className="flex items-center gap-2.5 text-rose-400">
                  <Trash2 className="w-5 h-5" />
                  <h4 className="font-bold text-sm">Liquidate Commercial Asset</h4>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Sell this holding on the galactic open market. You will instantly recover 70% of total calculated facility valuation ({liquidationValue.toLocaleString()} Credits).
                </p>
                <button
                  disabled={isProcessing}
                  onClick={handleLiquidate}
                  className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-bold transition-colors"
                >
                  Confirm Asset Liquidation (+{liquidationValue.toLocaleString()} Cr)
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
