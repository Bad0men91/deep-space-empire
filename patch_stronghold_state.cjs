const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

if (!content.includes('import { useLocation } from "react-router-dom"')) {
    content = content.replace("import { useCharacter } from '../contexts/CharacterContext';", "import { useCharacter } from '../contexts/CharacterContext';\nimport { useLocation } from 'react-router-dom';");
}

const findLocation = `  const { activeCharacter } = useCharacter();`;
const replaceLocation = `  const { activeCharacter } = useCharacter();\n  const location = useLocation();`;
content = content.replace(findLocation, replaceLocation);

const effectTarget = `    try {
      const q = query(collection(db, 'characters', activeCharacter.id, 'properties'));
      const snap = await getDocs(q);
      const props = snap.docs.map(d => ({ ...d.data(), firestoreId: d.id }));
      setMyProperties(props);
      processAutomatedRent(props);`;

const effectReplacement = `    try {
      const q = query(collection(db, 'characters', activeCharacter.id, 'properties'));
      const snap = await getDocs(q);
      const props = snap.docs.map(d => ({ ...d.data(), firestoreId: d.id }));
      setMyProperties(props);
      processAutomatedRent(props);
      
      // Auto-open property from state
      if (location.state?.openPropertyId && !activeProperty) {
         const targetProp = props.find(p => p.firestoreId === location.state.openPropertyId);
         if (targetProp && !targetProp.isLocked) {
             setActiveProperty(targetProp);
         }
      }`;
content = content.replace(effectTarget, effectReplacement);

fs.writeFileSync('src/components/Stronghold.tsx', content);
