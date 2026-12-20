import React, { useState } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { collection, addDoc, doc, updateDoc, increment, arrayUnion } from 'firebase/firestore';
import { KyberTrialSite, CustomWeaponBuild, HolocronCipher } from '../types';
import { 
  Sparkles, 
  Flame, 
  Shield, 
  Wrench, 
  Zap, 
  Lock, 
  Unlock, 
  BookOpen, 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  RotateCw,
  Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTerminalSfx } from '../lib/terminalAudio';
import { playLaserSound, playUpgradeFanfare, playUiClick, playCreditChime } from '../lib/audio';

const KYBER_TRIAL_SITES: KyberTrialSite[] = [
  {
    id: 'ilum_crystal_caves',
    planet: 'Glacier Core',
    siteName: 'Sacred Crystal Caverns of Glacier Core',
    affinity: 'Light Side',
    trialDescription: 'Navigate the frozen labyrinth of Glacier Core and face your inner fears to attune with a pure Guardian Blue or Consular Green Starcore Crystal.',
    crystalReward: 'Guardian Blue / Consular Green Starcore',
    crystalColorHex: '#38bdf8',
    resonatingAttribute: '+15 Precision & Deflection Matrix',
    requiredForcePower: 25,
    isUnlocked: true
  },
  {
    id: 'veyron_obsidian_tomb',
    planet: 'Veyron Abyss',
    siteName: 'Valley of the Dark Lords Tomb',
    affinity: 'Dark Side',
    trialDescription: 'Channel intense rage and dark memories in the subterranean tombs to bleed and forge a synthetic Crimson Obsidian Starcore Crystal.',
    crystalReward: 'Synthetic Crimson Starcore (Bled)',
    crystalColorHex: '#ef4444',
    resonatingAttribute: '+20 Damage & Lethal Criticals',
    requiredForcePower: 30,
    isUnlocked: true
  },
  {
    id: 'pilgrim_ancient_temple',
    planet: 'Pilgrim Rock',
    siteName: 'Sanctum of the First Watchers',
    affinity: 'Balanced',
    trialDescription: 'Attune with an ancient Amethyst Violet or Sanctum Guard Amber crystal through deep meditative resonance with the cosmic Aether.',
    crystalReward: 'Amethyst Violet / Sanctum Amber',
    crystalColorHex: '#a855f7',
    resonatingAttribute: '+15 Aether Resonance & Flow',
    requiredForcePower: 35,
    isUnlocked: true
  }
];

const HOLOCRON_CIPHERS: HolocronCipher[] = [
  {
    id: 'holocron_revan',
    title: 'Chronocube of the Prodigal Knight (Archon Revak)',
    era: 'Ancient Concord',
    alignment: 'Ancient Gray',
    difficulty: 3,
    encryptedNodes: [
      { id: 1, symbol: 'Ψ', active: false, frequencyTarget: 140 },
      { id: 2, symbol: 'Ω', active: false, frequencyTarget: 220 },
      { id: 3, symbol: 'Δ', active: false, frequencyTarget: 310 }
    ],
    rewardPower: 'Aether Dual-Wield Resonance Mastery',
    rewardPowerDesc: 'Increases weapon damage by 25% and grants +15% critical hit chance across all combat operations.',
    loreScrollText: 'Savior, conqueror, hero, villain. You are all things, Revak... and yet you are nothing. In balance lies the true power beyond dogma.',
    isDecrypted: false
  },
  {
    id: 'holocron_bane',
    title: 'Dark Chronocube of Archon Korvath (Rule of Two)',
    era: 'Ancient Obsidian Dominion',
    alignment: 'Dark',
    difficulty: 4,
    encryptedNodes: [
      { id: 1, symbol: 'Θ', active: false, frequencyTarget: 180 },
      { id: 2, symbol: 'Σ', active: false, frequencyTarget: 260 },
      { id: 3, symbol: 'Φ', active: false, frequencyTarget: 340 }
    ],
    rewardPower: 'Dark Aura & Obsidian Intimidation Matrix',
    rewardPowerDesc: 'Syndicate revenue yields and bounty payouts increase by +30%.',
    loreScrollText: 'Two there should be; no more, no less. One to embody the power, the other to crave it.',
    isDecrypted: false
  }
];

