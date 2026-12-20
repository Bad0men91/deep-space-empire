import { CompanionLoyaltyQuest } from '../types';

export const COMPANION_LOYALTY_QUESTS: CompanionLoyaltyQuest[] = [
  {
    id: 'quest-hk47',
    companionId: 'comp-hk47',
    companionName: 'HK-47',
    companionAvatar: '',
    questTitle: 'Protocol Termination Protocol: The Lost Assassin Protocols',
    summary: 'HK-47 has detected encrypted beacon signals from his original assassin manufacture facility on a derelict foundry in deep space.',
    currentStage: 1,
    totalStages: 3,
    rewardPerkName: 'Meatbag Annihilation Matrix',
    rewardPerkDescription: '+25% Critical strike multiplier in combat and +15% facility defense against hostile incursions.',
    isCompleted: false,
    stages: [
      {
        stageNumber: 1,
        title: 'Decoding the Sub-Light Signal',
        planetLocation: 'Neon Spire',
        narrativeText: 'HK-47 approaches you with glowing red photoreceptors. "Query: Master, my sub-processors have intercepted an encrypted assassination directive dating back three hundred cycles. It points toward a hidden Czerka weapons bunker in the Under-Levels. Shall we slaughter the current occupants and retrieve my lost core modules?"',
        choices: [
          {
            id: 'hk-1-dark',
            text: '"Wipe out the scavengers completely and take everything, HK."',
            alignment: 'Dark',
            affinityGain: 25,
            rewardCredits: 5000,
            consequenceText: 'HK-47 emits a satisfied electronic hum: "Joyous Exclamation: Truly, you understand the art of efficient extermination, Master!" Core assassin memory recovered.'
          },
          {
            id: 'hk-1-light',
            text: '"Slice their data banks silently. There is no need for unnecessary bloodshed."',
            alignment: 'Light',
            affinityGain: -5,
            rewardCredits: 3000,
            consequenceText: 'HK-47 sighs mechanically: "Disappointed Statement: Pacifism is such an inefficient waste of ammunition, Master. But data retrieved."'
          },
          {
            id: 'hk-1-pragmatic',
            text: '"Bribe the guard synth-units to download the schema without alerting the local bosses."',
            alignment: 'Pragmatic',
            affinityGain: 15,
            rewardCredits: 4000,
            consequenceText: 'HK-47 tilts his chassis: "Practical Observation: A cost-effective solution, Master. The sub-routines are ours."'
          }
        ]
      },
      {
        stageNumber: 2,
        title: 'The Derelict Czerka Foundry',
        planetLocation: 'Forge-Ring',
        narrativeText: 'Inside the floating orbital station, automated defense turrets lock onto your squad. A corrupted HK-50 model taunts HK-47 over the intercom: "Mockery: You are obsolete, precursor unit!" HK-47 turns to you for tactical orders.',
        choices: [
          {
            id: 'hk-2-dark',
            text: '"Overcharge their reactor and burn the entire complex with HK-50 inside."',
            alignment: 'Dark',
            affinityGain: 30,
            rewardCredits: 8000,
            consequenceText: 'HK-47 fires a plasma charge into the cooling conduits: "Ecstatic Declaration: Oh, the glorious flames of obsolete unit combustion!"'
          },
          {
            id: 'hk-2-pragmatic',
            text: '"Hack the foundry mainframe to repurpose the combat synth-units for our commercial security."',
            alignment: 'Pragmatic',
            affinityGain: 20,
            rewardCredits: 10000,
            consequenceText: 'HK-47 overrides the command bus: "Pragmatic Assessment: We have acquired twelve automated sentry drones for our commercial holdings."'
          }
        ]
      },
      {
        stageNumber: 3,
        title: 'Master-Assassin Core Realignment',
        planetLocation: 'Aethelgard Prime',
        narrativeText: 'HK-47 installs the restored core protocols into his central matrix. His voice frequency deepens into pure lethal precision. "Master, my full assassination potential is unlocked. What is your final decree regarding our target priority list?"',
        choices: [
          {
            id: 'hk-3-finish',
            text: '"You are my personal bodyguard and commander. Together we will conquer the underworld."',
            alignment: 'Dark',
            affinityGain: 35,
            rewardCredits: 15000,
            consequenceText: 'HK-47 bows with sinister mechanical grace: "Affirmative: It will be an absolute pleasure eliminating your enemies, Master."'
          }
        ]
      }
    ]
  },
  {
    id: 'quest-vette',
    companionId: 'comp-vette',
    companionName: 'Vette',
    companionAvatar: '',
    questTitle: 'The Shadow of Kaeloria: The Stolen Relics of Clan Taa',
    summary: 'Vette seeks to recover ancestral Twi\'lek artifacts plundered by a corrupt Imperial Moff and return them to her people.',
    currentStage: 1,
    totalStages: 3,
    rewardPerkName: 'Slicer\'s Fortune & Smuggler\'s Luck',
    rewardPerkDescription: '+30% GTN & Trade profit margins and +20% Slicing success chance.',
    isCompleted: false,
    stages: [
      {
        stageNumber: 1,
        title: 'The Auction at Cloud City',
        planetLocation: 'Aeros Cloud',
        narrativeText: 'Vette nudges your arm inside the glittering Aeros Cloud ballroom. "Look over there—that arrogant Moff is flaunting the ancient Singing Stones of Kaeloria as table centerpieces! We have to get them back before the private auction ends."',
        choices: [
          {
            id: 'vette-1-light',
            text: '"I will outbid everyone legally and gift the stones back to the Twi\'lek people."',
            alignment: 'Light',
            affinityGain: 30,
            rewardCredits: 0,
            consequenceText: 'Vette smiles warmly, her eyes shining: "You would really spend your own credits for my people? You are truly one of a kind."'
          },
          {
            id: 'vette-1-pragmatic',
            text: '"Create a distraction and slice the vault security lock. We steal them back."',
            alignment: 'Pragmatic',
            affinityGain: 25,
            rewardCredits: 6000,
            consequenceText: 'Vette winks and pulls out her slicing kit: "Now that\'s my kind of plan! Meet me at the landing pad in ten minutes!"'
          },
          {
            id: 'vette-1-dark',
            text: '"Intimidate the Moff in the shadows and force him to surrender his entire vault."',
            alignment: 'Dark',
            affinityGain: 5,
            rewardCredits: 9000,
            consequenceText: 'Vette looks slightly uneasy at the violence, but pockets the recovered gems nonetheless.'
          }
        ]
      },
      {
        stageNumber: 2,
        title: 'The Smuggler Hyperlane Escape',
        planetLocation: 'Solara Dune',
        narrativeText: 'Imperial interceptors give chase as you slip past the blockade into the Outer Rim. Vette guides the navicomputer through an asteroid corridor.',
        choices: [
          {
            id: 'vette-2-fly',
            text: '"Divert all power to sub-light thrusters and execute a micro-jump!"',
            alignment: 'Pragmatic',
            affinityGain: 20,
            rewardCredits: 4000,
            consequenceText: 'Your ship cleanly evades the sensor net and enters safe hyperspace.'
          }
        ]
      },
      {
        stageNumber: 3,
        title: 'Homecoming on Kaeloria',
        planetLocation: 'Valdris',
        narrativeText: 'At a secluded outpost, Vette delivers the sacred relics to the elder clan leaders. The elders offer a blessing of deep respect.',
        choices: [
          {
            id: 'vette-3-finish',
            text: '"You did wonderful work, Vette. You are free to choose your own destiny beside me."',
            alignment: 'Light',
            affinityGain: 35,
            rewardCredits: 12000,
            consequenceText: 'Vette embraces you: "Wherever we fly across the stars, I\'ve got your back, Captain."'
          }
        ]
      }
    ]
  },
  {
    id: 'quest-jaesa',
    companionId: 'comp-jaesa',
    companionName: 'Jaesa Willsaam',
    companionAvatar: '',
    questTitle: 'The Echo of True Intent: Sifting the Aether',
    summary: 'Jaesa struggles with the conflicting whispers of the Light and Dark sides of the Aether as rogue Obsidian Void Hunters hunt her down.',
    currentStage: 1,
    totalStages: 3,
    rewardPerkName: 'Force Resonance Aura',
    rewardPerkDescription: '+15 Aether Power and +25% companion affinity gain across all roleplay interactions.',
    isCompleted: false,
    stages: [
      {
        stageNumber: 1,
        title: 'The Whispers of Veyron Abyss',
        planetLocation: 'Veyron Abyss',
        narrativeText: 'In the tombs of the ancient Obsidian Lords, Jaesa falls to her knees, grasping her starblade. "I feel their thoughts... pure hatred mixed with centuries of fear. Master, how should I channel this energy?"',
        choices: [
          {
            id: 'jaesa-1-dark',
            text: '"Embrace the fury! The Dark Side gives you power over all who would oppress you."',
            alignment: 'Dark',
            affinityGain: 30,
            rewardCredits: 7000,
            consequenceText: 'Jaesa stands, red electricity dancing across her fingertips: "Yes... I feel the strength surging through my veins!"'
          },
          {
            id: 'jaesa-1-light',
            text: '"Center yourself. Observe the darkness without letting it master your spirit."',
            alignment: 'Light',
            affinityGain: 30,
            rewardCredits: 5000,
            consequenceText: 'Jaesa exhales smoothly, a serene aura calming the surrounding tomb.'
          }
        ]
      },
      {
        stageNumber: 2,
        title: 'The Void Hunter Ambush',
        planetLocation: 'Umbra Prime',
        narrativeText: 'Two rogue Void Hunters attempt to corner Jaesa at the rain-soaked temple ruins, claiming she is too dangerous to live.',
        choices: [
          {
            id: 'jaesa-2-combat',
            text: '"Draw weapons! We crush them together."',
            alignment: 'Pragmatic',
            affinityGain: 25,
            rewardCredits: 8000,
            consequenceText: 'Together with your companion, you defeat the Void Hunters, securing their ancient Obsidian chronocube.'
          }
        ]
      },
      {
        stageNumber: 3,
        title: 'The Balanced Blade',
        planetLocation: 'Origin Spire',
        narrativeText: 'Jaesa ignites her dual-phase starblade, glowing with refined intensity. "My purpose is clear. I will serve as your eyes in the Aether, piercing every deception."',
        choices: [
          {
            id: 'jaesa-3-finish',
            text: '"Stand with me as equal partners in reshaping the galaxy."',
            alignment: 'Pragmatic',
            affinityGain: 35,
            rewardCredits: 14000,
            consequenceText: 'Jaesa bows respectfully: "Always, Master. The Aether will bend to our will."'
          }
        ]
      }
    ]
  }
];
