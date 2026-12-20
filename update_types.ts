import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/types.ts', 'utf-8');

const anchor = `  reputation?: Record<string, number>;
  createdAt: number;
}`;

const newAnchor = `  reputation?: Record<string, number>;
  achievements?: string[];
  stats?: {
    rpMessages: number;
    pazaakPlayed: number;
    pazaakWon: number;
    sliceAttempts: number;
    sliceSuccesses: number;
    sliceStreak: number;
    syndicateAttempts: number;
    syndicateSuccesses: number;
    syndicateStreak: number;
    bountiesClaimed: number;
    casinoSpent: number;
    casinoWon: number;
    illicitTrades: number;
  };
  createdAt: number;
}

export interface Companion {
  id: string;
  name: string;
  avatarUrl?: string;
  personality: string;
  relationshipStatus: 'stranger' | 'acquaintance' | 'friend' | 'flirting' | 'dating' | 'married' | 'enemies';
  affinity: number; // 0-100
}`;
content = content.replace(anchor, newAnchor);
writeFileSync('src/types.ts', content);
