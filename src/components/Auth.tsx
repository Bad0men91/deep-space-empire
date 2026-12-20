import React, { useState, useRef, useEffect } from 'react';
import { getFirebaseAuth } from '../lib/firebase';
import {
  signInWithPopup,
  signInWithRedirect,
  GoogleAuthProvider,
  setPersistence,
  inMemoryPersistence,
  browserPopupRedirectResolver,
  User,
} from 'firebase/auth';
import { ExternalLink, Gamepad2, LogIn, RefreshCw, ShieldAlert } from 'lucide-react';

interface AuthProps {
  onAuthSuccess?: (user: User) => void;
  initialError?: string;
}

function detectEmbeddedFrame(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isStoragePersistenceError(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'auth/web-storage-unsupported' ||
    code === 'auth/missing-initial-state' ||
    msg.includes('storage') ||
    msg.includes('indexeddb') ||
    msg.includes('securityerror')
  );
}

function formatAuthError(err: any, isEmbedded: boolean): string {
  const code = String(err?.code || '');
  if (code === 'auth/popup-blocked') {
    return isEmbedded
      ? 'Pop-up was blocked in this preview frame. Tap "Open Full Window to Sign In" below.'
      : 'Pop-up was blocked by your browser. Allow pop-ups or use Full-Page Sign-In below.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return isEmbedded
      ? 'Sign-in window closed before completing. If this keeps looping on mobile, tap "Open Full Window to Sign In" below.'
      : 'Sign-in window was closed before finishing. Tap Sign in with Google to try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return `This domain (${window.location.hostname}) is not authorized in Firebase Authentication settings.`;
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while reaching Google Sign-In. Check your connection and try again.';
  }
  if (code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/web-storage-unsupported') {
    return 'This browser window restricts embedded sign-in storage. Tap "Open Full Window to Sign In" below.';
  }
  if (code) {
    return `Sign-in failed (${code}). ${isEmbedded ? 'Try "Open Full Window to Sign In" below.' : 'Please try again.'}`;
  }
  return err?.message || 'Sign-in failed. Please try again.';
}

export default function Auth({ onAuthSuccess, initialError = '' }: AuthProps) {
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [isEmbedded] = useState<boolean>(() => detectEmbeddedFrame());
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  const buildProvider = (switchAccount: boolean) => {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    if (switchAccount) {
      provider.setCustomParameters({ prompt: 'select_account' });
    }
    return provider;
  };

  const handleGooglePopupLogin = async (switchAccount = false) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setError('');
    setLoading(true);

    const auth = getFirebaseAuth();
    const provider = buildProvider(switchAccount);

    try {
      let result;
      try {
        result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      } catch (firstErr: any) {
        if (isStoragePersistenceError(firstErr)) {
          await setPersistence(auth, inMemoryPersistence);
          result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
        } else {
          throw firstErr;
        }
      }

      if (result?.user) {
        onAuthSuccess?.(result.user);
      }
    } catch (err: any) {
      console.error('Authentication error:', err);
      setError(formatAuthError(err, isEmbedded));
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  const handleGoogleRedirectLogin = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setError('');
    setRedirecting(true);

    const auth = getFirebaseAuth();
    const provider = buildProvider(false);

    try {
      await signInWithRedirect(auth, provider, browserPopupRedirectResolver);
    } catch (err: any) {
      console.error('Redirect authentication error:', err);
      setError(formatAuthError(err, isEmbedded));
      inFlightRef.current = false;
      setRedirecting(false);
    }
  };

  const handleCancelPending = () => {
    inFlightRef.current = false;
    setLoading(false);
    setRedirecting(false);
    setError('Sign-in was reset. You can try again or open the app in a full browser window.');
  };

  const busy = loading || redirecting;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-6 shadow-2xl space-y-5">
        {/* Emblem & Title */}
        <div className="text-center space-y-3 border-b border-[var(--color-border)] pb-5">
          <div className="w-12 h-12 mx-auto bg-[#070a0f] border border-[var(--color-primary)]/40 flex items-center justify-center">
            <svg viewBox="0 0 40 40" className="w-7 h-7 text-[var(--color-primary)]" aria-hidden="true">
              <polygon
                points="20,2 36,11 36,29 20,38 4,29 4,11"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <polygon
                points="20,9 29,20 20,31 11,20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="20" cy="20" r="2.5" fill="currentColor" />
            </svg>
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.26em] text-[var(--color-primary)]">
              Deep Space
            </div>
            <h1 className="text-2xl font-bold text-white tracking-[0.14em] uppercase mt-0.5">
              Empire
            </h1>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Sign in with Google to access your characters, ships, companions, and galactic campaigns.
          </p>
        </div>

        {error && (
          <div className="bg-rose-950/40 border border-rose-500/40 text-rose-200 p-3 text-xs flex items-start gap-2">
            <ShieldAlert size={15} className="shrink-0 mt-0.5 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => handleGooglePopupLogin(false)}
            disabled={busy}
            className="w-full bg-[var(--color-primary)] hover:bg-white text-[#070a0f] font-bold text-xs uppercase tracking-wider py-3 px-4 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <LogIn size={15} />
            <span>{loading ? 'Waiting for Google...' : redirecting ? 'Redirecting to Google...' : 'Sign in with Google'}</span>
          </button>

          {busy && (
            <button
              type="button"
              onClick={handleCancelPending}
              className="w-full border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white text-[11px] uppercase tracking-wider py-2 px-3 flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw size={12} />
              <span>Cancel &amp; Retry</span>
            </button>
          )}

          {isEmbedded ? (
            <div className="pt-1 space-y-1.5">
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#0b1220] hover:bg-[#132036] border border-[var(--color-primary)]/50 text-[var(--color-primary)] hover:text-white font-semibold text-xs uppercase tracking-wider py-2.5 px-4 flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink size={14} />
                <span>Open Full Window to Sign In</span>
              </a>
              <p className="text-[11px] text-slate-400 text-center leading-snug">
                Using mobile preview? Open in a full browser tab to prevent Google sign-in loops.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleRedirectLogin}
              disabled={busy}
              className="w-full bg-[#0b1220] hover:bg-[#132036] border border-[var(--color-border)] hover:border-[var(--color-primary)]/60 text-slate-200 hover:text-white font-semibold text-xs uppercase tracking-wider py-2.5 px-4 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <LogIn size={14} />
              <span>Use Full-Page Google Sign-In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleGooglePopupLogin(true)}
            disabled={busy}
            className="w-full text-[11px] text-slate-400 hover:text-white py-1.5 transition-colors disabled:opacity-50"
          >
            Choose a different Google account
          </button>
        </div>

        <div className="pt-2 border-t border-[var(--color-border)]/70 flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <Gamepad2 size={13} className="text-[var(--color-primary)]" />
          <span>Controller &amp; Keyboard Ready</span>
        </div>
      </div>
    </div>
  );
}
