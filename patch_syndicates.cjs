const fs = require('fs');
let code = fs.readFileSync('src/components/Syndicates.tsx', 'utf8');

const featuresStr = `
              <div className="border-t border-[var(--color-border)] pt-4 mt-4">
                <div className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-2 font-bold">Active Operations</div>
                <div className="space-y-2">
                  <div className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-2 flex justify-between items-center cursor-pointer hover:border-[#fcd34d] transition-colors">
                    <span className="text-xs text-white">Smuggle Coaxium to Corellia</span>
                    <span className="text-[10px] text-[#fcd34d]">+50,000 ‡</span>
                  </div>
                  <div className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-2 flex justify-between items-center cursor-pointer hover:border-[#fcd34d] transition-colors">
                    <span className="text-xs text-white">Bribe Port Officials</span>
                    <span className="text-[10px] text-[#f43f5e]">-10,000 ‡</span>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-[var(--color-border)] pt-4 mt-4">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] font-bold">Fleet Assets</div>
                  <div className="text-[10px] font-mono text-purple-400">3 Ships</div>
                </div>
                <div className="text-[10px] text-[var(--color-primary-muted)] opacity-80">
                  Members can pool credits here to purchase capital ships and orbital stations for the Syndicate.
                </div>
              </div>
`;

code = code.replace(
  '                </button>\n              </div>\n            </div>\n          </div>',
  '                </button>\n              </div>\n' + featuresStr + '            </div>\n          </div>'
);

fs.writeFileSync('src/components/Syndicates.tsx', code);
