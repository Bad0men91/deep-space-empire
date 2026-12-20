import React from 'react';
import {
  Crosshair,
  Shield,
  Sparkles,
  Bot,
  Ship,
  Car,
  Home,
  Fuel,
  Wrench,
  Users,
  Utensils,
  PawPrint,
  Package,
  Sword,
  Cpu,
} from 'lucide-react';

interface ItemImageProps {
  itemId?: string;
  name: string;
  category?: string;
  imageUrl?: string;
  collectionName?: string;
  className?: string;
}

function getCategoryVisual(category: string, name: string) {
  const cat = (category || '').toLowerCase();
  const title = (name || '').toLowerCase();

  if (cat.includes('saber') || title.includes('saber') || title.includes('kyber')) {
    return { Icon: Sword, code: 'SBR', accent: 'text-sky-400', tint: 'from-sky-500/15 to-slate-950' };
  }
  if (cat.includes('weapon') || title.includes('blaster') || title.includes('rifle') || title.includes('pistol')) {
    return { Icon: Crosshair, code: 'WPN', accent: 'text-rose-400', tint: 'from-rose-500/15 to-slate-950' };
  }
  if (cat.includes('ship part') || cat.includes('part') || title.includes('hyperdrive') || title.includes('reactor')) {
    return { Icon: Cpu, code: 'MOD', accent: 'text-amber-400', tint: 'from-amber-500/15 to-slate-950' };
  }
  if (cat.includes('ship') || title.includes('freighter') || title.includes('starfighter') || title.includes('cruiser')) {
    return { Icon: Ship, code: 'SHP', accent: 'text-cyan-400', tint: 'from-cyan-500/15 to-slate-950' };
  }
  if (cat.includes('vehicle') || title.includes('hover-skiff') || title.includes('swoop')) {
    return { Icon: Car, code: 'VHC', accent: 'text-orange-400', tint: 'from-orange-500/15 to-slate-950' };
  }
  if (cat.includes('droid') || title.includes('droid') || title.includes('nav-synth')) {
    return { Icon: Bot, code: 'DRD', accent: 'text-indigo-400', tint: 'from-indigo-500/15 to-slate-950' };
  }
  if (cat.includes('estate') || cat.includes('property') || cat.includes('stronghold')) {
    return { Icon: Home, code: 'EST', accent: 'text-emerald-400', tint: 'from-emerald-500/15 to-slate-950' };
  }
  if (cat.includes('fuel') || title.includes('hyperflux') || title.includes('fuel')) {
    return { Icon: Fuel, code: 'FUL', accent: 'text-yellow-400', tint: 'from-yellow-500/15 to-slate-950' };
  }
  if (cat.includes('crew') || cat.includes('mercenar')) {
    return { Icon: Users, code: 'CRW', accent: 'text-violet-400', tint: 'from-violet-500/15 to-slate-950' };
  }
  if (cat.includes('provision') || cat.includes('ration')) {
    return { Icon: Utensils, code: 'PRV', accent: 'text-lime-400', tint: 'from-lime-500/15 to-slate-950' };
  }
  if (cat.includes('beast') || cat.includes('creature')) {
    return { Icon: PawPrint, code: 'BST', accent: 'text-amber-300', tint: 'from-amber-500/15 to-slate-950' };
  }
  if (cat.includes('armor') || title.includes('beskar') || title.includes('shield')) {
    return { Icon: Shield, code: 'ARM', accent: 'text-slate-200', tint: 'from-slate-400/15 to-slate-950' };
  }
  if (cat.includes('artifact') || cat.includes('holocron')) {
    return { Icon: Sparkles, code: 'ARC', accent: 'text-purple-400', tint: 'from-purple-500/15 to-slate-950' };
  }
  if (cat.includes('tool') || cat.includes('kit')) {
    return { Icon: Wrench, code: 'EQP', accent: 'text-teal-400', tint: 'from-teal-500/15 to-slate-950' };
  }
  return { Icon: Package, code: 'ITM', accent: 'text-[var(--color-primary)]', tint: 'from-[var(--color-primary)]/15 to-slate-950' };
}

/**
 * Compact AAA Console Tactical Emblem replacing all AI-generated and stock item imagery.
 */
export default function ItemImage({ name, category = '', className = '' }: ItemImageProps) {
  const { Icon, code, accent, tint } = getCategoryVisual(category, name);
  const initials = (name || 'IT')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${tint} border border-white/10 select-none ${className}`}
      aria-label={name}
      title={name}
    >
      {/* Subtle architectural schematic grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      />
      {/* Corner brackets */}
      <span className="absolute top-1 left-1 w-2 h-2 border-t border-l border-white/25 pointer-events-none" />
      <span className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-white/25 pointer-events-none" />

      <Icon className={`w-6 h-6 ${accent} relative z-10`} strokeWidth={1.75} />
      <span className="relative z-10 mt-1 text-[9px] font-mono font-semibold tracking-widest text-slate-400">
        {code} · {initials}
      </span>
    </div>
  );
}
