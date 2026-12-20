const fs = require('fs');
let content = fs.readFileSync('src/components/TerminalSettingsModal.tsx', 'utf8');

// Find the AI engine tab string
const aiEngineStart = '          {/* TAB: AI ENGINE */}';
const footerStart = '        {/* Footer */}';

// Extract the AI Engine part
const parts = content.split(aiEngineStart);
if (parts.length > 1) {
  let aiEngineBlock = aiEngineStart + parts[1].split(footerStart)[0];
  
  // Remove it from current location
  content = content.replace(aiEngineBlock, '');
  
  // The scroll container ends right before where it was (which was just before {/* Footer */})
  // Actually, wait, let's see how the scroll container closes.
  // The last tab before AI Engine is system.
  // Let's insert it before the closing </div> of the scroll container.
  
  // To be safe, let's replace `        </div>\n\n        \n        {/* Footer */}` or similar.
  // We can just find `        </div>\n        {/* Footer */}` in the cleaned content
  
  content = content.replace(
    /        <\/div>\s*\{\/\* Footer \*\/\}/,
    aiEngineBlock + '        </div>\n        {/* Footer */}'
  );
  
  fs.writeFileSync('src/components/TerminalSettingsModal.tsx', content);
  console.log("Fixed scroll container");
}
