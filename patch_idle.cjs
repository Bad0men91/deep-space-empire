const fs = require('fs');
let content = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

const idleHook = `  // Idle Timer for Strongholds
  useEffect(() => {
    if (!locationId.startsWith('stronghold_')) return;
    if (!auth.currentUser) return;
    
    let isMounted = true;
    
    const interval = setInterval(async () => {
      if (!isMounted) return;
      try {
        // 1. Get latest message
        const q = query(collection(db, 'roleplay_messages'), where('locationId', '==', locationId), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        const latest = snap.docs[0]?.data();
        
        // Idle threshold: 60 seconds
        const IDLE_THRESHOLD = 60000;
        if (!latest || (Date.now() - latest.createdAt) > IDLE_THRESHOLD) {
           if (latest && latest.isIdleBark) return; // Prevent spamming barks
           
           const compQ = query(collection(db, 'companions'), where('affinity', '>=', 80));
           const compSnap = await getDocs(compQ);
           const companions = compSnap.docs.map(d => ({id: d.id, ...d.data()}));
           
           if (companions.length > 0 && isMounted) {
              const randomComp = companions[Math.floor(Math.random() * companions.length)];
              
              setAiTyping(true);
              const res = await fetch('/api/ai/companion-idle-bark', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  companionName: randomComp.name,
                  companionPersonality: randomComp.personality,
                  locationName,
                  affinity: randomComp.affinity
                })
              });
              const data = await res.json();
              if (data.reply && isMounted) {
                await addDoc(collection(db, 'roleplay_messages'), {
                  locationId,
                  userId: 'system-ai',
                  characterId: 'system_comp_' + randomComp.id,
                  characterName: randomComp.name,
                  characterFaction: randomComp.role || 'Companion',
                  text: '*' + data.reply + '*',
                  createdAt: Date.now(),
                  avatarUrl: randomComp.avatarUrl || '',
                  isIdleBark: true
                });
              }
              if (isMounted) setAiTyping(false);
           }
        }
      } catch (err) {
         if (isMounted) setAiTyping(false);
      }
    }, 45000); // Check every 45s
    
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [locationId, locationName, db, auth.currentUser]);

  useEffect(() => {
    localStorage.setItem('rp_ctrl_enter', String(ctrlEnterToSend));
`;

content = content.replace("  useEffect(() => {\n    localStorage.setItem('rp_ctrl_enter', String(ctrlEnterToSend));", idleHook);

fs.writeFileSync('src/components/RoleplayChat.tsx', content);
