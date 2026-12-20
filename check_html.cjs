const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 10000 });
    const content = await page.content();
    console.log("BODY LEN:", content.length);
    console.log("BODY SNIPPET:", content.substring(content.indexOf('id="root"'), content.indexOf('id="root"') + 500));
  } catch (e) {
    console.log(e);
  }
  await browser.close();
})();
