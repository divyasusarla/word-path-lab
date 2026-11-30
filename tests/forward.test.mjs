// Checks that every old Word Path address forwards to the same place in Learning Labs, keeping ? and #.
// Serves this folder the way GitHub Pages does (under /word-path-lab/, with 404.html for anything missing),
// opens each old address in a real browser, and waits for it to arrive. The new site is stubbed, so nothing
// leaves the machine. Run: npm install --no-save --no-package-lock playwright@1.65.1 && node tests/forward.test.mjs
// BROWSER=webkit runs it in Safari's engine.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, webkit } from 'playwright';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const same = fs.readFileSync(path.join(root, 'index.html'), 'utf8') === fs.readFileSync(path.join(root, '404.html'), 'utf8');
const NEW = 'https://divyasusarla.github.io/learning-labs/';
const CASES = [
  ['', NEW + 'word-path/'],
  ['index.html', NEW + 'word-path/'],
  ['?test&level=7&rounds=2', NEW + 'word-path/?test&level=7&rounds=2'],
  ['tests/?run', NEW + 'word-path/tests/?run'],
  ['tools/record.html', NEW + 'word-path/tools/record.html'],
  ['tools/checklist.html#notes', NEW + 'word-path/tools/checklist.html#notes'],
  ['versions/', NEW + 'word-path/versions/'],
  ['versions/v4.0/?test', NEW + 'word-path/versions/v4.0/?test'],
  ['learning-labs/PRINCIPLES.md', NEW + 'PRINCIPLES.md']
];

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://local');
  let rel = u.pathname.startsWith('/word-path-lab/') ? u.pathname.slice('/word-path-lab/'.length) : null;
  if (rel === '') rel = 'index.html';
  const file = rel && path.join(root, rel);
  const found = file && file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile();
  res.writeHead(found ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(found ? file : path.join(root, '404.html')));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const local = `http://127.0.0.1:${server.address().port}/word-path-lab/`;

const isWebkit = process.env.BROWSER === 'webkit';
const browser = isWebkit ? await webkit.launch() : await chromium.launch({ channel: process.env.CHROME_CHANNEL || undefined });
const context = await browser.newContext();
await context.route(`${NEW}**`, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>Learning Labs</title>' }));
console.log(`Running in ${isWebkit ? 'WebKit (Safari engine)' : 'Chrome'}`);

let failed = 0;
const check = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? '✓' : '✗'} ${name}${ok || !detail ? '' : `\n    ${detail}`}`); };
check(same, 'index.html and 404.html are the same page');
for (const [from, to] of CASES) {
  const page = await context.newPage();
  try {
    await page.goto(local + from);
    await page.waitForURL(to, { timeout: 5000 });
    check(true, `/word-path-lab/${from} → ${to.replace(NEW, 'learning-labs/')}`);
  } catch (e) {
    check(false, `/word-path-lab/${from} → ${to.replace(NEW, 'learning-labs/')}`, `ended at ${page.url()}`);
  }
  await page.close();
}
const noJs = await browser.newContext({ javaScriptEnabled: false });
const p = await noJs.newPage();
await p.goto(local + 'versions/v4.0/');
check(await p.locator('a', { hasText: 'Open Word Path' }).count() === 1 && /moved/.test(await p.title()), 'without JavaScript, the page says Word Path has moved and links to it');

await browser.close(); server.close();
console.log(`\n${CASES.length + 2 - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
