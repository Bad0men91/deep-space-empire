const fs = require('fs');
const files = [
  'src/components/TradeNetwork.tsx',
  'src/components/CharacterProfile.tsx',
  'src/lib/locations.ts',
  'src/lib/seedStore.ts'
];
files.forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/Imperial/g, 'Dark Order').replace(/imperial/g, 'dark order');
    fs.writeFileSync(f, content);
  }
});

// Update Navigation label for theme
let nav = fs.readFileSync('src/components/Navigation.tsx', 'utf8');
nav = nav.replace(
  '{t}',
  "{t === 'empire' ? 'dark order' : t}"
);
fs.writeFileSync('src/components/Navigation.tsx', nav);
