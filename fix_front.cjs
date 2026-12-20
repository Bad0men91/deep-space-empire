const fs = require('fs');

let cantina = fs.readFileSync('src/components/Cantina.tsx', 'utf8');
cantina = cantina.replace(/useEffect\(\(\) => \{\n\s*if \(!autoAmbientLife\) return;\n\s*const interval = setInterval\(\(\) => \{\n[\s\S]*?\}, 75000\);\n\n\s*return \(\) => clearInterval\(interval\);\n\s*\}, \[autoAmbientLife[\s\S]*?\]\);/, '/* Ambient Life Disabled */');
fs.writeFileSync('src/components/Cantina.tsx', cantina);

let chat = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');
chat = chat.replace(/const interval = setInterval\(async \(\) => \{[\s\S]*?\}, 60000\);/g, '/* Idle Barks Disabled */');
chat = chat.replace(/const wildInterval = setInterval\(async \(\) => \{[\s\S]*?\}, 60000\);/g, '/* Wild Fauna Disabled */');
chat = chat.replace(/return \(\) => \{\n\s*isMounted = false;\n\s*clearInterval\(interval\);\n\s*clearInterval\(wildInterval\);\n\s*\};/g, 'return () => { isMounted = false; };');
fs.writeFileSync('src/components/RoleplayChat.tsx', chat);

let agents = fs.readFileSync('src/components/GalacticAgentsHub.tsx', 'utf8');
agents = agents.replace(/const triggerGalaxyPulse = async \(\) => \{[\s\S]*?Run Sector Sweep/g, `const triggerGalaxyPulse = async () => {\n    // Disabled to save API costs\n    alert("Wandering autonomous AI simulation has been disabled to save API credits.");\n  };\n\n  // Run Sector Sweep`);
fs.writeFileSync('src/components/GalacticAgentsHub.tsx', agents);

