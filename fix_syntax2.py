import re
with open("src/components/Companions.tsx", "r") as f:
    text = f.read()

# Replace the broken syntax
text = re.sub(
    r'</button>\s*<button\s*<button\s*onClick=\{handleRomanticConfession\}[\s\S]*?<span>Heart-to-Heart</span>\s*</button>',
    r'</button>\n            </div>',
    text
)

# And remove `spouseCareClaimSuccess` logic
text = re.sub(r'\{\s*spouseCareClaimSuccess\s*&&\s*\([\s\S]*?\)\s*\}', '', text)

with open("src/components/Companions.tsx", "w") as f:
    f.write(text)
