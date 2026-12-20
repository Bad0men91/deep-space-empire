import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { playHyperspace, playAlert } from '../lib/audio';
import { AlertTriangle, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const triggerAlert = (message: string, type: 'warning' | 'transmission' = 'warning') => {
  window.dispatchEvent(new CustomEvent('holonet-alert', { detail: { message, type } }));
};

export default function EffectsManager() {
  const location = useLocation();
  const [isJumping, setIsJumping] = useState(false);
  const [alertState, setAlertState] = useState<{message: string, type: string} | null>(null);

  // Hyperspace Jump Effect on Route Change
  useEffect(() => {
    // Don't trigger on initial load or hash changes
    if (location.pathname !== '/') {
      setIsJumping(true);
      playHyperspace();
      const timer = setTimeout(() => setIsJumping(false), 500);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  // Alert System
  useEffect(() => {
    const handleAlert = (e: Event) => {
      const customEvent = e as CustomEvent;
      setAlertState(customEvent.detail);
      playAlert();
      setTimeout(() => {
        playAlert();
      }, 500);
    };

    window.addEventListener('holonet-alert', handleAlert);
    return () => window.removeEventListener('holonet-alert', handleAlert);
  }, []);

  return (
    <>
      {/* Hyperspace Transition Overlay */}
      <AnimatePresence>
        {isJumping && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-black"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] animate-[zoom_0.5s_ease-in]" style={{ opacity: 0.8 }} />
            <div className="w-full h-1 bg-[#22d3ee] shadow-[0_0_50px_10px_#22d3ee] animate-[stretch_0.5s_ease-in]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Red Alert Overlay */}
      <AnimatePresence>
        {alertState && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="absolute inset-0 border-[8px] border-red-600 animate-pulse bg-red-900/20" />
            
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-black/90 border border-red-500 p-8 max-w-lg w-full mx-4 shadow-[0_0_50px_rgba(239,68,68,0.5)] pointer-events-auto relative"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />
              
              <div className="flex items-center justify-center gap-4 text-red-500 mb-6 animate-pulse">
                {alertState.type === 'transmission' ? <Radio size={32} /> : <AlertTriangle size={32} />}
                <h2 className="text-2xl font-black tracking-widest uppercase">
                  {alertState.type === 'transmission' ? 'Incoming Transmission' : 'Warning'}
                </h2>
              </div>
              
              <p className="text-white text-center font-mono text-lg mb-8 uppercase">
                {alertState.message}
              </p>
              
              <button 
                onClick={() => setAlertState(null)}
                className="w-full bg-red-600 text-white font-bold uppercase tracking-widest py-4 hover:bg-red-500 transition-colors"
              >
                Acknowledge
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
