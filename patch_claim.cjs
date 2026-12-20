const fs = require('fs');
let content = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');

const target = `  const handleClaimSalvage = async () => {
    if (!activeAnomaly || !activeCharacter) return;
    const creditsReward = activeAnomaly.salvageYield?.credits || 250;
    
    const db = getDb();
    try {
      const charRef = doc(db, 'characters', activeCharacter.id);
      await updateDoc(charRef, {
        credits: increment(creditsReward),
        'stats.derelictsExplored': increment(1)
      });

      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: \`Deep Space Salvage: \${activeAnomaly.title}\`,
        entryType: 'Travel Log',
        planetOrSector: activeAnomaly.type,
        content: \`Successfully investigated deep space anomaly. Salvaged \${creditsReward} credits and components.\`,
        classification: 'Confidential',
        stardate: \`ST-\${Date.now().toString().slice(-6)}\`,
        timestamp: Date.now()
      });

      alert(\`Salvage secured! Gained +\${creditsReward} credits and crafting components.\`);
      setActiveAnomaly(null);
    } catch (err) {
      console.error(err);
    }
  };`;

const replacement = `  const handleClaimSalvage = async (isTribute = false) => {
    if (!activeAnomaly || !activeCharacter) return;
    const creditsReward = isTribute ? -(activeAnomaly.tributeDemand || 300) : (activeAnomaly.salvageYield?.credits || 250);
    
    const db = getDb();
    try {
      const charRef = doc(db, 'characters', activeCharacter.id);
      
      // Basic check if paying tribute
      if (isTribute && activeCharacter.credits < Math.abs(creditsReward)) {
         alert('Insufficient credits to pay tribute!');
         return;
      }
      
      await updateDoc(charRef, {
        credits: increment(creditsReward),
        'stats.derelictsExplored': increment(1)
      });

      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: isTribute ? \`Encounter: \${activeAnomaly.title}\` : \`Deep Space Salvage: \${activeAnomaly.title}\`,
        entryType: 'Travel Log',
        planetOrSector: activeAnomaly.type,
        content: isTribute ? \`Paid \${Math.abs(creditsReward)} credits in tribute to avoid destruction.\` : (combatResult === 'victory' ? \`Defeated hostile forces. Secured \${creditsReward} credits in salvage.\` : (combatResult === 'escaped' ? \`Escaped hostile forces safely.\` : \`Successfully investigated deep space anomaly. Salvaged \${creditsReward} credits.\`)),
        classification: 'Confidential',
        stardate: \`ST-\${Date.now().toString().slice(-6)}\`,
        timestamp: Date.now()
      });

      if (!isTribute && (combatResult === 'escaped' || combatResult === null)) {
         alert('Anomaly cleared. Resuming jump.');
      } else if (isTribute) {
         alert(\`Paid \${Math.abs(creditsReward)} credits. Resuming jump.\`);
      } else {
         alert(\`Encounter survived! Gained +\${creditsReward} credits.\`);
      }
      
      setActiveAnomaly(null);
      setCombatPhase('none');
      setCombatResult(null);
    } catch (err) {
      console.error(err);
    }
  };`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/Navicomputer.tsx', content);
