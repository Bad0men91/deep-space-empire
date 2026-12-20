import puppeteer from 'puppeteer';

(async () => {
  try {
    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    
    // Inject mock user
    await page.evaluateOnNewDocument(() => {
      window.localStorage.setItem('firebase:authUser:xxxxx', JSON.stringify({ uid: 'mock', displayName: 'mock' }));
    });
    
    page.on('console', msg => {
      if (msg.type() === 'error') console.log('PAGE ERROR LOG:', msg.text());
    });
    page.on('pageerror', error => console.error('PAGE ERROR:', error.message));
    
    await page.goto('http://localhost:3000/strongholds', { waitUntil: 'domcontentloaded', timeout: 10000 });
    
    await new Promise(r => setTimeout(r, 2000));
    
    // Inject a fake property into React state by finding a way to trigger it?
    // Actually let's just intercept the Firestore queries or mock the DB? Too hard.
    
    await browser.close();
  } catch (err) {
    console.error('PUPPETEER SCRIPT ERROR:', err);
  }
})();
