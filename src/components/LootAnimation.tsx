import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package, Sparkles } from 'lucide-react';
import ItemImage from './ItemImage';

interface LootAnimationProps {
  item: {
    id: string;
    name: string;
    category: string;
    imageUrl?: string;
  } | null;
  onComplete: () => void;
}

export default function LootAnimation({ item, onComplete }: LootAnimationProps) {
  useEffect(() => {
    if (item) {
      const timer = setTimeout(() => {
        onComplete();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [item, onComplete]);

  if (!item) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        onClick={onComplete}
      >
        <div className="relative flex flex-col items-center">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", damping: 12, stiffness: 100 }}
            className="w-48 h-48 sm:w-64 sm:h-64 border-2 border-[#fcd34d] shadow-[0_0_50px_rgba(252,211,77,0.5)] bg-[var(--color-bg-deep)] relative overflow-hidden"
          >
            {item.imageUrl ? (
              <ItemImage 
                itemId={item.id} 
                name={item.name} 
                category={item.category || 'item'} 
                imageUrl={item.imageUrl || ''} 
                collectionName="store_items" 
                className="w-full h-full object-cover" 
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#fcd34d] opacity-50">
                <Package size={64} />
              </div>
            )}
            <motion.div 
              animate={{ opacity: [0, 1, 0], scale: [1, 1.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-gradient-to-t from-[#fcd34d]/20 to-transparent pointer-events-none"
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-center"
          >
            <div className="flex items-center justify-center gap-2 text-[#fcd34d] mb-2">
              <Sparkles size={16} />
              <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Item Acquired</span>
              <Sparkles size={16} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-widest">{item.name}</h2>
            <div className="mt-2 text-[var(--color-primary-muted)] text-[10px] uppercase tracking-widest">{item.category}</div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
