const fs = require('fs');
let content = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');

const target = `  const handleExploreRoom = (room: { id: string, name: string, loot: string }) => {`;

const replacement = `  const resolveCombat = () => {
    setCombatPhase('resolving');
    setAnomalyLogs(['[TACTICAL] Power routed. Engaging hostiles...']);
    
    setTimeout(() => {
      const roll = Math.random() * 100;
      
      if (powerAllocation.engines >= 50 && roll < powerAllocation.engines + 10) {
         setAnomalyLogs(prev => [...prev, 'Hyperdrive spun up quickly! Evaded incoming fire.', '[ESCAPED]']);
         setCombatResult('escaped');
         return;
      }
      
      if (powerAllocation.weapons >= 50 && roll < powerAllocation.weapons + 20) {
         setAnomalyLogs(prev => [...prev, 'Target locked. Firing main batteries!', 'Enemy vessel destroyed!', '[VICTORY]']);
         setCombatResult('victory');
         return;
      }
      
      if (powerAllocation.shields >= 40) {
         setAnomalyLogs(prev => [...prev, 'Taking heavy fire! Shields holding.', 'Enemy broke off attack run.', '[ESCAPED]']);
         setCombatResult('escaped');
      } else {
         setAnomalyLogs(prev => [...prev, 'CRITICAL HIT! Shields collapsed.', 'Hull breached. Life support failing.', '[DESTROYED]']);
         setCombatResult('destroyed');
      }
    }, 1500);
  };

  const handleExploreRoom = (room: { id: string, name: string, loot: string }) => {`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/Navicomputer.tsx', content);
