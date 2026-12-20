import { Shield, Settings, Store, Star, Users, Database, Package } from 'lucide-react';

export default function HelpManual() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-black text-white tracking-widest uppercase">Chronocube Manual</h1>
        <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">System Guidelines & Operations</p>
      </div>

      <div className="space-y-6">
        
        {/* Intro */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Shield size={16} /> Honor System & General Rules
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Welcome to Deep Space Empire. This experience relies heavily on an <strong>Honor System</strong>.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>No Godmodding:</strong> You cannot control another player's character or auto-hit them without their consent.</li>
              <li><strong>No Metagaming:</strong> Your character only knows what they have experienced in-game. Do not use out-of-character (OOC) knowledge.</li>
              <li><strong>Respect the Lore:</strong> Keep your actions and backstory grounded in the Deep Space Empire universe.</li>
              <li><strong>Fair Combat:</strong> When in combat, give the other player a chance to react. Use the T-1 through T-6 tier system as a guideline for power scaling.</li>
            </ul>
          </div>
        </section>

        {/* Setup Profile */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Settings size={16} /> Setting Up Your Profile
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>To begin your journey, you need a character:</p>
            <ol className="list-decimal pl-5 space-y-2">
              <li>Click the <strong>New Character</strong> button on the Roster (Dashboard).</li>
              <li>Fill out your biographical details and assign your starting stats (Force, Strength, Agility, Intelligence).</li>
              <li>Upload an avatar image to represent your character in chat.</li>
              <li>Once created, you can click on your character in the Roster to view their profile, manage their inventory, and buy ships.</li>
            </ol>
          </div>
        </section>

        {/* Chat Commands */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Users size={16} /> Roleplay Chat Commands
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Enhance your storytelling by using the built-in chat commands within any comms channel:</p>
            <ul className="list-disc pl-5 space-y-3">
              <li>
                <strong className="text-white">/me [action]</strong> - Narrate an action your character takes.
                <br /><span className="text-[10px] uppercase tracking-widest opacity-60">Example: <code className="bg-black/30 px-1 py-0.5 text-[var(--color-primary)]">/me ignites their starblade and steps forward.</code></span>
                <br /><span className="text-[10px] italic">Result: <i>CharacterName ignites their starblade and steps forward.</i></span>
              </li>
              <li>
                <strong className="text-white">/scene [description]</strong> - <span className="text-[var(--color-primary)]">(Admins Only)</span> Broadcast an atmospheric scene description to set the stage for all players in the location.
                <br /><span className="text-[10px] uppercase tracking-widest opacity-60">Example: <code className="bg-black/30 px-1 py-0.5 text-[var(--color-primary)]">/scene The heavy blast doors grind open, revealing the smoke-filled hangar.</code></span>
              </li>
            </ul>
          </div>
        </section>

        {/* Roleplay Tiers */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Star size={16} /> Roleplay Combat Tiers (T-1 to T-6)
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Power levels in combat are categorized into six tiers. Players should respect these tiers to ensure fair encounters:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="bg-[#0b141e] p-3 border-l-2 border-[var(--color-border)]">
                <strong className="text-white">T-1 (Civilian / Novice):</strong> Unarmed or basic pulse. Minimal combat training.
              </div>
              <div className="bg-[#0b141e] p-3 border-l-2 border-[var(--color-primary)]">
                <strong className="text-white">T-2 (Trained):</strong> Soldiers, low-level bounty hunters, or Initiates. Competent but vulnerable.
              </div>
              <div className="bg-[#0b141e] p-3 border-l-2 border-green-400">
                <strong className="text-white">T-3 (Veteran / Knight):</strong> Aegis Knights, seasoned Iron Vanguard, elite operatives.
              </div>
              <div className="bg-[#0b141e] p-3 border-l-2 border-orange-400">
                <strong className="text-white">T-4 (Master):</strong> Aegis Masters, Obsidian Lords, legendary hunters. Formidable forces of nature.
              </div>
              <div className="bg-[#0b141e] p-3 border-l-2 border-[#f43f5e]">
                <strong className="text-white">T-5 (Grandmaster):</strong> Faction leaders, ancient Obsidian, absolute peak of the era.
              </div>
              <div className="bg-[#0b141e] p-3 border-l-2 border-purple-500">
                <strong className="text-white">T-6 (Cosmic / Mythic):</strong> Entities of legend. (Rarely used in standard RP).
              </div>
            </div>
          </div>
        </section>

        {/* Store & Economy */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Store size={16} /> Economy & Galaxy Store
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Credits (‡) are the lifeblood of the galaxy.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>You start with a basic allowance of credits.</li>
              <li>Visit the <strong>Galaxy Store</strong> to purchase Weapons, Ships, Real Estate, and Synth-Units.</li>
              <li>Synth-Units and Mercenaries you buy can actually be spoken to in the Roleplay Chat! Just mention their name in your message.</li>
              <li>Admins can grant additional credits for good roleplay or event completion.</li>
            </ul>
          </div>
        </section>


        {/* Using Store Items */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Package size={16} /> Managing Your Inventory
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Once you purchase items from the Galaxy Store, here is how you use them:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Weapons, Sabers & Gear:</strong> Open your Character Profile and view your Inventory. You can equip these items here to reflect your current loadout in roleplay.</li>
              <li><strong>Ships:</strong> Purchasing a ship adds it to your profile. You can access the <strong>Ship Manager</strong> from your character profile to view your fleet.</li>
              <li><strong>Ship Parts:</strong> Inside the Ship Manager, you can equip upgraded parts (engines, shields, weapons) to your specific ships to boost their roleplay capabilities.</li>
              <li><strong>Synth-Units & Mercenaries:</strong> These companions are permanently added to your crew. In any <strong>Roleplay Comms</strong> channel, you can type their name in your message, and they will intelligently respond to you or the situation using the AI system!</li>
              <li><strong>Real Estate & Vehicles:</strong> Displayed on your profile to showcase your wealth and status in the galaxy.</li>
            </ul>
          </div>
        </section>

        {/* Strongholds */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Package size={16} /> Player Strongholds & Rent
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Establish a base of operations for yourself or your guild:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Purchase a Stronghold deed from the Galaxy Store.</li>
              <li>Strongholds come with an interactive <strong>House AI</strong> integrated into the property. You can chat with the House AI directly to control security, climate, or request weather updates.</li>
              <li>You can charge rent for other players to stay at your Stronghold, giving you a passive income stream.</li>
            </ul>
          </div>
        </section>

        {/* Syndicates */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-purple-400 font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Shield size={16} /> Player Syndicates & Operations
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Team up with other players to dominate the underworld:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Form or join a Syndicate from the Syndicates tab.</li>
              <li><strong>Guild Bank:</strong> Members can contribute their personal credits into the Syndicate's vault.</li>
              <li><strong>Operations:</strong> Spend Guild Bank credits to fund risky underworld operations (e.g., Smuggle Spice, Raid Convoys). Success brings massive profits back to the Guild Bank, but failure means the credits are lost.</li>
              <li><strong>Comms & Roster:</strong> Coordinate with your team using encrypted Syndicate Comms and manage your roster.</li>
            </ul>
          </div>
        </section>

        {/* Trade Network & Smuggling */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[#0ea5e9] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Store size={16} /> Trade Network & Smuggling
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Make a living moving cargo across the galaxy:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Check the Trade Network to buy low and sell high across various planets.</li>
              <li><strong>Contraband:</strong> Items like Spice, Nebula Dust, and Neon Vials are marked as high-risk contraband. While highly profitable, dealing in contraband carries narrative risks if caught by authorities.</li>
              <li>Prices fluctuate based on the planet and the current galactic cycle.</li>
            </ul>
          </div>
        </section>

        {/* Holonet Radio */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[#fcd34d] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Star size={16} /> StarNet Radio & DJ K-3P0
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Listen to the Top 20 Billboard Hits while you roleplay:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Access the radio via the floating icon in the top right.</li>
              <li>Our AI DJ, K-3P0, dynamically generates voice lines to introduce songs based on their current popularity.</li>
              <li>Check the <strong>Radio Station</strong> tab to see the live Top 20 charts, ranked by community plays and skips.</li>
            </ul>
          </div>
        </section>

        {/* Admin Abilities */}
        <section className="glass-panel border border-[var(--color-border)] p-6">
          <h2 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
            <Database size={16} /> Admin Abilities
          </h2>
          <div className="text-sm text-[var(--color-primary-muted)] opacity-80 leading-relaxed space-y-4">
            <p>Administrators oversee the galaxy and ensure smooth operations.</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Admins have access to the <strong>Admin Panel</strong> where they can manage all users and characters.</li>
              <li>They can add custom items to the Galaxy Store.</li>
              <li>They can trigger random <strong>AI Events</strong> in any Roleplay Chat channel to spice up the story.</li>
              <li>They can mark characters as violating rules, or delete them if necessary.</li>
            </ul>
          </div>
        </section>

      </div>
    </div>
  );
}
