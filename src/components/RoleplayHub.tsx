import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { collection, query, getDocs, where, doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { InventoryItem, PlanetaryCoordinate } from '../types';
import { GALAXY_PLANETS } from '../data/galaxyData';
import { PLANETS as DEFAULT_PLANETS } from '../lib/locations';
import RoleplayChat from './RoleplayChat';
import StarshipTransitModal from './StarshipTransitModal';
import { useCharacter } from '../contexts/CharacterContext';
import { 
  Globe, MapPin, ArrowLeft, Key, Crosshair, Navigation, 
  Fuel, Lock, AlertTriangle, Ship as ShipIcon, Search, 
  Compass, Radio, Zap, Shield, Sparkles, Layers, RefreshCw,
  Eye, Terminal, ChevronRight, Activity
} from 'lucide-react';
import * as d3 from 'd3';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';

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
    fillOpacity: 0.18,
    points: [[410, 370], [620, 360], [640, 560], [580, 740], [440, 680], [390, 480]],
    labelPos: [500, 430]
  },
  {
    id: 'mandalore_sector',
    name: 'Valdris Enclave',
    controllingFaction: 'Iron Vanguard',
    color: '#06b6d4',
    fillOpacity: 0.18,
    points: [[170, 160], [450, 160], [480, 370], [340, 440], [170, 340]],
    labelPos: [310, 240]
  },
  {
    id: 'unknown_regions',
    name: 'Unknown Regions',
    controllingFaction: 'The Obsidian Hand',
    color: '#a855f7',
    fillOpacity: 0.2,
    points: [[650, 80], [950, 80], [960, 330], [750, 350], [640, 230]],
    labelPos: [810, 160]
  },
  {
    id: 'hutt_space',
    name: 'Voss Expanse Corridor',
    controllingFaction: 'Voss Consortium',
    color: '#a855f7',
    fillOpacity: 0.18,
    points: [[590, 370], [920, 370], [920, 610], [670, 650], [580, 520]],
    labelPos: [760, 440]
  },
  {
    id: 'outer_rim',
    name: 'Outer Rim Territories',
    controllingFaction: 'Rebels',
    color: '#f59e0b',
    fillOpacity: 0.16,
    points: [[80, 520], [370, 520], [590, 740], [940, 660], [940, 940], [80, 940]],
    labelPos: [490, 840]
  }
];

interface AnomalyScan {
  type: string;
  threatLevel: 'Low' | 'Moderate' | 'High' | 'Severe';
  coordinates: string;
  details: string;
}

