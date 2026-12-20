import React, { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { Faction } from '../types';
import { cleanAndFormatImageUrl } from '../lib/imageUtils';

const factions: Faction[] = [
  'Deep Space Empire',
  'Free Star Coalition',
  'Aegis Order',
  'Obsidian Order',
  'Obsidian Dominion',
  'The Obsidian Hand',
  'Iron Vanguard',
  'Starlight Concord',
  'Bounty Hunter',
  'Independent',
  'Syndicate',
];

export default function CharacterCreator() {
  const navigate = useNavigate();

  const [generatingImg, setGeneratingImg] = useState(false);

  const generateHologram = async () => {
    if (!formData.name) {
      return;
    }
    setGeneratingImg(true);
    try {
      const url = ``;
      
      setFormData(prev => ({ ...prev, imageUrl: url }));
    } catch(e) {
      console.error(e);
    }
    setGeneratingImg(false);
  };

  const auth = getFirebaseAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    faction: 'Independent' as Faction,
    bio: '',
    imageUrl: '',
    force: 10,
    strength: 10,
    agility: 10,
    intelligence: 10,
    rpTier: 'T-1 (Novice)'
  });

  const totalPoints = 40;
  const usedPoints = formData.force + formData.strength + formData.agility + formData.intelligence;
  const remainingPoints = totalPoints - usedPoints;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleStatChange = (stat: string, value: number) => {
    const diff = value - (formData as any)[stat];
    if (remainingPoints - diff >= 0 && value >= 1 && value <= 20) {
      setFormData(prev => ({ ...prev, [stat]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setLoading(true);
    
    try {
      const db = getDb();
      const cleanedImg = cleanAndFormatImageUrl(formData.imageUrl);
      await addDoc(collection(db, 'characters'), {
        userId: auth.currentUser.uid,
        name: formData.name,
        faction: formData.faction,
        bio: formData.bio,
        imageUrl: cleanedImg,
        credits: 1000,
        bankBalance: 0,
        level: 1,
        force: formData.force,
        strength: formData.strength,
        agility: formData.agility,
        intelligence: formData.intelligence,
        rpTier: formData.rpTier,
        createdAt: Date.now()
      });
      navigate('/dashboard');
    } catch (e) {
      console.error(e);
      alert("Failed to create character");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white uppercase tracking-widest mb-2">Initialize Profile</h1>
        <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Register a new citizen in the Deep Space Empire StarNet.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-[var(--color-bg-main)]/60 border border-[var(--color-border)] p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-2">Designation (Name)</label>
            <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-[var(--color-bg-panel)] border border-[var(--color-border)] px-4 py-2 text-white focus:border-[var(--color-primary)] outline-none transition-colors" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-2">Allegiance</label>
            <select name="faction" value={formData.faction} onChange={handleChange} className="w-full bg-[var(--color-bg-panel)] border border-[var(--color-border)] px-4 py-2 text-white focus:border-[var(--color-primary)] outline-none transition-colors">
              {factions.map(f => <option key={f} value={f} className="bg-[var(--color-bg-deep)]">{f}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-2">Visual Feed URL (Image)</label>
          <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." className="w-full bg-[var(--color-bg-panel)] border border-[var(--color-border)] px-4 py-2 text-white focus:border-[var(--color-primary)] outline-none transition-colors" />
        </div>

        
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-2">Roleplay Tier (Honor System)</label>
          <select name="rpTier" value={formData.rpTier} onChange={handleChange} className="w-full bg-[var(--color-bg-panel)] border border-[var(--color-border)] px-4 py-2 text-white focus:border-[var(--color-primary)] outline-none transition-colors">
            <option value="T-1 (Novice)" className="bg-[var(--color-bg-deep)]">T-1 (Novice / Civilian)</option>
            <option value="T-2 (Trained)" className="bg-[var(--color-bg-deep)]">T-2 (Trained / Soldier)</option>
            <option value="T-3 (Veteran)" className="bg-[var(--color-bg-deep)]">T-3 (Veteran / Knight)</option>
            <option value="T-4 (Master)" className="bg-[var(--color-bg-deep)]">T-4 (Master / Elite)</option>
            <option value="T-5 (Grandmaster)" className="bg-[var(--color-bg-deep)]">T-5 (Grandmaster / Leader)</option>
            <option value="T-6 (Cosmic/Mythic)" className="bg-[var(--color-bg-deep)]">T-6 (Cosmic/Mythic)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-2">Background Record</label>
          <textarea required name="bio" value={formData.bio} onChange={handleChange} rows={4} className="w-full bg-[var(--color-bg-panel)] border border-[var(--color-border)] px-4 py-2 text-white focus:border-[var(--color-primary)] outline-none resize-none transition-colors"></textarea>
        </div>

        <div className="border-t border-[var(--color-border)] pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest">Base Attributes</h3>
            <span className={`text-[10px] font-mono px-2 py-1 border ${remainingPoints > 0 ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-[var(--color-primary)]' : 'bg-[var(--color-bg-panel)] text-white/50 border-[var(--color-border)]'}`}>
              Points Remaining: {remainingPoints}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {['force', 'strength', 'agility', 'intelligence'].map((stat) => (
              <div key={stat} className="bg-[var(--color-bg-panel)] p-4 border border-[var(--color-border)] flex items-center justify-between">
                <span className="text-[var(--color-primary-muted)] uppercase text-[10px] tracking-widest font-bold">{stat}</span>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => handleStatChange(stat, (formData as any)[stat] - 1)} className="text-white/40 hover:text-white">-</button>
                  <span className="text-[#fcd34d] font-mono text-sm w-6 text-center">{(formData as any)[stat]}</span>
                  <button type="button" onClick={() => handleStatChange(stat, (formData as any)[stat] + 1)} className="text-white/40 hover:text-white">+</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button type="submit" disabled={loading || remainingPoints > 0} className="bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-bold uppercase text-xs tracking-widest px-8 py-3 hover:bg-white transition-colors disabled:opacity-50">
            {loading ? 'Transmitting...' : 'Register Entity'}
          </button>
        </div>
      </form>
    </div>
  );
}
