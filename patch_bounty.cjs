const fs = require('fs');
let code = fs.readFileSync('src/components/BountyBoard.tsx', 'utf8');

// Fix targetAvatar
code = code.replace(
  'targetAvatar: targetChar.avatar,',
  'targetAvatar: targetChar.imageUrl || "",'
);

// Fix reward.toLocaleString() crash
code = code.replace(
  '{bounty.reward.toLocaleString()}',
  '{(bounty.reward || 0).toLocaleString()}'
);

fs.writeFileSync('src/components/BountyBoard.tsx', code);
