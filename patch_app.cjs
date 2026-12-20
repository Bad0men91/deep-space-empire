const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

if (!content.includes('GalacticTradeNetwork')) {
  content = content.replace('import TradeNetwork from "./components/TradeNetwork";', 'import TradeNetwork from "./components/TradeNetwork";\nimport GalacticTradeNetwork from "./components/GalacticTradeNetwork";');
  content = content.replace('<Route path="/trade" element={<TradeNetwork />} />', '<Route path="/trade" element={<TradeNetwork />} />\n          <Route path="/gtn" element={<GalacticTradeNetwork />} />');
  fs.writeFileSync('src/App.tsx', content);
}
