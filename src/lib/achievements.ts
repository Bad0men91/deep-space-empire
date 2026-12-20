import { Character, InventoryItem, Ship } from '../types';

export type AchievementTier = 'easy' | 'hard' | 'impossible';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  tier: AchievementTier;
  icon: string; // Emoji or Lucide icon name
}

export const ACHIEVEMENTS: Achievement[] = [
  // Easy
  { id: 'first_steps', title: 'First Steps', description: 'Create your first character.', tier: 'easy', icon: '👶' },
  { id: 'armed_and_ready', title: 'Armed and Ready', description: 'Purchase your first weapon.', tier: 'easy', icon: '🔫' },
  { id: 'wheels_up', title: 'Wheels Up', description: 'Acquire a vehicle or ship.', tier: 'easy', icon: '🚀' },
  { id: 'hello_holonet', title: 'Hello StarNet', description: 'Send your first message in the Roleplay Hub.', tier: 'easy', icon: '💬' },
  { id: 'bank_account', title: 'Fiscal Responsibility', description: 'Deposit credits into the Galactic Bank.', tier: 'easy', icon: '🏦' },
  { id: 'pazaak_player', title: 'Card Shark', description: 'Play a game of Vortex 20.', tier: 'easy', icon: '🃏' },
  { id: 'slicer_initiate', title: 'Script Kiddie', description: 'Attempt your first hack at a Slicing Terminal.', tier: 'easy', icon: '💻' },
  { id: 'syndicate_initiate', title: 'Running Errands', description: 'Attempt a Syndicate Operation.', tier: 'easy', icon: '📦' },
  { id: 'fleet_commander', title: 'Enlistment', description: 'Assign a crew member to a ship.', tier: 'easy', icon: '👨‍✈️' },
  { id: 'radio_listener', title: 'Audiophile', description: 'Listen to StarNet Radio.', tier: 'easy', icon: '📻' },
  // Hard
  { id: 'wealthy', title: 'High Roller', description: 'Accumulate 100,000 credits.', tier: 'hard', icon: '💰' },
  { id: 'master_slicer', title: 'Ghost in the Machine', description: 'Successfully slice 10 high-security terminals.', tier: 'hard', icon: '👾' },
  { id: 'syndicate_boss', title: 'Underworld Kingpin', description: 'Successfully complete 20 Syndicate Operations.', tier: 'hard', icon: '👑' },
  { id: 'ship_collector', title: 'Admiral', description: 'Own 5 different ships.', tier: 'hard', icon: '🛸' },
  { id: 'bounty_hunter', title: 'Cold Cast', description: 'Claim 5 bounties.', tier: 'hard', icon: '🎯' },
  { id: 'force_sensitive', title: 'Awakened', description: 'Unlock a Aether Power from the Chronocube Vault.', tier: 'hard', icon: '✨' },
  { id: 'real_estate_mogul', title: 'Landlord', description: 'Purchase a piece of Real Estate.', tier: 'hard', icon: '🏰' },
  { id: 'pazaak_champion', title: 'Pure Starfall', description: 'Win 50,000 credits in Vortex 20.', tier: 'hard', icon: '🎲' },
  { id: 'casino_whale', title: 'Whale', description: 'Spend 100,000 credits at the Casino.', tier: 'hard', icon: '🎰' },
  { id: 'spice_runner', title: 'Vortex Maw Runner', description: 'Successfully sell Spice or Illicit goods on the Trade Network 10 times.', tier: 'hard', icon: '💊' },
  // Near Impossible
  { id: 'billionaire', title: 'Galactic Emperor of Wealth', description: 'Accumulate 1,000,000,000 credits.', tier: 'impossible', icon: '💎' },
  { id: 'fleet_emperor', title: 'Armada Commander', description: 'Own 50 ships.', tier: 'impossible', icon: '🌌' },
  { id: 'master_of_both_sides', title: 'The Bendu', description: 'Unlock every Light and Dark side Aether Power.', tier: 'impossible', icon: '☯️' },
  { id: 'untouchable', title: 'Untouchable', description: 'Complete 100 Syndicate operations without a single failure.', tier: 'impossible', icon: '🛡️' },
  { id: 'legendary_bounty_hunter', title: 'Valdris the Ultimate', description: 'Claim 100 bounties.', tier: 'impossible', icon: '💀' },
  { id: 'perfect_slicer', title: 'Zero Cool', description: 'Slice 50 terminals in a row without failing.', tier: 'impossible', icon: '🔌' },
  { id: 'monopoly', title: 'Corporate Sector Authority', description: 'Own every piece of Real Estate available in the galaxy.', tier: 'impossible', icon: '🏙️' },
  { id: 'max_reputation', title: 'Galactic Diplomat', description: 'Reach Ally status (50+ Reputation) with all factions.', tier: 'impossible', icon: '🤝' },
  { id: 'casino_owner', title: 'The House Always Wins', description: 'Win 10,000,000 credits in Casino Games.', tier: 'impossible', icon: '🏆' },
  { id: 'immortal_roleplayer', title: 'Chronicler of Ages', description: 'Send 10,000 messages in the Roleplay Hub.', tier: 'impossible', icon: '📜' },
];

