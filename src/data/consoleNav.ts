import {
  Shield,
  Globe,
  Beer,
  Heart,
  MessageSquare,
  Radio,
  Compass,
  Building,
  Home,
  Flag,
  Skull,
  Target,
  Zap,
  Terminal,
  Ship,
  Coins,
  Bot,
  Store,
  TrendingUp,
  Wrench,
  Sparkles,
  User as UserIcon,
  BookOpen,
  Trophy,
  Users,
  GraduationCap,
  HelpCircle,
  Database,
  Landmark,
  Flame,
  PawPrint,
  Crosshair,
  LucideIcon,
} from 'lucide-react';

export interface ConsoleNavItem {
  id: string;
  label: string;
  shortLabel: string;
  path: string;
  description: string;
  icon: LucideIcon;
}

export interface ConsoleNavCategory {
  id: string;
  label: string;
  icon: LucideIcon;
  items: ConsoleNavItem[];
}

export const CONSOLE_NAV_CATEGORIES: ConsoleNavCategory[] = [
  {
    id: 'play',
    label: 'Play',
    icon: Shield,
    items: [
      { id: 'roster', label: 'Roster', shortLabel: 'Roster', path: '/dashboard', description: 'Character roster and quick command center', icon: Shield },
      { id: 'roleplay', label: 'Roleplay Hub', shortLabel: 'Roleplay', path: '/roleplay', description: 'Live planetary channels and scenes', icon: Globe },
      { id: 'cantina', label: 'Cantina Lounge', shortLabel: 'Cantina', path: '/cantina', description: 'Social hub, drinks, and rumors', icon: Beer },
      { id: 'companions', label: 'Companions', shortLabel: 'Companions', path: '/companions', description: 'Crew bonds, banter, and AI chat', icon: Heart },
      { id: 'dms', label: 'Direct Messages', shortLabel: 'Messages', path: '/dms', description: 'Out-of-character player messaging', icon: MessageSquare },
      { id: 'comms', label: 'Holo-Comms', shortLabel: 'Holo-Comms', path: '/comms', description: 'Encrypted in-character transmissions', icon: Radio },
    ],
  },
  {
    id: 'galaxy',
    label: 'Galaxy',
    icon: Compass,
    items: [
      { id: 'navicomputer', label: 'Galaxy Map', shortLabel: 'Galaxy Map', path: '/navicomputer', description: 'Hyperspace routes and planetary travel', icon: Compass },
      { id: 'outposts', label: 'Outposts', shortLabel: 'Outposts', path: '/outposts', description: 'Planetary extraction and logistics', icon: Building },
      { id: 'strongholds', label: 'Strongholds', shortLabel: 'Strongholds', path: '/strongholds', description: 'Private estates and house AI', icon: Home },
      { id: 'directory', label: 'Public Directory', shortLabel: 'Directory', path: '/directory', description: 'Player estates and public venues', icon: Globe },
      { id: 'territory', label: 'Territory War', shortLabel: 'Territory', path: '/territory', description: 'Sector control and faction fronts', icon: Flag },
      { id: 'memorials', label: 'Memorials', shortLabel: 'Memorials', path: '/memorials', description: 'Hall of fallen legends', icon: Skull },
    ],
  },
  {
    id: 'missions',
    label: 'Missions',
    icon: Target,
    items: [
      { id: 'bounties', label: 'Bounties', shortLabel: 'Bounties', path: '/bounties', description: 'Active contracts and targets', icon: Target },
      { id: 'bounty-locker', label: 'Cryostasis Vault', shortLabel: 'Cryo Vault', path: '/bounty-locker', description: 'Captured bounties and trophies', icon: Crosshair },
      { id: 'force-trials', label: 'Aether Trials', shortLabel: 'Aether Trials', path: '/force-trials', description: 'Attunement and mastery trials', icon: Zap },
      { id: 'holo-sim', label: 'Holo-Sim Arena', shortLabel: 'Holo-Sim', path: '/holo-sim', description: 'Interactive tactical simulations', icon: Flame },
      { id: 'slicing', label: 'Slicing Terminal', shortLabel: 'Slicing', path: '/slicing', description: 'Cyber warfare and data heists', icon: Terminal },
      { id: 'fleet', label: 'Fleet Command', shortLabel: 'Fleet War', path: '/fleet', description: 'Capital ship tactical engagements', icon: Ship },
      { id: 'swoop', label: 'Grav-Bike Racing', shortLabel: 'Grav-Race', path: '/swoop-racing', description: 'High-speed galactic circuit', icon: Flag },
      { id: 'casino', label: 'High-Roller Casino', shortLabel: 'Casino', path: '/high-roller-casino', description: 'Starfall, Vortex 20, and wagers', icon: Coins },
      { id: 'agents', label: 'Operatives', shortLabel: 'Operatives', path: '/agents', description: 'Galactic agents and dispatches', icon: Bot },
    ],
  },
  {
    id: 'market',
    label: 'Market',
    icon: Store,
    items: [
      { id: 'store', label: 'Supply Store', shortLabel: 'Store', path: '/store', description: 'Weapons, gear, ships, and synth-units', icon: Store },
      { id: 'gtn', label: 'Trade Network', shortLabel: 'GTN', path: '/gtn', description: 'Player-to-player galactic market', icon: Globe },
      { id: 'exchange', label: 'Exchange', shortLabel: 'Exchange', path: '/exchange', description: 'Planetary market prices', icon: TrendingUp },
      { id: 'trade', label: 'Trade Routes', shortLabel: 'Cargo', path: '/trade', description: 'Smuggling and freight runs', icon: Ship },
      { id: 'shadow-market', label: 'Shadow Market', shortLabel: 'Black Market', path: '/shadow-market', description: 'Restricted contraband goods', icon: Shield },
      { id: 'business', label: 'Holdings', shortLabel: 'Holdings', path: '/business', description: 'Establishments and storefronts', icon: Building },
      { id: 'bank', label: 'Galactic Bank', shortLabel: 'Bank', path: '/bank', description: 'Vaults, transfers, and loans', icon: Landmark },
      { id: 'senate', label: 'Senate Economy', shortLabel: 'Senate', path: '/senate', description: 'Galactic decrees and taxation', icon: Building },
      { id: 'workbench', label: 'Workbench', shortLabel: 'Crafting', path: '/workbench', description: 'Equipment mods and upgrades', icon: Wrench },
      { id: 'kyber', label: 'Starcore Forge', shortLabel: 'Starcore', path: '/kyber-forge', description: 'Starblade crystals and hilts', icon: Sparkles },
    ],
  },
  {
    id: 'codex',
    label: 'Codex',
    icon: BookOpen,
    items: [
      { id: 'profile', label: 'User Profile', shortLabel: 'Profile', path: '/profile', description: 'Account wall and settings', icon: UserIcon },
      { id: 'datapad', label: 'Datapad & Codex', shortLabel: 'Datapad', path: '/datapad', description: 'Journals, notes, and lore', icon: BookOpen },
      { id: 'holocron', label: 'Chronocube Vault', shortLabel: 'Chronocubes', path: '/holocron', description: 'Ancient Aether wisdom archives', icon: Sparkles },
      { id: 'menagerie', label: 'Beast Menagerie', shortLabel: 'Menagerie', path: '/menagerie', description: 'Exotic creatures and arena', icon: PawPrint },
      { id: 'achievements', label: 'Achievements', shortLabel: 'Trophies', path: '/achievements', description: 'Milestones and commendations', icon: Trophy },
      { id: 'syndicates', label: 'Syndicates', shortLabel: 'Syndicates', path: '/syndicates', description: 'Guilds and player factions', icon: Users },
      { id: 'radio', label: 'StarNet Radio', shortLabel: 'Radio', path: '/radio', description: 'Galactic synth tracks and charts', icon: Radio },
      { id: 'learn-rp', label: 'RP Academy', shortLabel: 'Academy', path: '/learn-rp', description: 'Roleplay dojo and practice', icon: GraduationCap },
      { id: 'updates', label: 'Patch Notes', shortLabel: 'Updates', path: '/updates', description: 'Changelog and system releases', icon: Sparkles },
      { id: 'help', label: 'Manual & Help', shortLabel: 'Help', path: '/help', description: 'Controls and gameplay guide', icon: HelpCircle },
    ],
  },
];

