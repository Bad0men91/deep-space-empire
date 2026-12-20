import React, { useState } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, increment, collection, addDoc } from 'firebase/firestore';
import { BountyHuntInvestigation } from '../types';
import { 
  Crosshair, 
  Skull, 
  Search, 
  ShieldAlert, 
  CheckCircle2, 
  Coins, 
  Flame, 
  Zap, 
  Eye, 
  MessageSquare, 
  Lock, 
  Trophy,
  Snowflake
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTerminalSfx } from '../lib/terminalAudio';
import { playLaserSound, playUpgradeFanfare, playUiClick, playCreditChime, playExplosionSound } from '../lib/audio';

const ACTIVE_INVESTIGATIONS_POOL: BountyHuntInvestigation[] = [
  {
    id: 'bounty_valik',
    targetName: 'Valik "The Wraith" Drax',
    alias: 'The Sector Ghost',
    wantedFor: 'Hijacking Class-4 Imperial Star Galleons & Slicing Valkorian Shipyard Codes',
    targetAvatarUrl: '',
    bountyCredits: 35000,
    guildReputationReward: 45,
    suspectedPlanet: 'Neon Spire',
    difficulty: 'Dangerous',
    cluesFound: ['Encrypted Datapad with Transponder Frequency', 'Spent Helion Pulse Cartridge'],
    totalCluesNeeded: 3,
    informantStatus: 'uncontacted',
    targetLocationKnown: false,
    status: 'investigating'
  },
  {
    id: 'bounty_morok',
    targetName: 'Morok The Cleaver',
    alias: 'The Vossian Enforcer',
    wantedFor: 'Extortion and Assassination of Republic Senators on Aethelgard Prime',
    targetAvatarUrl: '',
    bountyCredits: 48000,
    guildReputationReward: 60,
    suspectedPlanet: 'Solara Dune',
    difficulty: 'Lethal',
    cluesFound: ['Security Holo-Log from Dusthaven Cantina'],
    totalCluesNeeded: 3,
    informantStatus: 'uncontacted',
    targetLocationKnown: false,
    status: 'investigating'
  }
];