export default function KyberCrystalForge() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [activeTab, setActiveTab] = useState<'resonance_trials' | 'weapon_forge' | 'holocron_vault'>('weapon_forge');

  // Forge Customization States
  const [weaponType, setWeaponType] = useState<'Single Starblade' | 'Double Saberstaff' | 'Crossguard' | 'Heavy Pulse Pistol' | 'Precision Pulse Rifle'>('Single Starblade');
  const [weaponName, setWeaponName] = useState('Anointed Vanguard');
  const [crystalColor, setCrystalColor] = useState('#38bdf8');
  const [emitterType, setEmitterType] = useState('Dual-Phase Shrouded Emitter');
  const [hiltChassis, setHiltChassis] = useState('Curved Valkyrian Valdrium Hilt');
  const [combatStyle, setCombatStyle] = useState('Form III Form III: Aegis Ward (Resilient Defense)');
  const [isForging, setIsForging] = useState(false);
  const [forgeSuccess, setForgeSuccess] = useState(false);

  // Holocron Decryption Puzzle State
  const [activeHolocron, setActiveHolocron] = useState<HolocronCipher>(HOLOCRON_CIPHERS[0]);
  const [nodeFrequencies, setNodeFrequencies] = useState<Record<number, number>>({ 1: 100, 2: 100, 3: 100 });
  const [decryptionLogs, setDecryptionLogs] = useState<string[]>(['[CHRONOCUBE MATRIX ONLINE] Align frequency harmonics to break the starcore cipher lock.']);

  const handleTuneFrequency = (nodeId: number, delta: number) => {
    playTerminalSfx('click');
    setNodeFrequencies(prev => {
      const current = prev[nodeId] || 100;
      const updated = Math.min(400, Math.max(50, current + delta));
      return { ...prev, [nodeId]: updated };
    });
  };

  const handleAttemptDecryption = async () => {
    let allAligned = true;
    activeHolocron.encryptedNodes.forEach(node => {
      const currentFreq = nodeFrequencies[node.id] || 100;
      if (Math.abs(currentFreq - node.frequencyTarget) > 15) {
        allAligned = false;
      }
    });

    if (allAligned) {
      playUpgradeFanfare();
      playLaserSound();
      setDecryptionLogs(prev => [
        ...prev,
        `[DECRYPTION SUCCESS] Harmonic frequency match achieved!`,
        `[UNLOCKED] ${activeHolocron.rewardPower}: ${activeHolocron.rewardPowerDesc}`
      ]);
      setActiveHolocron(prev => ({ ...prev, isDecrypted: true }));

      if (activeCharacter) {
        const db = getDb();
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          perks: arrayUnion(activeHolocron.id)
        });
      }
    } else {
      playTerminalSfx('error');
      setDecryptionLogs(prev => [
        ...prev,
        `[FREQUENCY MISMATCH] Harmonics destabilized. Adjust slider dials closer to the resonance peak.`
      ]);
    }
  };

  const handleForgeWeapon = async () => {
    if (!activeCharacter) return;
    setIsForging(true);
    playTerminalSfx('confirm');
    playLaserSound();

    setTimeout(async () => {
      try {
        const db = getDb();
        const baseDamage = weaponType.includes('Starblade') || weaponType.includes('Crossguard') ? 85 : 68;
        const craftedItem = {
          userId: activeCharacter.userId,
          characterId: activeCharacter.id,
          itemId: `custom_${Date.now()}`,
          name: weaponName,
          category: weaponType.includes('Pulse') ? 'weapons' : 'sabers',
          description: `Custom-forged ${weaponType}. Equipped with ${emitterType}, ${hiltChassis}. Combat Discipline: ${combatStyle}.`,
          equipped: false,
          rarity: 'Masterwork' as const,
          isCustomCrafted: true,
          craftedBy: activeCharacter.name,
          stats: {
            damage: baseDamage + Math.floor(Math.random() * 15),
            critChance: 18,
            durability: 100
          },
          createdAt: Date.now()
        };

        await addDoc(collection(db, 'inventory'), craftedItem);

        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          'stats.itemsCrafted': increment(1)
        });

        await addDoc(collection(db, 'captain_logs'), {
          characterId: activeCharacter.id,
          characterName: activeCharacter.name,
          title: `Master Weapon Forged: ${weaponName}`,
          entryType: 'Masterwork Crafting',
          planetOrSector: 'Starcore Sanctum',
          content: `Successfully completed the assembly of ${weaponName} (${weaponType}). Tuned with ${combatStyle}. Added to personal armory.`,
          classification: 'Personal Log',
          stardate: `ST-${Date.now().toString().slice(-6)}`,
          timestamp: Date.now()
        });

        playUpgradeFanfare();
        playCreditChime();
        setForgeSuccess(true);
        setIsForging(false);
      } catch (err) {
        console.error('Error forging weapon:', err);
        setIsForging(false);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-cyan-950/50 via-slate-900 to-slate-900 border border-cyan-500/40 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-lg shadow-cyan-500/10">
            <Sparkles className="w-8 h-8 animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-black text-cyan-300 font-mono tracking-wider">
                STARCORE FORGE & CHRONOCUBE ARCHIVES
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
                MASTER WEAPONRY
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Crystal Resonance Attunements, Bespoke Emitter Crafting & Ancient Slicing Decryption
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => { playUiClick(); setActiveTab('weapon_forge'); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition ${
            activeTab === 'weapon_forge'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
          }`}
        >
          <Wrench className="w-4 h-4 text-cyan-400" />
          Master Weapon Forge
        </button>

        <button
          onClick={() => { playUiClick(); setActiveTab('resonance_trials'); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition ${
            activeTab === 'resonance_trials'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
          }`}
        >
          <Flame className="w-4 h-4 text-purple-400" />
          Starcore Resonance Sites
        </button>

        <button
          onClick={() => { playUiClick(); setActiveTab('holocron_vault'); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition ${
            activeTab === 'holocron_vault'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
          }`}
        >
          <BookOpen className="w-4 h-4 text-amber-400" />
          Ancient Chronocube Cipher
        </button>
      </div>

      {/* Tab: Weapon Forge */}
      {activeTab === 'weapon_forge' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Configuration Form */}
          <div className="lg:col-span-2 space-y-6 p-6 rounded-2xl bg-slate-900 border border-slate-800">
            <h3 className="text-base font-bold text-cyan-400 font-mono flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Chassis & Energy Core Matrix
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Weapon Chassis Category</label>
                <select
                  value={weaponType}
                  onChange={(e) => setWeaponType(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 font-mono text-xs focus:border-cyan-400 outline-none"
                >
                  <option value="Single Starblade">Single-Blade Master Starblade</option>
                  <option value="Double Saberstaff">Double-Ended Saberstaff</option>
                  <option value="Crossguard">Crossguard Broad-Blade Saber</option>
                  <option value="Heavy Pulse Pistol">Heavy Pulse Pistol (Helion Charged)</option>
                  <option value="Precision Pulse Rifle">Precision Long-Range Pulse Rifle</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Custom Inscribed Name</label>
                <input
                  type="text"
                  value={weaponName}
                  onChange={(e) => setWeaponName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 font-mono text-xs focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1">Emitter / Focusing Barrel</label>
                  <select
                    value={emitterType}
                    onChange={(e) => setEmitterType(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 font-mono text-xs focus:border-cyan-400 outline-none"
                  >
                    <option value="Dual-Phase Shrouded Emitter">Dual-Phase Shrouded Emitter (+10% Reach)</option>
                    <option value="Magnetic Compression Nozzle">Magnetic Compression Nozzle (+15% Crit)</option>
                    <option value="Ion Dispersion Port">Ion Dispersion Port (Shield Penetration)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-mono text-slate-400 block mb-1">Hilt Chassis / Stock Material</label>
                  <select
                    value={hiltChassis}
                    onChange={(e) => setHiltChassis(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 font-mono text-xs focus:border-cyan-400 outline-none"
                  >
                    <option value="Curved Valkyrian Valdrium Hilt">Curved Valkyrian Valdrium Hilt (+15 Precision)</option>
                    <option value="Phrik-Alloy Reinforced Core">Phrik-Alloy Reinforced Core (+20 Durability)</option>
                    <option value="Electrum Ornate Plating">Electrum Ornate Plating (+10 Force Aura)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400 block mb-1">Combat Discipline & Form</label>
                <select
                  value={combatStyle}
                  onChange={(e) => setCombatStyle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 font-mono text-xs focus:border-cyan-400 outline-none"
                >
                  <option value="Form III Form III: Aegis Ward (Resilient Defense)">Form III Form III: Aegis Ward (Resilient Defense & Deflection)</option>
                  <option value="Form IV Form IV: Zephyr (Acrobatic Strike Momentum)">Form IV Form IV: Zephyr (Acrobatic Strike Momentum)</option>
                  <option value="Form VII Form VII: Vortex (Ferocious Chaos Pressure)">Form VII Form VII: Vortex (Ferocious Chaos Pressure)</option>
                  <option value="Gunslinger Quick-Draw Reflex">Gunslinger Quick-Draw Reflex (Pulse Weapons)</option>
                </select>
              </div>

              {/* Crystal Color Swatches */}
              <div>
                <label className="text-xs font-mono text-slate-400 block mb-2">Starcore Crystal Harmonic Glow</label>
                <div className="flex items-center gap-3">
                  {[
                    { color: '#38bdf8', label: 'Guardian Blue' },
                    { color: '#22c55e', label: 'Consular Green' },
                    { color: '#ef4444', label: 'Obsidian Crimson' },
                    { color: '#a855f7', label: 'Hurrikaine Violet' },
                    { color: '#eab308', label: 'Temple Amber' },
                    { color: '#f8fafc', label: 'Purified White' }
                  ].map(swatch => (
                    <button
                      key={swatch.color}
                      onClick={() => setCrystalColor(swatch.color)}
                      style={{ backgroundColor: swatch.color }}
                      className={`w-8 h-8 rounded-full border-2 transition shadow-md ${
                        crystalColor === swatch.color ? 'border-white scale-110 ring-4 ring-cyan-500/40' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      title={swatch.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Forge Button */}
            <div className="pt-4 border-t border-slate-800">
              <button
                onClick={handleForgeWeapon}
                disabled={isForging}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-sky-500 hover:from-cyan-500 hover:to-sky-400 text-white font-mono font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-cyan-500/20"
              >
                {isForging ? 'Aligning Starcore Lattice in Magnetic Crucible...' : `Assemble & Inscribe Master Weapon`}
              </button>
            </div>
          </div>

          {/* Right: Weapon Holographic Preview */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-6">
            <div>
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">Holographic Blueprint</span>
              <h3 className="text-xl font-black text-white font-mono mt-1">{weaponName}</h3>
              <span className="text-xs font-mono text-cyan-400 block">{weaponType}</span>
            </div>

            {/* Visual Blade / Blaster Beam */}
            <div className="py-12 flex flex-col items-center justify-center relative">
              <div
                className="w-4 h-64 rounded-full transition-all duration-500 shadow-2xl"
                style={{
                  backgroundColor: crystalColor,
                  boxShadow: `0 0 35px ${crystalColor}, 0 0 70px ${crystalColor}88`
                }}
              />
              <div className="w-8 h-20 bg-slate-950 border border-slate-600 rounded-b-lg mt-2 shadow-inner" />
            </div>

            {/* Stats Breakdown */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Damage Rating:</span>
                <span className="text-cyan-300 font-bold">85 - 100 DMG</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Critical Multiplier:</span>
                <span className="text-amber-400 font-bold">x2.2 (18% Chance)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Attuned Form:</span>
                <span className="text-emerald-400 font-bold truncate max-w-[160px]">{combatStyle}</span>
              </div>
            </div>

            {forgeSuccess && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Weapon successfully forged and added to your inventory!</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Kyber Resonance Sites */}
      {activeTab === 'resonance_trials' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {KYBER_TRIAL_SITES.map(site => (
            <div
              key={site.id}
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 transition shadow-xl space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    site.affinity === 'Light Side' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40' :
                    site.affinity === 'Dark Side' ? 'bg-red-950 text-red-400 border border-red-500/40' :
                    'bg-purple-950 text-purple-400 border border-purple-500/40'
                  }`}>
                    {site.affinity}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{site.planet}</span>
                </div>

                <h3 className="text-lg font-bold text-white font-mono">{site.siteName}</h3>
                <p className="text-xs text-slate-300">{site.trialDescription}</p>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Crystal Yield:</span>
                    <span className="text-cyan-300 font-bold">{site.crystalReward}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Resonance Perk:</span>
                    <span className="text-purple-300 font-bold">{site.resonatingAttribute}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  playLaserSound();
                  setCrystalColor(site.crystalColorHex);
                  setActiveTab('weapon_forge');
                }}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs uppercase transition shadow-md shadow-purple-500/20"
              >
                Attune Crystal ({site.crystalReward})
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Holocron Vault Slicing Puzzle */}
      {activeTab === 'holocron_vault' && (
        <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-amber-500/40 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-xl font-bold text-amber-300 font-mono">{activeHolocron.title}</h3>
              <p className="text-xs text-slate-400 font-mono">{activeHolocron.era} • Alignment: {activeHolocron.alignment}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
              CIPHER MATRIX ACTIVE
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 italic">
            "{activeHolocron.loreScrollText}"
          </div>

          {/* Node Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeHolocron.encryptedNodes.map(node => {
              const currentVal = nodeFrequencies[node.id] || 100;
              const isClose = Math.abs(currentVal - node.frequencyTarget) <= 15;
              return (
                <div key={node.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-center">
                  <span className="text-2xl font-mono text-amber-400 block">{node.symbol}</span>
                  <span className="text-xs font-mono text-slate-400">Node #{node.id} Harmonic</span>
                  
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => handleTuneFrequency(node.id, -20)}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs"
                    >
                      -20
                    </button>
                    <span className={`text-sm font-mono font-bold ${isClose ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`}>
                      {currentVal} Hz
                    </span>
                    <button
                      onClick={() => handleTuneFrequency(node.id, 20)}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs"
                    >
                      +20
                    </button>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 block">
                    {isClose ? '✓ RESONANCE LOCK NEAR' : 'DE-SYNCHRONIZED'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Decryption Logs Terminal */}
          <div className="p-4 rounded-xl bg-black border border-slate-800 font-mono text-xs space-y-1 text-slate-400 max-h-32 overflow-y-auto">
            {decryptionLogs.map((log, idx) => (
              <div key={idx} className={log.includes('SUCCESS') ? 'text-emerald-400 font-bold' : log.includes('UNLOCKED') ? 'text-amber-400 font-bold' : ''}>
                {log}
              </div>
            ))}
          </div>

          <button
            onClick={handleAttemptDecryption}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-amber-500/20"
          >
            Attempt Frequency Cipher Decryption
          </button>
        </div>
      )}
    </div>
  );
}
