import React, { useState, useMemo } from 'react';
import { 
  BusinessIndustry, 
  BusinessSpecialization, 
  PlayerBusiness 
} from '../../types';
import { GALAXY_PLANETS } from '../../data/galaxyData';
import { 
  Building2, 
  Sparkles, 
  Coins, 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Beer, 
  Wrench, 
  Shield, 
  Zap, 
  Terminal, 
  Cpu, 
  Flame, 
  Activity, 
  Gem, 
  Radio, 
  Home, 
  Target, 
  Award, 
  Globe, 
  Check, 
  HelpCircle,
  ShoppingBag,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playUiClick, playUpgradeFanfare } from '../../lib/audio';

interface CustomBusinessArchitectModalProps {
  playerCredits: number;
  onClose: () => void;
  onCreateBusiness: (newBiz: Omit<PlayerBusiness, 'id'>) => Promise<void>;
}

const INDUSTRY_OPTIONS: {
  industry: BusinessIndustry;
  icon: string;
  description: string;
  baseRate: number;
  perk: string;
}[] = [
  {
    industry: 'Cantina & Hospitality',
    icon: 'Beer',
    description: 'Taverns, sky-lounges, luxury dining, and entertainment venues catering to weary travelers and shady scoundrels.',
    baseRate: 2600,
    perk: '+30% Tips from Travelers & Patron Celebrations'
  },
  {
    industry: 'Manufacturing & Arms',
    icon: 'Shield',
    description: 'Pulse forges, armor smithies, heavy plasteel smelting, and munitions assembly lines.',
    baseRate: 4200,
    perk: '+35% Bulk Military & Mercenary Contracts'
  },
  {
    industry: 'Starship Drydock & Engineering',
    icon: 'Wrench',
    description: 'Orbital slips, hyperdrive tuning garages, repulsor mod bays, and starship overhaul bays.',
    baseRate: 5000,
    perk: '+40% High-Value Freighters & Gunship Overhaul Fees'
  },
  {
    industry: 'Underworld & Contraband',
    icon: 'Terminal',
    description: 'Secret data havens, spice distribution conduits, slicer dens, and black-market fencing stalls.',
    baseRate: 4800,
    perk: 'Chance for high-yield Rare Contraband Jackpot drops'
  },
  {
    industry: 'Casino, Gaming & Info',
    icon: 'Coins',
    description: 'High-stakes Starfall parlors, Vortex 20 arenas, Holo-betting rings, and information brokerage.',
    baseRate: 5500,
    perk: '+50% High-Roller Jackpots & Sliced Transmissions'
  },
  {
    industry: 'Cybernetics & Medical',
    icon: 'Activity',
    description: 'Bio-Gel clinics, combat cyberware mod labs, prosthetic tailoring, and neural augmentation.',
    baseRate: 3800,
    perk: '+25% Premium Cyber-Surgical Margin'
  },
  {
    industry: 'Resource Extraction & Gas',
    icon: 'Flame',
    description: 'Helion gas siphons, moisture vaporators, asteroid starcore mining, and rare mineral refineries.',
    baseRate: 6200,
    perk: 'Steady passive commodity harvesting unaffected by market dips'
  },
  {
    industry: 'Security & Mercenary Guild',
    icon: 'Target',
    description: 'Private security garrisons, bodyguard dispatch bureaus, escort fleet coordination, and bounty hubs.',
    baseRate: 4500,
    perk: 'Provides +40 Base Security to all neighboring investments'
  }
];

const getPlanetMultiplier = (sec: string, rating: string) => {
  if (sec.includes('Core') || sec.includes('Colonies')) return 1.35;
  if (sec.includes('Valdris') || sec.includes('Voss Expanse')) return 1.2;
  if (sec.includes('Inner Rim') || sec.includes('Expansion')) return 1.15;
  if (sec.includes('Mid Rim')) return 1.05;
  if (sec.includes('Outer Rim')) return 0.95;
  return 0.85;
};

const getPlanetSecurity = (rating: string, hazards: number) => {
  if (rating === 'High Sec') return 85;
  if (rating === 'Medium Sec') return 65;
  if (rating === 'Contested') return 50;
  if (rating === 'Anarchy') return 35;
  if (rating === 'High Threat' || rating === 'Extreme') return 20;
  return Math.max(15, 100 - hazards * 15);
};

