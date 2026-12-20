with open("src/components/Companions.tsx", "r") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if '<div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">' in line:
        if i-1 >= 0 and "{activeTab === 'chat' && (" not in lines[i-1]:
            lines.insert(i, "            {activeTab === 'chat' && (\n")
        break

with open("src/components/Companions.tsx", "w") as f:
    f.writelines(lines)
