import React, { useState } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { Sparkles, Save, ShieldAlert, Wrench, Zap } from 'lucide-react';
import { getDb } from '../lib/firebase';
import { doc, updateDoc, collection, addDoc, increment } from 'firebase/firestore';
import { formatFactionLabel } from '../lib/factions';

const CRYSTALS = [
  { id: 'blue', name: 'Starcore (Guardian Blue)', hex: '#3b82f6', glow: 'shadow-blue-500/50' },
  { id: 'green', name: 'Starcore (Consular Green)', hex: '#22c55e', glow: 'shadow-green-500/50' },
  { id: 'red', name: 'Synthetic (Obsidian Red)', hex: '#ef4444', glow: 'shadow-red-500/50' },
  { id: 'purple', name: 'Amethyst (Warden Purple)', hex: '#a855f7', glow: 'shadow-purple-500/50' },
  { id: 'yellow', name: 'Sanctum Guard Gold', hex: '#eab308', glow: 'shadow-yellow-500/50' },
  { id: 'white', name: 'Purified White', hex: '#f8fafc', glow: 'shadow-white/50' }
];

const HILTS = [
  { id: 'classic', name: 'Classic Cylindrical', perk: '+10 Agility' },
  { id: 'curved', name: 'Curved Duelist', perk: '+15 Precision' },
  { id: 'crossguard', name: 'Crossguard Heavy', perk: '+20 Strength' },
  { id: 'saberstaff', name: 'Double-Bladed', perk: 'AoE Mastery' }
];

const EMITTERS = [
  { id: 'standard', name: 'Standard Emitter' },
  { id: 'shrouded', name: 'Shrouded Emitter' },
  { id: 'exposed', name: 'Exposed Crystal' }
];

