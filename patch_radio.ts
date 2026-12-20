import { readFileSync, writeFileSync } from 'fs';

let radio = readFileSync('src/components/HolonetRadio.tsx', 'utf-8');
const anchor = `  const [isOpen, setIsOpen] = useState(false);`;
const hook = `  const [isOpen, setIsOpen] = useState(false);
  if (TRACKS.length === 0) return null;`;
if (!radio.includes('if (TRACKS.length === 0) return null;')) {
    radio = radio.replace(anchor, hook);
    writeFileSync('src/components/HolonetRadio.tsx', radio);
}

let station = readFileSync('src/components/RadioStation.tsx', 'utf-8');
const anchor2 = `        <div className="flex flex-col gap-4">`;
const hook2 = `        <div className="flex flex-col gap-4">
          {stats.length === 0 && !loading && (
            <div className="glass-panel p-10 text-center opacity-50 uppercase tracking-widest text-xs">
              No frequencies detected. Radio is silent.
            </div>
          )}`;
if (!station.includes('No frequencies detected.')) {
    station = station.replace(anchor2, hook2);
    writeFileSync('src/components/RadioStation.tsx', station);
}