export const checkStaticAchievements = (
  character: Character, 
  inventory: InventoryItem[], 
  ships: Ship[],
  stats?: Record<string, any>
): string[] => {
  const earned = new Set<string>(character.achievements || []);

  // Easy
  earned.add('first_steps');
  if (inventory.some(i => i.category === 'weapons' || i.category === 'sabers')) earned.add('armed_and_ready');
  if (ships.length > 0 || inventory.some(i => i.category === 'vehicles')) earned.add('wheels_up');
  if (character.bankBalance && character.bankBalance > 0) earned.add('bank_account');
  if (ships.some(s => s.assignedCrew && s.assignedCrew.length > 0)) earned.add('fleet_commander');

  // Hard
  const totalWealth = (character.credits || 0) + (character.bankBalance || 0);
  if (totalWealth >= 100000) earned.add('wealthy');
  if (ships.length >= 5) earned.add('ship_collector');
  if (character.perks && character.perks.length > 0) earned.add('force_sensitive');
  if (inventory.some(i => i.category === 'real estate')) earned.add('real_estate_mogul');

  // Impossible
  if (totalWealth >= 1000000000) earned.add('billionaire');
  if (ships.length >= 50) earned.add('fleet_emperor');
  if (character.perks && character.perks.length >= 4) earned.add('master_of_both_sides'); // Assuming 4 powers exist
  
  

  // Rest will rely on stat tracking dynamically updated when actions happen.
  if (stats) {
    if (stats.rpMessages >= 1) earned.add('hello_holonet');
    if (stats.rpMessages >= 10000) earned.add('immortal_roleplayer');
    
    if (stats.pazaakPlayed >= 1) earned.add('pazaak_player');
    if (stats.pazaakWon >= 50000) earned.add('pazaak_champion');
    
    if (stats.sliceAttempts >= 1) earned.add('slicer_initiate');
    if (stats.sliceSuccesses >= 10) earned.add('master_slicer');
    if (stats.sliceStreak >= 50) earned.add('perfect_slicer');
    
    if (stats.syndicateAttempts >= 1) earned.add('syndicate_initiate');
    if (stats.syndicateSuccesses >= 20) earned.add('syndicate_boss');
    if (stats.syndicateStreak >= 100) earned.add('untouchable');

    if (stats.bountiesClaimed >= 5) earned.add('bounty_hunter');
    if (stats.bountiesClaimed >= 100) earned.add('legendary_bounty_hunter');

    if (stats.casinoSpent >= 100000) earned.add('casino_whale');
    if (stats.casinoWon >= 10000000) earned.add('casino_owner');

    if (stats.illicitTrades >= 10) earned.add('spice_runner');
  }

  return Array.from(earned);
};
