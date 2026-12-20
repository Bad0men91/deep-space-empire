import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { 
  Flame, Zap, Shield, Eye, ShieldAlert, Sparkles, 
  Users as UsersIcon, Award, Check, Lock, Swords, 
  Compass, BookOpen, Heart, Activity, UserPlus, 
  RefreshCw, CheckCircle, ChevronRight, Star, Moon, Sun
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTerminalSfx, playTerminalSound } from '../lib/terminalAudio';

interface ForceAbility {
  id: string;
  name: string;
  category: 'light' | 'dark' | 'universal';
  reqAlignment: number; // For light: >= req, For dark: <= req, Universal: 0
  costPoints: number;
  description: string;
  effect: string;
  icon: any;
}

interface ApprenticeTrial {
  id: string;
  title: string;
  type: 'combat' | 'lore' | 'meditation';
  description: string;
  durationMinutes: number;
  rewardXp: number;
  status: 'available' | 'in_progress' | 'completed';
}

const FORCE_ABILITIES: ForceAbility[] = [
  // Universal
  {
    id: 'telekinesis',
    name: 'Telekinesis & Aether Surge',
    category: 'universal',
    reqAlignment: 0,
    costPoints: 1,
    description: 'Hurl physical objects, disarm opponents, and manipulate ship debris.',
    effect: '+15% Salvage Efficiency & +10 Kinetic Combat Power',
    icon: ShieldAlert
  },
  {
    id: 'force_sense',
    name: 'Farseeing & Aether Sense',
    category: 'universal',
    reqAlignment: 0,
    costPoints: 1,
    description: 'Sense lifeforms across star systems and anticipate enemy attacks.',
    effect: '+20% Stealth Detection & Evasion in Space & Ground',
    icon: Eye
  },
  {
    id: 'tutaminis',
    name: 'Tutaminis (Energy Absorption)',
    category: 'universal',
    reqAlignment: 0,
    costPoints: 2,
    description: 'Channel and dissipate direct pulse fire or plasma strikes with bare palms.',
    effect: 'Absorbs 25% Energy Damage into Shield Recovery',
    icon: Shield
  },

  // Light Side
  {
    id: 'mind_trick',
    name: 'Aegis Mind Trick',
    category: 'light',
    reqAlignment: 60,
    costPoints: 2,
    description: 'Influence weak-minded sentients in roleplay dialogue and bypass border checkpoints.',
    effect: '+30% Persuasion & Slicing Security Bypass',
    icon: Eye
  },
  {
    id: 'curato_salva',
    name: 'Curato Salva (Lumen Mend)',
    category: 'light',
    reqAlignment: 70,
    costPoints: 3,
    description: 'Accelerate natural biological recovery for yourself and nearby allies.',
    effect: 'Heals 50 HP per meditation cycle & reduces medpack cooldown',
    icon: Heart
  },
  {
    id: 'battle_meditation',
    name: 'Battle Meditation',
    category: 'light',
    reqAlignment: 80,
    costPoints: 4,
    description: 'Synchronize the morale and combat reflexes of your entire starship crew.',
    effect: '+25% Fleet Accuracy & Morale in Space Combat',
    icon: Sparkles
  },

  // Dark Side
  {
    id: 'force_choke',
    name: 'Umbra Grip & Crush',
    category: 'dark',
    reqAlignment: 40,
    costPoints: 2,
    description: 'Constrict trachea and internal organs of targets through sheer telekinetic malice.',
    effect: 'Stuns target for 4s and inflicts bleeding damage',
    icon: Flame
  },
  {
    id: 'force_lightning',
    name: 'Void Arc Stream',
    category: 'dark',
    reqAlignment: 30,
    costPoints: 3,
    description: 'Unleash arcs of raw electrical hatred from fingertips.',
    effect: 'Chain attacks up to 3 targets & shorts synth-unit circuits',
    icon: Zap
  },
  {
    id: 'dark_rage',
    name: 'Obsidian Dark Rage',
    category: 'dark',
    reqAlignment: 20,
    costPoints: 4,
    description: 'Feed upon pain and fury to surpass physical limits temporarily.',
    effect: '+40% Critical Strike Multiplier for 30 seconds',
    icon: Flame
  }
];

