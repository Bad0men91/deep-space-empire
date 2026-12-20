const fs = require('fs');
let rules = fs.readFileSync('firestore.rules', 'utf8');

// Remove the broken part
rules = rules.replace(/    match \/datacrons\/\{datacronId\} \{\n      allow read: if true;\n      allow write: if isAuthenticated\(\);\n    \}\n$/, '');

// Insert it before the last `  }\n}`
const target = `    match /sabacc_matches/{matchId} {
      allow read, write: if isAuthenticated();
    }
  }
}`;

const replacement = `    match /sabacc_matches/{matchId} {
      allow read, write: if isAuthenticated();
    }
    match /datacrons/{datacronId} {
      allow read: if true;
      allow write: if isAuthenticated();
    }
  }
}`;

rules = rules.replace(target, replacement);
fs.writeFileSync('firestore.rules', rules);
