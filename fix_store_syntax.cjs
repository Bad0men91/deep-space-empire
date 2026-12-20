const fs = require('fs');

let store = fs.readFileSync('src/components/Store.tsx', 'utf8');

// Replace everything from `const allAvailableItems = [...items];`
// Down to `const filteredItems = `
store = store.replace(/const allAvailableItems = \[\.\.\.items\];[\s\S]*?const filteredItems = /g, 'const allAvailableItems = [...items];\n\n  const filteredItems = ');

fs.writeFileSync('src/components/Store.tsx', store);
console.log("Fixed Store.tsx");
