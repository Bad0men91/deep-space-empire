const fs = require('fs');
let code = fs.readFileSync('src/components/Companions.tsx', 'utf8');

const target = `  // Handle sending a message`;
const replacement = `  // Fetch initial greeting
  useEffect(() => {
    if (activeCompanion && activeCharacter && chatLog.length === 0) {
      const fetchInitial = async () => {
        setIsLoading(true);
        try {
          const res = await fetch('/api/ai/companion-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: "*Approaches you. Please give an initial greeting reflecting our relationship and your personality.*",
              history: [],
              characterName: activeCharacter.name,
              characterFaction: activeCharacter.faction,
              level: activeCharacter.level,
              rpTier: activeCharacter.rpTier,
              companionName: activeCompanion.name,
              role: activeCompanion.role,
              personality: activeCompanion.personality,
              affinity: activeCompanion.affinity,
              status: activeCompanion.relationshipStatus,
              mood: activeCompanion.mood,
              currentActivity: activeCompanion.currentActivity,
              voiceTone: activeCompanion.voiceTone,
              backstory: activeCompanion.backstory,
              memories: activeCompanion.memories || []
            })
          });
          const data = await res.json();
          if (data.reply) {
            setChatLog([{ role: 'companion', text: data.reply, timestamp: Date.now() }]);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setIsLoading(false);
        }
      };
      fetchInitial();
    }
  }, [activeCompanion?.id]);

  // Handle sending a message`;

code = code.replace(target, replacement);
fs.writeFileSync('src/components/Companions.tsx', code);
