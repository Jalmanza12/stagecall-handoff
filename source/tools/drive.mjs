// Drives the real StageCall app in headless Chrome and saves screenshots.
// Usage: STAGECALL_PW=... node drive.mjs <script.mjs> [baseUrl]
// The demo password comes from the environment (macOS Keychain); it is never written to disk.
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const scriptFile = path.resolve(process.argv[2]);
const BASE = process.argv[3] || 'https://jmainord-cell.github.io/StageCall-App/';
const OUT = path.resolve(process.env.SHOTS || path.join(path.dirname(new URL(import.meta.url).pathname), '../../evidence/screenshots'));
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const log = [];
function note(msg) { const line = new Date().toISOString() + '  ' + msg; log.push(line); console.log(line); }

async function phone(opts = {}) {
  const ctx = await browser.newContext({
    viewport: opts.desktop ? { width: 1366, height: 860 } : { width: 390, height: 844 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
    isMobile: !opts.desktop, hasTouch: !opts.desktop,
  });
  const page = await ctx.newPage();
  page.on('response', r => { if (r.status() >= 400) note('HTTP ' + r.status() + ' ' + r.url()); });
  page.on('pageerror', e => note('PAGE ERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') note('console error: ' + m.text()); });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  return page;
}

async function signIn(page, who) {
  const email = who === 'venue' ? 'corner-stage@example.com' : 'mara-voss@example.com';
  await page.fill('#f-email', email);
  await page.fill('#f-password', process.env.STAGECALL_PW);
  await page.click('[data-act="signIn"]');
  await page.waitForSelector('[data-act="tab"]', { timeout: 20000 });
  await page.waitForTimeout(1500);
  note('signed in as ' + email);
}

async function shot(page, name, opts = {}) {
  await page.waitForTimeout(opts.wait ?? 800);
  const file = path.join(OUT, name + '.png');
  await page.screenshot({ path: file, fullPage: !!opts.full });
  note('screenshot ' + path.relative(process.cwd(), file));
}

const run = (await import(scriptFile)).default;
try {
  await run({ browser, phone, signIn, shot, note, BASE });
} finally {
  await browser.close();
  if (process.env.LOG) fs.appendFileSync(process.env.LOG, log.join('\n') + '\n');
}
