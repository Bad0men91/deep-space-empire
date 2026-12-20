import re
with open("src/components/Companions.tsx", "r") as f:
    lines = f.readlines()

new_lines = []
i = 0
while i < len(lines):
    line = lines[i]
    if "<Crown size=" in line:
        # Find start of button
        j = len(new_lines) - 1
        while j >= 0 and "<button" not in new_lines[j]:
            j -= 1
        new_lines = new_lines[:j]
        # Skip to end of button
        while "</button>" not in lines[i]:
            i += 1
        i += 1
        continue
    new_lines.append(line)
    i += 1
with open("src/components/Companions.tsx", "w") as f:
    f.writelines(new_lines)
