import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { SECTORS_LIST, TURF_OPERATIONS_CATALOG, GALAXY_PLANETS } from '../data/galaxyData';
import { TerritorySector, TurfOperation, Syndicate } from '../types';
import { getDb } from '../lib/firebase';
import { collection, onSnapshot, doc, updateDoc, increment, addDoc } from 'firebase/firestore';
import { Flag, Shield, Target, AlertTriangle, Crosshair, Globe, Layers, Zap, RefreshCw, Radio } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';
import * as d3 from 'd3';

// Astrogation coordinates matching the Galactic Nav-Computer (0-1000 scale)
interface MapPlanet {
  name: string;
  sectorId: string;
  sectorName: string;
  x: number;
  y: number;
  controllingFaction: string;
  security: string;
}

const getSectorForPlanet = (sector: string, planetName: string) => {
  const s = sector.toLowerCase();
  const p = planetName.toLowerCase();
  if (s.includes('core') || s.includes('colonies') || s.includes('deep core')) {
    return { sectorId: 'core_worlds', sectorName: 'Core Worlds Sector', faction: 'Dark Order' };
  }
  if (s.includes('Valdris')) {
    return { sectorId: 'mandalore_sector', sectorName: 'Valdris Sector', faction: 'Iron Vanguard' };
  }
  if (s.includes('Vossian')) {
    return { sectorId: 'hutt_space', sectorName: 'Voss Expanse & Shadow Corridor', faction: 'Voss Consortium' };
  }
  if (s.includes('unknown') || s.includes('wild') || p.includes('Veyron Abyss') || p.includes('Veyron Abyss') || p.includes('null terminus') || p.includes('dromund')) {
    return { sectorId: 'unknown_regions', sectorName: 'The Unknown Regions', faction: 'The Obsidian Hand' };
  }
  return { sectorId: 'outer_rim', sectorName: 'Outer Rim Territories', faction: p.includes('Pyroclast') ? 'The Obsidian Hand' : 'Independent' };
};

const GALAXY_MAP_PLANETS: MapPlanet[] = GALAXY_PLANETS.map(p => {
  const sec = getSectorForPlanet(p.sector, p.name);
  return {
    name: p.name,
    sectorId: sec.sectorId,
    sectorName: sec.sectorName,
    x: p.coordinates.x * 10,
    y: p.coordinates.y * 10,
    controllingFaction: sec.faction,
    security: p.securityRating
  };
});

// Faction Territory Polygons overlaying the exact 1000x1000 coordinate plane
interface SectorMapRegion {
  id: string;
  name: string;
  controllingFaction: string;
  color: string;
  fillOpacity: number;
  points: [number, number][];
  labelPos: [number, number];
}

const SECTOR_TERRITORIES: SectorMapRegion[] = [
  {
    id: 'core_worlds',
    name: 'Core Worlds Sector',
    controllingFaction: 'Dark Order',
    color: '#ef4444',
    fillOpacity: 0.22,
    points: [[410, 370], [620, 360], [640, 560], [580, 740], [440, 680], [390, 480]],
    labelPos: [500, 460]
  },
  {
    id: 'mandalore_sector',
    name: 'Valdris Enclave',
    controllingFaction: 'Iron Vanguard',
    color: '#06b6d4',
    fillOpacity: 0.22,
    points: [[170, 160], [450, 160], [480, 370], [340, 440], [170, 340]],
    labelPos: [310, 260]
  },
  {
    id: 'unknown_regions',
    name: 'The Unknown Regions & Veyron Abyss Rift',
    controllingFaction: 'The Obsidian Hand',
    color: '#a855f7',
    fillOpacity: 0.25,
    points: [[650, 80], [950, 80], [960, 330], [750, 350], [640, 230]],
    labelPos: [810, 190]
  },
  {
    id: 'hutt_space',
    name: 'Voss Expanse & Shadow Corridor',
    controllingFaction: 'The Obsidian Hand',
    color: '#a855f7',
    fillOpacity: 0.22,
    points: [[590, 370], [920, 370], [920, 610], [670, 650], [580, 520]],
    labelPos: [760, 460]
  },
  {
    id: 'outer_rim',
    name: 'Outer Rim Territories',
    controllingFaction: 'Rebels',
    color: '#f59e0b',
    fillOpacity: 0.2,
    points: [[80, 520], [370, 520], [590, 740], [940, 660], [940, 940], [80, 940]],
    labelPos: [490, 830]
  }
];

