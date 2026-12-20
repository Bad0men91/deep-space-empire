import React, { useState, useEffect } from 'react';
import { useCharacter } from '../contexts/CharacterContext';
import { useSettings } from '../contexts/SettingsContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import {
  collection,
  query,
  onSnapshot,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  increment,
  where,
  orderBy,
  limit
} from 'firebase/firestore';
import { AiAgent, AiAgentOrder, AiAgentActionLog, Character, BountyIntelPost } from '../types';
import { INITIAL_GALACTIC_AGENTS, GALAXY_PLANETS, GALAXY_SHIPS_CATALOG } from '../data/galacticAgentsCatalog';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';
import {
  Users,
  Compass,
  Ship as ShipIcon,
  Shield,
  Zap,
  Crosshair,
  Radio,
  Send,
  Coins,
  Sparkles,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Award,
  ChevronRight,
  Plus,
  Lock,
  UserCheck,
  Building,
  Terminal,
  Activity,
  Mail,
  Home,
  Bot,
  X,
  Swords,
  Globe2,
  MessageSquare,
  Skull,
  Cross
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { 
  INITIAL_AI_AGENTS, 
  GalacticAIAgent, 
  AISectorSkirmishEvent, 
  AI_FACTION_COLORS, 
  AI_ROAM_PLANETS 
} from '../data/aiGalaxyAgents';

export default function GalacticAgentsHub() {
  const auth = getFirebaseAuth();
  const db = getDb();
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const { aiModel } = useSettings();

  const [agents, setAgents] = useState<AiAgent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<AiAgent | null>(null);
  const [activeTab, setActiveTab] = useState<'galaxy' | 'my_operatives' | 'roaming_factions' | 'intel_vault' | 'telemetry' | 'order_console'>('galaxy');
  const [selectedPlanetFilter, setSelectedPlanetFilter] = useState<string>('all');
  const [selectedArchetypeFilter, setSelectedArchetypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [telemetryLogs, setTelemetryLogs] = useState<AiAgentActionLog[]>([]);
  const [privateIntelDossiers, setPrivateIntelDossiers] = useState<BountyIntelPost[]>([]);
  const [selectedIntelDossier, setSelectedIntelDossier] = useState<BountyIntelPost | null>(null);
  const [allCharacters, setAllCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSimulatingPulse, setIsSimulatingPulse] = useState(false);

  // AI Faction Roaming & Dynamic Territory Skirmishes State
  const [roamingAIAgents, setRoamingAIAgents] = useState<GalacticAIAgent[]>(INITIAL_AI_AGENTS);
  const [skirmishEvents, setSkirmishEvents] = useState<AISectorSkirmishEvent[]>([]);
  const [selectedRoamingFaction, setSelectedRoamingFaction] = useState<string>('all');
  const [selectedRoamingPlanet, setSelectedRoamingPlanet] = useState<string>('all');
  const [isSimulatingSkirmish, setIsSimulatingSkirmish] = useState(false);
  const [hailAgentTarget, setHailAgentTarget] = useState<GalacticAIAgent | null>(null);
  const [hailMessageInput, setHailMessageInput] = useState('');
  const [hailConversationHistory, setHailConversationHistory] = useState<Array<{ sender: string; text: string; isAI: boolean; avatar?: string }>>([]);
  const [isSendingHail, setIsSendingHail] = useState(false);

  // Order Dispatch Modal State
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderType, setOrderType] = useState<AiAgentOrder['orderType']>('track_target');
  const [orderTargetName, setOrderTargetName] = useState('');
  const [orderTargetLocation, setOrderTargetLocation] = useState('UNKNOWN_SEARCH');
  const [isUnknownDestination, setIsUnknownDestination] = useState(true);
  const [orderDetails, setOrderDetails] = useState('');
  const [isDispatchingOrder, setIsDispatchingOrder] = useState(false);
  const [lastOrderOutcome, setLastOrderOutcome] = useState<any>(null);
  const [investigationData, setInvestigationData] = useState<any>(null);

  // 1. Seed & Listen to AI Agents Collection
  useEffect(() => {
    const initAgents = async () => {
      setLoading(true);
      try {
        const snap = await getDocs(collection(db, 'ai_agents'));
        if (snap.empty) {
          // Seed initial galactic agents
          for (let i = 0; i < INITIAL_GALACTIC_AGENTS.length; i++) {
            const agentData = INITIAL_GALACTIC_AGENTS[i];
            const agentId = `agent_${i + 1}_${agentData.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
            await setDoc(doc(db, 'ai_agents', agentId), {
              ...agentData,
              id: agentId,
              createdAt: Date.now()
            });
          }
        }
      } catch (err) {
        console.error("Failed to seed initial AI agents:", err);
      } finally {
        setLoading(false);
      }
    };

    initAgents();

    const unsubAgents = onSnapshot(collection(db, 'ai_agents'), (snap) => {
      const list: AiAgent[] = snap.docs.map(d => ({ id: d.id, ...d.data() } as AiAgent));
      setAgents(list);
      if (!selectedAgent && list.length > 0) {
        setSelectedAgent(list[0]);
      } else if (selectedAgent) {
        const updated = list.find(a => a.id === selectedAgent.id);
        if (updated) setSelectedAgent(updated);
      }
    });

    const unsubLogs = onSnapshot(query(collection(db, 'ai_agent_actions'), orderBy('timestamp', 'desc'), limit(40)), (snap) => {
      setTelemetryLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as AiAgentActionLog)));
    });

    // Listen to Private Intel Dossiers gathered by AI Bounty Hunters for the user
    let unsubIntel: (() => void) | null = null;
    if (auth.currentUser) {
      const qIntel = query(
        collection(db, 'bounty_intel_posts'),
        where('hiringUserId', '==', auth.currentUser.uid)
      );
      unsubIntel = onSnapshot(qIntel, (snap) => {
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as BountyIntelPost));
        list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        setPrivateIntelDossiers(list);
      }, (err) => {
        console.warn("Intel listener error:", err);
      });
    }

    // Listen to AI Roaming Skirmish Events
    const unsubSkirmish = onSnapshot(
      query(collection(db, 'ai_roaming_events'), orderBy('timestamp', 'desc'), limit(30)),
      (snap) => {
        if (!snap.empty) {
          setSkirmishEvents(snap.docs.map(d => ({ id: d.id, ...d.data() } as AISectorSkirmishEvent)));
        }
      }
    );

    // Listen to live AI Roaming Agents collection or fallback to initial
    const unsubRoaming = onSnapshot(collection(db, 'ai_roaming_agents'), (snap) => {
      if (!snap.empty) {
        setRoamingAIAgents(snap.docs.map(d => ({ id: d.id, ...d.data() } as GalacticAIAgent)));
      }
    });

    const fetchChars = async () => {
      try {
        const snap = await getDocs(collection(db, 'characters'));
        setAllCharacters(snap.docs.map(d => ({ id: d.id, ...d.data() } as Character)));
      } catch (e) {
        console.warn("Could not fetch characters:", e);
      }
    };
    fetchChars();

    return () => {
      unsubAgents();
      unsubLogs();
      if (unsubIntel) unsubIntel();
      unsubSkirmish();
      unsubRoaming();
    };
  }, [db, auth.currentUser]);

  // Filtered Roaming Agents
  const filteredRoamingAgents = roamingAIAgents.filter(agent => {
    const matchFaction = selectedRoamingFaction === 'all' || agent.faction === selectedRoamingFaction;
    const matchPlanet = selectedRoamingPlanet === 'all' || agent.currentPlanet === selectedRoamingPlanet;
    const matchSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        agent.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        agent.faction.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        agent.currentPlanet.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFaction && matchPlanet && matchSearch;
  });

  // Trigger Autonomous AI Roaming & Faction Skirmish Pulse
  const handleTriggerAISkirmish = async () => {
    setIsSimulatingSkirmish(true);
    playTerminalSfx('click');

    try {
      // Pick 2 random agents of different factions
      const shuffled = [...roamingAIAgents].sort(() => 0.5 - Math.random());
      const agentA = shuffled[0];
      const agentB = shuffled.find(a => a.faction !== agentA.faction) || shuffled[1];

      const targetPlanet = AI_ROAM_PLANETS[Math.floor(Math.random() * AI_ROAM_PLANETS.length)];
      
      const isSmuggling = agentA.faction === 'Smugglers' || agentB.faction === 'Smugglers';
      const isForceClash = (agentA.faction === 'Aegis Order' || agentA.faction === 'Obsidian Dominion') && 
                           (agentB.faction === 'Aegis Order' || agentB.faction === 'Obsidian Dominion');
      const isMandoRaid = agentA.faction === 'Iron Vanguard' || agentB.faction === 'Iron Vanguard';

      const actionType: AISectorSkirmishEvent['actionType'] = 
        isForceClash ? 'Aether Clash' : 
        isSmuggling ? 'Smuggle Run' : 
        isMandoRaid ? 'Valdrium Raid' : 'Skirmish';

      const aScore = agentA.combatPower + (agentA.smugglingSkill * 0.5) + Math.floor(Math.random() * 200);
      const bScore = agentB.combatPower + (agentB.smugglingSkill * 0.5) + Math.floor(Math.random() * 200);

      const winner = aScore >= bScore ? agentA : agentB;
      const loser = aScore >= bScore ? agentB : agentA;
      const territoryPercentage = Math.floor(Math.random() * 4) + 2;

      const summary = `${winner.name} (${winner.faction}) engaged in a high-stakes ${actionType.toLowerCase()} against ${loser.name} (${loser.faction}) over ${targetPlanet}, successfully seizing ${territoryPercentage}% sector influence!`;
      
      const icTransmission = `*${winner.starship} fires a targeted burst across the ${targetPlanet} upper atmosphere* "${loser.name}, your operations in this sector are terminated. ${winner.faction} commands these star-routes!"`;

      const newSkirmishEvent: Omit<AISectorSkirmishEvent, 'id'> = {
        timestamp: Date.now(),
        planet: targetPlanet,
        sector: winner.currentSector || 'Outer Rim',
        agent1: { name: agentA.name, faction: agentA.faction, avatar: agentA.avatar },
        agent2: { name: agentB.name, faction: agentB.faction, avatar: agentB.avatar },
        actionType,
        summary,
        territoryShift: {
          winningFaction: winner.faction,
          losingFaction: loser.faction,
          percentage: territoryPercentage
        },
        icTransmission
      };

      // 1. Save to ai_roaming_events collection
      await addDoc(collection(db, 'ai_roaming_events'), newSkirmishEvent);

      // 2. Broadcast into planetary roleplay_messages
      const locId = targetPlanet.toLowerCase().replace(/[^a-z0-9]/g, '_');
      await addDoc(collection(db, 'roleplay_messages'), {
        locationId: locId,
        userId: 'system-ai',
        characterId: `roam_${winner.id}`,
        characterName: winner.name,
        characterFaction: `${winner.faction} • ${winner.title}`,
        characterImageUrl: winner.avatar,
        text: icTransmission,
        type: 'action',
        createdAt: Date.now()
      });

      // 3. Update agent locations and credits
      const updatedAgents = roamingAIAgents.map(ag => {
        if (ag.id === winner.id) {
          return {
            ...ag,
            currentPlanet: targetPlanet,
            credits: ag.credits + 25000,
            status: 'In Skirmish' as const,
            activityLog: `Victorious in ${actionType} against ${loser.name} on ${targetPlanet}.`,
            recentTransmission: icTransmission,
            lastActive: Date.now()
          };
        }
        if (ag.id === loser.id) {
          return {
            ...ag,
            currentPlanet: targetPlanet,
            status: 'Resting in Cantina' as const,
            activityLog: `Regrouping following ${actionType} engagement on ${targetPlanet}.`,
            lastActive: Date.now()
          };
        }
        return ag;
      });

      setRoamingAIAgents(updatedAgents);

      // 4. Update Firestore roaming agents docs
      await setDoc(doc(db, 'ai_roaming_agents', winner.id), updatedAgents.find(a => a.id === winner.id), { merge: true });
      await setDoc(doc(db, 'ai_roaming_agents', loser.id), updatedAgents.find(a => a.id === loser.id), { merge: true });

      playTerminalSound('chime', 0.9);
    } catch (err) {
      console.error("AI Skirmish error:", err);
    } finally {
      setIsSimulatingSkirmish(false);
    }
  };

  // Open Direct In-Character Hail Modal with any roaming AI
  const handleOpenHail = (agent: GalacticAIAgent) => {
    setHailAgentTarget(agent);
    setHailMessageInput('');
    setHailConversationHistory([
      {
        sender: agent.name,
        text: `*Adjusts comms array on ${agent.currentPlanet} and regards you with keen interest* "${agent.recentTransmission}"`,
        isAI: true,
        avatar: agent.avatar
      }
    ]);
    playTerminalSfx('click');
  };

  // Send Direct Hail In-Character Message to AI
  const handleSendHail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hailAgentTarget || !hailMessageInput.trim() || !activeCharacter) return;

    const userText = hailMessageInput.trim();
    const newHistory = [
      ...hailConversationHistory,
      { sender: activeCharacter.name, text: userText, isAI: false, avatar: activeCharacter.imageUrl }
    ];
    setHailConversationHistory(newHistory);
    setHailMessageInput('');
    setIsSendingHail(true);

    try {
      const res = await fetch('/api/ai/agents/chat-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent: {
            name: hailAgentTarget.name,
            title: hailAgentTarget.title,
            archetype: hailAgentTarget.faction,
            faction: hailAgentTarget.faction,
            personality: hailAgentTarget.personality,
            voiceTone: 'Distinct in-character tone',
            currentPlanet: hailAgentTarget.currentPlanet,
            ship: { name: hailAgentTarget.starship, model: 'Vessel' },
            isRecruited: false,
            recruitmentCost: 20000,
            level: Math.floor(hailAgentTarget.combatPower / 100)
          },
          playerMessage: userText,
          playerName: activeCharacter.name,
          playerFaction: activeCharacter.faction || 'Independent',
          playerCredits: activeCharacter.credits || 10000,
          playerLevel: activeCharacter.level || 5,
          locationName: hailAgentTarget.currentPlanet,
          aiModel
        })
      });

      const replyData = await res.json();
      setHailConversationHistory([
        ...newHistory,
        {
          sender: hailAgentTarget.name,
          text: replyData.reply || `*Nods over holo-frequency* "Copy that, ${activeCharacter.name}. May the stars favor your vector."`,
          isAI: true,
          avatar: hailAgentTarget.avatar
        }
      ]);
      playTerminalSfx('click');
    } catch (err) {
      setHailConversationHistory([
        ...newHistory,
        {
          sender: hailAgentTarget.name,
          text: `*Subspace static clears* "Message acknowledged. Keep your eyes on the sensor grid."`,
          isAI: true,
          avatar: hailAgentTarget.avatar
        }
      ]);
    } finally {
      setIsSendingHail(false);
    }
  };

  // Filtered Agents
  const filteredAgents = agents.filter(agent => {
    const matchesPlanet = selectedPlanetFilter === 'all' || agent.currentPlanet.toLowerCase() === selectedPlanetFilter.toLowerCase();
    const matchesArchetype = selectedArchetypeFilter === 'all' || agent.archetype.toLowerCase() === selectedArchetypeFilter.toLowerCase();
    const matchesSearch = agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          agent.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          agent.archetype.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          agent.currentPlanet.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPlanet && matchesArchetype && matchesSearch;
  });

  const myRecruitedOperatives = agents.filter(agent => 
    agent.isRecruited && agent.recruitedByUserId === auth.currentUser?.uid
  );

  // Handle Hiring / Recruiting an AI Agent
  const handleRecruitAgent = async (agent: AiAgent) => {
    if (!auth.currentUser || !activeCharacter) {
      alert("You need an active character to recruit galactic operatives.");
      return;
    }

    const cost = agent.recruitmentCost || 15000;
    if ((activeCharacter.credits || 0) < cost) {
      alert(`Insufficient credits! You need ${cost.toLocaleString()} credits to hire ${agent.name}.`);
      playTerminalSound('warning', 0.6);
      return;
    }

    try {
      // Deduct credits from character
      await updateDoc(doc(db, 'characters', activeCharacter.id), {
        credits: increment(-cost),
        xp: increment(250)
      });
      if (updateActiveCharacter) {
        updateActiveCharacter({ credits: (activeCharacter.credits || 0) - cost, xp: (activeCharacter.xp || 0) + 250 });
      }

      // Update Agent Record
      await updateDoc(doc(db, 'ai_agents', agent.id), {
        isRecruited: true,
        recruitedByUserId: auth.currentUser.uid,
        recruitedByCharacterId: activeCharacter.id,
        recruitedByCharacterName: activeCharacter.name,
        status: 'recruited',
        morale: 100,
        credits: increment(cost / 2),
        lastActionTimestamp: Date.now()
      });

      // Also register as Companion in companions collection for cross-system affinity
      const companionDocId = `comp_${agent.id}`;
      await setDoc(doc(db, 'companions', companionDocId), {
        id: companionDocId,
        userId: auth.currentUser.uid,
        characterId: activeCharacter.id,
        name: agent.name,
        role: `${agent.archetype} • ${agent.title}`,
        avatarUrl: agent.avatarUrl,
        personality: agent.personality,
        relationshipStatus: 'friend',
        affinity: 85,
        mood: 'Ready for Orders',
        currentActivity: `Assigned to ${activeCharacter.name}'s task force`,
        voiceTone: agent.voiceTone,
        backstory: agent.backstory,
        memories: [`Recruited into ${activeCharacter.name}'s crew on ${agent.currentPlanet} for ${cost.toLocaleString()} credits.`]
      }, { merge: true });

      // Post notification and log
      await addDoc(collection(db, 'ai_agent_actions'), {
        agentId: agent.id,
        agentName: agent.name,
        agentAvatar: agent.avatarUrl,
        actionType: 'roleplay_comms',
        planet: agent.currentPlanet,
        summary: `${agent.name} has pledged allegiance and joined ${activeCharacter.name}'s operative network.`,
        timestamp: Date.now()
      });

      playTerminalSound('chime', 0.8);
      alert(`[RECRUITMENT SUCCESSFUL]: ${agent.name} is now in your operative network! You can now dispatch high-stakes orders.`);
    } catch (err) {
      console.error("Recruitment error:", err);
      alert("Failed to recruit agent. Check console.");
    }
  };

  // Dispatch an Order (e.g. Track Target, Buy Ship, Smuggle Cargo, Slice, DM, Stronghold Invite)
  const handleDispatchOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgent || !auth.currentUser || !activeCharacter) return;

    setIsDispatchingOrder(true);
    setInvestigationData(null);
    playTerminalSound('click', 0.5);

    try {
      let outcome: any = null;

      // If user does not know the destination when tracking a target, trigger deep multi-stage autonomous investigation
      if (orderType === 'track_target' && (isUnknownDestination || orderTargetLocation === 'UNKNOWN_SEARCH')) {
        const matchedRealChar = allCharacters.find(c => c.name.toLowerCase() === orderTargetName.trim().toLowerCase());
        const invRes = await fetch('/api/ai/agents/investigate-target', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentName: selectedAgent.name,
            agentTitle: selectedAgent.title,
            archetype: selectedAgent.archetype,
            personality: selectedAgent.personality,
            shipName: selectedAgent.ship?.name || 'The Bloodhound',
            commanderName: activeCharacter.name,
            targetName: orderTargetName || 'Unknown Target',
            targetFaction: 'Independent',
            realTargetProfile: matchedRealChar ? {
              isRealUser: true,
              characterName: matchedRealChar.name,
              realLocation: matchedRealChar.location || 'Aethelgard Prime',
              realShip: typeof (matchedRealChar as any).ship === 'object' ? (matchedRealChar as any).ship?.name : ((matchedRealChar as any).ship || 'Vessel'),
              realStronghold: matchedRealChar.strongholdName || 'Estate',
              realFaction: matchedRealChar.faction || 'Independent'
            } : null,
            aiModel
          })
        });

        const invJson = await invRes.json();
        setInvestigationData(invJson);

        outcome = {
          status: 'completed',
          outcomeReport: `[AUTONOMOUS INVESTIGATION]: ${selectedAgent.name} traveled across ${invJson.investigationSteps?.length || 2} sectors, questioning informants and AI contacts to locate ${orderTargetName} at ${invJson.finalLocation}.`,
          transmissionMessage: invJson.hunterTransmission,
          dmMessage: `[ENCRYPTED DOSSIER] ${invJson.hunterTransmission} Location Coordinates: ${invJson.coordinates} aboard ${invJson.spottedShip}.`,
          creditsEarned: 12000,
          creditsSpent: 0,
          xpEarned: 400,
          newLocation: invJson.finalLocation || 'Neon Spire',
          acquiredShip: null
        };

        // Real Multi-Planet Investigation Dispatches: The AI agent physically visits each planet, posts inquiries in roleplay comms and public cantina chatter, and interrogates local NPCs
        if (Array.isArray(invJson.investigationSteps)) {
          for (let i = 0; i < invJson.investigationSteps.length; i++) {
            const step = invJson.investigationSteps[i];
            const stepPlanet = step.planet || 'Solara Dune';
            const stepLocId = stepPlanet.toLowerCase().replace(/[^a-z0-9]/g, '_');
            const stepOffset = (invJson.investigationSteps.length - i) * 3000;

            // 1. Agent Inquiry in Planetary Roleplay Comms
            await addDoc(collection(db, 'roleplay_messages'), {
              locationId: stepLocId,
              userId: 'system-ai',
              characterId: `agent_${selectedAgent.id}`,
              characterName: selectedAgent.name,
              characterFaction: `${selectedAgent.archetype} • Bounty Hunter`,
              characterImageUrl: selectedAgent.avatarUrl,
              text: `*Lands in ${stepPlanet} docking bay, surveying the crowded concourse and confronting ${step.interrogation?.npcName || 'local informants'}* "${step.interrogation?.question || `I am hunting ${orderTargetName}. Who cleared their nav-vector?`}"`,
              type: 'action',
              createdAt: Date.now() - stepOffset
            });

            // 2. Informant NPC Response in Planetary Roleplay Comms
            if (step.interrogation) {
              await addDoc(collection(db, 'roleplay_messages'), {
                locationId: stepLocId,
                userId: 'system-ai',
                characterId: `npc_${stepLocId}_${i}`,
                characterName: step.interrogation.npcName,
                characterFaction: `${stepPlanet} • ${step.interrogation.npcRole || 'Informant'}`,
                characterImageUrl: '',
                text: `*Glances nervously around the cantina before whispering to ${selectedAgent.name}* "${step.interrogation.clueRevealed}"`,
                type: 'standard',
                createdAt: Date.now() - stepOffset + 1200
              });
            }

            // 3. Real Broadcast in Public Cantina HoloNet Chat (cantina_messages)
            await addDoc(collection(db, 'cantina_messages'), {
              userId: 'system-ai',
              characterId: `agent_${selectedAgent.id}`,
              senderName: selectedAgent.name,
              senderRole: 'bounty_hunter',
              senderAvatar: selectedAgent.avatarUrl,
              senderFaction: `${selectedAgent.archetype} • Guild Operative`,
              targetEntity: '@Public Room',
              text: `*Transmits encrypted bounty sweep to ${stepPlanet} StarNet terminal* Seeking verified sightings or docking manifests for ${orderTargetName}. Transmit coordinates directly to ${selectedAgent.name}.`,
              type: 'action',
              createdAt: Date.now() - stepOffset + 400
            });

            if (step.interrogation) {
              await addDoc(collection(db, 'cantina_messages'), {
                userId: 'system-ai',
                characterId: `npc_cantina_${i}`,
                senderName: step.interrogation.npcName,
                senderRole: step.interrogation.npcRole || 'Informant',
                senderAvatar: '',
                senderFaction: `${stepPlanet} Spacer`,
                targetEntity: `@${selectedAgent.name}`,
                text: `*Sub-space Holo-reply* "${step.interrogation.clueRevealed}"`,
                type: 'chat',
                createdAt: Date.now() - stepOffset + 1800
              });
            }

            // 4. Telemetry Action Log for Each Travel Step
            await addDoc(collection(db, 'ai_agent_actions'), {
              agentId: selectedAgent.id,
              agentName: selectedAgent.name,
              agentAvatar: selectedAgent.avatarUrl,
              actionType: 'planetary_investigation',
              planet: stepPlanet,
              summary: `[INVESTIGATION STEP ${step.step}]: ${selectedAgent.name} arrived on ${stepPlanet}, posted bounty queries, and interrogated ${step.interrogation?.npcName || 'contacts'}.`,
              transmissionSnippet: step.interrogation?.clueRevealed || step.action,
              recipientName: activeCharacter.name,
              timestamp: Date.now() - stepOffset
            });
          }
        }
      } else {
        const res = await fetch('/api/ai/agents/execute-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentName: selectedAgent.name,
            agentTitle: selectedAgent.title,
            archetype: selectedAgent.archetype,
            personality: selectedAgent.personality,
            skills: selectedAgent.skills,
            level: selectedAgent.level,
            currentPlanet: selectedAgent.currentPlanet,
            shipName: selectedAgent.ship?.name || 'Vessel',
            commanderName: activeCharacter.name,
            commanderFaction: activeCharacter.faction || 'Independent',
            orderType,
            targetName: orderTargetName || 'Target',
            targetLocation: orderTargetLocation,
            details: orderDetails || `Execute ${orderType} directive with highest priority.`,
            aiModel
          })
        });

        outcome = await res.json();
      }

      setLastOrderOutcome(outcome);

      // 1. Update Agent Status, Planet, Credits, and XP
      const xpGained = outcome.xpEarned || 250;
      const creditsGained = outcome.creditsEarned || 0;
      const newPlanet = outcome.newLocation || selectedAgent.currentPlanet;

      let updatedShip = selectedAgent.ship;
      if (orderType === 'buy_ship' && outcome.acquiredShip) {
        const matchedCatalog = GALAXY_SHIPS_CATALOG.find(s => s.name.toLowerCase().includes(outcome.acquiredShip.toLowerCase())) || GALAXY_SHIPS_CATALOG[0];
        updatedShip = {
          name: outcome.acquiredShip,
          model: matchedCatalog.model,
          class: matchedCatalog.class,
          hyperdriveRating: matchedCatalog.hyperdrive,
          shieldStrength: matchedCatalog.shields,
          cargoCapacity: matchedCatalog.cargo,
          weapons: ['Enhanced Laser Cannons', 'Proton Torpedoes']
        };
      }

      await updateDoc(doc(db, 'ai_agents', selectedAgent.id), {
        currentPlanet: newPlanet,
        currentActivity: `Executing order: ${orderType.replace(/_/g, ' ')} (${orderTargetName || 'Mission'})`,
        status: 'on_mission',
        xp: increment(xpGained),
        credits: increment(creditsGained - (outcome.creditsSpent || 0)),
        ship: updatedShip,
        lastActionTimestamp: Date.now()
      });

      // 2. Grant XP/Credits to Commander Character
      if (creditsGained > 0) {
        await updateDoc(doc(db, 'characters', activeCharacter.id), {
          credits: increment(creditsGained),
          xp: increment(100)
        });
        if (updateActiveCharacter) {
          updateActiveCharacter({ credits: (activeCharacter.credits || 0) + creditsGained, xp: (activeCharacter.xp || 0) + 100 });
        }
      }

      // 3. Post to Roleplay Comms on that planet
      const locationId = newPlanet.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'Aethelgard Prime';
      await addDoc(collection(db, 'roleplay_messages'), {
        locationId,
        userId: 'system-ai',
        characterId: `agent_${selectedAgent.id}`,
        characterName: selectedAgent.name,
        characterFaction: `${selectedAgent.archetype} • Agent`,
        characterImageUrl: selectedAgent.avatarUrl,
        text: outcome.transmissionMessage || `*Operates sub-space transmitter from orbit* "Mission order completed. Telemetry logged."`,
        type: 'action',
        createdAt: Date.now()
      });

      // 4. Save Private Intel Dossier (if Target Investigation / Bounty Tracking)
      let intelDocId = '';
      if (orderType === 'track_target' || investigationData) {
        try {
          const intelRecord: BountyIntelPost = {
            hiringUserId: auth.currentUser.uid,
            hiringCharacterId: activeCharacter.id,
            hiringCharacterName: activeCharacter.name,
            agentId: selectedAgent.id,
            agentName: selectedAgent.name,
            agentAvatar: selectedAgent.avatarUrl,
            agentTitle: selectedAgent.title,
            targetName: orderTargetName || 'Target Subject',
            targetFaction: investigationData?.targetFaction || 'Independent',
            targetLocation: investigationData?.finalLocation || outcome.newLocation || newPlanet,
            targetCoordinates: investigationData?.coordinates || 'Sector Grid Locked',
            targetShip: investigationData?.spottedShip || 'Custom Starship',
            targetActivity: investigationData?.targetActivity || outcome.outcomeReport,
            stealthStatus: investigationData?.stealthStatus || 'Direct Visual Lock',
            recommendedAction: investigationData?.recommendedAction || 'Execute immediate bounty capture or ambush.',
            interrogationLogs: investigationData?.investigationSteps || [],
            intelReport: outcome.outcomeReport || 'Autonomous target investigation completed successfully.',
            hunterTransmission: outcome.transmissionMessage,
            timestamp: Date.now(),
            isRead: false
          };
          const docRef = await addDoc(collection(db, 'bounty_intel_posts'), intelRecord);
          intelDocId = docRef.id;
        } catch (intelErr) {
          console.error("Failed to save private intel dossier:", intelErr);
        }
      }

      // 5. Send HoloNet DM & Rich Readable Notification
      if (outcome.dmMessage || investigationData) {
        await addDoc(collection(db, 'private_messages'), {
          conversationId: [activeCharacter.id, `agent_${selectedAgent.id}`].sort().join('_'),
          senderId: `agent_${selectedAgent.id}`,
          senderName: selectedAgent.name,
          receiverId: activeCharacter.id,
          text: outcome.dmMessage || outcome.outcomeReport,
          createdAt: Date.now()
        });

        if (orderType === 'track_target' && investigationData) {
          await addDoc(collection(db, 'notifications'), {
            userId: auth.currentUser.uid,
            title: `🛰️ INTEL LOCATED: ${orderTargetName} on ${investigationData.finalLocation}`,
            message: outcome.dmMessage || `Autonomous reconnaissance complete. ${selectedAgent.name} tracked ${orderTargetName} to ${investigationData.finalLocation} (${investigationData.coordinates}) aboard ${investigationData.spottedShip}.`,
            read: false,
            createdAt: Date.now(),
            type: 'private_intel',
            senderName: selectedAgent.name,
            senderAvatar: selectedAgent.avatarUrl,
            senderTitle: selectedAgent.title || 'Bounty Hunter Operative',
            link: '/galactic-agents-hub',
            actionLabel: 'View Intel Dossier',
            intelId: intelDocId,
            intelData: {
              targetName: orderTargetName,
              targetFaction: investigationData.targetFaction || 'Independent',
              targetLocation: investigationData.finalLocation,
              targetCoordinates: investigationData.coordinates,
              targetShip: investigationData.spottedShip,
              targetActivity: investigationData.targetActivity,
              stealthStatus: investigationData.stealthStatus,
              recommendedAction: investigationData.recommendedAction,
              interrogationLogs: investigationData.investigationSteps,
              intelReport: outcome.outcomeReport,
              hunterTransmission: outcome.transmissionMessage
            }
          });
        } else {
          await addDoc(collection(db, 'notifications'), {
            userId: auth.currentUser.uid,
            title: `📡 Transmission from ${selectedAgent.name} // Order Completed`,
            message: outcome.dmMessage || outcome.outcomeReport,
            read: false,
            createdAt: Date.now(),
            type: 'transmission',
            senderName: selectedAgent.name,
            senderAvatar: selectedAgent.avatarUrl,
            senderTitle: selectedAgent.title || 'Operative',
            link: '/galactic-agents-hub',
            actionLabel: 'Open Agents Hub'
          });
        }
      }

      // 5. Record in Telemetry Actions Log
      await addDoc(collection(db, 'ai_agent_actions'), {
        agentId: selectedAgent.id,
        agentName: selectedAgent.name,
        agentAvatar: selectedAgent.avatarUrl,
        actionType: orderType === 'track_target' ? 'track_character' : orderType === 'buy_ship' ? 'buy_ship' : 'smuggle_run',
        planet: newPlanet,
        summary: `[ORDER COMPLETED]: ${outcome.outcomeReport}`,
        transmissionSnippet: outcome.transmissionMessage,
        recipientName: activeCharacter.name,
        timestamp: Date.now()
      });

      playTerminalSound('chime', 0.9);
    } catch (err) {
      console.error("Failed to execute order:", err);
      alert("Order dispatch encountered an error. Check logs.");
    } finally {
      setIsDispatchingOrder(false);
    }
  };

  // Run Autonomous Galaxy Pulse Tick (Simulates living NPCs traveling, buying ships, posting comms, sending DMs)
  const triggerGalaxyPulse = async () => {
    alert("Wandering autonomous AI simulation has been disabled to save API credits.");
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12">
      {/* Top Header Banner */}
      <div className="relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-gradient-to-r from-slate-950 via-indigo-950/40 to-slate-950 p-4 md:p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-primary)]/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-widest bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/40 flex items-center gap-1.5">
                <Bot size={12} className="animate-pulse" /> Autonomous AI Galaxy Grid
              </span>
              <span className="text-[10px] font-mono uppercase text-slate-400">
                Live Population: {agents.length} Active Operatives
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-wider text-white font-mono flex items-center gap-2">
              Galactic Operatives & AI Network
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl font-mono">
              Realistic, dynamic AI NPCs inhabiting the galaxy. They travel hyperlanes, buy and upgrade starships, establish cartels, broadcast in cantina comms, execute tracking & infiltration orders, and send encrypted holo-transmissions.
            </p>
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={triggerGalaxyPulse}
              disabled={isSimulatingPulse}
              className="px-4 py-2 rounded-lg bg-[var(--color-primary)]/20 hover:bg-[var(--color-primary)]/30 border border-[var(--color-primary)] text-[var(--color-primary)] font-mono text-xs font-bold uppercase tracking-wider transition flex items-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={14} className={isSimulatingPulse ? "animate-spin" : ""} />
              {isSimulatingPulse ? "Simulating Galaxy Life..." : "Simulate Galaxy Pulse"}
            </button>
            <Link
              to="/roleplay"
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5"
            >
              <Radio size={14} /> Open RP Comms
            </Link>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mt-6 border-b border-slate-800/80 pb-2 overflow-x-auto">
          <button
            onClick={() => { setActiveTab('galaxy'); playTerminalSfx('click'); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'galaxy' 
                ? 'bg-[var(--color-primary)] text-black shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Compass size={14} /> Galaxy Operatives ({agents.length})
          </button>
          <button
            onClick={() => { setActiveTab('my_operatives'); playTerminalSfx('click'); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'my_operatives' 
                ? 'bg-[var(--color-primary)] text-black shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Users size={14} /> My Recruited Crew ({myRecruitedOperatives.length})
          </button>
          <button
            onClick={() => { setActiveTab('roaming_factions'); playTerminalSfx('click'); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'roaming_factions' 
                ? 'bg-red-500 text-white shadow-md font-black' 
                : 'text-red-400 hover:text-red-300 hover:bg-red-950/40 border border-red-500/30'
            }`}
          >
            <Swords size={14} /> AI Faction Wars & Roaming ({roamingAIAgents.length})
          </button>
          <button
            onClick={() => { setActiveTab('intel_vault'); playTerminalSfx('click'); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'intel_vault' 
                ? 'bg-amber-400 text-black shadow-md font-black' 
                : 'text-amber-400/80 hover:text-amber-300 hover:bg-amber-950/40 border border-amber-500/30'
            }`}
          >
            <Crosshair size={14} /> Private Intel Vault ({privateIntelDossiers.length})
          </button>
          <button
            onClick={() => { setActiveTab('telemetry'); playTerminalSfx('click'); }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'telemetry' 
                ? 'bg-[var(--color-primary)] text-black shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Activity size={14} /> Live Telemetry Feed ({telemetryLogs.length})
          </button>
        </div>
      </div>

      {/* Main Grid Content */}
      {activeTab === 'galaxy' || activeTab === 'my_operatives' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Left Column: Filter and Agent Roster (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            
            {/* Filter Bar */}
            <div className="glass-panel p-3 border border-[var(--color-border)] rounded-xl space-y-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search by name, archetype, planet, or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded pl-8 pr-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[var(--color-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-400 font-bold block mb-1">Planet Sector</label>
                  <select
                    value={selectedPlanetFilter}
                    onChange={(e) => setSelectedPlanetFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-[var(--color-primary)]"
                  >
                    <option value="all">All Galaxy Planets</option>
                    {GALAXY_PLANETS.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-mono uppercase text-slate-400 font-bold block mb-1">Archetype</label>
                  <select
                    value={selectedArchetypeFilter}
                    onChange={(e) => setSelectedArchetypeFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-[var(--color-primary)]"
                  >
                    <option value="all">All Archetypes</option>
                    <option value="smuggler">Smuggler</option>
                    <option value="bounty hunter">Bounty Hunter</option>
                    <option value="valkyrian scout">Valkyrian</option>
                    <option value="slicer">Slicer</option>
                    <option value="Aegis wanderer">Aegis Wanderer</option>
                    <option value="Obsidian Hunter">Obsidian Hunter</option>
                    <option value="assassin synth-unit">Assassin Synth-Unit</option>
                    <option value="shadow trader">Shadow Trader</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Operatives List */}
            <div className="space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto pr-1">
              {(activeTab === 'my_operatives' ? myRecruitedOperatives : filteredAgents).map((agent) => {
                const isSelected = selectedAgent?.id === agent.id;
                return (
                  <div
                    key={agent.id}
                    onClick={() => {
                      setSelectedAgent(agent);
                      playTerminalSfx('click');
                    }}
                    className={`p-3 rounded-xl border transition cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-slate-900 border-[var(--color-primary)] shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-slate-700 bg-slate-800">
                        <img
                          src={(agent.avatarUrl) || undefined}
                          alt={agent.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute bottom-0 right-0 bg-black/80 px-1 py-0.2 text-[8px] font-mono text-[var(--color-primary)] font-bold">
                          L{agent.level}
                        </div>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-bold text-white truncate font-mono">{agent.name}</h3>
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            {agent.currentPlanet}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--color-primary)] truncate font-mono">{agent.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-[9px] font-mono text-slate-400">
                          <span className="flex items-center gap-1"><ShipIcon size={10} /> {agent.ship?.name || 'Freighter'}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1"><Coins size={10} /> {agent.credits?.toLocaleString() || 0} cr</span>
                        </div>
                      </div>

                      {/* Status indicator */}
                      {agent.isRecruited ? (
                        <div className="shrink-0 flex items-center gap-1 text-[9px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded">
                          <UserCheck size={10} /> Recruited
                        </div>
                      ) : (
                        <div className="shrink-0 text-[9px] font-mono text-amber-400 bg-amber-950/40 border border-amber-500/30 px-2 py-0.5 rounded">
                          Hire: {agent.recruitmentCost?.toLocaleString() || 15000} cr
                        </div>
                      )}
                    </div>

                    {/* Current Activity Snippet */}
                    <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[9px] font-mono text-slate-400">
                      <span className="truncate flex items-center gap-1">
                        <Activity size={10} className="text-indigo-400" /> {agent.currentActivity || 'Active in sector'}
                      </span>
                    </div>
                  </div>
                );
              })}

              {(activeTab === 'my_operatives' ? myRecruitedOperatives : filteredAgents).length === 0 && (
                <div className="glass-panel p-8 text-center rounded-xl border border-slate-800 text-slate-400 font-mono text-xs">
                  No galactic operatives match your search criteria.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Selected Operative Detail & Order Dispatch (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {selectedAgent ? (
              <div className="glass-panel p-4 md:p-6 border border-[var(--color-border)] rounded-xl space-y-5">
                
                {/* Agent Profile Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-[var(--color-primary)] shadow-lg shrink-0">
                      <img
                        src={(selectedAgent.avatarUrl) || undefined}
                        alt={selectedAgent.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg md:text-xl font-black text-white font-mono">{selectedAgent.name}</h2>
                        <span className="px-2 py-0.5 rounded bg-[var(--color-primary)]/20 text-[var(--color-primary)] font-mono text-[10px] font-bold uppercase">
                          Level {selectedAgent.level} {selectedAgent.archetype}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-mono">{selectedAgent.title}</p>
                      <p className="text-[10px] text-slate-400 font-mono flex items-center gap-2 mt-0.5">
                        <span>Current Planet: <strong className="text-white">{selectedAgent.currentPlanet}</strong></span>
                        <span>•</span>
                        <span>Faction: <strong className="text-white">{selectedAgent.faction}</strong></span>
                      </p>
                    </div>
                  </div>

                  {/* Recruitment / Action Trigger */}
                  <div>
                    {selectedAgent.isRecruited ? (
                      <button
                        onClick={() => {
                          setShowOrderModal(true);
                          setLastOrderOutcome(null);
                          playTerminalSfx('click');
                        }}
                        className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/80 text-black font-mono text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                      >
                        <Crosshair size={14} /> Dispatch Mission Order
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRecruitAgent(selectedAgent)}
                        className="w-full sm:w-auto px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                      >
                        <UserCheck size={14} /> Recruit ({selectedAgent.recruitmentCost?.toLocaleString() || 15000} cr)
                      </button>
                    )}
                  </div>
                </div>

                {/* Skills & Statistics Matrix */}
                <div>
                  <h4 className="text-[10px] font-mono font-bold uppercase text-[var(--color-primary)] tracking-wider mb-2 flex items-center gap-1.5">
                    <Zap size={12} /> Operative Skill Proficiencies
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.entries(selectedAgent.skills || {}).map(([skill, val]) => (
                      <div key={skill} className="bg-slate-950/80 border border-slate-800 p-2 rounded-lg font-mono">
                        <div className="flex justify-between text-[10px] uppercase text-slate-400 mb-1">
                          <span>{skill}</span>
                          <span className="text-white font-bold">{val}/100</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-[var(--color-primary)] h-full rounded-full"
                            style={{ width: `${Math.min(100, Number(val))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Starship & Equipment */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl space-y-2">
                    <h4 className="text-[10px] font-mono font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
                      <ShipIcon size={12} className="text-cyan-400" /> Starship Registry
                    </h4>
                    {selectedAgent.ship ? (
                      <div className="space-y-1 text-xs font-mono">
                        <div className="text-white font-bold">{selectedAgent.ship.name}</div>
                        <div className="text-[10px] text-slate-400">{selectedAgent.ship.model} ({selectedAgent.ship.class})</div>
                        <div className="grid grid-cols-3 gap-1 pt-1 text-[9px] text-slate-300 border-t border-slate-800">
                          <div>Hyperdrive: <strong className="text-cyan-300">Class {selectedAgent.ship.hyperdriveRating}</strong></div>
                          <div>Shields: <strong className="text-cyan-300">{selectedAgent.ship.shieldStrength}</strong></div>
                          <div>Cargo: <strong className="text-cyan-300">{selectedAgent.ship.cargoCapacity}t</strong></div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 font-mono">No starship assigned.</p>
                    )}
                  </div>

                  <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl space-y-2">
                    <h4 className="text-[10px] font-mono font-bold uppercase text-slate-300 tracking-wider flex items-center gap-1.5">
                      <Shield size={12} className="text-amber-400" /> Combat Loadout
                    </h4>
                    <div className="space-y-1 text-xs font-mono">
                      <div className="text-slate-300">Weapon: <strong className="text-white">{selectedAgent.equippedWeapon || 'Heavy Pulse'}</strong></div>
                      <div className="text-slate-300">Armor: <strong className="text-white">{selectedAgent.equippedArmor || 'Armored Flight Suit'}</strong></div>
                      <div className="text-slate-300 text-[10px] pt-1 border-t border-slate-800">
                        Primary Goal: <span className="text-amber-300">{selectedAgent.primaryGoal}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Backstory & Personality */}
                <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-xl space-y-1.5 font-mono text-xs">
                  <div className="text-slate-400 font-bold uppercase text-[9px]">Personality & Cadence:</div>
                  <p className="text-slate-300 italic">"{selectedAgent.personality}"</p>
                  <p className="text-slate-400 text-[11px] leading-relaxed mt-1">{selectedAgent.backstory}</p>
                </div>

                {/* Quick Link to Chat / Comms */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs font-mono">
                  <span className="text-slate-400">Want to speak or issue orders in character?</span>
                  <div className="flex gap-2">
                    <Link
                      to="/comms"
                      className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold uppercase flex items-center gap-1"
                    >
                      <Radio size={12} /> Sub-Space Comms
                    </Link>
                    <Link
                      to="/roleplay"
                      className="px-3 py-1.5 rounded bg-[var(--color-primary)]/10 hover:bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/30 text-[var(--color-primary)] font-bold uppercase flex items-center gap-1"
                    >
                      <Terminal size={12} /> Cantina RP
                    </Link>
                  </div>
                </div>

              </div>
            ) : (
              <div className="glass-panel p-12 text-center rounded-xl border border-slate-800 text-slate-500 font-mono">
                Select an operative from the galactic roster to inspect their profile and dispatch orders.
              </div>
            )}
          </div>

        </div>
      ) : null}

      {/* AI Faction Wars & Autonomous Roaming Tab */}
      {activeTab === 'roaming_factions' && (
        <div className="space-y-4 font-mono">
          {/* Top Faction Dominion Summary Banner */}
          <div className="glass-panel p-4 md:p-6 border border-red-500/30 rounded-xl bg-gradient-to-r from-slate-950 via-red-950/20 to-slate-950 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-red-500/20 pb-3">
              <div>
                <h2 className="text-base font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
                  <Swords size={18} className="text-red-500 animate-pulse" />
                  Galactic AI Roaming, Faction Conflicts & Territory Skirmishes
                </h2>
                <p className="text-xs text-slate-300">
                  AI Operatives live autonomous lives across the galaxy—roaming between worlds, establishing outposts, running smuggling cargo, fighting rival factions, and shifting sector dominion in real-time.
                </p>
              </div>
              <button
                onClick={handleTriggerAISkirmish}
                disabled={isSimulatingSkirmish}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black uppercase text-xs tracking-wider transition flex items-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Swords size={14} className={isSimulatingSkirmish ? "animate-spin" : ""} />
                {isSimulatingSkirmish ? "Simulating Faction Skirmish..." : "Simulate AI Galaxy Skirmish"}
              </button>
            </div>

            {/* Faction Dominion Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Factions:</span>
              {Object.keys(AI_FACTION_COLORS).map(fac => {
                const colors = AI_FACTION_COLORS[fac];
                const count = roamingAIAgents.filter(a => a.faction === fac).length;
                return (
                  <button
                    key={fac}
                    onClick={() => setSelectedRoamingFaction(selectedRoamingFaction === fac ? 'all' : fac)}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border transition cursor-pointer flex items-center gap-1.5 ${
                      selectedRoamingFaction === fac 
                        ? 'bg-white text-black border-white shadow-md' 
                        : `${colors.bg} ${colors.text} ${colors.border} hover:opacity-90`
                    }`}
                  >
                    <span>{fac}</span>
                    <span className="px-1 py-0.2 bg-black/40 rounded text-[8px]">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main 2-Column Grid: Roaming Agents (7 cols) & Live Skirmish Feed (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            {/* Left Column: Roaming Agents Roster (7 cols) */}
            <div className="lg:col-span-7 space-y-3">
              {/* Filter controls */}
              <div className="glass-panel p-3 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  <Search size={14} className="text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search AI agents by name, title, or ship..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedRoamingPlanet}
                    onChange={(e) => setSelectedRoamingPlanet(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded p-1 text-xs text-slate-300 focus:outline-none focus:border-red-500"
                  >
                    <option value="all">All Planetary Sectors</option>
                    {AI_ROAM_PLANETS.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Agents List Cards */}
              <div className="space-y-3 max-h-[700px] overflow-y-auto pr-1">
                {filteredRoamingAgents.map((agent) => {
                  const fColors = AI_FACTION_COLORS[agent.faction] || { bg: 'bg-slate-900', text: 'text-slate-300', border: 'border-slate-700' };
                  return (
                    <div
                      key={agent.id}
                      className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition space-y-3 shadow-lg"
                    >
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-700 shrink-0">
                            <img src={(agent.avatar) || undefined} alt={agent.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-black text-white uppercase">{agent.name}</h3>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${fColors.bg} ${fColors.text} ${fColors.border}`}>
                                {agent.faction}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">{agent.title}</div>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1.5 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          {agent.status}
                        </span>
                      </div>

                      {/* Current Location & Starship */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                        <div>
                          <span className="text-slate-500 block">Current Planet:</span>
                          <strong className="text-white flex items-center gap-1">
                            <Globe2 size={11} className="text-cyan-400" /> {agent.currentPlanet}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Starship:</span>
                          <strong className="text-cyan-300 truncate block">{agent.starship}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Combat Power:</span>
                          <strong className="text-red-400">{agent.combatPower} PWR</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Credits:</span>
                          <strong className="text-amber-300">{agent.credits.toLocaleString()} cr</strong>
                        </div>
                      </div>

                      {/* Activity Log & Recent In-Character Comms */}
                      <div className="space-y-1.5 text-xs">
                        <div className="text-[11px] text-slate-300 bg-black/40 p-2 rounded border border-slate-800/60">
                          <span className="text-slate-500 uppercase text-[9px] font-bold block mb-0.5">Current Operations:</span>
                          {agent.activityLog}
                        </div>

                        {agent.recentTransmission && (
                          <div className="text-[11px] text-indigo-200 italic bg-indigo-950/30 p-2 rounded border border-indigo-500/30">
                            <span className="text-indigo-400 uppercase text-[9px] font-bold flex items-center gap-1 not-italic mb-0.5">
                              <Radio size={10} /> Sub-Space StarNet Transmission:
                            </span>
                            "{agent.recentTransmission}"
                          </div>
                        )}
                      </div>

                      {/* Actions Footer */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <div className="text-[9px] text-slate-500">
                          Active {Math.round((Date.now() - agent.lastActive) / 60000)} mins ago
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/navicomputer?destination=${encodeURIComponent(agent.currentPlanet)}`}
                            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-[10px] font-bold uppercase border border-slate-700 transition flex items-center gap-1"
                          >
                            <Compass size={11} /> Track Planet
                          </Link>
                          <button
                            onClick={() => handleOpenHail(agent)}
                            className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-white text-[10px] font-black uppercase tracking-wider transition flex items-center gap-1 cursor-pointer shadow"
                          >
                            <MessageSquare size={11} /> Hail on Comms
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Live Skirmishes & Planetary Shifts (5 cols) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="glass-panel p-4 border border-red-500/40 rounded-xl space-y-3 bg-slate-950/90 shadow-xl">
                <div className="flex items-center justify-between border-b border-red-500/30 pb-2">
                  <h3 className="text-xs font-black text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Skull size={14} className="text-red-500" /> Live Faction Clashes & Territory War
                  </h3>
                  <span className="text-[9px] bg-red-950/80 text-red-300 px-2 py-0.5 rounded border border-red-500/40 font-bold">
                    {skirmishEvents.length} Recorded Battles
                  </span>
                </div>

                <p className="text-[11px] text-slate-400">
                  Every encounter between AI agents causes dynamic shifts in planetary influence percentages, recorded in StarNet feeds and synced with the Territory War system.
                </p>

                {/* Skirmish Events List */}
                <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                  {skirmishEvents.length === 0 ? (
                    <div className="p-8 text-center border border-dashed border-slate-800 rounded-lg text-slate-500 text-xs space-y-2">
                      <Swords size={28} className="mx-auto text-slate-600 animate-pulse" />
                      <div>No active skirmishes recorded yet.</div>
                      <button
                        onClick={handleTriggerAISkirmish}
                        className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] uppercase cursor-pointer"
                      >
                        Simulate First Skirmish
                      </button>
                    </div>
                  ) : (
                    skirmishEvents.map((evt) => (
                      <div
                        key={evt.id || evt.timestamp}
                        className="p-3 rounded-lg bg-black/60 border border-slate-800 space-y-2 text-xs hover:border-red-500/40 transition"
                      >
                        {/* Event Title & Planet */}
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 font-bold uppercase border border-red-500/40">
                            {evt.actionType}
                          </span>
                          <span className="text-slate-400 flex items-center gap-1 font-bold">
                            <Globe2 size={11} className="text-cyan-400" /> {evt.planet}
                          </span>
                        </div>

                        {/* Combatants */}
                        <div className="flex items-center justify-between gap-2 bg-slate-900/80 p-2 rounded border border-slate-800">
                          <div className="flex items-center gap-2">
                            <img src={(evt.agent1.avatar) || undefined} alt={evt.agent1.name} className="w-6 h-6 rounded-full object-cover border border-slate-700" />
                            <div>
                              <div className="font-bold text-white text-[11px] truncate max-w-[100px]">{evt.agent1.name}</div>
                              <div className="text-[8px] text-slate-400">{evt.agent1.faction}</div>
                            </div>
                          </div>
                          <span className="text-[9px] font-black text-red-500 uppercase">VS</span>
                          <div className="flex items-center gap-2 text-right">
                            <div>
                              <div className="font-bold text-white text-[11px] truncate max-w-[100px]">{evt.agent2.name}</div>
                              <div className="text-[8px] text-slate-400">{evt.agent2.faction}</div>
                            </div>
                            <img src={(evt.agent2.avatar) || undefined} alt={evt.agent2.name} className="w-6 h-6 rounded-full object-cover border border-slate-700" />
                          </div>
                        </div>

                        {/* Summary & Territory Shift */}
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          {evt.summary}
                        </p>

                        <div className="p-2 rounded bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-[10px] text-emerald-300">
                          <span>Dominion Shift:</span>
                          <strong className="font-bold text-emerald-400">
                            +{evt.territoryShift.percentage}% {evt.territoryShift.winningFaction} Control
                          </strong>
                        </div>

                        {/* Transmission Quote */}
                        {evt.icTransmission && (
                          <div className="text-[10px] text-indigo-300 italic border-l-2 border-indigo-500 pl-2">
                            "{evt.icTransmission}"
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Private Intel Vault Tab */}
      {activeTab === 'intel_vault' && (
        <div className="space-y-4">
          <div className="glass-panel p-4 md:p-6 border border-amber-500/30 rounded-xl space-y-2 bg-gradient-to-r from-slate-950 via-amber-950/20 to-slate-950">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
              <div>
                <h2 className="text-base font-bold text-amber-300 font-mono uppercase tracking-wider flex items-center gap-2">
                  <Crosshair size={18} className="text-amber-400" />
                  Classified Target Intel & Recon Dossiers
                </h2>
                <p className="text-xs text-slate-400 font-mono">
                  Autonomous field surveillance reports, informant interrogations, and verified coordinates gathered exclusively for your character.
                </p>
              </div>
              <div className="px-3 py-1 rounded bg-amber-500/10 border border-amber-500/40 text-amber-400 font-mono text-xs font-bold">
                {privateIntelDossiers.length} Active Target Dossiers
              </div>
            </div>
          </div>

          {privateIntelDossiers.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-amber-500/30 rounded-xl bg-slate-950/60 font-mono space-y-3">
              <Crosshair size={36} className="mx-auto text-amber-500/40 animate-pulse" />
              <div className="text-sm font-bold text-amber-300 uppercase">No Intel Dossiers on File</div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Hire or dispatch an AI Bounty Hunter with the <strong className="text-amber-400">"Track & Locate Target"</strong> directive. They will autonomously jump across sectors, interrogate cantina informants, and deposit private coordinates directly into this vault.
              </p>
              <button
                onClick={() => { setActiveTab('galaxy'); playTerminalSfx('click'); }}
                className="px-4 py-2 rounded bg-amber-400 hover:bg-amber-300 text-black font-black uppercase text-xs tracking-wider transition cursor-pointer"
              >
                Hire AI Hunter from Galaxy Roster
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Dossier List (5 cols) */}
              <div className="lg:col-span-5 space-y-2.5 max-h-[650px] overflow-y-auto pr-1">
                {privateIntelDossiers.map((dossier) => {
                  const isSelected = selectedIntelDossier?.id === dossier.id || (!selectedIntelDossier && privateIntelDossiers[0]?.id === dossier.id);
                  return (
                    <div
                      key={dossier.id}
                      onClick={() => { setSelectedIntelDossier(dossier); playTerminalSfx('click'); }}
                      className={`p-3.5 rounded-xl border transition cursor-pointer font-mono space-y-2 ${
                        isSelected 
                          ? 'bg-amber-950/40 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]' 
                          : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg overflow-hidden border border-amber-500/40 shrink-0">
                            <img
                              src={dossier.agentAvatar || undefined}
                              alt={dossier.agentName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="text-xs font-black text-white uppercase tracking-wider">{dossier.targetName}</div>
                            <div className="text-[10px] text-amber-400 font-bold">Investigated by {dossier.agentName}</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 text-[9px] font-bold uppercase">
                          {dossier.stealthStatus || 'Visual Lock'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 text-[10px] bg-slate-900/90 p-2 rounded border border-slate-800">
                        <div><span className="text-slate-500">Location:</span> <strong className="text-white">{dossier.targetLocation}</strong></div>
                        <div><span className="text-slate-500">Grid:</span> <strong className="text-amber-300">{dossier.targetCoordinates}</strong></div>
                      </div>

                      <div className="text-[10px] text-slate-400 truncate">
                        {dossier.intelReport}
                      </div>

                      <div className="flex items-center justify-between text-[9px] text-slate-500 pt-1 border-t border-slate-800/80">
                        <span>{new Date(dossier.timestamp).toLocaleDateString()} {new Date(dossier.timestamp).toLocaleTimeString()}</span>
                        <span className="text-amber-400/80 font-bold">Inspect Full Dossier &rarr;</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dossier Detail View (7 cols) */}
              <div className="lg:col-span-7">
                {(() => {
                  const activeDossier = selectedIntelDossier || privateIntelDossiers[0];
                  if (!activeDossier) return null;

                  return (
                    <div className="glass-panel p-4 md:p-6 border-2 border-amber-500/50 rounded-xl space-y-4 font-mono bg-slate-950/90 shadow-2xl">
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3 border-b border-amber-500/30 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-lg bg-amber-500/20 border border-amber-500/60 text-amber-400">
                            <Crosshair size={22} />
                          </div>
                          <div>
                            <div className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">CONFIDENTIAL DOSSIER</div>
                            <h3 className="text-lg font-black text-white uppercase">{activeDossier.targetName}</h3>
                            <div className="text-[11px] text-slate-400">
                              Investigating Agent: <strong className="text-slate-200">{activeDossier.agentName}</strong> ({activeDossier.agentTitle || 'Guild Operative'})
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={async () => {
                            if (!window.confirm("Archive and purge this intel report from your datapad?")) return;
                            try {
                              if (activeDossier.id) {
                                await deleteDoc(doc(db, 'bounty_intel_posts', activeDossier.id));
                                setSelectedIntelDossier(null);
                                playTerminalSfx('confirm');
                              }
                            } catch (e) {
                              console.error("Purge error:", e);
                            }
                          }}
                          className="px-2.5 py-1 rounded bg-red-950/50 hover:bg-red-900 border border-red-500/40 text-red-300 text-[10px] uppercase font-bold transition cursor-pointer"
                        >
                          Purge File
                        </button>
                      </div>

                      {/* Tactical Grid Info */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                          <div className="text-[9px] uppercase text-slate-500 font-bold">Confirmed Planet</div>
                          <div className="text-xs font-black text-amber-300">{activeDossier.targetLocation}</div>
                        </div>
                        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                          <div className="text-[9px] uppercase text-slate-500 font-bold">Coordinates</div>
                          <div className="text-xs font-black text-cyan-300">{activeDossier.targetCoordinates}</div>
                        </div>
                        <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                          <div className="text-[9px] uppercase text-slate-500 font-bold">Vessel / Transport</div>
                          <div className="text-xs font-black text-emerald-300 truncate">{activeDossier.targetShip}</div>
                        </div>
                      </div>

                      {/* Current Activity & Stealth */}
                      <div className="p-3 rounded bg-amber-950/30 border border-amber-500/40 space-y-1">
                        <div className="text-[10px] uppercase text-amber-400 font-bold">Current Target Behavior & Activity:</div>
                        <p className="text-xs text-slate-200 leading-relaxed">{activeDossier.targetActivity}</p>
                      </div>

                      {/* Interrogation Steps and Clues */}
                      {activeDossier.interrogationLogs && activeDossier.interrogationLogs.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
                            <Activity size={12} className="text-amber-400" />
                            Multi-Sector Reconnaissance Trail ({activeDossier.interrogationLogs.length} Sector Jumps):
                          </div>

                          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                            {activeDossier.interrogationLogs.map((step: any, idx: number) => (
                              <div key={idx} className="p-2.5 rounded bg-black/60 border border-slate-800 space-y-1 text-xs">
                                <div className="flex items-center justify-between text-[10px] font-bold text-amber-300">
                                  <span>Sector Jump #{idx + 1}: {step.planet}</span>
                                  <span className="text-slate-500">{step.interrogation?.npcRole || 'Informant'}</span>
                                </div>
                                <p className="text-slate-300 text-[11px]">{step.action}</p>
                                {step.interrogation && (
                                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800/80 text-[10px] space-y-0.5">
                                    <div><strong className="text-amber-200">Questioned {step.interrogation.npcName}:</strong> <span className="italic">"{step.interrogation.question}"</span></div>
                                    <div className="text-emerald-300"><strong className="text-emerald-400">Intel Extracted:</strong> {step.interrogation.clueRevealed}</div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Hunter Transmission */}
                      {activeDossier.hunterTransmission && (
                        <div className="p-3 rounded bg-indigo-950/40 border border-indigo-500/40 space-y-1">
                          <div className="text-[10px] uppercase text-indigo-300 font-bold flex items-center gap-1.5">
                            <Radio size={12} /> Direct Transmission from {activeDossier.agentName}:
                          </div>
                          <p className="text-xs text-indigo-100 italic leading-relaxed">
                            "{activeDossier.hunterTransmission}"
                          </p>
                        </div>
                      )}

                      {/* Recommended Tactical Action & Navigation Link */}
                      <div className="p-3 rounded bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div>
                          <div className="text-[9px] uppercase text-slate-500 font-bold">Recommended Tactical Action:</div>
                          <div className="text-xs text-amber-300 font-bold">{activeDossier.recommendedAction}</div>
                        </div>
                        <Link
                          to={`/navicomputer?destination=${encodeURIComponent(activeDossier.targetLocation)}`}
                          className="px-3.5 py-1.5 rounded bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/80 text-black font-black uppercase text-[11px] tracking-wider transition flex items-center gap-1.5 shrink-0"
                        >
                          <Compass size={13} /> Plot Hyperlane Intercept
                        </Link>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Telemetry Feed Tab */}
      {activeTab === 'telemetry' && (
        <div className="glass-panel p-4 md:p-6 border border-[var(--color-border)] rounded-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                <Activity size={18} className="text-[var(--color-primary)]" />
                Galactic AI Telemetry & Action Logs
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Real-time record of autonomous AI movements, ship acquisitions, underworld contracts, and mission reports.
              </p>
            </div>
            <button
              onClick={triggerGalaxyPulse}
              disabled={isSimulatingPulse}
              className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={12} className={isSimulatingPulse ? "animate-spin" : ""} /> Refresh Feed
            </button>
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1 font-mono">
            {telemetryLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No telemetry actions recorded yet. Simulate a galaxy pulse to populate live actions!
              </div>
            ) : (
              telemetryLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 flex items-start gap-3 hover:border-slate-700 transition"
                >
                  <div className="w-8 h-8 rounded-lg overflow-hidden border border-slate-700 shrink-0 mt-0.5">
                    <img
                      src={log.agentAvatar || undefined}
                      alt={log.agentName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{log.agentName}</span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString()} • {log.planet}
                      </span>
                    </div>

                    <p className="text-slate-300 text-[11px]">{log.summary}</p>

                    {log.transmissionSnippet && (
                      <div className="p-2 rounded bg-slate-900 border border-slate-800/60 text-[10px] text-indigo-300 italic">
                        "{log.transmissionSnippet}"
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Order Dispatch Modal */}
      <AnimatePresence>
        {showOrderModal && selectedAgent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl max-h-[90vh] bg-slate-950 border-2 border-[var(--color-primary)]/80 rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden font-mono my-auto text-slate-200"
            >
              {/* Header */}
              <div className="bg-slate-900 border-b border-slate-800 p-3.5 sm:p-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/40 text-[var(--color-primary)]">
                    <Crosshair size={18} />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-black uppercase text-white tracking-wider truncate max-w-[280px] sm:max-w-md">
                      Dispatch Mission Order // {selectedAgent.name}
                    </h3>
                    <div className="text-[10px] text-slate-400">
                      Operative Status: <span className="text-emerald-400 capitalize">{selectedAgent.status.replace(/_/g, ' ')}</span> • {selectedAgent.currentPlanet}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form & Scrollable Content Container */}
              <form onSubmit={handleDispatchOrder} className="flex-1 flex flex-col min-h-0 overflow-hidden">
                <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 text-xs">
                  
                  {/* Order Type Selection */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Directive Type
                    </label>
                    <select
                      value={orderType}
                      onChange={(e) => setOrderType(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white font-mono focus:outline-none focus:border-[var(--color-primary)] cursor-pointer"
                    >
                      <option value="track_target">🎯 Track & Locate Target (Follow, find, and report in comms)</option>
                      <option value="buy_ship">🚀 Acquire / Upgrade Starship at Orbital Shipyard</option>
                      <option value="smuggle_cargo">📦 Run High-Risk Smuggling Route across Hyperlanes</option>
                      <option value="slice_terminal">💻 Infiltrate & Slice Planetary Data Relay</option>
                      <option value="send_dm">📡 Transmit Encrypted Direct Holo-Message to Target</option>
                      <option value="send_stronghold_invite">🏰 Dispatch Stronghold / Estate Invitation</option>
                      <option value="patrol_sector">🛡️ Patrol Sector & Establish Syndicate Dominance</option>
                      <option value="custom">⚡ Custom Dynamic Directive</option>
                    </select>
                  </div>

                  {/* Target Name (if tracking, DM, invite) */}
                  {(orderType === 'track_target' || orderType === 'send_dm' || orderType === 'send_stronghold_invite') && (
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Target Character / Person of Interest
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Archon Magnus, Valen Korr, Imperial Commander, Sense..."
                        value={orderTargetName}
                        onChange={(e) => setOrderTargetName(e.target.value)}
                        required
                        className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white font-mono focus:outline-none focus:border-[var(--color-primary)]"
                      />
                    </div>
                  )}

                  {/* Sector / Planet Selection or Unknown Scouting */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400">
                        Destination / Sector Coordinates
                      </label>
                      {orderType === 'track_target' && (
                        <label className="flex items-center gap-1.5 cursor-pointer text-[10px] text-amber-400 font-bold">
                          <input
                            type="checkbox"
                            checked={isUnknownDestination}
                            onChange={(e) => {
                              setIsUnknownDestination(e.target.checked);
                              if (e.target.checked) setOrderTargetLocation('UNKNOWN_SEARCH');
                              else setOrderTargetLocation(GALAXY_PLANETS[0]);
                            }}
                            className="accent-amber-500 rounded cursor-pointer"
                          />
                          Target Location Unknown (AI Autonomous Investigation)
                        </label>
                      )}
                    </div>

                    {isUnknownDestination && orderType === 'track_target' ? (
                      <div className="p-3 rounded bg-amber-950/30 border border-amber-500/40 text-[11px] text-amber-300 flex items-start gap-2.5">
                        <Search size={16} className="text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block text-amber-200">Autonomous Galactic Investigation Protocol Enabled</span>
                          The AI bounty hunter will jump between star systems, enter local cantinas, broadcast queries in public channels, interrogate local AI NPCs (dockmasters, bartenders, underworld slicers), extract breadcrumb clues, triangulate coordinates, and deliver an encrypted intel dossier to your datapad.
                        </div>
                      </div>
                    ) : (
                      <select
                        value={orderTargetLocation}
                        onChange={(e) => {
                          setOrderTargetLocation(e.target.value);
                          setIsUnknownDestination(false);
                        }}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white font-mono focus:outline-none focus:border-[var(--color-primary)] cursor-pointer"
                      >
                        {GALAXY_PLANETS.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Directive Details */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Specific Tactical Instructions & Parameters
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Provide specific instructions (e.g. 'Find target near spaceport cantina, confirm their weapons, and send Holo-comms with coordinates without alerting their escorts')..."
                      value={orderDetails}
                      onChange={(e) => setOrderDetails(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white font-mono focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>

                  {/* Investigation Deep Log (if multi-step search occurred) */}
                  {investigationData && investigationData.investigationSteps && (
                    <div className="p-3 sm:p-4 rounded-lg bg-amber-950/40 border border-amber-500/50 space-y-3 text-xs shadow-inner animate-in fade-in duration-300">
                      <div className="flex items-center justify-between text-amber-400 font-bold uppercase text-[10px] sm:text-xs border-b border-amber-500/30 pb-2">
                        <span className="flex items-center gap-1.5">
                          <Crosshair size={14} /> Autonomous Hunter Reconnaissance Dossier
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 text-[10px] font-bold">
                          {investigationData.stealthStatus || 'DIRECT VISUAL LOCK'}
                        </span>
                      </div>

                      {/* Multi-Step Trail */}
                      <div className="space-y-2">
                        {investigationData.investigationSteps.map((s: any, idx: number) => (
                          <div key={idx} className="p-2.5 rounded bg-black/60 border border-amber-500/30 space-y-1.5">
                            <div className="flex items-center justify-between text-[10px] text-amber-300 font-bold">
                              <span className="flex items-center gap-1.5">
                                <span className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-[9px]">
                                  {s.step || idx + 1}
                                </span>
                                Sector Jump: {s.planet}
                              </span>
                              <span className="text-slate-400 uppercase text-[9px]">{s.interrogation?.npcRole || 'Informant'}</span>
                            </div>
                            <p className="text-slate-300 text-[11px] leading-relaxed">{s.action}</p>
                            {s.interrogation && (
                              <div className="text-[10px] space-y-1 pt-1.5 text-slate-300 border-t border-slate-800/80 bg-slate-950/40 p-2 rounded">
                                <div><strong className="text-amber-200">Inquiry with {s.interrogation.npcName}:</strong> <span className="italic">"{s.interrogation.question}"</span></div>
                                <div className="text-emerald-300"><strong className="text-emerald-400">Clue Gathered:</strong> {s.interrogation.clueRevealed}</div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Confirmed Final Target Location */}
                      <div className="p-3 rounded bg-slate-900/95 border-2 border-emerald-500/60 text-xs space-y-1.5">
                        <div className="text-emerald-400 font-bold text-[10px] sm:text-xs flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2 size={13} className="text-emerald-400" />
                            FINAL TARGET LOCATION CONFIRMED
                          </span>
                          <span className="text-amber-400 font-mono">{investigationData.coordinates}</span>
                        </div>
                        <div className="text-slate-100 font-medium">
                          Target spotted at <strong className="text-white underline decoration-emerald-500">{investigationData.finalLocation}</strong> aboard <strong className="text-cyan-300">{investigationData.spottedShip}</strong>.
                        </div>
                        <div className="text-[10px] text-slate-400 italic pt-0.5 border-t border-slate-800">
                          Current Activity: {investigationData.targetActivity}
                        </div>
                      </div>

                      {/* Transmission Message from Hunter */}
                      {investigationData.hunterTransmission && (
                        <div className="p-2.5 rounded bg-black/70 border border-slate-800 text-[11px] text-indigo-300 space-y-1">
                          <div className="text-[9px] uppercase tracking-wider text-indigo-400 font-bold flex items-center gap-1">
                            <Radio size={11} /> Encrypted Transmission from {selectedAgent.name}:
                          </div>
                          <p className="italic leading-relaxed">"{investigationData.hunterTransmission}"</p>
                        </div>
                      )}

                      {/* Recommended Tactical Action */}
                      {investigationData.recommendedAction && (
                        <div className="text-[10px] text-amber-300 flex items-center justify-between bg-amber-950/20 px-2 py-1 rounded border border-amber-900/40">
                          <span>Recommended Tactical Action:</span>
                          <strong className="text-amber-400">{investigationData.recommendedAction}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Standard Outcome Display (if generated) */}
                  {lastOrderOutcome && !investigationData && (
                    <div className="p-3 sm:p-4 rounded-lg bg-emerald-950/50 border border-emerald-500/50 space-y-2 text-xs animate-in fade-in duration-300">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase text-[10px] sm:text-xs">
                        <CheckCircle2 size={14} /> Mission Execution Completed!
                      </div>
                      <p className="text-slate-200 text-[11px] leading-relaxed">{lastOrderOutcome.outcomeReport}</p>
                      
                      {lastOrderOutcome.transmissionMessage && (
                        <div className="p-2.5 rounded bg-slate-900/90 border border-slate-800 text-indigo-300 italic text-[10px]">
                          "{lastOrderOutcome.transmissionMessage}"
                        </div>
                      )}

                      <div className="flex flex-wrap gap-3 text-[10px] text-slate-400 pt-1.5 border-t border-emerald-900/60">
                        <span>Reward: <strong className="text-amber-300">+{lastOrderOutcome.creditsEarned} cr</strong></span>
                        <span>XP: <strong className="text-cyan-300">+{lastOrderOutcome.xpEarned} XP</strong></span>
                        <span>New Location: <strong className="text-white">{lastOrderOutcome.newLocation}</strong></span>
                      </div>
                    </div>
                  )}

                </div>

                {/* Sticky Modal Actions Footer */}
                <div className="sticky bottom-0 bg-slate-950/95 backdrop-blur-sm p-3 sm:p-4 border-t border-slate-800 flex items-center justify-between shrink-0 z-10">
                  <div className="text-[10px] text-slate-400 hidden sm:block">
                    {investigationData ? "Investigation dossier complete. Ready for next order." : "Select directive parameters and transmit order to agent."}
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <button
                      type="button"
                      onClick={() => setShowOrderModal(false)}
                      className="px-3.5 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={isDispatchingOrder}
                      className="px-5 py-2 rounded bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/80 text-black font-black uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-lg transition-all"
                    >
                      <Send size={13} className={isDispatchingOrder ? "animate-pulse" : ""} />
                      {isDispatchingOrder ? "Transmitting & Executing..." : "Transmit Order"}
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* In-Character Hail & Comms Dialogue Modal */}
      <AnimatePresence>
        {hailAgentTarget && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-slate-950 border-2 border-red-500/50 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-mono"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-red-950/80 via-slate-900 to-slate-950 p-4 border-b border-red-500/40 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl overflow-hidden border border-red-500/50 shrink-0">
                    <img src={(hailAgentTarget.avatar) || undefined} alt={hailAgentTarget.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white uppercase">{hailAgentTarget.name}</span>
                      <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-red-950 border border-red-500/40 text-red-400 uppercase">
                        {hailAgentTarget.faction}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                      <Radio size={10} className="text-emerald-400 animate-pulse" />
                      Live Subspace Comms Frequency • {hailAgentTarget.currentPlanet} Orbit
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setHailAgentTarget(null)}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Chat Dialogue Transcript */}
              <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[420px] bg-slate-950/60">
                {hailConversationHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2.5 ${msg.isAI ? 'justify-start' : 'justify-end'}`}
                  >
                    {msg.isAI && (
                      <div className="w-7 h-7 rounded-full overflow-hidden border border-red-500/40 shrink-0 mt-0.5">
                        <img src={(msg.avatar || hailAgentTarget.avatar) || undefined} alt="Agent" className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div
                      className={`p-3 rounded-xl max-w-[82%] text-xs space-y-1 ${
                        msg.isAI
                          ? 'bg-slate-900/90 border border-red-500/30 text-slate-200 shadow-md'
                          : 'bg-[var(--color-primary)] text-black font-medium border border-cyan-400 shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px] font-bold opacity-75 mb-0.5">
                        <span>{msg.sender}</span>
                        <span>{msg.isAI ? 'Encrypted Signal' : 'Your Transmission'}</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>

                    {!msg.isAI && (
                      <div className="w-7 h-7 rounded-full overflow-hidden border border-cyan-500 shrink-0 mt-0.5">
                        <img src={(msg.avatar || activeCharacter?.imageUrl) || undefined} alt="Player" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                ))}

                {isSendingHail && (
                  <div className="flex items-center gap-2 text-xs text-red-400 p-2 animate-pulse">
                    <Radio size={12} className="animate-spin" />
                    <span>{hailAgentTarget.name} is formulating response...</span>
                  </div>
                )}
              </div>

              {/* Message Input Bar */}
              <form
                onSubmit={handleSendHail}
                className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  placeholder={`Transmit message or command to ${hailAgentTarget.name}...`}
                  value={hailMessageInput}
                  onChange={(e) => setHailMessageInput(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500"
                />
                <button
                  type="submit"
                  disabled={isSendingHail || !hailMessageInput.trim()}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black uppercase text-xs tracking-wider transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow"
                >
                  <Send size={12} /> Send
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
