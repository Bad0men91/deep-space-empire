import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/App.tsx', 'utf-8');

const importAnchor = `import FleetCommand from "./components/FleetCommand";`;
const newImportAnchor = `import FleetCommand from "./components/FleetCommand";
import Achievements from "./components/Achievements";`;
content = content.replace(importAnchor, newImportAnchor);

const routeAnchor = `<Route path="/fleet" element={<FleetCommand />} />`;
const newRouteAnchor = `<Route path="/fleet" element={<FleetCommand />} />
            <Route path="/achievements" element={<Achievements />} />`;
content = content.replace(routeAnchor, newRouteAnchor);

writeFileSync('src/App.tsx', content);

let navContent = readFileSync('src/components/Navigation.tsx', 'utf-8');
const linkAnchor = `{ path: '/fleet', icon: Rocket, label: 'Fleet Command' },`;
const newLinkAnchor = `{ path: '/fleet', icon: Rocket, label: 'Fleet Command' },
  { path: '/achievements', icon: Trophy, label: 'Achievements' },`;
navContent = navContent.replace(linkAnchor, newLinkAnchor);

const navImportAnchor = `import { Home, User, ShoppingBag, Shield, Terminal, Skull, FileText, Settings, Key, BookOpen, Music, Radio, Briefcase, Users, Hash, Anchor, Rocket } from 'lucide-react';`;
const navNewImportAnchor = `import { Home, User, ShoppingBag, Shield, Terminal, Skull, FileText, Settings, Key, BookOpen, Music, Radio, Briefcase, Users, Hash, Anchor, Rocket, Trophy } from 'lucide-react';`;
navContent = navContent.replace(navImportAnchor, navNewImportAnchor);

writeFileSync('src/components/Navigation.tsx', navContent);

