import * as fs from 'fs';

let chat = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');

// I will remove the wrongly inserted block first
chat = chat.replace(
  `  const exportChatLog = () => {
    if (messages.length === 0) return;
    let logText = \`COMBAT / RP LOG - \${locationName}\\nGenerated on \${new Date().toLocaleString()}\\n\\n\`;
    messages.forEach(m => {
      const time = new Date(m.createdAt).toLocaleTimeString();
      logText += \`[\${time}] \${m.characterName || 'Unknown'}\${m.characterFaction ? \` (\${m.characterFaction})\` : ''}: \${m.text}\\n\`;
    });

    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = \`CombatLog_\${locationName.replace(/[^a-zA-Z0-9]/g, '_')}_\${Date.now()}.txt\`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return () => unsub();
  }, [locationId, db]);`,
  `  return () => unsub();
  }, [locationId, db]);

  const exportChatLog = () => {
    if (messages.length === 0) return;
    let logText = \`COMBAT / RP LOG - \${locationName}\\nGenerated on \${new Date().toLocaleString()}\\n\\n\`;
    messages.forEach(m => {
      const time = new Date(m.createdAt).toLocaleTimeString();
      logText += \`[\${time}] \${m.characterName || 'Unknown'}\${m.characterFaction ? \` (\${m.characterFaction})\` : ''}: \${m.text}\\n\`;
    });

    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = \`CombatLog_\${locationName.replace(/[^a-zA-Z0-9]/g, '_')}_\${Date.now()}.txt\`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };`
);

fs.writeFileSync('src/components/RoleplayChat.tsx', chat);
