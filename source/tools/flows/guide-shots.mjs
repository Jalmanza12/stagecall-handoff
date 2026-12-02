// Captures the user-guide screenshots from the live app, with the control to tap outlined
// (a yellow box and a numbered badge drawn on the real page just before the capture).
// Same apply → book workflow as the tests; ends by undoing the booking and withdrawing.
const GIG = '30000000-0000-0000-0000-000000000001'; // The Corner Stage · Singer · Fri 8 PM · $180

async function mark(page, selector, n) {
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  await page.evaluate(([sel, n]) => {
    document.querySelectorAll('.guide-mark').forEach(e => e.remove());
    const el = document.querySelector(sel); if (!el) return;
    const r = el.getBoundingClientRect();
    const box = document.createElement('div'); box.className = 'guide-mark';
    Object.assign(box.style, { position: 'fixed', left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px',
      border: '4px solid #FFF200', outline: '3px solid #1A1714', borderRadius: '8px', zIndex: 99999, pointerEvents: 'none' });
    const b = document.createElement('div'); b.className = 'guide-mark'; b.textContent = n;
    Object.assign(b.style, { position: 'fixed', left: Math.max(4, r.left - 18) + 'px', top: Math.max(4, r.top - 18) + 'px', width: '34px', height: '34px', borderRadius: '50%',
      background: '#FFF200', color: '#1A1714', border: '3px solid #1A1714', font: '700 18px/28px Archivo, sans-serif', textAlign: 'center', zIndex: 100000, pointerEvents: 'none' });
    document.body.append(box, b);
  }, [selector, String(n)]);
}
const unmark = p => p.evaluate(() => document.querySelectorAll('.guide-mark').forEach(e => e.remove()));

export default async ({ phone, signIn, shot, note }) => {
  const S = (p, name) => shot(p, 'guide-' + name, { wait: 300 });

  // Setup
  const a = await phone();
  await mark(a, '[data-act="authMode"][data-val="signup"]', 1); await S(a, '01-create-account-tab'); await unmark(a);
  await a.click('[data-act="authMode"][data-val="signup"]');
  await mark(a, '[data-act="pick"][data-key="role"][data-val="venue"]', 2); await S(a, '02-sign-up-form'); await unmark(a);
  await a.click('[data-act="authMode"][data-val="signin"]');

  // Artist applies
  await signIn(a, 'artist');
  await a.click('[data-act="tab"][data-val="gigs"]').catch(() => {});
  const vbtn = a.locator('[data-act="gigsView"][data-val="venues"]'); if (await vbtn.count()) await vbtn.click();
  await mark(a, `[data-act="apply"][data-id="${GIG}"]`, 1); await S(a, '05-artist-apply'); await unmark(a);
  await a.click(`[data-act="apply"][data-id="${GIG}"]`);
  await a.waitForFunction(id => /withdraw/i.test(document.querySelector(`[data-act="apply"][data-id="${id}"]`)?.innerText || ''), GIG, { timeout: 10000 });
  await a.waitForTimeout(2600); // let the toast clear
  await mark(a, `[data-act="apply"][data-id="${GIG}"]`, 2); await S(a, '06-artist-applied'); await unmark(a);

  // Venue posts (form only) and books
  const v = await phone();
  await signIn(v, 'venue');
  await mark(v, '[data-act="openSheet"][data-val="Singer"]', 1); await S(v, '03-venue-post-tile'); await unmark(v);
  await v.click('[data-act="openSheet"][data-val="Singer"]');
  await v.waitForTimeout(600);
  await mark(v, '[role="dialog"] [data-act="post"]', 2); await S(v, '04-venue-post-form'); await unmark(v);
  await v.keyboard.press('Escape'); await v.waitForTimeout(400);
  await mark(v, `[data-act="review"][data-id="${GIG}"]`, 1); await S(v, '07-venue-your-gigs'); await unmark(v);
  await v.click(`[data-act="review"][data-id="${GIG}"]`);
  await v.waitForSelector(`[data-act="book"][data-id="${GIG}"]`);
  await mark(v, `[data-act="book"][data-id="${GIG}"]`, 2); await S(v, '08-venue-book'); await unmark(v);
  await v.click(`[data-act="book"][data-id="${GIG}"]`);
  await v.waitForFunction(() => /is booked for this gig/.test(document.querySelector('[role="dialog"]')?.innerText || ''), null, { timeout: 10000 });
  await v.waitForTimeout(2600);
  await mark(v, `[data-act="unbook"][data-id="${GIG}"]`, 3); await S(v, '09-venue-booked'); await unmark(v);

  // Artist sees it
  await a.reload({ waitUntil: 'networkidle' }); await a.waitForSelector('[data-act="tab"]');
  await a.click('[data-act="tab"][data-val="gigs"]');
  await a.waitForFunction(() => (document.querySelector('#app').innerText.match(/SEE YOU THERE/gi) || []).length >= 2, null, { timeout: 15000 });
  await a.evaluate(() => { const el = [...document.querySelectorAll('#app *')].find(e => /see you there/i.test(e.textContent) && e.children.length === 0); el?.setAttribute('data-guide', 'booked'); });
  await mark(a, '[data-guide="booked"]', 1); await S(a, '10-artist-booked'); await unmark(a);
  await a.click('[data-act="tab"][data-val="profile"]'); await a.waitForTimeout(800);
  await a.evaluate(() => { const el = [...document.querySelectorAll('#app *')].find(e => /^upcoming$/i.test(e.textContent.trim()) && e.children.length === 0); el?.setAttribute('data-guide', 'up'); });
  await mark(a, '[data-guide="up"]', 2); await S(a, '11-artist-upcoming'); await unmark(a);

  // Clean up
  await v.click(`[data-act="unbook"][data-id="${GIG}"]`); await v.waitForTimeout(1500);
  await a.click('[data-act="tab"][data-val="gigs"]'); await a.reload({ waitUntil: 'networkidle' }); await a.waitForSelector('[data-act="tab"]'); await a.waitForTimeout(1500);
  await a.click('[data-act="tab"][data-val="gigs"]');
  await a.click(`[data-act="apply"][data-id="${GIG}"]`);
  await a.waitForFunction(id => /^apply$/i.test(document.querySelector(`[data-act="apply"][data-id="${id}"]`)?.innerText.trim() || ''), GIG, { timeout: 10000 });
  note('cleanup done: gig open, application withdrawn');
};
