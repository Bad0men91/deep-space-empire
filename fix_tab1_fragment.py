with open("src/components/Companions.tsx", "r") as f:
    text = f.read()

# Replace `{activeTab === 'chat' && (` with `{activeTab === 'chat' && (<>`
# And the `)}` with `</>)}`
text = text.replace("            {activeTab === 'chat' && (\n", "            {activeTab === 'chat' && (<>\n")
text = text.replace("              </div>\n            )}\n              {/* TAB 2: OFFER GIFT */}", "              </div>\n            </>)}\n              {/* TAB 2: OFFER GIFT */}")

with open("src/components/Companions.tsx", "w") as f:
    f.write(text)