export const ADMIN_NAV_ITEM: ConsoleNavItem = {
  id: 'admin',
  label: 'Admin Console',
  shortLabel: 'Admin',
  path: '/admin',
  description: 'Server controls and moderation',
  icon: Database,
};

export function getCategoriesForUser(isAdmin: boolean): ConsoleNavCategory[] {
  if (!isAdmin) return CONSOLE_NAV_CATEGORIES;
  return CONSOLE_NAV_CATEGORIES.map((cat) =>
    cat.id === 'codex'
      ? { ...cat, items: [...cat.items, ADMIN_NAV_ITEM] }
      : cat
  );
}

export function findCategoryByPath(pathname: string, categories: ConsoleNavCategory[]): ConsoleNavCategory {
  for (const cat of categories) {
    if (cat.items.some((item) => pathname === item.path || (item.path !== '/' && pathname.startsWith(item.path + '/')))) {
      return cat;
    }
  }
  if (pathname.startsWith('/character/') || pathname.startsWith('/create-character') || pathname.startsWith('/ship/')) {
    return categories[0];
  }
  if (pathname.startsWith('/pazaak') || pathname.startsWith('/casino') || pathname.startsWith('/fleet-command') || pathname.startsWith('/fleet-simulator') || pathname.startsWith('/operatives')) {
    return categories[2];
  }
  if (pathname.startsWith('/forge')) {
    return categories[3];
  }
  if (pathname.startsWith('/holonet-news')) {
    return categories[4];
  }
  return categories[0];
}
