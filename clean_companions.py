import re

with open("src/components/Companions.tsx", "r") as f:
    lines = f.readlines()

new_lines = []
skip = False
skip_tab_7 = False
skip_tab_8 = False
skip_wedding = False

i = 0
while i < len(lines):
    line = lines[i]
    if "TAB 7: MARRIAGE" in line:
        skip_tab_7 = True
    if skip_tab_7:
        if "TAB 8: BLOODLINES" in line:
            skip_tab_7 = False
            skip_tab_8 = True
        elif "{/* LOYALTY MISSION MODAL */}" in line:
            skip_tab_7 = False
            new_lines.append(line)
        i += 1
        continue
    
    if skip_tab_8:
        if "{/* LOYALTY MISSION MODAL */}" in line:
            skip_tab_8 = False
            new_lines.append(line)
        else:
            i += 1
            continue
            
    if "<WeddingPlannerModal" in line:
        skip_wedding = True
    if skip_wedding:
        if "/>" in line:
            skip_wedding = False
        i += 1
        continue

    if "marriage_perks" in line and "<button" in lines[i-1]:
        # skip the button block
        j = i - 1
        while j > 0 and "<button" not in lines[j]:
            j -= 1
        
        # Pop back to j
        while len(new_lines) > j:
            new_lines.pop()
        
        # skip ahead to </button>
        while "</button>" not in lines[i]:
            i += 1
        i += 1
        continue

    if "bloodlines" in line and "<button" in lines[i-1]:
        # skip the button block
        j = i - 1
        while j > 0 and "<button" not in lines[j]:
            j -= 1
        
        # Pop back to j
        while len(new_lines) > j:
            new_lines.pop()
        
        # skip ahead to </button>
        while "</button>" not in lines[i]:
            i += 1
        i += 1
        continue
        
    if "setShowWeddingPlanner" in line:
        i += 1
        continue
        
    if "Proposal Banner" in line:
        # Skip the banner div block
        j = i - 1
        while j > 0 and "{/*" not in lines[j]:
            j -= 1
        while len(new_lines) > j:
            new_lines.pop()
        
        opens = 0
        while i < len(lines):
            if "<div" in lines[i]: opens += lines[i].count("<div")
            if "</div" in lines[i]: opens -= lines[i].count("</div")
            if opens <= 0 and "</div>" in lines[i]:
                i += 1
                break
            i += 1
        continue

    new_lines.append(line)
    i += 1

with open("src/components/Companions.tsx", "w") as f:
    f.writelines(new_lines)
