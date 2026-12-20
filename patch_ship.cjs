const fs = require('fs');
let code = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');
code = code.replace("import { ChevronLeft, Wrench, Settings, MessageSquare } from 'lucide-react';", "import { ChevronLeft, Wrench, Settings, MessageSquare, Package, PaintBucket } from 'lucide-react';");
code = code.replace("// Ensure lucide icon 'Package' is imported.\nimport { Package } from 'lucide-react';", "");
fs.writeFileSync('src/components/ShipManager.tsx', code);
