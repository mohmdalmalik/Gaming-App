// Shared launcher for quick headless checks (tests/*.mjs): Chromium with SwiftShader, the three.js
// CDN served from tests/node_modules/three, console errors collected.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const threeDir = path.join(here, 'node_modules/three');
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.186.0/';
const chrome = [process.env.CHROME_PATH, '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].filter(Boolean).find(fs.existsSync);

// First-match tips (src/ui/tips.js) are Off in every check unless it asks for them (`tips: true`, as
// tests/tips-check.mjs does): before each page loads, the saved settings get tips 'off' (if they say
// nothing about tips yet), so no tip card ever sits over what a check looks at or taps.
export const tipsOff = () => {
  try {
    const key = 'hotelEscape.settings.v1';
    const saved = JSON.parse(localStorage.getItem(key) || '{}') || {};
    if (saved.tips == null) localStorage.setItem(key, JSON.stringify({ ...saved, tips: 'off' }));
  } catch { /* no storage on this page */ }
};

// The turn passes by itself a beat after the player's last action (auto end turn, src/main.js). A check
// that spends all the actions and then taps End turn itself would race that beat, so before each page loads
// the page is told not to (window.__noAutoEnd) unless the check asks for it (`autoEnd: true`, as
// tests/browser-turnflow.mjs does). Browsers a check opens itself add this script the way they add tipsOff.
export const autoEndOff = () => { window.__noAutoEnd = true; };

// A player profile (src/account/account.js) in every check unless it asks for none (`profile: false`, as
// tests/browser-profile.mjs does for the first-run register): before each page loads, a saved profile
// 'tester' (a fixed free look: the Tuxedo in its own colours) is put in place if there is none yet, so the
// menu opens on the main screen, never on "Sign the register". `profile: { username, avatar }` seeds that.
export const TEST_PROFILE = {
  version: 1, id: 'local-test', username: 'tester',
  avatar: { v: 1, base: 'victor', skin: 'fair', hair: 'black', eyes: 'classic', glasses: 'none', frame: 'tortoise', main: 'midnight', accent: 'black', metal: 'gold' },
  inventory: [], createdAt: '2026-10-12T00:00:00.000Z', updatedAt: '2026-10-12T00:00:00.000Z', nameChangedAt: '2026-10-12T00:00:00.000Z',
};
export const profileOn = (profile) => {
  try {
    const key = 'hotelEscape.profile.v1';
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(profile));
  } catch { /* no storage on this page */ }
};

// `args`: more Chromium switches (tests/coop-menu-check.mjs maps a made-up host name to 127.0.0.1 with one, so the page
// runs as it does on the live site, where the host is not localhost).
// Not the game's: headless Chromium's software graphics remark on their own speed whenever a picture is read back (the
// portraits, which are read without waiting, and a test's own screenshots). Seen since Chromium 159, with v0.17 too.
export const browserNote = /GL Driver Message \(OpenGL, Performance, .*GPU stall due to ReadPixels/;
export async function launch({ width = 1180, height = 820, touch = true, tips = false, profile = true, reducedMotion = null, autoEnd = false, args = [] } = {}) {
  const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', ...args] });
  // (`reducedMotion: 'reduce'`: the device's Reduce Motion setting is on, prefers-reduced-motion: src/motion.js)
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, ...(reducedMotion ? { reducedMotion } : {}) });
  if (!tips) await context.addInitScript(tipsOff);
  if (!autoEnd) await context.addInitScript(autoEndOff);
  if (profile) await context.addInitScript(profileOn, profile === true ? TEST_PROFILE : { ...TEST_PROFILE, ...profile });
  const page = await context.newPage();
  const messages = [];
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !browserNote.test(m.text())) messages.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => messages.push(`pageerror: ${e.message}`));
  page.on('requestfailed', r => messages.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
  await page.route(`${CDN}**`, route => {
    const rel = route.request().url().slice(CDN.length).split('?')[0];
    const file = path.join(threeDir, rel);
    route.fulfill(fs.existsSync(file) ? { status: 200, contentType: 'application/javascript', body: fs.readFileSync(file) } : { status: 404, body: 'x' });
  });
  return { browser, page, messages };
}

// Wait until something in the page is true (a function run in the page), for at most `timeout` ms. Resolves true when
// it became true and false when it did not, and never throws: the check that comes next still reports a failure in its
// own words. It replaces a fixed pause that guessed how long a slow (1-3 frames a second) machine needs: the check runs
// the moment the thing is ready, and as late as `timeout`. NOT for "nothing happens" checks: those must wait the whole time.
export const settle = (page, fn, arg, timeout = 15000) =>
  page.waitForFunction(fn, arg, { timeout, polling: 100 }).then(() => true, () => false);
