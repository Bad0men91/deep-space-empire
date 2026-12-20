import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { collection, query, where, getDocs, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { Ship, InventoryItem } from '../types';
import { Shield, Crosshair, Users, Activity } from 'lucide-react';
import ItemImage from './ItemImage';

export default function FleetCommand() {
  const { activeCharacter } = useCharacter();
  const auth = getFirebaseAuth();
  const [ships, setShips] = useState<Ship[]>([]);
  const [crew, setCrew] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFleet = async () => {
      if (!auth.currentUser || !activeCharacter) return;
      const db = getDb();
      try {
        const shipsQ = query(collection(db, 'ships'), where('characterId', '==', activeCharacter.id));
        const shipsSnap = await getDocs(shipsQ);
        setShips(shipsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Ship)));

        const invQ = query(collection(db, 'inventory'), where('characterId', '==', activeCharacter.id));
        const invSnap = await getDocs(invQ);
        const allItems = invSnap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));
        
        // Filter crew and mercenaries
        setCrew(allItems.filter(i => ['crew', 'mercenaries', 'synth-units'].includes(i.category)));
      } catch(e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadFleet();
  }, [activeCharacter, auth]);

  const handleAssignCrew = async (shipId: string, crewId: string, isAssigned: boolean) => {
    try {
      const db = getDb();
      const shipRef = doc(db, 'ships', shipId);
      
      if (isAssigned) {
        // Unassign
        await updateDoc(shipRef, {
          assignedCrew: arrayRemove(crewId)
        });
        setShips(ships.map(s => s.id === shipId ? { ...s, assignedCrew: (s.assignedCrew || []).filter(c => c !== crewId) } : s));
      } else {
        // Assign
        await updateDoc(shipRef, {
          assignedCrew: arrayUnion(crewId)
        });
        setShips(ships.map(s => s.id === shipId ? { ...s, assignedCrew: [...(s.assignedCrew || []), crewId] } : s));
      }
    } catch(e) {
      console.error(e);
    }
  };

  if (!activeCharacter) {
    return <div className="text-center mt-20 text-[var(--color-primary-muted)] uppercase tracking-widest font-mono text-[10px]">Select a character to view fleet.</div>;
  }

  if (loading) {
    return <div className="text-center mt-20 text-[var(--color-primary-muted)] uppercase tracking-widest font-mono text-[10px] animate-pulse">Scanning hangar bays...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto pb-12 pt-24 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white tracking-widest uppercase mb-2">Fleet Command</h1>
        <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Manage your vessels and assign crew to active duty.</p>
      </div>

      {ships.length === 0 ? (
        <div className="glass-panel border border-[var(--color-border)] p-12 text-center opacity-50">
          <p className="font-mono text-xs uppercase tracking-widest">No vessels registered to this character.</p>
        </div>
      ) : (
        <div className="space-y-12">
          {ships.map(ship => (
            <div key={ship.id} className="glass-panel border border-[var(--color-border)] flex flex-col md:flex-row gap-8 p-6">
              <div className="md:w-1/3 flex flex-col gap-4">
                <div className="h-48 bg-black border border-[var(--color-border)] relative overflow-hidden">
                   {ship.imageUrl ? (
                     <img src={(ship.imageUrl) || undefined} alt={ship.name} className="w-full h-full object-cover opacity-80" />
                   ) : (
                     <ItemImage itemId={ship.id} name={ship.name} category="ships" collectionName="ships" imageUrl={ship.imageUrl || ""} className="w-full h-full object-cover opacity-80" />
                   )}
                </div>
                <div>
                  <h3 className="text-xl font-bold uppercase tracking-widest text-[var(--color-primary)]">{ship.name}</h3>
                  <p className="text-xs font-mono opacity-60">{ship.model}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] uppercase tracking-widest font-mono border-t border-[var(--color-border)] pt-4">
                  <div className="flex items-center gap-2"><Shield size={12} className="text-[#22d3ee]" /> {ship.hullHealth || 100}% Hull</div>
                  <div className="flex items-center gap-2"><Activity size={12} className="text-[#ef4444]" /> {ship.crewMorale || 100}% Morale</div>
                </div>
              </div>

              <div className="md:w-2/3 flex flex-col">
                <h4 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
                  <Users size={16} /> Crew Assignment
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {crew.map(member => {
                    const isAssignedToThis = ship.assignedCrew?.includes(member.id);
                    const isAssignedElsewhere = ships.some(s => s.id !== ship.id && s.assignedCrew?.includes(member.id));
                    
                    return (
                      <div key={member.id} className="border border-[var(--color-border)] bg-[var(--color-bg-main)] p-3 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-xs uppercase tracking-wider">{member.name}</div>
                          <div className="text-[10px] opacity-60 uppercase">{member.category}</div>
                        </div>
                        
                        <button
                          onClick={() => handleAssignCrew(ship.id, member.id, isAssignedToThis || false)}
                          disabled={isAssignedElsewhere}
                          className={`px-3 py-1 text-[10px] uppercase font-bold tracking-widest transition-colors ${
                            isAssignedToThis 
                              ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)]' 
                              : isAssignedElsewhere
                                ? 'bg-black opacity-30 border border-white/10 cursor-not-allowed'
                                : 'bg-transparent border border-[var(--color-border)] hover:border-[var(--color-primary)] text-[var(--color-primary)]'
                          }`}
                        >
                          {isAssignedToThis ? 'Assigned' : isAssignedElsewhere ? 'Busy' : 'Assign'}
                        </button>
                      </div>
                    );
                  })}
                  
                  {crew.length === 0 && (
                    <div className="col-span-2 text-center py-8 opacity-50 text-[10px] uppercase tracking-widest font-mono">
                      No crew members, mercenaries, or synth-units available. Hire them from the Galactic Store.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
