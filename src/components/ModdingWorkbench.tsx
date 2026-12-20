import React, { useState } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { CRAFTING_PARTS_CATALOG, WEAPON_RECIPES } from '../data/galaxyData';
import { CraftingPart, CustomWeaponRecipe, InventoryItem } from '../types';
import { getDb } from '../lib/firebase';
import { collection, addDoc, doc, updateDoc, increment } from 'firebase/firestore';
import { Wrench, Shield, Zap, Sparkles, Hammer, Cpu, Crosshair, Plus, Check, RefreshCw, Trash2, Box } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';

export default function ModdingWorkbench() {
  const { activeCharacter, inventory = [] } = useCharacter();
  const [activeTab, setActiveTab] = useState<'craft_parts' | 'assemble_weapon' | 'socket_mods' | 'disassemble'>('craft_parts');
  
  // Custom Assembly State
  const [selectedRecipe, setSelectedRecipe] = useState<CustomWeaponRecipe>(WEAPON_RECIPES[0]);
  const [customWeaponName, setCustomWeaponName] = useState<string>('Shadow-Forged Heavy Pulse');
  const [customWeaponDesc, setCustomWeaponDesc] = useState<string>('Handcrafted custom particle weapon fitted with high-efficiency energy conduits.');
  const [selectedPartIds, setSelectedPartIds] = useState<Record<string, string>>({});
  
  // Modding Existing Item State
  const [selectedInventoryItem, setSelectedInventoryItem] = useState<InventoryItem | null>(null);
  const [selectedModToSocket, setSelectedModToSocket] = useState<CraftingPart>(CRAFTING_PARTS_CATALOG[0]);

  // Player Materials
  const salvageMaterials: Record<string, number> = activeCharacter?.salvageMaterials || {
    durasteel: 25,
    plastoid: 18,
    micro_circuit: 12,
    tibanna_gas: 8,
    blaster_gas: 10,
    beskar_flake: 6,
    kyber_shard: 4,
    stealth_fiber: 5
  };

  const engineeringLevel = activeCharacter?.engineeringLevel || 2;
  const engineeringXp = activeCharacter?.engineeringXp || 45;

  const handleCraftPart = async (part: CraftingPart) => {
    if (!activeCharacter) return;
    if (engineeringLevel < part.requiredEngineering) {
      alert(`Requires Engineering Skill Level ${part.requiredEngineering}. Current Level: ${engineeringLevel}`);
      return;
    }

    // Check material costs
    for (const [mat, cost] of Object.entries(part.materialsCost)) {
      const current = salvageMaterials[mat] || 0;
      if (current < cost) {
        alert(`Insufficient materials: Need ${cost} ${mat.replace('_', ' ')} (Have: ${current}).`);
        return;
      }
    }

    playTerminalSfx('confirm');

    // Deduct materials & add XP
    const updatedMats = { ...salvageMaterials };
    for (const [mat, cost] of Object.entries(part.materialsCost)) {
      updatedMats[mat] -= cost;
    }

    const db = getDb();
    try {
      // Add crafted part to inventory
      await addDoc(collection(db, 'inventory'), {
        userId: activeCharacter.userId,
        characterId: activeCharacter.id,
        name: part.name,
        category: 'crafting parts',
        description: part.description,
        equipped: false,
        isCustomCrafted: true,
        craftedBy: activeCharacter.name,
        stats: part.statModifiers,
        createdAt: Date.now()
      });

      // Update character engineering XP and materials
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        salvageMaterials: updatedMats,
        engineeringXp: increment(35),
        'stats.itemsCrafted': increment(1)
      });

      // Also add to captain's journal
      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: `Engineering Milestone: Fabricated ${part.name}`,
        entryType: 'Crafting Milestone',
        content: `Calibrated lathe and plasma torch to forge precision ${part.name} (Tier ${part.tier}).`,
        classification: 'Unclassified',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      playTerminalSfx('reward');
      alert(`Fabricated ${part.name}! Gained +35 Engineering XP.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssembleCustomWeapon = async () => {
    if (!activeCharacter) return;
    if (!customWeaponName.trim()) {
      alert('Please enter a name for your custom weapon.');
      return;
    }

    playTerminalSfx('confirm');

    // Compute composite stats from recipe base and attached slots
    let totalDamage = selectedRecipe.baseCategory.includes('Sniper') ? 45 : selectedRecipe.baseCategory.includes('Starcore') ? 55 : 30;
    let totalCrit = 10;
    let totalDefense = selectedRecipe.baseCategory.includes('Armor') ? 35 : 0;
    let totalStealth = 0;
    let totalForce = selectedRecipe.baseCategory.includes('Starcore') ? 25 : 0;

    const db = getDb();
    try {
      await addDoc(collection(db, 'inventory'), {
        userId: activeCharacter.userId,
        characterId: activeCharacter.id,
        name: customWeaponName,
        category: selectedRecipe.baseCategory.includes('Armor') ? 'mercenaries' : 'weapons',
        description: `${customWeaponDesc} (Custom engineered by ${activeCharacter.name})`,
        equipped: false,
        isCustomCrafted: true,
        craftedBy: activeCharacter.name,
        rarity: 'Masterwork',
        stats: {
          damage: totalDamage,
          critChance: totalCrit,
          defense: totalDefense,
          stealth: totalStealth,
          forceResonance: totalForce
        },
        createdAt: Date.now()
      });

      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        engineeringXp: increment(80),
        'stats.itemsCrafted': increment(1)
      });

      // Log milestone to Captain's Journal
      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: `Masterwork Weapon Assembled: ${customWeaponName}`,
        entryType: 'Crafting Milestone',
        content: `Completed full chassis assembly of custom ${selectedRecipe.baseCategory}: "${customWeaponName}". Calibrated power matrix and zeroed sights.`,
        classification: 'Confidential',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      playTerminalSfx('reward');
      alert(`Masterwork weapon "${customWeaponName}" assembled and transferred to your inventory! (+80 Engineering XP)`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDisassembleItem = async (item: InventoryItem) => {
    if (!activeCharacter) return;
    if (!confirm(`Disassemble "${item.name}" into raw salvage scrap materials?`)) return;

    playTerminalSfx('click');
    const db = getDb();
    try {
      const updatedMats = { ...salvageMaterials };
      updatedMats.durasteel = (updatedMats.durasteel || 0) + 4;
      updatedMats.plastoid = (updatedMats.plastoid || 0) + 3;
      updatedMats.micro_circuit = (updatedMats.micro_circuit || 0) + 2;

      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        salvageMaterials: updatedMats,
        engineeringXp: increment(15)
      });

      // Delete the disassembled item
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'inventory', item.id));

      playTerminalSfx('success');
      alert(`Disassembled "${item.name}"! Recovered Titansteel, Plastoid, and Micro-Circuits (+15 XP).`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Workbench Header */}
      <div className="glass-panel p-6 border-l-4 border-l-amber-500 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400 font-bold mb-1">
            <Wrench className="w-4 h-4" />
            Galactic Engineering & Modding Workbench
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase text-white tracking-wider">
            Weaponsmith & Armor Bay
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Fabricate custom parts, forge bespoke pulse weapons and valdrium armor, and disassemble salvage.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-3 bg-black/50 border border-amber-500/40 rounded-lg text-center font-mono">
            <div className="text-[10px] text-[var(--color-text-muted)] uppercase">Engineering Rank</div>
            <div className="text-lg font-black text-amber-400">Level {engineeringLevel}</div>
            <div className="text-[9px] text-cyan-300">{engineeringXp} / 100 XP</div>
          </div>
        </div>
      </div>

      {/* Materials Stockpile Bar */}
      <div className="glass-panel p-4 space-y-2">
        <div className="text-xs uppercase font-bold tracking-widest text-[var(--color-primary)]">
          Salvage & Raw Components Stockpile
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {Object.entries(salvageMaterials).map(([key, count]) => (
            <div key={key} className="p-2.5 bg-black/40 border border-[var(--color-border)] rounded text-center font-mono">
              <div className="text-[10px] text-[var(--color-text-muted)] uppercase truncate">
                {key.replace('_', ' ')}
              </div>
              <div className="text-base font-bold text-white mt-0.5">{count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-2">
        <button
          onClick={() => setActiveTab('craft_parts')}
          className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeTab === 'craft_parts' ? 'bg-amber-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <Hammer className="w-4 h-4" />
          1. Fabricate Custom Parts
        </button>
        <button
          onClick={() => setActiveTab('assemble_weapon')}
          className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeTab === 'assemble_weapon' ? 'bg-amber-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <Zap className="w-4 h-4" />
          2. Custom Weapon & Armor Assembly
        </button>
        <button
          onClick={() => setActiveTab('disassemble')}
          className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded transition-all flex items-center gap-2 ${
            activeTab === 'disassemble' ? 'bg-amber-500 text-black' : 'bg-black/40 text-slate-300 hover:bg-black/60'
          }`}
        >
          <Trash2 className="w-4 h-4" />
          3. Disassemble & Scrap Salvage
        </button>
      </div>

      {/* TAB 1: CRAFT PARTS */}
      {activeTab === 'craft_parts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CRAFTING_PARTS_CATALOG.map(part => {
            const hasLevel = engineeringLevel >= part.requiredEngineering;
            return (
              <div key={part.id} className="glass-panel p-5 space-y-4 border border-[var(--color-border)] flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono px-2 py-0.5 bg-amber-950 text-amber-300 border border-amber-500/40 rounded uppercase">
                      Tier {part.tier} {part.category}
                    </span>
                    <span className="text-xs font-mono text-[var(--color-text-muted)]">
                      Req Eng: {part.requiredEngineering}
                    </span>
                  </div>

                  <h3 className="font-black text-white text-base">{part.name}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{part.description}</p>

                  {/* Stat Modifiers */}
                  <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs">
                    {part.statModifiers.damage && <span className="text-red-400">+{part.statModifiers.damage} Dmg</span>}
                    {part.statModifiers.critChance && <span className="text-amber-400">+{part.statModifiers.critChance}% Crit</span>}
                    {part.statModifiers.defense && <span className="text-blue-400">+{part.statModifiers.defense} Def</span>}
                    {part.statModifiers.stealth && <span className="text-purple-400">+{part.statModifiers.stealth} Stealth</span>}
                    {part.statModifiers.forceResonance && <span className="text-cyan-400">+{part.statModifiers.forceResonance} Force</span>}
                  </div>
                </div>

                {/* Material Cost & Button */}
                <div className="space-y-3 pt-3 border-t border-[var(--color-border)]">
                  <div className="text-[11px] font-mono text-[var(--color-text-muted)]">
                    Materials Required:
                    <div className="flex flex-wrap gap-1.5 mt-1 text-white">
                      {Object.entries(part.materialsCost).map(([m, c]) => (
                        <span key={m} className="px-2 py-0.5 bg-black/50 border border-slate-700 rounded text-[10px]">
                          {c}x {m.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleCraftPart(part)}
                    disabled={!hasLevel}
                    className={`w-full py-2.5 rounded font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 ${
                      hasLevel
                        ? 'bg-amber-500 hover:bg-amber-400 text-black'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Hammer className="w-4 h-4" />
                    Forge Part
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: ASSEMBLE CUSTOM WEAPON */}
      {activeTab === 'assemble_weapon' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 glass-panel p-5 space-y-4">
            <div className="text-xs uppercase font-bold tracking-widest text-[var(--color-primary)]">
              Select Chassis Blueprint
            </div>
            <div className="space-y-2">
              {WEAPON_RECIPES.map(recipe => (
                <button
                  key={recipe.id}
                  onClick={() => setSelectedRecipe(recipe)}
                  className={`w-full p-3 rounded text-left border transition-all ${
                    selectedRecipe.id === recipe.id
                      ? 'bg-amber-950/40 border-amber-500 text-amber-200 shadow'
                      : 'bg-black/30 border-[var(--color-border)] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="font-bold text-sm">{recipe.name}</div>
                  <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    Chassis: {recipe.baseCategory} &bull; Req Eng: {recipe.requiredEngineering}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 glass-panel p-6 space-y-5">
            <div className="border-b border-[var(--color-border)] pb-3">
              <span className="text-xs uppercase font-mono text-amber-400 font-bold">Custom Assembly Bay</span>
              <h2 className="text-2xl font-black uppercase text-white tracking-wider mt-0.5">
                {selectedRecipe.baseCategory} Configuration
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase font-bold text-[var(--color-text-muted)] mb-1">
                  Custom Armament Name:
                </label>
                <input
                  type="text"
                  value={customWeaponName}
                  onChange={e => setCustomWeaponName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded bg-black/60 border border-[var(--color-border)] text-white font-bold text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-bold text-[var(--color-text-muted)] mb-1">
                  Weapon Description & Inscription:
                </label>
                <textarea
                  value={customWeaponDesc}
                  onChange={e => setCustomWeaponDesc(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2 rounded bg-black/60 border border-[var(--color-border)] text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
                />
              </div>

              {/* Component Slot Previews */}
              <div className="space-y-2 pt-2">
                <div className="text-xs uppercase font-bold text-[var(--color-primary)]">
                  Chassis Modular Socket Grid:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                  {Object.entries(selectedRecipe.slots).map(([slotKey, slotType]) => (
                    <div key={slotKey} className="p-3 bg-black/50 border border-amber-500/30 rounded text-center">
                      <div className="text-[10px] text-[var(--color-text-muted)] uppercase">{slotKey}</div>
                      <div className="font-bold text-amber-300 mt-1">{slotType}</div>
                      <div className="text-[9px] text-emerald-400 mt-0.5">&bull; Calibrated &bull;</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--color-border)] flex justify-end">
                <button
                  onClick={handleAssembleCustomWeapon}
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black uppercase tracking-widest text-xs rounded-lg shadow-lg flex items-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  Assemble & Register Custom Weapon (+80 XP)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DISASSEMBLE & SCRAP */}
      {activeTab === 'disassemble' && (
        <div className="glass-panel p-6 space-y-4">
          <div className="border-b border-[var(--color-border)] pb-3">
            <span className="text-xs uppercase font-mono text-amber-400 font-bold">Salvage Reclamation Arc</span>
            <h2 className="text-xl font-black uppercase text-white tracking-wider mt-0.5">
              Break Down Unwanted Inventory Items
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Disassemble existing pulse weapons, armor, or gadgets in your inventory to salvage Titansteel, Plastoid, and Micro-Circuits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inventory.length === 0 ? (
              <div className="text-xs text-[var(--color-text-muted)] font-mono">No inventory items available to scrap.</div>
            ) : (
              inventory.map(item => (
                <div key={item.id} className="p-4 bg-black/40 border border-[var(--color-border)] rounded-lg flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-white">{item.name}</div>
                    <div className="text-xs text-[var(--color-text-muted)]">{item.category}</div>
                  </div>

                  <button
                    onClick={() => handleDisassembleItem(item)}
                    className="px-3 py-1.5 bg-red-950 hover:bg-red-900 border border-red-500/50 text-red-300 font-mono text-xs rounded uppercase font-bold flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Scrap
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