export default function RoleplayHub() {
  const location = useLocation();
  const { activeCharacter, updateCharacter } = useCharacter();
  const db = getDb();
  const auth = getFirebaseAuth();

  const [selectedPlanetName, setSelectedPlanetName] = useState<string>('Aethelgard Prime');
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [estates, setEstates] = useState<InventoryItem[]>([]);
  const [isTransitOpen, setIsTransitOpen] = useState(false);

  // Handle incoming routing state (e.g. from invitations or transmissions)
  useEffect(() => {
    if (location.state?.planet) {
      setSelectedPlanetName(location.state.planet);
      if (location.state.location) {
        setSelectedLocation(location.state.location);
      }
      // Ensure character location matches
      if (activeCharacter && activeCharacter.currentPlanet?.toLowerCase() !== location.state.planet.toLowerCase()) {
        try {
          updateDoc(doc(db, 'characters', activeCharacter.id), {
            currentPlanet: location.state.planet
          });
        } catch (e) {
          console.warn("Character location sync in RoleplayHub failed:", e);
        }
      }
    }
  }, [location.state, activeCharacter?.id]);

  // Nav Computer Engine States
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [anomalyScan, setAnomalyScan] = useState<AnomalyScan | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [showTerritories, setShowTerritories] = useState(true);
  const [isJumping, setIsJumping] = useState(false);
  const [jumpProgress, setJumpProgress] = useState(0);

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Active Character Position
  const currentPlanetName = activeCharacter?.currentPlanet || 'Aethelgard Prime';

  // Resolved planet data
  const currentPlanetData = useMemo(() => {
    return GALAXY_PLANETS.find(p => p.name.toLowerCase() === currentPlanetName.toLowerCase()) || GALAXY_PLANETS[0];
  }, [currentPlanetName]);

  const selectedPlanetData = useMemo(() => {
    return GALAXY_PLANETS.find(p => p.name.toLowerCase() === selectedPlanetName.toLowerCase()) || GALAXY_PLANETS[0];
  }, [selectedPlanetName]);

  // Load User's Real Estates for Private Holo-Spaces
  useEffect(() => {
    const fetchEstates = async () => {
      if (!auth.currentUser) return;
      const q = query(collection(db, 'inventory'), where('userId', '==', auth.currentUser.uid), where('category', '==', 'real estate'));
      const snap = await getDocs(q);
      setEstates(snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem)));
    };
    fetchEstates();
  }, [auth.currentUser, db]);

  // Distance & Fuel Math
  const calculateDistance = (p1: PlanetaryCoordinate, p2: PlanetaryCoordinate) => {
    const dx = p1.coordinates.x - p2.coordinates.x;
    const dy = p1.coordinates.y - p2.coordinates.y;
    return Math.round(Math.sqrt(dx * dx + dy * dy) * 10);
  };

  const jumpDistance = useMemo(() => {
    return calculateDistance(currentPlanetData, selectedPlanetData);
  }, [currentPlanetData, selectedPlanetData]);

  // Filtered Planets
  const filteredPlanets = useMemo(() => {
    return GALAXY_PLANETS.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sector.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchSector = sectorFilter === 'ALL' || 
        (sectorFilter === 'DEEP_SPACE' && p.sector.includes('Wild') || p.sector.includes('Unknown') || p.sector.includes('Deep Space')) ||
        p.sector.toUpperCase().includes(sectorFilter.toUpperCase());

      return matchSearch && matchSector;
    });
  }, [searchQuery, sectorFilter]);

  // D3 Comprehensive Galaxy Map Rendering with Territory Polygons & Radar
  useEffect(() => {
    if (!svgRef.current || selectedLocation) return;

    const width = 1000;
    const height = 1000;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', [0, 0, width, height]);

    // Defs & Filters
    const defs = svg.append('defs');
    
    const glowFilter = defs.append('filter')
      .attr('id', 'nav-glow')
      .attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    glowFilter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'coloredBlur');
    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const g = svg.append('g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    svg.call(zoom as any);

    // Deep Space Background Stars
    const starCount = 350;
    for (let i = 0; i < starCount; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      const sr = Math.random() * 1.5 + 0.5;
      const opacity = Math.random() * 0.7 + 0.15;
      g.append('circle')
        .attr('cx', sx).attr('cy', sy).attr('r', sr)
        .attr('fill', '#ffffff')
        .attr('fill-opacity', opacity);
    }

    // Grid Coordinates
    for (let i = 0; i <= 1000; i += 100) {
      g.append('line')
        .attr('x1', 0).attr('y1', i).attr('x2', 1000).attr('y2', i)
        .attr('stroke', '#22d3ee').attr('stroke-opacity', 0.06);
      g.append('line')
        .attr('x1', i).attr('y1', 0).attr('x2', i).attr('y2', 1000)
        .attr('stroke', '#22d3ee').attr('stroke-opacity', 0.06);
    }

    // Hyperlanes
    const hyperlanes = [
      [[220, 850], [500, 480]], // Hoth -> Coruscant
      [[500, 480], [480, 550]], // Coruscant -> Corellia
      [[500, 480], [620, 320]], // Coruscant -> Mandalore
      [[500, 480], [750, 600]], // Coruscant -> Nar Shaddaa
      [[750, 600], [880, 220]], // Nar Shaddaa -> Korriban
      [[750, 600], [820, 780]], // Nar Shaddaa -> Tatooine
      [[820, 780], [700, 880]], // Tatooine -> Mustafar
      [[480, 550], [350, 650]], // Corellia -> Bespin
      [[880, 220], [980, 80]],  // Korriban -> Magnus-Gatto Prime
    ];

    hyperlanes.forEach(([p1, p2]) => {
      g.append('line')
        .attr('x1', p1[0]).attr('y1', p1[1])
        .attr('x2', p2[0]).attr('y2', p2[1])
        .attr('stroke', '#38bdf8')
        .attr('stroke-width', 1.2)
        .attr('stroke-dasharray', '5,4')
        .attr('stroke-opacity', 0.25);
    });

    // Faction Territory Polygons
    if (showTerritories) {
      const territoryGroup = g.append('g').attr('class', 'territories');
      SECTOR_TERRITORIES.forEach(region => {
        const polyString = region.points.map(p => p.join(',')).join(' ');

        territoryGroup.append('polygon')
          .attr('points', polyString)
          .attr('fill', region.color)
          .attr('fill-opacity', region.fillOpacity)
          .attr('stroke', region.color)
          .attr('stroke-width', 1.5)
          .attr('stroke-dasharray', '6,3')
          .style('filter', 'url(#nav-glow)');

        const labelG = territoryGroup.append('g')
          .attr('transform', `translate(${region.labelPos[0]}, ${region.labelPos[1]})`)
          .attr('class', 'pointer-events-none');

        labelG.append('rect')
          .attr('x', -65).attr('y', -12)
          .attr('width', 130).attr('height', 24)
          .attr('rx', 3)
          .attr('fill', '#05070a')
          .attr('fill-opacity', 0.85)
          .attr('stroke', region.color)
          .attr('stroke-width', 1);

        labelG.append('text')
          .attr('x', 0).attr('y', 0)
          .attr('text-anchor', 'middle')
          .attr('fill', '#ffffff')
          .attr('font-size', '8.5px')
          .attr('font-family', 'Share Tech Mono, monospace')
          .attr('font-weight', 'bold')
          .text(region.name.toUpperCase());

        labelG.append('text')
          .attr('x', 0).attr('y', 8)
          .attr('text-anchor', 'middle')
          .attr('fill', region.color)
          .attr('font-size', '7.5px')
          .attr('font-family', 'Share Tech Mono, monospace')
          .text(region.controllingFaction.toUpperCase());
      });
    }

    // Proximity Radar Sensor Rings
    const curX = currentPlanetData.coordinates.x * 10;
    const curY = currentPlanetData.coordinates.y * 10;

    const radarGroup = g.append('g').attr('class', 'radar-sensor-indicator');
    [
      { r: 150, label: '150 LY SCAN' },
      { r: 250, label: '250 LY PROXIMITY BOUNDARY' },
      { r: 450, label: '450 LY VECTOR PERIMETER' }
    ].forEach(range => {
      radarGroup.append('circle')
        .attr('cx', curX).attr('cy', curY).attr('r', range.r)
        .attr('fill', 'none')
        .attr('stroke', '#06b6d4')
        .attr('stroke-opacity', 0.25)
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4');

      radarGroup.append('text')
        .attr('x', curX).attr('y', curY - range.r - 2)
        .attr('text-anchor', 'middle')
        .attr('fill', '#06b6d4')
        .attr('font-size', '7.5px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('opacity', 0.6)
        .text(range.label);
    });

    // Outer Pulsing Radar
    radarGroup.append('circle')
      .attr('cx', curX).attr('cy', curY).attr('r', 250)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.5)
      .attr('class', 'animate-ping')
      .style('transform-origin', `${curX}px ${curY}px`);

    // Hyperspace Trajectory Vector Line (Current -> Selected)
    if (selectedPlanetData.name.toLowerCase() !== currentPlanetData.name.toLowerCase()) {
      const selX = selectedPlanetData.coordinates.x * 10;
      const selY = selectedPlanetData.coordinates.y * 10;

      const vectorG = g.append('g').attr('class', 'vector-trajectory');
      vectorG.append('line')
        .attr('x1', curX).attr('y1', curY)
        .attr('x2', selX).attr('y2', selY)
        .attr('stroke', jumpDistance <= 250 ? '#10b981' : '#f59e0b')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '6,4')
        .attr('stroke-opacity', 0.85);

      const midX = (curX + selX) / 2;
      const midY = (curY + selY) / 2;
      const tagG = vectorG.append('g').attr('transform', `translate(${midX}, ${midY})`);

      tagG.append('rect')
        .attr('x', -40).attr('y', -10)
        .attr('width', 80).attr('height', 20)
        .attr('rx', 3)
        .attr('fill', '#020617')
        .attr('stroke', jumpDistance <= 250 ? '#10b981' : '#f59e0b')
        .attr('stroke-width', 1);

      tagG.append('text')
        .attr('x', 0).attr('y', 3)
        .attr('text-anchor', 'middle')
        .attr('fill', '#ffffff')
        .attr('font-size', '8px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('font-weight', 'bold')
        .text(`${jumpDistance} LY VECTOR`);
    }

    // Planetary Nodes
    const planetNodes = g.selectAll('.planet-node')
      .data(GALAXY_PLANETS)
      .join('g')
      .attr('class', 'planet-node cursor-pointer')
      .attr('transform', d => `translate(${d.coordinates.x * 10}, ${d.coordinates.y * 10})`)
      .on('click', (event, d) => {
        setSelectedPlanetName(d.name);
        playTerminalSfx('select');
      });

    planetNodes.each(function(d) {
      const isCur = d.name.toLowerCase() === currentPlanetData.name.toLowerCase();
      const isSel = d.name.toLowerCase() === selectedPlanetData.name.toLowerCase();
      const node = d3.select(this);

      if (isCur) {
        node.append('circle')
          .attr('r', 16)
          .attr('fill', '#10b981')
          .attr('fill-opacity', 0.25)
          .attr('stroke', '#10b981')
          .attr('stroke-width', 1.5)
          .attr('class', 'animate-pulse');

        node.append('circle').attr('r', 6).attr('fill', '#10b981');
      } else if (isSel) {
        node.append('circle')
          .attr('r', 14)
          .attr('fill', '#f59e0b')
          .attr('fill-opacity', 0.3)
          .attr('stroke', '#f59e0b')
          .attr('stroke-width', 2);

        node.append('circle').attr('r', 5).attr('fill', '#f59e0b');
      } else {
        node.append('circle')
          .attr('r', 10)
          .attr('fill', 'none')
          .attr('stroke', '#38bdf8')
          .attr('stroke-opacity', 0.4)
          .attr('stroke-width', 1);

        node.append('circle')
          .attr('r', 4)
          .attr('fill', '#38bdf8');
      }

      node.append('text')
        .attr('x', 14)
        .attr('y', 4)
        .attr('fill', isCur ? '#10b981' : isSel ? '#f59e0b' : '#ffffff')
        .attr('font-size', '10px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('font-weight', 'bold')
        .text(d.name.toUpperCase());
    });

  }, [currentPlanetData, selectedPlanetData, jumpDistance, showTerritories, selectedLocation]);

  // Execute Direct Hyperspace Jump
  const handleExecuteHyperspaceJump = async () => {
    if (!activeCharacter) return;
    if (selectedPlanetName.toLowerCase() === currentPlanetName.toLowerCase()) return;

    setIsJumping(true);
    setJumpProgress(0);
    playTerminalSound('power', 0.9);

    const interval = setInterval(() => {
      setJumpProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 20;
      });
    }, 400);

    setTimeout(async () => {
      clearInterval(interval);
      try {
        await updateCharacter(activeCharacter.id, {
          currentPlanet: selectedPlanetName
        });
        setIsJumping(false);
        playTerminalSfx('confirm');
      } catch (err) {
        console.error("Jump failed:", err);
        setIsJumping(false);
      }
    }, 2400);
  };

  // Perform Deep Space Anomaly Scan
  const handlePerformAnomalyScan = () => {
    setIsScanning(true);
    setAnomalyScan(null);
    playTerminalSound('holo', 0.7);

    setTimeout(() => {
      const anomalies = [
        { type: 'Derelict Dreadnought Beacon', threatLevel: 'Moderate' as const, coordinates: `${selectedPlanetData.coordinates.x + 2.4}, ${selectedPlanetData.coordinates.y - 1.8}`, details: 'Ancient Concord warship drifting in silent orbit. Comms emit fragmented distress loops.' },
        { type: 'Uncharted Starcore Geode', threatLevel: 'Low' as const, coordinates: `${selectedPlanetData.coordinates.x - 1.1}, ${selectedPlanetData.coordinates.y + 3.2}`, details: 'Harmonic resonance detected beneath crust. Suitable for starblade or tech crystal refinement.' },
        { type: 'Bounty Hunter Interdiction Snare', threatLevel: 'Severe' as const, coordinates: `${selectedPlanetData.coordinates.x + 0.8}, ${selectedPlanetData.coordinates.y + 0.5}`, details: 'Gravity-well generator deployed in outer hyperlane shadow. Syndicate ambush probable.' },
        { type: 'Obsidian Dark Side Nexus Flare', threatLevel: 'High' as const, coordinates: `${selectedPlanetData.coordinates.x + 4.1}, ${selectedPlanetData.coordinates.y - 4.1}`, details: 'Ancient burial crypt emitting dark side illusions and force disturbances.' },
        { type: 'Apex Predator Migration Swarm', threatLevel: 'Moderate' as const, coordinates: `${selectedPlanetData.coordinates.x - 3.5}, ${selectedPlanetData.coordinates.y - 2.1}`, details: 'Rare native beasts converging in planetary wilderness. High value beast capture opportunity.' }
      ];
      const randomAnomaly = anomalies[Math.floor(Math.random() * anomalies.length)];
      setAnomalyScan(randomAnomaly);
      setIsScanning(false);
      playTerminalSound('chime', 0.7);
    }, 1200);
  };

  // If inside a roleplay location (landing zone or estate)
  if (selectedLocation && selectedPlanetName) {
    const isPlayerOnTargetPlanet = selectedPlanetName.toLowerCase() === currentPlanetName.toLowerCase();

    if (!isPlayerOnTargetPlanet) {
      return (
        <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-6">
          <div className="p-8 rounded-3xl bg-slate-900/90 border-2 border-amber-500/50 shadow-2xl space-y-6 text-center backdrop-blur-md">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/50 flex items-center justify-center mx-auto text-amber-400">
              <Lock className="w-8 h-8 animate-pulse" />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                ROLEPLAY FREQUENCY LOCKED • HYPERSPACE TRANSIT REQUIRED
              </span>
              <h2 className="text-2xl font-black text-white uppercase font-mono tracking-wider">
                Docked at {currentPlanetName}
              </h2>
              <p className="text-xs text-slate-300 max-w-lg mx-auto font-mono">
                Your character and starship are physically located in the <span className="text-amber-400 font-bold">{currentPlanetName}</span> system. Local planetary comms and roleplay in <span className="text-cyan-400 font-bold">{selectedPlanetName} // {selectedLocation}</span> are out of hyperspace range until your vessel arrives.
              </p>
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => setSelectedLocation(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs font-bold uppercase transition"
              >
                ← Return to Nav Computer
              </button>
              <button
                onClick={() => handleExecuteHyperspaceJump()}
                className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-white text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-cyan-500/20"
              >
                ⚡ Jump to {selectedPlanetName}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
          <button
            onClick={() => setSelectedLocation(null)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs font-bold uppercase border border-slate-700 transition"
          >
            <ArrowLeft size={14} /> Back to Nav Computer Map
          </button>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
            Sector Channel: {selectedPlanetName} // {selectedLocation}
          </span>
        </div>

        <RoleplayChat
          locationId={`${selectedPlanetName.toLowerCase()}_${selectedLocation.toLowerCase().replace(/\s+/g, '_')}`}
          locationName={`${selectedPlanetName} - ${selectedLocation}`}
        />
      </div>
    );
  }

  // Resolved Landing Zones from default planets list
  const defaultPlanetEntry = DEFAULT_PLANETS.find(p => p.name.toLowerCase() === selectedPlanetName.toLowerCase());
  const landingZones = defaultPlanetEntry?.locations || [
    'Capital Plaza & Starport',
    'Old Quarter Cantina',
    'High Council Chamber',
    'Underground Black Market',
    'Wilderness Perimeter'
  ];

  // Estates owned on this planet
  const matchingEstates = estates.filter(e => 
    e.name.toLowerCase().includes(selectedPlanetName.toLowerCase()) || 
    (e.description && e.description.toLowerCase().includes(selectedPlanetName.toLowerCase()))
  );

  const isCurrentPlanet = selectedPlanetName.toLowerCase() === currentPlanetName.toLowerCase();

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12">
      
      {/* 1. TOP NAV COMPUTER TELEMETRY BAR */}
      <div className="bg-[#05070a] border border-[var(--color-border)] rounded-2xl p-4 md:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-inner">
            <Compass size={22} className="animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-base md:text-xl font-black text-white uppercase font-mono tracking-widest flex items-center gap-2">
              Galactic Nav Computer & Roleplay Transceiver
            </h1>
            <p className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider">
              Tactical Astrogation Grid • Faction Borders • Landing Coordinates
            </p>
          </div>
        </div>

        {/* Real-time Status Badges */}
        <div className="flex items-center gap-3 font-mono text-xs flex-wrap">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
            <span className="text-slate-500">Current Dock:</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {currentPlanetName}
            </span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
            <span className="text-slate-500">Target Vector:</span>
            <span className="font-bold text-amber-400">{selectedPlanetName}</span>
          </div>

          <button
            onClick={() => setShowTerritories(!showTerritories)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition flex items-center gap-1.5 ${
              showTerritories ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40' : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            <Layers size={13} /> {showTerritories ? 'Borders: ON' : 'Borders: OFF'}
          </button>
        </div>
      </div>

      {/* 2. MAIN TWO-COLUMN DASHBOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: INTERACTIVE D3 GALAXY MAP (7 COLS) */}
        <div className="lg:col-span-7 bg-[#020408] border border-[var(--color-border)] rounded-2xl overflow-hidden shadow-2xl flex flex-col relative h-[520px] md:h-[640px]">
          
          {/* Map Floating HUD Filter Bar */}
          <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 bg-black/70 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
            <div className="relative flex-1 min-w-[140px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search Star Systems..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700 text-white text-[11px] font-mono pl-8 pr-2 py-1 rounded-lg focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              {['ALL', 'CORE', 'OUTER RIM', 'DEEP_SPACE'].map(sec => (
                <button
                  key={sec}
                  onClick={() => {
                    setSectorFilter(sec);
                    playTerminalSfx('click');
                  }}
                  className={`px-2 py-1 rounded text-[9px] font-mono font-bold uppercase transition ${
                    sectorFilter === sec ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {sec.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* D3 SVG Viewport */}
          <div ref={containerRef} className="flex-1 w-full h-full cursor-grab active:cursor-grabbing">
            <svg ref={svgRef} className="w-full h-full select-none" />
          </div>

          {/* Map Bottom Legend & Telemetry */}
          <div className="p-3 bg-slate-950/80 border-t border-slate-800/80 flex items-center justify-between font-mono text-[10px] text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Vessel Docked
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span> Target Vector
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span> Hyperlane Node
              </span>
            </div>

            <span>Coordinates: {selectedPlanetData.coordinates.x}, {selectedPlanetData.coordinates.y}</span>
          </div>

          {/* Jumping Hyperspace Overlay */}
          {isJumping && (
            <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-4 z-30">
              <Zap size={48} className="text-cyan-400 animate-bounce" />
              <div className="text-center space-y-1">
                <h3 className="text-base font-black text-white font-mono uppercase tracking-widest">
                  HYPERSPACE TRANSIT IN PROGRESS
                </h3>
                <p className="text-xs font-mono text-cyan-400">
                  Navigating Hyperlane to {selectedPlanetName}...
                </p>
              </div>
              <div className="w-64 bg-slate-800 h-2 rounded-full overflow-hidden border border-cyan-500/30">
                <div 
                  className="bg-cyan-400 h-full transition-all duration-300"
                  style={{ width: `${jumpProgress}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: PLANETARY DOSSIER & ROLEPLAY SECTOR HUBS (5 COLS) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Target System Dossier */}
          <div className="bg-[#05070a] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                  // {selectedPlanetData.sector}
                </span>
                <h2 className="text-2xl font-black text-white uppercase font-mono tracking-wide">
                  {selectedPlanetData.name}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase border bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                {selectedPlanetData.controllingFaction}
              </span>
            </div>

            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              {selectedPlanetData.description}
            </p>

            {/* Planetary Stats Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
                <span className="text-[10px] text-slate-500 uppercase block">Security Rating:</span>
                <span className="text-slate-200 font-bold truncate block">{selectedPlanetData.securityRating}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
                <span className="text-[10px] text-slate-500 uppercase block">Hazard Index:</span>
                <span className={`font-bold ${selectedPlanetData.hazardsLevel >= 4 ? 'text-red-400' : selectedPlanetData.hazardsLevel >= 3 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  Level {selectedPlanetData.hazardsLevel} / 5
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
                <span className="text-[10px] text-slate-500 uppercase block">Hyperspace Distance:</span>
                <span className="text-white font-bold">{jumpDistance} LY</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
                <span className="text-[10px] text-slate-500 uppercase block">Fuel Requirement:</span>
                <span className="text-cyan-400 font-bold truncate block">{selectedPlanetData.fuelRequired} Fuel Cells</span>
              </div>
            </div>

            {/* Jump Action Button */}
            {!isCurrentPlanet ? (
              <button
                onClick={handleExecuteHyperspaceJump}
                disabled={isJumping}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-mono font-black text-xs uppercase tracking-widest transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <Zap size={16} /> Engage Hyperdrive to {selectedPlanetName} ({jumpDistance} LY)
              </button>
            ) : (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center text-xs font-mono text-emerald-400 font-bold flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Vessel Currently Anchored in {selectedPlanetName} Orbit
              </div>
            )}

            {/* Deep Space Sensor Scan */}
            <div className="border-t border-slate-800 pt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
                  <Activity size={12} className="text-cyan-400" /> Orbital Sensor Array
                </span>
                <button
                  onClick={handlePerformAnomalyScan}
                  disabled={isScanning}
                  className="text-[10px] font-mono text-cyan-400 hover:text-white uppercase font-bold flex items-center gap-1 transition"
                >
                  <RefreshCw size={10} className={isScanning ? 'animate-spin' : ''} />
                  {isScanning ? 'Scanning Orbit...' : 'Scan Anomaly'}
                </button>
              </div>

              {anomalyScan && (
                <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs font-mono space-y-1">
                  <div className="flex justify-between items-center text-cyan-400 font-bold">
                    <span>{anomalyScan.type}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/40">
                      {anomalyScan.threatLevel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 font-sans">{anomalyScan.details}</p>
                </div>
              )}
            </div>
          </div>

          {/* Landing Zones & Roleplay Channels */}
          <div className="bg-[#05070a] border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-200 flex items-center gap-2">
                <MapPin size={14} className="text-cyan-400" /> Planetary Landing Zones ({landingZones.length})
              </h3>
              <span className="text-[10px] font-mono text-slate-500">Live Roleplay</span>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {landingZones.map((locName, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedLocation(locName);
                    playTerminalSfx('select');
                  }}
                  className="w-full p-3 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between text-left transition group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 group-hover:border-cyan-500/40 transition">
                      <Radio size={14} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-cyan-400 font-mono transition">
                        {locName}
                      </div>
                      <div className="text-[9px] font-mono text-slate-500">
                        {isCurrentPlanet ? 'Available for Entry' : 'Locked • Transit Required'}
                      </div>
                    </div>
                  </div>

                  <ChevronRight size={14} className="text-slate-500 group-hover:text-cyan-400 transition" />
                </button>
              ))}
            </div>

            {/* Matching Private Real Estates on this Planet */}
            {matchingEstates.length > 0 && (
              <div className="border-t border-slate-800 pt-3 space-y-2">
                <span className="text-[10px] font-mono font-bold uppercase text-amber-400 flex items-center gap-1.5">
                  <Key size={12} /> Your Private Deeds & Strongholds ({matchingEstates.length})
                </span>
                {matchingEstates.map(est => (
                  <button
                    key={est.id}
                    onClick={() => {
                      setSelectedLocation(est.name);
                      playTerminalSfx('select');
                    }}
                    className="w-full p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 flex items-center justify-between text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs font-mono text-amber-300 font-bold">
                      <Key size={12} /> {est.name}
                    </div>
                    <span className="text-[9px] font-mono text-amber-400 uppercase">Enter Stronghold</span>
                  </button>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Starship Transit Modal Fallback */}
      <StarshipTransitModal
        isOpen={isTransitOpen}
        onClose={() => setIsTransitOpen(false)}
        destinationPlanet={selectedPlanetName}
        onArrival={() => {
          setIsTransitOpen(false);
          playTerminalSfx('confirm');
        }}
      />
    </div>
  );
}
