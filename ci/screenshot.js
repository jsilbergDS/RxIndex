// Screenshot a card with the source viewer open, for the Methods page.
// Run by .github/workflows/screenshot.yml (Playwright + Chromium on the GitHub runner).
// Usage: node ci/screenshot.js [APP_KEY] [OUT_PNG]
const { chromium } = require('playwright');

(async () => {
  const app = process.argv[2] || 'BLA761269';            // Leqembi
  const out = process.argv[3] || 'content/card_screenshot.png';
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  await page.goto('https://rxindex.ai/', { waitUntil: 'networkidle', timeout: 180000 });
  await page.click(`.drug-item[data-app-key="${app}"]`);
  await page.waitForSelector(`.card.active[data-app-key="${app}"]`);
  // first citation in the card's pivotal-evidence section
  const cite = page.locator(`xpath=(//div[contains(@class,"card") and contains(@class,"active")]` +
    `//div[contains(@class,"section-label")][contains(.,"PIVOTAL")]/following::a[contains(@class,"qlink")])[1]`);
  await cite.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -160));
  await cite.click();
  await page.waitForFunction(() => {
    const f = document.getElementById('pdf-frame');
    return f && f.src && f.src.includes('/doc/');
  }, null, { timeout: 30000 });
  await page.waitForTimeout(3000);                         // doc load + jump to cited line
  await page.screenshot({ path: out });
  await browser.close();
  console.log('saved', out);
})();
