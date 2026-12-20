const fs = require('fs');

// Patch App.tsx
let app = fs.readFileSync('src/App.tsx', 'utf8');
app = app.replace(
  'import EffectsManager from "./components/EffectsManager";',
  'import EffectsManager from "./components/EffectsManager";\nimport Cantina from "./components/Cantina";\nimport SlicingTerminal from "./components/SlicingTerminal";'
);
app = app.replace(
  '<Route path="/trade" element={<TradeNetwork />} />',
  '<Route path="/trade" element={<TradeNetwork />} />\n            <Route path="/cantina" element={<Cantina />} />\n            <Route path="/slicing" element={<SlicingTerminal />} />'
);
fs.writeFileSync('src/App.tsx', app);

// Patch Navigation.tsx
let nav = fs.readFileSync('src/components/Navigation.tsx', 'utf8');
nav = nav.replace(
  "import { Shield, Sparkles, LogOut, Coins, HelpCircle, Store, Target, Database, Globe, MessageSquare, Menu, X, Settings, Minus, Radio, Disc, Bot, Ship as ShipIcon, Skull } from 'lucide-react';",
  "import { Shield, Sparkles, LogOut, Coins, HelpCircle, Store, Target, Database, Globe, MessageSquare, Menu, X, Settings, Minus, Radio, Disc, Bot, Ship as ShipIcon, Skull, Beer, Terminal } from 'lucide-react';"
);

nav = nav.replace(
  "    { name: 'Trade Route', path: '/trade', icon: ShipIcon },",
  "    { name: 'Trade Route', path: '/trade', icon: ShipIcon },\n    { name: 'Cantina', path: '/cantina', icon: Beer },\n    { name: 'Slicing', path: '/slicing', icon: Terminal },"
);
fs.writeFileSync('src/components/Navigation.tsx', nav);