export default function BountyHuntingLocker() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const [investigations, setInvestigations] = useState<BountyHuntInvestigation[]>(() => {
    const saved = localStorage.getItem('bounty_investigations');
    return saved ? JSON.parse(saved) : ACTIVE_INVESTIGATIONS_POOL;
  });
  const [selectedHunt, setSelectedHunt] = useState<BountyHuntInvestigation>(investigations[0]);
  const [isFreezing, setIsFreezing] = useState(false);
  const [freezeProgress, setFreezeProgress] = useState(0);
  const [freezeSuccess, setFreezeSuccess] = useState(false);
  const [actionLogs, setActionLogs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'investigation' | 'informant' | 'carbonite_chamber' | 'trophies'>('investigation');

  const handleSearchClue = () => {
    if (!selectedHunt) return;
    playTerminalSfx('click');
    const newClue = `Interstellar Hyperlane Residue (Vector: ${selectedHunt.suspectedPlanet} Outer Orbit)`;
    const updatedClues = [...selectedHunt.cluesFound, newClue];
    const isNowKnown = updatedClues.length >= selectedHunt.totalCluesNeeded;

    const updated = {
      ...selectedHunt,
      cluesFound: updatedClues,
      targetLocationKnown: isNowKnown,
      status: (isNowKnown ? 'ready_for_capture' : 'investigating') as any
    };

    updateInvestigation(updated);
    setActionLogs(prev => [...prev, `[CLUE FOUND] Analyzed crime scene debris. Discovered: ${newClue}`]);
    if (isNowKnown) {
      playUpgradeFanfare();
      setActionLogs(prev => [...prev, `[TARGET CORNERED] Target coordinates locked! Ready for Stun & Cryostasis Freeze.`]);
    }
  };

  const handleInterrogateInformant = (method: 'bribe' | 'intimidate') => {
    if (!selectedHunt || !activeCharacter) return;
    playUiClick();

    if (method === 'bribe') {
      const cost = 2500;
      if ((activeCharacter.credits || 0) < cost) {
        alert("Insufficient credits to bribe informant!");
        return;
      }
      updateActiveCharacter({ credits: (activeCharacter.credits || 0) - cost });
      playCreditChime();
    } else {
      playLaserSound();
    }

    const updated = {
      ...selectedHunt,
      informantStatus: (method === 'bribe' ? 'bribed' : 'intimidated') as any,
      targetLocationKnown: true,
      status: 'ready_for_capture' as any
    };

    updateInvestigation(updated);
    setActionLogs(prev => [
      ...prev,
      `[INFORMANT SQUEALED] Informant yielded under ${method}. Target is hiding in the lower cargo bay!`
    ]);
  };

  const handleCarboniteFreezing = () => {
    if (!selectedHunt || !activeCharacter) return;
    setIsFreezing(true);
    setFreezeProgress(0);
    setFreezeSuccess(false);
    playTerminalSfx('confirm');
    playLaserSound();

    const interval = setInterval(() => {
      setFreezeProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          completeCarboniteFreezing();
          return 100;
        }
        return prev + 20;
      });
    }, 400);
  };

  const completeCarboniteFreezing = async () => {
    if (!selectedHunt || !activeCharacter) return;
    playExplosionSound();
    playUpgradeFanfare();
    playCreditChime();

    const reward = selectedHunt.bountyCredits * 2; // 2x for live carbonite capture!
    const updated = {
      ...selectedHunt,
      status: 'captured_carbonite' as any,
      capturedCarboniteDate: Date.now()
    };
    updateInvestigation(updated);
    setFreezeSuccess(true);
    setIsFreezing(false);

    try {
      const db = getDb();
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(reward),
        'stats.bountiesClaimed': increment(1)
      });

      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: `Cryostasis Capture: ${selectedHunt.targetName}`,
        entryType: 'Bounty Guild Claim',
        planetOrSector: selectedHunt.suspectedPlanet,
        content: `Subdued and encased ${selectedHunt.targetName} (${selectedHunt.alias}) in solid Cryostasis. Claimed 2x Live Guild Payout of ${reward.toLocaleString()} CR.`,
        classification: 'Guild Transponder',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      await updateActiveCharacter({
        credits: (activeCharacter.credits || 0) + reward
      });
    } catch (err) {
      console.error(err);
    }
  };

  const updateInvestigation = (updated: BountyHuntInvestigation) => {
    setSelectedHunt(updated);
    const list = investigations.map(i => i.id === updated.id ? updated : i);
    setInvestigations(list);
    localStorage.setItem('bounty_investigations', JSON.stringify(list));
  };

  const capturedTrophies = investigations.filter(i => i.status === 'captured_carbonite');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-red-950/50 via-slate-900 to-slate-900 border border-red-500/40 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-red-500/20 text-red-400 border border-red-500/50 shadow-lg shadow-red-500/10">
            <Crosshair className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-black text-red-400 font-mono tracking-wider">
                BOUNTY GUILD TRACKING & CRYOSTASIS VAULT
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/40">
                LIVE CAPTURE 2X BONUS
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Crime Scene Clue Tracing, Cantina Interrogations & Cryo-Pressure Cryostasis Freezing
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-slate-950 border border-red-500/30 text-right">
            <span className="text-[10px] text-slate-400 font-mono uppercase block">Guild Bounty Claims</span>
            <div className="flex items-center gap-1.5 text-red-400 font-mono font-bold text-base">
              <Skull className="w-4 h-4" />
              <span>{capturedTrophies.length} Fugitives Encased</span>
            </div>
          </div>
        </div>
      </div>

      {/* Target Selector */}
      <div className="flex items-center gap-4 overflow-x-auto pb-2">
        {investigations.map(inv => (
          <button
            key={inv.id}
            onClick={() => { playUiClick(); setSelectedHunt(inv); }}
            className={`flex items-center gap-3 px-5 py-3 rounded-2xl font-mono text-xs transition border flex-shrink-0 ${
              selectedHunt.id === inv.id
                ? 'bg-red-500/20 border-red-500 text-red-300 shadow-md shadow-red-500/10'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-red-500/40 flex items-center justify-center font-bold text-red-400">
              <Crosshair className="w-4 h-4" />
            </div>
            <div className="text-left">
              <span className="font-bold block">{inv.targetName}</span>
              <span className="text-[10px] text-slate-400">{inv.suspectedPlanet} • {inv.bountyCredits.toLocaleString()} CR</span>
            </div>
          </button>
        ))}
      </div>

      {/* Main Investigation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Investigation Dossier */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-bold text-white font-mono">{selectedHunt.targetName}</h2>
                <p className="text-xs text-red-400 font-mono font-bold">Alias: "{selectedHunt.alias}" • Wanted across {selectedHunt.suspectedPlanet}</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                Guild Bounty: {selectedHunt.bountyCredits.toLocaleString()} CR (2x for Cryostasis)
              </span>
            </div>

            <p className="text-xs text-slate-300">
              {selectedHunt.wantedFor}
            </p>

            {/* Clues Found Checklist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Investigative Evidence ({selectedHunt.cluesFound.length} / {selectedHunt.totalCluesNeeded})</span>
                <button
                  onClick={handleSearchClue}
                  disabled={selectedHunt.cluesFound.length >= selectedHunt.totalCluesNeeded}
                  className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white text-xs font-mono flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  Scan Crime Scene Clue
                </button>
              </div>

              <div className="space-y-2">
                {selectedHunt.cluesFound.map((clue, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3 text-xs font-mono text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>{clue}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cantina Informant Section */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Local Cantina Slicer Informant
                </span>
                <span className="text-[10px] font-mono uppercase text-slate-400">
                  Status: {selectedHunt.informantStatus}
                </span>
              </div>

              <p className="text-xs text-slate-300">
                A shady Dune-Kin informant in the cantina knows the fugitive's exact docking bay coordinates.
              </p>

              {selectedHunt.informantStatus === 'uncontacted' ? (
                <div className="flex items-center gap-3 pt-1">
                  <button
                    onClick={() => handleInterrogateInformant('bribe')}
                    className="flex-1 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-mono font-bold text-xs uppercase"
                  >
                    Bribe with 2,500 CR
                  </button>
                  <button
                    onClick={() => handleInterrogateInformant('intimidate')}
                    className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase"
                  >
                    Force Intimidate & Draw Pulse
                  </button>
                </div>
              ) : (
                <div className="text-xs font-mono text-emerald-400">
                  ✓ Informant cooperated. Target location confirmed in Docking Bay 94!
                </div>
              )}
            </div>

            {/* Action Terminal Log */}
            {actionLogs.length > 0 && (
              <div className="p-4 rounded-xl bg-black border border-slate-800 text-xs font-mono space-y-1 text-slate-300">
                {actionLogs.map((log, i) => (
                  <div key={i}>{log}</div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Carbonite Freezing Chamber */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border-2 border-cyan-500/40 shadow-2xl space-y-6 text-center">
            <div className="flex items-center justify-center gap-2 text-cyan-400 font-mono font-bold text-sm">
              <Snowflake className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
              CRYO-CRYOSTASIS FREEZING MATRIX
            </div>

            {/* Visual Carbonite Block Preview */}
            <div className="relative w-48 h-64 mx-auto rounded-2xl bg-gradient-to-b from-slate-700 via-slate-800 to-slate-950 border-4 border-slate-600 shadow-2xl flex flex-col items-center justify-center p-4 overflow-hidden">
              {selectedHunt.status === 'captured_carbonite' ? (
                <div className="space-y-2">
                  <Lock className="w-8 h-8 text-cyan-400 mx-auto" />
                  <span className="text-xs font-mono font-bold text-cyan-300 block uppercase">ENCASEMENT COMPLETE</span>
                  <span className="text-[10px] font-mono text-slate-400 block">{selectedHunt.targetName}</span>
                </div>
              ) : (
                <div className="space-y-2 text-slate-500">
                  <Crosshair className="w-8 h-8 mx-auto" />
                  <span className="text-xs font-mono block">CHAMBER STANDBY</span>
                </div>
              )}
            </div>

            {isFreezing && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-cyan-300">
                  <span>Cryo Gas Flowing...</span>
                  <span>{freezeProgress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-400 transition-all duration-300" style={{ width: `${freezeProgress}%` }} />
                </div>
              </div>
            )}

            {freezeSuccess && (
              <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-500 text-emerald-300 text-xs font-mono">
                ✓ 2x Payout Claimed! Target permanently encased in Cryostasis slab.
              </div>
            )}

            <button
              onClick={handleCarboniteFreezing}
              disabled={isFreezing || !selectedHunt.targetLocationKnown || selectedHunt.status === 'captured_carbonite'}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-sky-500 hover:from-cyan-500 hover:to-sky-400 disabled:opacity-40 text-white font-mono font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-cyan-500/20"
            >
              {selectedHunt.status === 'captured_carbonite'
                ? 'Target Already Encased'
                : !selectedHunt.targetLocationKnown
                ? 'Locate Target First'
                : isFreezing
                ? 'Freezing Chamber Active...'
                : `Stun & Encase in Cryostasis (+${(selectedHunt.bountyCredits * 2).toLocaleString()} CR)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
