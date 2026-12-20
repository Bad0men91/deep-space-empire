with open("src/components/Companions.tsx", "r") as f:
    text = f.read()

text = text.replace('            </div>\n                )}\n                                ', '            </div>\n')

with open("src/components/Companions.tsx", "w") as f:
    f.write(text)
