const fs = require('fs');
console.log(fs.readFileSync('firestore.rules', 'utf8').includes('properties/{propId}'));
