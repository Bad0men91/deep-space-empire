import { useEffect, useState } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { getDb } from '../lib/firebase';
import { Character } from '../types';
import { Link } from 'react-router-dom';
import {
  Shield,
  Plus,
  Network,
  LayoutGrid,
  MessageSquare,
  Coffee,
  Users,
  Globe,
  Crosshair,
  ShoppingBag,
  Radio,
  ChevronRight,
} from 'lucide-react';
import RelationshipWeb from './RelationshipWeb';
import CharacterAvatar from './CharacterAvatar';
import { formatFactionLabel } from '../lib/factions';

const QUICK_LAUNCH = [
  { label: 'Roleplay Hub', sub: 'Active scenes', path: '/roleplay', icon: MessageSquare },
  { label: 'Cantina', sub: 'Lounge & AI', path: '/cantina', icon: Coffee },
  { label: 'Companions', sub: 'Party & crew', path: '/companions', icon: Users },
  { label: 'Galaxy Map', sub: 'Star sectors', path: '/galaxy-map', icon: Globe },
  { label: 'Bounties', sub: 'Active contracts', path: '/bounties', icon: Crosshair },
  { label: 'Supply Store', sub: 'Gear & market', path: '/store', icon: ShoppingBag },
];

export default function Dashboard() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'matrix'>('grid');
  const [newsTicker, setNewsTicker] = useState('Loading StarNet feed...');

  useEffect(() => {
    const db = getDb();
    import('firebase/firestore').then(({ doc, getDoc, collection, query, orderBy, limit, getDocs }) => {
      const newsRef = doc(db, 'system', 'news');
      getDoc(newsRef)
        .then(async (snap) => {
          if (snap.exists() && snap.data().news) {
            setNewsTicker(snap.data().news);
            return;
          }

          const q = query(collection(db, 'roleplay_messages'), orderBy('createdAt', 'desc'), limit(5));
          const msgsSnap = await getDocs(q);
          const recentMessages = msgsSnap.docs.map((d) => d.data());

          if (recentMessages.length > 0) {
            const headlines = recentMessages
              .map((m) => {
                const loc = m.locationId ? `[${String(m.locationId).toUpperCase()}] ` : '';
                const who = m.characterName || 'Spacer';
                const snippet = String(m.text || '').replace(/\s+/g, ' ').trim().slice(0, 90);
                return `${loc}${who}: ${snippet}`;
              })
              .filter(Boolean);
            setNewsTicker(headlines.join('  ·  ') || 'Galactic sector quiet. All hyperspace lanes clear.');
          } else {
            setNewsTicker('Galactic sector quiet. All hyperspace lanes clear.');
          }
        })
        .catch(() => {
          setNewsTicker('StarNet dispatch standing by. Hyperspace lanes clear.');
        });
    });
  }, []);

  useEffect(() => {
    const db = getDb();
    const q = query(collection(db, 'characters'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chars = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Character));
      setCharacters(chars);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-5">
      {/* Slim StarNet News Strip */}
      <div className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] px-3 py-1.5 flex items-center gap-3 overflow-hidden">
        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-[var(--color-accent)] font-semibold shrink-0 pr-3 border-r border-[var(--color-border)]">
          <Radio size={12} />
          <span>StarNet</span>
        </div>
        <div className="flex-1 overflow-hidden whitespace-nowrap">
          <div className="animate-[marquee_140s_linear_infinite] inline-block pl-[100%] text-[11px] text-slate-300 tracking-wide">
            {newsTicker} &nbsp; · &nbsp; {newsTicker}
          </div>
        </div>
      </div>

      {/* Quick Launch Console Tiles */}
      <section aria-label="Quick Launch">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {QUICK_LAUNCH.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="group bg-[var(--color-bg-panel)] border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-bg-elevated)] px-3 py-2.5 flex items-center gap-2.5 transition-colors"
              >
                <div className="w-8 h-8 bg-[#070a0f] border border-[var(--color-border)] group-hover:border-[var(--color-primary)]/60 flex items-center justify-center text-[var(--color-primary)] shrink-0">
                  <Icon size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-white uppercase tracking-wider truncate">
                    {item.label}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">{item.sub}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Roster Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-b border-[var(--color-border)] pb-3">
        <div>
          <h1 className="text-xl font-bold text-white uppercase tracking-wider leading-tight">
            Galactic Roster
          </h1>
          <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
            {characters.length} {characters.length === 1 ? 'character' : 'characters'} registered in sector
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center border border-[var(--color-border)] bg-[var(--color-bg-panel)]"
            role="group"
            aria-label="Roster view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-[var(--color-primary)] text-[#070a0f]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title="Grid View"
            >
              <LayoutGrid size={13} />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'matrix'
                  ? 'bg-[var(--color-primary)] text-[#070a0f]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              title="Relationship Web"
            >
              <Network size={13} />
              <span>Relations</span>
            </button>
          </div>

          <Link
            to="/create-character"
            className="flex items-center gap-1.5 bg-[var(--color-primary)] hover:bg-white text-[#070a0f] px-3.5 py-1.5 font-bold text-xs uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
          >
            <Plus size={14} />
            <span>New Character</span>
          </Link>
        </div>
      </div>

      {/* Roster Body */}
      {loading ? (
        <div className="text-xs font-mono uppercase tracking-wider text-slate-400 py-8 text-center">
          Loading character roster...
        </div>
      ) : characters.length === 0 ? (
        <div className="bg-[var(--color-bg-panel)] border border-[var(--color-border)] p-8 text-center space-y-3">
          <p className="text-sm text-slate-300">No characters found in this sector yet.</p>
          <Link
            to="/create-character"
            className="inline-flex items-center gap-1.5 bg-[var(--color-primary)] hover:bg-white text-[#070a0f] px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <Plus size={14} />
            <span>Create Your First Character</span>
          </Link>
        </div>
      ) : viewMode === 'matrix' ? (
        <RelationshipWeb characters={characters} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {characters.map((char) => {
            const factionColor = getFactionColor(char.faction);
            return (
              <Link
                key={char.id}
                to={`/character/${char.id}`}
                className="group bg-[var(--color-bg-panel)] border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-bg-elevated)] p-3.5 flex flex-col gap-3 transition-colors"
              >
                {/* Top Identity Row */}
                <div className="flex items-start gap-3">
                  <CharacterAvatar
                    imageUrl={char.imageUrl}
                    name={char.name}
                    faction={char.faction}
                    size="md"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wide truncate group-hover:text-[var(--color-primary)] transition-colors">
                        {char.name}
                      </h3>
                      <ChevronRight
                        size={14}
                        className="text-slate-500 group-hover:text-[var(--color-primary)] shrink-0 transition-colors"
                      />
                    </div>

                    <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[11px] text-slate-400 mt-0.5">
                      <span className={`inline-flex items-center gap-1 font-semibold ${factionColor.text}`}>
                        <Shield size={10} />
                        {formatFactionLabel(char.faction)}
                      </span>
                      <span className="opacity-40">·</span>
                      <span className="font-mono tabular-nums text-slate-300">Lvl {char.level || 1}</span>
                      {char.rpTier && (
                        <>
                          <span className="opacity-40">·</span>
                          <span className="text-[var(--color-accent)]">{char.rpTier}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Compact Vitals Line */}
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-slate-400 border-y border-[var(--color-border)]/70 py-2">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Origin</span>
                    <span className="text-slate-200 truncate">{char.birthPlace || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Age</span>
                    <span className="text-slate-200 font-mono tabular-nums">{char.age || '—'}</span>
                  </div>
                </div>

                {/* Compact 4-Stat Tabular Bar */}
                <div className="grid grid-cols-4 gap-1.5 text-center font-mono tabular-nums">
                  <div className="bg-[#070a0f] border border-[var(--color-border)]/80 py-1 px-1.5">
                    <div className="text-[9px] text-slate-500 uppercase">AET</div>
                    <div className="text-xs font-bold text-white">{char.force ?? 0}</div>
                  </div>
                  <div className="bg-[#070a0f] border border-[var(--color-border)]/80 py-1 px-1.5">
                    <div className="text-[9px] text-slate-500 uppercase">STR</div>
                    <div className="text-xs font-bold text-white">{char.strength ?? 0}</div>
                  </div>
                  <div className="bg-[#070a0f] border border-[var(--color-border)]/80 py-1 px-1.5">
                    <div className="text-[9px] text-slate-500 uppercase">AGI</div>
                    <div className="text-xs font-bold text-white">{char.agility ?? 0}</div>
                  </div>
                  <div className="bg-[#070a0f] border border-[var(--color-border)]/80 py-1 px-1.5">
                    <div className="text-[9px] text-slate-500 uppercase">INT</div>
                    <div className="text-xs font-bold text-white">{char.intelligence ?? 0}</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function getInitials(name?: string) {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getFactionColor(faction?: string): { text: string; border: string } {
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
