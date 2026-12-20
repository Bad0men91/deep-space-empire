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
    
    const bodyHtml = await page.evaluate(() => document.body.innerHTML);
    if (bodyHtml.includes('ErrorBoundary caught an error') || bodyHtml.includes('Something went wrong')) {
      console.log('REACT ERROR DETECTED ON INITIAL LOAD!');
    } else {
      console.log('Loaded strongholds. Clicking property if exists...');
      
      const propertiesText = await page.evaluate(() => {
         const btns = Array.from(document.querySelectorAll('button'));
         const propBtn = btns.find(b => b.textContent.includes('Access Stronghold') || b.textContent.includes('Buy'));
         if (propBtn) {
            propBtn.click();
            return propBtn.textContent;
         }
         return 'none';
      });
      console.log('Clicked:', propertiesText);
      
      await new Promise(r => setTimeout(r, 1000));
      
      const newHtml = await page.evaluate(() => document.body.innerHTML);
      if (newHtml.includes('ErrorBoundary') || newHtml.includes('Something went wrong')) {
         console.log('REACT ERROR DETECTED AFTER CLICK!');
      } else {
         console.log('No react error after click.');
      }
    }
    
    await browser.close();
  } catch (err) {
    console.error('PUPPETEER SCRIPT ERROR:', err);
  }
})();
