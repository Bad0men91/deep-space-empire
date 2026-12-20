import re
with open("server.ts", "r") as f:
    text = f.read()

# Remove getReputationSystemPrompt completely
text = re.sub(r'function getReputationSystemPrompt[\s\S]*?return basePrompt \+ getAiIntensityDirective\(params\.aiRoleplayIntensity\);\n}', '', text)

# Replace reputation calls with empty string
text = re.sub(r'const reputationDirective = getReputationSystemPrompt\([^)]+\);', 'const reputationDirective = "";', text)
text = re.sub(r'const repPrompt = getReputationSystemPrompt\([^)]+\);', 'const repPrompt = "";', text)
text = re.sub(r'const repDirective = getReputationSystemPrompt\([^)]+\);', 'const repDirective = "";', text)

with open("server.ts", "w") as f:
    f.write(text)
