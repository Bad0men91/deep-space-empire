import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X, ArrowRight, ShieldCheck, Wrench, Radio } from 'lucide-react';
import {
  CURRENT_APP_VERSION,
  CURRENT_BUILD_STRING,
  APP_UPDATES_DATA,
  markUpdatesAsRead,
  LAST_SEEN_VERSION_KEY,
} from '../data/appUpdates';

interface UpdateNotificationModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export default function UpdateNotificationModal({ forceOpen = false, onClose }: UpdateNotificationModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const latestRelease = APP_UPDATES_DATA[0];

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      return;
    }

    try {
      const lastSeen = localStorage.getItem(LAST_SEEN_VERSION_KEY);
      if (lastSeen !== CURRENT_APP_VERSION) {
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      console.warn('Could not read version from localStorage', e);
    }
  }, [forceOpen]);

  const handleDismiss = () => {
    markUpdatesAsRead();
    setIsOpen(false);
    if (onClose) onClose();
  };

  const handleViewAllUpdates = () => {
    markUpdatesAsRead();
    setIsOpen(false);
    if (onClose) onClose();
    navigate('/updates');
  };

  if (!isOpen || !latestRelease) return null;

  return (
    <div
      data-console-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-xl bg-[var(--color-bg-panel)] border border-[var(--color-primary)]/60 shadow-2xl p-5 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#070a0f] border border-[var(--color-primary)]/40 flex items-center justify-center text-[var(--color-primary)] shrink-0">
              <Radio size={18} />
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                Update Notes · Version {CURRENT_APP_VERSION}
              </div>
              <h2 className="text-lg font-bold uppercase tracking-wider text-white">
                {latestRelease.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            data-console-close="true"
            onClick={handleDismiss}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Summary */}
        <p className="text-xs text-slate-300 leading-relaxed bg-[#070a0f] border border-[var(--color-border)] p-3">
          {latestRelease.summary}
        </p>

        {/* Highlights Grid */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Highlights</span>
            <span className="text-[var(--color-primary)] tabular-nums">
              {latestRelease.changes.length} changes
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {latestRelease.changes.slice(0, 4).map((change) => (
              <div
                key={change.id}
                className="bg-[#070a0f] border border-[var(--color-border)] p-3 flex flex-col gap-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  {change.type === 'fix' ? (
                    <Wrench size={12} className="text-amber-400 shrink-0" />
                  ) : (
                    <Sparkles size={12} className="text-[var(--color-primary)] shrink-0" />
                  )}
                  <span className="truncate">{change.title}</span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug">
                  {change.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[var(--color-border)]">
          <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-emerald-400" />
            <span>{CURRENT_BUILD_STRING}</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleDismiss}
              className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white border border-[var(--color-border)] hover:border-slate-500 transition-colors whitespace-nowrap shrink-0"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleViewAllUpdates}
              className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[var(--color-primary)] text-[#070a0f] hover:bg-white transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>View Full Log</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
