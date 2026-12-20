import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCharacter } from './CharacterContext';
import { useSettings } from './SettingsContext';
import { getCategoriesForUser, findCategoryByPath, ConsoleNavCategory } from '../data/consoleNav';
import { safeLocalGet, safeLocalSet } from '../lib/storage';

export type ControllerScheme = 'xbox' | 'playstation' | 'keyboard';
export type GlyphPreference = 'auto' | ControllerScheme;
export type Direction = 'up' | 'down' | 'left' | 'right';

interface GamepadContextType {
  connected: boolean;
  gamepadName: string;
  activeScheme: ControllerScheme;
  glyphPreference: GlyphPreference;
  setGlyphPreference: (pref: GlyphPreference) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
  settingsOpen: boolean;
  setSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  categories: ConsoleNavCategory[];
  activeCategory: ConsoleNavCategory;
  switchCategory: (delta: number) => void;
  switchSubTab: (delta: number) => void;
  cycleCharacter: () => void;
  moveFocus: (dir: Direction) => void;
  triggerBack: () => void;
  focusedElementLabel: string;
}

const GamepadContext = createContext<GamepadContextType | undefined>(undefined);

const FOCUSABLE_SELECTOR = [
  'a[href]:not([disabled]):not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
  '[data-console-focusable="true"]',
].join(',');

function detectControllerBrand(id: string): ControllerScheme {
  const lower = (id || '').toLowerCase();
  if (
    lower.includes('playstation') ||
    lower.includes('dualshock') ||
    lower.includes('dualsense') ||
    lower.includes('sony') ||
    lower.includes('054c')
  ) {
    return 'playstation';
  }
  return 'xbox';
}

function isElementVisible(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function isTypingInField(): boolean {
  const active = document.activeElement as HTMLElement | null;
  if (!active) return false;
  const tag = active.tagName.toLowerCase();
  if (tag === 'input') {
    const type = (active as HTMLInputElement).type?.toLowerCase();
    return !['button', 'submit', 'reset', 'checkbox', 'radio'].includes(type);
  }
  return tag === 'textarea' || tag === 'select' || active.isContentEditable;
}

function getActiveScopeRoot(): HTMLElement {
  // If a modal overlay is open, scope spatial navigation to the topmost modal
  const modals = Array.from(document.querySelectorAll<HTMLElement>('[data-console-modal="true"], [role="dialog"]')).filter(isElementVisible);
  if (modals.length > 0) {
    return modals[modals.length - 1];
  }
  return document.body;
}

function getFocusableElements(): HTMLElement[] {
  const root = getActiveScopeRoot();
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isElementVisible);
}

function findNextSpatialElement(current: HTMLElement | null, candidates: HTMLElement[], dir: Direction): HTMLElement | null {
  if (candidates.length === 0) return null;
  if (!current || !candidates.includes(current)) {
    return candidates[0];
  }

  const curRect = current.getBoundingClientRect();
  const curCx = curRect.left + curRect.width / 2;
  const curCy = curRect.top + curRect.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const el of candidates) {
    if (el === current) continue;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;

    const dx = cx - curCx;
    const dy = cy - curCy;

    let primary = 0;
    let secondary = 0;

    if (dir === 'right') {
      if (dx <= 6) continue;
      primary = dx;
      secondary = Math.abs(dy);
    } else if (dir === 'left') {
      if (dx >= -6) continue;
      primary = -dx;
      secondary = Math.abs(dy);
    } else if (dir === 'down') {
      if (dy <= 6) continue;
      primary = dy;
      secondary = Math.abs(dx);
    } else if (dir === 'up') {
      if (dy >= -6) continue;
      primary = -dy;
      secondary = Math.abs(dx);
    }

    // Weight secondary axis heavily so navigation stays aligned in rows/columns like a console grid
    const score = primary + secondary * 2.6;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }

  // Wrap fallback for seamless console looping
  if (!best && candidates.length > 1) {
    const idx = candidates.indexOf(current);
    if (dir === 'right' || dir === 'down') {
      return candidates[(idx + 1) % candidates.length];
    }
    return candidates[(idx - 1 + candidates.length) % candidates.length];
  }

  return best;
}