const PLANET_OPTIONS = GALAXY_PLANETS.map(p => ({
  name: p.name,
  sector: p.sector,
  costMultiplier: getPlanetMultiplier(p.sector, p.securityRating),
  security: getPlanetSecurity(p.securityRating, p.hazardsLevel),
  lore: p.description
}));

const PROPERTY_TIERS: {
  tier: 'Small Kiosk' | 'Standard Shopfront' | 'Industrial Facility' | 'Galactic Megaplex';
  baseCost: number;
  vaultCapacity: number;
  rateMultiplier: number;
  description: string;
}[] = [
  {
    tier: 'Small Kiosk',
    baseCost: 20000,
    vaultCapacity: 35000,
    rateMultiplier: 1.0,
    description: 'A modest start. Low overhead, fast deployment, suitable for single-operator trade.'
  },
  {
    tier: 'Standard Shopfront',
    baseCost: 45000,
    vaultCapacity: 80000,
    rateMultiplier: 1.35,
    description: 'Prominent commercial building with a customer lobby, workshop, and staff rooms.'
  },
  {
    tier: 'Industrial Facility',
    baseCost: 95000,
    vaultCapacity: 160000,
    rateMultiplier: 1.85,
    description: 'Heavy multi-story complex equipped with loading docks, automated conveyors, and security vaults.'
  },
  {
    tier: 'Galactic Megaplex',
    baseCost: 195000,
    vaultCapacity: 350000,
    rateMultiplier: 2.75,
    description: 'A towering commercial empire citadel dominating the planetary skyline with VIP suites and private docks.'
  }
];

const SPECIALIZATION_OPTIONS: {
  name: BusinessSpecialization;
  title: string;
  effect: string;
  flavor: string;
}[] = [
  {
    name: 'High Margin Luxury',
    title: 'Imperial Aristocrat & High Roller',
    effect: '+40% Revenue per transaction, +25% VIP Patron spawn chance',
    flavor: 'Focus on rare vintages, bespoke craftsmanship, and gilded VIP service.'
  },
  {
    name: 'Mass Volume Throughput',
    title: 'Industrial Supply Chain Conglomerate',
    effect: '+50% Base throughput, +30% Vault storage volume',
    flavor: 'Floods the local sector market with reliable high-volume products.'
  },
  {
    name: 'Syndicate Protected',
    title: 'Underworld Shadow Cartel Treaty',
    effect: '+50% Defense against raids, immunity to gang shakedowns',
    flavor: 'Secured under the feared banner of the Vossians or Eclipse Cartel.'
  },
  {
    name: 'Automated Synth-Unit Run',
    title: 'Binary Automation Protocol',
    effect: '-60% Staff wage overhead, continuous unhindered operation',
    flavor: 'Operated exclusively by tireless protocol and labor synth-unit matrixes.'
  },
  {
    name: 'Black Market Connected',
    title: 'Smuggler Nexus & Slicer Den',
    effect: 'Chance of periodic high-value contraband and rare loot drops in vault',
    flavor: 'Discreet backroom dealing in high-risk, high-yield illegal tech and artifacts.'
  }
];

const ICON_CHOICES = [
  { name: 'Beer', label: 'Tavern Mug' },
  { name: 'Wrench', label: 'Engineering' },
  { name: 'Shield', label: 'Armory' },
  { name: 'Coins', label: 'Credit Vault' },
  { name: 'Flame', label: 'Plasma Forge' },
  { name: 'Zap', label: 'Power Matrix' },
  { name: 'Activity', label: 'Medical Bio-Gel' },
  { name: 'Cpu', label: 'Synth-Unit Brain' },
  { name: 'Terminal', label: 'Slicer Console' },
  { name: 'Target', label: 'Mercenary Outpost' },
  { name: 'Sparkles', label: 'Luxury Jewel' },
  { name: 'Home', label: 'Estate Citadel' }
];

