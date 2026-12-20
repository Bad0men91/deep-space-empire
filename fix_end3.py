with open("src/components/Companions.tsx", "r") as f:
    text = f.read()

import re
text = re.sub(r'\)    </div>\n  \);\n}\n$', r')}    </div>\n  );\n}\n', text)

with open("src/components/Companions.tsx", "w") as f:
    f.write(text)
