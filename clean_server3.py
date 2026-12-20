with open("server.ts", "r") as f:
    content = f.read()

content = content.replace('"reply": "*action description*\n\n\\"spoken dialogue\\"\\n\\n*more actions*",', '"reply": "*action description*\\\\n\\\\n\\"spoken dialogue\\"\\\\n\\\\n*more actions*",')

with open("server.ts", "w") as f:
    f.write(content)
