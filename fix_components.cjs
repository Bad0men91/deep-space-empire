const fs = require('fs');

function cleanFile(path) {
  if (!fs.existsSync(path)) return;
  let code = fs.readFileSync(path, 'utf8');

  // Remove import
  code = code.replace(/import \{.*?reputation.*?\} from '\.\.\/lib\/reputation';?\n?/g, '');
  code = code.replace(/import\('\.\.\/lib\/reputation'\)\.then\(\(\{ updateReputation \}\) => \{[\s\S]*?\}\);\n?/g, '');

  fs.writeFileSync(path, code);
  console.log("Cleaned imports for", path);
}

const files = [
  'src/components/Store.tsx',
  'src/components/Cantina.tsx',
  'src/components/SlicingTerminal.tsx',
  'src/components/RoleplayChat.tsx',
  'src/components/ShadowMarket.tsx',
  'src/components/HoloNetNews.tsx',
  'src/components/Stronghold.tsx'
];

files.forEach(cleanFile);
