import { readFileSync, writeFileSync } from 'fs';

let station = readFileSync('src/components/RadioStation.tsx', 'utf-8');
const anchor2 = `        <p className="text-xs uppercase tracking-widest text-[var(--color-primary-muted)] opacity-60">The Galaxy's Top Hits</p>
        </div>
        <BarChart2 className="text-[var(--color-primary-muted)] opacity-20" size={48} />
      </div>
      
      <div className="flex flex-col gap-4">`;
if (station.includes('The Galaxy')) {
    station = station.replace(anchor2, anchor2 + `\n          {stats.length === 0 && !loading && (
            <div className="glass-panel p-10 text-center opacity-50 uppercase tracking-widest text-xs">
              No frequencies detected. Radio is silent.
            </div>
          )}`);
    writeFileSync('src/components/RadioStation.tsx', station);
}

