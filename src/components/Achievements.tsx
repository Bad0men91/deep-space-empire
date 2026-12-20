import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb } from '../lib/firebase';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { ACHIEVEMENTS, checkStaticAchievements } from '../lib/achievements';
import { Trophy, Lock, Star, Zap, Flame } from 'lucide-react';
import { InventoryItem, Ship } from '../types';

export default function Achievements() {
  const { activeCharacter } = useCharacter();
  const [earnedIds, setEarnedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAndCheck = async () => {
      if (!activeCharacter) return;
      const db = getDb();
      try {
        const invQ = query(collection(db, 'inventory'), where('characterId', '==', activeCharacter.id));
        const shipQ = query(collection(db, 'ships'), where('characterId', '==', activeCharacter.id));
        const [invSnap, shipSnap] = await Promise.all([getDocs(invQ), getDocs(shipQ)]);
        
        const inventory = invSnap.docs.map(d => d.data() as InventoryItem);
        const ships = shipSnap.docs.map(d => d.data() as Ship);
        
        const stats = activeCharacter.stats || {
          rpMessages: 0, pazaakPlayed: 0, pazaakWon: 0, sliceAttempts: 0, sliceSuccesses: 0,
          sliceStreak: 0, syndicateAttempts: 0, syndicateSuccesses: 0, syndicateStreak: 0,
          bountiesClaimed: 0, casinoSpent: 0, casinoWon: 0, illicitTrades: 0
        };

        const currentEarned = checkStaticAchievements(activeCharacter, inventory, ships, stats);
        setEarnedIds(currentEarned);

        if (currentEarned.length > (activeCharacter.achievements?.length || 0)) {
          const charRef = doc(db, 'characters', activeCharacter.id);
          await updateDoc(charRef, { achievements: currentEarned });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAndCheck();
  }, [activeCharacter]);

  if (!activeCharacter) {
    return <div className="text-center mt-20 text-[var(--color-primary-muted)] uppercase tracking-widest text-[10px]">Select a character to view achievements.</div>;
  }

  if (loading) {
    return <div className="text-center mt-20 text-[var(--color-primary-muted)] uppercase tracking-widest text-[10px] animate-pulse">Scanning Galactic Records...</div>;
  }

  const getTierColor = (tier: string) => {
    if (tier === 'easy') return 'text-green-400 border-green-400/30';
    if (tier === 'hard') return 'text-purple-400 border-purple-400/30';
    return 'text-amber-400 border-amber-400/30 shadow-[0_0_15px_rgba(251,191,36,0.2)]';
  };
  
  const getTierIcon = (tier: string) => {
    if (tier === 'easy') return <Star size={12} className="text-green-400" />;
    if (tier === 'hard') return <Zap size={12} className="text-purple-400" />;
    return <Flame size={12} className="text-amber-400" />;
  };

  return (
    <div className="max-w-6xl mx-auto pb-12 pt-24 px-4">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-widest uppercase mb-2">Galactic Records</h1>
          <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Track your achievements and legacy across the Outer Rim.</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-black text-[var(--color-primary)] drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
            {earnedIds.length} / {ACHIEVEMENTS.length}
          </div>
          <div className="text-[10px] tracking-[0.2em] uppercase opacity-60">Badges Earned</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ACHIEVEMENTS.map(ach => {
          const isEarned = earnedIds.includes(ach.id);
          return (
            <div 
              key={ach.id} 
              className={`glass-panel border p-4 flex gap-4 items-center transition-all ${
                isEarned ? getTierColor(ach.tier) : 'border-white/10 opacity-50 grayscale'
              }`}
            >
              <div className="text-3xl flex-shrink-0 w-12 h-12 flex items-center justify-center bg-black/50 rounded-full border border-current">
                {isEarned ? ach.icon : <Lock size={20} className="opacity-50" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-sm uppercase tracking-wider truncate text-white">{ach.title}</h3>
                  {isEarned && getTierIcon(ach.tier)}
                </div>
                <p className="text-[10px] opacity-70 leading-relaxed text-white/80">{ach.description}</p>
                <div className="mt-2 text-[8px] uppercase tracking-widest opacity-50 flex justify-between">
                  <span>{ach.tier}</span>
                  {isEarned && <span className="text-[var(--color-primary)]">Unlocked</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
