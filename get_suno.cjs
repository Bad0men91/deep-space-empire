const fs = require('fs');
let code = fs.readFileSync('src/components/HolonetRadio.tsx', 'utf8');

const newTracks = `const TRACKS = [
  { id: "f7abc8b9-d2b6-4050-8c00-4c27afe1fdd8", title: "Orbit Me Slow", url: "https://cdn1.suno.ai/f7abc8b9-d2b6-4050-8c00-4c27afe1fdd8.mp3" },
  { id: "dc13e8e5-33a9-470e-8451-882817d4cff7", title: "Black Market Star", url: "https://cdn1.suno.ai/dc13e8e5-33a9-470e-8451-882817d4cff7.mp3" },
  { id: "afbf568e-f7bb-462a-baf1-58f1590505e3", title: "Full Faith, Master", url: "https://cdn1.suno.ai/afbf568e-f7bb-462a-baf1-58f1590505e3.mp3" },
  { id: "e1d3077c-92e6-4608-a8c9-6575d9b8e671", title: "Zel Vora", url: "https://cdn1.suno.ai/e1d3077c-92e6-4608-a8c9-6575d9b8e671.mp3" },
  { id: "bd677825-5854-4525-8766-685ad675272c", title: "Louder Than The Stars", url: "https://cdn1.suno.ai/bd677825-5854-4525-8766-685ad675272c.mp3" },
  { id: "d77967c2-17d3-48b3-a3ca-5bb44fe76d3b", title: "Smuggler's Blood", url: "https://cdn1.suno.ai/d77967c2-17d3-48b3-a3ca-5bb44fe76d3b.mp3" },
  { id: "78dda697-3e8e-4899-b4f9-5f6eed10dc6b", title: "Zara Tuli Vee", url: "https://cdn1.suno.ai/78dda697-3e8e-4899-b4f9-5f6eed10dc6b.mp3" },
  { id: "5526a967-f4b3-409a-9620-78938fb3bb3c", title: "Hollow Moon", url: "https://cdn1.suno.ai/5526a967-f4b3-409a-9620-78938fb3bb3c.mp3" },
  { id: "b9d8180a-958d-4e5a-baff-93b614e6bac2", title: "Zaruun Kéthar", url: "https://cdn1.suno.ai/b9d8180a-958d-4e5a-baff-93b614e6bac2.mp3" }
];`;

code = code.replace(/const TRACKS = \[[\s\S]*?\];/, newTracks);
fs.writeFileSync('src/components/HolonetRadio.tsx', code);
