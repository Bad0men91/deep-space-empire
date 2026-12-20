const fs = require('fs');
const glob = require('glob'); // Note: we might just use find or read dir

const replaceInFile = (file) => {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  
  if (/imperial/i.test(content)) {
    content = content.replace(/Imperial/g, 'Dark Order');
    content = content.replace(/imperial/g, 'dark order');
    changed = true;
  }
  
  if (changed) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
};

const files = [
  'src/components/TradeNetwork.tsx',
  'src/components/CharacterProfile.tsx',
  'src/lib/locations.ts',
  'src/lib/seedStore.ts'
];

files.forEach(f => {
  if (fs.existsSync(f)) replaceInFile(f);
});
