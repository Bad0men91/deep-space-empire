import fs from 'fs';

const urls = [
  "https://suno.com/s/3TWVzSFCDoLb0wKp",
  "https://suno.com/s/qjc5m8rzMfXTt4Z5",
  "https://suno.com/s/u6KyG8QFPyIq2uPO",
  "https://suno.com/s/BAgMDwRE6PhmSHAn",
  "https://suno.com/s/vDZkrCXz6H5zRCuM",
  "https://suno.com/s/e7QvebNyiAyZnYwA",
  "https://suno.com/s/0cCffxS8Gy62vuoh",
  "https://suno.com/s/XQrJHg3ke9gWjJbv",
  "https://suno.com/s/Q4WbrZikg8qvHMTz",
  "https://suno.com/s/ijmbr3MbIf8TQTp4",
  "https://suno.com/s/hxkmhXHMIUsXzcmd",
  "https://suno.com/s/UWgmnOY2tQAbac8W",
  "https://suno.com/s/EkFazxjFvWGJpQAQ",
  "https://suno.com/s/4GQNldozFDNhIXn0",
  "https://suno.com/s/NWh64XAR0Ri0LXar",
  "https://suno.com/s/4sqAUnOu6b9pkdCc",
  "https://suno.com/s/vz9zX2AGEbhO7fpS",
  "https://suno.com/s/13YadKWYSx2pWihG",
  "https://suno.com/s/eTBuwDbdUCcwDSMV",
  "https://suno.com/s/UAovw0V4tYQYoyja",
  "https://suno.com/s/udhkn3ieHjZhGi6R",
  "https://suno.com/s/79rqR1SvFOAhWu4n",
  "https://suno.com/s/IQCCGo0532jghGQu",
  "https://suno.com/s/mLbIFeVqH3ftlnl1",
  "https://suno.com/s/rnt0EcfZhawCSVHP",
  "https://suno.com/s/Ti9UpOmbsBlhP8kV",
  "https://suno.com/s/qzoWV0uqrc3aZnlP",
  "https://suno.com/s/aFTIFzQunL6b10X4",
  "https://suno.com/s/r3cXIORrbPDSPTTZ",
  "https://suno.com/s/o9cvtj63iwrxN5ZD",
  "https://suno.com/s/OeuOJAr6o0uq1k7p"
];

async function fetchTrack(shareUrl, index) {
  try {
    const res = await fetch(shareUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const html = await res.text();
    
    // Extract Title
    let title = "";
    const ogTitle = html.match(/<meta property="og:title" content="([^"]+)"/i) || html.match(/<meta name="twitter:title" content="([^"]+)"/i) || html.match(/<title>([^<]+)<\/title>/i);
    if (ogTitle) {
      title = ogTitle[1].replace(/ \| Suno/g, '').replace(/by @\w+/g, '').replace(/by [^|]+/g, '').trim();
      title = title.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    }

    // Extract Description / tags
    let description = "";
    const ogDesc = html.match(/<meta property="og:description" content="([^"]+)"/i) || html.match(/<meta name="description" content="([^"]+)"/i);
    if (ogDesc) {
      description = ogDesc[1].replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
    }

    // Extract Image
    let imageUrl = "";
    const ogImg = html.match(/<meta property="og:image" content="([^"]+)"/i) || html.match(/<meta name="twitter:image" content="([^"]+)"/i);
    if (ogImg) {
      imageUrl = ogImg[1];
    }

    // Extract MP3 direct URLs
    let mp3Url = "";
    const cdnMatch = html.match(/https:\/\/(?:cdn1|audiocdn1)\.suno\.ai\/([a-zA-Z0-9-]+)\.mp3/g);
    if (cdnMatch && cdnMatch.length > 0) {
      const valid = cdnMatch.find(m => !m.includes('sil-100'));
      if (valid) mp3Url = valid;
      else mp3Url = cdnMatch[0];
    }

    // Try finding song id in json data inside page
    if (!mp3Url) {
      const songIdMatch = html.match(/"id":"([a-f0-9-]{36})"/i) || html.match(/song_id=([a-f0-9-]{36})/i);
      if (songIdMatch) {
        mp3Url = `https://cdn1.suno.ai/${songIdMatch[1]}.mp3`;
      }
    }

    console.log(`[${index + 1}/${urls.length}] Title: "${title}" | MP3: ${mp3Url} | Share: ${shareUrl}`);
    return {
      index: index + 1,
      shareUrl,
      title: title || `Galactic Anthem ${index + 1}`,
      description,
      imageUrl,
      mp3Url
    };
  } catch (err) {
    console.error(`Error on ${shareUrl}:`, err.message);
    return {
      index: index + 1,
      shareUrl,
      title: `Galactic Track ${index + 1}`,
      description: '',
      imageUrl: '',
      mp3Url: ''
    };
  }
}

async function run() {
  console.log(`Fetching metadata for all ${urls.length} Suno tracks...`);
  const results = [];
  for (let i = 0; i < urls.length; i++) {
    const data = await fetchTrack(urls[i], i);
    results.push(data);
    // tiny delay
    await new Promise(r => setTimeout(r, 150));
  }
  fs.writeFileSync('suno_scraped_results.json', JSON.stringify(results, null, 2));
  console.log("Saved results to suno_scraped_results.json");
}

run();
