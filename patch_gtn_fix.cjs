const fs = require('fs');
let content = fs.readFileSync('src/components/GalacticTradeNetwork.tsx', 'utf8');

content = content.replace(
    "playTerminalSfx('delete');",
    "playTerminalSfx('error');"
);

content = content.replace(
    "import { ShoppingCart, Tag, Coins, Clock, Search, Filter, Plus, Package, X, ShieldAlert } from 'lucide-react';",
    "import { ShoppingCart, Tag, Coins, Clock, Search, Filter, Plus, Package, X, ShieldAlert, Globe } from 'lucide-react';"
);

content = content.replace(
    "<ItemImage itemId={listing.itemName} className=\"w-full h-full object-contain opacity-70 group-hover:opacity-100 transition-opacity\" />",
    "<ItemImage itemId={listing.itemName} name={listing.itemName} category={listing.category} imageUrl=\"\" collectionName=\"items\" className=\"w-full h-full object-contain opacity-70 group-hover:opacity-100 transition-opacity\" />"
);

content = content.replace(
    "if (qty > 0) {",
    "if (Number(qty) > 0) {"
);

fs.writeFileSync('src/components/GalacticTradeNetwork.tsx', content);
