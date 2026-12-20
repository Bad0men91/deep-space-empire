import React, { useState, useEffect } from 'react';
import { HoloPadFrequency } from '../types';
import { 
  Radio, 
  Volume2, 
  VolumeX, 
  Mic, 
  Play, 
  Square, 
  Sparkles, 
  AlertTriangle, 
  Compass, 
  Shield, 
  Lock, 
  Unlock,
  Activity,
  Globe
} from 'lucide-react';
import { motion } from 'motion/react';
import { playUiClick, playLaserSound } from '../lib/audio';

const PRESET_CHANNELS: HoloPadFrequency[] = [
  {
    frequency: '104.85 GHZ',
    channelName: 'Imperial Sector Control - Valkorian Sector',
    sender: 'Governor Tarkov Directive Sub-Relay',
    faction: 'Dark Order',
    signalStrength: 92,
    title: 'Directive 994-Alpha: Sector Quarantine Interdiction',
    audioTransmission: '[CODED FREQUENCY] Imperial Navy priority advisory: All unauthorized transports entering Foundry IX hyperlanes are subject to tractor capture and cargo forfeiture.',
    isDistressBeacon: false,
    decryptionDifficulty: 'High',
    coordinates: 'SECTOR-04-FOUNDRY IX-ORBIT'
  },
  {
    frequency: '92.40 GHZ',
    channelName: 'Alliance Sub-Wave Rebel Underground',
    sender: 'Phoenix Squadron Dispatcher',
    faction: 'Rebels',
    signalStrength: 68,
    title: 'Emergency Fuel Supply Rendezvous',
    audioTransmission: 'Calling any allied freighter in the Mid-Rim: our supply depot on Sylvanor canopy needs emergency hyperdrive coolant cells.',
    isDistressBeacon: true,
    coordinates: 'SYLVANOR-TREELINE-POINT-7',
    bountyCredits: 12000
  },
  {
    frequency: '78.10 GHZ',
    channelName: 'Voss Consortium Smugglers Relay',
    sender: 'Shadow Runner "Two-Tone" Jax',
    faction: 'Syndicate',
    signalStrength: 85,
    title: 'Bounty Alert: Dusthaven Slicer Run',
    audioTransmission: 'Word on the cantina floor is an Imperial probe synth-unit went down near the Dune Sea. First one to retrieve the telemetry core gets ten thousand credits.',
    isDistressBeacon: false,
    coordinates: 'SOLARA DUNE-MOS-EISLEY-OUTSKIRTS',
    bountyCredits: 10000
  },
  {
    frequency: '121.50 GHZ',
    channelName: 'Standard Galactic Emergency Distress',
    sender: 'Ore Freighter "Drunken Sand Mammoth"',
    faction: 'Independent',
    signalStrength: 45,
    title: 'MAYDAY: Hyperdrive Coolant Leak in Asteroid Field',
    audioTransmission: 'Mayday, mayday! Our starboard sub-light engine has detonated inside the Cryos IV asteroid belt. Hull integrity failing!',
    isDistressBeacon: true,
    coordinates: 'CRYOS IV-GRID-99',
    bountyCredits: 18000
  }
];