export default function TerritoryWar() {
  const { activeCharacter } = useCharacter();
  const [sectors, setSectors] = useState<TerritorySector[]>(SECTORS_LIST);
  const [selectedSector, setSelectedSector] = useState<TerritorySector | null>(SECTORS_LIST[0]);
  const [syndicates, setSyndicates] = useState<Syndicate[]>([]);
  const [activeTab, setActiveTab] = useState<'heatmap' | 'turf_ops' | 'syndicates'>('heatmap');
  const [heatmapLayer, setHeatmapLayer] = useState<'dominion' | 'flashpoints' | 'fleets'>('dominion');
  const [executingOpId, setExecutingOpId] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<any>(null);

  useEffect(() => {
    const db = getDb();
    const unsub = onSnapshot(collection(db, 'syndicates'), snap => {
      const synList = snap.docs.map(d => ({ id: d.id, ...d.data() } as Syndicate));
      setSyndicates(synList);
    });
    return () => unsub();
  }, []);

  // Render D3 Galaxy Starmap with Transparent Territory Overlays
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || activeTab !== 'heatmap') return;

    const width = 1000;
    const height = 1000;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', [0, 0, width, height]);

    const g = svg.append('g');

    // Pan & Zoom identical to Galactic Nav-Computer
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    svg.call(zoom as any);
    zoomRef.current = zoom;

    // Background Gradient Defs
    const defs = svg.append('defs');
    
    // Core glow filter
    const filter = defs.append('filter')
      .attr('id', 'territory-glow')
      .attr('x', '-30%').attr('y', '-30%')
      .attr('width', '160%').attr('height', '160%');
    filter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
    filter.append('feComposite').attr('in', 'SourceGraphic').attr('in2', 'blur').attr('operator', 'over');

    // Draw 400 Starfield dots
    for (let i = 0; i < 400; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      const r = Math.random() * 1.5;
      const opacity = Math.random() * 0.5 + 0.1;
      g.append('circle')
        .attr('cx', sx)
        .attr('cy', sy)
        .attr('r', r)
        .attr('fill', 'white')
        .attr('fill-opacity', opacity);
    }

    // Grid Lines (100px step, muted cyan)
    for (let i = 0; i <= 1000; i += 100) {
      g.append('line')
        .attr('x1', 0).attr('y1', i).attr('x2', 1000).attr('y2', i)
        .attr('stroke', '#22d3ee').attr('stroke-opacity', 0.08);
      g.append('line')
        .attr('x1', i).attr('y1', 0).attr('x2', i).attr('y2', 1000)
        .attr('stroke', '#22d3ee').attr('stroke-opacity', 0.08);
    }

    // Concentric Range Rings from Galaxy Core (500,500)
    [150, 280, 420].forEach(r => {
      g.append('circle')
        .attr('cx', 500).attr('cy', 500).attr('r', r)
        .attr('fill', 'none')
        .attr('stroke', '#22d3ee')
        .attr('stroke-opacity', 0.12)
        .attr('stroke-dasharray', '5,5');
    });

    // Hyperlane Trade Routes (Hydian Way & Corellian Run)
    const hyperlanes = [
      [[200, 850], [500, 500]], // Hoth -> Coruscant
      [[500, 500], [300, 300]], // Coruscant -> Mandalore
      [[500, 500], [650, 400]], // Coruscant -> Nar Shaddaa
      [[650, 400], [850, 220]], // Nar Shaddaa -> Korriban
      [[500, 500], [700, 600]], // Coruscant -> Kashyyyk
      [[700, 600], [800, 800]], // Kashyyyk -> Tatooine
      [[800, 800], [720, 840]], // Tatooine -> Mustafar
    ];

    hyperlanes.forEach(([p1, p2]) => {
      g.append('line')
        .attr('x1', p1[0]).attr('y1', p1[1])
        .attr('x2', p2[0]).attr('y2', p2[1])
        .attr('stroke', '#38bdf8')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '6,4')
        .attr('stroke-opacity', 0.25);
    });

    // Draw Transparent Colored Territory Polygons
    const territoryGroup = g.append('g').attr('class', 'territories');

    SECTOR_TERRITORIES.forEach(region => {
      const secData = sectors.find(s => s.id === region.id);
      const isSelected = selectedSector?.id === region.id;
      const polyString = region.points.map(p => p.join(',')).join(' ');

      territoryGroup.append('polygon')
        .attr('points', polyString)
        .attr('fill', region.color)
        .attr('fill-opacity', isSelected ? 0.38 : region.fillOpacity)
        .attr('stroke', region.color)
        .attr('stroke-width', isSelected ? 2.5 : 1.5)
        .attr('stroke-dasharray', isSelected ? 'none' : '6,3')
        .attr('class', 'cursor-pointer transition-all duration-300')
        .style('filter', isSelected ? 'url(#territory-glow)' : 'none')
        .on('click', () => {
          if (secData) {
            setSelectedSector(secData);
            playTerminalSfx('select');
          }
        })
        .on('mouseover', function() {
          d3.select(this)
            .transition().duration(200)
            .attr('fill-opacity', 0.4)
            .attr('stroke-width', 2.5);
        })
        .on('mouseout', function() {
          d3.select(this)
            .transition().duration(200)
            .attr('fill-opacity', isSelected ? 0.38 : region.fillOpacity)
            .attr('stroke-width', isSelected ? 2.5 : 1.5);
        });

      // Territory Floating Label Tag
      const labelG = territoryGroup.append('g')
        .attr('transform', `translate(${region.labelPos[0]}, ${region.labelPos[1]})`)
        .attr('class', 'cursor-pointer pointer-events-none');

      labelG.append('rect')
        .attr('x', -85).attr('y', -16)
        .attr('width', 170).attr('height', 32)
        .attr('rx', 3)
        .attr('fill', '#05070a')
        .attr('fill-opacity', 0.85)
        .attr('stroke', isSelected ? '#ffffff' : region.color)
        .attr('stroke-width', isSelected ? 1.5 : 0.8);

      labelG.append('text')
        .attr('x', 0).attr('y', -2)
        .attr('text-anchor', 'middle')
        .attr('fill', '#ffffff')
        .attr('font-size', '10.5px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('font-weight', 'bold')
        .text(region.name.toUpperCase());

      const subtext = heatmapLayer === 'fleets' 
        ? `FLEET: ${secData?.defenseFleetStrength || 80}%` 
        : `${secData?.controllingFaction || region.controllingFaction}`;

      labelG.append('text')
        .attr('x', 0).attr('y', 10)
        .attr('text-anchor', 'middle')
        .attr('fill', region.color)
        .attr('font-size', '9px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('font-weight', 'bold')
        .text(subtext.toUpperCase());

      // Flashpoint Pulse Alert Indicator
      if (secData?.flashpointActive && heatmapLayer !== 'fleets') {
        const fpG = territoryGroup.append('g')
          .attr('transform', `translate(${region.labelPos[0] + 75}, ${region.labelPos[1] - 15})`);

        fpG.append('circle')
          .attr('r', 12)
          .attr('fill', '#ef4444')
          .attr('fill-opacity', 0.3)
          .attr('class', 'animate-ping');

        fpG.append('circle')
          .attr('r', 6)
          .attr('fill', '#ef4444');
      }
    });

    // Draw Planets identical to Nav-Computer
    const planetNode = g.selectAll('.planet')
      .data(GALAXY_MAP_PLANETS)
      .join('g')
      .attr('class', 'planet cursor-pointer')
      .attr('transform', (d: any) => `translate(${d.x},${d.y})`)
      .on('click', (event, d: any) => {
        const matchedSec = sectors.find(s => s.id === d.sectorId);
        if (matchedSec) {
          setSelectedSector(matchedSec);
          playTerminalSfx('select');
        }
      })
      .on('mouseover', function() {
        d3.select(this).select('circle.ring')
          .transition().duration(200)
          .attr('r', 20)
          .attr('stroke-opacity', 1);
      })
      .on('mouseout', function() {
        d3.select(this).select('circle.ring')
          .transition().duration(200)
          .attr('r', 12)
          .attr('stroke-opacity', 0.4);
      });

    planetNode.append('circle')
      .attr('class', 'ring')
      .attr('r', 12)
      .attr('fill', 'none')
      .attr('stroke', '#22d3ee')
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', 1);

    planetNode.append('circle')
      .attr('r', 4.5)
      .attr('fill', (d: any) => {
        if (d.controllingFaction === 'Dark Order') return '#ef4444';
        if (d.controllingFaction === 'The Obsidian Hand') return '#a855f7';
        if (d.controllingFaction === 'Rebels') return '#f59e0b';
        if (d.controllingFaction === 'Iron Vanguard') return '#06b6d4';
        return '#22d3ee';
      });

    planetNode.append('text')
      .text((d: any) => d.name)
      .attr('x', 16)
      .attr('y', 4)
      .attr('fill', 'white')
      .style('font-size', '12px')
      .style('font-family', 'Share Tech Mono, monospace')
      .style('font-weight', 'bold')
      .style('text-transform', 'uppercase')
      .style('pointer-events', 'none');

  }, [sectors, selectedSector, activeTab, heatmapLayer]);

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomRef.current) return;
    d3.select(svgRef.current)
      .transition().duration(500)
      .call(zoomRef.current.transform, d3.zoomIdentity);
  };

  const handleRunTurfOp = async (op: TurfOperation) => {
    if (!activeCharacter) return;
    playTerminalSfx('click');
    setExecutingOpId(op.id);

    setTimeout(async () => {
      setExecutingOpId(null);
      const isSuccess = Math.random() > 0.25;
      const db = getDb();

      if (isSuccess) {
        playTerminalSfx('reward');
        const updatedSectors = sectors.map(sec => {
          if (sec.id === op.sectorId) {
            const currentInf = sec.influence[activeCharacter.faction as keyof typeof sec.influence] || 10;
            return {
              ...sec,
              influence: {
                ...sec.influence,
                [activeCharacter.faction]: Math.min(100, currentInf + op.influenceGain)
              }
            };
          }
          return sec;
        });
        setSectors(updatedSectors);

        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(op.creditReward),
          'stats.turfOpsCompleted': increment(1)
        });

        await addDoc(collection(db, 'captain_logs'), {
          characterId: activeCharacter.id,
          characterName: activeCharacter.name,
          title: `Territory War: ${op.name}`,
          entryType: 'Syndicate Intel',
          planetOrSector: op.sectorName,
          content: `Covert operation completed in ${op.sectorName}. Increased ${activeCharacter.faction} influence by +${op.influenceGain}% and collected ${op.creditReward} credits.`,
          classification: 'Top Secret',
          stardate: `ST-${Date.now().toString().slice(-6)}`,
          timestamp: Date.now()
        });

        alert(`OPERATION SUCCESS! Secured +${op.influenceGain}% influence for ${activeCharacter.faction} and earned ${op.creditReward} credits.`);
      } else {
        playTerminalSfx('error');
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(-op.riskPenalty)
        });
        alert(`OPERATION COMPROMISED! Patrol intercepted strike team. Lost ${op.riskPenalty} credits.`);
      }
    }, 1200);
  };

  const getFactionColor = (faction: string) => {
    if (faction === 'Dark Order') return { text: 'text-red-400', bg: 'bg-red-500', hex: '#ef4444', border: 'border-red-500' };
    if (faction === 'The Obsidian Hand') return { text: 'text-purple-400', bg: 'bg-purple-500', hex: '#a855f7', border: 'border-purple-500' };
    if (faction === 'Rebels') return { text: 'text-amber-400', bg: 'bg-amber-400', hex: '#f59e0b', border: 'border-amber-500' };
    if (faction === 'Iron Vanguard') return { text: 'text-cyan-400', bg: 'bg-cyan-400', hex: '#06b6d4', border: 'border-cyan-500' };
    return { text: 'text-emerald-400', bg: 'bg-emerald-400', hex: '#10b981', border: 'border-emerald-500' };
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 flex flex-col h-[calc(100dvh-140px)] md:h-[calc(100dvh-160px)] px-4">
      {/* Top Header Bar matching Galactic Nav-Computer */}
      <div className="shrink-0 flex flex-wrap justify-between items-end gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-[var(--color-primary)] tracking-widest uppercase flex items-center gap-3">
            <Globe className="animate-pulse" /> Galactic Territory Nav-Computer
          </h1>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--color-primary-muted)] opacity-60">
            Real-time faction dominion, flashpoints, and turf operations across the galaxy.
          </p>
        </div>

        {/* View Mode Tabs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('heatmap')}
            className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'heatmap' ? 'bg-[var(--color-primary)] text-black' : 'bg-black/40 text-slate-300 hover:text-white border border-[var(--color-border)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> 1. Astrogation Heatmap
          </button>
          <button
            onClick={() => setActiveTab('turf_ops')}
            className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'turf_ops' ? 'bg-[var(--color-primary)] text-black' : 'bg-black/40 text-slate-300 hover:text-white border border-[var(--color-border)]'
            }`}
          >
            <Target className="w-3.5 h-3.5" /> 2. Covert Operations
          </button>
          <button
            onClick={() => setActiveTab('syndicates')}
            className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'syndicates' ? 'bg-[var(--color-primary)] text-black' : 'bg-black/40 text-slate-300 hover:text-white border border-[var(--color-border)]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" /> 3. Syndicates
          </button>
        </div>
      </div>

      {/* TAB 1: HEATMAP STAGING (MATCHING ROLEPLAY HUB NAV-COMPUTER LAYOUT) */}
      {activeTab === 'heatmap' && (
        <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden min-h-0">
          {/* Interactive Nav-Computer Starmap with Territory Overlays */}
          <div className="flex-1 relative glass-panel border-[var(--color-border)] rounded overflow-hidden min-h-[400px] md:min-h-0">
            {/* Top-Left Starmap HUD Controls */}
            <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2 pointer-events-auto">
              <div className="text-[10px] uppercase font-mono text-[var(--color-primary-muted)] bg-[var(--color-bg-main)]/90 px-2.5 py-1 border border-[var(--color-border)] shadow-md">
                Sector Map: Active
              </div>

              {/* Layer Controls */}
              <div className="flex items-center bg-[var(--color-bg-main)]/90 border border-[var(--color-border)] rounded p-0.5 shadow-md">
                <button
                  onClick={() => setHeatmapLayer('dominion')}
                  className={`px-2 py-0.5 text-[9px] font-mono uppercase font-bold rounded transition-all cursor-pointer ${
                    heatmapLayer === 'dominion' ? 'bg-[var(--color-primary)] text-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Dominion
                </button>
                <button
                  onClick={() => setHeatmapLayer('flashpoints')}
                  className={`px-2 py-0.5 text-[9px] font-mono uppercase font-bold rounded transition-all cursor-pointer ${
                    heatmapLayer === 'flashpoints' ? 'bg-red-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Flashpoints
                </button>
                <button
                  onClick={() => setHeatmapLayer('fleets')}
                  className={`px-2 py-0.5 text-[9px] font-mono uppercase font-bold rounded transition-all cursor-pointer ${
                    heatmapLayer === 'fleets' ? 'bg-cyan-500 text-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Fleets
                </button>
              </div>

              <button
                onClick={handleResetZoom}
                className="px-2 py-1 bg-[var(--color-bg-main)]/90 hover:bg-black text-[9px] font-mono uppercase border border-[var(--color-border)] text-slate-300 hover:text-white rounded flex items-center gap-1 shadow-md cursor-pointer"
                title="Reset View"
              >
                <RefreshCw size={10} /> Reset
              </button>
            </div>

            {/* Bottom-Left Faction Legend */}
            <div className="absolute bottom-3 left-3 z-10 bg-[var(--color-bg-main)]/90 backdrop-blur-md p-2.5 rounded border border-[var(--color-border)] text-[9px] font-mono space-y-1 pointer-events-none">
              <div className="uppercase font-bold text-[var(--color-primary)] mb-0.5">Faction Territories:</div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-slate-300">Dark Order (Core Worlds)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                <span className="text-slate-300">The Obsidian Hand (Unknown & Voss Expanse)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="text-slate-300">Free Star Coalition (Outer Rim)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span className="text-slate-300">Valkyrian Clans (Enclave)</span>
              </div>
            </div>

            {/* Canvas / SVG Starmap */}
            <div ref={containerRef} className="w-full h-full cursor-move crt-overlay-safe bg-[#05070a]">
              <svg ref={svgRef} className="w-full h-full" />
            </div>
          </div>

          {/* Right-Hand Tactical Dossier Panel matching Nav-Computer */}
          <div className="w-full md:w-[350px] lg:w-[400px] shrink-0 glass-panel border border-[var(--color-border)] p-6 flex flex-col h-[50%] md:h-full overflow-y-auto">
            {selectedSector ? (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-5">
                <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-4">
                  <div className="w-14 h-14 border border-[var(--color-primary)] rounded-full flex items-center justify-center bg-[var(--color-bg-deep)] shrink-0">
                    <Flag className="text-[var(--color-primary)]" size={26} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black uppercase tracking-widest text-white leading-tight">
                      {selectedSector.name}
                    </h2>
                    <div className={`text-[10px] uppercase font-bold tracking-widest mt-1 ${getFactionColor(selectedSector.controllingFaction).text}`}>
                      Dominion: {selectedSector.controllingFaction}
                    </div>
                  </div>
                </div>

                {/* Flashpoint Status */}
                {selectedSector.flashpointActive && (
                  <div className="bg-red-950/40 border border-red-500/50 p-3 rounded">
                    <div className="flex items-center gap-2 text-red-400 text-xs font-bold uppercase tracking-wider mb-1">
                      <AlertTriangle size={13} className="animate-pulse" /> Active Flashpoint Zone
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {selectedSector.flashpointDescription}
                    </p>
                  </div>
                )}

                {/* Influence Distribution */}
                <div className="space-y-3">
                  <div className="text-[11px] font-bold text-[var(--color-primary)] uppercase tracking-widest border-b border-[var(--color-border)] pb-1.5 flex items-center gap-2">
                    <Layers size={13} /> Sector Influence & Dominion
                  </div>

                  {Object.entries(selectedSector.influence).map(([faction, pct]) => {
                    const fc = getFactionColor(faction);
                    return (
                      <div key={faction} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className={`font-bold ${fc.text}`}>{faction}</span>
                          <span className="text-cyan-300">{pct}%</span>
                        </div>
                        <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className={`h-full ${fc.bg} transition-all duration-500`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Key Sector Stats */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 bg-black/40 border border-[var(--color-border)] rounded">
                    <span className="text-[10px] text-[var(--color-text-muted)] block">TRIBUTE YIELD:</span>
                    <span className="text-emerald-400 font-bold">{selectedSector.tributeYieldDaily} cr/day</span>
                  </div>
                  <div className="p-2.5 bg-black/40 border border-[var(--color-border)] rounded">
                    <span className="text-[10px] text-[var(--color-text-muted)] block">FLEET READINESS:</span>
                    <span className="text-cyan-300 font-bold">{selectedSector.defenseFleetStrength}%</span>
                  </div>
                </div>

                {/* Covert Operation Launch Action */}
                <div className="pt-2 border-t border-[var(--color-border)]">
                  <button
                    onClick={() => setActiveTab('turf_ops')}
                    className="w-full py-3 bg-[var(--color-primary)] hover:opacity-90 text-black font-black uppercase tracking-widest text-xs rounded flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/10 transition-all cursor-pointer"
                  >
                    <Target size={15} /> Launch Operations in {selectedSector.name.split(' ')[0]}
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                <Crosshair size={48} className="mb-4 text-[var(--color-primary-muted)]" />
                <span className="text-xs uppercase tracking-widest font-mono text-[var(--color-primary-muted)]">
                  Select target sector<br />on the nav-computer
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: COVERT TURF OPERATIONS */}
      {activeTab === 'turf_ops' && (
        <div className="flex-1 glass-panel p-6 overflow-y-auto space-y-5">
          <div className="border-b border-[var(--color-border)] pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black uppercase text-white tracking-wider">
                Covert Turf Operations & Tactical Strikes
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Deploy strike teams into hostile territories to expand influence and capture tribute.
              </p>
            </div>
            {selectedSector && (
              <div className="text-xs font-mono text-cyan-300 bg-black/50 border border-[var(--color-border)] px-3 py-1.5 rounded">
                Target Sector: <span className="text-white font-bold">{selectedSector.name}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TURF_OPERATIONS_CATALOG.map(op => (
              <div
                key={op.id}
                className="p-4 bg-black/40 border border-[var(--color-border)] hover:border-[var(--color-primary)] rounded-lg space-y-3 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm text-white uppercase">{op.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                      op.difficulty === 'Easy' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' :
                      op.difficulty === 'Medium' ? 'bg-amber-950 text-amber-300 border border-amber-500/40' :
                      'bg-red-950 text-red-300 border border-red-500/40'
                    }`}>
                      {op.difficulty}
                    </span>
                  </div>
                  <div className="text-xs text-cyan-300 font-mono">{op.sectorName}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{op.description}</p>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="p-2.5 bg-black/60 rounded border border-slate-800 text-xs font-mono space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Influence Yield:</span>
                      <span className="text-cyan-300 font-bold">+{op.influenceGain}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Credit Bounty:</span>
                      <span className="text-emerald-400 font-bold">+{op.creditReward} cr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Risk Hazard:</span>
                      <span className="text-red-400 font-bold">-{op.riskPenalty} cr</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRunTurfOp(op)}
                    disabled={executingOpId === op.id}
                    className="w-full py-2.5 bg-[var(--color-primary)] hover:opacity-90 text-black font-black uppercase tracking-wider text-xs rounded flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Target className="w-4 h-4" />
                    {executingOpId === op.id ? 'Deploying Strike Team...' : 'Launch Covert Strike'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: GALACTIC SYNDICATES */}
      {activeTab === 'syndicates' && (
        <div className="flex-1 glass-panel p-6 overflow-y-auto space-y-5">
          <div className="border-b border-[var(--color-border)] pb-3">
            <h2 className="text-xl font-black uppercase text-white tracking-wider">
              Underworld Crime Syndicates & Cartels
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Player-created crime syndicates controlling shadow markets, contraband smuggling, and territory rackets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {syndicates.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400 text-xs font-mono">
                No active player syndicates chartered yet. Form one in the Underworld Exchange!
              </div>
            ) : (
              syndicates.map(syn => (
                <div key={syn.id} className="p-4 bg-black/40 border border-[var(--color-border)] rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm text-white uppercase">{syn.name}</span>
                    <span className="text-xs text-purple-300 font-mono">Tier {syn.level}</span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono">Leader: {syn.leaderName}</div>
                  <div className="p-2 bg-black/60 rounded text-xs font-mono flex justify-between">
                    <span className="text-slate-400">Syndicate Vault:</span>
                    <span className="text-emerald-400 font-bold">{syn.treasuryCredits} cr</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
