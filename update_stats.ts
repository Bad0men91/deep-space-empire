import { readFileSync, writeFileSync } from 'fs';

function addStatUpdate(filePath: string, searchAnchor: string, statKey: string, incrementVal: string = '1') {
  try {
    let content = readFileSync(filePath, 'utf-8');
    const updateCode = `
        // Stat update
        if (activeCharacter?.id) {
          try {
            const charRef = doc(getDb(), 'characters', activeCharacter.id);
            const snap = await getDoc(charRef);
            if (snap.exists()) {
              const currentStats = snap.data().stats || {};
              await updateDoc(charRef, {
                [\`stats.\${'${statKey}'}\`]: (currentStats['${statKey}'] || 0) + ${incrementVal}
              });
            }
          } catch(e) {}
        }
`;
    if (!content.includes(`['${statKey}']`)) {
      content = content.replace(searchAnchor, searchAnchor + updateCode);
      writeFileSync(filePath, content);
      console.log(`Updated ${filePath} with stat: ${statKey}`);
    }
  } catch(e) {}
}

// 1. Roleplay message
addStatUpdate('src/components/RoleplayChat.tsx', `await addDoc(collection(db, 'roleplay_messages'), {`, 'rpMessages');

// 2. Slicing win/loss
// In SlicingTerminal, wait, it has a lot of hooks. Let's do it manually.