export default function HoloCommsTransceiver() {
  const [channels, setChannels] = useState<HoloPadFrequency[]>(PRESET_CHANNELS);
  const [selectedFreq, setSelectedFreq] = useState<string>(PRESET_CHANNELS[0].frequency);
  const [isScanning, setIsScanning] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [dialValue, setDialValue] = useState(104.8);
  const [audioSynthesizerActive, setAudioSynthesizerActive] = useState(false);

  const activeChannel = channels.find(c => c.frequency === selectedFreq) || channels[0];

  // Synthesize sci-fi static & comms beep via Web Audio API
  const playSciFiAudioStatic = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      // White Noise Buffer (Radio Static)
      const bufferSize = ctx.sampleRate * 1.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.05;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      // Bandpass Filter for authentic radio filter
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400;
      filter.Q.value = 3.0;

      // Oscillator for Comm Chirp
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.2);

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

      whiteNoise.connect(filter);
      filter.connect(ctx.destination);
      osc.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start();
      osc.start();
      osc.stop(ctx.currentTime + 0.25);

      setIsPlayingAudio(true);
      setTimeout(() => {
        setIsPlayingAudio(false);
      }, 3500);
    } catch (e) {
      console.warn("Audio synthesis unavailable", e);
    }
  };

  const handleScanFrequencies = () => {
    playUiClick();
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      playSciFiAudioStatic();
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 pb-24">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/20 via-black to-black pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs uppercase font-bold tracking-wider">
              <Radio className="w-4 h-4" /> Deep Space Communications & Audio Scanner
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3 mt-1">
              <span>Holo-Pad Audio Log Transceiver</span>
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl mt-1">
              Scan galactic sub-space radio frequencies, intercept encrypted military broadcasts, listen to emergency distress beacons, and extract mission coordinates.
            </p>
          </div>

          <button
            onClick={handleScanFrequencies}
            disabled={isScanning}
            className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg transition self-start md:self-auto"
          >
            <Activity className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
            {isScanning ? 'Scanning Sub-Space Bands...' : 'Sweep Galactic Frequencies'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Channels Roster */}
          <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400 uppercase">
              <span>Intercepted Frequencies</span>
              <span>Signal</span>
            </div>

            <div className="space-y-2">
              {channels.map(channel => (
                <button
                  key={channel.frequency}
                  onClick={() => {
                    playUiClick();
                    setSelectedFreq(channel.frequency);
                    playSciFiAudioStatic();
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1 ${
                    selectedFreq === channel.frequency
                      ? 'bg-cyan-950/40 border-cyan-500/50 shadow-lg'
                      : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-cyan-400 text-xs">{channel.frequency}</span>
                    <span className="text-[10px] text-emerald-400 font-mono">{channel.signalStrength}% Signal</span>
                  </div>
                  <div className="font-bold text-white text-xs truncate">{channel.channelName}</div>
                  <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                    {channel.isDistressBeacon && <span className="text-rose-400 font-bold">● MAYDAY</span>}
                    <span className="truncate">{channel.sender}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Receiver Hologram Monitor */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-zinc-900/90 border border-cyan-500/30 shadow-2xl space-y-6 relative overflow-hidden">
            <div className="flex justify-between items-start border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider font-mono">
                  ACTIVE FREQUENCY LOCK // {activeChannel.frequency}
                </span>
                <h2 className="text-xl font-extrabold text-white mt-1">{activeChannel.title}</h2>
                <div className="text-xs text-zinc-400">
                  Origin: <strong className="text-zinc-200">{activeChannel.sender}</strong> ({activeChannel.faction})
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-cyan-400">
                <Radio className={`w-6 h-6 ${isPlayingAudio ? 'animate-pulse text-cyan-300' : ''}`} />
              </div>
            </div>

            {/* Visualizer Waveform Animation */}
            <div className="h-24 w-full bg-zinc-950 rounded-2xl p-4 border border-zinc-800/80 flex items-center justify-center gap-1.5 overflow-hidden">
              {Array.from({ length: 32 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-150 ${
                    isPlayingAudio ? 'bg-cyan-400' : 'bg-zinc-800'
                  }`}
                  style={{
                    height: isPlayingAudio ? `${Math.max(15, Math.random() * 85)}%` : '20%'
                  }}
                />
              ))}
            </div>

            {/* Audio Log Transcript */}
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800/90 font-mono text-xs text-cyan-200 leading-relaxed">
              <span className="text-zinc-500 font-bold block mb-1">[TRANSCRIBED AUDIO LOG STREAM]</span>
              "{activeChannel.audioTransmission}"
            </div>

            {/* Coordinates & Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
                <div className="text-zinc-500 uppercase font-bold text-[10px]">Telemetry Coordinates</div>
                <div className="font-mono text-cyan-400 font-bold">{activeChannel.coordinates || 'UNKNOWN SECTOR'}</div>
              </div>

              {activeChannel.bountyCredits ? (
                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-1">
                  <div className="text-amber-400 uppercase font-bold text-[10px]">Contract Reward</div>
                  <div className="font-mono text-amber-300 font-bold">+{activeChannel.bountyCredits.toLocaleString()} Credits</div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
                  <div className="text-zinc-500 uppercase font-bold text-[10px]">Classification</div>
                  <div className="font-mono text-emerald-400 font-bold">Unclassified Civilian Feed</div>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={playSciFiAudioStatic}
                disabled={isPlayingAudio}
                className="flex-1 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition"
              >
                <Play className="w-4 h-4" /> Play Audio Log with Static Filter
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
