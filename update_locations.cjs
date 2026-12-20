const fs = require('fs');
const fileContent = fs.readFileSync('src/lib/locations.ts', 'utf8');

// The file exports PLANETS
// I will just completely rewrite it with all 25 planets.
const planetsData = `
export const PLANETS = [
  { name: "Coruscant", locations: ["Jedi Temple Ruins", "Galactic Senate", "Underworld Level 1313", "Dex's Diner", "CoCo Town", "Executive District", "Spaceport", "Dark Order Palace", "The Works", "Outlander Club"] },
  { name: "Corellia", locations: ["Coronet City", "Blue Sector", "Treasure Ship Row", "Tyrena", "Corellian Engineering Corp", "Worker District", "Golden Beaches", "Smuggler's Run", "Government Plaza", "Shipyards"] },
  { name: "Mandalore", locations: ["Convention Center", "Droid Bar", "Kelita River", "Kyrimorut", "Prison", "Royal Palace", "Shipyard", "Vasur Farm", "Keldabe", "Mandalorian Academy"] },
  { name: "Nar Shaddaa", locations: ["Promenade", "Refugee Sector", "Corellian Sector", "Duros Sector", "Red Light Sector", "Hutt Palaces", "Undercity", "Cantina Row", "Bounty Hunter Guild", "Smuggler's Spaceport"] },
  { name: "Bespin", locations: ["Cloud City Plaza", "Carbon-Freezing Chamber", "Tibanna Gas Platforms", "Administrator's Palace", "Ugnaught Surface", "Lower Levels", "Port Town", "Dining Concourse", "Weather Control", "Grand Casino"] },
  { name: "Tatooine", locations: ["Dune Sea", "Fort Tusken", "Lups General Store", "Mos Eisley Cantina", "Mos Eisley Jail", "Mos Eisley Offices", "Mos Eisley Parlor", "Mos Eisley Plaza", "Mos Eisley Spaceport", "Pilbene Rock", "Pit of Carkoon", "Rebel Stronghold"] },
  { name: "Korriban", locations: ["Valley of the Dark Lords", "Sith Academy", "Tomb of Marka Ragnos", "Tomb of Naga Sadow", "Dreshdae", "Shyrack Cave", "Wastelands", "Execution Ground", "Sith Archives", "Meditative Chambers"] },
  { name: "Hoth", locations: ["Echo Base", "Ice Caves", "Wampa Lair", "Shield Generator", "North Ridge", "Outpost 3", "Glacier Wastes", "Snow Speeder Hangar", "Blizzard Casino", "Rebel Command Center"] },
  { name: "Mustafar", locations: ["Afarathu Cave", "Astrilde Bottomlands", "Bindreg Hills", "Cathedral", "Council Bunker", "Crystal Fountain", "Denendre Valley", "Gilded Descent Casino", "Dark Order Base", "Dark Order Stronghold", "Vader's Castle Ruins"] },
  { name: "Icoset", locations: ["Jedi Temple", "Urban Center", "Ancient Forests", "Lake District", "Outer Colonies", "Senate Chamber", "Transit Hub", "Marketplace"] },
  { name: "Tython", locations: ["Jedi Ruins", "Force Storm Wastes", "Meditation Point", "Flesh Raider Camp", "Ancient Forge", "Elarian Trail", "Kalikori Village", "The Forge"] },
  { name: "Voss", locations: ["Voss-Ka", "Tower of Prophecy", "Shrine of Healing", "Nightmare Lands", "Gormak Lands", "Mystic's Sanctuary", "Step of Harmony", "Ruins of the Old City", "Alien Enclave", "Pelath-Ri Mountains"] },
  { name: "Dromund Kaas", locations: ["Kaas City", "Dark Temple", "Sith Sanctum", "Jungle Wastes", "Mandalorian Enclave", "Spaceport", "Imperial Intelligence", "Sith Academy Ruins"] },
  { name: "Naboo", locations: ["Theed Palace", "Gungan City", "Plasma Refinery", "Naboo Plains", "Lake Paonga", "Waterfall Plaza", "Royal Hangar", "Swamp of Naboo", "Otoh Gunga", "Naboo Spaceport"] },
  { name: "Kashyyyk", locations: ["Deserted Village", "Garden Preserve", "Kwowir Forest", "Oil Refinery", "River of Origin", "Shadowlands", "Village of Kachirho", "Wartaki Islands", "Wookiee Treehouse", "Origin Tree"] },
  { name: "Endor", locations: ["Bright Tree Village", "Shield Generator Ruins", "Ewok Glider Launch", "Forest Floor", "Dark Order Bunker", "Endor Mountains", "River of the Ancients", "Gorax Cave", "Giant Tree Canopy", "Rebel Outpost"] },
  { name: "Kamino", locations: ["Tipoca City", "Cloning Facility", "Landing Pad", "Aquatic Research Lab", "Ocean Trenches", "Storm Shelters"] },
  { name: "Geonosis", locations: ["Droid Foundry", "Petranaki Arena", "Spire Command", "Stalgasin Hive", "Catacombs", "Execution Arena"] },
  { name: "Dagobah", locations: ["Swamp of Sorrows", "Cave of Evil", "Yoda's Hut", "Dragosnake Bog", "Gnarltree Forest", "Crashed X-Wing", "Smuggler's Wreckage", "Mist Valley", "Dark Side Nexus", "Mud Flats"] },
  { name: "Yavin 4", locations: ["Great Temple", "Massassi Ruins", "Jungle Canopy", "Rebel Command Center", "Landing Bays", "Sith Tomb"] },
  { name: "Alderaan Debris Field", locations: ["Shattered Core", "Drifting Hull", "Pirate Hideout", "Scavenger Camp", "Asteroid Base"] },
  { name: "Lothal", locations: ["Capital City", "Jedi Temple", "Tarkintown", "Imperial Factory", "Grass Plains", "Rebel Hideout"] },
  { name: "Jedha", locations: ["Holy City", "Kyber Mines", "Desert Wastes", "Saw's Hideout", "Partisan Base", "Ancient Statues"] },
  { name: "Jakku", locations: ["Niima Outpost", "Starship Graveyard", "Carbon Ridge", "Sinking Fields", "Tuanul Village"] },
  { name: "Dathomir", locations: ["Nightsister Village", "Nightbrother Camp", "Swamp of Sacrifice", "Tomb of Kujet", "Witches' Coven"] },
  { name: "Sullust", locations: ["SoroSuub Facility", "Magma Rivers", "Subterranean City", "Rebel Staging Ground", "Lava Tubes"] },
  { name: "Mon Cala", locations: ["Dac City", "Coral Reefs", "Shipyards", "K Quarren Settlements", "Ocean Depths"] },
  { name: "Ryloth", locations: ["Lessu", "Kala'uun", "Spice Mines", "Twi'lek Villages", "Desert Canyons"] },
  { name: "Malachor", locations: ["Sith Temple", "Petrified Battlefield", "Underground Caverns", "Crossguard Shrine", "Dark Side Nexus"] },
  { name: "Illum", locations: ["Kyber Caves", "Jedi Temple Ruins", "Trench Excavation", "Imperial Base", "Starkiller Core Ruins"] },
  { name: "Csilla", locations: ["Expeditionary Fleet Base", "Ice Caverns", "Chiss Command Center", "Frozen Wastes", "Aristocra Palace"] },
  { name: "Exegol", locations: ["Sith Citadel", "Cloning Labs", "Fleet Shipyards", "Lightning Wastes", "Throne of the Sith"] },
  { name: "Cantonica", locations: ["Canto Bight Casino", "Racetrack", "Luxury Hotels", "Corporate Offices", "Jails"] },
  { name: "Lotho Minor", locations: ["Junk Mounds", "Fire Pits", "Scavenger Encampment", "Acid Lakes", "Ruined Freighter"] },
  { name: "Xylar Prime", locations: ["Silent Voids", "Radio Relay Station", "Abandoned Outpost", "The Deep Fissure", "Rogue Drifter Settlement"] },
  { name: "Aethelgard", locations: ["Bioluminescent Canopy", "Crystal Clear Lakes", "Ancient Compass Shrine", "Hidden Grotto", "Wilderness Camp"] },
  { name: "Kessel", locations: ["Spice Mines", "Pyke Syndicate HQ", "Kessel Run Start", "Maw Black Hole Edge", "Slave Quarters"] },
  { name: "Magnus-Gatto Prime", locations: ["Shadow Nexus", "Altar of the Twin Sith", "Void's Edge Outpost", "Obsidian Spire", "Forgotten Catacombs", "Dark Side Well"] }
];
`;
fs.writeFileSync('src/lib/locations.ts', planetsData);
console.log("Updated locations.ts");
