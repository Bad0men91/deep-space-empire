import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/Syndicates.tsx', 'utf-8');

const anchor = `    const isSuccess = roll > op.risk;
    const profit = isSuccess ? op.reward : -op.cost;`;

const newAnchor = `    const isSuccess = roll > op.risk;
    
    // Apply Sith Intimidation Perk
    let actualReward = op.reward;
    if (activeCharacter?.perks?.includes('sith_intimidation')) {
      actualReward = Math.floor(op.reward * 1.25); // 25% more payout
    }
    
    const profit = isSuccess ? actualReward : -op.cost;`;
content = content.replace(anchor, newAnchor);

const uiAnchor = `<span className="text-green-400">Reward: {op.reward.toLocaleString()} ‡</span>`;
const newUiAnchor = `<span className="text-green-400">
                            Reward: {
                              activeCharacter?.perks?.includes('sith_intimidation') 
                              ? Math.floor(op.reward * 1.25).toLocaleString() 
                              : op.reward.toLocaleString()
                            } ‡
                            {activeCharacter?.perks?.includes('sith_intimidation') && <span className="text-xs ml-1 text-[#ef4444]">(+25%)</span>}
                          </span>`;
content = content.replace(uiAnchor, newUiAnchor);

writeFileSync('src/components/Syndicates.tsx', content);
