const fs = require('fs');
let content = fs.readFileSync('src/main.tsx', 'utf8');

// Completely rewrite ErrorBoundary to be perfectly typed
content = content.replace(
  /class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> \{[\s\S]*?return this\.props\.children;\s*\}/,
  `class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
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
  }`
);

fs.writeFileSync('src/main.tsx', content);
console.log("Fixed main");
