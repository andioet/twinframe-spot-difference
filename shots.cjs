// Screenshot + playtest driver. Serves game/ on a spare port, opens it in
// real Chrome via puppeteer-core, clicks through menu -> hunt -> hint ->
// pause to prove the game plays, then takes the four handed-in screenshots
// at 1280x720 JPEG from the game's own ?shot= staging states.
// Usage: node shots.cjs [--check-only]
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('/home/hatch/workspace/makefun/token-radar-01/node_modules/puppeteer-core');

const root = path.join(__dirname, 'game');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  fs.readFile(path.join(root, rel), (err, body) => {
    if (err) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': types[path.extname(rel)] || 'application/octet-stream' });
    res.end(body);
  });
});

async function main() {
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const browser = await puppeteer.launch({
    executablePath: '/home/hatch/.cache/puppeteer/chrome/linux-158.0.8127.91/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console: ${msg.text()}`); });

  // --- playtest: menu -> first picture -> find -> wrong -> hint -> pause
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'load', timeout: 20000 });
  await new Promise((r) => setTimeout(r, 600));
  await page.mouse.click(250, 300); // first scene card
  await new Promise((r) => setTimeout(r, 500));
  await page.mouse.click(36 + 82, 124 + 84); // lighthouse lamp difference (left panel)
  await new Promise((r) => setTimeout(r, 400));
  await page.mouse.click(652 + 300, 124 + 60); // empty sky: a mistake
  await new Promise((r) => setTimeout(r, 400));
  await page.keyboard.press('h'); // hint
  await new Promise((r) => setTimeout(r, 400));
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 300));
  await page.keyboard.press('p'); // pause overlay
  await new Promise((r) => setTimeout(r, 300));
  await page.keyboard.press('Escape');
  await page.keyboard.down('b'); // blink-compare
  await new Promise((r) => setTimeout(r, 300));
  await page.keyboard.up('b');
  const status = await page.$eval('#status', (el) => el.textContent);
  console.log('playtest status line:', status);

  if (!process.argv.includes('--check-only')) {
    const shots = JSON.parse(fs.readFileSync(path.join(__dirname, 'shots.json'), 'utf8'));
    for (const shot of shots) {
      await page.goto(`http://localhost:${port}/${shot.query}`, { waitUntil: 'load', timeout: 20000 });
      await new Promise((r) => setTimeout(r, 900));
      const file = path.join(__dirname, 'screenshots', shot.name);
      await page.screenshot({ path: file, type: 'jpeg', quality: 88 });
      console.log('shot', shot.name, fs.statSync(file).size, 'bytes');
    }
  }
  await browser.close();
  server.close();
  if (errors.length) {
    console.error('PAGE ERRORS:\n' + errors.join('\n'));
    process.exit(1);
  }
  console.log('no page errors');
}

main().catch((err) => { console.error(err); process.exit(1); });
