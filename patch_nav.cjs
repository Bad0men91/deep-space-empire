const fs = require('fs');
let content = fs.readFileSync('src/components/Navigation.tsx', 'utf8');

// Replace navItems with navGroups
const navItemsTarget = `  const navItems = [
    { name: 'Roster', path: '/dashboard', icon: Shield },
    { name: 'Navicomputer', path: '/navicomputer', icon: Compass },
    { name: 'Workbench', path: '/workbench', icon: Wrench },
    { name: 'Exchange', path: '/exchange', icon: TrendingUp },
    { name: 'Territory War', path: '/territory', icon: Flag },
    { name: 'Datapad', path: '/datapad', icon: BookOpen },
    { name: 'Casino', path: '/casino', icon: Coins },
    { name: 'Companions', path: '/companions', icon: Heart },
    { name: 'Roleplay', path: '/roleplay', icon: Globe },
    { name: 'Learn RP', path: '/learn-rp', icon: GraduationCap },
    { name: 'Comms', path: '/comms', icon: MessageSquare },
    { name: 'Bounties', path: '/bounties', icon: Target },
    { name: 'Radio', path: '/radio', icon: Radio },
    { name: 'Holocron', path: '/holocron', icon: Sparkles },
    { name: 'Shadow Market', path: '/shadow-market', icon: Store },
    { name: 'Holo-Sim', path: '/holo-sim', icon: Target },
    { name: 'Holdings', path: '/business', icon: Building },
    { name: 'Store', path: '/store', icon: Store },
    { name: 'Bank', path: '/bank', icon: Store },
    { name: 'Syndicates', path: '/syndicates', icon: Users },
    { name: 'Trade Route', path: '/trade', icon: ShipIcon },
    { name: 'Live Market', path: '/gtn', icon: Globe },
    { name: 'Cantina', path: '/cantina', icon: Beer },
    { name: 'Slicing', path: '/slicing', icon: Terminal },
    { name: 'Strongholds', path: '/strongholds', icon: Home },
    { name: 'Achievements', path: '/achievements', icon: Trophy },
    { name: 'Fallen', path: '/memorials', icon: Skull },
    { name: 'Manual', path: '/help', icon: HelpCircle },
  ];

  if (isAdmin) {
    navItems.push({ name: 'Admin', path: '/admin', icon: Database });
  }`;

const navGroupsReplacement = `  const navGroups = [
    {
      title: 'Personal',
      icon: User,
      items: [
        { name: 'Roster', path: '/dashboard', icon: Shield },
        { name: 'Datapad', path: '/datapad', icon: BookOpen },
        { name: 'Comms', path: '/comms', icon: MessageSquare },
        { name: 'Radio', path: '/radio', icon: Radio },
        { name: 'Achievements', path: '/achievements', icon: Trophy },
        { name: 'Companions', path: '/companions', icon: Heart },
      ]
    },
    {
      title: 'Exploration',
      icon: Compass,
      items: [
        { name: 'Navicomputer', path: '/navicomputer', icon: Compass },
        { name: 'Holocron', path: '/holocron', icon: Sparkles },
        { name: 'Cantina', path: '/cantina', icon: Beer },
        { name: 'Strongholds', path: '/strongholds', icon: Home },
        { name: 'Fallen', path: '/memorials', icon: Skull },
      ]
    },
    {
      title: 'Economy',
      icon: Coins,
      items: [
        { name: 'Exchange', path: '/exchange', icon: TrendingUp },
        { name: 'Holdings', path: '/business', icon: Building },
        { name: 'Live Market', path: '/gtn', icon: Globe },
        { name: 'Trade Route', path: '/trade', icon: ShipIcon },
        { name: 'Shadow Market', path: '/shadow-market', icon: Store },
        { name: 'Bank', path: '/bank', icon: Store },
        { name: 'Store', path: '/store', icon: Store },
      ]
    },
    {
      title: 'Activities',
      icon: Target,
      items: [
        { name: 'Bounties', path: '/bounties', icon: Target },
        { name: 'Workbench', path: '/workbench', icon: Wrench },
        { name: 'Holo-Sim', path: '/holo-sim', icon: Target },
        { name: 'Slicing', path: '/slicing', icon: Terminal },
        { name: 'Territory War', path: '/territory', icon: Flag },
        { name: 'Casino', path: '/casino', icon: Coins },
      ]
    },
    {
      title: 'Social & RP',
      icon: Users,
      items: [
        { name: 'Roleplay', path: '/roleplay', icon: Globe },
        { name: 'Syndicates', path: '/syndicates', icon: Users },
        { name: 'Learn RP', path: '/learn-rp', icon: GraduationCap },
        { name: 'Manual', path: '/help', icon: HelpCircle },
      ]
    }
  ];

  if (isAdmin) {
    navGroups.push({
      title: 'System',
      icon: Database,
      items: [
        { name: 'Admin', path: '/admin', icon: Database }
      ]
    });
  }`;

