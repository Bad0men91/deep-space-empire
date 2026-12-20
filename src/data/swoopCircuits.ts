import { SwoopCircuit, PlayerSwoopBike } from '../types';

export const INITIAL_SWOOP_CIRCUITS: SwoopCircuit[] = [
  {
    id: 'circuit-tatooine',
    name: 'Dune Sea Beggar\'s Canyon Grand Prix',
    planet: 'Solara Dune',
    difficulty: 'Rookie',
    lengthKm: 42.5,
    hazards: ['Sandstorm Blasts', 'Dune-Raider Sniper Perches', 'Jagged Rock Needle Pillars'],
    trackDescription: 'The classic high-speed trench run through winding canyon switchbacks and treacherous sand dunes.',
    recordHolder: 'Dengar the Quick',
    recordTimeSeconds: 48.42,
    entryFee: 1500,
    firstPrizeCredits: 8500,
    bgGradient: 'from-amber-950/70 via-orange-950/50 to-zinc-950'
  },
  {
    id: 'circuit-coruscant',
    name: 'Sector Zero-Nine Skyline Neon Gauntlet',
    planet: 'Aethelgard Prime',
    difficulty: 'Pro',
    lengthKm: 36.8,
    hazards: ['Speeding Air-Taxis', 'Turbine Exhaust Vents', 'Industrial Power Grids'],
    trackDescription: 'Vertiginous drops between skyscraper ventilation shafts and glowing holographic underworld billboards.',
    recordHolder: 'Ziro Syndicate Slicer',
    recordTimeSeconds: 44.15,
    entryFee: 3500,
    firstPrizeCredits: 18000,
    bgGradient: 'from-blue-950/70 via-cyan-950/50 to-zinc-950'
  },
  {
    id: 'circuit-nar-shaddaa',
    name: 'Smuggler\'s Moon Crimson Chasm',
    planet: 'Neon Spire',
    difficulty: 'Grand Prix',
    lengthKm: 52.0,
    hazards: ['Vossian Laser Turrets', 'Unregulated Plasma Discharges', 'Magnetic Rail Tramway'],
    trackDescription: 'A ruthless circuit with zero safety regulations where only the fastest repulsor-pilots survive.',
    recordHolder: 'Hondo Ohnaka Jr.',
    recordTimeSeconds: 51.30,
    entryFee: 7500,
    firstPrizeCredits: 38000,
    bgGradient: 'from-purple-950/70 via-fuchsia-950/50 to-zinc-950'
  },
  {
    id: 'circuit-bespin',
    name: 'Cloud City Sky-Tunnel Slalom',
    planet: 'Aeros Cloud',
    difficulty: 'Outlaw Circuit',
    lengthKm: 65.0,
    hazards: ['Helion Gas Vents', 'Anti-Gravity Wells', 'Atmospheric Shear Winds'],
    trackDescription: 'Weave through floating gas mining platforms and sheer cloud vortexes at maximum repulsor output.',
    recordHolder: 'Lando\'s Ace Wing',
    recordTimeSeconds: 58.75,
    entryFee: 15000,
    firstPrizeCredits: 75000,
    bgGradient: 'from-rose-950/70 via-amber-950/50 to-zinc-950'
  }
];

export const DEFAULT_PLAYER_SWOOP_BIKE: PlayerSwoopBike = {
  name: 'Forge-Ring Corsair Mark-IV',
  chassisModel: 'Grav-Bike Interceptor Chassis',
  repulsorCoilsLevel: 1,
  afterburnerLevel: 1,
  gyroSteeringLevel: 1,
  hullPlatingLevel: 1,
  coolingTurbineLevel: 1,
  customPaintColor: '#f59e0b',
  totalRaces: 0,
  totalWins: 0,
  totalCreditsWon: 0
};
