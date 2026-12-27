#!/usr/bin/env node
// Browser smoke test for the MyMavuno homepage demo (Playwright chromium, headless).
// Serves the repo root on 127.0.0.1:<ephemeral> and drives homepage-concept.html.
// Plain Node asserts (no test runner). Any console error or pageerror fails the run.
// Run with: npm run test:smoke   (local fallback browser: set CHROMIUM_PATH=/path/to/chrome)

import http from 'node:http';
import { createReadStream, existsSync, statSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CONTRACT = JSON.parse(readFileSync(path.join(ROOT, 'scripts/ci/contract.json'), 'utf8'));
const RESULTS = path.join(ROOT, 'test-results');
const SHOT_1X1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};
const T = 15000; // generous timeout for individual waits (first paint on a cold CI runner)

/* ---------------------------- static server ---------------------------- */
function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const url = new URL(req.url, 'http://127.0.0.1');
        let rel = decodeURIComponent(url.pathname);
        if (rel === '/favicon.ico') { res.writeHead(200, { 'content-type': 'image/png' }); res.end(SHOT_1X1); return; }
        if (rel.endsWith('/')) rel += 'index.html';
        const file = path.normalize(path.join(ROOT, rel));
        if (!file.startsWith(ROOT) || !existsSync(file) || !statSync(file).isFile()) {
          res.writeHead(404, { 'content-type': 'text/plain' });
          res.end('not found');
          return;
        }
        res.writeHead(200, {
          'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
          'cache-control': 'no-store',
        });
        createReadStream(file).pipe(res);
      } catch {
        res.writeHead(500, { 'content-type': 'text/plain' });
        res.end('server error');
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

/* ---------------------------- browser launch --------------------------- */
async function launchBrowser() {
  const baseArgs = { headless: true };
  try {
    return await chromium.launch(baseArgs);
  } catch (primaryError) {
    const fallback = process.env.CHROMIUM_PATH;
    if (!fallback) throw primaryError;
    console.log(`NOTE  Playwright chromium unavailable (${String(primaryError.message).split('\n')[0]}); using CHROMIUM_PATH=${fallback}`);
    return chromium.launch({ ...baseArgs, executablePath: fallback });
  }
}

/* ---------------------------- page helpers ----------------------------- */
const BASE = (port) => `http://127.0.0.1:${port}`;

async function preparePage(ctx, url, bucket) {
  const page = await ctx.newPage();
  page.on('console', (msg) => { if (msg.type() === 'error') bucket.push(`console.error: ${msg.text()}`); });
  page.on('pageerror', (err) => bucket.push(`pageerror: ${err.message}`));
  // Keep the run deterministic and offline-safe: external fonts/thumbnails/APIs are stubbed.
  await page.route('**/*', (route) => {
    const reqUrl = route.request().url();
    if (reqUrl.startsWith('http://127.0.0.1:') || /^(?:data|blob|about):/.test(reqUrl)) return route.continue();
    const type = route.request().resourceType();
    if (type === 'image') return route.fulfill({ status: 200, contentType: 'image/png', body: SHOT_1X1 });
    if (type === 'stylesheet') return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (type === 'script') return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
    if (type === 'font') return route.fulfill({ status: 200, contentType: 'font/woff2', body: Buffer.alloc(0) });
    return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
  });
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  return page;
}

async function waitLoaderGone(page) {
  await page.waitForFunction(() => {
    const l = document.getElementById('pageLoader');
    if (!l) return true;
    return l.hidden === true || l.classList.contains('done');
  }, null, { timeout: T });
  // let the reveal transition settle (opacity/visibility), then confirm it is really hidden
  await page.waitForFunction(() => {
    const l = document.getElementById('pageLoader');
    if (!l) return true;
    const s = getComputedStyle(l);
    return l.hidden === true || s.visibility === 'hidden' || s.display === 'none';
  }, null, { timeout: T });
}

const ignoreList = (CONTRACT.smoke && CONTRACT.smoke.ignoreConsole) || [];
const unexpected = (bucket) => bucket.filter((m) => !ignoreList.some((p) => m.includes(p)));

/* ---------------------------- checks ----------------------------------- */
let passed = 0;
const failures = [];

async function phase(browser, port, name, opts, fn) {
  const bucket = [];
  const ctx = await browser.newContext({ viewport: { width: 372, height: 760 }, deviceScaleFactor: 1 });
  if (opts.seed !== false) {
    // returning visitor: tours already seen, so Connect/Give do not auto-launch their overlay tours
    await ctx.addInitScript(() => {
      try {
        localStorage.setItem('mavuno-tour-connect', '1');
        localStorage.setItem('mavuno-tour-give', '1');
      } catch { /* ignore */ }
    });
  }
  let page = null;
  try {
    const open = async (pathAndQuery) => {
      page = await preparePage(ctx, `${BASE(port)}${pathAndQuery}`, bucket);
      return page;
    };
    await fn(open, () => page);
    const errs = unexpected(bucket);
    if (errs.length) throw new Error(`console/page errors (${errs.length}):\n    ${errs.join('\n    ')}`);
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failures.push(name);
    console.error(`FAIL  ${name}\n    ${String(err && err.message ? err.message : err).split('\n').join('\n    ')}`);
    try {
      if (page && !page.isClosed()) {
        mkdirSync(RESULTS, { recursive: true });
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const shot = path.join(RESULTS, `failure-${slug}.png`);
        await page.screenshot({ path: shot });
        writeFileSync(shot.replace(/\.png$/, '.log'), `${err && err.stack ? err.stack : err}\n\nconsole/page errors:\n${bucket.join('\n') || '(none)'}\n`);
        console.error(`    screenshot: ${path.relative(ROOT, shot)} (log beside it)`);
      }
    } catch { /* screenshot best effort */ }
  } finally {
    await ctx.close().catch(() => {});
  }
}

const run = async () => {
  const { server, port } = await startServer();
  const browser = await launchBrowser();
  console.log(`Smoke: ${BASE(port)} → homepage-concept.html (chromium ${browser.version()})`);
  try {
    /* 1 ── load, bottom nav, layout */
    await phase(browser, port, 'load + layout', {}, async (open) => {
      const page = await open('/homepage-concept.html?nw=1');
      await waitLoaderGone(page);
      assert.equal(await page.locator('.phone').count(), 1, 'phone shell missing');
      const tabs = await page.locator('.bnav .btab').allTextContents();
      assert.equal(tabs.length, 5, `expected 5 bottom-nav tabs, got ${tabs.length}`);
      for (const label of ['Home', 'Services', 'Give', 'Inbox', 'Prayer']) {
        assert.ok(tabs.some((t) => t.includes(label)), `bottom-nav tab "${label}" missing`);
      }
      const overflow = await page.evaluate(() => ({
        docSW: document.documentElement.scrollWidth,
        bodySW: document.body.scrollWidth,
        innerW: window.innerWidth,
        phoneW: document.querySelector('.phone').getBoundingClientRect().width,
      }));
      assert.ok(overflow.docSW <= overflow.innerW, `horizontal overflow: document scrollWidth ${overflow.docSW} > viewport ${overflow.innerW}`);
      assert.ok(overflow.bodySW <= overflow.innerW, `horizontal overflow: body scrollWidth ${overflow.bodySW} > viewport ${overflow.innerW}`);
      assert.ok(overflow.phoneW <= overflow.innerW, `phone is wider than the 372px viewport (${overflow.phoneW})`);
    });

    /* 2 ── Inbox: list, chips, FAB, badge, thread, action sheet, new-message sheet */
    await phase(browser, port, 'inbox: list, thread, sheets', {}, async (open) => {
      const page = await open('/homepage-concept.html?nw=1');
      await waitLoaderGone(page);
      const badgeBefore = await page.locator('#bnavInboxBadge').evaluate((el) => ({ hidden: el.hidden, text: el.textContent.trim() }));
      assert.equal(badgeBefore.hidden, false, 'nav Inbox badge should be visible before opening Inbox');
      assert.match(badgeBefore.text, /^[1-9]\d*\+?$/, `nav Inbox badge should show an unread number, got "${badgeBefore.text}"`);

      await page.locator('.bnav .btab', { hasText: 'Inbox' }).click();
      await page.locator('#inboxOv').waitFor({ state: 'visible', timeout: T });
      const rows = page.locator('#inboxRows .ib-chat');
      assert.equal(await rows.count(), 8, 'expected 8 chat rows in the Inbox');
      const chips = await page.locator('#inboxRows .ib-gtype').allTextContents();
      assert.ok(chips.some((t) => /Discipleship Group/i.test(t)), 'missing "Discipleship Group" chat chip');
      assert.ok(chips.some((t) => /First Family Group/i.test(t)), 'missing "First Family Group" chat chip');
      assert.equal(await page.locator('#inboxFilters').count(), 0, 'retired filter tab bar #inboxFilters is back');
      assert.equal(await page.locator('#inboxOv [role="tablist"]').count(), 0, 'Inbox should not have a filter tab bar');

      const fab = page.locator('#inboxFab');
      await fab.waitFor({ state: 'visible', timeout: T });
      const fabLook = await fab.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { bg: getComputedStyle(el).backgroundColor, w: r.width, h: r.height };
      });
      assert.equal(fabLook.bg, 'rgb(27, 22, 20)', `FAB should be ink-coloured, got ${fabLook.bg}`);
      assert.ok(fabLook.w >= 40 && fabLook.h >= 40, `FAB too small: ${fabLook.w}×${fabLook.h}`);

      // open the first chat
      await rows.first().click();
      await page.locator('#inboxThread').waitFor({ state: 'visible', timeout: T });
      const bubbles = await page.locator('#inboxMsgs .ib-msg .ib-bub').count();
      assert.ok(bubbles >= 1, 'expected message bubbles in the first chat');

      // own bubble → action sheet Edit / Forward / Delete
      const own = page.locator('#inboxMsgs .ib-msg.is-me .ib-bub-act').first();
      assert.ok(await own.count() > 0, 'first chat has no own (is-me) bubble to act on');
      await own.click();
      await page.locator('#inboxActSheet').waitFor({ state: 'visible', timeout: T });
      const actions = (await page.locator('#inboxActSheet .ib-act-row').allTextContents()).map((t) => t.trim()).filter((t) => !t.startsWith('×'));
      for (const label of ['Edit', 'Forward', 'Delete']) {
        assert.ok(actions.includes(label), `message action sheet missing "${label}" (got: ${actions.join(', ') || 'none'})`);
      }
      assert.equal(await page.locator('#inboxActSheet .ib-act-row:visible').count(), 3, 'action sheet should show exactly 3 rows for an own message');

      // Escape closes the sheet, overlay stays open
      await page.keyboard.press('Escape');
      await page.locator('#inboxActSheet').waitFor({ state: 'hidden', timeout: T });
      assert.ok(await page.locator('#inboxOv').isVisible(), 'Inbox overlay should stay open after closing the action sheet');
      assert.ok(await page.locator('#inboxThread').isVisible(), 'thread should stay open after closing the action sheet');

      // back to the list, open the FAB new-message sheet, close with Escape
      await page.locator('#inboxBack').click();
      await page.locator('#inboxListPane').waitFor({ state: 'visible', timeout: T });
      await fab.waitFor({ state: 'visible', timeout: T });
      await fab.click();
      await page.locator('#inboxNewSheet').waitFor({ state: 'visible', timeout: T });
      await page.keyboard.press('Escape');
      await page.locator('#inboxNewSheet').waitFor({ state: 'hidden', timeout: T });
      assert.ok(await page.locator('#inboxOv').isVisible(), 'Inbox overlay should stay open after closing the new-message sheet');
    });

    /* 3 ── Reflection: tabs, version picker downloads, no Offline Bible card */
    await phase(browser, port, 'reflection: tabs, version menu, no offline card', {}, async (open) => {
      const page = await open('/homepage-concept.html?nw=1');
      await waitLoaderGone(page);
      await page.locator('.qpills .q3').click(); // Reflection tile
      await page.locator('#reflectionOv').waitFor({ state: 'visible', timeout: T });

      const tabs = page.locator('#reflectionOv .rfl-tab');
      assert.equal(await tabs.count(), 3, 'expected 3 Reflection tabs (Bible, Journal, Prayer)');
      for (const name of ['journal', 'prayer', 'bible']) {
        await page.locator(`#reflectionOv [data-rfltab="${name}"]`).click();
        await page.locator(`#reflectionOv [data-rflpanel="${name}"]`).waitFor({ state: 'visible', timeout: T });
        const othersHidden = await page.locator('#reflectionOv .rfl-panel').evaluateAll((els, active) => els.every((el) => (el.dataset.rflpanel === active ? el.hidden === false : el.hidden === true)), name);
        assert.ok(othersHidden, `switching to the ${name} tab should hide the other panels`);
        const selected = await page.locator(`#reflectionOv [data-rfltab="${name}"]`).getAttribute('aria-selected');
        assert.equal(selected, 'true', `${name} tab should be aria-selected`);
      }

      // version picker on the Open Bible card
      await page.locator('#yvOpenVer').click();
      await page.locator('#yvOpenVerMenu').waitFor({ state: 'visible', timeout: T });
      const opts = page.locator('#yvOpenVerMenu .yv-open-ver-opt');
      assert.equal(await opts.count(), 3, 'version menu should list 3 versions');
      for (let i = 0; i < 3; i++) {
        const row = opts.nth(i);
        const code = (await row.locator('.yv-open-ver-pick b').textContent()).trim();
        assert.equal(await row.locator('.yv-open-ver-dl').count(), 1, `version row ${code} should have exactly one download button`);
        assert.ok(await row.locator('.yv-open-ver-dl').isVisible(), `download button for ${code} should be visible`);
      }

      const text = await page.locator('#reflectionOv').innerText();
      assert.ok(!/offline bible/i.test(text), 'retired "Offline Bible" card is back in Reflection');
      const offlineCards = await page.locator('#reflectionOv [id*="ffline"], #reflectionOv [class*="offline-card"]').count();
      assert.equal(offlineCards, 0, 'found an Offline Bible card element in Reflection');
    });

    /* 4 ── Connect → first group row → group page: header, tabs, composer, send */
    await phase(browser, port, 'connect: group page, composer, send', {}, async (open) => {
      const page = await open('/homepage-concept.html?nw=1');
      await waitLoaderGone(page);
      await page.locator('.qpills .q1').click(); // Connect tile
      await page.locator('#connectOv').waitFor({ state: 'visible', timeout: T });
      await page.locator('#dgList .dg-row').first().click();
      await page.locator('#groupOv').waitFor({ state: 'visible', timeout: T });

      const head = page.locator('#groupOv .grp-head');
      assert.ok(await head.isVisible(), 'group header row (.grp-head) missing');
      const headBox = await head.boundingBox();
      assert.ok(headBox && headBox.height < 110, `group header should be a compact row, height=${headBox ? headBox.height : 'n/a'}`);
      assert.equal(await page.locator('#groupOv .grp-cover').count(), 0, 'retired gradient cover (.grp-cover) is back');
      const headStyle = await head.evaluate((el) => getComputedStyle(el).backgroundImage);
      assert.equal(headStyle, 'none', `group header should not have a gradient cover (background-image: ${headStyle})`);

      assert.equal(await page.locator('#groupOv .rfl-tab').count(), 4, 'expected 4 group tabs (Messages, Members, Prayer, Calendar)');
      assert.ok(await page.locator('#grpCompose').isVisible(), 'group composer should be visible on the Messages tab');
      assert.ok(await page.locator('#grpInput').isVisible(), 'group message input should be visible');

      const before = await page.locator('#grpFeed .ib-msg').count();
      await page.locator('#grpInput').fill('CI smoke ping');
      await page.locator('#grpCompose .ib-send').click();
      await page.waitForFunction((n) => document.querySelectorAll('#grpFeed .ib-msg').length > n, before, { timeout: T });
      const sent = await page.locator('#grpFeed .ib-msg.is-me .ib-bub', { hasText: 'CI smoke ping' }).count();
      assert.ok(sent >= 1, 'sent message bubble did not appear in the group feed');
    });

    /* 5 ── Getting-started tour: loader → tip → Escape closes; reopen → Skip closes */
    await phase(browser, port, 'getting-started tour: appears, Escape and Skip close it', { seed: false }, async (open) => {
      const page = await open('/homepage-concept.html');
      await waitLoaderGone(page);
      await page.locator('#welcomeOverlay').waitFor({ state: 'visible', timeout: T });
      await page.locator('#gsTip').waitFor({ state: 'visible', timeout: T });
      const title = (await page.locator('#gsTitle').textContent()).trim();
      assert.ok(title.length > 0, 'tour tip title is empty');
      assert.match((await page.locator('#gsCount').textContent()).trim(), /^Step 1 of \d+$/, 'tour counter should read "Step 1 of N"');

      await page.keyboard.press('Escape');
      await page.locator('#welcomeOverlay').waitFor({ state: 'hidden', timeout: T });

      // replay from the Getting started link and close with Skip
      await page.locator('#gettingStarted').click();
      await page.locator('#welcomeOverlay').waitFor({ state: 'visible', timeout: T });
      await page.locator('#gsSkip').click();
      await page.locator('#welcomeOverlay').waitFor({ state: 'hidden', timeout: T });
    });

    /* 6 ── Dark theme: reload with &theme=dark, re-run Inbox + Reflection */
    await phase(browser, port, 'dark theme: inbox + reflection', {}, async (open) => {
      const page = await open('/homepage-concept.html?nw=1&theme=dark');
      await waitLoaderGone(page);
      assert.equal(await page.locator('.phone.dark').count(), 1, 'dark theme class not applied to .phone');
      assert.equal(await page.locator('html.dark-page').count(), 1, 'dark theme class not applied to <html>');

      await page.locator('.bnav .btab', { hasText: 'Inbox' }).click();
      await page.locator('#inboxOv').waitFor({ state: 'visible', timeout: T });
      assert.equal(await page.locator('#inboxRows .ib-chat').count(), 8, 'expected 8 chat rows in dark mode');
      await page.keyboard.press('Escape');
      await page.locator('#inboxOv').waitFor({ state: 'hidden', timeout: T });

      await page.locator('.qpills .q3').click();
      await page.locator('#reflectionOv').waitFor({ state: 'visible', timeout: T });
      assert.equal(await page.locator('#reflectionOv .rfl-tab').count(), 3, 'expected 3 Reflection tabs in dark mode');
      await page.locator('#reflectionOv [data-rfltab="prayer"]').click();
      await page.locator('#reflectionOv [data-rflpanel="prayer"]').waitFor({ state: 'visible', timeout: T });
      await page.keyboard.press('Escape');
      await page.locator('#reflectionOv').waitFor({ state: 'hidden', timeout: T });
    });
  } finally {
    await browser.close().catch(() => {});
    await new Promise((res) => server.close(res));
  }

  const total = passed + failures.length;
  if (failures.length) {
    console.error(`\n${failures.length} of ${total} smoke phases failed: ${failures.join('; ')}`);
    process.exit(1);
  }
  console.log(`\nAll ${total} smoke phases passed.`);
};

run().catch((err) => {
  console.error(`Smoke run crashed: ${err && err.stack ? err.stack : err}`);
  process.exit(1);
});
