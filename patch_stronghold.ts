import { readFileSync, writeFileSync } from 'fs';

let content = readFileSync('src/components/Stronghold.tsx', 'utf-8');

// Fix fetchProperties
content = content.replace(
  `const props = snap.docs.map(d => ({ id: d.id, ...d.data() }));`,
  `const props = snap.docs.map(d => ({ ...d.data(), firestoreId: d.id }));`
);

content = content.replace(
  `.map(d => ({ id: d.id, ownerId: d.ref.parent.parent?.id, ...d.data() }));`,
  `.map(d => ({ ...d.data(), firestoreId: d.id, ownerId: d.ref.parent.parent?.id }));`
);

// Fix automated rent references
content = content.replace(
  /doc\(db, 'characters', activeCharacter\.id, 'properties', prop\.id\)/g,
  `doc(db, 'characters', activeCharacter.id, 'properties', prop.firestoreId || prop.id)`
);

// Fix user updates
content = content.replace(
  `const propRef = doc(db, 'characters', activeCharacter.id, 'properties', activeProperty.id);`,
  `const propRef = doc(db, 'characters', activeCharacter.id, 'properties', activeProperty.firestoreId || activeProperty.id);`
);
content = content.replace(
  `const propRef = doc(db, 'characters', activeCharacter.id, 'properties', activeProperty.id);`,
  `const propRef = doc(db, 'characters', activeCharacter.id, 'properties', activeProperty.firestoreId || activeProperty.id);`
); // Twice

content = content.replace(
  `const propRef = doc(db, 'characters', prop.ownerId, 'properties', prop.id);`,
  `const propRef = doc(db, 'characters', prop.ownerId, 'properties', prop.firestoreId || prop.id);`
);

writeFileSync('src/components/Stronghold.tsx', content);
