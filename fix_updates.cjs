const fs = require('fs');
let code = fs.readFileSync('src/data/appUpdates.ts', 'utf8');

code = code.replace(/type: 'removed',\n        title: 'Disabled AI Image Generation',/, "id: '1.4.1-1',\n        type: 'enhancement',\n        title: 'Disabled AI Image Generation',");
code = code.replace(/type: 'removed',\n        title: 'Disabled Wandering Autonomous AI',/, "id: '1.4.1-2',\n        type: 'enhancement',\n        title: 'Disabled Wandering Autonomous AI',");
code = code.replace(/type: 'optimized',\n        title: 'Removed Ambient Polling',/, "id: '1.4.1-3',\n        type: 'enhancement',\n        title: 'Removed Ambient Polling',");

fs.writeFileSync('src/data/appUpdates.ts', code);
