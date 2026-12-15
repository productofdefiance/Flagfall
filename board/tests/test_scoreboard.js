// @test job=board quick=yes release=yes night=no browser
// The scoreboard's unit circles (Brief 052, Approved UI v13), on the play screen at 393 × 665 in a headless browser:
// - 8 or fewer units: one row; 9 or more: two rows, upper ceil(n/2), lower floor(n/2), each side on its own;
// - on an odd count the lower row sits half a pitch in from the outer edge (right on North, left on South);
// - the first row's vertical centre is the Command squares' centre (within 1 px) with 7, 9 and 13 circles;
// - with 13 a side and with 9 a side every circle is at least 4 px and none spills out of its column;
// - circles go hollow from the right on both sides: the lower row first, then the upper (0, 5, 6, 7, 9 of 13 lost; 3 of 7);
// - the scoreboard is 84 px with one row each and 91 ± 1 px with two rows; North's first circle is on the 16 px margin;
// - nothing inside #topbar carries the bot's "scheming" dots class (.dots); desktop (1280 wide) keeps one row of 6 px.
// node tests/test_scoreboard.js   (needs Playwright with Chromium, as sims/lab/board_check.js does)
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

// Runs in the page: a 13v13-format match on the newest preset with `N` and `S` units a side, `lost` of them knocked out.
function setup(arg) {
  const G = window.GGShots, { App, E, D } = G, BR = window.GGBrain;
  const rs = JSON.parse(JSON.stringify(D.PRESETS[D.PRESETS.length - 1]));
  const CARDS = ["HM", "LM", "HR", "LR", "HA", "LA"];
  const line = (k) => Array.from({ length: k }, (_, i) => { const c = CARDS[i % 6], r = Math.floor(i / 6); return { id: r ? c + (r + 1) : c, card: c, fk: i === 0 }; });
  App.match = { id: "sb", started: new Date().toISOString(), rs, opts: { first: "N", players: { N: { type: "human" }, S: { type: "bot", brainId: "brain5" } }, names: { N: "North", S: "South" }, lineups: { N: line(arg.N), S: line(arg.S) }, seed: "sb", format: "s13", size: 13 }, brains: { S: BR.DEFAULT_BRAINS.brain5 || BR.DEFAULT_BRAINS.standard }, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st;
  for (const team of ["N", "S"]) {
    const zone = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = zone[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  for (const team of ["N", "S"]) st.units.filter((u) => u.team === team).slice(0, (arg.lost || {})[team] || 0).forEach((u) => { u.hp = 0; });
  G.resetUi(); document.getElementById("fieldscroll").scrollTop = 0; G.show("play"); G.render();
}
// Read in the page: the scoreboard's height, the Command squares, and each side's circles.
const measure = () => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height }; };
  const side = (t) => {
    const el = document.querySelector(`#topbar [aria-label^="${t === "N" ? "North" : "South"}:"][aria-label$="on the field"]`);
    const c = (x) => ({ ...r(x), hollow: /^border/.test(x.getAttribute("style")) });
    const rows = [...el.children].every((x) => x.tagName === "SPAN") ? [[...el.children].map(c)] : [...el.children].map((row) => [...row.children].map(c));
    return { col: r(el), label: el.getAttribute("aria-label"), rows };   // before Brief 052 the circles sat straight in the block
  };
  const sq = document.querySelector("#topbar .squares");
  return { top: Math.round(document.getElementById("topbar").getBoundingClientRect().height * 10) / 10,
    squares: sq ? r(sq) : null, N: side("N"), S: side("S"), clash: document.querySelectorAll("#topbar .dots").length };
};
const near = (a, b, e = 0.6) => Math.abs(a - b) <= e;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 } });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1");
  await page.waitForFunction(() => window.GGShots && window.GGShots.App);
  const go = async (arg) => { await page.evaluate(setup, arg); await page.waitForTimeout(30); return page.evaluate(measure); };

  // ---- Rows, offsets and the first row's line, for each count against 13 (and mirrored) ----
  for (const k of [5, 7, 8, 9, 10, 11, 12, 13]) {
    for (const [t, arg] of [["N", { N: k, S: 13 }], ["S", { N: 13, S: k }]]) {
      const m = await go(arg), s = m[t], want = k >= 9 ? [Math.ceil(k / 2), Math.floor(k / 2)] : [k];
      const tag = `${k} on ${t === "N" ? "North" : "South"} vs 13`;
      ok(m.clash === 0, `${tag}: no .dots inside #topbar (got ${m.clash})`);
      ok(JSON.stringify(s.rows.map((x) => x.length)) === JSON.stringify(want), `${tag}: rows ${JSON.stringify(want)} (got ${JSON.stringify(s.rows.map((x) => x.length))})`);
      ok(s.label === `${t === "N" ? "North" : "South"}: ${k} of ${k} units on the field`, `${tag}: label "${s.label}"`);
      const up = s.rows[0], lo = s.rows[1];
      // outer edge: North's first circle on the column's left (the 16 px margin), South's last on the column's right
      if (t === "N") ok(near(up[0].l, s.col.l) && near(up[0].l, 16), `${tag}: North's first circle at the 16 px margin (got ${up[0].l})`);
      else ok(near(up[up.length - 1].r, s.col.r) && near(up[up.length - 1].r, 393 - 16), `${tag}: South's last circle at the margin (got ${up[up.length - 1].r})`);
      if (lo) {
        const pitch = up[1].l - up[0].l, half = pitch / 2;
        const off = t === "N" ? lo[0].l - up[0].l : up[up.length - 1].r - lo[lo.length - 1].r;
        ok(near(off, k % 2 ? half : 0), `${tag}: lower row ${k % 2 ? "half a pitch in" : "flush"} from the outer edge (got ${off.toFixed(2)}, pitch ${pitch})`);
        ok(near(lo[0].t - up[0].b, 3), `${tag}: lower row 3 px under the upper (got ${(lo[0].t - up[0].b).toFixed(2)})`);
      }
      if ([7, 9, 13].includes(k)) {
        const sc = (m.squares.t + m.squares.b) / 2, fc = (up[0].t + up[0].b) / 2, oc = (m[t === "N" ? "S" : "N"].rows[0][0].t + m[t === "N" ? "S" : "N"].rows[0][0].b) / 2;
        ok(Math.abs(fc - sc) <= 1, `${tag}: first row centred on the Command squares (row ${fc}, squares ${sc})`);
        ok(Math.abs(oc - sc) <= 1, `${tag}: the other side's first row on the squares too (row ${oc}, squares ${sc})`);
      }
    }
  }

  // ---- Sizes, overflow and heights ----
  for (const k of [13, 9]) {
    const m = await go({ N: k, S: k });
    for (const t of ["N", "S"]) {
      const all = m[t].rows.flat();
      ok(all.every((c) => c.w >= 4 - 0.01 && c.h >= 4 - 0.01), `${k}v${k} ${t}: every circle at least 4 px (min ${Math.min(...all.map((c) => Math.min(c.w, c.h)))})`);
      ok(all.every((c) => c.l >= m[t].col.l - 0.5 && c.r <= m[t].col.r + 0.5), `${k}v${k} ${t}: no circle spills out of its column`);
      ok(all.every((c) => near(c.w, c.h, 0.01)), `${k}v${k} ${t}: circles are round`);
    }
    ok(Math.abs(m.top - 91) <= 1, `${k}v${k}: scoreboard 91 ± 1 px with two rows (got ${m.top})`);
    if (k === 13) console.log(`13v13 at 393: column ${m.N.col.w.toFixed(1)} px a side, circle ${m.N.rows[0][0].w} px, top row ${(m.N.rows[0].at(-1).r - m.N.rows[0][0].l).toFixed(1)} px`);
  }
  const one = await go({ N: 7, S: 7 });
  ok(one.top === 84, `7v7: scoreboard 84 px with one row each (got ${one.top})`);
  ok(near(one.N.rows[0][0].l, 16), `7v7: North's first circle at the 16 px margin (got ${one.N.rows[0][0].l})`);
  ok(one.N.rows[0].every((c) => near(c.w, 6, 0.01)), "7v7: 6 px circles");
  const eight = await go({ N: 8, S: 13 });
  ok(near(eight.N.rows[0][1].l - eight.N.rows[0][0].r, 2), `8 in one row at 13v13: 2 px gap (got ${(eight.N.rows[0][1].l - eight.N.rows[0][0].r).toFixed(2)})`);
  ok(eight.N.rows[0].every((c) => near(c.w, 6, 0.01)), "8 in one row at 13v13: circles stay 6 px");

  // ---- Hollow from the right: lower row first, then the upper; the same on both sides ----
  const expect = (k, lost) => {
    const rows = k >= 9 ? [Math.ceil(k / 2), Math.floor(k / 2)] : [k];
    if (rows.length === 1) return [Array.from({ length: k }, (_, i) => i >= k - lost)];
    const [u, b] = rows, lb = Math.min(lost, b), lu = lost - lb;
    return [Array.from({ length: u }, (_, i) => i >= u - lu), Array.from({ length: b }, (_, i) => i >= b - lb)];
  };
  for (const [k, lost] of [[13, 0], [13, 5], [13, 6], [13, 7], [13, 9], [7, 3]]) {
    const m = await go({ N: k, S: k, lost: { N: lost, S: lost } });
    for (const t of ["N", "S"]) {
      const got = JSON.stringify(m[t].rows.map((r) => r.map((c) => c.hollow))), want = JSON.stringify(expect(k, lost));
      ok(got === want, `${k} with ${lost} lost on ${t}: hollow order ${want} (got ${got})`);
      ok(m[t].label === `${t === "N" ? "North" : "South"}: ${k - lost} of ${k} units on the field`, `${k} with ${lost} lost on ${t}: label "${m[t].label}"`);
    }
  }

  // ---- Desktop keeps one row of 6 px circles ----
  await page.setViewportSize({ width: 1280, height: 800 });
  const dk = await go({ N: 13, S: 13 });
  ok(dk.N.rows.length === 1 && dk.S.rows.length === 1 && dk.N.rows[0].length === 13, "desktop: 13 circles in one row a side");
  ok(dk.N.rows[0].every((c) => near(c.w, 6, 0.01)) && near(dk.N.rows[0][1].l - dk.N.rows[0][0].r, 3), "desktop: 6 px circles, 3 px gap");
  ok(near(dk.N.rows[0][0].l, dk.N.col.l), "desktop: North's first circle at its column's edge (no 7 px shift)");
  ok(dk.clash === 0, "desktop: no .dots inside #topbar");

  ok(!errors.length, "no page errors: " + errors.join(" | "));
  await browser.close();
  console.log(`${n - fails}/${n} checks passed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
