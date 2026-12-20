const fs = require('fs');
let content = fs.readFileSync('src/components/Navigation.tsx', 'utf8');

const target1Regex = /<div className="hidden lg:flex space-x-1">[\s\S]*?<\/div>/;
const replacement1 = `<div className="hidden lg:flex space-x-1 lg:ml-6 flex-wrap">
              {navGroups.map((group) => (
                <div key={group.title} className="relative group">
                  <button className="flex items-center gap-2 px-3 py-4 text-xs uppercase tracking-wider font-bold transition-colors text-[var(--color-primary-muted)] hover:text-white border-b-2 border-transparent hover:border-[var(--color-primary)]">
                    <group.icon size={16} />
                    {group.title}
                  </button>
                  <div className="absolute top-full left-0 hidden group-hover:block w-48 bg-black/95 border border-[var(--color-border)] shadow-xl shadow-cyan-900/20 backdrop-blur-md z-50 py-1">
                    {group.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={\`flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-bold transition-colors \${
                          location.pathname.startsWith(item.path)
                            ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)] border-l-2 border-[var(--color-primary)]'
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
                  className="flex items-center gap-2 px-3 py-4 text-xs uppercase tracking-wider font-bold transition-colors text-[var(--color-primary-muted)] hover:text-white border-b-2 border-transparent hover:border-[var(--color-primary)]"
                >
                  <Shield size={16} />
                  Admin
                </button>
              )}
            </div>`;

content = content.replace(target1Regex, replacement1);

const target2Regex = /{navItems\.map\(\(item\) => \([\s\S]*?<\/button>\s*\)\s*}/;
const replacement2 = `{navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1 mt-3 pl-3 border-b border-slate-800 pb-1 flex items-center gap-2">
                <group.icon size={12} /> {group.title}
              </div>
              {group.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={\`flex items-center gap-3 px-3 py-3 text-xs uppercase tracking-wider font-bold transition-colors rounded \${
                    location.pathname.startsWith(item.path)
                      ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)]'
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
            <div className="pt-3 mt-3 border-t border-slate-800">
              <button
                onClick={() => { setIsMobileMenuOpen(false); handleAdminSignIn(); }}
                className="w-full flex items-center gap-3 px-3 py-3 text-xs uppercase tracking-wider font-bold transition-colors text-[var(--color-primary-muted)] hover:text-white hover:bg-slate-800/80 rounded"
              >
                <Shield size={14} />
                Admin Sign In
              </button>
            </div>
          )}`;

content = content.replace(target2Regex, replacement2);

fs.writeFileSync('src/components/Navigation.tsx', content);
