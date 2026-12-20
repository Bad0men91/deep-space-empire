import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/TradeNetwork.tsx', 'utf-8');

const importAnchor = `import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';`;
const newImportAnchor = `import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getCurrentGalacticEvent } from '../lib/events';`;
content = content.replace(importAnchor, newImportAnchor);

const priceAnchor = `    const modifier = (hash / 50) + 0.5; // 0.5x to 2.5x base price
    prices[cargo] = Math.floor(BASE_PRICES[cargo as keyof typeof BASE_PRICES] * modifier);
  });
  return prices;
};`;

const newPriceLogic = `    let modifier = (hash / 50) + 0.5; // 0.5x to 2.5x base price
    
    // Apply Global Event Modifiers
    if (dayOffset === 0) {
      const activeEvent = getCurrentGalacticEvent();
      if (activeEvent.effect === 'spice_crash' && cargo === 'Spice') modifier *= 0.3;
      if (activeEvent.effect === 'beskar_boom' && cargo === 'Beskar') modifier *= 3.0;
      if (activeEvent.effect === 'kyber_boom' && cargo === 'Kyber Crystals (Illicit)') modifier *= 2.5;
      if (activeEvent.effect === 'imperial_crash' && cargo === 'Imperial Schematics') modifier *= 0.4;
    }
    
    prices[cargo] = Math.floor(BASE_PRICES[cargo as keyof typeof BASE_PRICES] * modifier);
  });
  return prices;
};`;

content = content.replace(priceAnchor, newPriceLogic);

const uiAnchor = `        <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Buy low, sell high. Watch out for Imperial patrols.</p>
      </div>`;

const newUi = `        <p className="text-[10px] tracking-[0.2em] uppercase opacity-60">Buy low, sell high. Watch out for Imperial patrols.</p>
      </div>
      
      <div className="bg-[#0b141e]/80 backdrop-blur-md border border-[#22d3ee]/30 p-4 mb-6 shadow-[0_0_15px_rgba(34,211,238,0.1)]">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 rounded-full bg-[#22d3ee] animate-ping" />
          <h3 className="text-[#22d3ee] font-black tracking-widest uppercase text-sm">HoloNet News Flash</h3>
        </div>
        <p className="text-white/80 font-mono text-sm">{getCurrentGalacticEvent().title}: {getCurrentGalacticEvent().description}</p>
      </div>`;

content = content.replace(uiAnchor, newUi);

writeFileSync('src/components/TradeNetwork.tsx', content);
