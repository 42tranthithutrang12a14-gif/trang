// Dựng PDF + PNG từ file HTML. Dùng: node render.js <đường-dẫn-file.html>
const { chromium } = require('playwright-core');
const path = require('path'); const fs = require('fs');
const EXE = process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const htmlPath = path.resolve(process.argv[2]);
const outPdf = htmlPath.replace(/\.html$/, '.pdf');
(async () => {
  const browser = await chromium.launch({ executablePath: EXE });
  const page = await browser.newPage({ viewport: { width: 900, height: 1273 }, deviceScaleFactor: 2 });
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle' });
  await page.pdf({ path: outPdf, format: 'A4', printBackground: true });
  await browser.close();
  console.log(outPdf);
})();
