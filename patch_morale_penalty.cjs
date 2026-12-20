const fs = require('fs');
let content = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

const targetStr = `setAvailableProvisions(allItems.filter(i => i.category === 'provisions'));
          setDecorations(allItems);
        }

      } catch (e) {`;

const replacementStr = `setAvailableProvisions(allItems.filter(i => i.category === 'provisions'));
          setDecorations(allItems);
          
          // Starvation mechanic: if empty provisions, hurt morale on load
          const provisions = allItems.filter(i => i.category === 'provisions');
          if (provisions.length === 0 && shipData.crewMorale > 0) {
            const newMorale = Math.max(0, shipData.crewMorale - 5);
            await updateDoc(doc(db, 'ships', id), { crewMorale: newMorale });
            setShip(prev => prev ? { ...prev, crewMorale: newMorale } : null);
            
            // Also hurt individual crew
            crewSnap.docs.forEach(async d => {
              const crewData = d.data();
              if (crewData.morale > 0) {
                 await updateDoc(doc(db, 'ship_crew', d.id), { morale: Math.max(0, crewData.morale - 10) });
                 setCrewRoster(prev => prev.map(c => c.id === d.id ? { ...c, morale: Math.max(0, c.morale - 10) } : c));
              }
            });
          }
        }

      } catch (e) {`;

content = content.replace(targetStr, replacementStr);
fs.writeFileSync('src/components/ShipManager.tsx', content);