export default function ForceTrials() {
  const { activeCharacter, updateCharacter, characters } = useCharacter();
  
  // Use actual alignment or default to 50
  const alignment = activeCharacter?.alignment !== undefined ? activeCharacter.alignment : 50; 
  const isLight = alignment >= 50;
  
  const [activeTab, setActiveTab] = useState<'tree' | 'meditation' | 'apprentice'>('tree');
  const [unlockedAbilities, setUnlockedAbilities] = useState<string[]>(['telekinesis', 'force_sense']);
  const [apprenticeName, setApprenticeName] = useState<string>('');
  const [isBindingApprentice, setIsBindingApprentice] = useState(false);
  const [selectedApprenticeCharId, setSelectedApprenticeCharId] = useState<string>('');
  
  const [trials, setTrials] = useState<ApprenticeTrial[]>([
    {
      id: 'kyber_pilgrimage',
      title: 'Pilgrimage to the Crystal Caverns',
      type: 'lore',
      description: 'Send apprentice to locate and attune a resonant Starcore Crystal.',
      durationMinutes: 15,
      rewardXp: 350,
      status: 'available'
    },
    {
      id: 'lightsaber_sparring',
      title: 'Starblade Form VI (Form VI: Equilibrium) Sparring',
      type: 'combat',
      description: 'Intensive combat drills testing form mastery and balance under duress.',
      durationMinutes: 20,
      rewardXp: 450,
      status: 'available'
    },
    {
      id: 'ancient_tomb_exploration',
      title: 'Trial of Fear: Ancient Crypt Infiltration',
      type: 'meditation',
      description: 'Face inner demons and dark side illusions within deep catacombs.',
      durationMinutes: 30,
      rewardXp: 600,
      status: 'available'
    }
  ]);

  const [activeTrialFeedback, setActiveTrialFeedback] = useState<string | null>(null);

  // Meditation shifts
  const handleMeditate = async (direction: 'light' | 'dark') => {
    if (!activeCharacter) return;
    playTerminalSound('holo', 0.8);
    const delta = direction === 'light' ? 5 : -5;
    const newAlignment = Math.max(0, Math.min(100, alignment + delta));
    
    try {
      await updateCharacter(activeCharacter.id, {
        alignment: newAlignment
      });
      playTerminalSfx('confirm');
    } catch (err) {
      console.error("Failed to update alignment:", err);
    }
  };

  const handleUnlockAbility = (ability: ForceAbility) => {
    if (unlockedAbilities.includes(ability.id)) return;
    
    // Check alignment requirement
    if (ability.category === 'light' && alignment < ability.reqAlignment) {
      playTerminalSound('warning', 0.6);
      return;
    }
    if (ability.category === 'dark' && alignment > ability.reqAlignment) {
      playTerminalSound('warning', 0.6);
      return;
    }

    setUnlockedAbilities(prev => [...prev, ability.id]);
    playTerminalSound('power', 0.9);
  };

  const handleStartTrial = (trialId: string) => {
    setTrials(prev => prev.map(t => {
      if (t.id === trialId) {
        return { ...t, status: 'completed' };
      }
      return t;
    }));
    playTerminalSfx('confirm');
    setActiveTrialFeedback(`Trial completed! Apprentice gained XP and deepened Master-Apprentice Bond.`);
    setTimeout(() => setActiveTrialFeedback(null), 4000);
  };

  const handleBindApprentice = (name: string) => {
    if (!name.trim()) return;
    setApprenticeName(name.trim());
    setIsBindingApprentice(false);
    playTerminalSfx('confirm');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-3 md:p-8 space-y-6 max-w-6xl mx-auto pb-16">
      
      {/* 1. HEADER BANNER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 md:p-6 rounded-2xl bg-gradient-to-r from-indigo-950/50 via-slate-900 to-slate-900 border border-indigo-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Zap className="w-56 h-56 text-indigo-400" />
        </div>
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.3)] shrink-0">
            <Sparkles className="w-7 h-7 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-300 to-amber-300 uppercase font-mono tracking-wider">
              Force Sanctuary & Aegis/Obsidian Trials
            </h1>
            <p className="text-xs text-indigo-200/80 font-mono">Attune your spiritual affinity, master ancient Force techniques, and guide your apprentice.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <span className="px-3 py-1 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono">
            Vessel: <strong className="text-cyan-400">{activeCharacter?.name || 'Unknown Aether-Touched'}</strong>
          </span>
        </div>
      </div>

      {/* 2. ALIGNMENT DYNAMICS METER */}
      <div className="p-5 md:p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex justify-between items-end mb-1">
          <div className="flex flex-col text-red-500">
            <span className="font-black text-sm md:text-base flex items-center gap-1.5 font-mono">
              <Flame className="w-4 h-4"/> DARK SIDE (OBSIDIAN)
            </span>
            <span className="text-[10px] font-mono text-slate-400">Hatred, Passion & Domination</span>
          </div>

          <div className="flex flex-col items-end text-cyan-400">
            <span className="font-black text-sm md:text-base flex items-center gap-1.5 font-mono">
              LIGHT SIDE (AEGIS) <Shield className="w-4 h-4"/>
            </span>
            <span className="text-[10px] font-mono text-slate-400">Harmony, Serenity & Knowledge</span>
          </div>
        </div>
        
        {/* Visual Gradient Meter */}
        <div className="h-5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative shadow-inner">
          <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-red-600 via-red-900/50 to-slate-900/0"></div>
          <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-cyan-400 via-cyan-900/50 to-slate-900/0"></div>
          
          <motion.div 
            initial={{ left: '50%' }}
            animate={{ left: `${alignment}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 14 }}
            className="absolute inset-y-0 w-2 bg-white shadow-[0_0_12px_white] z-10 -ml-[4px] rounded-full"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs font-mono">
          <div className="text-slate-300">
            Affinity Balance: <span className={alignment > 50 ? 'text-cyan-400 font-bold' : alignment < 50 ? 'text-red-500 font-bold' : 'text-amber-300 font-bold'}>
              {alignment > 65 ? 'Light Side Adept' : alignment > 50 ? 'Light Leaning' : alignment === 50 ? 'Balanced Force Neutral' : alignment > 35 ? 'Dark Leaning' : 'Dark Side Lord'} ({alignment} / 100)
            </span>
          </div>

          {/* Quick Meditation Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleMeditate('dark')}
              className="px-3 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/80 border border-red-500/40 text-red-300 font-mono text-[11px] font-bold uppercase transition flex items-center gap-1 cursor-pointer"
            >
              <Moon size={12} /> Channel Dark Rage (-5)
            </button>
            <button
              onClick={() => handleMeditate('light')}
              className="px-3 py-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/40 text-cyan-300 font-mono text-[11px] font-bold uppercase transition flex items-center gap-1 cursor-pointer"
            >
              <Sun size={12} /> Meditate in Peace (+5)
            </button>
          </div>
        </div>
      </div>

      {/* 3. TABS */}
      <div className="flex gap-2 border-b border-slate-800">
        <button 
          onClick={() => { setActiveTab('tree'); playTerminalSfx('click'); }}
          className={`px-5 py-3 font-bold text-xs tracking-wider uppercase transition-colors font-mono flex items-center gap-2 cursor-pointer ${activeTab === 'tree' ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Sparkles size={14} /> Force Skill Tree
        </button>
        <button 
          onClick={() => { setActiveTab('apprentice'); playTerminalSfx('click'); }}
          className={`px-5 py-3 font-bold text-xs tracking-wider uppercase transition-colors font-mono flex items-center gap-2 cursor-pointer ${activeTab === 'apprentice' ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-500/10' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <UsersIcon size={14} /> Master & Apprentice Sanctuary
        </button>
      </div>

      {/* TAB 1: FORCE SKILL TREE */}
      {activeTab === 'tree' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-300">
              Active Force Disciplines ({unlockedAbilities.length} Unlocked)
            </h2>
            <span className="text-[10px] font-mono text-cyan-400">Attunement unlocks mastery perks</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FORCE_ABILITIES.map(ability => {
              const isUnlocked = unlockedAbilities.includes(ability.id);
              const isLightReqMet = ability.category !== 'light' || alignment >= ability.reqAlignment;
              const isDarkReqMet = ability.category !== 'dark' || alignment <= ability.reqAlignment;
              const canUnlock = !isUnlocked && isLightReqMet && isDarkReqMet;
              const IconComp = ability.icon;

              return (
                <div 
                  key={ability.id}
                  className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    isUnlocked 
                      ? 'bg-slate-900 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)]' 
                      : canUnlock 
                        ? 'bg-slate-900/60 border-slate-700 hover:border-slate-500' 
                        : 'bg-slate-950/70 border-slate-900 opacity-60'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                        ability.category === 'light' 
                          ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-400' 
                          : ability.category === 'dark' 
                            ? 'bg-red-500/15 border-red-500/40 text-red-400' 
                            : 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
                      }`}>
                        <IconComp size={20} />
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                        ability.category === 'light' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' :
                        ability.category === 'dark' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
                        'bg-slate-800 text-slate-300 border-slate-700'
                      }`}>
                        {ability.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-white font-mono">{ability.name}</h3>
                      <p className="text-xs text-slate-300 mt-1 font-sans">{ability.description}</p>
                    </div>

                    <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-emerald-400">
                      ⚡ {ability.effect}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                    <div className="text-[10px] text-slate-400">
                      {ability.category === 'light' && `Req: Light Side ≥ ${ability.reqAlignment}`}
                      {ability.category === 'dark' && `Req: Dark Side ≤ ${ability.reqAlignment}`}
                      {ability.category === 'universal' && `Req: Universal Access`}
                    </div>

                    {isUnlocked ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                        <Check size={14} /> Mastered
                      </span>
                    ) : canUnlock ? (
                      <button
                        onClick={() => handleUnlockAbility(ability)}
                        className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] uppercase transition cursor-pointer"
                      >
                        Attune Force
                      </button>
                    ) : (
                      <span className="text-slate-500 flex items-center gap-1 text-[10px]">
                        <Lock size={12} /> Alignment Locked
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: MASTER & APPRENTICE SANCTUARY */}
      {activeTab === 'apprentice' && (
        <div className="space-y-6">
          {activeTrialFeedback && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center gap-2 animate-fade-in">
              <CheckCircle size={16} /> {activeTrialFeedback}
            </div>
          )}

          {!apprenticeName ? (
            <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                <UsersIcon className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white font-mono uppercase tracking-wider">No Apprentice Bound</h2>
                <p className="text-xs text-slate-400 max-w-lg mx-auto font-sans leading-relaxed">
                  Take a companion character or initiate under your wing. As their Master, you will unlock mutual training trials, share passive XP gains, and unlock synergistic Force Combat Perks.
                </p>
              </div>

              {!isBindingApprentice ? (
                <button 
                  onClick={() => setIsBindingApprentice(true)}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                >
                  Initiate Apprenticeship Bond
                </button>
              ) : (
                <div className="max-w-md mx-auto p-4 rounded-xl bg-slate-950 border border-indigo-500/40 space-y-3">
                  <span className="text-xs font-mono text-indigo-300 font-bold block uppercase">
                    Select or Name Your Initiate:
                  </span>
                  
                  {characters.length > 1 && (
                    <select
                      value={selectedApprenticeCharId}
                      onChange={(e) => {
                        setSelectedApprenticeCharId(e.target.value);
                        const c = characters.find(char => char.id === e.target.value);
                        if (c) setApprenticeName(c.name);
                      }}
                      className="w-full bg-slate-900 border border-slate-700 text-xs font-mono p-2 rounded text-white"
                    >
                      <option value="">-- Choose from your Roster --</option>
                      {characters.filter(c => c.id !== activeCharacter?.id).map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.faction || 'Initiate'})</option>
                      ))}
                    </select>
                  )}

                  <input
                    type="text"
                    placeholder="Or enter custom Apprentice Name..."
                    className="w-full bg-slate-900 border border-slate-700 text-xs font-mono p-2 rounded text-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleBindApprentice((e.target as HTMLInputElement).value);
                    }}
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setIsBindingApprentice(false)}
                      className="px-3 py-1 text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={(e) => {
                        const input = e.currentTarget.parentElement?.previousElementSibling as HTMLInputElement;
                        if (input && input.value) handleBindApprentice(input.value);
                        else if (selectedApprenticeCharId) {
                          const c = characters.find(char => char.id === selectedApprenticeCharId);
                          if (c) handleBindApprentice(c.name);
                        }
                      }}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold rounded"
                    >
                      Bind
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Bound Apprentice Dossier */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-indigo-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                    <UsersIcon size={24} />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest block font-bold">
                      // Bound Force Apprentice
                    </span>
                    <h3 className="text-lg font-bold text-white font-mono">{apprenticeName}</h3>
                    <p className="text-xs text-slate-400 font-mono">Rank: Initiate Initiate / Obsidian Acolyte • Level 1 Bond</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right text-xs font-mono">
                    <span className="text-slate-500 block text-[10px]">PASSIVE MASTER PERK:</span>
                    <span className="text-emerald-400 font-bold">+10% XP on all Missions</span>
                  </div>
                  <button
                    onClick={() => setApprenticeName('')}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/50 border border-slate-700 text-slate-400 hover:text-red-300 text-xs font-mono transition"
                  >
                    Release Bond
                  </button>
                </div>
              </div>

              {/* Apprentice Training Trials List */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-300">
                  Assign Apprenticeship Trials
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {trials.map(trial => (
                    <div 
                      key={trial.id}
                      className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 uppercase">
                            {trial.type}
                          </span>
                          <span className="text-slate-400">+{trial.rewardXp} XP</span>
                        </div>
                        <h4 className="font-bold text-xs text-white font-mono">{trial.title}</h4>
                        <p className="text-[11px] text-slate-400 font-sans leading-relaxed">{trial.description}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                        {trial.status === 'completed' ? (
                          <span className="text-emerald-400 text-xs font-mono font-bold flex items-center gap-1">
                            <Check size={14} /> Completed
                          </span>
                        ) : (
                          <button
                            onClick={() => handleStartTrial(trial.id)}
                            className="w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase transition cursor-pointer"
                          >
                            Dispatch on Trial
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
