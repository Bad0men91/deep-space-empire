const fs = require('fs');
let content = fs.readFileSync('src/main.tsx', 'utf8');

const regex = /class ErrorBoundary extends React\.Component<ErrorBoundaryProps, ErrorBoundaryState> \{/;

const replacement = `class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState;
  props: ErrorBoundaryProps;
  setState: any;`;

content = content.replace(regex, replacement);
fs.writeFileSync('src/main.tsx', content);
