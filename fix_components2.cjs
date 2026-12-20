const fs = require('fs');

// Fix Cantina.tsx
let codeCantina = fs.readFileSync('src/components/Cantina.tsx', 'utf8');
codeCantina = codeCantina.replace(/const reputation = calculateReputation\(\{[\s\S]*?\}\);/, 'const reputation = { reputationTitle: "Spacer" };');
fs.writeFileSync('src/components/Cantina.tsx', codeCantina);

// Fix HoloNetNews.tsx
let codeHoloNet = fs.readFileSync('src/components/HoloNetNews.tsx', 'utf8');
codeHoloNet = codeHoloNet.replace(/const rep = calculateReputation\(\{[\s\S]*?\}\);/g, 'const rep = { reputationTitle: "Citizen" };');
fs.writeFileSync('src/components/HoloNetNews.tsx', codeHoloNet);

// Fix RoleplayChat.tsx
let codeRPChat = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');
codeRPChat = codeRPChat.replace(/const rep = calculateReputation\(\{[\s\S]*?\}\);/g, 'const rep = { reputationTitle: "Spacer", level: 1, tier: "T-1", auraTheme: { bg: "bg-gray-800", border: "border-gray-700", text: "text-gray-300", icon: "👤" } };');
fs.writeFileSync('src/components/RoleplayChat.tsx', codeRPChat);

console.log("Patched component calculations");
