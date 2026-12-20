import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coins, TrendingUp, TrendingDown } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';

interface CreditTickerProps {
  credits: number;
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function CreditTicker({ 
  credits, 
  className = '', 
  showLabel = true,
  size = 'md' 
}: CreditTickerProps) {
  const [displayValue, setDisplayValue] = useState(credits);
  const [delta, setDelta] = useState<number | null>(null);
  const [deltaKey, setDeltaKey] = useState(0);
  const [pulseType, setPulseType] = useState<'gain' | 'spend' | null>(null);
  
  const prevCreditsRef = useRef(credits);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const prev = prevCreditsRef.current;
    if (prev !== credits) {
      const diff = credits - prev;
      setDelta(diff);
      setDeltaKey(k => k + 1);
      
      if (diff > 0) {
        setPulseType('gain');
        try { playTerminalSfx('reward'); } catch {}
      } else {
        setPulseType('spend');
        try { playTerminalSfx('click'); } catch {}
      }

      // Smooth count-up / count-down interpolation over 750ms
      const duration = 750;
      const startTime = performance.now();
      const startValue = prev;
      const targetValue = credits;

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentCount = Math.round(startValue + (targetValue - startValue) * easeOut);
        
        setDisplayValue(currentCount);

        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(animate);
        } else {
          setDisplayValue(targetValue);
          setTimeout(() => {
            setPulseType(null);
            setDelta(null);
          }, 1500);
        }
      };

      animationFrameRef.current = requestAnimationFrame(animate);
      prevCreditsRef.current = credits;
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [credits]);

  const sizeClasses = {
    sm: 'text-xs md:text-sm',
    md: 'text-sm md:text-base font-bold',
    lg: 'text-lg md:text-2xl font-black'
  };

  return (
    <div className={`relative flex flex-col items-end ${className}`}>
      {showLabel && (
        <div className="flex items-center gap-1 text-[8px] md:text-[10px] uppercase opacity-70 tracking-widest text-[var(--color-primary-muted)]">
          <Coins size={10} className="text-[#fcd34d]" />
          <span>Credits Balance</span>
        </div>
      )}

      <div className="relative flex items-center gap-1.5">
        {/* Animated Main Credit Balance Ticker */}
        <motion.div
          animate={{
            scale: pulseType ? [1, 1.08, 1] : 1,
            color: pulseType === 'gain' ? '#34d399' : pulseType === 'spend' ? '#f87171' : '#fcd34d',
            textShadow: pulseType === 'gain' 
              ? '0 0 14px rgba(52, 211, 153, 0.8)' 
              : pulseType === 'spend'
              ? '0 0 14px rgba(248, 113, 113, 0.8)'
              : '0 0 8px rgba(252, 211, 77, 0.35)'
          }}
          transition={{ duration: 0.4 }}
          className={`font-mono font-black tracking-wider flex items-center select-none ${sizeClasses[size]}`}
        >
          <span>{displayValue.toLocaleString()}</span>
          <span className="ml-1 text-[#fcd34d]">‡</span>
        </motion.div>

        {/* Floating Delta Badge */}
        <AnimatePresence>
          {delta !== null && delta !== 0 && (
            <motion.div
              key={deltaKey}
              initial={{ opacity: 0, y: delta > 0 ? 8 : -8, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: delta > 0 ? -12 : 12, scale: 0.8 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`absolute -bottom-5 right-0 text-[10px] md:text-xs font-mono font-black px-1.5 py-0.2 rounded border shadow-lg flex items-center gap-0.5 whitespace-nowrap z-50 ${
                delta > 0 
                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' 
                  : 'bg-red-950/90 text-red-300 border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'
              }`}
            >
              {delta > 0 ? (
                <>
                  <TrendingUp size={10} /> +{delta.toLocaleString()} ‡
                </>
              ) : (
                <>
                  <TrendingDown size={10} /> {delta.toLocaleString()} ‡
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
