export const GALACTIC_FACTIONS = [
  'Deep Space Empire',
  'Free Star Coalition',
  'Aegis Order',
  'Obsidian Order',
  'Obsidian Dominion',
  'The Obsidian Hand',
  'Iron Vanguard',
  'Starlight Concord',
  'Voss Consortium',
  'Bounty Hunter',
  'Syndicate',
  'Independent',
] as const;

/**
 * Normalizes any faction name (including legacy saved records) into
 * Deep Space Empire canon labels for UI display and logic checks.
 */
export function formatFactionLabel(faction?: string | null): string {
  if (!faction) return 'Independent';
  const trimmed = faction.trim();
  if (!trimmed) return 'Independent';
  const lower = trimmed.toLowerCase();

  if (/j[e]di/i.test(lower)) return 'Aegis Order';
  if (/s[i]th/i.test(lower)) return 'Obsidian Order';
  if (lower === 'rebels') return 'Free Star Coalition';
  if (lower === 'mandalorian') return 'Iron Vanguard';
  if (lower === 'dark order') return 'Obsidian Dominion';

  return trimmed;
}

export function isLightOrderFaction(faction?: string | null): boolean {
  const f = formatFactionLabel(faction).toLowerCase();
  return f.includes('aegis') || f.includes('concord') || f.includes('coalition');
}

export function isDarkOrderFaction(faction?: string | null): boolean {
  const f = formatFactionLabel(faction).toLowerCase();
  return f.includes('obsidian') || f.includes('dark order');
}
