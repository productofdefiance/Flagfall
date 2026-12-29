// @test job=board quick=yes release=yes night=no browser
// Opponent tab: which numbers a brain setting takes (Brief 067), in a headless browser. Warm-up reach slack may go
// below 0 (refused before Brief 067); the opening sliders and the victory values keep their ranges; every other
// setting still refuses a number below 0. The same value travels in a watch link.
// node tests/test_opponent_tab.js [board folder]   (needs Playwright with Chromium)
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
const W = require(path.join(boardDir, "watch.js"));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 } });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1");
  await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]'));
  await page.evaluate(() => { const A = window.GGShots.App; A.brainId = "brain18"; A.brainEdit = JSON.parse(JSON.stringify(A.brains.brain18)); A.view = "opponent"; window.GGApp.renderOpponent(); });
  /** Type a number in a setting's box; returns what the brain holds after it and whether the box calls it valid. */
  const type = (group, field, value) => page.evaluate(([g, f, v]) => {
    const el = document.querySelector(`#view-opponent [data-brain="${g}"][data-field="${f}"]`);
    if (!el) return { missing: true };
    el.value = String(v); el.dispatchEvent(new Event("input", { bubbles: true }));
    return { holds: window.GGShots.App.brainEdit[g][f], inRange: !el.validity.rangeUnderflow && !el.validity.rangeOverflow };
  }, [group, field, value]);
  for (const v of [-1, -2, -3, 0, 1]) { const r = await type("model", "warmSlack", v); ok(r.holds === v && r.inRange, `warmSlack takes ${v} (${JSON.stringify(r)})`); }
  { const r = await type("model", "warmSlack", -6); ok(r.holds === 1 && !r.inRange, `warmSlack refuses -6 (${JSON.stringify(r)})`); }
  { const r = await type("approach", "tempoFirst", -0.5), x = await type("approach", "tempoFirst", 2); ok(r.holds === -0.5 && x.holds === -0.5, "the opening slider takes -0.5 and refuses 2"); }
  { const r = await type("victory", "draw", -4), x = await type("victory", "draw", -11); ok(r.holds === -4 && x.holds === -4, "a victory value takes -4 and refuses -11"); }
  { const r = await type("model", "special", -1); ok(r.holds !== -1 && !r.inRange, "any other setting still refuses a number below 0"); }
  ok(!errors.length, "no page errors: " + errors.join("; "));
  await browser.close();

  // ---- The watch link carries it and both sides of a link read it back
  const spec = { rules: "v3.18", format: "std7", n: "brain18:warmSlack=-2", s: "brain18:warmSlack=0", mixN: "mixed", mixS: "mixed", first: "N", seed: "ABCD-EFGH-JKLM" };
  ok(W.brainFromSpec(spec.n).brain.model.warmSlack === -2, "the link's brain18:warmSlack=-2 is read as -2");
  const back = W.fromQuery ? W.fromQuery(W.toQuery(spec)) : null;
  if (back) ok(back.n === spec.n && back.s === spec.s, `a link written and read back keeps it (${back.n})`);

  console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Opponent tab checks passed.`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
