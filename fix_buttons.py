with open("src/components/Companions.tsx", "r") as f:
    lines = f.readlines()

# find `<Users size={13} /> Crew Banter & Lounge`
# followed by `</button>`
idx = 0
for i, line in enumerate(lines):
    if "<Users size={13} /> Crew Banter & Lounge" in line:
        idx = i + 1 # </button>
        break

# The next section starts with `            {/* TAB 1: DIRECT CHAT */}` or something similar.
# Actually let's just find `            {activeTab === 'chat' && (`
tab1_idx = 0
for i, line in enumerate(lines):
    if "activeTab === 'chat' &&" in line:
        tab1_idx = i
        break

if idx and tab1_idx:
    new_lines = lines[:idx+1] + ["            </div>\n"] + lines[tab1_idx:]
    with open("src/components/Companions.tsx", "w") as f:
        f.writelines(new_lines)
