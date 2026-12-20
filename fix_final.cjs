const fs = require('fs');

// 1. SettingsContext
let sc = fs.readFileSync('src/contexts/SettingsContext.tsx', 'utf8');
sc = sc.replace(
  /  aiRoleplayIntensity: AiRoleplayIntensity;\s*setAiRoleplayIntensity: \(intensity: AiRoleplayIntensity\) => void;\s*aiModel: string;\s*setAiModel: \(model: string\) => void;\s*aiRoleplayIntensity: AiRoleplayIntensity;\s*setAiRoleplayIntensity: \(intensity: AiRoleplayIntensity\) => void;\s*aiModel: string;\s*setAiModel: \(model: string\) => void;/,
  `  aiRoleplayIntensity: AiRoleplayIntensity;
  setAiRoleplayIntensity: (intensity: AiRoleplayIntensity) => void;
  aiModel: string;
  setAiModel: (model: string) => void;`
);
fs.writeFileSync('src/contexts/SettingsContext.tsx', sc);

// 2. ErrorBoundary
let mn = fs.readFileSync('src/main.tsx', 'utf8');
mn = mn.replace(
  'class ErrorBoundary extends React.Component {',
  'class ErrorBoundary extends React.Component<any, any> {'
);
mn = mn.replace(
  '  constructor(props) {',
  '  constructor(props: any) {'
);
mn = mn.replace(
  '  static getDerivedStateFromError(error) {',
  '  static getDerivedStateFromError(error: any) {'
);
mn = mn.replace(
  '  componentDidCatch(error, info) {',
  '  componentDidCatch(error: any, info: any) {'
);
fs.writeFileSync('src/main.tsx', mn);

// 3. RoleplayChat
let rp = fs.readFileSync('src/components/RoleplayChat.tsx', 'utf8');
rp = rp.replace(
  /const companions = compSnap\.docs\.map\(d => \(\{id: d\.id, \.\.\.d\.data\(\)\}\)\);/g,
  'const companions = compSnap.docs.map(d => ({id: d.id, ...d.data()} as any));'
);
fs.writeFileSync('src/components/RoleplayChat.tsx', rp);

console.log("Fixed core errors");
