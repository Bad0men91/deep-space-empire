const fs = require('fs');
let content = fs.readFileSync('firestore.rules', 'utf8');

const newRules = `
    match /system/{docId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }

    match /characters/{charId}/journals/{journalId} {
      allow read: if isOwner(get(/databases/$(database)/documents/characters/$(charId)).data.userId);
      allow write: if isOwner(get(/databases/$(database)/documents/characters/$(charId)).data.userId);
    }
`;

content = content.replace('match /memorials/{memorialId} {', newRules + '\n    match /memorials/{memorialId} {');
fs.writeFileSync('firestore.rules', content);