export default function LightsaberForge() {
  const { activeCharacter } = useCharacter();
  
  const [crystal, setCrystal] = useState(activeCharacter?.lightsaberConfig?.crystalColor || 'blue');
  const [hilt, setHilt] = useState(activeCharacter?.lightsaberConfig?.hilt || 'classic');
  const [emitter, setEmitter] = useState(activeCharacter?.lightsaberConfig?.emitter || 'standard');
  const [name, setName] = useState(activeCharacter?.lightsaberConfig?.name || 'My Starblade');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const normalizedFaction = formatFactionLabel(activeCharacter?.faction).toLowerCase();
  const isForceUser =
    (activeCharacter?.force || 0) > 40 ||
    normalizedFaction.includes('aegis') ||
    normalizedFaction.includes('obsidian');

  if (!isForceUser) {
    return (
      <div className="pt-24 px-4 max-w-4xl mx-auto min-h-screen">
        <div className="bg-red-950/40 border border-red-500/50 text-red-200 p-8 flex flex-col items-center justify-center text-center">
          <ShieldAlert size={48} className="mb-4 text-red-500" />
          <h2 className="text-2xl font-black uppercase tracking-widest mb-2">Access Denied</h2>
          <p className="font-mono text-sm opacity-80">Only attuned Aether sensitives may enter the Starcore Forge.</p>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    if (!activeCharacter) return;
    
    // Check materials
    const mats = activeCharacter.salvageMaterials || {};
    if ((mats.durasteel || 0) < 5 || (mats.micro_circuit || 0) < 2) {
      alert("Insufficient materials! You need at least 5 Titansteel and 2 Micro Circuits to forge a starblade.");
      return;
    }
    
    setSaving(true);
    try {
      const db = getDb();
      
      const selectedHilt = HILTS.find(h => h.id === hilt);
      
      // Add to inventory
      await addDoc(collection(db, 'inventory'), {
        userId: activeCharacter.userId,
        characterId: activeCharacter.id,
        name: name || 'Custom Starblade',
        category: 'weapons',
        description: `A custom-forged starblade with a ${crystal} crystal, ${emitter} emitter, and a ${hilt} hilt. Attuned to ${activeCharacter.name}.`,
        equipped: false,
        isCustomCrafted: true,
        craftedBy: activeCharacter.name,
        rarity: 'Legendary',
        stats: {
          damage: 55,
          critChance: 15,
          forceResonance: 30,
          defense: 10
        },
        createdAt: Date.now()
      });
      
      // Update character
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        lightsaberConfig: {
          crystalColor: crystal,
          hilt,
          emitter,
          name
        },
        'salvageMaterials.titansteel': increment(-5),
        'salvageMaterials.micro_circuit': increment(-2),
        'stats.itemsCrafted': increment(1)
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const selectedCrystal = CRYSTALS.find(c => c.id === crystal);
  
  return (
    <div className="pt-24 px-4 max-w-6xl mx-auto min-h-screen pb-20">
      <div className="mb-8 border-b border-[var(--color-border)] pb-4">
        <h1 className="text-3xl md:text-4xl font-black text-cyan-400 tracking-widest uppercase flex items-center gap-3">
          <Sparkles className="animate-pulse" /> The Starcore Forge
        </h1>
        <p className="text-[10px] tracking-[0.2em] uppercase text-white/60">Construct your weapon, attuned to the Aether.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 border border-[var(--color-border)] relative overflow-hidden group">
            {/* Visualizer */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            
            <h2 className="text-sm uppercase font-bold tracking-widest text-[var(--color-primary)] mb-8 flex items-center gap-2">
              <Zap size={16} /> Weapon Visualizer
            </h2>
            
            <div className="h-48 md:h-64 flex items-center justify-center relative my-8">
              {/* The Lightsaber Visual */}
              <div className="relative flex items-center w-full max-w-2xl px-8">
                {/* Hilt */}
                <div className={`relative h-10 bg-gradient-to-b from-slate-300 via-slate-400 to-slate-500 rounded-l-md border-y-2 border-l-2 border-slate-600 shadow-2xl flex items-center justify-end z-10 
                  ${hilt === 'crossguard' ? 'w-48' : hilt === 'saberstaff' ? 'w-64' : 'w-40'}`}>
                  {/* Grip details */}
                  <div className="absolute inset-y-0 left-4 right-12 flex flex-col justify-evenly opacity-30">
                    <div className="w-full h-[1px] bg-black" />
                    <div className="w-full h-[1px] bg-black" />
                    <div className="w-full h-[1px] bg-black" />
                  </div>
                  {/* Activation switch */}
                  <div className="absolute top-0 right-16 w-3 h-2 bg-red-500 rounded-t-sm shadow-[0_0_10px_red]" />
                  {/* Emitter */}
                  <div className={`h-12 w-10 bg-slate-700 -mr-2 rounded-r flex items-center justify-center border-y-2 border-r-2 border-slate-800 
                    ${emitter === 'shrouded' ? 'rounded-br-[20px]' : emitter === 'exposed' ? 'bg-transparent border-none' : ''}`}>
                    {emitter === 'exposed' && (
                       <div className={`w-4 h-4 rounded-full bg-[${selectedCrystal?.hex}] shadow-[0_0_15px_${selectedCrystal?.hex}]`} style={{ backgroundColor: selectedCrystal?.hex, boxShadow: `0 0 15px ${selectedCrystal?.hex}` }} />
                    )}
                  </div>
                  
                  {/* Crossguard Side Blades */}
                  {hilt === 'crossguard' && (
                    <>
                      <div className="absolute right-6 -top-4 w-2 h-4 bg-slate-600 rounded-t border-x border-t border-slate-700 z-10" />
                      <div className="absolute right-6 -bottom-4 w-2 h-4 bg-slate-600 rounded-b border-x border-b border-slate-700 z-10" />
                      <div className={`absolute right-[26px] -top-16 w-1 h-12 rounded-t-full shadow-[0_0_20px_4px_${selectedCrystal?.hex}]`} style={{ backgroundColor: '#fff', boxShadow: `0 0 20px 4px ${selectedCrystal?.hex}` }} />
                      <div className={`absolute right-[26px] -bottom-16 w-1 h-12 rounded-b-full shadow-[0_0_20px_4px_${selectedCrystal?.hex}]`} style={{ backgroundColor: '#fff', boxShadow: `0 0 20px 4px ${selectedCrystal?.hex}` }} />
                    </>
                  )}
                </div>
                
                {/* Blade */}
                <div className={`h-4 md:h-5 rounded-r-full flex-1 relative z-0 origin-left animate-pulse shadow-[0_0_40px_10px_${selectedCrystal?.hex}]`} style={{ backgroundColor: '#fff', boxShadow: `0 0 40px 10px ${selectedCrystal?.hex}` }}>
                  {/* Core white */}
                  <div className="absolute inset-x-0 inset-y-1 bg-white rounded-r-full blur-[1px]" />
                </div>
                
                {/* Second Blade for Saberstaff */}
                {hilt === 'saberstaff' && (
                  <div className={`h-4 md:h-5 rounded-l-full flex-1 relative z-0 origin-right animate-pulse shadow-[0_0_40px_10px_${selectedCrystal?.hex}] absolute right-full mr-64`} style={{ backgroundColor: '#fff', boxShadow: `0 0 40px 10px ${selectedCrystal?.hex}` }}>
                    <div className="absolute inset-x-0 inset-y-1 bg-white rounded-l-full blur-[1px]" />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-panel p-4 border border-[var(--color-border)]">
              <h3 className="text-xs uppercase font-bold text-white/60 mb-3">Starcore Crystal Core</h3>
              <div className="grid grid-cols-2 gap-2">
                {CRYSTALS.map(c => (
                  <button 
                    key={c.id} 
                    onClick={() => setCrystal(c.id)}
                    className={`p-2 rounded text-left border text-xs font-mono transition-all ${crystal === c.id ? 'bg-[var(--color-bg-deep)] border-white text-white' : 'border-transparent text-white/50 hover:bg-white/5'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.hex, boxShadow: crystal === c.id ? `0 0 10px ${c.hex}` : 'none' }} />
                      <span className="truncate">{c.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-panel p-4 border border-[var(--color-border)] flex flex-col justify-between">
              <div>
                <h3 className="text-xs uppercase font-bold text-white/60 mb-3">Weapon Identity</h3>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-2 text-white font-mono text-sm focus:border-cyan-500 focus:outline-none mb-4"
                  placeholder="Name your weapon..."
                />
              </div>
              
              <button 
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-4 flex items-center justify-center gap-2 uppercase tracking-widest text-sm transition-colors"
              >
                {saving ? <Sparkles className="animate-spin" size={16} /> : <Save size={16} />}
                {saved ? 'Weapon Saved' : 'Construct Weapon'}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-panel p-4 border border-[var(--color-border)]">
             <h3 className="text-xs uppercase font-bold text-white/60 mb-3">Hilt Design</h3>
             <div className="space-y-2">
                {HILTS.map(h => (
                  <button 
                    key={h.id}
                    onClick={() => setHilt(h.id)}
                    className={`w-full p-3 rounded text-left border flex flex-col gap-1 transition-all ${hilt === h.id ? 'bg-[var(--color-primary)]/10 border-[var(--color-primary)]' : 'bg-[var(--color-bg-panel)] border-[var(--color-border)] hover:border-white/40'}`}
                  >
                    <span className="font-bold text-sm text-white">{h.name}</span>
                    <span className="text-[10px] font-mono text-[var(--color-primary)]">{h.perk}</span>
                  </button>
                ))}
             </div>
          </div>

          <div className="glass-panel p-4 border border-[var(--color-border)]">
             <h3 className="text-xs uppercase font-bold text-white/60 mb-3">Emitter Matrix</h3>
             <div className="space-y-2">
                {EMITTERS.map(e => (
                  <button 
                    key={e.id}
                    onClick={() => setEmitter(e.id)}
                    className={`w-full p-3 rounded text-left border flex flex-col gap-1 transition-all ${emitter === e.id ? 'bg-cyan-900/30 border-cyan-500' : 'bg-[var(--color-bg-panel)] border-[var(--color-border)] hover:border-white/40'}`}
                  >
                    <span className="font-bold text-sm text-white">{e.name}</span>
                  </button>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
