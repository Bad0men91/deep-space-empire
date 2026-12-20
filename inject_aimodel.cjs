const fs = require('fs');

function patchFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');
  let changed = false;

  // Make sure aiModel is destructured from useSettings
  if (content.includes('useSettings()')) {
    if (!content.includes('aiModel')) {
      content = content.replace('aiRoleplayIntensity } = useSettings()', 'aiRoleplayIntensity, aiModel } = useSettings()');
      changed = true;
    }
  }

  // Inject aiModel into fetch bodies where aiRoleplayIntensity is present
  if (content.includes('aiRoleplayIntensity') && content.includes('JSON.stringify({')) {
    const pieces = content.split('JSON.stringify({');
    for (let i = 1; i < pieces.length; i++) {
      if (pieces[i].includes('aiRoleplayIntensity') && !pieces[i].includes('aiModel')) {
        pieces[i] = pieces[i].replace('aiRoleplayIntensity', 'aiRoleplayIntensity,\n                aiModel');
        changed = true;
      }
    }
    content = pieces.join('JSON.stringify({');
  }

  if (changed) {
    fs.writeFileSync(filepath, content);
    console.log('Patched ' + filepath);
  }
}

['src/components/RoleplayChat.tsx'].forEach(file => {
  try { patchFile(file); } catch(e) {}
});
