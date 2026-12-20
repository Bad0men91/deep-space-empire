const fs = require('fs');
let content = fs.readFileSync('src/components/Stronghold.tsx', 'utf8');

content = content.replace(
    "if (qty > 0 && mat.includes('trophy')) {",
    "if (Number(qty) > 0 && mat.includes('trophy')) {"
);

content = content.replace(
    "<ItemImage itemId={mat} className=\"w-full h-full object-contain\" />",
    "<ItemImage itemId={mat} name={mat} category=\"decoration\" imageUrl=\"\" collectionName=\"items\" className=\"w-full h-full object-contain\" />"
);

content = content.replace(
    "<ItemImage itemId={decor} className=\"w-full h-full object-contain grayscale\" />",
    "<ItemImage itemId={decor} name={decor} category=\"decoration\" imageUrl=\"\" collectionName=\"items\" className=\"w-full h-full object-contain grayscale\" />"
);

fs.writeFileSync('src/components/Stronghold.tsx', content);
