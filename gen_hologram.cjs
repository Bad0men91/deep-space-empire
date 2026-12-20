const fs = require('fs');
let content = fs.readFileSync('src/components/CharacterCreator.tsx', 'utf8');

const generateLogic = `
  const [generatingImg, setGeneratingImg] = useState(false);

  const generateHologram = async () => {
    if (!formData.name) {
      alert("Please enter a character name first.");
      return;
    }
    setGeneratingImg(true);
    try {
      const prompt = \`Star Wars character \${formData.name} a \${formData.species} \${formData.class}, \${formData.faction} faction, cinematic, science fiction, highly detailed portrait\`;
      const encoded = encodeURIComponent(prompt);
      const url = \`https://image.pollinations.ai/prompt/\${encoded}?width=512&height=512&nologo=true\`;
      
      setFormData(prev => ({ ...prev, imageUrl: url }));
    } catch(e) {
      console.error(e);
    }
    setGeneratingImg(false);
  };
`;

content = content.replace('const navigate = useNavigate();', 'const navigate = useNavigate();\n' + generateLogic);

const generateUI = `
        <div className="mb-6">
          <label className="block text-[11px] font-bold uppercase tracking-widest text-[var(--color-primary)] mb-2">Avatar URL (Optional)</label>
          <div className="flex gap-2">
            <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..." className="flex-1 bg-[var(--color-bg-panel)] border border-[var(--color-border)] px-4 py-2 text-white focus:border-[var(--color-primary)] outline-none transition-colors" />
            <button 
              type="button" 
              onClick={generateHologram}
              disabled={generatingImg || !formData.name}
              className="bg-[var(--color-bg-deep)] border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black px-4 font-bold text-[10px] uppercase tracking-widest transition-colors disabled:opacity-50"
            >
              {generatingImg ? 'Generating...' : 'Generate Hologram'}
            </button>
          </div>
        </div>
`;

content = content.replace(/<div className="mb-6">\s*<label className="block text-\[11px\] font-bold uppercase tracking-widest text-\[var\(--color-primary\)\] mb-2">Avatar URL \(Optional\)<\/label>\s*<input type="url" name="imageUrl" value=\{formData\.imageUrl\} onChange=\{handleChange\} placeholder="https:\/\/..." className="w-full bg-\[var\(--color-bg-panel\)\] border border-\[var\(--color-border\)\] px-4 py-2 text-white focus:border-\[var\(--color-primary\)\] outline-none transition-colors" \/>\s*<\/div>/g, generateUI);

fs.writeFileSync('src/components/CharacterCreator.tsx', content);
