import puppeteer from 'puppeteer';
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  page.on('console', msg => {
    if (msg.type() === 'error') {
       console.log('BROWSER CONSOLE ERROR:', msg.text());
    }
  });
  page.on('pageerror', err => console.log('BROWSER PAGE ERROR:', err.toString()));
  
  await page.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  
  // Try to find a ship link and click it
  const links = await page.$$eval('a', as => as.map(a => a.href));
  const shipLink = links.find(l => l.includes('/ship/'));
  if (shipLink) {
    console.log("Navigating to", shipLink);
    await page.goto(shipLink, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));
  } else {
    console.log("No ship link found.");
  }
  
  await browser.close();
})();
