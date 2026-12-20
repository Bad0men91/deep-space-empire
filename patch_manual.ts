import { readFileSync, writeFileSync } from 'fs';

let content = readFileSync('src/components/HelpManual.tsx', 'utf-8');

const anchor = `        {/* Roleplay Tiers */}`;

const newSection = `        {/* Chat Commands */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Users size={16} /> Roleplay Chat Commands
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Enhance your storytelling by using the built-in chat commands within any comms channel:</p>
            <ul className="list-disc pl-5 space-y-3">
              <li>
                <strong className="text-white">/me [action]</strong> - Narrate an action your character takes.
                <br /><span className="text-[10px] uppercase tracking-widest opacity-60">Example: <code className="bg-black/30 px-1 py-0.5 text-[var(--color-primary)]">/me ignites their lightsaber and steps forward.</code></span>
                <br /><span className="text-[10px] italic">Result: <i>CharacterName ignites their lightsaber and steps forward.</i></span>
              </li>
              <li>
                <strong className="text-white">/scene [description]</strong> - <span className="text-[var(--color-primary)]">(Admins Only)</span> Broadcast an atmospheric scene description to set the stage for all players in the location.
                <br /><span className="text-[10px] uppercase tracking-widest opacity-60">Example: <code className="bg-black/30 px-1 py-0.5 text-[var(--color-primary)]">/scene The heavy blast doors grind open, revealing the smoke-filled hangar.</code></span>
              </li>
            </ul>
          </div>
        </section>

        {/* Roleplay Tiers */}`;

content = content.replace(anchor, newSection);

writeFileSync('src/components/HelpManual.tsx', content);
