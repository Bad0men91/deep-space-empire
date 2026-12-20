import React from 'react';
import { Gamepad2, Keyboard } from 'lucide-react';
import { useGamepad, ControllerScheme, GlyphPreference } from '../contexts/GamepadContext';

type ButtonRole = 'confirm' | 'back' | 'character' | 'menu' | 'lb' | 'rb' | 'lt' | 'rt' | 'dpad';

const GLYPHS: Record<ControllerScheme, Record<ButtonRole, { text: string; color: string }>> = {
  xbox: {
    confirm: { text: 'A', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50' },
    back: { text: 'B', color: 'bg-rose-500/20 text-rose-300 border-rose-400/50' },
    character: { text: 'X', color: 'bg-sky-500/20 text-sky-300 border-sky-400/50' },
    menu: { text: 'Y', color: 'bg-amber-500/20 text-amber-300 border-amber-400/50' },
    lb: { text: 'LB', color: 'bg-white/10 text-slate-200 border-white/25' },
    rb: { text: 'RB', color: 'bg-white/10 text-slate-200 border-white/25' },
    lt: { text: 'LT', color: 'bg-white/10 text-slate-300 border-white/20' },
    rt: { text: 'RT', color: 'bg-white/10 text-slate-300 border-white/20' },
    dpad: { text: 'D-PAD', color: 'bg-white/10 text-slate-300 border-white/20' },
  },
  playstation: {
    confirm: { text: '✕', color: 'bg-sky-500/20 text-sky-300 border-sky-400/50' },
    back: { text: '○', color: 'bg-rose-500/20 text-rose-300 border-rose-400/50' },
    character: { text: '□', color: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/50' },
    menu: { text: '△', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50' },
    lb: { text: 'L1', color: 'bg-white/10 text-slate-200 border-white/25' },
    rb: { text: 'R1', color: 'bg-white/10 text-slate-200 border-white/25' },
    lt: { text: 'L2', color: 'bg-white/10 text-slate-300 border-white/20' },
    rt: { text: 'R2', color: 'bg-white/10 text-slate-300 border-white/20' },
    dpad: { text: 'D-PAD', color: 'bg-white/10 text-slate-300 border-white/20' },
  },
  keyboard: {
    confirm: { text: 'ENTER', color: 'bg-white/10 text-white border-white/25' },
    back: { text: 'ESC', color: 'bg-white/10 text-slate-200 border-white/25' },
    character: { text: 'X', color: 'bg-white/10 text-slate-200 border-white/25' },
    menu: { text: 'Y', color: 'bg-[var(--color-primary)]/20 text-[var(--color-primary)] border-[var(--color-primary)]/50' },
    lb: { text: 'Q', color: 'bg-white/10 text-slate-200 border-white/25' },
    rb: { text: 'E', color: 'bg-white/10 text-slate-200 border-white/25' },
    lt: { text: ',', color: 'bg-white/10 text-slate-300 border-white/20' },
    rt: { text: '.', color: 'bg-white/10 text-slate-300 border-white/20' },
    dpad: { text: 'ARROWS', color: 'bg-white/10 text-slate-300 border-white/20' },
  },
};

export function ConsoleGlyph({ role, compact = false }: { role: ButtonRole; compact?: boolean }) {
  const { activeScheme } = useGamepad();
  const g = GLYPHS[activeScheme][role];
  return (
    <span
      className={`inline-flex items-center justify-center font-mono font-bold border leading-none select-none shrink-0 ${g.color} ${
        compact ? 'text-[9px] px-1.5 py-0.5 rounded-[2px]' : 'text-[10px] px-1.5 py-0.5 rounded-[3px]'
      }`}
    >
      {g.text}
    </span>
  );
}

export default function ControllerHudBar() {
  const {
    connected,
    activeScheme,
    glyphPreference,
    setGlyphPreference,
    setCommandPaletteOpen,
    cycleCharacter,
    triggerBack,
    switchCategory,
  } = useGamepad();

  const cycleGlyphMode = () => {
    const order: GlyphPreference[] = ['auto', 'xbox', 'playstation', 'keyboard'];
    const next = order[(order.indexOf(glyphPreference) + 1) % order.length];
    setGlyphPreference(next);
  };

  return (
    <footer
      aria-label="Controller action bar"
      className="fixed bottom-0 inset-x-0 z-40 h-9 bg-[#070a0f]/95 border-t border-white/10 backdrop-blur-md px-3 sm:px-5 flex items-center justify-between gap-4 text-[11px] text-slate-300 select-none"
    >
      {/* Left: Active input / controller indicator */}
      <button
        type="button"
        onClick={cycleGlyphMode}
        tabIndex={-1}
        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
        title="Click to switch button prompt glyphs (Auto / Xbox / PlayStation / Keyboard)"
      >
        {connected || activeScheme !== 'keyboard' ? (
          <Gamepad2 size={14} className={connected ? 'text-emerald-400' : 'text-[var(--color-primary)]'} />
        ) : (
          <Keyboard size={14} className="text-slate-400" />
        )}
        <span className="font-mono text-[10px] tracking-wider uppercase">
          {connected ? `${activeScheme} controller` : glyphPreference === 'auto' ? 'Keyboard / Pad Ready' : `${activeScheme} Prompts`}
        </span>
      </button>

      {/* Center/Right: Interactive AAA Console Prompts */}
      <div className="flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar">
        <button
          type="button"
          tabIndex={-1}
          onClick={() => switchCategory(1)}
          className="hidden md:flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ConsoleGlyph role="lb" compact />
          <ConsoleGlyph role="rb" compact />
          <span className="text-slate-400">Category</span>
        </button>

        <div className="hidden lg:flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <ConsoleGlyph role="dpad" compact />
          <span className="text-slate-400">Navigate</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <ConsoleGlyph role="confirm" compact />
          <span className="text-slate-400">Select</span>
        </div>

        <button
          type="button"
          tabIndex={-1}
          onClick={triggerBack}
          className="flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ConsoleGlyph role="back" compact />
          <span className="text-slate-400">Back</span>
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={cycleCharacter}
          className="hidden sm:flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ConsoleGlyph role="character" compact />
          <span className="text-slate-400">Swap Character</span>
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={() => setCommandPaletteOpen((prev) => !prev)}
          className="flex items-center gap-1.5 text-white hover:text-[var(--color-primary)] transition-colors whitespace-nowrap shrink-0 font-medium"
        >
          <ConsoleGlyph role="menu" compact />
          <span>Quick Menu</span>
        </button>
      </div>
    </footer>
  );
}
