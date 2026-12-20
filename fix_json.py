import re
with open("server.ts", "r") as f:
    text = f.read()

# I will just replace the whole JSON block to be safe.
json_block_old = """{
  "reply": "*action description*

\\"spoken dialogue\\"

*more actions*",
  "mood": "your current emotional state","""

json_block_new = """{
  "reply": "*action description*\\\\n\\\\n\\"spoken dialogue\\"\\\\n\\\\n*more actions*",
  "mood": "your current emotional state","""

text = text.replace(json_block_old, json_block_new)

with open("server.ts", "w") as f:
    f.write(text)
