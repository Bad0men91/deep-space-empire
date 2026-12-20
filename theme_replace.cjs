const fs = require('fs');
const path = require('path');

const replacements = [
  { regex: /\[#22d3ee\]/g, replacement: '[var(--color-primary)]' },
  { regex: /#22d3ee/g, replacement: 'var(--color-primary)' }, // For inline styles or arbitrary values without brackets if any
  { regex: /\[#0a1218\]/g, replacement: '[var(--color-bg-main)]' },
  { regex: /\[#1a3a4a\]/g, replacement: '[var(--color-border)]' },
  { regex: /\[#111c27\]/g, replacement: '[var(--color-bg-panel)]' },
  { regex: /\[#05070a\]/g, replacement: '[var(--color-bg-deep)]' },
  { regex: /\[#86d7e1\]/g, replacement: '[var(--color-primary-muted)]' },
  { regex: /\[#0d2232\]/g, replacement: '[var(--color-bg-hover)]' },
  { regex: /rgba\(34,211,238,/g, replacement: 'rgba(var(--rgb-primary),' },
  { regex: /rgba\(34,\s*211,\s*238,/g, replacement: 'rgba(var(--rgb-primary),' }
];

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;
      for (const { regex, replacement } of replacements) {
        content = content.replace(regex, replacement);
      }
      // Fix double brackets if accidentally replaced something that didn't have brackets
      // Actually my regex specifies the brackets. 
      // The second regex without brackets will replace any remaining #22d3ee. Let's make sure it doesn't double replace [var(--color-primary)]
      // Ah, wait. The first rule replaces [#22d3ee] with [var(--color-primary)].
      // The second rule replaces #22d3ee with var(--color-primary).
      // Since [#22d3ee] is replaced first, it becomes [var(--color-primary)], which doesn't contain #22d3ee anymore. Safe!
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content);
        console.log('Updated:', fullPath);
      }
    }
  }
}

processDirectory('./src');
