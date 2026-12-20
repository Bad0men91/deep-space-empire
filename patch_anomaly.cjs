const fs = require('fs');
let content = fs.readFileSync('src/components/Navicomputer.tsx', 'utf8');

const target = `  const triggerHyperspaceAnomaly = () => {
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
          { id: 'cargo_bay', name: 'Cargo Bay Beta', explored: false, loot: 'Durasteel Plates x3' },
          { id: 'engineering', name: 'Reactor Core', explored: false, loot: 'Ionized Blaster Gas x2' }
        ]
      },
      {
        id: 'interdiction_1',
        type: 'Interdiction Gravity Well',
        title: 'Imperial Patrol Interdiction Minefield',
        description: 'Gravity well projectors pulled your starship out of hyperspace! An armed security Corvette demands inspection.',
        threatLevel: 'Dangerous',
        tributeDemand: 300
      },
      {
        id: 'distress_1',
        type: 'Distress Beacon',
        title: 'Escape Pod in Asteroid Belt',
        description: 'A damaged life pod from an ambushed trader is transmitting a weak distress signal among asteroid debris.',
        threatLevel: 'Low',
        salvageYield: {
          credits: 200,
          materials: { bacta_tank: 2 }
        }
      }
    ];

    const chosen = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
    setActiveAnomaly(chosen);
    playTerminalSfx('error');
  };`;

const replacement = `  const triggerHyperspaceAnomaly = () => {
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
          { id: 'cargo_bay', name: 'Cargo Bay Beta', explored: false, loot: 'Durasteel Plates x3' },
          { id: 'engineering', name: 'Reactor Core', explored: false, loot: 'Ionized Blaster Gas x2' }
        ]
      },
      {
        id: 'ambush_1',
        type: 'Pirate Ambush',
        title: 'Hutt Cartel Blockade',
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
  };`;

content = content.replace(target, replacement);
fs.writeFileSync('src/components/Navicomputer.tsx', content);
