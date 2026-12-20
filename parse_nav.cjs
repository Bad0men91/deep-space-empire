const fs = require('fs');
const content = fs.readFileSync('src/components/Navigation.tsx', 'utf8');

const navItemsRegex = /const navItems = \[([\s\S]*?)\];/;
const match = content.match(navItemsRegex);
if (match) {
  console.log(match[1]);
}
