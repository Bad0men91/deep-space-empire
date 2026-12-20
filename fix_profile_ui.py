import re

with open("src/components/CharacterProfile.tsx", "r") as f:
    text = f.read()

# I will find the GALACTIC MATRIMONY block and remove it.
start = text.find("{/* GALACTIC MATRIMONY & WEDDING SANCTUARY */}")
if start != -1:
    end = text.find("{/* ACCOUNT MANAGE", start)
    if end != -1:
        text = text[:start] + text[end:]

with open("src/components/CharacterProfile.tsx", "w") as f:
    f.write(text)
