const fs = require('fs');
let content = fs.readFileSync('src/main.tsx', 'utf8');

// Ensure proper import order
content = content.replace("import React, { Component } from 'react';", "import React, { Component, ErrorInfo, ReactNode } from 'react';");

// Use the simplest possible error boundary implementation
content = content.replace(
  /class ErrorBoundary extends React\.Component<ErrorBoundaryProps, ErrorBoundaryState> \{[\s\S]*?return this\.props\.children;\s*\}/,
  `class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error: error, info: null };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.setState({ error, info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', color: 'red', background: 'black', minHeight: '100vh' }}>
          <h1>Something went wrong.</h1>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error?.toString()}</pre>
        </div>
      );
    }
    return this.props.children;
  }`
);

fs.writeFileSync('src/main.tsx', content);
