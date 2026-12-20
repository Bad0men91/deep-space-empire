import re

with open("src/components/CharacterProfile.tsx", "r") as f:
    lines = f.readlines()

new_lines = []
skip = False

i = 0
while i < len(lines):
    line = lines[i]
    if "WeddingPlannerModal" in line and "import" in line:
        i += 1
        continue
    if "showWeddingPlannerModal" in line and "useState" in line:
        i += 1
        continue
    if "setShowWeddingPlannerModal(true)" in line:
        i += 1
        continue
        
    if "{showWeddingPlannerModal &&" in line:
        # skip until we close the tag
        opens = 0
        while i < len(lines):
            if "{" in lines[i]: opens += lines[i].count("{")
            if "}" in lines[i]: opens -= lines[i].count("}")
            
            # actually it's easier to just skip until /> followed by }
            if "/>" in lines[i]:
                # skip next line which is }
                if i + 1 < len(lines) and "}" in lines[i+1]:
                    i += 1
                i += 1
                break
            i += 1
        continue

    new_lines.append(line)
    i += 1

with open("src/components/CharacterProfile.tsx", "w") as f:
    f.writelines(new_lines)
