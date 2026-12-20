import React, { useState } from 'react';
import { BusinessIncident } from '../../types';
import { AlertTriangle, Sparkles, CheckCircle2, XCircle, ChevronRight, ShieldAlert, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playUiClick, playCreditChime, playAlert } from '../../lib/audio';

interface IncidentResolutionModalProps {
  incident: BusinessIncident;
  businessName: string;
  playerCredits: number;
  onResolve: (chosenOptionIdx: number, success: boolean, reward: number, cost: number) => void;
  onClose: () => void;
}

export default function IncidentResolutionModal({
  incident,
  businessName,
  playerCredits,
  onResolve,
  onClose
}: IncidentResolutionModalProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [resolutionResult, setResolutionResult] = useState<{
    success: boolean;
    reward: number;
    cost: number;
    text: string;
  } | null>(null);

  const handleExecute = () => {
    if (selectedIdx === null) return;
    const option = incident.options[selectedIdx];
    const cost = option.costCredits || 0;
    
    if (playerCredits < cost) {
      alert("Insufficient credits to execute this protocol.");
      return;
    }

    setIsResolving(true);
    playUiClick();

    setTimeout(() => {
      const roll = Math.random() * 100;
      const success = roll <= option.successRate;
      const reward = success ? (option.rewardCredits || 0) : 0;

      if (success) {
        if (reward > 0) playCreditChime();
      } else {
        playAlert();
      }

      const result = {
        success,
        reward,
        cost,
        text: success 
          ? option.outcomeText 
          : "Protocol execution encountered unexpected interference! Security protocols were disrupted and no bonus reward was secured."
      };

      setResolutionResult(result);
      setIsResolving(false);
    }, 1200);
  };

  const handleFinish = () => {
    if (!resolutionResult || selectedIdx === null) return;
    onResolve(selectedIdx, resolutionResult.success, resolutionResult.reward, resolutionResult.cost);
  };

  const severityColor = 
    incident.severity === 'Critical' ? 'text-red-400 bg-red-950/60 border-red-500/50' :
    incident.severity === 'VIP Opportunity' ? 'text-amber-400 bg-amber-950/60 border-amber-500/50' :
    incident.severity === 'Moderate' ? 'text-orange-400 bg-orange-950/60 border-orange-500/50' :
    'text-cyan-400 bg-cyan-950/60 border-cyan-500/50';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden text-zinc-100"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider text-zinc-400">Galactic Incident Alert</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${severityColor}`}>
                  {incident.severity}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white tracking-wide">{businessName}</h2>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {!resolutionResult ? (
            <>
              <div className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800/80 space-y-2">
                <h3 className="text-base font-semibold text-amber-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  {incident.title}
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{incident.description}</p>
                <div className="pt-2 text-xs text-zinc-500">Planet / Sector: {incident.planet}</div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Select Command Directive:
                </label>
                <div className="space-y-2.5">
                  {incident.options.map((opt, idx) => {
                    const isSelected = selectedIdx === idx;
                    const canAfford = !opt.costCredits || playerCredits >= opt.costCredits;

                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedIdx(idx)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer select-none ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                            : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="font-semibold text-white text-sm flex items-center gap-2">
                              <span>{opt.label}</span>
                            </div>
                            <p className="text-xs text-zinc-400">{opt.description}</p>
                          </div>
                          <div className="text-right shrink-0">
                            {opt.costCredits && opt.costCredits > 0 ? (
                              <div className={`text-xs font-bold ${canAfford ? 'text-rose-400' : 'text-red-600'}`}>
                                -{opt.costCredits.toLocaleString()} Credits
                              </div>
                            ) : (
                              <div className="text-xs font-bold text-emerald-400">Free Action</div>
                            )}
                            {opt.rewardCredits && opt.rewardCredits > 0 && (
                              <div className="text-xs font-bold text-amber-300">
                                +{opt.rewardCredits.toLocaleString()} Cr Potential
                              </div>
                            )}
                            <div className="text-[10px] text-zinc-500 mt-1">
                              Chance: {opt.successRate}%
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="py-4 text-center space-y-4">
              <div className="inline-flex p-3 rounded-full bg-zinc-900 border border-zinc-800">
                {resolutionResult.success ? (
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                ) : (
                  <XCircle className="w-10 h-10 text-rose-400" />
                )}
              </div>
              <h3 className="text-xl font-bold text-white">
                {resolutionResult.success ? 'Directive Executed Successfully' : 'Directive Complication'}
              </h3>
              <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed bg-zinc-900/80 p-4 rounded-xl border border-zinc-800">
                {resolutionResult.text}
              </p>
              <div className="flex items-center justify-center gap-6 pt-2">
                {resolutionResult.cost > 0 && (
                  <div className="text-xs text-rose-400 font-semibold">
                    Expended: -{resolutionResult.cost.toLocaleString()} Cr
                  </div>
                )}
                {resolutionResult.reward > 0 && (
                  <div className="text-xs text-emerald-400 font-bold">
                    Profits Secured: +{resolutionResult.reward.toLocaleString()} Cr
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-800 bg-zinc-900/60">
          <div className="text-xs text-zinc-400">
            Available Funds: <span className="text-amber-300 font-bold">{playerCredits.toLocaleString()} Credits</span>
          </div>

          <div>
            {!resolutionResult ? (
              <button
                disabled={selectedIdx === null || isResolving}
                onClick={handleExecute}
                className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${
                  selectedIdx !== null && !isResolving
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold shadow-lg shadow-amber-500/20 active:scale-95'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                {isResolving ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Authorizing...</span>
                  </>
                ) : (
                  <>
                    <span>Execute Directive</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-bold text-sm shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
              >
                Dismiss Report
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
