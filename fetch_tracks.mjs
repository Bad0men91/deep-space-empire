import fs from 'fs';

const urls = [
    "https://suno.com/s/hxkmhXHMIUsXzcmd",
    "https://suno.com/s/UWgmnOY2tQAbac8W",
    "https://suno.com/s/EkFazxjFvWGJpQAQ",
    "https://suno.com/s/4GQNldozFDNhIXn0",
    "https://suno.com/s/NWh64XAR0Ri0LXar",
    "https://suno.com/s/4sqAUnOu6b9pkdCc",
    "https://suno.com/s/vz9zX2AGEbhO7fpS",
    "https://suno.com/s/13YadKWYSx2pWihG",
    "https://suno.com/s/eTBuwDbdUCcwDSMV"
];

const oldTracks = [
  { id: "f7abc8b9-d2b6-4050-8c00-4c27afe1fdd8", title: "Orbit Me Slow", url: "https://cdn1.suno.ai/f7abc8b9-d2b6-4050-8c00-4c27afe1fdd8.mp3" },
  { id: "dc13e8e5-33a9-470e-8451-882817d4cff7", title: "Black Market Star", url: "https://cdn1.suno.ai/dc13e8e5-33a9-470e-8451-882817d4cff7.mp3" },
  { id: "afbf568e-f7bb-462a-baf1-58f1590505e3", title: "Full Faith, Master", url: "https://cdn1.suno.ai/afbf568e-f7bb-462a-baf1-58f1590505e3.mp3" },
  { id: "e1d3077c-92e6-4608-a8c9-6575d9b8e671", title: "Zel Vora", url: "https://cdn1.suno.ai/e1d3077c-92e6-4608-a8c9-6575d9b8e671.mp3" },
  { id: "bd677825-5854-4525-8766-685ad675272c", title: "Louder Than The Stars", url: "https://cdn1.suno.ai/bd677825-5854-4525-8766-685ad675272c.mp3" },
  { id: "d77967c2-17d3-48b3-a3ca-5bb44fe76d3b", title: "Smuggler's Blood", url: "https://cdn1.suno.ai/d77967c2-17d3-48b3-a3ca-5bb44fe76d3b.mp3" },
  { id: "78dda697-3e8e-4899-b4f9-5f6eed10dc6b", title: "Zara Tuli Vee", url: "https://cdn1.suno.ai/78dda697-3e8e-4899-b4f9-5f6eed10dc6b.mp3" },
  { id: "5526a967-f4b3-409a-9620-78938fb3bb3c", title: "Hollow Moon", url: "https://cdn1.suno.ai/5526a967-f4b3-409a-9620-78938fb3bb3c.mp3" },
  { id: "b9d8180a-958d-4e5a-baff-93b614e6bac2", title: "Zaruun Kéthar", url: "https://cdn1.suno.ai/b9d8180a-958d-4e5a-baff-93b614e6bac2.mp3" }
];

async function run() {
    let newTracks = [];
    for (const url of urls) {
        try {
            const res = await fetch(url);
            const text = await res.text();
            
            const matches = text.match(/https:\/\/cdn1\.suno\.ai\/([a-zA-Z0-9-]+)\.mp3/g);
            const titleMatch = text.match(/<title>([^<]+)<\/title>/);
            
            let title = "Unknown Title";
            if (titleMatch) {
                title = titleMatch[1].replace("by @", "").replace(" | Suno", "").trim();
                title = title.split("by ")[0].trim();
                title = title.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
            }
            
            if (matches) {
                let actualId = matches.find(m => !m.includes('sil-100'));
                if (actualId) {
                    const id = actualId.match(/https:\/\/cdn1\.suno\.ai\/([a-zA-Z0-9-]+)\.mp3/)[1];
                    newTracks.push({ id, title, url: "https://cdn1.suno.ai/" + id + ".mp3" });
                    console.log("Found: " + title + " - " + id);
                }
            }
        } catch(e) {
            console.error("Error on", url, e);
        }
    }
    
    const combined = JSON.stringify([...oldTracks, ...newTracks], null, 2);
    fs.writeFileSync('src/data/tracks.ts', "export const TRACKS = " + combined + ";\n");
    console.log("Written to src/data/tracks.ts");
}
run();
