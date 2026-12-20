const fs = require('fs');
let content = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');

const target = `  const handleClaimSalvage = async (isTribute = false) => {
    if (!activeAnomaly || !activeCharacter) return;
    const creditsReward = isTribute ? -(activeAnomaly.tributeDemand || 300) : (activeAnomaly.salvageYield?.credits || 250);`;

const replacement = `  const handleClaimSalvage = async (isTribute = false) => {
    if (!activeAnomaly || !activeCharacter) return;
    
    let creditsReward = 0;
    if (isTribute) {
       creditsReward = -(activeAnomaly.tributeDemand || 300);
    } else if (combatResult !== 'escaped') {
       creditsReward = activeAnomaly.salvageYield?.credits || 250;
    }`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/Navicomputer.tsx', content);
