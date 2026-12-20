const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');
const fs = require('fs');

const firebaseConfig = JSON.parse(fs.readFileSync('firebase-applet-config.json', 'utf8'));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function run() {
  const snapshot = await getDocs(collection(db, 'store_items'));
  const docs = snapshot.docs;
  for (let i = 0; i < Math.min(10, docs.length); i++) {
    console.log(docs[i].data().name, "->", docs[i].data().imageUrl);
  }
  process.exit(0);
}
run().catch(e => { console.error(e); process.exit(1); });
