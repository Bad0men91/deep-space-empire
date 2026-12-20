const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

const target = `      setInventory(allItems.filter(i => i.locationId === activeProperty.id));
      setCharacterInventory(allItems.filter(i => !i.locationId || i.locationId === activeCharacter.id));
    } catch (err) {
      console.error(err);
    }
  };`;

const replacement = `      setInventory(allItems.filter(i => i.locationId === activeProperty.id));
      setCharacterInventory(allItems.filter(i => !i.locationId || i.locationId === activeCharacter.id));
      
      const compQ = query(collection(db, 'companions'), where('characterId', '==', activeCharacter.id));
      const compSnap = await getDocs(compQ);
      setCompanions(compSnap.docs.map(d => ({ id: d.id, ...d.data() } as Companion)));
    } catch (err) {
      console.error(err);
    }
  };`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/Stronghold.tsx', content);
