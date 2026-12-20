const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /    const \{ \n      message = "Hello", \n      history = \[\], \n      affinity = 20, \n      status = "Ally", \n      mood = "Attentive", \n      currentActivity = "Resting in quarters", \n      voiceTone = "Expressive and authentic", \n      backstory = "A reliable ally with personal history\.", \n      memories = \[\],\n      characterFaction,\n      characterLevel,\n      level,\n      rpTier,\n      aiRoleplayIntensity\n    \} = req\.body \|\| \{\};\n\n    const companionName = req\.body\.companionName \|\| req\.body\.name \|\| req\.body\.droidName \|\| "Companion";\n    const role = req\.body\.role \|\| req\.body\.type \|\| \(req\.body\.droidName \? "Droid Companion" : "Hired Mercenary"\);\n    const personality = req\.body\.personality \|\| req\.body\.companionPersonality \|\| req\.body\.droidPersonality \|\| "Loyal and sharp-witted";\n    const characterName = req\.body\.characterName \|\| req\.body\.playerCharacter \|\| req\.body\.playerName \|\| "Traveler";/

const replacement = `    const { 
      message = "Hello", 
      history = [], 
      affinity = 20, 
      status = "Ally", 
      mood = "Attentive", 
      currentActivity = "Resting in quarters", 
      voiceTone = "Expressive and authentic", 
      backstory = "A reliable ally with personal history.", 
      memories = [],
      characterFaction,
      characterLevel,
      level,
      rpTier,
      aiRoleplayIntensity,
      ownerId,
      ownerName,
      speakerId
    } = req.body || {};

    const companionName = req.body.companionName || req.body.name || req.body.droidName || "Companion";
    const role = req.body.role || req.body.type || (req.body.droidName ? "Droid Companion" : "Hired Mercenary");
    const personality = req.body.personality || req.body.companionPersonality || req.body.droidPersonality || "Loyal and sharp-witted";
    const characterName = req.body.characterName || req.body.playerCharacter || req.body.playerName || "Traveler";
    const isOwner = !ownerId || (speakerId === ownerId);
`;

content = content.replace(regex, replacement);

const promptRegex = /- Relationship with \$\{characterName\}: \$\{status\} \(Affinity: \$\{affinity\}\/100\)/;
const promptReplacement = `- Relationship with \$\{ownerName || "their master"\}: \$\{status\} (Affinity: \$\{affinity\}/100)
- Currently Speaking To: \$\{characterName\} \$\{isOwner ? "(This is their master/owner)" : "(This is a DIFFERENT person, treat them dynamically based on affinity and personality)"\}`;

content = content.replace(promptRegex, promptReplacement);

fs.writeFileSync('server.ts', content);
