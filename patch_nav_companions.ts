import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/App.tsx', 'utf-8');

const importAnchor = `import Achievements from "./components/Achievements";`;
const newImportAnchor = `import Achievements from "./components/Achievements";
import Companions from "./components/Companions";`;
content = content.replace(importAnchor, newImportAnchor);

const routeAnchor = `<Route path="/achievements" element={<Achievements />} />`;
const newRouteAnchor = `<Route path="/achievements" element={<Achievements />} />
            <Route path="/companions" element={<Companions />} />`;
content = content.replace(routeAnchor, newRouteAnchor);

writeFileSync('src/App.tsx', content);

let navContent = readFileSync('src/components/Navigation.tsx', 'utf-8');
const linkAnchor = `{ path: '/achievements', icon: Trophy, label: 'Achievements' },`;
const newLinkAnchor = `{ path: '/achievements', icon: Trophy, label: 'Achievements' },
  { path: '/companions', icon: Heart, label: 'Companions' },`;
navContent = navContent.replace(linkAnchor, newLinkAnchor);

const navImportAnchor = `import { Home, User, ShoppingBag, Shield, Terminal, Skull, FileText, Settings, Key, BookOpen, Music, Radio, Briefcase, Users, Hash, Anchor, Rocket, Trophy } from 'lucide-react';`;
const navNewImportAnchor = `import { Home, User, ShoppingBag, Shield, Terminal, Skull, FileText, Settings, Key, BookOpen, Music, Radio, Briefcase, Users, Hash, Anchor, Rocket, Trophy, Heart } from 'lucide-react';`;
navContent = navContent.replace(navImportAnchor, navNewImportAnchor);

writeFileSync('src/components/Navigation.tsx', navContent);

