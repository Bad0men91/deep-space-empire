with open("src/components/Companions.tsx", "r") as f:
    text = f.read()
    
# Find the very last `}`
import re
text = re.sub(r'}\s*}\s*$', r'    </div>\n  );\n}\n', text)

with open("src/components/Companions.tsx", "w") as f:
    f.write(text)
