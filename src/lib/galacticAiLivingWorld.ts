import { getDb } from './firebase';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { HoloNetNewsItem, CantinaMessage, CantinaRumor } from '../types';
import { playTerminalSfx } from './terminalAudio';

export interface BreakingNewsParams {
  eventCategory: 'heist' | 'bounty' | 'raid' | 'economy' | 'fleet' | 'milestone';
  characterName: string;
  characterFaction: string;
  location: string;
  details: string;
  creditsAmount?: number;
  targetName?: string;
}

/**
 * Generates an AI-penned breaking news bulletin and broadcasts it across the galaxy
 * via Firestore 'holonet_news' and cantina comms.
 */
export async function broadcastHoloNetBreakingNews(params: BreakingNewsParams): Promise<HoloNetNewsItem | null> {
  const db = getDb();
  try {
    const res = await fetch('/api/ai/generate-breaking-news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    if (!res.ok) throw new Error('Failed to generate breaking news');
    const newsData = await res.json();

    const newsItem: HoloNetNewsItem = {
      headline: newsData.headline || `BREAKING: EVENT REPORTED IN ${params.location.toUpperCase()}`,
      content: newsData.content || params.details,
      reporterName: newsData.reporterName || 'StarNet Dispatcher',
      reporterSource: newsData.reporterSource || 'Aethelgard Prime Daily Holo',
      category: newsData.category || params.eventCategory,
      sector: newsData.sector || params.location,
      importance: newsData.importance || 'flash_urgent',
      relatedCharacterName: params.characterName,
      relatedAction: params.details,
      createdAt: Date.now(),
      audioDispatchSnippet: newsData.audioDispatchSnippet
    };

    // 1. Write to persistent holonet_news Firestore collection
    await addDoc(collection(db, 'holonet_news'), newsItem);

    // 2. Broadcast breaking HoloNet Radio ping to live Cantina Chatter
    await addDoc(collection(db, 'cantina_messages'), {
      userId: 'system-ai',
      characterId: 'holonet_radio_anchor',
      senderName: `[StarNet Flash // ${newsItem.reporterSource}]`,
      senderRole: 'News Anchor',
      senderAvatar: '',
      senderFaction: 'Galactic Media',
      targetEntity: '@Public Room',
      text: `🚨 *FLASH NEWS BROADCAST* 🚨 "${newsItem.headline}" — ${newsItem.content} (Correspondent: ${newsItem.reporterName})`,
      type: 'action',
      createdAt: Date.now()
    });

    // Play alert sound if audio context available
    playTerminalSfx('reward');

    return newsItem;
  } catch (err) {
    console.error('Error broadcasting StarNet breaking news:', err);
    return null;
  }
}

/**
 * Spawns spontaneous, atmospheric ambient chatter among NPCs and patrons in the Cantina
 */
export async function triggerCantinaAmbientLife(characterName: string = 'Commander', location: string = 'Solara Dune Cantina'): Promise<boolean> {
  const db = getDb();
  try {
    const res = await fetch('/api/ai/ambient-galaxy-chatter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channelType: 'cantina',
        location,
        recentContext: `Spacers and patrons enjoying drinks and discussing sector events`,
        characterPresentName: characterName
      })
    });

    if (!res.ok) return false;
    const data = await res.json();

    if (Array.isArray(data.messages)) {
      for (let i = 0; i < data.messages.length; i++) {
        const msg = data.messages[i];
        await addDoc(collection(db, 'cantina_messages'), {
          userId: 'system-ai',
          characterId: `npc_ambient_${i}_${Date.now()}`,
          senderName: msg.senderName || 'Cantina Patron',
          senderRole: msg.senderRole || 'Patron',
          senderAvatar: msg.senderAvatar || '',
          senderFaction: msg.senderFaction || 'Independent',
          targetEntity: msg.targetEntity || '@Public Room',
          text: msg.text,
          type: msg.type || 'chat',
          createdAt: Date.now() - ((data.messages.length - i) * 1500)
        });
      }
      return true;
    }
    return false;
  } catch (e) {
    console.error('Error triggering ambient cantina life:', e);
    return false;
  }
}

/**
 * Spawns spontaneous roleplay comms for a given planetary channel
 */
export async function triggerPlanetaryAmbientComms(planet: string, characterName: string = 'Traveler'): Promise<boolean> {
  const db = getDb();
  try {
    const locId = planet.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const res = await fetch('/api/ai/ambient-galaxy-chatter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channelType: 'planetary_roleplay',
        location: `${planet} Spaceport & Environs`,
        recentContext: `Local planetary traffic, defense patrols, and denizen interactions`,
        characterPresentName: characterName
      })
    });

    if (!res.ok) return false;
    const data = await res.json();

    if (Array.isArray(data.messages)) {
      for (let i = 0; i < data.messages.length; i++) {
        const msg = data.messages[i];
        await addDoc(collection(db, 'roleplay_messages'), {
          locationId: locId,
          userId: 'system-ai',
          characterId: `npc_planet_${locId}_${i}`,
          characterName: msg.senderName || `${planet} Local`,
          characterFaction: msg.senderFaction || `${planet} Resident`,
          characterImageUrl: msg.senderAvatar || '',
          text: msg.text,
          type: 'standard',
          createdAt: Date.now() - ((data.messages.length - i) * 2000)
        });
      }
      return true;
    }
    return false;
  } catch (e) {
    console.error('Error triggering planetary comms:', e);
    return false;
  }
}

/**
 * Fetches dynamic rumors from the Cantina Rumor Mill
 */
export async function fetchDynamicCantinaRumors(planet: string, characterName: string, tier: 'common' | 'rare' | 'legendary'): Promise<CantinaRumor[]> {
  try {
    const res = await fetch('/api/ai/cantina-rumor-mill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planet,
        playerCharName: characterName,
        requestTier: tier,
        recentPlayerActivity: `Visiting cantinas across ${planet} and surrounding sectors`
      })
    });

    if (!res.ok) return [];
    const data = await res.json();
    return (data.rumors || []).map((r: any) => ({
      id: r.id || `rumor_${Date.now()}_${Math.random()}`,
      topic: r.topic || 'Galactic Rumor',
      rumorText: r.rumorText || 'Strange movements spotted in the deep rim.',
      sourceNpc: r.sourceNpc || 'Spacer',
      locationSector: r.locationSector || planet,
      type: r.type || 'player_exploit',
      rarity: r.rarity || tier,
      bountyCreditsReward: r.bountyCreditsReward || 2500,
      timestamp: Date.now()
    }));
  } catch (e) {
    console.error('Error fetching cantina rumors:', e);
    return [];
  }
}
