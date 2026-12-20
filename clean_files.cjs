const fs = require('fs');

const files = [
  'src/components/Cantina.tsx',
  'src/components/HoloNetNews.tsx',
  'src/components/RoleplayChat.tsx',
  'src/components/Store.tsx',
  'src/components/SlicingTerminal.tsx',
  'src/components/ShadowMarket.tsx',
  'src/components/Stronghold.tsx',
  'src/components/Syndicates.tsx',
  'src/components/TradeNetwork.tsx',
  'src/components/GalacticSenate.tsx',
  'src/lib/achievements.ts',
  'src/types.ts',
  'src/data/appUpdates.ts',
  'src/data/businessData.ts'
];

files.forEach(f => {
  if (!fs.existsSync(f)) return;
  let code = fs.readFileSync(f, 'utf8');

  // Remove standard import
  code = code.replace(/import\s+\{\s*calculateReputation\s*\}\s+from\s+['"]\.\.\/lib\/reputation['"];?\n?/g, '');
  code = code.replace(/import\s+\{\s*updateReputation\s*\}\s+from\s+['"]\.\.\/lib\/reputation['"];?\n?/g, '');
  // Remove dynamic import
  code = code.replace(/import\(['"]\.\.\/lib\/reputation['"]\)\.then\(\s*\(\{\s*updateReputation\s*\}\)\s*=>\s*\{[\s\S]*?\}\s*\);/g, '');

  fs.writeFileSync(f, code);
});
console.log("Cleaned imports");
