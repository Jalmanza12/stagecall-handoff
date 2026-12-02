// Regression check for PR #4 (commit 5bec8d9): a browser holding an older, cached api.js
// (no isDemo / demoReady helpers) paired with a newer index.html.
// Expected: the Profile tab opens and shows "Signed in as …"; no page errors.
import fs from 'node:fs';

export default async ({ phone, signIn, shot, note, BASE }) => {
  const label = process.env.LABEL || 'run';
  const errors = [];
  const p = await phone();
  p.on('pageerror', e => errors.push(e.message));
  await signIn(p, 'artist');
  await p.click('[data-act="tab"][data-val="profile"]').catch(e => errors.push('click: ' + e.message));
  await p.waitForTimeout(1500);
  const txt = await p.locator('#app').innerText();
  const profileOk = /Signed in as mara-voss@example\.com/.test(txt) && /UPCOMING/i.test(txt);
  await shot(p, `${label}-profile`);
  const result = {
    label, base: BASE, when: new Date().toISOString(),
    expected: 'Profile tab shows Mara Voss, "Signed in as …" and Upcoming; no page errors',
    actual: profileOk ? 'Profile rendered with "Signed in as mara-voss@example.com" and Upcoming' : 'Profile did not render (screen stayed on previous tab or blank)',
    pageErrors: [...new Set(errors)],
  };
  result.pass = profileOk && errors.length === 0;
  note(`${result.pass ? 'PASS' : 'FAIL'} ${label}: ${result.actual}; errors: ${JSON.stringify(result.pageErrors)}`);
  fs.writeFileSync(process.env.RESULTS, JSON.stringify(result, null, 2));
  process.exitCode = result.pass ? 0 : 1;
};
