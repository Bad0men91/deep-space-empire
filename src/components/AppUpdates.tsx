import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Wrench, 
  ShieldAlert, 
  Search, 
  Filter, 
  Radio, 
  Copy, 
  Check, 
  ExternalLink, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  Cpu, 
  Terminal, 
  CheckCircle2, 
  Clock, 
  RefreshCw,
  BellRing
} from 'lucide-react';
import { 
  APP_UPDATES_DATA, 
  CURRENT_APP_VERSION, 
  CURRENT_BUILD_STRING, 
  markUpdatesAsRead,
  AppRelease 
} from '../data/appUpdates';
import UpdateNotificationModal from './UpdateNotificationModal';

export default function AppUpdates() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [expandedVersions, setExpandedVersions] = useState<Record<string, boolean>>({
    'v2.0.0': true,
    'v1.9.9': true,
    'v1.9.8': false,
    'v1.9.7': false,
  });
  const [copiedRelease, setCopiedRelease] = useState<string | null>(null);
  const [showNotificationModal, setShowNotificationModal] = useState(false);

  // Automatically mark updates as read when viewing this page
  React.useEffect(() => {
    markUpdatesAsRead();
  }, []);

  const toggleExpand = (version: string) => {
    setExpandedVersions(prev => ({
      ...prev,
      [version]: !prev[version]
    }));
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    APP_UPDATES_DATA.forEach(r => { all[r.version] = true; });
    setExpandedVersions(all);
  };

  const collapseAll = () => {
    setExpandedVersions({});
  };

  const copyMarkdown = (release: AppRelease) => {
    const text = `**Deep Space Empire - Patch Notes [${release.version}]**\n*Build: ${release.build} | Date: ${release.date}*\n\n**${release.title}**\n${release.summary}\n\n` +
      release.changes.map(c => `- **[${c.type.toUpperCase()}] ${c.title}** (${c.module || 'General'}): ${c.description}`).join('\n');
    
    navigator.clipboard.writeText(text);
    setCopiedRelease(release.version);
    setTimeout(() => setCopiedRelease(null), 2000);
  };

  const filteredReleases = useMemo(() => {
    return APP_UPDATES_DATA.map(release => {
      // Filter changes within the release
      const matchingChanges = release.changes.filter(change => {
        const matchesType = selectedType === 'all' || change.type === selectedType;
        const matchesSearch = 
          !searchTerm ||
          change.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          change.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (change.module && change.module.toLowerCase().includes(searchTerm.toLowerCase())) ||
          release.version.toLowerCase().includes(searchTerm.toLowerCase()) ||
          release.title.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesType && matchesSearch;
      });

      // Release also matches if release title matches search
      const releaseMatchesSearch = 
        !searchTerm || 
        release.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        release.summary.toLowerCase().includes(searchTerm.toLowerCase()) || 
        release.version.toLowerCase().includes(searchTerm.toLowerCase());

      if (matchingChanges.length > 0 || (releaseMatchesSearch && selectedType === 'all')) {
        return {
          ...release,
          changes: matchingChanges.length > 0 ? matchingChanges : release.changes
        };
      }
      return null;
    }).filter(Boolean) as AppRelease[];
  }, [searchTerm, selectedType]);

  const totalModificationsCount = useMemo(() => {
    return APP_UPDATES_DATA.reduce((sum, r) => sum + r.changes.length, 0);
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16 animate-fadeIn">
      {/* Top Banner / Holo Transmission Header */}
      <div className="relative border-2 border-[var(--color-primary)] bg-[var(--color-bg-panel)] p-6 md:p-8 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-primary)]/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-widest bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/50 rounded flex items-center gap-1.5">
                <Radio size={14} className="animate-pulse" />
                StarNet System Updates
              </span>
              <span className="px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-widest bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 rounded flex items-center gap-1.5">
                <CheckCircle2 size={13} />
                Current Build: {CURRENT_APP_VERSION}
              </span>
              <span className="px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-black/50 border border-slate-700 rounded">
                Hash: {CURRENT_BUILD_STRING}
              </span>
            </div>
            
            <h1 className="text-2xl md:text-4xl font-black uppercase tracking-wider text-white glow-text">
              App Updates & Galactic Changelog
            </h1>
            
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Complete historical record of all feature launches, system security patches, balance adjustments, and UI overhauls deployed across the galaxy.
            </p>
          </div>

          <div className="flex flex-row md:flex-col gap-2 shrink-0">
            <button
              onClick={() => setShowNotificationModal(true)}
              className="px-4 py-2.5 bg-[var(--color-primary)] text-black font-mono font-bold text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center gap-2 shadow-lg shadow-[var(--color-primary)]/20"
            >
              <BellRing size={14} />
              <span>What's New in {CURRENT_APP_VERSION}</span>
            </button>
            <div className="text-[10px] font-mono text-slate-400 text-center md:text-right">
              {APP_UPDATES_DATA.length} Releases / {totalModificationsCount} Updates
            </div>
          </div>
        </div>

        {/* Quick KPI Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[var(--color-border)]">
          <div className="bg-black/40 border border-[var(--color-border)] p-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Current Version</div>
            <div className="text-lg font-black font-mono text-[var(--color-primary)] mt-0.5">{CURRENT_APP_VERSION}</div>
          </div>
          <div className="bg-black/40 border border-[var(--color-border)] p-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Total Releases</div>
            <div className="text-lg font-black font-mono text-white mt-0.5">{APP_UPDATES_DATA.length} Major Builds</div>
          </div>
          <div className="bg-black/40 border border-[var(--color-border)] p-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Documented Changes</div>
            <div className="text-lg font-black font-mono text-emerald-400 mt-0.5">{totalModificationsCount} Patches</div>
          </div>
          <div className="bg-black/40 border border-[var(--color-border)] p-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">System Status</div>
            <div className="text-lg font-black font-mono text-cyan-300 mt-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Operational
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search patch notes (e.g. starblade, error, ai, bounties)..."
            className="w-full bg-black/60 border border-[var(--color-border)] text-xs text-white pl-9 pr-3 py-2.5 focus:outline-none focus:border-[var(--color-primary)] placeholder:text-slate-500 font-mono"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-mono"
            >
              ✕
            </button>
          )}
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {[
            { id: 'all', label: 'All Updates', icon: Layers },
            { id: 'feature', label: 'Features', icon: Sparkles },
            { id: 'fix', label: 'Fixes', icon: Wrench },
            { id: 'enhancement', label: 'Enhancements', icon: Cpu },
            { id: 'balance', label: 'Balance & Economy', icon: RefreshCw },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = selectedType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedType(tab.id)}
                className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 border ${
                  isActive 
                    ? 'bg-[var(--color-primary)] text-black border-[var(--color-primary)] shadow-sm' 
                    : 'bg-black/40 text-slate-300 border-[var(--color-border)] hover:border-slate-500 hover:text-white'
                }`}
              >
                <Icon size={12} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Expand / Collapse Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={expandAll}
            className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 bg-black/30 transition-colors"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 bg-black/30 transition-colors"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Version Quick Jump Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 shrink-0 flex items-center gap-1">
          <Clock size={12} /> Jump to Version:
        </span>
        {APP_UPDATES_DATA.map(rel => (
          <a
            key={rel.version}
            href={`#version-${rel.version}`}
            className={`px-2 py-1 text-[10px] font-mono uppercase tracking-wider font-bold rounded border shrink-0 transition-colors ${
              rel.isLatest
                ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)] border-[var(--color-primary)]'
                : 'bg-black/40 text-slate-400 border-slate-800 hover:border-slate-600 hover:text-white'
            }`}
          >
            {rel.version}
          </a>
        ))}
      </div>

      {/* Changelog Timeline List */}
      <div className="space-y-6">
        {filteredReleases.length === 0 ? (
          <div className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-12 text-center space-y-3">
            <ShieldAlert size={32} className="mx-auto text-amber-400" />
            <h3 className="text-lg font-bold uppercase tracking-wider text-white">No Updates Match Your Query</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No patch notes matched the filter "{selectedType}" with search term "{searchTerm}". Try clearing your filters.
            </p>
            <button
              onClick={() => { setSearchTerm(''); setSelectedType('all'); }}
              className="px-4 py-2 bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)] text-xs font-mono uppercase tracking-wider font-bold hover:bg-[var(--color-primary)] hover:text-black transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredReleases.map((release) => {
            const isExpanded = expandedVersions[release.version] ?? true;

            return (
              <section 
                key={release.version} 
                id={`version-${release.version}`}
                className={`border bg-[var(--color-bg-panel)] transition-all ${
                  release.isLatest 
                    ? 'border-[var(--color-primary)] shadow-xl shadow-[var(--color-primary)]/10' 
                    : 'border-[var(--color-border)] hover:border-slate-700'
                }`}
              >
                {/* Release Card Header */}
                <div 
                  onClick={() => toggleExpand(release.version)}
                  className="p-5 md:p-6 bg-gradient-to-r from-black/60 to-transparent cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-border)]/60 select-none"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className={`px-2.5 py-0.5 text-xs font-mono font-bold tracking-widest rounded ${
                        release.isLatest 
                          ? 'bg-[var(--color-primary)] text-black' 
                          : 'bg-slate-800 text-slate-200'
                      }`}>
                        {release.version}
                      </span>
                      
                      {release.isLatest && (
                        <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest bg-emerald-950 text-emerald-300 border border-emerald-500/50 rounded animate-pulse">
                          Latest Release
                        </span>
                      )}

                      <span className="text-xs font-mono text-slate-400">
                        {release.date}
                      </span>

                      <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
                        • {release.build}
                      </span>
                    </div>

                    <h2 className="text-lg md:text-xl font-black uppercase tracking-wide text-white">
                      {release.title}
                    </h2>

                    <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                      {release.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                    {/* Highlight tags */}
                    <div className="hidden lg:flex items-center gap-1.5 flex-wrap max-w-xs justify-end">
                      {release.highlightBadges.slice(0, 3).map((badge, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider bg-black/60 text-slate-300 border border-slate-800 rounded"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        copyMarkdown(release);
                      }}
                      className="p-2 bg-black/60 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 transition-colors rounded"
                      title="Copy Markdown Patch Notes"
                    >
                      {copiedRelease === release.version ? (
                        <Check size={14} className="text-emerald-400" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>

                    <button
                      className="p-2 bg-black/60 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 transition-colors rounded"
                      title={isExpanded ? "Collapse" : "Expand"}
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* Release Changes List (Expanded View) */}
                {isExpanded && (
                  <div className="p-5 md:p-6 divide-y divide-slate-800/80 bg-black/20">
                    <div className="grid grid-cols-1 gap-4">
                      {release.changes.map((item) => (
                        <div key={item.id} className="pt-3 first:pt-0 flex items-start gap-3.5">
                          <div className="mt-0.5 shrink-0">
                            {item.type === 'feature' && (
                              <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-bold bg-cyan-950 text-[var(--color-primary)] border border-cyan-500/40 rounded flex items-center gap-1">
                                <Sparkles size={11} /> Feature
                              </span>
                            )}
                            {item.type === 'fix' && (
                              <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-950 text-amber-300 border border-amber-500/40 rounded flex items-center gap-1">
                                <Wrench size={11} /> Bug Fix
                              </span>
                            )}
                            {item.type === 'enhancement' && (
                              <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-bold bg-purple-950 text-purple-300 border border-purple-500/40 rounded flex items-center gap-1">
                                <Cpu size={11} /> Upgrade
                              </span>
                            )}
                            {item.type === 'balance' && (
                              <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40 rounded flex items-center gap-1">
                                <RefreshCw size={11} /> Economy
                              </span>
                            )}
                            {item.type === 'security' && (
                              <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-bold bg-rose-950 text-rose-300 border border-rose-500/40 rounded flex items-center gap-1">
                                <ShieldAlert size={11} /> Security
                              </span>
                            )}
                          </div>

                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-white tracking-wide">
                                {item.title}
                              </h4>
                              {item.module && (
                                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 bg-slate-900 px-1.5 py-0.2 border border-slate-800 rounded">
                                  {item.module}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>

      {/* Manual Modal Launcher */}
      <UpdateNotificationModal
        forceOpen={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
      />
    </div>
  );
}
