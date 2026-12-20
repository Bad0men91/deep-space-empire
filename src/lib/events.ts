export const GALACTIC_EVENTS = [
  { id: 'kessel_bust', title: 'Vortex Maw Spice Bust', description: 'The Empire has cracked down on the Rift Run. Spice prices have crashed galaxy-wide.', effect: 'spice_crash' },
  { id: 'mandalorian_uprising', title: 'Valkyrian Uprising', description: 'Tensions on Valdris have caused Valdrium prices to skyrocket.', effect: 'beskar_boom' },
  { id: 'hutt_tax', title: 'Vossian Tax Loophole', description: 'The Cartel is feeling generous (or distracted). Smuggling and syndicate operations are slightly less risky today.', effect: 'hutt_buff' },
  { id: 'imperial_crackdown', title: 'Imperial Crackdown', description: 'Increased Imperial patrols in the Outer Rim. Smuggling illegal goods is highly dangerous right now.', effect: 'imperial_heat' },
  { id: 'kyber_shortage', title: 'Starcore Shortage', description: 'A mining disaster on Glacier Core has caused Starcore Crystal prices to hit an all-time high.', effect: 'kyber_boom' },
  { id: 'peace', title: 'Galactic Peace (For Now)', description: 'Quiet across the sectors. Markets are stable.', effect: 'none' },
  { id: 'rebel_raid', title: 'Rebel Raid on Forge-Ring', description: 'Rebel forces have disrupted supply lines at Forge-Ring Drive Yards. Imperial Schematics are cheaper as stolen copies flood the market.', effect: 'imperial_crash' }
];

export const getCurrentGalacticEvent = () => {
  const date = new Date();
  // Change event every day based on date
  const seed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const index = seed % GALACTIC_EVENTS.length;
  return GALACTIC_EVENTS[index];
};
