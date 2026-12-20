const fs = require('fs');
let file = fs.readFileSync('server.ts', 'utf8');

// Replace ai.interactions.create with ai.models.generateContent
// We need to replace:
// const interaction = await ai.interactions.create({
//   model: "...",
//   input: prompt,
//   ...
// });
// and interaction.output_text with response.text

// Wait, the parameters for interactions.create were:
// model: "...",
// input: prompt,
// instructions: "...",

file = file.replace(/const interaction = await ai\.interactions\.create\(\{\s*model: "([^"]+)",\s*input: (prompt|`[^`]+`),\s*(?:instructions: "([^"]+)",\s*)?\}\);/g, (match, p1, p2, p3) => {
  let model = p1;
  let contents = p2;
  // Let's use standard generateContent
  let config = p3 ? `, config: { systemInstruction: "${p3}" }` : "";
  return `const response = await ai.models.generateContent({\n        model: "${model}",\n        contents: ${contents}${config}\n      });`;
});

file = file.replace(/interaction\.output_text/g, "response.text");

fs.writeFileSync('server.ts', file);
