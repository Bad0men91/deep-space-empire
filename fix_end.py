with open("src/components/Companions.tsx", "r") as f:
    text = f.read()

text = text.replace('      {showLoyaltyQuests && (\n        <CompanionLoyaltyQuestModal onClose={() => setShowLoyaltyQuests(false)} />\n      )}\n}\n', '      {showLoyaltyQuests && (\n        <CompanionLoyaltyQuestModal onClose={() => setShowLoyaltyQuests(false)} />\n      )}\n    </div>\n  );\n}\n')

with open("src/components/Companions.tsx", "w") as f:
    f.write(text)