export function GamepadProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { characters, activeCharacter, setActiveCharacterId } = useCharacter();
  const { playSound } = useSettings();

  const [connected, setConnected] = useState(false);
  const [gamepadName, setGamepadName] = useState('');
  const [detectedScheme, setDetectedScheme] = useState<ControllerScheme>('keyboard');
  const [glyphPreference, setGlyphPreferenceState] = useState<GlyphPreference>(() => {
    return (safeLocalGet('starwars-glyph-pref') as GlyphPreference) || 'auto';
  });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [focusedElementLabel, setFocusedElementLabel] = useState('');

  const categories = getCategoriesForUser(isAdmin);
  const activeCategory = findCategoryByPath(location.pathname, categories);

  const setGlyphPreference = useCallback((pref: GlyphPreference) => {
    setGlyphPreferenceState(pref);
    safeLocalSet('starwars-glyph-pref', pref);
  }, []);

  const activeScheme: ControllerScheme = glyphPreference === 'auto' ? detectedScheme : glyphPreference;

  const focusElement = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    document.querySelectorAll('.console-focus-active').forEach((node) => {
      node.classList.remove('console-focus-active');
    });
    el.classList.add('console-focus-active');
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    const label = el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent?.trim().slice(0, 32) || '';
    setFocusedElementLabel(label);
  }, []);

  const moveFocus = useCallback((dir: Direction) => {
    const candidates = getFocusableElements();
    const current = document.activeElement as HTMLElement | null;
    const next = findNextSpatialElement(current, candidates, dir);
    if (next) {
      focusElement(next);
      playSound('click');
    }
  }, [focusElement, playSound]);

  const switchCategory = useCallback((delta: number) => {
    const idx = categories.findIndex((c) => c.id === activeCategory.id);
    const nextIdx = (idx + delta + categories.length) % categories.length;
    const targetCat = categories[nextIdx];
    if (targetCat && targetCat.items[0]) {
      setCommandPaletteOpen(false);
      navigate(targetCat.items[0].path);
      playSound('beep');
    }
  }, [categories, activeCategory, navigate, playSound]);

  const switchSubTab = useCallback((delta: number) => {
    const items = activeCategory.items;
    if (items.length <= 1) return;
    const curIdx = Math.max(
      0,
      items.findIndex((item) => location.pathname === item.path || location.pathname.startsWith(item.path + '/'))
    );
    const nextIdx = (curIdx + delta + items.length) % items.length;
    setCommandPaletteOpen(false);
    navigate(items[nextIdx].path);
    playSound('click');
  }, [activeCategory, location.pathname, navigate, playSound]);

  const cycleCharacter = useCallback(() => {
    if (!characters || characters.length <= 1) return;
    const idx = characters.findIndex((c) => c.id === activeCharacter?.id);
    const next = characters[(idx + 1) % characters.length];
    if (next) {
      setActiveCharacterId(next.id);
      playSound('chime');
    }
  }, [characters, activeCharacter, setActiveCharacterId, playSound]);

  const triggerBack = useCallback(() => {
    if (commandPaletteOpen) {
      setCommandPaletteOpen(false);
      playSound('click');
      return;
    }
    if (settingsOpen) {
      setSettingsOpen(false);
      playSound('click');
      return;
    }
    // Check if any visible modal has a close button
    const modalClose = document.querySelector<HTMLElement>('[data-console-modal="true"] [data-console-close="true"], [role="dialog"] button[title="Close"], [role="dialog"] button[title="Dismiss"]');
    if (modalClose && isElementVisible(modalClose)) {
      modalClose.click();
      playSound('click');
      return;
    }
    if (isTypingInField()) {
      (document.activeElement as HTMLElement)?.blur();
      playSound('click');
      return;
    }
    if (location.pathname !== '/dashboard') {
      navigate(-1);
      playSound('click');
    }
  }, [commandPaletteOpen, settingsOpen, location.pathname, navigate, playSound]);

  const activateFocused = useCallback(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active || active === document.body) {
      const first = getFocusableElements()[0];
      if (first) focusElement(first);
      return;
    }
    playSound('beep');
    active.click();
  }, [focusElement, playSound]);

  // Keep latest callbacks in refs for RAF loop without re-subscribing
  const handlersRef = useRef({
    moveFocus,
    switchCategory,
    switchSubTab,
    cycleCharacter,
    triggerBack,
    activateFocused,
    setCommandPaletteOpen,
    setSettingsOpen,
    navigate,
    playSound,
  });

  useEffect(() => {
    handlersRef.current = {
      moveFocus,
      switchCategory,
      switchSubTab,
      cycleCharacter,
      triggerBack,
      activateFocused,
      setCommandPaletteOpen,
      setSettingsOpen,
      navigate,
      playSound,
    };
  }, [moveFocus, switchCategory, switchSubTab, cycleCharacter, triggerBack, activateFocused, navigate, playSound]);

  // Remove console reticle when mouse clicks directly
  useEffect(() => {
    const onPointerDown = () => {
      document.querySelectorAll('.console-focus-active').forEach((n) => n.classList.remove('console-focus-active'));
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  // Keyboard spatial navigation & console shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const h = handlersRef.current;

      // Global shortcut: Ctrl/Cmd+K or F1 toggles Command Palette
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || e.key === 'F1') {
        e.preventDefault();
        h.setCommandPaletteOpen((prev) => !prev);
        h.playSound('holo');
        return;
      }

      if (e.key === 'Escape') {
        if (isTypingInField()) {
          (document.activeElement as HTMLElement)?.blur();
          return;
        }
        e.preventDefault();
        h.triggerBack();
        return;
      }

      // Skip navigation shortcuts while user is typing in text inputs
      if (isTypingInField() || e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          h.moveFocus('up');
          break;
        case 'ArrowDown':
          e.preventDefault();
          h.moveFocus('down');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          h.moveFocus('left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          h.moveFocus('right');
          break;
        case '[':
        case 'q':
        case 'Q':
          e.preventDefault();
          h.switchCategory(-1);
          break;
        case ']':
        case 'e':
        case 'E':
          e.preventDefault();
          h.switchCategory(1);
          break;
        case ',':
          e.preventDefault();
          h.switchSubTab(-1);
          break;
        case '.':
          e.preventDefault();
          h.switchSubTab(1);
          break;
        case 'y':
        case 'Y':
          e.preventDefault();
          h.setCommandPaletteOpen((prev) => !prev);
          h.playSound('holo');
          break;
        case 'x':
        case 'X':
          e.preventDefault();
          h.cycleCharacter();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // W3C Gamepad API connection listeners + polling loop
  useEffect(() => {
    const syncConnected = () => {
      const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
      if (pads.length > 0 && pads[0]) {
        setConnected(true);
        setGamepadName(pads[0].id);
        setDetectedScheme(detectControllerBrand(pads[0].id));
      } else {
        setConnected(false);
        setGamepadName('');
        setDetectedScheme('keyboard');
      }
    };

    window.addEventListener('gamepadconnected', syncConnected);
    window.addEventListener('gamepaddisconnected', syncConnected);
    syncConnected();

    const prevButtons: Record<number, boolean> = {};
    const dirHoldTimers: Record<Direction, { active: boolean; nextFire: number }> = {
      up: { active: false, nextFire: 0 },
      down: { active: false, nextFire: 0 },
      left: { active: false, nextFire: 0 },
      right: { active: false, nextFire: 0 },
    };

    let rafId = 0;

    const poll = (now: number) => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let pad: Gamepad | null = null;
      for (let i = 0; i < pads.length; i++) {
        if (pads[i]) {
          pad = pads[i];
          break;
        }
      }

      if (pad) {
        const h = handlersRef.current;
        const pressed = (idx: number) => Boolean(pad!.buttons[idx]?.pressed);
        const justPressed = (idx: number) => {
          const isNow = pressed(idx);
          const was = Boolean(prevButtons[idx]);
          prevButtons[idx] = isNow;
          return isNow && !was;
        };

        // Face & Shoulder buttons
        if (justPressed(0)) h.activateFocused(); // A / Cross
        if (justPressed(1)) h.triggerBack(); // B / Circle
        if (justPressed(2)) h.cycleCharacter(); // X / Square
        if (justPressed(3)) {
          h.setCommandPaletteOpen((prev) => !prev); // Y / Triangle
          h.playSound('holo');
        }
        if (justPressed(4)) h.switchCategory(-1); // LB / L1
        if (justPressed(5)) h.switchCategory(1); // RB / R1
        if (justPressed(6)) h.switchSubTab(-1); // LT / L2
        if (justPressed(7)) h.switchSubTab(1); // RT / R2
        if (justPressed(8)) {
          h.setCommandPaletteOpen(false);
          h.navigate('/dashboard'); // Select / Share -> Home Roster
          h.playSound('beep');
        }
        if (justPressed(9)) {
          h.setSettingsOpen((prev) => !prev); // Start / Options -> Settings
          h.playSound('holo');
        }

        // D-Pad + Left Analog Stick directional navigation
        const lx = pad.axes[0] || 0;
        const ly = pad.axes[1] || 0;
        const DEADZONE = 0.42;

        const dirStates: Record<Direction, boolean> = {
          up: pressed(12) || ly < -DEADZONE,
          down: pressed(13) || ly > DEADZONE,
          left: pressed(14) || lx < -DEADZONE,
          right: pressed(15) || lx > DEADZONE,
        };

        (Object.keys(dirStates) as Direction[]).forEach((dir) => {
          const isDown = dirStates[dir];
          const state = dirHoldTimers[dir];
          if (isDown) {
            if (!state.active) {
              state.active = true;
              state.nextFire = now + 320;
              h.moveFocus(dir);
            } else if (now >= state.nextFire) {
              state.nextFire = now + 105;
              h.moveFocus(dir);
            }
          } else {
            state.active = false;
          }
        });

        // Right Analog Stick smooth scroll
        const ry = pad.axes[3] || 0;
        if (Math.abs(ry) > 0.28) {
          const scrollDelta = ry * 18;
          const modal = document.querySelector<HTMLElement>('[data-console-modal="true"] .overflow-y-auto, [role="dialog"] .overflow-y-auto');
          if (modal && isElementVisible(modal)) {
            modal.scrollTop += scrollDelta;
          } else {
            window.scrollBy({ top: scrollDelta, behavior: 'auto' });
          }
        }
      }

      rafId = requestAnimationFrame(poll);
    };

    rafId = requestAnimationFrame(poll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', syncConnected);
      window.removeEventListener('gamepaddisconnected', syncConnected);
    };
  }, []);

  return (
    <GamepadContext.Provider
      value={{
        connected,
        gamepadName,
        activeScheme,
        glyphPreference,
        setGlyphPreference,
        commandPaletteOpen,
        setCommandPaletteOpen,
        settingsOpen,
        setSettingsOpen,
        isAdmin,
        setIsAdmin,
        categories,
        activeCategory,
        switchCategory,
        switchSubTab,
        cycleCharacter,
        moveFocus,
        triggerBack,
        focusedElementLabel,
      }}
    >
      {children}
    </GamepadContext.Provider>
  );
}

export function useGamepad() {
  const ctx = useContext(GamepadContext);
  if (!ctx) throw new Error('useGamepad must be used inside GamepadProvider');
  return ctx;
}
