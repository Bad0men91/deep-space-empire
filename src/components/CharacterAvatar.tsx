import React, { useState, useEffect } from 'react';
import { cleanAndFormatImageUrl } from '../lib/imageUtils';
import { formatFactionLabel } from '../lib/factions';

interface CharacterAvatarProps {
  imageUrl?: string | null;
  name?: string;
  faction?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CharacterAvatarProps['size']>, { box: string; text: string }> = {
  xs: { box: 'w-5 h-5', text: 'text-[9px]' },
  sm: { box: 'w-7 h-7', text: 'text-[10px]' },
  md: { box: 'w-11 h-11', text: 'text-sm' },
  lg: { box: 'w-14 h-14', text: 'text-base' },
};

function getInitials(name?: string) {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getFactionAccent(faction?: string): { text: string; border: string } {
  switch (formatFactionLabel(faction)) {
    case 'Obsidian Order':
    case 'Obsidian Dominion':
    case 'The Obsidian Hand':
    case 'Deep Space Empire':
      return { text: 'text-rose-400', border: 'border-rose-500/40' };
    case 'Aegis Order':
    case 'Free Star Coalition':
    case 'Starlight Concord':
      return { text: 'text-[var(--color-primary)]', border: 'border-[var(--color-primary)]/40' };
    case 'Iron Vanguard':
      return { text: 'text-amber-400', border: 'border-amber-500/40' };
    case 'Bounty Hunter':
      return { text: 'text-orange-400', border: 'border-orange-500/40' };
    default:
      return { text: 'text-emerald-400', border: 'border-emerald-500/40' };
  }
}

export default function CharacterAvatar({
  imageUrl,
  name,
  faction,
  size = 'md',
  className = '',
}: CharacterAvatarProps) {
  const formattedUrl = cleanAndFormatImageUrl(imageUrl);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [formattedUrl]);

  const dims = SIZE_CLASSES[size];
  const accent = getFactionAccent(faction);
  const showImage = Boolean(formattedUrl) && !hasError;

  return (
    <div
      className={`${dims.box} shrink-0 bg-[#070a0f] border flex items-center justify-center relative overflow-hidden ${accent.border} ${className}`}
    >
      {showImage ? (
        <img
          src={formattedUrl}
          alt={name || 'Character portrait'}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <>
          <svg
            viewBox="0 0 40 40"
            className="w-full h-full absolute inset-0 opacity-20"
            aria-hidden="true"
          >
            <polygon
              points="20,3 35,11 35,29 20,37 5,29 5,11"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              className={accent.text}
            />
          </svg>
          <span className={`${dims.text} font-bold tracking-wider font-mono relative z-10 ${accent.text}`}>
            {getInitials(name)}
          </span>
        </>
      )}
    </div>
  );
}
