import React, { useState, useEffect, useRef } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';
import { 
  GraduationCap, 
  BookOpen, 
  Sparkles, 
  ShieldAlert, 
  ShieldCheck, 
  Award, 
  Brain, 
  CheckCircle2, 
  AlertTriangle, 
  Swords, 
  Send, 
  RefreshCw, 
  ArrowRight, 
  Copy, 
  Check, 
  Flame, 
  Eye, 
  MessageSquare, 
  Zap,
  HelpCircle,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PostEvaluation {
  tier: string;
  tierLevel: number;
  overallScore: number;
  attemptCheck: {
    pass: boolean;
    feedback: string;
    flaggedSentences?: string[];
  };
  godmodingCheck: {
    pass: boolean;
    feedback: string;
  };
  metagamingCheck: {
    pass: boolean;
    feedback: string;
  };
  sensoryAnalysis: {
    score: number;
    details: string;
    elementsDetected: string[];
  };
  critique: string;
  improvedVersion: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp?: number;
}

export default function LearnRP() {
  const { activeCharacter } = useCharacter();
  const [activeTab, setActiveTab] = useState<'tiers' | 'evaluator' | 'tutor' | 'dojo'>('evaluator');

  // Post Evaluator State
  const [postDraft, setPostDraft] = useState('');
  const [scenarioContext, setScenarioContext] = useState('Cantina Confrontation');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<PostEvaluation | null>(null);
  const [copiedImproved, setCopiedImproved] = useState(false);

  // Master Tutor Chat State
  const [tutorMessages, setTutorMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: `Greetings, ${activeCharacter?.name || 'apprentice'}. I am Master Archivist Vaelen. Whether you are crafting your very first T-1 scene or striving for literary T-5 mastery, I am here to guide your technique. Ask me anything about combat etiquette, the Principle of the Attempt, avoiding godmoding, or sensory staging!`,
      timestamp: Date.now()
    }
  ]);
  const [tutorInput, setTutorInput] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const tutorEndRef = useRef<HTMLDivElement>(null);

  // Dojo State
  const [dojoScenario, setDojoScenario] = useState('Aegis Citadel Sparring Ring');
  const [dojoOpponent, setDojoOpponent] = useState('Shadow Blade Marauder');
  const [dojoHistory, setDojoHistory] = useState<{ role: string; text: string }[]>([
    {
      role: 'Opponent',
      text: `*The dark-robed Marauder ignites a crimson blade with a sharp hiss, holding it in a low reverse-grip as they circle you clockwise, measuring your stance.* "Show me what the Aegis Academy taught you. Step forward when you are ready."`
    }
  ]);
  const [dojoPost, setDojoPost] = useState('');
  const [dojoLoading, setDojoLoading] = useState(false);
  const dojoEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    tutorEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [tutorMessages, tutorLoading]);

  useEffect(() => {
    dojoEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [dojoHistory, dojoLoading]);

  // Handle Post Evaluation
  const handleEvaluate = async () => {
    if (!postDraft.trim() || isEvaluating) return;
    playTerminalSound('click', 0.5);
    setIsEvaluating(true);
    try {
      const res = await fetch('/api/ai/rp-evaluate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: postDraft,
          contextScenario: scenarioContext
        })
      });
      const data = await res.json();
      setEvaluation(data);
      playTerminalSfx('success');
    } catch (e) {
      console.error("Evaluation failed", e);
      playTerminalSfx('error');
    } finally {
      setIsEvaluating(false);
    }
  };

  // Handle Tutor Message
  const handleSendTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorInput.trim() || tutorLoading) return;
    playTerminalSound('click', 0.5);

    const userText = tutorInput.trim();
    setTutorInput('');
    const updated = [...tutorMessages, { role: 'user' as const, text: userText, timestamp: Date.now() }];
    setTutorMessages(updated);
    setTutorLoading(true);

    try {
      const res = await fetch('/api/ai/rp-trainer-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: updated.slice(-8),
          characterName: activeCharacter?.name || 'Apprentice',
          topic: 'Roleplay Etiquette & T-1 to T-5 Mastery'
        })
      });
      const data = await res.json();
      if (data.response) {
        setTutorMessages(prev => [...prev, { role: 'assistant', text: data.response, timestamp: Date.now() }]);
        playTerminalSound('chime', 0.4);
      }
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
    } finally {
      setTutorLoading(false);
    }
  };

  // Handle Dojo Turn
  const handleDojoTurn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dojoPost.trim() || dojoLoading) return;
    playTerminalSound('click', 0.5);

    const userPostText = dojoPost.trim();
    setDojoPost('');
    const newHist = [...dojoHistory, { role: activeCharacter?.name || 'Student', text: userPostText }];
    setDojoHistory(newHist);
    setDojoLoading(true);

    try {
      const res = await fetch('/api/ai/rp-dojo-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPost: userPostText,
          scenario: dojoScenario,
          opponentName: dojoOpponent,
          history: newHist.slice(-6)
        })
      });
      const data = await res.json();
      if (data.reply) {
        setDojoHistory(prev => [...prev, { role: dojoOpponent, text: data.reply }]);
        playTerminalSound('chime', 0.4);
      }
    } catch (e) {
      console.error(e);
      playTerminalSfx('error');
    } finally {
      setDojoLoading(false);
    }
  };

  const samplePrompts = [
    {
      title: "Bad Auto-Hit Example (T-1)",
      text: "*I pull out my heavy pulse and shoot you right in the head killing you instantly.*",
      scenario: "Cantina Standoff"
    },
    {
      title: "Clean Attempt Example (T-3)",
      text: "*With the hum of the hover-skiff engines rattling through the damp air, Keith tightens his grip on the VX-44. He takes half a step to the left behind the shipping crate, aiming low toward your weapon arm before squeezing off a double-burst of crimson plasma, intending to force you into cover.* \"Step away from the manifest!\"",
      scenario: "Docking Bay Ambush"
    },
    {
      title: "Literary Tactical Duel (T-4)",
      text: "*The cavern fills with the acrid scent of scorched ozone as the sapphire and emerald blades lock. Feeling the immense torque on his hilt, Lord Vesper steps inward rather than retreating, disengaging his blade with a wrist roll. He lunges low, sweeping his left foot across the sand to kick up loose gravel toward your visor while thrusting his blade in an upward arc aimed toward your right pauldron, leaving enough leverage to parry should you counter with your off-hand.*",
      scenario: "Ancient Obsidian Tomb"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto pb-16 pt-4 px-4 space-y-6">
      
      {/* Header */}
      <div className="glass-panel border-2 border-[var(--color-primary)] p-6 shadow-[0_0_20px_rgba(var(--rgb-primary),0.2)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[var(--color-primary)]/15 border border-[var(--color-primary)] text-[var(--color-primary)]">
              <GraduationCap size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white uppercase tracking-widest flex items-center gap-2">
                Learn RP <span className="text-xs font-mono text-[var(--color-primary)] bg-[var(--color-primary)]/10 px-2 py-0.5 border border-[var(--color-primary)]/30">Grand Academy</span>
              </h1>
              <p className="text-xs text-[var(--color-primary-muted)] opacity-80 uppercase tracking-widest mt-0.5">
                AI Master Writing Trainer • T-1 to T-5 Poster Mastery • Non-Godmoding Etiquette
              </p>
            </div>
          </div>

          {/* Quick Nav Badges */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { playTerminalSound('click'); setActiveTab('evaluator'); }}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                activeTab === 'evaluator'
                  ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]'
                  : 'bg-[var(--color-bg-panel)] border-[var(--color-border)] text-white hover:border-[var(--color-primary)]'
              }`}
            >
              <Sparkles size={14} /> Post Evaluator
            </button>
            <button
              onClick={() => { playTerminalSound('click'); setActiveTab('tiers'); }}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                activeTab === 'tiers'
                  ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]'
                  : 'bg-[var(--color-bg-panel)] border-[var(--color-border)] text-white hover:border-[var(--color-primary)]'
              }`}
            >
              <BookOpen size={14} /> T-1 to T-5 Chronocube
            </button>
            <button
              onClick={() => { playTerminalSound('click'); setActiveTab('tutor'); }}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                activeTab === 'tutor'
                  ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]'
                  : 'bg-[var(--color-bg-panel)] border-[var(--color-border)] text-white hover:border-[var(--color-primary)]'
              }`}
            >
              <Brain size={14} /> Master Scribe Q&A
            </button>
            <button
              onClick={() => { playTerminalSound('click'); setActiveTab('dojo'); }}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors flex items-center gap-1.5 ${
                activeTab === 'dojo'
                  ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)] border-[var(--color-primary)]'
                  : 'bg-[var(--color-bg-panel)] border-[var(--color-border)] text-white hover:border-[var(--color-primary)]'
              }`}
            >
              <Swords size={14} /> Sparring Dojo
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: POST EVALUATOR & TIER GRADER */}
      {activeTab === 'evaluator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Input & Samples */}
          <div className="lg:col-span-6 space-y-4">
            <div className="p-5 border border-[var(--color-border)] bg-[var(--color-bg-panel)] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Sparkles size={16} className="text-[var(--color-primary)]" /> Practice Post Analyzer
                </h2>
                <span className="text-[10px] font-mono text-[var(--color-primary)] uppercase bg-[var(--color-primary)]/10 px-2 py-0.5 border border-[var(--color-primary)]/20">
                  AI Evaluator
                </span>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1">
                  Scenario / Setting Context
                </label>
                <input 
                  type="text" 
                  value={scenarioContext} 
                  onChange={e => setScenarioContext(e.target.value)} 
                  className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-xs focus:outline-none focus:border-[var(--color-primary)]"
                  placeholder="e.g. Starblade duel, Smuggler deal, Dusthaven Cantina"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)]">
                    Roleplay Post Draft
                  </label>
                  <span className="text-[10px] font-mono opacity-50">
                    {postDraft.split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>
                <textarea 
                  value={postDraft} 
                  onChange={e => setPostDraft(e.target.value)} 
                  rows={8}
                  placeholder="Paste or write your roleplay post here. Describe your actions, attempts, dialogue, and environment..."
                  className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white p-3 text-xs focus:outline-none focus:border-[var(--color-primary)] leading-relaxed font-sans"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => { setPostDraft(''); setEvaluation(null); }}
                  className="text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] hover:text-white"
                >
                  Clear Draft
                </button>
                <button
                  type="button"
                  onClick={handleEvaluate}
                  disabled={!postDraft.trim() || isEvaluating}
                  className="px-6 py-2.5 bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-black text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isEvaluating ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> Analyzing Post...
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} /> Analyze & Grade Post
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Sample Presets */}
            <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-panel)] space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-1.5">
                <Brain size={14} className="text-[var(--color-primary)]" /> Load Practice Benchmarks
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {samplePrompts.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setPostDraft(s.text);
                      setScenarioContext(s.scenario);
                      playTerminalSound('click');
                    }}
                    className="p-2.5 text-left border border-[var(--color-border)] bg-[var(--color-bg-main)] hover:border-[var(--color-primary)] transition-colors group"
                  >
                    <div className="text-[10px] font-bold text-white uppercase group-hover:text-[var(--color-primary)] truncate">
                      {s.title}
                    </div>
                    <div className="text-[9px] text-[var(--color-primary-muted)] opacity-70 truncate mt-0.5">
                      {s.scenario}
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: AI Analysis & Elevation */}
          <div className="lg:col-span-6 space-y-4">
            {evaluation ? (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Score & Tier Header */}
                <div className="p-5 border-2 border-[var(--color-primary)] bg-[var(--color-bg-panel)] shadow-[0_0_15px_rgba(var(--rgb-primary),0.2)]">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-mono tracking-widest text-[var(--color-primary-muted)]">
                        Assigned Tier
                      </span>
                      <div className="text-2xl font-black text-[var(--color-primary)] uppercase tracking-wider mt-0.5 flex items-center gap-2">
                        <Award size={24} /> {evaluation.tier}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-[var(--color-primary-muted)]">
                        Mastery Score
                      </span>
                      <div className="text-2xl font-black text-white font-mono">
                        {evaluation.overallScore}<span className="text-xs text-[var(--color-primary)]">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Core Rule Checklist Matrix */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-[var(--color-border)] text-xs">
                    {/* Attempt Rule */}
                    <div className={`p-2.5 border ${evaluation.attemptCheck.pass ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300' : 'border-red-500/50 bg-red-950/20 text-red-300'}`}>
                      <div className="flex items-center gap-1.5 font-bold uppercase text-[10px] mb-1">
                        {evaluation.attemptCheck.pass ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                        Attempt vs Auto-Hit
                      </div>
                      <div className="text-[10px] leading-snug opacity-80">
                        {evaluation.attemptCheck.feedback}
                      </div>
                    </div>

                    {/* Godmoding Rule */}
                    <div className={`p-2.5 border ${evaluation.godmodingCheck.pass ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300' : 'border-red-500/50 bg-red-950/20 text-red-300'}`}>
                      <div className="flex items-center gap-1.5 font-bold uppercase text-[10px] mb-1">
                        {evaluation.godmodingCheck.pass ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                        Godmoding Check
                      </div>
                      <div className="text-[10px] leading-snug opacity-80">
                        {evaluation.godmodingCheck.feedback}
                      </div>
                    </div>

                    {/* Metagaming Rule */}
                    <div className={`p-2.5 border ${evaluation.metagamingCheck.pass ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300' : 'border-red-500/50 bg-red-950/20 text-red-300'}`}>
                      <div className="flex items-center gap-1.5 font-bold uppercase text-[10px] mb-1">
                        {evaluation.metagamingCheck.pass ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                        Metagaming Check
                      </div>
                      <div className="text-[10px] leading-snug opacity-80">
                        {evaluation.metagamingCheck.feedback}
                      </div>
                    </div>
                  </div>

                  {/* Sensory Breakdown */}
                  <div className="mt-3 p-2.5 bg-[var(--color-bg-main)] border border-[var(--color-border)] text-xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[11px] text-white">
                      <Eye size={14} className="text-[var(--color-primary)]" />
                      <span>Sensory Richness:</span>
                      <span className="text-[var(--color-primary-muted)]">{evaluation.sensoryAnalysis.details}</span>
                    </div>
                    <span className="font-mono font-bold text-xs text-[var(--color-primary)]">
                      {evaluation.sensoryAnalysis.score}%
                    </span>
                  </div>
                </div>

                {/* Academy Coach Critique */}
                <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-panel)] space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-1.5">
                    <Brain size={14} className="text-[var(--color-primary)]" /> Master Scribe Critique & Tips
                  </h3>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
                    {evaluation.critique}
                  </p>
                </div>

                {/* Elevated Gold-Standard Rewrite */}
                <div className="p-5 border-2 border-amber-400/70 bg-[var(--color-bg-panel)] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                      <Award size={15} /> Gold-Standard Elevation (Next Tier Model)
                    </h3>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(evaluation.improvedVersion);
                        setCopiedImproved(true);
                        setTimeout(() => setCopiedImproved(false), 2000);
                        playTerminalSound('click');
                      }}
                      className="text-[10px] font-mono uppercase bg-amber-500/10 border border-amber-400/40 text-amber-300 px-2.5 py-1 flex items-center gap-1 hover:bg-amber-400 hover:text-black transition-colors"
                    >
                      {copiedImproved ? <Check size={12} /> : <Copy size={12} />}
                      {copiedImproved ? 'Copied' : 'Copy Rewrite'}
                    </button>
                  </div>

                  <div className="p-3 bg-[var(--color-bg-deep)] border border-amber-400/30 text-xs text-amber-100 font-sans leading-relaxed whitespace-pre-wrap">
                    {evaluation.improvedVersion}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 border border-dashed border-[var(--color-border)] bg-[var(--color-bg-panel)] min-h-[380px] space-y-3">
                <Brain size={44} className="text-[var(--color-primary)] opacity-40 animate-pulse" />
                <div className="font-bold text-sm uppercase tracking-widest text-white">
                  Awaiting Post Submission
                </div>
                <div className="text-xs text-[var(--color-primary-muted)] opacity-70 max-w-sm">
                  Write or paste a roleplay post on the left and click <strong>Analyze & Grade Post</strong>. The AI Chronocube will evaluate your tier, check for auto-hitting, and generate a model rewrite.
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: T-1 TO T-5 HOLOCRON & GOLDEN RULES */}
      {activeTab === 'tiers' && (
        <div className="space-y-6">
          
          {/* THE 4 GOLDEN RULES OF TEXT RP */}
          <div className="p-6 border-2 border-[var(--color-primary)] bg-[var(--color-bg-panel)] space-y-4">
            <h2 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck size={20} className="text-[var(--color-primary)]" /> The 4 Core Commandments of Fair Roleplay
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-2">
                <div className="text-[var(--color-primary)] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  1. The Principle of the Attempt (Never Auto-Hit)
                </div>
                <p className="text-slate-300 leading-relaxed">
                  In collaborative combat, you <strong>must describe your strike as an attempt</strong> (e.g. <em>"swings blade toward your flank"</em> or <em>"fires a double burst intending to force you into cover"</em>). Never state that your blow hit or maimed the target directly. The opponent has the right to parry, dodge, take grazing damage, or react.
                </p>
                <div className="p-2 bg-red-950/30 border-l-2 border-red-500 text-red-200 text-[11px]">
                  ❌ <strong>Auto-hit:</strong> "I shoot you in the chest and you fall over dead."
                </div>
                <div className="p-2 bg-emerald-950/30 border-l-2 border-emerald-500 text-emerald-200 text-[11px]">
                  ✅ <strong>Attempt:</strong> "I raise my pulse, aiming toward your upper torso before firing two rapid pulses, watching to see if you dive behind the barricade."
                </div>
              </div>

              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-2">
                <div className="text-[var(--color-primary)] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  2. Ban on Godmoding & Invulnerability
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Godmoding is controlling what another player feels, says, or does without their consent, or declaring your character has impenetrable armor and dodges every hit. High-tier roleplayers embrace setbacks, fatigue, and near-misses to create dramatic tension.
                </p>
                <div className="p-2 bg-red-950/30 border-l-2 border-red-500 text-red-200 text-[11px]">
                  ❌ <strong>Godmode:</strong> "Your attack misses my unbreakable shield, and you tremble in absolute terror of my power."
                </div>
                <div className="p-2 bg-emerald-950/30 border-l-2 border-emerald-500 text-emerald-200 text-[11px]">
                  ✅ <strong>Fairplay:</strong> "The blast scorches my forearm armor, staggering me backward as I hiss through my teeth."
                </div>
              </div>

              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-2">
                <div className="text-[var(--color-primary)] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  3. Ban on Metagaming
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Metagaming is using Out-of-Character (OOC) knowledge that your character could not possibly know In-Character (IC). If you read another player's profile secret or overheard a private comms chat in OOC, your character cannot act on it until discovered in-game!
                </p>
              </div>

              <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-main)] space-y-2">
                <div className="text-[var(--color-primary)] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  4. Action Economy & Staging
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Keep combat exchanges to <strong>one decisive attempt per turn</strong>. Do not chain 5 separate complex combo strikes in a single post without giving the other player turns to respond to each phase.
                </p>
              </div>

            </div>
          </div>

          {/* THE 5 TIERS (T-1 to T-5) */}
          <div className="space-y-4">
            <h2 className="text-base font-black text-white uppercase tracking-widest flex items-center gap-2">
              <Award size={18} className="text-[var(--color-primary)]" /> The 5 Tiers of Text Roleplay Mastery
            </h2>

            <div className="space-y-4">
              
              {/* T-1 */}
              <div className="p-5 border border-slate-700 bg-[var(--color-bg-panel)] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-slate-300 uppercase tracking-wide flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-slate-800 text-white font-mono text-xs border border-slate-600">T-1</span>
                    Novice / Script Style (1-2 sentences)
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">10 - 40 words</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Basic script format. Character actions in asterisks, minimal environmental detail, direct spoken dialogue. Great for rapid fire or beginners.
                </p>
                <div className="p-3 bg-[var(--color-bg-deep)] border border-slate-700 text-xs text-slate-300 font-sans italic">
                  *Draws pulse and points it at you.* "Drop the credits now or I shoot."
                </div>
              </div>

              {/* T-2 */}
              <div className="p-5 border border-cyan-800/60 bg-[var(--color-bg-panel)] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-cyan-300 uppercase tracking-wide flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 font-mono text-xs border border-cyan-700">T-2</span>
                    Casual Paragraph (1 solid paragraph)
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400">50 - 120 words</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  A cohesive paragraph (4-6 sentences) introducing physical stance, emotional intent, dialogue, and clear single action.
                </p>
                <div className="p-3 bg-[var(--color-bg-deep)] border border-cyan-900 text-xs text-cyan-100 font-sans">
                  *The smuggler's hand drops to the holster at his hip, unlatching the leather strap with a crisp click. He leans his shoulders against the titansteel bulkhead, locking eyes with you through the haze of spice smoke.* "You've got three seconds to tell me who sent you before this pulse starts talking for me."
                </div>
              </div>

              {/* T-3 */}
              <div className="p-5 border border-emerald-700/70 bg-[var(--color-bg-panel)] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-emerald-300 uppercase tracking-wide flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 font-mono text-xs border border-emerald-600">T-3</span>
                    Descriptive Multi-Paragraph (2-3 paragraphs)
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400">150 - 300 words</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Structured multi-paragraph post detailing sensory immersion (scent of ozone, sound of footsteps, weight of weapons), spatial staging, and fluid action kinetics. Standard for high-quality community roleplay.
                </p>
                <div className="p-3 bg-[var(--color-bg-deep)] border border-emerald-900 text-xs text-emerald-100 font-sans space-y-2">
                  <p>
                    *The damp subterranean air of Aethelgard Prime Sector Zero-Nine reeked of fried wiring and coolant leaks. Jax stepped through the beaded cantina curtain, his boots clicking rhythmically against the grime-stained metal floor.*
                  </p>
                  <p>
                    *Spotting the informant at the rear booth, he didn't draw immediately. Instead, he kept his dominant right hand hovering an inch above his modified pulse, his left thumb hooking into his utility belt to signal alertness.* "We have business, Voss's courier. Keep your hands on the table where I can see them."
                  </p>
                </div>
              </div>

              {/* T-4 */}
              <div className="p-5 border border-purple-700/70 bg-[var(--color-bg-panel)] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-purple-300 uppercase tracking-wide flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-purple-950 text-purple-300 font-mono text-xs border border-purple-600">T-4</span>
                    Literary Tactical & Nuance (3-5 rich paragraphs)
                  </div>
                  <span className="text-[10px] font-mono text-purple-400">350 - 650 words</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Novel-level depth. Explores micro-expressions, tactical pacing, combat leverage, emotional subtext, internal monologues, and flawless attempt mechanics.
                </p>
              </div>

              {/* T-5 */}
              <div className="p-5 border-2 border-amber-500 bg-[var(--color-bg-panel)] space-y-2 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-amber-300 uppercase tracking-wide flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-amber-950 text-amber-300 font-mono text-xs border border-amber-500">T-5</span>
                    Masterclass Novella / Cinematic Prose (5+ paragraphs)
                  </div>
                  <span className="text-[10px] font-mono text-amber-400">700+ words</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Breathtaking cinematic prose establishing galactic worldbuilding, layered thematic resonance, meticulously choreographed physics, and profound character evolution.
                </p>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* TAB 3: MASTER SCRIBE TUTOR Q&A */}
      {activeTab === 'tutor' && (
        <div className="glass-panel border-2 border-[var(--color-primary)] flex flex-col h-[650px] shadow-[0_0_20px_rgba(var(--rgb-primary),0.2)]">
          
          {/* Tutor Header */}
          <div className="p-4 border-b border-[var(--color-border)] bg-[var(--color-bg-deep)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-[var(--color-primary)]/20 border border-[var(--color-primary)] flex items-center justify-center text-[var(--color-primary)]">
                <Brain size={22} />
              </div>
              <div>
                <h3 className="font-black text-sm uppercase tracking-wider text-white">
                  Master Archivist Vaelen
                </h3>
                <span className="text-[10px] text-[var(--color-primary)] font-mono uppercase">
                  Chronocube Roleplay Mentor • Live StarNet Feed
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                setTutorMessages([
                  {
                    role: 'assistant',
                    text: `Classroom reset. What specific roleplay topic or technique would you like to master today, ${activeCharacter?.name || 'apprentice'}?`,
                    timestamp: Date.now()
                  }
                ]);
                playTerminalSound('click');
              }}
              className="text-[10px] uppercase font-mono text-[var(--color-primary-muted)] hover:text-white flex items-center gap-1"
            >
              <RotateCcw size={12} /> Clear Chat
            </button>
          </div>

          {/* Chat Stream */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-black/40">
            {tutorMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] md:max-w-[75%] p-4 text-xs md:text-sm leading-relaxed shadow-lg ${
                  msg.role === 'user'
                    ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-medium border border-[var(--color-primary)]'
                    : 'bg-[var(--color-bg-panel)] border-2 border-[var(--color-border)] text-white'
                }`}>
                  <div className="text-[9px] font-mono uppercase tracking-widest opacity-60 mb-1">
                    {msg.role === 'user' ? (activeCharacter?.name || 'Student') : 'Master Archivist Vaelen'}
                  </div>
                  <div className="font-sans whitespace-pre-wrap">
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}

            {tutorLoading && (
              <div className="flex justify-start">
                <div className="bg-[var(--color-bg-panel)] border border-[var(--color-primary)] text-[var(--color-primary)] px-4 py-3 text-xs font-mono flex items-center gap-2">
                  <RefreshCw size={14} className="animate-spin" /> Archivist Vaelen is analyzing your post...
                </div>
              </div>
            )}
            <div ref={tutorEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-4 py-2 bg-[var(--color-bg-main)] border-t border-[var(--color-border)] flex items-center gap-2 overflow-x-auto text-[10px] whitespace-nowrap">
            <span className="text-[var(--color-primary-muted)] font-mono uppercase">Quick Inquiries:</span>
            <button
              onClick={() => setTutorInput("How do I avoid godmoding when my character is in a 1-on-1 starblade duel?")}
              className="px-2.5 py-1 bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white hover:border-[var(--color-primary)]"
            >
              Starblade Duel Fairness
            </button>
            <button
              onClick={() => setTutorInput("Can you show me how to upgrade a T-1 post into a T-3 multi-paragraph scene?")}
              className="px-2.5 py-1 bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white hover:border-[var(--color-primary)]"
            >
              T-1 to T-3 Upgrade Guide
            </button>
            <button
              onClick={() => setTutorInput("How do I describe taking damage without making my character look weak?")}
              className="px-2.5 py-1 bg-[var(--color-bg-panel)] border border-[var(--color-border)] text-white hover:border-[var(--color-primary)]"
            >
              Taking Damage Graciously
            </button>
          </div>

          {/* Chat Input */}
          <form onSubmit={handleSendTutor} className="p-3 border-t border-[var(--color-border)] bg-[var(--color-bg-panel)] flex gap-2">
            <input 
              type="text"
              value={tutorInput}
              onChange={e => setTutorInput(e.target.value)}
              placeholder="Ask Master Vaelen any roleplay question or ask for writing feedback..."
              className="flex-1 bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-xs focus:outline-none focus:border-[var(--color-primary)]"
            />
            <button
              type="submit"
              disabled={!tutorInput.trim() || tutorLoading}
              className="px-5 py-2 bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-black text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <Send size={13} /> Ask
            </button>
          </form>

        </div>
      )}

      {/* TAB 4: SPARRING DOJO */}
      {activeTab === 'dojo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Dojo Arena Feed */}
          <div className="lg:col-span-8 glass-panel border-2 border-[var(--color-primary)] flex flex-col h-[650px] shadow-[0_0_20px_rgba(var(--rgb-primary),0.2)]">
            
            <div className="p-4 border-b border-[var(--color-border)] bg-[var(--color-bg-deep)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-black text-sm uppercase tracking-wider text-white flex items-center gap-2">
                  <Swords size={16} className="text-[var(--color-primary)]" /> Sparring Dojo: {dojoScenario}
                </h3>
                <span className="text-[10px] text-[var(--color-primary)] font-mono uppercase">
                  Opponent: {dojoOpponent} (AI Sparring Coach)
                </span>
              </div>

              <button
                onClick={() => {
                  setDojoHistory([
                    {
                      role: 'Opponent',
                      text: `*The ${dojoOpponent} rolls their shoulders, centering their stance across the training mat.* "Whenever you are ready, apprentice. Remember: declare intent and attempts, not certainties."`
                    }
                  ]);
                  playTerminalSound('click');
                }}
                className="text-[10px] uppercase font-mono text-[var(--color-primary-muted)] hover:text-white flex items-center gap-1"
              >
                <RotateCcw size={12} /> Reset Sparring Match
              </button>
            </div>

            {/* Sparring Exchanges */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-black/40">
              {dojoHistory.map((turn, i) => (
                <div key={i} className={`flex ${turn.role === (activeCharacter?.name || 'Student') ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] md:max-w-[80%] p-4 text-xs md:text-sm leading-relaxed shadow-lg ${
                    turn.role === (activeCharacter?.name || 'Student')
                      ? 'bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-medium border border-[var(--color-primary)]'
                      : 'bg-[var(--color-bg-panel)] border-2 border-red-500/40 text-white'
                  }`}>
                    <div className="text-[9px] font-mono uppercase tracking-widest opacity-60 mb-1">
                      {turn.role}
                    </div>
                    <div className="font-sans whitespace-pre-wrap">
                      {turn.text}
                    </div>
                  </div>
                </div>
              ))}

              {dojoLoading && (
                <div className="flex justify-start">
                  <div className="bg-[var(--color-bg-panel)] border border-[var(--color-primary)] text-[var(--color-primary)] px-4 py-3 text-xs font-mono flex items-center gap-2">
                    <RefreshCw size={14} className="animate-spin" /> Opponent is formulating a balanced counter-turn...
                  </div>
                </div>
              )}
              <div ref={dojoEndRef} />
            </div>

            {/* Sparring Input Form */}
            <form onSubmit={handleDojoTurn} className="p-3 border-t border-[var(--color-border)] bg-[var(--color-bg-panel)] flex flex-col gap-2">
              <textarea 
                value={dojoPost}
                onChange={e => setDojoPost(e.target.value)}
                rows={3}
                placeholder="Write your in-character sparring turn. Describe your attempt, leverage, and positioning..."
                className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white p-2.5 text-xs focus:outline-none focus:border-[var(--color-primary)]"
              />
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-[var(--color-primary-muted)]">
                  TIP: Use *actions* for staging and "quotes" for speech.
                </span>
                <button
                  type="submit"
                  disabled={!dojoPost.trim() || dojoLoading}
                  className="px-6 py-2 bg-[var(--color-primary)] text-[var(--color-bg-deep)] font-black text-xs uppercase tracking-widest hover:bg-white transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send size={13} /> Submit Turn
                </button>
              </div>
            </form>

          </div>

          {/* Dojo Settings Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            
            <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-panel)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-1.5">
                <Zap size={14} className="text-[var(--color-primary)]" /> Sparring Configuration
              </h3>
              
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1">
                  Opponent Archetype
                </label>
                <select
                  value={dojoOpponent}
                  onChange={e => setDojoOpponent(e.target.value)}
                  className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-xs focus:outline-none focus:border-[var(--color-primary)]"
                >
                  <option value="Shadow Blade Marauder">Shadow Blade Marauder (Obsidian reverse-grip)</option>
                  <option value="Aegis Keeper Kaelen">Aegis Keeper Kaelen (Form III Form III: Aegis Ward Defensive)</option>
                  <option value="Valkyrian Vanguard">Valkyrian Vanguard (Sonic Edge & Wrist Pulse)</option>
                  <option value="Underworld Enforcer">Underworld Enforcer (Heavy Pulse & Grenades)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-[var(--color-primary-muted)] mb-1">
                  Scenario Setting
                </label>
                <select
                  value={dojoScenario}
                  onChange={e => setDojoScenario(e.target.value)}
                  className="w-full bg-[var(--color-bg-main)] border border-[var(--color-border)] text-white px-3 py-2 text-xs focus:outline-none focus:border-[var(--color-primary)]"
                >
                  <option value="Aegis Citadel Sparring Ring">Aegis Citadel Sparring Ring</option>
                  <option value="Pyroclast Lava Platform">Pyroclast Lava Platform</option>
                  <option value="Aethelgard Prime Sector Zero-Nine Alley">Aethelgard Prime Sector Zero-Nine Alley</option>
                  <option value="Neon Spire Cantina Catwalk">Neon Spire Cantina Catwalk</option>
                </select>
              </div>
            </div>

            <div className="p-4 border border-[var(--color-border)] bg-[var(--color-bg-panel)] space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
                Dojo Rules of Engagement
              </h4>
              <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc list-inside leading-relaxed">
                <li>Never declare a strike landed; always describe angle and intent.</li>
                <li>When the opponent attacks, describe how your character parries, dodges, or absorbs grazing impact.</li>
                <li>Look at the (( Coach Note: ... )) at the end of each AI reply for real-time tactical feedback.</li>
              </ul>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
