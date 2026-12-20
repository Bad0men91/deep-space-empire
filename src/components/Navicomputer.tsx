import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { GALAXY_PLANETS } from '../data/galaxyData';
import { PlanetaryCoordinate, DeepSpaceAnomaly, Ship } from '../types';
import { getDb } from '../lib/firebase';
import { collection, addDoc, doc, updateDoc, increment, query, where, getDocs } from 'firebase/firestore';
import { Compass, Navigation as NavIcon, AlertTriangle, Shield, Fuel, Zap, Search, Skull, ArrowRight, CheckCircle, Radio, Sparkles, Box, Lock, Award, Crosshair, Radar, Globe, Layers, Filter } from 'lucide-react';
import { playTerminalSfx } from '../lib/terminalAudio';
import * as d3 from 'd3';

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

export default function Navicomputer() {
  const { activeCharacter } = useCharacter();
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetaryCoordinate>(GALAXY_PLANETS[0]);
  const [currentPlanet, setCurrentPlanet] = useState<string>(activeCharacter?.currentPlanet || 'Aethelgard Prime');
  const [isJumping, setIsJumping] = useState(false);
  const [jumpProgress, setJumpProgress] = useState(0);
  const [jumpStatusText, setJumpStatusText] = useState('');
  const [activeAnomaly, setActiveAnomaly] = useState<DeepSpaceAnomaly | null>(null);
  const [exploredRooms, setExploredRooms] = useState<string[]>([]);
  const [anomalyLogs, setAnomalyLogs] = useState<string[]>([]);
  const [combatPhase, setCombatPhase] = useState<"none" | "planning" | "resolving" | "destroyed">("none");
  const [powerAllocation, setPowerAllocation] = useState({ engines: 33, shields: 33, weapons: 34 });
  const [combatResult, setCombatResult] = useState<"victory" | "escaped" | "destroyed" | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'nearby' | 'core' | 'rim' | 'contested'>('all');
  const [activeShip, setActiveShip] = useState<Ship | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeCharacter?.currentPlanet) {
      setCurrentPlanet(activeCharacter.currentPlanet);
    }
  }, [activeCharacter]);

  // Load active character starship
  useEffect(() => {
    const loadShip = async () => {
      if (!activeCharacter?.id) return;
      try {
        const db = getDb();
        const shipQ = query(collection(db, 'ships'), where('characterId', '==', activeCharacter.id));
        const snap = await getDocs(shipQ);
        if (!snap.empty) {
          setActiveShip({ id: snap.docs[0].id, ...snap.docs[0].data() } as Ship);
        }
      } catch (err) {
        console.warn("Could not load ship for navicomputer", err);
      }
    };
    loadShip();
  }, [activeCharacter?.id]);

  // Hyperspace Canvas Animation
  useEffect(() => {
    if (!isJumping) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = 320);

    const numStars = 250;
    const stars = Array.from({ length: numStars }).map(() => ({
      x: (Math.random() - 0.5) * width,
      y: (Math.random() - 0.5) * height,
      z: Math.random() * width,
      prevZ: Math.random() * width,
    }));

    const render = () => {
      ctx.fillStyle = 'rgba(5, 7, 12, 0.35)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.z -= 18;
        if (star.z <= 0) {
          star.z = width;
          star.x = (Math.random() - 0.5) * width;
          star.y = (Math.random() - 0.5) * height;
          star.prevZ = width;
        }

        const k = 180 / star.z;
        const px = star.x * k + cx;
        const py = star.y * k + cy;

        const prevK = 180 / star.prevZ;
        const ppx = star.x * prevK + cx;
        const ppy = star.y * prevK + cy;

        star.prevZ = star.z;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          ctx.beginPath();
          ctx.moveTo(ppx, ppy);
          ctx.lineTo(px, py);
          ctx.strokeStyle = '#4af0ff';
          ctx.lineWidth = Math.min(3.5, (1 - star.z / width) * 4);
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isJumping]);

  // Calculate real coordinate distance from current planet
  const calculateDistance = (p1Name: string, p2: PlanetaryCoordinate) => {
    const p1 = GALAXY_PLANETS.find(p => p.name.toLowerCase() === p1Name.toLowerCase()) || GALAXY_PLANETS[0];
    const dx = (p1.coordinates.x - p2.coordinates.x) * 10;
    const dy = (p1.coordinates.y - p2.coordinates.y) * 10;
    return Math.round(Math.sqrt(dx * dx + dy * dy));
  };

  const currentPlanetCoord = GALAXY_PLANETS.find(p => p.name.toLowerCase() === currentPlanet.toLowerCase()) || GALAXY_PLANETS[0];
  const selectedDistance = calculateDistance(currentPlanet, selectedPlanet);

  // Proximity classification
  const getProximityStatus = (distance: number) => {
    if (distance === 0) return { label: 'CURRENT ORBIT', tier: 'orbit', color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/60' };
    if (distance <= 250) return { label: 'PROXIMITY: NEARBY', tier: 'nearby', color: 'text-cyan-300 border-cyan-400/60 bg-cyan-950/60' };
    if (distance <= 450) return { label: 'MEDIUM VECTOR', tier: 'medium', color: 'text-amber-300 border-amber-500/40 bg-amber-950/60' };
    return { label: 'LONG RANGE JUMP', tier: 'deep', color: 'text-purple-300 border-purple-500/40 bg-purple-950/60' };
  };

  // Render D3 Galaxy Starmap with Proximity Radar & Territory Overlays
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const width = 1000;
    const height = 1000;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', [0, 0, width, height]);

    const g = svg.append('g');

    // Pan & Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.6, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    svg.call(zoom as any);

    // Defs & Filters
    const defs = svg.append('defs');
    const filter = defs.append('filter')
      .attr('id', 'territory-glow')
      .attr('x', '-30%').attr('y', '-30%')
      .attr('width', '160%').attr('height', '160%');
    filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'blur');
    filter.append('feComposite').attr('in', 'SourceGraphic').attr('in2', 'blur').attr('operator', 'over');

    // Background Starfield (350 stars)
    for (let i = 0; i < 350; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      const r = Math.random() * 1.4 + 0.3;
      const opacity = Math.random() * 0.6 + 0.15;
      g.append('circle')
        .attr('cx', sx)
        .attr('cy', sy)
        .attr('r', r)
        .attr('fill', 'white')
        .attr('fill-opacity', opacity);
    }

    // Astrogation Coordinate Grid (100px increments)
    for (let i = 0; i <= 1000; i += 100) {
      g.append('line')
        .attr('x1', 0).attr('y1', i).attr('x2', 1000).attr('y2', i)
        .attr('stroke', '#22d3ee').attr('stroke-opacity', 0.07);
      g.append('line')
        .attr('x1', i).attr('y1', 0).attr('x2', i).attr('y2', 1000)
        .attr('stroke', '#22d3ee').attr('stroke-opacity', 0.07);
    }

    // Major Hyperlane Trade Routes (Hydian Way & Corellian Run)
    const hyperlanes = [
      [[220, 850], [500, 480]], // Hoth -> Coruscant
      [[500, 480], [480, 550]], // Coruscant -> Corellia
      [[500, 480], [620, 320]], // Coruscant -> Mandalore
      [[500, 480], [750, 600]], // Coruscant -> Nar Shaddaa
      [[750, 600], [880, 220]], // Nar Shaddaa -> Korriban
      [[750, 600], [820, 780]], // Nar Shaddaa -> Tatooine
      [[820, 780], [700, 880]], // Tatooine -> Mustafar
      [[480, 550], [350, 650]], // Corellia -> Bespin
    ];

    hyperlanes.forEach(([p1, p2]) => {
      g.append('line')
        .attr('x1', p1[0]).attr('y1', p1[1])
        .attr('x2', p2[0]).attr('y2', p2[1])
        .attr('stroke', '#38bdf8')
        .attr('stroke-width', 1.2)
        .attr('stroke-dasharray', '5,4')
        .attr('stroke-opacity', 0.22);
    });

    // 1. FACTION TERRITORY POLYGON OVERLAYS
    const territoryGroup = g.append('g').attr('class', 'territories');

    SECTOR_TERRITORIES.forEach(region => {
      const polyString = region.points.map(p => p.join(',')).join(' ');

      territoryGroup.append('polygon')
        .attr('points', polyString)
        .attr('fill', region.color)
        .attr('fill-opacity', region.fillOpacity)
        .attr('stroke', region.color)
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '5,3')
        .attr('class', 'transition-all duration-300')
        .style('filter', 'url(#territory-glow)');

      // Territory Floating Label Tag
      const labelG = territoryGroup.append('g')
        .attr('transform', `translate(${region.labelPos[0]}, ${region.labelPos[1]})`)
        .attr('class', 'pointer-events-none');

      labelG.append('rect')
        .attr('x', -75).attr('y', -14)
        .attr('width', 150).attr('height', 28)
        .attr('rx', 3)
        .attr('fill', '#05070a')
        .attr('fill-opacity', 0.85)
        .attr('stroke', region.color)
        .attr('stroke-width', 1);

      labelG.append('text')
        .attr('x', 0).attr('y', -1)
        .attr('text-anchor', 'middle')
        .attr('fill', '#ffffff')
        .attr('font-size', '9.5px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('font-weight', 'bold')
        .text(region.name.toUpperCase());

      labelG.append('text')
        .attr('x', 0).attr('y', 9)
        .attr('text-anchor', 'middle')
        .attr('fill', region.color)
        .attr('font-size', '8px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('font-weight', 'bold')
        .text(region.controllingFaction.toUpperCase());
    });

    // 2. PROXIMITY RADAR SENSOR RINGS (Centered on current location)
    const curX = currentPlanetCoord.coordinates.x * 10;
    const curY = currentPlanetCoord.coordinates.y * 10;

    const radarGroup = g.append('g').attr('class', 'radar-sensor-indicator');

    // Concentric sensor range rings
    const sensorRanges = [
      { r: 150, label: '150 LY SCAN' },
      { r: 250, label: '250 LY PROXIMITY BOUNDARY' },
      { r: 450, label: '450 LY VECTOR PERIMETER' }
    ];

    sensorRanges.forEach(range => {
      radarGroup.append('circle')
        .attr('cx', curX)
        .attr('cy', curY)
        .attr('r', range.r)
        .attr('fill', range.r <= 250 ? '#06b6d4' : 'none')
        .attr('fill-opacity', range.r <= 250 ? 0.04 : 0)
        .attr('stroke', range.r <= 250 ? '#06b6d4' : '#38bdf8')
        .attr('stroke-opacity', range.r <= 250 ? 0.45 : 0.2)
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', range.r === 250 ? '6,3' : '3,3');

      radarGroup.append('text')
        .attr('x', curX)
        .attr('y', curY - range.r - 3)
        .attr('text-anchor', 'middle')
        .attr('fill', '#06b6d4')
        .attr('font-size', '7.5px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('opacity', 0.6)
        .text(range.label);
    });

    // Outer Pulsing Radar Wave
    radarGroup.append('circle')
      .attr('cx', curX)
      .attr('cy', curY)
      .attr('r', 250)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.6)
      .attr('class', 'animate-ping')
      .style('transform-origin', `${curX}px ${curY}px`);

    // 3. HYPERSPACE TRAJECTORY VECTOR LINE (Current -> Selected)
    if (selectedPlanet.name.toLowerCase() !== currentPlanet.toLowerCase()) {
      const selX = selectedPlanet.coordinates.x * 10;
      const selY = selectedPlanet.coordinates.y * 10;

      const vectorGroup = g.append('g').attr('class', 'transit-vector');

      // Glowing dashed trajectory line
      vectorGroup.append('line')
        .attr('x1', curX).attr('y1', curY)
        .attr('x2', selX).attr('y2', selY)
        .attr('stroke', selectedDistance <= 250 ? '#10b981' : '#f59e0b')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '8,4')
        .attr('stroke-opacity', 0.85);

      // Midpoint Distance Tag
      const midX = (curX + selX) / 2;
      const midY = (curY + selY) / 2;

      const tagG = vectorGroup.append('g').attr('transform', `translate(${midX}, ${midY})`);
      tagG.append('rect')
        .attr('x', -45).attr('y', -10)
        .attr('width', 90).attr('height', 20)
        .attr('rx', 3)
        .attr('fill', '#020617')
        .attr('stroke', selectedDistance <= 250 ? '#10b981' : '#f59e0b')
        .attr('stroke-width', 1);

      tagG.append('text')
        .attr('x', 0).attr('y', 3)
        .attr('text-anchor', 'middle')
        .attr('fill', '#ffffff')
        .attr('font-size', '8.5px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('font-weight', 'bold')
        .text(`${selectedDistance} LIGHTYEARS`);
    }

    // 4. PLANETARY SYSTEM NODES
    const planetNodes = g.selectAll('.planet-node')
      .data(GALAXY_PLANETS)
      .join('g')
      .attr('class', 'planet-node cursor-pointer')
      .attr('transform', d => `translate(${d.coordinates.x * 10}, ${d.coordinates.y * 10})`)
      .on('click', (event, d) => {
        setSelectedPlanet(d);
        playTerminalSfx('select');
      });

    // Proximity Highlight Ring for Nearby Planets (<= 250 LY)
    planetNodes.each(function(d) {
      const dist = calculateDistance(currentPlanet, d);
      const isCur = d.name.toLowerCase() === currentPlanet.toLowerCase();
      const isSel = selectedPlanet.id === d.id;
      const isNearby = dist > 0 && dist <= 250;

      const node = d3.select(this);

      if (isCur) {
        // Current location beacon
        node.append('circle')
          .attr('r', 16)
          .attr('fill', '#10b981')
          .attr('fill-opacity', 0.25)
          .attr('stroke', '#10b981')
          .attr('stroke-width', 1.5)
          .attr('class', 'animate-pulse');

        node.append('circle')
          .attr('r', 6)
          .attr('fill', '#10b981');
      } else if (isNearby) {
        // Nearby proximity marker
        node.append('circle')
          .attr('r', 14)
          .attr('fill', 'none')
          .attr('stroke', '#06b6d4')
          .attr('stroke-width', 1.5)
          .attr('stroke-dasharray', '3,2')
          .attr('stroke-opacity', 0.8)
          .attr('class', 'animate-spin-slow');
      }

      if (isSel && !isCur) {
        // Selected target lock ring
        node.append('circle')
          .attr('r', 18)
          .attr('fill', 'none')
          .attr('stroke', '#fcd34d')
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '4,2')
          .attr('class', 'animate-spin-slow');
      }

      // Planet Center Core
      node.append('circle')
        .attr('r', isCur ? 6 : 5)
        .attr('fill', () => {
          if (d.controllingFaction === 'Dark Order') return '#ef4444';
          if (d.controllingFaction === 'The Obsidian Hand') return '#a855f7';
          if (d.controllingFaction === 'Rebels') return '#f59e0b';
          if (d.controllingFaction === 'Iron Vanguard') return '#06b6d4';
          return '#38bdf8';
        });

      // Planet Name & Proximity Tag Label
      const label = node.append('text')
        .attr('x', 14)
        .attr('y', 3)
        .attr('fill', isCur ? '#10b981' : isSel ? '#fcd34d' : '#ffffff')
        .attr('font-size', '10px')
        .attr('font-family', 'Share Tech Mono, monospace')
        .attr('font-weight', 'bold')
        .text(d.name.toUpperCase());

      if (isCur) {
        node.append('text')
          .attr('x', 14)
          .attr('y', 14)
          .attr('fill', '#10b981')
          .attr('font-size', '7.5px')
          .attr('font-family', 'Share Tech Mono, monospace')
          .text('[CURRENT ORBIT]');
      } else if (isNearby) {
        node.append('text')
          .attr('x', 14)
          .attr('y', 14)
          .attr('fill', '#06b6d4')
          .attr('font-size', '7.5px')
          .attr('font-family', 'Share Tech Mono, monospace')
          .text(`[NEARBY: ${dist} LY]`);
      }
    });

  }, [currentPlanet, selectedPlanet, selectedDistance]);

  const handleInitiateJump = () => {
    if (!activeCharacter) return;
    if (selectedPlanet.name.toLowerCase() === currentPlanet.toLowerCase()) {
      alert(`You are already in orbit of ${currentPlanet}.`);
      return;
    }

    const fuelNeeded = selectedPlanet.fuelRequired || 20;
    const currentFuel = activeShip?.fuelCoaxium ?? 100;
    if (currentFuel < fuelNeeded) {
      alert(`Insufficient Hyperflux fuel! Jump requires ${fuelNeeded}% fuel. Current reserve: ${currentFuel}%. Visit the Galaxy Store to refuel.`);
      return;
    }

    playTerminalSfx('confirm');
    setIsJumping(true);
    setJumpProgress(0);
    setJumpStatusText('Spooling hyperdrive motivator & aligning coordinates...');
    setActiveAnomaly(null);
    setExploredRooms([]);
    setAnomalyLogs([]);

    const interval = setInterval(() => {
      setJumpProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          completeHyperspaceJump();
          return 100;
        }
        if (prev === 20) setJumpStatusText('Entering hyperspace tunnel (Class 1.0 Vector)...');
        if (prev === 55) {
          if (Math.random() < 0.4 && !activeAnomaly) {
            triggerHyperspaceAnomaly();
          } else {
            setJumpStatusText('Cruising hyperlanes safely past celestial gravity wells...');
          }
        }
        if (prev === 85) setJumpStatusText(`Decelerating into real-space orbit of ${selectedPlanet.name}...`);
        return prev + 10;
      });
    }, 450);
  };

  const triggerHyperspaceAnomaly = () => {
    setCombatPhase('none');
    setCombatResult(null);
    setPowerAllocation({ engines: 33, shields: 33, weapons: 34 });

    const anomalyTypes: DeepSpaceAnomaly[] = [
      {
        id: 'derelict_1',
        type: 'Derelict Ship',
        title: 'Ghost Vessel: Czerka Heavy Transporter',
        description: 'Your navicomputer detected an automated distress beacon emanating from a drifting, unpowered cargo cruiser.',
        shipClass: 'Czerka Bulk Freighter',
        threatLevel: 'Moderate',
        salvageYield: {
          credits: 450,
          materials: { durasteel_plate: 3, blaster_gas: 2 }
        },
        rooms: [
          { id: 'bridge', name: 'Command Bridge', explored: false, loot: '150 cr & Nav Charts' },
          { id: 'cargo_bay', name: 'Cargo Bay Beta', explored: false, loot: 'Titansteel Plates x3' },
          { id: 'engineering', name: 'Reactor Core', explored: false, loot: 'Ionized Pulse Gas x2' }
        ]
      },
      {
        id: 'ambush_1',
        type: 'Pirate Ambush',
        title: 'Voss Consortium Blockade',
        description: 'Multiple pirate frigates have dropped out of hyperspace on an intercept course. Shields are taking hits!',
        threatLevel: 'Dangerous',
        salvageYield: { credits: 800, materials: { heavy_blaster_parts: 2, coaxium_vial: 1 } }
      },
      {
        id: 'interdiction_1',
        type: 'Interdiction Gravity Well',
        title: 'Imperial Patrol Interdiction Minefield',
        description: 'Gravity well projectors pulled your starship out of hyperspace! An armed security Corvette demands inspection.',
        threatLevel: 'Dangerous',
        tributeDemand: 300
      }
    ];

    const chosen = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
    if (chosen.type === 'Pirate Ambush' || chosen.type === 'Interdiction Gravity Well') {
       setCombatPhase('planning');
    }
    setActiveAnomaly(chosen);
    playTerminalSfx('error');
  };

  const resolveCombat = () => {
    setCombatPhase('resolving');
    setAnomalyLogs(['[TACTICAL] Power routed. Engaging hostiles...']);
    
    setTimeout(() => {
      const roll = Math.random() * 100;
      
      if (powerAllocation.engines >= 50 && roll < powerAllocation.engines + 10) {
         setAnomalyLogs(prev => [...prev, 'Hyperdrive spun up quickly! Evaded incoming fire.', '[ESCAPED]']);
         setCombatResult('escaped');
         return;
      }
      
      if (powerAllocation.weapons >= 50 && roll < powerAllocation.weapons + 20) {
         setAnomalyLogs(prev => [...prev, 'Target locked. Firing main batteries!', 'Enemy vessel destroyed!', '[VICTORY]']);
         setCombatResult('victory');
         return;
      }
      
      if (powerAllocation.shields >= 40) {
         setAnomalyLogs(prev => [...prev, 'Taking heavy fire! Shields holding.', 'Enemy broke off attack run.', '[ESCAPED]']);
         setCombatResult('escaped');
      } else {
         setAnomalyLogs(prev => [...prev, 'CRITICAL HIT! Shields collapsed.', 'Hull breached. Life support failing.', '[DESTROYED]']);
         setCombatResult('destroyed');
      }
    }, 1500);
  };

  const handleExploreRoom = (room: { id: string; name: string; loot?: string }) => {
    if (exploredRooms.includes(room.id)) return;
    playTerminalSfx('click');
    setExploredRooms(prev => [...prev, room.id]);
    setAnomalyLogs(prev => [...prev, `[BREACHED] ${room.name} secured. Found: ${room.loot || 'Supplies'}`]);
  };

  const handleClaimSalvage = async (isTribute = false) => {
    if (!activeAnomaly || !activeCharacter) return;
    
    let creditsReward = 0;
    if (isTribute) {
       creditsReward = -(activeAnomaly.tributeDemand || 300);
    } else if (combatResult !== 'escaped') {
       creditsReward = activeAnomaly.salvageYield?.credits || 250;
    }
    
    const db = getDb();
    try {
      const charRef = doc(db, 'characters', activeCharacter.id);
      
      // Basic check if paying tribute
      if (isTribute && activeCharacter.credits < Math.abs(creditsReward)) {
         alert('Insufficient credits to pay tribute!');
         return;
      }
      
      await updateDoc(charRef, {
        credits: increment(creditsReward),
        'stats.derelictsExplored': increment(1)
      });

      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: isTribute ? `Encounter: ${activeAnomaly.title}` : `Deep Space Salvage: ${activeAnomaly.title}`,
        entryType: 'Travel Log',
        planetOrSector: activeAnomaly.type,
        content: isTribute ? `Paid ${Math.abs(creditsReward)} credits in tribute to avoid destruction.` : (combatResult === 'victory' ? `Defeated hostile forces. Secured ${creditsReward} credits in salvage.` : (combatResult === 'escaped' ? `Escaped hostile forces safely.` : `Successfully investigated deep space anomaly. Salvaged ${creditsReward} credits.`)),
        classification: 'Confidential',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

      if (!isTribute && (combatResult === 'escaped' || combatResult === null)) {
         alert('Anomaly cleared. Resuming jump.');
      } else if (isTribute) {
         alert(`Paid ${Math.abs(creditsReward)} credits. Resuming jump.`);
      } else {
         alert(`Encounter survived! Gained +${creditsReward} credits.`);
      }
      
      setActiveAnomaly(null);
      setCombatPhase('none');
      setCombatResult(null);
    } catch (err) {
      console.error(err);
    }
  };

  const completeHyperspaceJump = async () => {
    if (!activeCharacter) return;
    setIsJumping(false);
    setCurrentPlanet(selectedPlanet.name);
    
    const fuelCost = selectedPlanet.fuelRequired || 20;

    playTerminalSfx('success');
    try {
      const db = getDb();
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        currentPlanet: selectedPlanet.name,
        'stats.jumpsCompleted': increment(1)
      });

      if (activeShip) {
        const newFuel = Math.max(0, (activeShip.fuelCoaxium ?? 100) - fuelCost);
        await updateDoc(doc(db, 'ships', activeShip.id), {
          fuelCoaxium: newFuel
        });
        setActiveShip(prev => prev ? { ...prev, fuelCoaxium: newFuel } : null);
      }

      await addDoc(collection(db, 'captain_logs'), {
        characterId: activeCharacter.id,
        characterName: activeCharacter.name,
        title: `Hyperspace Arrival: ${selectedPlanet.name}`,
        entryType: 'Travel Log',
        planetOrSector: selectedPlanet.sector,
        content: `Navicomputer calculations verified. Arrived in orbit above ${selectedPlanet.name} (${selectedPlanet.sector}). Consumed ${fuelCost}% fuel reserves.`,
        classification: 'Unclassified',
        stardate: `ST-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now()
      });

    } catch (err) {
      console.error(err);
    }
  };

  // Filter planetary destinations
  const filteredPlanets = GALAXY_PLANETS.filter(planet => {
    const dist = calculateDistance(currentPlanet, planet);
    const matchesSearch = planet.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          planet.sector.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (filterType === 'nearby') return dist > 0 && dist <= 250;
    if (filterType === 'core') return planet.sector.toLowerCase().includes('core');
    if (filterType === 'rim') return planet.sector.toLowerCase().includes('rim');
    if (filterType === 'contested') return planet.securityRating === 'Contested' || planet.securityRating === 'Anarchy';
    return true;
  }).sort((a, b) => calculateDistance(currentPlanet, a) - calculateDistance(currentPlanet, b));

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header Banner with Proximity Status */}
      <div className="glass-panel p-6 border-l-4 border-l-[var(--color-primary)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold mb-1">
            <Radar className="w-4 h-4 animate-pulse text-[var(--color-primary)]" />
            Galactic Navicomputer & Proximity Astrogation Radar
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase text-white tracking-wider">
            Astrogation & Hyperspace Console
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Current Orbital Position: <span className="text-[var(--color-primary)] font-bold">{currentPlanet}</span> &bull; Starship Fuel: <span className="text-emerald-400 font-bold">{activeShip?.fuelCoaxium ?? 100}% Hyperflux</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2 bg-black/50 border border-[var(--color-border)] rounded text-xs font-mono">
            <span className="text-[var(--color-text-muted)]">PROXIMITY SCANNER: </span>
            <span className="text-cyan-400 font-bold">250 LY RADAR ACTIVE</span>
          </div>
          <div className="px-4 py-2 bg-black/50 border border-[var(--color-border)] rounded text-xs font-mono">
            <span className="text-[var(--color-text-muted)]">HYPERDRIVE: </span>
            <span className="text-emerald-400 font-bold">CLASS 1.0 (ONLINE)</span>
          </div>
        </div>
      </div>

      {/* Hyperspace Jump Viewport Canvas */}
      {isJumping && (
        <div className="glass-panel p-4 relative overflow-hidden border-2 border-[var(--color-primary)]">
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1 bg-black/80 border border-[var(--color-primary)] rounded text-xs uppercase tracking-wider text-[var(--color-primary)] font-bold">
            <Zap className="w-4 h-4 animate-pulse" />
            Hyperspace Tunnel Active
          </div>

          <div className="absolute top-4 right-4 z-10 text-xs font-mono text-cyan-300 bg-black/80 px-3 py-1 rounded border border-cyan-500/40">
            TRAVEL PROGRESS: {jumpProgress}%
          </div>

          <canvas ref={canvasRef} className="w-full h-64 md:h-80 rounded bg-[#030712]" />

          <div className="mt-3 p-3 bg-black/60 border border-[var(--color-border)] rounded text-xs font-mono text-center text-cyan-300">
            {jumpStatusText}
          </div>

          {/* Deep Space Anomaly Modal */}
          {activeAnomaly && (
            <div className="mt-4 p-5 bg-black/90 border-2 border-red-500/80 rounded-lg space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-red-500/40 pb-3">
                <div className="flex items-center gap-2 text-red-400 font-bold text-sm tracking-wider uppercase">
                  <AlertTriangle className="w-5 h-5 animate-bounce" />
                  {activeAnomaly.type}: {activeAnomaly.title}
                </div>
                <span className="px-2 py-0.5 text-xs bg-red-950 text-red-300 border border-red-500/50 rounded uppercase font-mono">
                  Threat: {activeAnomaly.threatLevel}
                </span>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                {activeAnomaly.description}
              </p>

              {combatPhase !== 'none' && (
                <div className="space-y-4 pt-4 border-t border-red-500/30">
                  {combatPhase === 'planning' && (
                    <div className="animate-fade-in">
                      <h3 className="text-sm font-bold uppercase text-[var(--color-primary)] tracking-widest mb-3 flex items-center gap-2">
                        <Crosshair size={16} /> Route Emergency Power
                      </h3>
                      <p className="text-[10px] text-slate-300 mb-4">
                        Distribute ship power (100 total) to engines (Evasion), shields (Survival), or weapons (Destruction).
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                         <div className="bg-black/60 border border-[var(--color-border)] p-3 rounded">
                           <div className="flex justify-between items-center mb-2">
                             <div className="text-xs font-bold uppercase text-cyan-400 flex items-center gap-1"><Zap size={14}/> Engines</div>
                             <div className="font-mono text-xs">{powerAllocation.engines}%</div>
                           </div>
                           <input type="range" min="0" max="100" value={powerAllocation.engines} 
                             onChange={e => setPowerAllocation(p => ({...p, engines: parseInt(e.target.value)}))} 
                             className="w-full accent-cyan-400" />
                         </div>
                         <div className="bg-black/60 border border-[var(--color-border)] p-3 rounded">
                           <div className="flex justify-between items-center mb-2">
                             <div className="text-xs font-bold uppercase text-emerald-400 flex items-center gap-1"><Shield size={14}/> Shields</div>
                             <div className="font-mono text-xs">{powerAllocation.shields}%</div>
                           </div>
                           <input type="range" min="0" max="100" value={powerAllocation.shields} 
                             onChange={e => setPowerAllocation(p => ({...p, shields: parseInt(e.target.value)}))} 
                             className="w-full accent-emerald-400" />
                         </div>
                         <div className="bg-black/60 border border-[var(--color-border)] p-3 rounded">
                           <div className="flex justify-between items-center mb-2">
                             <div className="text-xs font-bold uppercase text-red-400 flex items-center gap-1"><Crosshair size={14}/> Weapons</div>
                             <div className="font-mono text-xs">{powerAllocation.weapons}%</div>
                           </div>
                           <input type="range" min="0" max="100" value={powerAllocation.weapons} 
                             onChange={e => setPowerAllocation(p => ({...p, weapons: parseInt(e.target.value)}))} 
                             className="w-full accent-red-400" />
                         </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="text-[10px] uppercase font-mono text-slate-400">
                          Total Power: <span className={powerAllocation.engines + powerAllocation.shields + powerAllocation.weapons > 100 ? 'text-red-500' : 'text-emerald-400'}>{powerAllocation.engines + powerAllocation.shields + powerAllocation.weapons}/100</span>
                        </div>
                        <div className="flex gap-2">
                          {activeAnomaly.type === 'Interdiction Gravity Well' && (
                             <button onClick={() => { playTerminalSfx('click'); handleClaimSalvage(true); }} className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-black font-bold uppercase tracking-wider text-xs rounded transition-colors">
                               Pay Tribute ({activeAnomaly.tributeDemand} ‡)
                             </button>
                          )}
                          <button 
                            onClick={resolveCombat} 
                            disabled={powerAllocation.engines + powerAllocation.shields + powerAllocation.weapons !== 100}
                            className="px-6 py-2 bg-red-600 hover:bg-red-500 disabled:bg-red-900/50 disabled:text-white/30 text-white font-bold uppercase tracking-wider text-xs rounded transition-colors"
                          >
                            Engage
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {combatPhase === 'resolving' && (
                     <div className="animate-fade-in p-4 bg-black/80 border border-[var(--color-border)] font-mono text-xs space-y-2">
                       {anomalyLogs.map((log, i) => (
                         <div key={i} className={log.includes('CRITICAL') || log.includes('DESTROYED') ? 'text-red-400 font-bold' : log.includes('VICTORY') || log.includes('ESCAPED') ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                           {'>'} {log}
                         </div>
                       ))}
                       {combatResult && (
                          <div className="pt-4 flex justify-end">
                            <button onClick={combatResult === 'destroyed' ? () => window.location.reload() : () => handleClaimSalvage(false)} className="px-4 py-2 bg-[var(--color-primary)] hover:bg-white text-black font-bold uppercase tracking-widest text-[10px] rounded transition-colors">
                              {combatResult === 'destroyed' ? 'Restart Simulation' : 'Resume Coordinates'}
                            </button>
                          </div>
                       )}
                     </div>
                  )}
                </div>
              )}

              {activeAnomaly.rooms && combatPhase === 'none' && (
                <div className="space-y-3 pt-2">
                  <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold">
                    Boarding & Tactical Room Search:
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {activeAnomaly.rooms.map(room => {
                      const isExplored = exploredRooms.includes(room.id);
                      return (
                        <button
                          key={room.id}
                          onClick={() => handleExploreRoom(room)}
                          disabled={isExplored}
                          className={`p-3 rounded border text-left text-xs transition-all ${
                            isExplored
                              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                              : 'bg-black/60 border-[var(--color-border)] text-white hover:border-[var(--color-primary)]'
                          }`}
                        >
                          <div className="font-bold flex items-center justify-between">
                            <span>{room.name}</span>
                            {isExplored ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Search className="w-4 h-4 text-[var(--color-primary)]" />}
                          </div>
                          <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                            {isExplored ? `Loot: ${room.loot}` : 'Click to breach & scan'}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {anomalyLogs.length > 0 && (
                    <div className="p-3 bg-black/70 border border-[var(--color-border)] rounded text-xs font-mono text-cyan-200 space-y-1">
                      {anomalyLogs.map((l, i) => (
                        <div key={i}>{l}</div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      onClick={() => handleClaimSalvage(false)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-black font-bold uppercase tracking-wider text-xs rounded flex items-center gap-2 cursor-pointer"
                    >
                      <Box className="w-4 h-4" />
                      Secure Salvage & Resume Jump
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* D3 Starmap with Proximity Radar & Territory Visuals */}
      <div className="glass-panel p-4 border border-[var(--color-border)] relative overflow-hidden rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center gap-2">
            <Radar size={16} className="text-[var(--color-primary)] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-white">
              Tactical Astrogation Grid // Proximity Sweep
            </span>
          </div>
          <div className="flex items-center gap-4 text-[10px] uppercase font-mono text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" /> Current Orbit</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Nearby System (&le; 250 LY)</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Medium Vector</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-400 inline-block" /> Deep Rim Jump</span>
          </div>
        </div>

        <div ref={containerRef} className="w-full h-[420px] md:h-[480px] bg-[#030712] border border-[var(--color-border)] rounded overflow-hidden cursor-move relative">
          <svg ref={svgRef} className="w-full h-full" />
          
          <div className="absolute bottom-3 left-3 bg-black/85 border border-[var(--color-border)] p-2.5 rounded text-[10px] font-mono text-slate-300 pointer-events-none space-y-1">
            <div className="text-[var(--color-primary)] font-bold uppercase">Proximity Radar Telemetry</div>
            <div>Center Origin: <strong className="text-emerald-400">{currentPlanet}</strong> (X-{currentPlanetCoord.coordinates.x * 10}, Y-{currentPlanetCoord.coordinates.y * 10})</div>
            <div>Selected Target: <strong className="text-yellow-300">{selectedPlanet.name}</strong> ({selectedDistance} LY Vector)</div>
          </div>
        </div>
      </div>

      {/* Galaxy Map & Planetary Coordinates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Planet Selection List with Proximity Indicators & Filters */}
        <div className="lg:col-span-1 glass-panel p-4 space-y-3 flex flex-col h-[520px]">
          <div className="space-y-2 border-b border-[var(--color-border)] pb-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-widest text-[var(--color-primary)]">
                Sector Chart ({filteredPlanets.length} Targets)
              </span>
            </div>

            {/* Search Input */}
            <div className="flex items-center gap-2 bg-black/50 border border-[var(--color-border)] px-2.5 py-1.5 rounded">
              <Search size={14} className="text-slate-500 shrink-0" />
              <input
                type="text"
                placeholder="Search sector or planet..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-mono text-white w-full"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'nearby', label: 'Nearby (< 250 LY)' },
                { id: 'core', label: 'Core Worlds' },
                { id: 'rim', label: 'Outer Rim' },
                { id: 'contested', label: 'Contested' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFilterType(tab.id as any)}
                  className={`text-[9px] uppercase tracking-wider px-2 py-1 font-bold rounded transition-colors ${
                    filterType === tab.id
                      ? 'bg-[var(--color-primary)] text-black'
                      : 'bg-black/40 text-slate-400 hover:text-white border border-[var(--color-border)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Planets List */}
          <div className="space-y-2 flex-1 overflow-y-auto pr-1">
            {filteredPlanets.map(planet => {
              const isCurrent = planet.name.toLowerCase() === currentPlanet.toLowerCase();
              const isSelected = selectedPlanet.id === planet.id;
              const dist = calculateDistance(currentPlanet, planet);
              const prox = getProximityStatus(dist);

              return (
                <button
                  key={planet.id}
                  onClick={() => {
                    setSelectedPlanet(planet);
                    playTerminalSfx('select');
                  }}
                  className={`w-full p-3 rounded text-left transition-all border ${
                    isSelected
                      ? 'bg-[var(--color-bg-panel)] border-[var(--color-primary)] text-white shadow-lg'
                      : 'bg-black/40 border-[var(--color-border)] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">{planet.name}</span>
                    {isCurrent ? (
                      <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-600/40 px-2 py-0.5 rounded font-mono font-bold">
                        ORBIT
                      </span>
                    ) : (
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${prox.color}`}>
                        {dist <= 250 ? 'NEARBY' : `${dist} LY`}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)] mt-1.5">
                    <span>{planet.sector}</span>
                    <span className="font-mono text-slate-400">Fuel: {planet.fuelRequired}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Planet Tactical Dossier & Jump Controls */}
        <div className="lg:col-span-2 glass-panel p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-[var(--color-border)] pb-4 gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold">
                  Target Coordinate Lock
                </div>
                <h2 className="text-2xl font-black uppercase text-white tracking-wider mt-0.5">
                  {selectedPlanet.name} &bull; {selectedPlanet.sector}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 text-xs font-mono font-bold rounded border ${
                  selectedPlanet.securityRating === 'High Sec' ? 'bg-blue-950 text-blue-300 border-blue-500/40' :
                  selectedPlanet.securityRating === 'Medium Sec' ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40' :
                  selectedPlanet.securityRating === 'Contested' ? 'bg-amber-950 text-amber-300 border-amber-500/40' :
                  'bg-red-950 text-red-300 border-red-500/40'
                }`}>
                  {selectedPlanet.securityRating}
                </span>

                {/* Proximity Pill */}
                <span className={`px-3 py-1 text-xs font-mono font-bold rounded border ${getProximityStatus(selectedDistance).color}`}>
                  {getProximityStatus(selectedDistance).label}
                </span>
              </div>
            </div>

            {/* Planet Visual & Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative h-48 rounded overflow-hidden border border-[var(--color-border)] bg-black">
                {selectedPlanet.imageUrl && (
                  <img
                    src={(selectedPlanet.imageUrl) || undefined}
                    alt={selectedPlanet.name}
                    className="w-full h-full object-cover opacity-80"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                <div className="absolute bottom-2 left-3 text-xs font-mono text-cyan-300">
                  GRID: X-{selectedPlanet.coordinates.x * 10} / Y-{selectedPlanet.coordinates.y * 10}
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-slate-300 leading-relaxed">
                  {selectedPlanet.description}
                </p>
                <div className="p-3 bg-black/50 border border-[var(--color-border)] rounded space-y-1.5 font-mono">
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Controlling Faction:</span>
                    <span className="text-white font-bold">{selectedPlanet.controllingFaction}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Proximity Distance:</span>
                    <span className="text-cyan-300 font-bold">{selectedDistance} Lightyears</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Hyperlane Fuel Cost:</span>
                    <span className="text-emerald-400 font-bold">{selectedPlanet.fuelRequired}% Hyperflux</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">Astrogation Hazard Index:</span>
                    <span className="text-amber-400 font-bold">Class {selectedPlanet.hazardsLevel} / 5</span>
                  </div>
                </div>
                
                {/* Navicomputer Addon: Deep Space Sensor Array */}
                <div className="mt-3 p-3 bg-cyan-950/20 border border-cyan-500/30 rounded space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold flex items-center gap-1">
                      <Radar className="w-3 h-3" /> Sensor Array Addon
                    </span>
                    <span className="text-[9px] font-mono text-cyan-500/70">v2.14 ACTIVE</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-black/40 p-2 rounded border border-slate-800">
                      <span className="text-slate-500 block mb-1">Atmosphere</span>
                      <span className="text-slate-300">
                         {selectedPlanet.sector === 'Outer Rim' ? 'Arid / Storms' : 
                          selectedPlanet.sector === 'Core Worlds' ? 'Controlled / Clear' : 
                          selectedPlanet.hazardsLevel > 3 ? 'Toxic / Volcanic' : 'Standard O2'}
                      </span>
                    </div>
                    <div className="bg-black/40 p-2 rounded border border-slate-800">
                      <span className="text-slate-500 block mb-1">Orbital Traffic</span>
                      <span className={selectedPlanet.securityRating === 'Anarchy' ? 'text-red-400' : 'text-emerald-400'}>
                        {selectedPlanet.securityRating === 'Anarchy' ? 'Heavy Smuggling' : 
                         selectedPlanet.securityRating === 'High Sec' ? 'Military Blockade' : 'Standard Trade'}
                      </span>
                    </div>
                    <div className="col-span-2 bg-black/40 p-2 rounded border border-slate-800 flex items-center justify-between">
                      <span className="text-slate-500">Comm Intercept:</span>
                      <span className="text-amber-400/80 italic animate-pulse">"{['Unidentified freighter, state your business.', 'Watch out for pirate activity in sector 4.', 'Bounty hunter spotted at coordinates 4-Alpha.', 'Requesting immediate resupply.'][selectedPlanet.hazardsLevel % 4]}"</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Trigger */}
          <div className="pt-4 border-t border-[var(--color-border)] flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[var(--color-text-muted)] font-mono">
              Vector: <span className="text-emerald-400 font-bold">{currentPlanet}</span> &rarr; <span className="text-white font-bold">{selectedPlanet.name}</span>
            </div>

            <button
              onClick={handleInitiateJump}
              disabled={isJumping || selectedPlanet.name.toLowerCase() === currentPlanet.toLowerCase()}
              className={`w-full md:w-auto px-8 py-3.5 rounded font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
                selectedPlanet.name.toLowerCase() === currentPlanet.toLowerCase()
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-[var(--color-primary)] hover:opacity-90 text-black shadow-lg shadow-[var(--color-primary)]/25'
              }`}
            >
              <NavIcon className="w-4 h-4" />
              {isJumping ? 'Hyperspace In Progress...' : `Initiate Jump to ${selectedPlanet.name}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
