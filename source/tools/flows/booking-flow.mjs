// Workflow 1 (artist applies) + Workflow 2 (venue books, artist sees it), on the live app
// with the two fictional sample accounts. Ends by undoing the booking and withdrawing the
// application, so the shared sample data is left as it was found.
import fs from 'node:fs';

const GIG = '30000000-0000-0000-0000-000000000001'; // The Corner Stage · Singer · Fri 8 PM · $180

export default async ({ phone, signIn, shot, note }) => {
  const results = [];
  const check = (id, expected, actual, pass) => { results.push({ id, expected, actual, pass }); note(`${pass ? 'PASS' : 'FAIL'} ${id}: ${actual}`); };
  const text = p => p.locator('#app').innerText();

  // ---- guide: the front door ----
  const artist = await phone();
  await shot(artist, '01-sign-in');
  await artist.click('[data-act="authMode"][data-val="signup"]');
  await shot(artist, '02-create-account');
  await artist.click('[data-act="authMode"][data-val="signin"]');
  await artist.click('[data-act="demo"][data-val="venue"]');
  await artist.waitForTimeout(600);
  const demoToast = await artist.locator('body').innerText();
  check('demo-button', 'Try as a venue signs in to the sample venue',
    /isn’t switched on yet/.test(demoToast) ? 'Toast: "The sample login isn’t switched on yet" (no demo password set in api.js)' : 'signed in', !/isn’t switched on yet/.test(demoToast));
  await shot(artist, '03-demo-button-not-on', { wait: 200 });
  await artist.reload({ waitUntil: 'networkidle' });

  // ---- reset: an interrupted earlier run may have left the gig booked ----
  {
    const v = await phone(); await signIn(v, 'venue');
    await v.click(`[data-act="review"][data-id="${GIG}"]`); await v.waitForTimeout(800);
    if (await v.locator(`[data-act="unbook"][data-id="${GIG}"]`).count()) { await v.click(`[data-act="unbook"][data-id="${GIG}"]`); await v.waitForTimeout(1500); note('reset: undid leftover booking'); }
    await v.context().close();
  }

  // ---- Workflow 1: artist finds a gig and applies ----
  await signIn(artist, 'artist');
  // if an earlier, interrupted run left an application behind, withdraw it first
  if (/withdraw/i.test(await artist.locator(`[data-act="apply"][data-id="${GIG}"]`).innerText())) {
    await artist.click(`[data-act="apply"][data-id="${GIG}"]`); await artist.waitForTimeout(1500); note('reset: withdrew leftover application');
  }
  await shot(artist, '04-artist-gigs');
  const card = artist.locator(`[data-act="apply"][data-id="${GIG}"]`);
  const before = await card.innerText();
  check('W1-start', 'Corner Stage Fri gig shows an Apply button', `button says "${before}"`, /apply/i.test(before));
  const t0 = Date.now();
  await card.click();
  await artist.waitForFunction(id => /withdraw/i.test(document.querySelector(`[data-act="apply"][data-id="${id}"]`)?.innerText || ''), GIG, { timeout: 10000 }).catch(() => {});
  note(`apply round-trip: ${Date.now() - t0} ms`);
  const after = await artist.locator(`[data-act="apply"][data-id="${GIG}"]`).innerText().catch(() => '(button gone)');
  check('W1-applied', 'Button changes to "Withdraw application"', `button says "${after}"`, /withdraw/i.test(after));
  await artist.locator(`[data-act="apply"][data-id="${GIG}"]`).scrollIntoViewIfNeeded();
  await shot(artist, '05-artist-applied');
  await artist.reload({ waitUntil: 'networkidle' }); await artist.waitForSelector('[data-act="tab"]'); await artist.waitForTimeout(1500);
  await artist.click('[data-act="tab"][data-val="gigs"]');
  const persisted = await artist.locator(`[data-act="apply"][data-id="${GIG}"]`).innerText().catch(() => '(button gone)');
  check('W1-persists', 'After a page refresh the application is still there', `button says "${persisted}"`, /withdraw/i.test(persisted));
  await artist.click('[data-act="tab"][data-val="profile"]');
  const prof1 = await text(artist);
  check('W1-profile', 'Profile → Waiting to hear back lists The Corner Stage', /WAITING TO HEAR BACK\s+The Corner Stage/i.test(prof1) ? 'listed under Waiting to hear back' : 'not listed', /WAITING TO HEAR BACK\s+The Corner Stage/i.test(prof1));
  await shot(artist, '06-artist-waiting');

  // ---- Workflow 2: venue reviews and books ----
  const venue = await phone();
  await signIn(venue, 'venue');
  await shot(venue, '07-venue-gigs');
  await venue.click('[data-act="openSheet"][data-val="Singer"]');
  await shot(venue, '08-venue-post-form');
  await venue.keyboard.press('Escape');
  await venue.waitForTimeout(400);
  await venue.click(`[data-act="review"][data-id="${GIG}"]`);
  await venue.waitForSelector(`[data-act="book"][data-id="${GIG}"]`);
  const sheet1 = await venue.locator('[role="dialog"]').innerText();
  check('W2-applicant', 'Review sheet lists Mara Voss with Decline / Book', /Mara Voss/.test(sheet1) ? 'Mara Voss listed with Decline and Book' : 'Mara not listed', /Mara Voss/.test(sheet1));
  await shot(venue, '09-venue-review');
  const t1 = Date.now();
  await venue.click(`[data-act="book"][data-id="${GIG}"]`);
  await venue.waitForFunction(() => /is booked for this gig/.test(document.querySelector('[role="dialog"]')?.innerText || ''), null, { timeout: 10000 }).catch(() => {});
  note(`book round-trip: ${Date.now() - t1} ms`);
  const sheet2 = await venue.locator('[role="dialog"]').innerText();
  check('W2-booked', 'Banner "Mara Voss is booked for this gig"', /Mara Voss is booked/.test(sheet2) ? 'banner shown, status BOOKED' : sheet2.slice(0, 120), /Mara Voss is booked/.test(sheet2));
  await shot(venue, '10-venue-booked');

  await artist.reload({ waitUntil: 'networkidle' }); await artist.waitForSelector('[data-act="tab"]');
  await artist.click('[data-act="tab"][data-val="gigs"]'); // the app reopens the last tab (Profile)
  await artist.waitForFunction(() => (document.querySelector('#app').innerText.match(/SEE YOU THERE/gi) || []).length >= 2, null, { timeout: 15000 }).catch(() => {});
  const gigsNow = await text(artist);
  check('W2-artist-sees', 'Artist Gigs shows "You’re booked" on the Fri gig', /Fri · 8 PM[\s\S]{0,40}YOU’RE BOOKED/i.test(gigsNow) ? 'Fri gig shows "You’re booked. See you there!"' : 'not shown', /Fri · 8 PM[\s\S]{0,40}YOU’RE BOOKED/i.test(gigsNow));
  await artist.locator('text=/booked\\. see you there/i').first().scrollIntoViewIfNeeded();
  await shot(artist, '11-artist-booked');
  await artist.click('[data-act="tab"][data-val="profile"]');
  const prof2 = await text(artist);
  const ups = (prof2.match(/UPCOMING([\s\S]*?)WAITING/i) || [,''])[1];
  check('W2-profile', 'Profile → Upcoming now lists two Corner Stage shows', `${(ups.match(/The Corner Stage/g) || []).length} Corner Stage show(s) under Upcoming`, (ups.match(/The Corner Stage/g) || []).length === 2);
  await shot(artist, '12-artist-upcoming');

  // context screens for the guide
  await artist.click('[data-act="tab"][data-val="map"]'); await shot(artist, '13-map', { wait: 2500 });
  await artist.click('[data-act="tab"][data-val="reels"]'); await shot(artist, '14-reels', { wait: 1500 });
  await artist.click('[data-act="tab"][data-val="gigs"]');
  await artist.click('[data-act="gigsView"][data-val="musicians"]'); await shot(artist, '15-musicians');
  await artist.click('[data-act="gigsView"][data-val="venues"]');

  // ---- clean up: put the sample data back ----
  await venue.click(`[data-act="unbook"][data-id="${GIG}"]`);
  await venue.waitForTimeout(1500);
  await shot(venue, '16-cleanup-unbooked');
  await artist.reload({ waitUntil: 'networkidle' }); await artist.waitForSelector('[data-act="tab"]'); await artist.waitForTimeout(1500);
  await artist.click('[data-act="tab"][data-val="gigs"]');
  await artist.click('[data-act="gigsView"][data-val="venues"]');
  await artist.click(`[data-act="apply"][data-id="${GIG}"]`);
  await artist.waitForTimeout(1500);
  const end = await artist.locator(`[data-act="apply"][data-id="${GIG}"]`).innerText();
  check('cleanup', 'Booking undone and application withdrawn: button says Apply again', `button says "${end}"`, /^apply$/i.test(end.trim()));

  fs.writeFileSync(process.env.RESULTS || 'results.json', JSON.stringify({ when: new Date().toISOString(), results }, null, 2));
};
