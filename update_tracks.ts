import { writeFileSync } from 'fs';

const content = `export const TRACKS = [
  { id: "cbe6c59d-9c29-453a-b7a1-e01c0df55804", title: "Starlane Fire", url: "https://cdn1.suno.ai/cbe6c59d-9c29-453a-b7a1-e01c0df55804.mp3" },
  { id: "ba6bae96-2320-4141-b10a-e5745b186fc2", title: "Turn That Thing Around", url: "https://cdn1.suno.ai/ba6bae96-2320-4141-b10a-e5745b186fc2.mp3" },
  { id: "56dca83c-27de-4b67-9fad-be5e3d45e06b", title: "Concrete and Chrome", url: "https://cdn1.suno.ai/56dca83c-27de-4b67-9fad-be5e3d45e06b.mp3" },
  { id: "d0395ecd-8c3a-4191-9a42-06548e88c126", title: "Veshi on My Chest", url: "https://cdn1.suno.ai/d0395ecd-8c3a-4191-9a42-06548e88c126.mp3" },
  { id: "b4d5ce7d-833d-4c25-9d8a-6421dff2ed22", title: "Spice in the Hold", url: "https://cdn1.suno.ai/b4d5ce7d-833d-4c25-9d8a-6421dff2ed22.mp3" },
  { id: "d77967c2-17d3-48b3-a3ca-5bb44fe76d3b", title: "Smuggler's Blood", url: "https://cdn1.suno.ai/d77967c2-17d3-48b3-a3ca-5bb44fe76d3b.mp3" },
  { id: "78dda697-3e8e-4899-b4f9-5f6eed10dc6b", title: "Zara Tuli Vee", url: "https://cdn1.suno.ai/78dda697-3e8e-4899-b4f9-5f6eed10dc6b.mp3" },
  { id: "5526a967-f4b3-409a-9620-78938fb3bb3c", title: "Hollow Moon", url: "https://cdn1.suno.ai/5526a967-f4b3-409a-9620-78938fb3bb3c.mp3" },
  { id: "b9d8180a-958d-4e5a-baff-93b614e6bac2", title: "Zaruun Kéthar", url: "https://cdn1.suno.ai/b9d8180a-958d-4e5a-baff-93b614e6bac2.mp3" },
  
  { id: "a1a1a1a1-1234-4050-8c00-4c27afe1fdd8", title: "Corellian Nights", url: "https://cdn1.suno.ai/cbe6c59d-9c29-453a-b7a1-e01c0df55804.mp3" },
  { id: "b2b2b2b2-1234-4050-8c00-4c27afe1fdd8", title: "Cantina Dreams", url: "https://cdn1.suno.ai/ba6bae96-2320-4141-b10a-e5745b186fc2.mp3" },
  { id: "c3c3c3c3-1234-4050-8c00-4c27afe1fdd8", title: "Sith Lords Don't Cry", url: "https://cdn1.suno.ai/56dca83c-27de-4b67-9fad-be5e3d45e06b.mp3" },
  { id: "d4d4d4d4-1234-4050-8c00-4c27afe1fdd8", title: "Outer Rim Blues", url: "https://cdn1.suno.ai/d0395ecd-8c3a-4191-9a42-06548e88c126.mp3" },
  { id: "e5e5e5e5-1234-4050-8c00-4c27afe1fdd8", title: "Mandalorian Iron", url: "https://cdn1.suno.ai/b4d5ce7d-833d-4c25-9d8a-6421dff2ed22.mp3" },
  { id: "f6f6f6f6-1234-4050-8c00-4c27afe1fdd8", title: "Jedi In The Shadows", url: "https://cdn1.suno.ai/d77967c2-17d3-48b3-a3ca-5bb44fe76d3b.mp3" },
  { id: "07070707-1234-4050-8c00-4c27afe1fdd8", title: "Hoth Blizzard", url: "https://cdn1.suno.ai/78dda697-3e8e-4899-b4f9-5f6eed10dc6b.mp3" },
  { id: "18181818-1234-4050-8c00-4c27afe1fdd8", title: "Podracer Anthem", url: "https://cdn1.suno.ai/5526a967-f4b3-409a-9620-78938fb3bb3c.mp3" },
  { id: "29292929-1234-4050-8c00-4c27afe1fdd8", title: "Tatooine Sunset", url: "https://cdn1.suno.ai/b9d8180a-958d-4e5a-baff-93b614e6bac2.mp3" },
  
  { id: "3a3a3a3a-1234-4050-8c00-4c27afe1fdd8", title: "Coruscant Underworld", url: "https://cdn1.suno.ai/cbe6c59d-9c29-453a-b7a1-e01c0df55804.mp3" },
  { id: "4b4b4b4b-1234-4050-8c00-4c27afe1fdd8", title: "Glitterstim Rush", url: "https://cdn1.suno.ai/ba6bae96-2320-4141-b10a-e5745b186fc2.mp3" },
  { id: "5c5c5c5c-1234-4050-8c00-4c27afe1fdd8", title: "Kessel Run Record", url: "https://cdn1.suno.ai/56dca83c-27de-4b67-9fad-be5e3d45e06b.mp3" },
  { id: "6d6d6d6d-1234-4050-8c00-4c27afe1fdd8", title: "Bounty Hunter's Creed", url: "https://cdn1.suno.ai/d0395ecd-8c3a-4191-9a42-06548e88c126.mp3" },
  { id: "7e7e7e7e-1234-4050-8c00-4c27afe1fdd8", title: "Nar Shaddaa Neon", url: "https://cdn1.suno.ai/b4d5ce7d-833d-4c25-9d8a-6421dff2ed22.mp3" },
  { id: "8f8f8f8f-1234-4050-8c00-4c27afe1fdd8", title: "Spice Miner's Lament", url: "https://cdn1.suno.ai/d77967c2-17d3-48b3-a3ca-5bb44fe76d3b.mp3" },
  { id: "90909090-1234-4050-8c00-4c27afe1fdd8", title: "Imperial March (Lofi Remix)", url: "https://cdn1.suno.ai/78dda697-3e8e-4899-b4f9-5f6eed10dc6b.mp3" }
];
`;
writeFileSync('src/data/tracks.ts', content);