content = content.replace(navItemsTarget, navGroupsReplacement);

const renderDesktopTarget = `<div className="hidden lg:flex items-center gap-1 overflow-x-auto custom-scrollbar flex-1 mr-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={\`flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-wider font-bold transition-colors border \${
                    location.pathname.startsWith(item.path)
                      ? 'bg-[var(--color-bg-panel)] text-[var(--color-primary)] border-[var(--color-border)]'
                      : 'border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100 hover:border-[var(--color-border)]'
                  }\`}
                >
                  <item.icon size={16} />
                  {item.name}
                </Link>
              ))}
              {!isAdmin && (
                <button
                  onClick={handleAdminSignIn}
                  className="flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-wider font-bold transition-colors border border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100 hover:border-[var(--color-border)]"
                >
                  <Shield size={16} />
                  Admin Sign In
                </button>
              )}
            </div>`;

const renderDesktopReplacement = `<div className="hidden lg:flex items-center gap-3 flex-1 mr-4 ml-6">
              {navGroups.map((group) => (
                <div key={group.title} className="relative group">
                  <button className="flex items-center gap-2 px-3 py-4 text-xs uppercase tracking-wider font-bold transition-colors text-[var(--color-primary-muted)] hover:text-white border-b-2 border-transparent hover:border-cyan-500">
                    <group.icon size={16} />
                    {group.title}
                  </button>
                  <div className="absolute top-full left-0 hidden group-hover:block w-48 bg-black/95 border border-[var(--color-border)] shadow-xl shadow-cyan-900/20 backdrop-blur-md pt-1 pb-1 z-50">
                    {group.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={\`flex items-center gap-3 px-4 py-2 text-xs uppercase tracking-wider font-bold transition-colors \${
                          location.pathname.startsWith(item.path)
                            ? 'bg-cyan-900/40 text-cyan-400 border-l-2 border-cyan-400'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white border-l-2 border-transparent'
                        }\`}
                      >
                        <item.icon size={14} />
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              {!isAdmin && (
                <button
                  onClick={handleAdminSignIn}
                  className="flex items-center gap-2 px-3 py-4 text-xs uppercase tracking-wider font-bold transition-colors text-[var(--color-primary-muted)] hover:text-white border-b-2 border-transparent hover:border-slate-500"
                >
                  <Shield size={16} />
                  Admin
                </button>
              )}
            </div>`;

content = content.replace(renderDesktopTarget, renderDesktopReplacement);

const renderMobileTarget = `<div className="px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={\`flex items-center gap-3 px-3 py-3 text-xs uppercase tracking-wider font-bold transition-colors border \${
                location.pathname.startsWith(item.path)
                  ? 'bg-[var(--color-bg-panel)] text-[var(--color-primary)] border-[var(--color-border)]'
                  : 'border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100 hover:border-[var(--color-border)]'
              }\`}
            >
              <item.icon size={16} />
              {item.name}
            </Link>
          ))}
          {!isAdmin && (
            <button
              onClick={() => { setIsMobileMenuOpen(false); handleAdminSignIn(); }}
              className="flex items-center gap-3 px-3 py-3 text-xs uppercase tracking-wider font-bold transition-colors border border-transparent text-[var(--color-primary-muted)] opacity-70 hover:opacity-100 hover:border-[var(--color-border)]"
            >
              <Shield size={16} />
              Admin Sign In
            </button>
          )}
        </div>`;

const renderMobileReplacement = `<div className="px-4 py-4 space-y-4">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 pl-3 border-b border-slate-800 pb-1 flex items-center gap-2">
                <group.icon size={12} /> {group.title}
              </div>
              {group.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={\`flex items-center gap-3 px-3 py-2 text-xs uppercase tracking-wider font-bold transition-colors rounded \${
                    location.pathname.startsWith(item.path)
                      ? 'bg-cyan-900/30 text-cyan-400'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }\`}
                >
                  <item.icon size={14} />
                  {item.name}
                </Link>
              ))}
            </div>
          ))}
          {!isAdmin && (
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => { setIsMobileMenuOpen(false); handleAdminSignIn(); }}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs uppercase tracking-wider font-bold transition-colors text-slate-400 hover:text-white hover:bg-slate-800/80 rounded"
              >
                <Shield size={14} />
                Admin Sign In
              </button>
            </div>
          )}
        </div>`;

content = content.replace(renderMobileTarget, renderMobileReplacement);

fs.writeFileSync('src/components/Navigation.tsx', content);