// The same for a condition read in Node (a list of requests the test keeps, say).
export async function settleNode(cond, timeout = 15000, every = 100) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { if (await cond()) return true; await new Promise(r => setTimeout(r, every)); }
  return !!(await cond());
}

// --- The main menu's Single player screen (src/ui/menu.js) ----------------------------------------------------
// Play with bots and Practice alone sit on the Single player screen now; the main menu has Single player and Co-op.
// openSinglePlayer(page) waits until Single player can be tapped (the hotel has opened: the same moment Play with bots
// and Practice alone stop being dimmed), taps it, and waits until its screen is up and past the moment a screen ignores
// a tap (src/ui/tapGuard.js), so the next tap counts. Already there: nothing to do. Resolves true once it is showing.
export async function openSinglePlayer(page, { timeout = 120000 } = {}) {
  const showing = () => page.evaluate(() => { const s = document.getElementById('menu-single'); return !!s && !s.hidden && !document.getElementById('menu').hidden; });
  await page.waitForFunction(() => { const b = document.getElementById('btn-menu-single'); return (!!b && !b.disabled) || !document.getElementById('menu-single')?.hidden; }, null, { timeout, polling: 100 });
  for (let i = 0; i < 8 && !(await showing()); i++) {
    // (a tap in a screen's first moments is ignored: tried again until it takes; a busy machine may need a while
    // before the button stands still enough to be tapped)
    if (await page.isVisible('#btn-menu-single')) await page.click('#btn-menu-single', { timeout: 30000 }).catch(() => {});
    await page.waitForFunction(() => !document.getElementById('menu-single').hidden, null, { timeout: 1500, polling: 50 }).catch(() => {});
  }
  if (!(await showing())) return false;
  await page.waitForTimeout(GUARD_WAIT);
  return true;
}

// --- Taps that take two steps now (src/ui/handoff.js, src/hud.js) -------------------------------------------
// A screen ignores a second tap that comes within 300 ms of the one before (src/ui/tapGuard.js), so a check
// that taps twice in a row waits a little longer than that between them.
export const GUARD_WAIT = 350;

// Give a card in a trade: tap the card, then the button that names it ("Give the Lantern", "Give your soul").
// `tile`: the card to tap (default: the first). Resolves with the button's words.
export async function giveCard(page, tile = '#offer-cards .card-tile', { timeout = 4000 } = {}) {
  const lifted = () => page.waitForFunction(() => { const b = document.getElementById('btn-offer-give'); return !!b && !b.hidden && !b.disabled; }, null, { timeout: 700, polling: 50 }).then(() => true, () => false);
  // (a tap in the screen's first moments is ignored, so a tap that did not lift the card is tried again)
  let ok = false;
  for (let i = 0; i < 6 && !ok; i++) { await page.click(tile, { timeout }); ok = await lifted(); }
  if (!ok) throw new Error('giveCard: tapping the card did not lift it');
  const label = await page.textContent('#btn-offer-give');
  await page.waitForTimeout(GUARD_WAIT);
  await page.click('#btn-offer-give', { timeout });
  return label;
}

// The end-of-turn discard screen (src/ui/discard.js): discard the first card, a step at a time (pick it, then
// confirm), until the hand is down to the limit. The discard that gets there finishes the screen by itself: the card
// is seen leaving for half a second (the overlay has the class `leaving`), then it closes and the turn passes, so
// there is no "Keep these 6" to tap. Resolves true once it has closed (false if it did not within `timeout`).
export async function discardDown(page, { timeout = 15000 } = {}) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const s = await page.evaluate(() => { const o = document.getElementById('discard-overlay'); return !o || o.hidden ? 'closed' : o.classList.contains('leaving') ? 'leaving' : 'open'; });
    if (s === 'closed') return true;
    if (s === 'open') {
      await page.click('#discard-cards .card-tile', { timeout: 3000 });
      await page.waitForTimeout(80);
      await page.click('#btn-discard-done', { timeout: 3000 });
    }
    await page.waitForTimeout(120);
  }
  return false;
}

// End turn: tap the button; with actions left it asks first ("You still have 3 actions. End turn?"), so
// answer End turn. Resolves true when it asked. (`answer: 'keep'` taps Keep playing instead.)
export async function endTurn(page, { answer = 'end', timeout = 4000 } = {}) {
  await page.click('#btn-end-turn', { timeout });
  const asked = await page.waitForFunction(() => {
    const bar = document.getElementById('confirm-bar');
    return !!bar && !bar.hidden && /End turn\?$/.test(document.getElementById('confirm-text').textContent);
  }, null, { timeout: 700, polling: 50 }).then(() => true, () => false);
  if (asked) {
    await page.waitForTimeout(GUARD_WAIT);
    await page.click(answer === 'keep' ? '#btn-confirm-cancel' : '#btn-confirm-move', { timeout });
  }
  return asked;
}
