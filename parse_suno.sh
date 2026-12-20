urls=(
  "https://suno.com/s/ijmbr3MbIf8TQTp4"
  "https://suno.com/s/8eYjDq03wnOIpKoL"
  "https://suno.com/s/XQrJHg3ke9gWjJbv"
  "https://suno.com/s/0cCffxS8Gy62vuoh"
  "https://suno.com/s/e7QvebNyiAyZnYwA"
)

for url in "${urls[@]}"; do
  echo "--- URL: $url ---"
  html=$(curl -s -L "$url")
  title=$(echo "$html" | grep -oP '(?<=<title>).*?(?= by .*? | Suno</title>)' | head -n 1)
  # Extract the audio CDN URL from the JSON data
  audio=$(echo "$html" | grep -oP 'https://cdn1\.suno\.ai/[^"]+\.mp3' | head -n 1)
  echo "Title: $title"
  echo "Audio: $audio"
done
