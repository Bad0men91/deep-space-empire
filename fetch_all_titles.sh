urls=(
  "https://cdn1.suno.ai/f7abc8b9-d2b6-4050-8c00-4c27afe1fdd8.mp3"
  "https://cdn1.suno.ai/dc13e8e5-33a9-470e-8451-882817d4cff7.mp3"
  "https://cdn1.suno.ai/afbf568e-f7bb-462a-baf1-58f1590505e3.mp3"
  "https://cdn1.suno.ai/e1d3077c-92e6-4608-a8c9-6575d9b8e671.mp3"
  "https://cdn1.suno.ai/bd677825-5854-4525-8766-685ad675272c.mp3"
  "https://cdn1.suno.ai/d77967c2-17d3-48b3-a3ca-5bb44fe76d3b.mp3"
  "https://cdn1.suno.ai/78dda697-3e8e-4899-b4f9-5f6eed10dc6b.mp3"
  "https://cdn1.suno.ai/5526a967-f4b3-409a-9620-78938fb3bb3c.mp3"
  "https://cdn1.suno.ai/b9d8180a-958d-4e5a-baff-93b614e6bac2.mp3"
)

for url in "${urls[@]}"; do
  uuid=$(echo "$url" | awk -F'/' '{print $4}' | sed 's/.mp3//')
  html=$(curl -s -L "https://suno.com/song/$uuid")
  title=$(echo "$html" | grep -oP '(?<=<title>).*?(?= by .*? | Suno</title>)' | head -n 1)
  echo "UUID: $uuid | Title: $title"
done
