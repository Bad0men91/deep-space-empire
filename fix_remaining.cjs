const fs = require('fs');

function replaceAll(file, search, replace) {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.split(search).join(replace);
    fs.writeFileSync(file, content);
  }
}

let store = fs.readFileSync('src/components/Store.tsx', 'utf8');
store = store.replace(/if \(activeCharacter\?\.reputation\?\.\['Hutt'\][^}]+\}/g, '');
store = store.replace(/if \(activeCharacter\?\.reputation\?\.\['Empire'\][^}]+\}/g, '');
store = store.replace(/if \(activeCharacter\?\.reputation\?\.\['Rebellion'\][^}]+\}/g, '');
fs.writeFileSync('src/components/Store.tsx', store);

let trade = fs.readFileSync('src/components/TradeNetwork.tsx', 'utf8');
trade = trade.replace(/if \(activeCharacter\?\.reputation\?\.\['Hutt'\][^}]+\}/g, '');
trade = trade.replace(/if \(activeCharacter\?\.reputation\?\.\['Empire'\][^}]+\}/g, '');
trade = trade.replace(/if \(activeCharacter\?\.reputation\?\.\['Rebellion'\][^}]+\}/g, '');
fs.writeFileSync('src/components/TradeNetwork.tsx', trade);

let charProf = fs.readFileSync('src/components/CharacterProfile.tsx', 'utf8');
charProf = charProf.replace(/const rep = \(character\?\.reputation\?\.\[faction\.id\] \|\| 0\);/g, 'const rep = 0;');
fs.writeFileSync('src/components/CharacterProfile.tsx', charProf);

let rpchat = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');
rpchat = rpchat.replace(/\{rep\.auraTheme\.bg\}/g, '"bg-gray-800"');
rpchat = rpchat.replace(/\{rep\.auraTheme\.border\}/g, '"border-gray-700"');
rpchat = rpchat.replace(/\{rep\.auraTheme\.text\}/g, '"text-gray-300"');
rpchat = rpchat.replace(/\{rep\.auraTheme\.icon\}/g, '"👤"');
rpchat = rpchat.replace(/\{rep\.reputationTitle\}/g, '"Spacer"');
rpchat = rpchat.replace(/\{rep\.level\}/g, '1');
rpchat = rpchat.replace(/\{rep\.tier\}/g, '"T-1"');
fs.writeFileSync('src/components/RoleplayChat.tsx', rpchat);

console.log("Fixed files");
