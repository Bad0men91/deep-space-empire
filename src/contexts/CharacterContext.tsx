import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { safeLocalGet, safeLocalSet, safeLocalRemove } from '../lib/storage';
import { collection, query, where, doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { Character, InventoryItem } from '../types';

interface CharacterContextType {
  characters: Character[];
  activeCharacter: Character | null;
  setActiveCharacterId: (id: string | null) => void;
  inventory: InventoryItem[];
  updateActiveCharacter: (data: Partial<Character>) => Promise<void>;
  updateCharacter: (id: string, data: Partial<Character>) => Promise<void>;
  loading: boolean;
}

const CharacterContext = createContext<CharacterContextType>({
  characters: [],
  activeCharacter: null,
  setActiveCharacterId: () => {},
  inventory: [],
  updateActiveCharacter: async () => {},
  updateCharacter: async () => {},
  loading: true
});

export const useCharacter = () => useContext(CharacterContext);

export const CharacterProvider = ({ children }: { children: ReactNode }) => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [activeCharacterId, setActiveCharacterId] = useState<string | null>(() => safeLocalGet('activeCharacterId'));
  const [loading, setLoading] = useState(true);
  const auth = getFirebaseAuth();

  useEffect(() => {
    let unsubChars: (() => void) | null = null;

    const unsubAuth = auth.onAuthStateChanged(user => {
      if (unsubChars) {
        unsubChars();
        unsubChars = null;
      }

      if (!user) {
        setCharacters([]);
        setInventory([]);
        setLoading(false);
        return;
      }

      const db = getDb();
      const q = query(collection(db, 'characters'), where('userId', '==', user.uid));

      unsubChars = onSnapshot(
        q,
        (snap) => {
          const chars = snap.docs.map(d => ({ id: d.id, ...d.data() } as Character));
          setCharacters(chars);

          setActiveCharacterId((prevId) => {
            if (chars.length > 0) {
              if (!prevId || !chars.find(c => c.id === prevId)) {
                safeLocalSet('activeCharacterId', chars[0].id);
                return chars[0].id;
              }
              return prevId;
            }
            safeLocalRemove('activeCharacterId');
            return null;
          });
          setLoading(false);
        },
        (err) => {
          console.warn('Failed to listen to characters', err);
          setLoading(false);
        }
      );
    });

    return () => {
      if (unsubChars) unsubChars();
      unsubAuth();
    };
  }, [auth]);

  // Subscribe to active character inventory
  useEffect(() => {
    if (!activeCharacterId) {
      setInventory([]);
      return;
    }

    const db = getDb();
    const invQ = query(collection(db, 'inventory'), where('characterId', '==', activeCharacterId));
    const unsubInv = onSnapshot(invQ, (snap) => {
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem));
      setInventory(items);
    }, (err) => {
      console.warn("Failed to listen to inventory", err);
    });

    return () => unsubInv();
  }, [activeCharacterId]);

  useEffect(() => {
    if (activeCharacterId) {
      safeLocalSet('activeCharacterId', activeCharacterId);
    } else {
      safeLocalRemove('activeCharacterId');
    }
  }, [activeCharacterId]);

  const activeCharacter = characters.find(c => c.id === activeCharacterId) || null;

  const updateCharacter = async (id: string, data: Partial<Character>) => {
    const db = getDb();
    try {
      await updateDoc(doc(db, 'characters', id), data);
    } catch (err) {
      console.error('Failed to update character', err);
    }
  };

  const updateActiveCharacter = async (data: Partial<Character>) => {
    if (!activeCharacter) return;
    await updateCharacter(activeCharacter.id, data);
  };

  return (
    <CharacterContext.Provider value={{
      characters,
      activeCharacter,
      setActiveCharacterId,
      inventory,
      updateActiveCharacter,
      updateCharacter,
      loading
    }}>
      {children}
    </CharacterContext.Provider>
  );
};
