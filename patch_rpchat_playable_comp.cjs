const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const target = `    const fetchCharacters = async () => {
      const q = query(collection(db, 'characters'), where('userId', '==', auth.currentUser!.uid));
      const snap = await getDocs(q);
      const chars = snap.docs.map(d => ({ id: d.id, ...d.data() } as Character));
      setMyCharacters(chars);
      if (chars.length > 0 && !selectedCharId) {
        setSelectedCharId(chars[0].id);
      } else if (chars.length === 0) {
        setSelectedCharId('ooc');
      }
    };`;

const replacement = `    const fetchCharacters = async () => {
      const q = query(collection(db, 'characters'), where('userId', '==', auth.currentUser!.uid));
      const snap = await getDocs(q);
      const chars = snap.docs.map(d => ({ id: d.id, ...d.data() } as Character));
      
      let allPlayable = [...chars];
      
      // Also fetch companions with affinity >= 70
      try {
        if (chars.length > 0) {
           const compQ = query(collection(db, 'companions'), where('characterId', '==', chars[0].id), where('affinity', '>=', 70));
           const compSnap = await getDocs(compQ);
           const companions = compSnap.docs.map(d => {
             const data = d.data();
             return {
                id: d.id,
                name: data.name + ' (Companion)',
                faction: data.role || 'Companion',
                imageUrl: data.avatarUrl || '',
                level: 1,
                rpTier: 'T-1',
                userId: auth.currentUser!.uid
             } as Character;
           });
           allPlayable = [...allPlayable, ...companions];
        }
      } catch (err) {
        console.error("Error loading companions for chat", err);
      }
      
      setMyCharacters(allPlayable);
      if (allPlayable.length > 0 && !selectedCharId) {
        setSelectedCharId(allPlayable[0].id);
      } else if (allPlayable.length === 0) {
        setSelectedCharId('ooc');
      }
    };`;

content = content.replace(target, replacement);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
