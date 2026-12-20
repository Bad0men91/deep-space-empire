urls=(
  "https://suno.com/s/ijmbr3MbIf8TQTp4"
  "https://suno.com/s/8eYjDq03wnOIpKoL"
  "https://suno.com/s/XQrJHg3ke9gWjJbv"
  "https://suno.com/s/0cCffxS8Gy62vuoh"
  "https://suno.com/s/e7QvebNyiAyZnYwA"
)

for url in "${urls[@]}"; do
  echo "Fetching $url..."
  curl -s -L "$url" | grep -i "<title>" || echo "No title tag found"
  curl -s -L "$url" | grep -i "og:title" || echo "No og:title tag found"
done
