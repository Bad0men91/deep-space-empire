urls=(
  "https://suno.com/s/ijmbr3MbIf8TQTp4"
  "https://suno.com/s/8eYjDq03wnOIpKoL"
  "https://suno.com/s/XQrJHg3ke9gWjJbv"
  "https://suno.com/s/0cCffxS8Gy62vuoh"
  "https://suno.com/s/e7QvebNyiAyZnYwA"
)

for url in "${urls[@]}"; do
  echo "--- URL: $url ---"
  uuid=$(curl -s -w "%{url_effective}\n" -I -L "$url" | tail -n 1 | awk -F'/song/' '{print $2}' | tr -d '/')
  title=$(curl -s -L "$url" | grep -oP '(?<=<title>).*?(?= by .*? | Suno</title>)' | head -n 1)
  if [ -n "$uuid" ]; then
    echo "Title: $title"
    echo "Audio: https://cdn1.suno.ai/$uuid.mp3"
  fi
done
