import * as fs from 'fs';

let hub = fs.readFileSync('src/components/RoleplayHub.tsx', 'utf8');
hub = hub.replace(/100vh/g, '100dvh');
fs.writeFileSync('src/components/RoleplayHub.tsx', hub);

let comms = fs.readFileSync('src/components/EncryptedComms.tsx', 'utf8');
comms = comms.replace(/100vh/g, '100dvh');
fs.writeFileSync('src/components/EncryptedComms.tsx', comms);
