with open("src/components/Companions.tsx", "r") as f:
    text = f.read()

# I will replace `<>` with `<div className="flex-1 flex flex-col">`
# and `</>)}` with `</div>)}`
text = text.replace("            {activeTab === 'chat' && (<>\n", "            {activeTab === 'chat' && (<div className=\"flex-1 flex flex-col\">\n")
text = text.replace("              </div>\n            </>)}\n              {/* TAB 2: OFFER GIFT */}", "              </div>\n            </div>)}\n              {/* TAB 2: OFFER GIFT */}")

with open("src/components/Companions.tsx", "w") as f:
    f.write(text)
