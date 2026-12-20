const fs = require('fs');
let content = fs.readFileSync('src/main.tsx', 'utf8');

const regex = /class ErrorBoundary extends Component<any, any> \{[\s\S]*?return this\.props\.children;\s*\}/;

const replacement = `interface ErrorBoundaryProps { children: React.ReactNode; }
interface ErrorBoundaryState { hasError: boolean; error: any; info: any; }

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, info: any) {
    console.error("ErrorBoundary caught an error", error, info);
    this.setState({ info });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'red', background: 'black', minHeight: '100vh' }}>
          <h1>Something went wrong.</h1>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error?.toString()}</pre>
          <pre style={{ whiteSpace: 'pre-wrap', marginTop: '20px', fontSize: '12px', color: '#ffaaaa' }}>{this.state.error?.stack}</pre>
          <pre style={{ whiteSpace: 'pre-wrap', marginTop: '20px', fontSize: '10px', color: 'gray' }}>{this.state.info?.componentStack}</pre>
        </div>
      );
    }
    return this.props.children;
  }`;

content = content.replace(regex, replacement);
fs.writeFileSync('src/main.tsx', content);
