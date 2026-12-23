const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '../dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const server = http.createServer(async (req, res) => {
 try {
  const url = new URL(req.url, 'http://localhost');
  const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  const data = await fs.readFile(file);
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  res.end(data);
 } catch {
  res.writeHead(404).end();
 }
});

(async () => {
 await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
 let browser;
 try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const response = await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
  assert.equal(response.status(), 200);
  await page.waitForSelector('#content canvas');
  await page.waitForFunction(() => window.Phaser?.GAMES[0]?.state?.getCurrentState()?.logo);
  const x = () => page.evaluate(() => window.Phaser.GAMES[0].state.getCurrentState().logo.x);
  const before = await x();
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowRight');
  const after = await x();
  assert.ok(after > before, `Logo did not move right: ${before} -> ${after}`);
  assert.deepEqual(errors, []);
  console.log(`Game rendered and ArrowRight moved the logo: ${before} -> ${after}`);
 } finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
 }
})().catch(error => { console.error(error); process.exitCode = 1; });
