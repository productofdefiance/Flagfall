// @test job=board quick=yes release=yes night=no browser
// Screens keep their place (Brief 056 §1), in a headless browser at 393 × 665:
// - Lineup (13v13), New game and Game settings: scrolled to the bottom, a tap on a control that redraws the screen
//   leaves the scroll position exactly where it was (on the board before Brief 056 the Lineup went back to 0);
// - focus: a "−" pressed from the keyboard keeps the focus on that same "−" (same unit) after the redraw;
// - entering a screen still sets its scroll: Game settings opens at the top, New game at its remembered spot (Brief 030).
// node tests/test_keepscroll.js [board folder]   (needs Playwright with Chromium)
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1");
  await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]'));
  await page.evaluate(() => localStorage.clear());
  const wait = (ms) => page.waitForTimeout(ms);
  const click = async (sel) => { await page.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error("missing " + s); e.click(); }, sel); await wait(80); };
  /** Scroll a view's .scroll to its bottom, click (in the page, so the browser doesn't scroll it into view) the last
      matching control that is in view, and report the scroll before and after. */
  const tapAtBottom = (view, sel) => page.evaluate(async ([view, sel]) => {
    const sc = () => document.querySelector(`#view-${view} .scroll`);
    sc().scrollTop = sc().scrollHeight;
    await new Promise((r) => setTimeout(r, 50));
    const before = sc().scrollTop, box = sc().getBoundingClientRect();
    const all = [...document.querySelectorAll(`#view-${view} ${sel}`)].filter((e) => !e.disabled && e.getClientRects().length);
    const inView = all.filter((e) => { const r = e.getBoundingClientRect(); return r.top >= box.top && r.bottom <= box.bottom; });
    const el = inView[inView.length - 1] || all[all.length - 1];
    if (!el) return { before, after: null, why: "no control " + sel };
    const old = sc(), what = el.outerHTML.slice(0, 90);
    el.click();
    await new Promise((r) => setTimeout(r, 80));
    return { before, after: sc().scrollTop, redrew: sc() !== old, what };
  }, [view, sel]);

  // ---- Lineup, 13v13 ----
  await click('[data-act="new"]');
  await click('#view-setup [data-seg="format"][data-val="s13"]');
  await click('#view-setup [data-seg="first"][data-val="N"]');
  ok(await page.evaluate(() => window.GGShots.App.setup.format === "s13"), "New game: 13v13 chosen");
  await click('[data-act="setup-next"]');
  ok(await page.evaluate(() => window.GGShots.App.view === "lineup"), "the Lineup screen is showing");
  // The lineup starts full (every + off): a − first, then a + has room.
  let r = await tapAtBottom("lineup", '[data-act="pick-minus"]');
  ok(r.before > 100 && r.redrew && r.after === r.before, `Lineup (13v13): scrolled to ${r.before} px, a − redraws the screen and the scroll stays ${r.after} (${r.what})`);
  r = await tapAtBottom("lineup", '[data-act="pick-plus"]');
  ok(r.before > 100 && r.redrew && r.after === r.before, `Lineup (13v13): a + keeps the scroll too (${r.before} → ${r.after})`);
  // Focus: a − (on a unit with two or more, so it stays on) pressed from the keyboard keeps the focus.
  const f = await page.evaluate(() => {
    const c = window.GGShots.App.picks.N.counts, b = [...document.querySelectorAll('#view-lineup [data-act="pick-minus"]')].filter((e) => !e.disabled && c[e.dataset.card] >= 2).slice(-1)[0];
    if (!b) return { card: null };
    b.focus({ preventScroll: true });
    return { card: b.dataset.card, top: document.querySelector("#view-lineup .scroll").scrollTop };
  });
  await page.keyboard.press("Enter"); await wait(80);
  const fa = await page.evaluate(() => { const a = document.activeElement; return { act: a && a.dataset.act, card: a && a.dataset.card, inView: !!(a && a.closest("#view-lineup")), top: document.querySelector("#view-lineup .scroll").scrollTop }; });
  ok(!!f.card && fa.inView && fa.act === "pick-minus" && fa.card === f.card, `focus stays on the same − after the redraw (${fa.act} ${fa.card}, wanted pick-minus ${f.card})`);
  ok(fa.top === f.top, `a keyboard press keeps the scroll too (${f.top} → ${fa.top})`);

  // ---- New game ----
  await page.evaluate(() => window.GGShots.show("setup")); await wait(80);
  r = await tapAtBottom("setup", "[data-seg]:not([aria-pressed=\"true\"])");
  ok(r.before > 50 && r.redrew && r.after === r.before, `New game: scrolled to ${r.before} px, a setting changed, the scroll stays ${r.after} (${r.what})`);
  // Entering New game again: the remembered spot (Brief 030); entering Game settings: the top.
  const kept = r.after;
  await page.evaluate(() => window.GGShots.show("home")); await wait(60);
  await page.evaluate(() => window.GGShots.show("setup")); await wait(60);
  const back = await page.evaluate(() => document.querySelector("#view-setup .scroll").scrollTop);
  ok(back === kept, `New game reopened at its remembered spot (${back}, left at ${kept})`);

  // ---- Game settings ----
  await click('[data-act="go-settings"]');
  ok(await page.evaluate(() => window.GGShots.App.view === "settings" && document.querySelector("#view-settings .scroll").scrollTop === 0), "Game settings opens at the top");
  r = await tapAtBottom("settings", "[data-seg]:not([aria-pressed=\"true\"])");
  ok(r.before > 20 && r.redrew && r.after === r.before, `Game settings: scrolled to ${r.before} px, a setting changed, the scroll stays ${r.after} (${r.what})`);

  ok(!errors.length, "no page errors: " + errors.join("; "));
  await browser.close();
  console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} screen-position checks passed`);
  process.exit(fails ? 1 : 0);
})();
