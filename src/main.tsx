
// Filter out benign Vite HMR websocket and Firebase quota exceeded background retry errors from console
const originalConsoleError = console.error;
console.error = (...args) => {
  const strArgs = args.map(a => {
    if (a instanceof Error) return a.message + ' ' + a.stack;
    if (typeof a === 'object') {
      try { return JSON.stringify(a); } catch(e) { return String(a); }
    }
    return String(a);
  }).join(' ');
  
  if (
    strArgs.includes('quota') || 
    strArgs.includes('resource-exhausted') || 
    strArgs.includes('maximum backoff delay') ||
    strArgs.includes('Quota limit exceeded') ||
    strArgs.includes('WebSocket') ||
    strArgs.includes('websocket') ||
    strArgs.includes('closed without opened') ||
    strArgs.includes('[vite] failed to connect')
  ) {
    return;
  }
  originalConsoleError(...args);
};

const originalConsoleWarn = console.warn;
console.warn = (...args) => {
  const strArgs = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
  if (
    strArgs.includes('WebSocket') ||
    strArgs.includes('websocket') ||
    strArgs.includes('closed without opened') ||
    strArgs.includes('[vite]')
  ) {
    return;
  }
  originalConsoleWarn(...args);
};

// Global unhandled rejection listener
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason ? (event.reason.message || String(event.reason)) : '';
  if (
    reason.includes('WebSocket') ||
    reason.includes('websocket') ||
    reason.includes('closed without opened') ||
    reason.includes('vite') ||
    reason.includes('quota') ||
    reason.includes('resource-exhausted')
  ) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
});

import './lib/audio';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import React, { Component } from 'react';
interface ErrorBoundaryProps { children: React.ReactNode; }
interface ErrorBoundaryState { hasError: boolean; error: any; info: any; }

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState;
  props: ErrorBoundaryProps;
  setState: any;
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
  }
}

import './index.css';
import { initFirebase } from './lib/firebase.ts';
import { SettingsProvider } from './contexts/SettingsContext.tsx';

initFirebase().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <SettingsProvider>
        <ErrorBoundary><App /></ErrorBoundary>
      </SettingsProvider>
    </StrictMode>,
  );
});
