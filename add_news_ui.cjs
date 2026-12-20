const fs = require('fs');
let content = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

const newsLogic = `
  const [newsTicker, setNewsTicker] = useState("Loading Holonet Feed...");

  useEffect(() => {
    const db = getDb();
    import('firebase/firestore').then(({ doc, getDoc, setDoc, collection, query, orderBy, limit, getDocs }) => {
      const newsRef = doc(db, 'system', 'news');
      getDoc(newsRef).then(async snap => {
        const now = Date.now();
        const ONE_HOUR = 60 * 60 * 1000;
        
        if (snap.exists() && snap.data().updatedAt && (now - snap.data().updatedAt) < ONE_HOUR) {
          setNewsTicker(snap.data().news);
        } else {
          // Fetch new news
          const q = query(collection(db, 'roleplay_messages'), orderBy('createdAt', 'desc'), limit(15));
          const msgsSnap = await getDocs(q);
          const recentMessages = msgsSnap.docs.map(d => d.data());
          
          if (recentMessages.length > 0) {
            try {
              const res = await fetch('/api/ai/news', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ recentMessages })
              });
              const data = await res.json();
              if (data.news) {
                setNewsTicker(data.news);
                await setDoc(newsRef, { news: data.news, updatedAt: now });
              }
            } catch(e) {
              console.error(e);
            }
          } else {
            setNewsTicker("Galactic sector quiet. No new reports.");
          }
        }
      });
    });
  }, []);
`;

content = content.replace('useEffect(() => {', newsLogic + '\n  useEffect(() => {');

const newsUI = `
      <div className="bg-[var(--color-bg-panel)] border-y border-[var(--color-primary)] py-2 px-4 overflow-hidden relative flex items-center">
        <div className="text-[9px] uppercase tracking-widest text-[#fcd34d] font-bold bg-[var(--color-bg-panel)] z-10 pr-4 shrink-0 flex items-center gap-2">
          <Network size={12} className="animate-pulse" /> Daily Holonet
        </div>
        <div className="flex-1 overflow-hidden whitespace-nowrap">
          <div className="animate-[marquee_30s_linear_infinite] inline-block text-[10px] text-[var(--color-primary)] tracking-widest uppercase">
            {newsTicker} &nbsp; // &nbsp; {newsTicker}
          </div>
        </div>
      </div>
`;

content = content.replace('<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">', newsUI + '\n      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">');

fs.writeFileSync('src/components/Dashboard.tsx', content);
