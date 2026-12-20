const fs = require('fs');

let agents = fs.readFileSync('src/components/GalacticAgentsHub.tsx', 'utf8');

// Replace the body of triggerGalaxyPulse
const startStr = "const triggerGalaxyPulse = async () => {";
const startIdx = agents.indexOf(startStr);
if (startIdx !== -1) {
  const endIdx = agents.indexOf("const handleHailAgent", startIdx); // The next function is handleHailAgent? Let's check
  // Let's use regex
}

agents = agents.replace(/const triggerGalaxyPulse = async \(\) => \{[\s\S]*?setIsSimulatingPulse\(false\);\n\s*\}\n\s*\};/, `const triggerGalaxyPulse = async () => {\n    alert("Wandering autonomous AI simulation has been disabled to save API credits.");\n  };`);

fs.writeFileSync('src/components/GalacticAgentsHub.tsx', agents);