const BANNER_COLORS = [
  { name: 'Amber Gold', hex: '#f59e0b', bgClass: 'from-amber-600/30 to-amber-950/20' },
  { name: 'Cyan Neon', hex: '#06b6d4', bgClass: 'from-cyan-600/30 to-cyan-950/20' },
  { name: 'Emerald Green', hex: '#10b981', bgClass: 'from-emerald-600/30 to-emerald-950/20' },
  { name: 'Crimson Obsidian', hex: '#ef4444', bgClass: 'from-red-600/30 to-red-950/20' },
  { name: 'Violet Cyber', hex: '#8b5cf6', bgClass: 'from-purple-600/30 to-purple-950/20' },
  { name: 'Cobalt Blue', hex: '#3b82f6', bgClass: 'from-blue-600/30 to-blue-950/20' }
];

export default function CustomBusinessArchitectModal({
  playerCredits,
  onClose,
  onCreateBusiness
}: CustomBusinessArchitectModalProps) {
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Custom Form State
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [industry, setIndustry] = useState<BusinessIndustry>('Cantina & Hospitality');
  const [planetName, setPlanetName] = useState('Aethelgard Prime');
  const [planetSearchQuery, setPlanetSearchQuery] = useState('');
  const [selectedSectorFilter, setSelectedSectorFilter] = useState('ALL');
  const [propertyTier, setPropertyTier] = useState<'Small Kiosk' | 'Standard Shopfront' | 'Industrial Facility' | 'Galactic Megaplex'>('Standard Shopfront');
  const [specialization, setSpecialization] = useState<BusinessSpecialization>('High Margin Luxury');
  const [iconName, setIconName] = useState('Beer');
  const [bannerColor, setBannerColor] = useState('#f59e0b');
  const [description, setDescription] = useState('');

  // Calculations
  const selectedIndustryDef = INDUSTRY_OPTIONS.find(i => i.industry === industry) || INDUSTRY_OPTIONS[0];
  const selectedPlanetDef = PLANET_OPTIONS.find(p => p.name === planetName) || PLANET_OPTIONS[0];
  const selectedTierDef = PROPERTY_TIERS.find(t => t.tier === propertyTier) || PROPERTY_TIERS[1];

  const totalCost = Math.round(selectedTierDef.baseCost * selectedPlanetDef.costMultiplier);
  const baseHourlyRate = Math.round(selectedIndustryDef.baseRate * selectedTierDef.rateMultiplier);
  const canAfford = playerCredits >= totalCost;

  const handleNext = () => {
    playUiClick();
    if (step === 1 && !name.trim()) {
      alert("Please designate a formal business name for your enterprise.");
      return;
    }
    setStep(s => Math.min(5, s + 1));
  };

  const handleBack = () => {
    playUiClick();
    setStep(s => Math.max(1, s - 1));
  };

  const handleFinalCreate = async () => {
    if (!canAfford) {
      alert("Insufficient credits to fund this commercial acquisition.");
      return;
    }
    if (!name.trim()) {
      alert("Please name your enterprise before registering.");
      return;
    }

    setIsSubmitting(true);
    playUpgradeFanfare();

    try {
      const newBusinessPayload: Omit<PlayerBusiness, 'id'> = {
        characterId: '', // Context will attach activeCharacter.id
        name: name.trim(),
        tagline: tagline.trim() || 'A premier independent galactic commercial venture.',
        description: description.trim() || `Established on ${planetName} within ${selectedPlanetDef.sector}. Specializes in high-grade ${industry.toLowerCase()} operations.`,
        industry,
        planet: planetName,
        sectorName: selectedPlanetDef.sector,
        level: 1,
        propertyTier,
        specialization,
        iconName,
        bannerColor,
        baseHourlyRate,
        vault: 0,
        vaultCapacity: selectedTierDef.vaultCapacity,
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
        securityRating: selectedPlanetDef.security,
        customerSatisfaction: 85,
        createdAt: Date.now()
      };

      await onCreateBusiness(newBusinessPayload);
      onClose();
    } catch (e) {
      console.error("Failed to establish business", e);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-zinc-100 flex flex-col max-h-[90vh]"
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/70">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-amber-400 font-semibold">Galactic Commerce Bureau</div>
              <h2 className="text-xl font-bold text-white tracking-wide">Enterprise Architect & Custom Incorporation</h2>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progression Indicator */}
        <div className="px-6 py-3 bg-zinc-900/40 border-b border-zinc-800/60 flex items-center justify-between gap-2 overflow-x-auto text-xs">
          {[
            { num: 1, label: 'Identity & Brand' },
            { num: 2, label: 'Sector & Industry' },
            { num: 3, label: 'Location & Tier' },
            { num: 4, label: 'Specialization' },
            { num: 5, label: 'Lore & Registry' }
          ].map((s) => {
            const isCurrent = step === s.num;
            const isCompleted = step > s.num;

            return (
              <div 
                key={s.num} 
                className={`flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
                  isCurrent ? 'text-amber-400 font-bold' : isCompleted ? 'text-emerald-400' : 'text-zinc-500'
                }`}
                onClick={() => setStep(s.num)}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  isCurrent ? 'bg-amber-500 text-black' : isCompleted ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  {isCompleted ? <Check className="w-3 h-3" /> : s.num}
                </span>
                <span>{s.label}</span>
                {s.num < 5 && <ChevronRight className="w-3.5 h-3.5 text-zinc-700 mx-1 shrink-0" />}
              </div>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* Step 1: Identity & Branding */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Step 1: Enterprise Identity & Holo-Branding</h3>
                <p className="text-xs text-zinc-400">Design your commercial venture's public identity, registration name, and insignia.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Business Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., The Rusty Hyperspanner Cantina"
                      className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500 text-sm"
                      maxLength={48}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Commercial Slogan / Tagline
                    </label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder="e.g., Coldest Spotchka on the Smuggler Moon"
                      className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500 text-sm"
                      maxLength={80}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Insignia & Holo-Emblem
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {ICON_CHOICES.map(ico => {
                        const isSelected = iconName === ico.name;
                        return (
                          <button
                            key={ico.name}
                            type="button"
                            onClick={() => setIconName(ico.name)}
                            className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                              isSelected 
                                ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.2)]' 
                                : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                            }`}
                          >
                            <span className="text-lg">
                              {ico.name === 'Beer' && <Beer className="w-5 h-5" />}
                              {ico.name === 'Wrench' && <Wrench className="w-5 h-5" />}
                              {ico.name === 'Shield' && <Shield className="w-5 h-5" />}
                              {ico.name === 'Coins' && <Coins className="w-5 h-5" />}
                              {ico.name === 'Flame' && <Flame className="w-5 h-5" />}
                              {ico.name === 'Zap' && <Zap className="w-5 h-5" />}
                              {ico.name === 'Activity' && <Activity className="w-5 h-5" />}
                              {ico.name === 'Cpu' && <Cpu className="w-5 h-5" />}
                              {ico.name === 'Terminal' && <Terminal className="w-5 h-5" />}
                              {ico.name === 'Target' && <Target className="w-5 h-5" />}
                              {ico.name === 'Sparkles' && <Sparkles className="w-5 h-5" />}
                              {ico.name === 'Home' && <Home className="w-5 h-5" />}
                            </span>
                            <span className="text-[10px] truncate max-w-full">{ico.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Holo-Banner Color Scheme
                    </label>
                    <div className="flex items-center gap-2">
                      {BANNER_COLORS.map(c => {
                        const isSelected = bannerColor === c.hex;
                        return (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => setBannerColor(c.hex)}
                            className={`w-7 h-7 rounded-full transition-transform border-2 ${
                              isSelected ? 'scale-110 border-white ring-2 ring-amber-500/50' : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: c.hex }}
                            title={c.name}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Holo-Badge Preview */}
                <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center space-y-4">
                  <div className="text-xs uppercase tracking-wider text-zinc-500">Live Holo-Signage Preview</div>
                  
                  <div 
                    className="w-full max-w-xs p-6 rounded-2xl border flex flex-col items-center gap-3 relative overflow-hidden shadow-xl"
                    style={{ 
                      borderColor: bannerColor,
                      backgroundColor: `${bannerColor}10`
                    }}
                  >
                    <div 
                      className="w-16 h-16 rounded-2xl flex items-center justify-center border shadow-lg"
                      style={{ 
                        backgroundColor: `${bannerColor}25`,
                        borderColor: bannerColor,
                        color: bannerColor
                      }}
                    >
                      {iconName === 'Beer' && <Beer className="w-8 h-8" />}
                      {iconName === 'Wrench' && <Wrench className="w-8 h-8" />}
                      {iconName === 'Shield' && <Shield className="w-8 h-8" />}
                      {iconName === 'Coins' && <Coins className="w-8 h-8" />}
                      {iconName === 'Flame' && <Flame className="w-8 h-8" />}
                      {iconName === 'Zap' && <Zap className="w-8 h-8" />}
                      {iconName === 'Activity' && <Activity className="w-8 h-8" />}
                      {iconName === 'Cpu' && <Cpu className="w-8 h-8" />}
                      {iconName === 'Terminal' && <Terminal className="w-8 h-8" />}
                      {iconName === 'Target' && <Target className="w-8 h-8" />}
                      {iconName === 'Sparkles' && <Sparkles className="w-8 h-8" />}
                      {iconName === 'Home' && <Home className="w-8 h-8" />}
                    </div>

                    <div className="space-y-1 text-center">
                      <div className="font-bold text-base text-white">{name || 'Your Enterprise Name'}</div>
                      <div className="text-xs text-zinc-400 italic">"{tagline || 'Custom Motto / Tagline'}"</div>
                    </div>

                    <div className="pt-2 flex items-center gap-2">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {industry}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Sector & Industry */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Step 2: Galactic Commercial Sector & Industry</h3>
                <p className="text-xs text-zinc-400">Select the operational domain of your enterprise. Each industry provides unique perks and market baselines.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {INDUSTRY_OPTIONS.map((opt) => {
                  const isSelected = industry === opt.industry;
                  return (
                    <div
                      key={opt.industry}
                      onClick={() => setIndustry(opt.industry)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer select-none space-y-2.5 ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                          : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
                            {opt.icon === 'Beer' && <Beer className="w-4 h-4" />}
                            {opt.icon === 'Shield' && <Shield className="w-4 h-4" />}
                            {opt.icon === 'Wrench' && <Wrench className="w-4 h-4" />}
                            {opt.icon === 'Terminal' && <Terminal className="w-4 h-4" />}
                            {opt.icon === 'Coins' && <Coins className="w-4 h-4" />}
                            {opt.icon === 'Activity' && <Activity className="w-4 h-4" />}
                            {opt.icon === 'Flame' && <Flame className="w-4 h-4" />}
                            {opt.icon === 'Target' && <Target className="w-4 h-4" />}
                          </div>
                          <span className="font-bold text-white text-sm">{opt.industry}</span>
                        </div>
                        <span className="text-xs font-semibold text-emerald-400">
                          ~{opt.baseRate.toLocaleString()} Cr/hr
                        </span>
                      </div>

                      <p className="text-xs text-zinc-400 leading-relaxed">{opt.description}</p>
                      
                      <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>{opt.perk}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Location & Property Tier */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Step 3: Planetary Headquarters & Facility Scale</h3>
                <p className="text-xs text-zinc-400">Select where to construct your headquarters and the initial size of the property.</p>
              </div>

              {/* Planet Selection Grid */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Select Planetary System ({PLANET_OPTIONS.length} Worlds Available):
                  </label>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Filter by world or sector..."
                      value={planetSearchQuery}
                      onChange={e => setPlanetSearchQuery(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="max-h-64 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {PLANET_OPTIONS.filter(p => {
                    const match = p.name.toLowerCase().includes(planetSearchQuery.toLowerCase()) ||
                      p.sector.toLowerCase().includes(planetSearchQuery.toLowerCase());
                    return match;
                  }).map(p => {
                    const isSelected = planetName === p.name;
                    return (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => setPlanetName(p.name)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 text-white shadow-md ring-1 ring-amber-500/50'
                            : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-xs text-white truncate">{p.name}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-semibold shrink-0">
                            {p.costMultiplier}x
                          </span>
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate">{p.sector}</div>
                        <div className="text-[10px] text-emerald-400 mt-0.5">Sec: {p.security}%</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Property Scale / Tier */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Select Initial Property Scale:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {PROPERTY_TIERS.map(tierDef => {
                    const isSelected = propertyTier === tierDef.tier;
                    const calculatedCost = Math.round(tierDef.baseCost * selectedPlanetDef.costMultiplier);

                    return (
                      <div
                        key={tierDef.tier}
                        onClick={() => setPropertyTier(tierDef.tier)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                            : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-white text-sm">{tierDef.tier}</span>
                            <span className="text-xs font-bold text-amber-400">
                              {calculatedCost.toLocaleString()} Cr
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 mb-3">{tierDef.description}</p>
                        </div>
                        <div className="space-y-1 text-[11px] text-zinc-300 pt-2 border-t border-zinc-800">
                          <div>Vault Capacity: <span className="text-white font-semibold">{tierDef.vaultCapacity.toLocaleString()} Cr</span></div>
                          <div>Yield Multiplier: <span className="text-emerald-400 font-semibold">{tierDef.rateMultiplier}x</span></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Specialization Perk */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Step 4: Enterprise Operational Specialization</h3>
                <p className="text-xs text-zinc-400">Define the overarching business philosophy and strategic edge of your company.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {SPECIALIZATION_OPTIONS.map((spec) => {
                  const isSelected = specialization === spec.name;
                  return (
                    <div
                      key={spec.name}
                      onClick={() => setSpecialization(spec.name)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer select-none space-y-2 ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                          : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/80'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm">{spec.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                      </div>
                      <div className="text-xs text-amber-300 font-semibold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{spec.effect}</span>
                      </div>
                      <p className="text-xs text-zinc-400 italic">"{spec.flavor}"</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 5: Enterprise Lore & Final Review */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Step 5: Operational Dossier & Final Charter</h3>
                <p className="text-xs text-zinc-400">Record your enterprise's lore, founding history, and confirm registration with the Galactic Commerce Board.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Enterprise Backstory & Operational Lore
                    </label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="e.g., Founded by a decorated smuggler seeking legitimate cover on the Valkorian slipways, funded through high-stakes Starfall winnings..."
                      className="w-full p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-amber-500 text-xs leading-relaxed"
                    />
                  </div>
                </div>

                {/* Final Blueprint Summary Card */}
                <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-white text-base">{name || 'Unnamed Enterprise'}</div>
                        <div className="text-xs text-zinc-400">{tagline || 'Custom Tagline'}</div>
                      </div>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-zinc-800 text-amber-400 border border-zinc-700">
                      Tier 1 Holding
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80">
                      <div className="text-zinc-500 text-[10px] uppercase">Industry</div>
                      <div className="font-semibold text-zinc-200 truncate">{industry}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80">
                      <div className="text-zinc-500 text-[10px] uppercase">Planetary Base</div>
                      <div className="font-semibold text-zinc-200">{planetName}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80">
                      <div className="text-zinc-500 text-[10px] uppercase">Initial Scale</div>
                      <div className="font-semibold text-zinc-200">{propertyTier}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80">
                      <div className="text-zinc-500 text-[10px] uppercase">Est. Yield</div>
                      <div className="font-semibold text-emerald-400">+{baseHourlyRate.toLocaleString()} Cr/hr</div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                    <span className="font-bold">Specialization:</span> {specialization}
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-zinc-800 text-sm">
                    <span className="text-zinc-400 font-semibold">Total Incorporation Fee:</span>
                    <span className={`font-extrabold ${canAfford ? 'text-amber-400' : 'text-rose-400'}`}>
                      {totalCost.toLocaleString()} Credits
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-800 bg-zinc-900/80">
          <div>
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-semibold flex items-center gap-1.5 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div className="text-xs text-zinc-400">
                Your Balance: <span className="text-amber-300 font-bold">{playerCredits.toLocaleString()} Credits</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm flex items-center gap-1.5 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canAfford || isSubmitting}
                onClick={handleFinalCreate}
                className={`px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg ${
                  canAfford && !isSubmitting
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-amber-500/25 active:scale-95'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Chartering Enterprise...</span>
                  </>
                ) : (
                  <>
                    <Building2 className="w-4 h-4" />
                    <span>Incorporate & Launch ({totalCost.toLocaleString()} Cr)</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
