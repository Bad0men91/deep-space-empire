const fs = require('fs');

const patchFile = (file, search, replace) => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.split(search).join(replace);
    fs.writeFileSync(file, content);
  }
};

patchFile('src/components/Navigation.tsx', '{credits.toLocaleString()}', '{(credits || 0).toLocaleString()}');
patchFile('src/components/Store.tsx', '{item.price.toLocaleString()}', '{(item.price || 0).toLocaleString()}');
patchFile('src/components/ShadowMarket.tsx', '{listing.price.toLocaleString()}', '{(listing.price || 0).toLocaleString()}');
patchFile('src/components/RelationshipWeb.tsx', 'c.avatar', 'c.imageUrl');
patchFile('src/components/AdminPanel.tsx', 'user.credits?.toLocaleString()', '(user.credits || 0).toLocaleString()');

// Fix syndicate sorting error
patchFile('src/components/Syndicates.tsx', '.sort((a,b) => b.createdAt - a.createdAt)', '.sort((a: any, b: any) => b.createdAt - a.createdAt)');

