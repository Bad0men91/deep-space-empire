const fs = require('fs');
let code = fs.readFileSync('src/components/Syndicates.tsx', 'utf8');

code = code.replace(
  "const [newMessage, setNewMessage] = useState('');",
  "const [newMessage, setNewMessage] = useState('');\n  const [showContribute, setShowContribute] = useState(false);\n  const [contributeAmount, setContributeAmount] = useState('');"
);

const oldHandleContribute = `  const handleContribute = async () => {
    if (!auth.currentUser || !mySyndicate) return;
    const amountStr = prompt("How many credits to contribute to the Syndicate bank?");
    const amount = parseInt(amountStr || '0');
    if (isNaN(amount) || amount <= 0) return;
    
    const db = getDb();
    const userRef = doc(db, 'users', auth.currentUser.uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists() || userSnap.data().credits < amount) {
      alert("Insufficient credits.");
      return;
    }
    
    try {
      await updateDoc(userRef, { credits: userSnap.data().credits - amount });
      await updateDoc(doc(db, 'syndicates', mySyndicate.id), { credits: (mySyndicate.credits || 0) + amount });
      setMySyndicate({ ...mySyndicate, credits: (mySyndicate.credits || 0) + amount });
    } catch (e) {
      console.error(e);
    }
  };`;

const newHandleContribute = `  const handleContribute = async () => {
    if (!auth.currentUser || !mySyndicate) return;
    const amount = parseInt(contributeAmount);
    if (isNaN(amount) || amount <= 0) return;
    
    const db = getDb();
    const userRef = doc(db, 'users', auth.currentUser.uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists() || userSnap.data().credits < amount) {
      alert("Insufficient credits.");
      return;
    }
    
    try {
      await updateDoc(userRef, { credits: userSnap.data().credits - amount });
      await updateDoc(doc(db, 'syndicates', mySyndicate.id), { credits: (mySyndicate.credits || 0) + amount });
      setMySyndicate({ ...mySyndicate, credits: (mySyndicate.credits || 0) + amount });
      setShowContribute(false);
      setContributeAmount('');
    } catch (e) {
      console.error(e);
    }
  };`;

code = code.replace(oldHandleContribute, newHandleContribute);

const oldButton = `                <button 
                  onClick={handleContribute}
                  className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-primary)] text-[var(--color-primary)] py-2 text-[10px] uppercase font-bold tracking-widest hover:bg-[var(--color-primary)] hover:text-black transition-colors"
                >
                  Contribute Credits
                </button>`;

const newButton = `                {!showContribute ? (
                  <button 
                    onClick={() => setShowContribute(true)}
                    className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-primary)] text-[var(--color-primary)] py-2 text-[10px] uppercase font-bold tracking-widest hover:bg-[var(--color-primary)] hover:text-black transition-colors"
                  >
                    Contribute Credits
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <input 
                      type="number"
                      value={contributeAmount}
                      onChange={e => setContributeAmount(e.target.value)}
                      placeholder="Amount"
                      className="flex-1 bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white px-2 py-1 font-mono text-xs focus:border-[var(--color-primary)] outline-none"
                    />
                    <button 
                      onClick={handleContribute}
                      className="bg-[var(--color-primary)] text-black px-4 font-bold uppercase tracking-widest text-[10px] hover:bg-white transition-colors"
                    >
                      Send
                    </button>
                    <button 
                      onClick={() => setShowContribute(false)}
                      className="border border-[var(--color-border)] text-[var(--color-primary-muted)] px-3 hover:text-white transition-colors text-[10px] uppercase tracking-widest font-bold"
                    >
                      X
                    </button>
                  </div>
                )}`;

code = code.replace(oldButton, newButton);

fs.writeFileSync('src/components/Syndicates.tsx', code);
