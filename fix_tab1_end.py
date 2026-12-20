with open("src/components/Companions.tsx", "r") as f:
    text = f.read()

text = text.replace('              {/* TAB 2: OFFER GIFT */}', '              )}\n              {/* TAB 2: OFFER GIFT */}')

with open("src/components/Companions.tsx", "w") as f:
    f.write(text)
