import { useCharacter } from '../contexts/CharacterContext';
import React, { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';
import { 
  Building2, 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  Coins, 
  Skull, 
  CheckCircle2, 
  ShieldAlert,
  Sparkles,
  DollarSign
} from 'lucide-react';
import { motion } from 'motion/react';

const LOAN_PACKAGES = [
  {
    id: 'starter',
    name: 'Syndicate Micro-Credit',
    amount: 5000,
    interestRate: 0.05,
    termDays: 3,
    lender: 'Gilded Spire Credit Exchange'
  },
  {
    id: 'mercenary',
    name: 'Mercenary Outfitting Capital',
    amount: 25000,
    interestRate: 0.08,
    termDays: 5,
    lender: 'InterGalactic Banking Clan (Muunilinst)'
  },
  {
    id: 'tycoon',
    name: 'Aethelgard Prime Sector Syndicate Bond',
    amount: 100000,
    interestRate: 0.12,
    termDays: 7,
    lender: 'Muun High Council Reserve'
  }
];

export default function GalacticBank() {
  const { activeCharacter } = useCharacter();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [customLoanAmount, setCustomLoanAmount] = useState('15000');
  const [repayAmount, setRepayAmount] = useState('');
  const auth = getFirebaseAuth();

  useEffect(() => {
    setLoading(false);
  }, []);

  const handleStipend = async () => {
    if (!activeCharacter) return alert("Select a character first.");
    
    // Check cooldown
    const now = Date.now();
    const lastClaim = (activeCharacter as any).lastStipendClaim || 0;
    const cooldown = 24 * 60 * 60 * 1000; // 24 hours
    
    if (now - lastClaim < cooldown) {
      const hoursLeft = Math.ceil((cooldown - (now - lastClaim)) / (1000 * 60 * 60));
      return alert(`You must wait ${hoursLeft} hours before claiming your next daily stipend.`);
    }

    setActionLoading(true);
    try {
      const db = getDb();
      const userRef = doc(db, 'characters', activeCharacter.id);
      await updateDoc(userRef, {
        credits: increment(1000),
        lastStipendClaim: now
      });
      playTerminalSfx('reward');
      alert("1,000 ‡ Stipend deposited to your pockets.");
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
      alert("Failed to claim stipend.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleTransaction = async (type: 'deposit' | 'withdraw') => {
    if (!auth.currentUser || !amount || isNaN(Number(amount))) return;
    const val = Math.floor(Number(amount));
    if (val <= 0) return;

    if (type === 'deposit' && val > (activeCharacter?.credits || 0)) {
      playTerminalSfx('error');
      return alert("Insufficient credits on hand.");
    }
    if (type === 'withdraw' && val > (activeCharacter?.bankBalance || 0)) {
      playTerminalSfx('error');
      return alert("Insufficient funds in bank.");
    }

    setActionLoading(true);
    try {
      const db = getDb();
      if (!activeCharacter) return;
      const userRef = doc(db, 'characters', activeCharacter.id);
      
      const creditDelta = type === 'deposit' ? -val : val;
      const bankDelta = type === 'deposit' ? val : -val;

      await updateDoc(userRef, {
        credits: increment(creditDelta),
        bankBalance: increment(bankDelta)
      });

      playTerminalSfx('confirm');
      setAmount('');
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
      alert("Transaction failed.");
    } finally {
      setActionLoading(false);
    }
  };

  // Request Bank Loan
  const handleTakeLoan = async (packageData: { name: string; amount: number; interestRate: number; termDays: number; lender: string }) => {
    if (!activeCharacter) return alert("Select an active character first.");
    if (activeCharacter.activeLoan) {
      playTerminalSfx('error');
      return alert("You already have an active loan with the Banking Clan. Settle your current debt before taking another.");
    }

    const totalDue = Math.round(packageData.amount * (1 + packageData.interestRate));
    const confirmPrompt = confirm(
      `⚠️ IMPERIAL DEBT CONTRACT WARNING\n\n` +
      `Lender: ${packageData.lender}\n` +
      `Principal Disbursed: ${packageData.amount.toLocaleString()} ‡\n` +
      `Total Due (w/ Interest): ${totalDue.toLocaleString()} ‡\n` +
      `Term: ${packageData.termDays} Days\n\n` +
      `WARNING: Defaulting on this loan will result in immediate bounty dispatch and HARD LABOR IMPRISONMENT on Vortex Maw or Oovo IV.\n\n` +
      `Do you accept these binding financial terms?`
    );

    if (!confirmPrompt) return;

    setActionLoading(true);
    try {
      const db = getDb();
      const userRef = doc(db, 'characters', activeCharacter.id);
      const now = Date.now();
      const dueDate = now + packageData.termDays * 24 * 60 * 60 * 1000;

      await updateDoc(userRef, {
        credits: increment(packageData.amount),
        activeLoan: {
          amount: packageData.amount,
          interestRate: packageData.interestRate,
          totalDue: totalDue,
          paidAmount: 0,
          dueDate: dueDate,
          loanDate: now,
          isOverdue: false,
          lender: packageData.lender,
          warning: 'Failure to repay incurs immediate detention in Vortex Maw Spice Mines.'
        }
      });

      playTerminalSfx('reward');
      alert(`Loan of ${packageData.amount.toLocaleString()} ‡ approved and disbursed to your on-hand credits.`);
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
      alert("Failed to process loan agreement.");
    } finally {
      setActionLoading(false);
    }
  };

  // Repay Loan
  const handleRepayLoan = async (payFull: boolean) => {
    if (!activeCharacter || !activeCharacter.activeLoan) return;
    const loan = activeCharacter.activeLoan;
    const remaining = loan.totalDue - (loan.paidAmount || 0);

    let payVal = remaining;
    if (!payFull) {
      const parsed = Math.floor(Number(repayAmount));
      if (isNaN(parsed) || parsed <= 0) return alert("Enter a valid repayment amount.");
      payVal = Math.min(parsed, remaining);
    }

    const availableCredits = activeCharacter.credits || 0;
    if (payVal > availableCredits) {
      playTerminalSfx('error');
      return alert(`Insufficient on-hand credits to make payment of ${payVal.toLocaleString()} ‡.`);
    }

    setActionLoading(true);
    try {
      const db = getDb();
      const userRef = doc(db, 'characters', activeCharacter.id);
      const newPaid = (loan.paidAmount || 0) + payVal;
      const isFullySettled = newPaid >= loan.totalDue;

      if (isFullySettled) {
        await updateDoc(userRef, {
          credits: increment(-payVal),
          activeLoan: null,
          loanHistory: [
            ...(activeCharacter.loanHistory || []),
            {
              id: `loan_${Date.now()}`,
              amount: loan.amount,
              totalDue: loan.totalDue,
              paidDate: Date.now(),
              status: 'paid'
            }
          ]
        });
        playTerminalSfx('success');
        alert("🎉 Debt completely paid off! Your financial record with the Banking Clan is clear.");
      } else {
        await updateDoc(userRef, {
          credits: increment(-payVal),
          'activeLoan.paidAmount': newPaid
        });
        playTerminalSfx('confirm');
        alert(`Repayment of ${payVal.toLocaleString()} ‡ accepted. Remaining debt: ${(loan.totalDue - newPaid).toLocaleString()} ‡.`);
      }

      setRepayAmount('');
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
      alert("Repayment failed.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center uppercase tracking-widest text-[10px] opacity-60">Connecting to Muunilinst Core Servers...</div>;

  const currentLoan = activeCharacter?.activeLoan;
  const isLoanOverdue = currentLoan ? Date.now() > currentLoan.dueDate : false;
  const remainingDebt = currentLoan ? Math.max(0, currentLoan.totalDue - (currentLoan.paidAmount || 0)) : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16 px-4 pt-4">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-widest uppercase mb-1 flex items-center gap-3">
            <Building2 className="text-[#fcd34d]" /> InterGalactic Banking Clan
          </h1>
          <p className="text-[10px] tracking-[0.2em] uppercase opacity-70 text-[var(--color-primary-muted)]">
            Muunilinst Central Reserve • Vaults, Loans & Debt Enforcement
          </p>
        </div>
        <button 
          onClick={handleStipend}
          disabled={actionLoading}
          className="bg-[#fcd34d]/20 text-[#fcd34d] border border-[#fcd34d]/50 hover:bg-[#fcd34d] hover:text-black px-4 py-2 uppercase tracking-widest text-xs font-bold transition-colors disabled:opacity-50"
        >
          Claim Daily Stipend (1,000 ‡)
        </button>
      </div>

      {/* OVERDUE LOAN ALERT BANNER */}
      {isLoanOverdue && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 border-2 border-red-500 bg-red-950/40 text-red-200 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_0_20px_rgba(239,68,68,0.3)] animate-pulse"
        >
          <div className="flex items-center gap-3">
            <ShieldAlert size={28} className="text-red-400 flex-shrink-0" />
            <div>
              <div className="font-black text-sm uppercase tracking-wider text-red-300">
                🚨 DELINQUENT DEBT ALERT: PRISON TIME IMMINENT
              </div>
              <div className="text-xs text-red-200/90 leading-relaxed mt-0.5">
                Your loan of {remainingDebt.toLocaleString()} ‡ has passed its due date. Sector Marshals and Bounty Enforcers have been notified. Settle your balance immediately or face <strong>Hard Labor Detention at Vortex Maw</strong>.
              </div>
            </div>
          </div>
          <button
            onClick={() => handleRepayLoan(true)}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest transition-colors flex-shrink-0 whitespace-nowrap"
          >
            Emergency Full Settlement
          </button>
        </motion.div>
      )}

      {/* Vault Balance & On-Hand Credits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel border border-[var(--color-border)] p-7 flex flex-col items-center justify-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ShieldCheck size={120} />
          </div>
          <div className="text-[10px] uppercase tracking-widest text-[var(--color-primary)] mb-1 relative z-10 font-mono">
            Secured Vault Balance
          </div>
          <div className="text-4xl font-bold text-[#fcd34d] font-mono relative z-10">
            {(activeCharacter?.bankBalance || 0).toLocaleString()} ‡
          </div>
          <div className="mt-3 text-[9px] uppercase tracking-widest opacity-60 relative z-10 flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-emerald-400" /> 100% Insured Against Slicers & Scoundrels
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel border border-[var(--color-border)] p-7 flex flex-col justify-center"
        >
          <div className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1 font-mono">
            Available Credits On Hand
          </div>
          <div className="text-3xl font-bold text-white font-mono mb-4">
            {(activeCharacter?.credits || 0).toLocaleString()} ‡
          </div>

          <div className="flex flex-col gap-3">
            <input 
              type="number" 
              value={amount} 
              onChange={e => setAmount(e.target.value)}
              placeholder="Amount in credits..."
              className="w-full bg-[#0b141e] border border-[var(--color-border)] p-2.5 text-white focus:border-[var(--color-primary)] outline-none font-mono text-xs"
            />
            
            <div className="flex gap-3">
              <button 
                onClick={() => handleTransaction('deposit')}
                disabled={actionLoading || !amount}
                className="flex-1 bg-[var(--color-primary)]/15 text-[var(--color-primary)] border border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)] hover:text-[var(--color-bg-deep)] p-2.5 uppercase tracking-widest text-xs font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ArrowDownToLine size={14} /> Deposit
              </button>
              <button 
                onClick={() => handleTransaction('withdraw')}
                disabled={actionLoading || !amount}
                className="flex-1 bg-white/5 text-white border border-white/15 hover:bg-white hover:text-black p-2.5 uppercase tracking-widest text-xs font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ArrowUpFromLine size={14} /> Withdraw
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* SECTION 2: GALACTIC LOAN SERVICES & HARD PRISON WARNING */}
      <div className="glass-panel border-2 border-[var(--color-border)] p-6 space-y-6">
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4">
          <div>
            <h2 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
              <Coins className="text-[#fcd34d]" size={20} /> Galactic Credit Lines & Loans
            </h2>
            <p className="text-xs text-[var(--color-primary-muted)] opacity-80 uppercase tracking-wider mt-0.5">
              Acquire liquidity for starships, armaments, and trade ventures.
            </p>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-mono uppercase">
            <AlertTriangle size={12} /> Strict Repayment Due Dates Enforced
          </div>
        </div>

        {/* STERN HARD PRISON WARNING CALLOUT */}
        <div className="p-4 border-l-4 border-amber-500 bg-amber-950/20 text-amber-200/90 text-xs leading-relaxed space-y-1 font-sans">
          <div className="font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5 text-xs">
            <AlertTriangle size={14} /> Imperial & Underworld Debt Enforcement Notice
          </div>
          <p>
            The InterGalactic Banking Clan coordinates directly with Imperial Wardens and Bounty Hunter Guilds. <strong>Defaulting on loans will result in immediate criminal bounty declaration and HARD PRISON SENTENCING at Vortex Maw or Oovo IV Detention Blocks</strong>. Inmates are locked down from all galactic commerce until debts are resolved.
          </p>
        </div>

        {/* ACTIVE LOAN DASHBOARD OR LOAN OFFERINGS */}
        {currentLoan ? (
          <div className="p-5 border-2 border-[#fcd34d]/60 bg-[var(--color-bg-deep)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#fcd34d]">Active Financial Obligation</span>
                <h3 className="text-base font-black text-white uppercase tracking-wider mt-0.5">
                  {currentLoan.lender}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--color-primary-muted)]">Remaining Due</span>
                <div className="text-2xl font-black text-[#fcd34d] font-mono">
                  {remainingDebt.toLocaleString()} ‡
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-[var(--color-border)]">
              <div className="p-2.5 bg-[var(--color-bg-main)] border border-[var(--color-border)]">
                <div className="text-[9px] uppercase tracking-wider text-[var(--color-primary-muted)] opacity-70">Principal</div>
                <div className="font-mono font-bold text-white mt-0.5">{currentLoan.amount.toLocaleString()} ‡</div>
              </div>
              <div className="p-2.5 bg-[var(--color-bg-main)] border border-[var(--color-border)]">
                <div className="text-[9px] uppercase tracking-wider text-[var(--color-primary-muted)] opacity-70">Total With Interest</div>
                <div className="font-mono font-bold text-white mt-0.5">{currentLoan.totalDue.toLocaleString()} ‡</div>
              </div>
              <div className="p-2.5 bg-[var(--color-bg-main)] border border-[var(--color-border)]">
                <div className="text-[9px] uppercase tracking-wider text-[var(--color-primary-muted)] opacity-70">Paid So Far</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">{(currentLoan.paidAmount || 0).toLocaleString()} ‡</div>
              </div>
              <div className="p-2.5 bg-[var(--color-bg-main)] border border-[var(--color-border)]">
                <div className="text-[9px] uppercase tracking-wider text-[var(--color-primary-muted)] opacity-70">Status / Deadline</div>
                <div className={`font-mono font-bold mt-0.5 ${isLoanOverdue ? 'text-red-400 animate-pulse' : 'text-cyan-400'}`}>
                  {isLoanOverdue ? '⚠️ OVERDUE (CRIME)' : `${Math.ceil((currentLoan.dueDate - Date.now()) / (1000 * 60 * 60 * 24))} Days Left`}
                </div>
              </div>
            </div>

            {/* Repayment Controls */}
            <div className="pt-3 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full flex gap-2">
                <input 
                  type="number"
                  value={repayAmount}
                  onChange={e => setRepayAmount(e.target.value)}
                  placeholder={`Custom amount (up to ${remainingDebt.toLocaleString()} ‡)...`}
                  className="flex-1 bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-xs font-mono focus:outline-none focus:border-[var(--color-primary)]"
                />
                <button
                  onClick={() => handleRepayLoan(false)}
                  disabled={actionLoading || !repayAmount}
                  className="px-4 py-2 bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)] hover:text-black text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                >
                  Pay Partial
                </button>
              </div>

              <button
                onClick={() => handleRepayLoan(true)}
                disabled={actionLoading || (activeCharacter?.credits || 0) < remainingDebt}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#fcd34d] text-black font-black text-xs uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 size={14} /> Pay Off Full ({remainingDebt.toLocaleString()} ‡)
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LOAN_PACKAGES.map(pkg => {
              const totalDue = Math.round(pkg.amount * (1 + pkg.interestRate));
              return (
                <div 
                  key={pkg.id}
                  className="p-5 border border-[var(--color-border)] bg-[var(--color-bg-main)] flex flex-col justify-between space-y-4 hover:border-[#fcd34d]/60 transition-colors group"
                >
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-[#fcd34d]">
                      {pkg.termDays}-Day Term • {(pkg.interestRate * 100).toFixed(0)}% Interest
                    </div>
                    <div className="text-sm font-bold text-white uppercase group-hover:text-[#fcd34d] transition-colors">
                      {pkg.name}
                    </div>
                    <div className="text-2xl font-black text-white font-mono">
                      {pkg.amount.toLocaleString()} ‡
                    </div>
                    <div className="text-[10px] text-[var(--color-primary-muted)] opacity-70 leading-snug">
                      Repay Total: <strong>{totalDue.toLocaleString()} ‡</strong> ({pkg.lender})
                    </div>
                  </div>

                  <button
                    onClick={() => handleTakeLoan(pkg)}
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-[#fcd34d]/15 text-[#fcd34d] border border-[#fcd34d]/40 hover:bg-[#fcd34d] hover:text-black font-black text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Coins size={14} /> Apply for Loan
                  </button>
                </div>
              );
            })}
          </div>
        )}

      </div>
      
      {/* Security Footer Notice */}
      <div className="glass-panel border border-[var(--color-border)] p-5 text-[11px] leading-relaxed text-[var(--color-primary-muted)] opacity-80 space-y-1">
        <strong className="text-white">Galactic Banking Treaty:</strong> Credits in Muunilinst secured accounts are guaranteed under Section 9 of the Ruusan Financial Accords. Credits on hand are uninsured against Outer Rim pirate raids.
      </div>
    </div>
  );
}
