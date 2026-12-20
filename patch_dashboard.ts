import { readFileSync, writeFileSync } from 'fs';
let content = readFileSync('src/components/Dashboard.tsx', 'utf-8');

const oldFetch = `      getDoc(newsRef).then(async snap => {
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
      });`;

const newFetch = `      getDoc(newsRef).then(async snap => {
        const now = Date.now();
        const ONE_HOUR = 60 * 60 * 1000;
        
        if (snap.exists() && snap.data().updatedAt && (now - snap.data().updatedAt) < ONE_HOUR) {
          setNewsTicker(snap.data().news || "Galactic sector quiet.");
        } else {
          try {
            const q = query(collection(db, 'roleplay_messages'), orderBy('createdAt', 'desc'), limit(15));
            const msgsSnap = await getDocs(q);
            const recentMessages = msgsSnap.docs.map(d => d.data());
            
            if (recentMessages.length > 0) {
              const res = await fetch('/api/ai/news', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ recentMessages })
              });
              const data = await res.json();
              if (data.news) {
                setNewsTicker(data.news);
                // Fail silently if not admin
                setDoc(newsRef, { news: data.news, updatedAt: now }).catch(e => console.warn('Could not cache news (non-admin)'));
              } else {
                setNewsTicker("Galactic sector quiet. No new reports.");
              }
            } else {
              setNewsTicker("Galactic sector quiet. No new reports.");
            }
          } catch(e) {
            console.error(e);
            setNewsTicker("Holonet transmission interrupted. Offline.");
          }
        }
      }).catch(e => {
        console.error(e);
        setNewsTicker("Holonet offline. Signal lost.");
      });`;

content = content.replace(oldFetch, newFetch);
writeFileSync('src/components/Dashboard.tsx', content);
