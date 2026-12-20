const fs = require('fs');

let updates = fs.readFileSync('src/data/appUpdates.ts', 'utf8');

// The file exports `export const APP_UPDATES_DATA: AppRelease[] = [`
// We can insert our new update at the beginning of that array.
const insertPos = updates.indexOf('export const APP_UPDATES_DATA: AppRelease[] = [') + 'export const APP_UPDATES_DATA: AppRelease[] = ['.length;

const newUpdate = `
  {
    version: '1.4.1',
    build: 'BUILD-992-ECHO',
    date: '2026-08-24',
    title: 'Zero-Cost Optimization Mode',
    summary: 'Optimized the backend for zero-cost API operations by disabling background AI wandering algorithms and swapping expensive AI image generation for lightweight standard visuals.',
    category: 'system',
    highlightBadges: ['API Optimization', 'Zero Cost Mode', 'Background Processes Disabled'],
    changes: [
      {
        type: 'removed',
        title: 'Disabled AI Image Generation',
        description: 'Swapped costly AI item and hangar image generation calls with standard static placeholders, saving large amounts of API billing credits.',
        module: 'System/API'
      },
      {
        type: 'removed',
        title: 'Disabled Wandering Autonomous AI',
        description: 'Disabled the background ticking and planetary roaming intervals for NPC characters that were causing massive background API usage.',
        module: 'System/LivingWorld'
      },
      {
        type: 'optimized',
        title: 'Removed Ambient Polling',
        description: 'Disabled polling for cantina chatter and wild fauna encounters to completely freeze API consumption when not actively roleplaying.',
        module: 'Cantina/Chat'
      }
    ]
  },`;

updates = updates.slice(0, insertPos) + newUpdate + updates.slice(insertPos);

// we also need to update CURRENT_APP_VERSION
updates = updates.replace(/export const CURRENT_APP_VERSION = '.*?';/, "export const CURRENT_APP_VERSION = '1.4.1';");
updates = updates.replace(/export const CURRENT_BUILD_STRING = '.*?';/, "export const CURRENT_BUILD_STRING = 'BUILD-992-ECHO';");

fs.writeFileSync('src/data/appUpdates.ts', updates);
