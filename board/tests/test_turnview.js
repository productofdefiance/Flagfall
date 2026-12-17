// @test job=board quick=yes release=yes night=no browser
// Your turn opens on your furthest-forward unit (Brief 056 §2), in a headless browser at 393 × 665:
// - a seeded 9v9 against the bot, one North unit pushed far forward, a zoom chosen and the view scrolled away: when the
//   bot's turn has played out, North's furthest-forward unit (worked out here from the field's own rows, ties to fewer
//   hexes from the enemy flag, then the lower unit id) sits in the middle of the view (or as near as the field's
//   edges allow), and the zoom is unchanged; it does not move again that turn;
// - the same with motion on (a smooth slide); a touch during the slide stops it where it is;
// - hot seat (Handoff and Flip views): after End turn, South's furthest-forward unit in the middle;
// - a saved match reopened on a human's turn (Continue): the same;
// - a lesson: the view does not move at the turn change.
// On the board before Brief 056 the field stays where the bot's last action left it.
// node tests/test_turnview.js [board folder]   (needs Playwright with Chromium)
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const TOL = 4;   // px

// In the page: a 9v9 on the newest preset, both deployed, North human, South Brain 5 (or human), North to move.
function setup(arg) {
  const G = window.GGShots, { App, E, D } = G, BR = window.GGBrain;
  const rs = JSON.parse(JSON.stringify(D.PRESETS[D.PRESETS.length - 1]));
  const LINE = [["HC", "HC"], ["LC", "LC"], ["HM", "HM", true], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"], ["LA", "LA"]].map(([id, card, fk]) => ({ id, card, fk: !!fk }));
  const B = Object.assign(JSON.parse(JSON.stringify(BR.DEFAULT_BRAINS.brain5)));
  B.settings.pauseMs = 0;
  App.match = { id: "tv" + Math.random().toString(36).slice(2, 7), started: new Date().toISOString(), rs, view: arg.view || "handoff",
    opts: { first: "N", players: { N: { type: "human" }, S: arg.hot ? { type: "human" } : { type: "bot", brainId: "brain5" } }, names: { N: "North", S: "South" }, lineups: { N: LINE, S: LINE }, seed: "TURN-VIEW-056", format: "s9", size: 9 },
    brains: arg.hot ? {} : { S: B }, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st;
  for (const team of ["N", "S"]) {
    const zone = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = zone[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  for (const uid in arg.place || {}) E.unitByUid(st, uid).hex = arg.place[uid];
  G.Think.brokenFor = App.match.id;   // the bot thinks on the page's thread
  G.resetUi(); if (arg.zoom) App.ui.zoom = arg.zoom;
  document.getElementById("fieldscroll").scrollTop = 0; G.show("play");
}
// In the page: the side to move's furthest-forward unit, worked out from the field's own rows (not the board's code),
// and where the scroll should be to put it in the middle, clamped; plus where the scroll is and the hex size.
function measure() {
  const G = window.GGShots, { App, E } = G, st = App.st, F = E.fieldOf(st), t = st.toMove, foe = t === "N" ? "S" : "N";
  const row = (h) => F.geo(...F.parse(h))[1], dir = row(F.FLAG[foe]) > row(F.FLAG[t]) ? 1 : -1;
  const us = E.alive(st).filter((u) => u.team === t).sort((a, b) => dir * (row(b.hex) - row(a.hex)) || F.dist(a.hex, F.FLAG[foe]) - F.dist(b.hex, F.FLAG[foe]) || (a.uid < b.uid ? -1 : 1));
  const u = us[0], sc = document.getElementById("fieldscroll"), svg = document.getElementById("board");
  const cell = svg.querySelector(`.cell[data-hex="${u.hex}"]`) || svg.querySelector(`[data-hex="${u.hex}"]`), r = cell.getBoundingClientRect(), b = sc.getBoundingClientRect();
  const y = r.top + r.height / 2 - b.top + sc.scrollTop, x = r.left + r.width / 2 - b.left + sc.scrollLeft;
  const cl = (v, hi) => Math.max(0, Math.min(v, Math.max(0, hi)));
  return { toMove: t, turn: st.turn, uid: u.uid, hex: u.hex, top: sc.scrollTop, left: sc.scrollLeft,
    wantTop: cl(y - sc.clientHeight / 2, sc.scrollHeight - sc.clientHeight), wantLeft: cl(x - sc.clientWidth / 2, sc.scrollWidth - sc.clientWidth),
    hexPx: (svg.getBoundingClientRect().width / Number(svg.getAttribute("viewBox").split(" ")[2])) * 60, zoom: App.ui.zoom, maxTop: sc.scrollHeight - sc.clientHeight };
}
const centred = (m) => Math.abs(m.top - m.wantTop) <= TOL && Math.abs(m.left - m.wantLeft) <= TOL;
const say = (m) => `${m.uid} at ${m.hex}: scroll ${m.top.toFixed(0)},${m.left.toFixed(0)}, centre ${m.wantTop.toFixed(0)},${m.wantLeft.toFixed(0)} (of ${m.maxTop})`;

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const open = async (motion) => {
    const page = await browser.newPage({ viewport: { width: 393, height: 665 } });
    await page.emulateMedia({ reducedMotion: motion ? "no-preference" : "reduce" });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1");
    await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]'));
    await page.evaluate(() => { localStorage.clear(); window.GGShots.App.noAnim = true; });
    return page;
  };
  const PUSH = { "N-LA": "F15" };   // a North unit well forward on 9v9 (North's flag is F4, South's F20)

  // ---- Against the bot, reduced motion ----
  let page = await open(false);
  await page.evaluate(setup, { place: PUSH, zoom: 1.2 });
  await page.waitForTimeout(300);
  let m = await page.evaluate(measure);
  const k0 = m.hexPx;
  ok(m.toMove === "N" && m.uid === "N-LA" && centred(m), `reopened on North's turn: the front unit in the middle (${say(m)})`);
  // End turn; the bot plays its whole turn (its reveals move the view); North's turn 2 starts.
  await page.evaluate(() => { document.getElementById("fieldscroll").scrollTop = 0; window.GGShots.act({ type: "end" }); });
  await page.waitForFunction(() => { const s = window.GGShots.App.st; return s.phase !== "play" || (s.toMove === "N" && s.turn === 2); }, null, { timeout: 60000 });
  await page.waitForTimeout(300);
  m = await page.evaluate(measure);
  ok(m.toMove === "N" && m.turn === 2, `the bot's turn played out, North to move on turn 2 (${m.toMove} ${m.turn})`);
  {
    ok(centred(m), `against the bot, turn 2: North's front unit in the middle of the view (${say(m)})`);
    ok(Math.abs(m.hexPx - k0) < 0.01 && m.zoom === 1.2, `the zoom is unchanged (${k0.toFixed(1)} → ${m.hexPx.toFixed(1)} px hexes, zoom ${m.zoom})`);
    // It does not move again that turn: scroll away, redraw, nothing pulls it back.
    const t1 = await page.evaluate(async () => { const sc = document.getElementById("fieldscroll"); sc.scrollTop = 0; window.GGShots.render(); await new Promise((r) => setTimeout(r, 300)); return sc.scrollTop; });
    ok(t1 === 0, `no second slide in the same turn (scroll ${t1} after a redraw)`);
  }
  // Under a hex away: no move (no jitter).
  {
    const r = await page.evaluate(async () => {
      const G = window.GGShots, sc = document.getElementById("fieldscroll"), App = G.App;
      App.ui.snapped = null; G.render(); await new Promise((r) => setTimeout(r, 200));
      const at = sc.scrollTop; sc.scrollTop = at + 10;
      const was = sc.scrollTop; App.ui.snapped = null; G.render(); await new Promise((r) => setTimeout(r, 200));
      return { was, now: sc.scrollTop };
    });
    ok(r.was === r.now, `a view already within a hex of the target stays put (${r.was} → ${r.now})`);
  }
  await page.close();

  // ---- Against the bot with motion: a smooth slide; a touch stops it ----
  page = await open(true);
  await page.evaluate(setup, { place: PUSH, zoom: 1.2 });
  await page.waitForTimeout(900);
  m = await page.evaluate(measure);
  ok(centred(m), `with motion: the slide ends with the front unit in the middle (${say(m)})`);
  {
    const r = await page.evaluate(async () => {
      const G = window.GGShots, sc = document.getElementById("fieldscroll"), App = G.App;
      sc.scrollTop = 0; App.ui.snapped = null; G.render();
      await new Promise((r) => setTimeout(r, 150));
      const mid = sc.scrollTop;
      sc.dispatchEvent(new Event("touchstart", { bubbles: true }));
      const at = sc.scrollTop;
      await new Promise((r) => setTimeout(r, 700));
      return { mid, at, end: sc.scrollTop };
    });
    m = await page.evaluate(measure);
    ok(r.mid > 0 && r.end === r.at && Math.abs(r.end - m.wantTop) > TOL, `a touch during the slide stops it where it is (moving at ${r.mid}, touched at ${r.at}, still ${r.end}; target ${m.wantTop.toFixed(0)})`);
  }
  await page.close();

  // ---- Hot seat: Handoff and Flip ----
  page = await open(false);
  for (const view of ["handoff", "flip"]) {
    await page.evaluate(setup, { hot: true, view, place: { "N-LA": "F15", "S-LR": "E9" } });
    await page.waitForTimeout(300);
    await page.evaluate(() => { document.getElementById("fieldscroll").scrollTop = 0; window.GGShots.act({ type: "end" }); });
    await page.waitForTimeout(900);   // the turn animation (none under reduced motion) and the slide
    m = await page.evaluate(measure);
    ok(m.toMove === "S" && m.uid === "S-LR" && centred(m), `hot seat (${view}): after End turn, South's front unit in the middle (${say(m)})`);
  }

  // ---- A saved match reopened on a human's turn (Continue) ----
  {
    await page.evaluate(setup, { place: PUSH });
    await page.waitForTimeout(200);
    const r = await page.evaluate(async () => {
      const G = window.GGShots, App = G.App;
      G.Store.saveLive(App.match); App.live = JSON.parse(JSON.stringify(App.match)); App.match = null;
      G.show("home"); await new Promise((r) => setTimeout(r, 50));
      document.getElementById("fieldscroll").scrollTop = 0;
      const b = document.querySelector('[data-act="continue"]'); if (!b) return "no Continue";
      b.click(); await new Promise((r) => setTimeout(r, 400));
      return App.view;
    });
    m = await page.evaluate(measure);
    ok(r === "play" && centred(m), `Continue (a saved match on North's turn): the front unit in the middle (${r}; ${say(m)})`);
  }
  await page.close();

  // ---- A lesson: the view doesn't move at the turn change ----
  page = await open(false);
  {
    const id = await page.evaluate(() => { const P = window.GGPrimer, all = P.chapters().flatMap((c) => P.lessonsOf(c.id)); const l = all.find((x) => P.turnsOf(x) > 1); return l ? l.id : null; });
    if (!id) ok(false, "a lesson played over two turns exists");
    else {
      await page.evaluate((id) => window.GGApp.startLesson(id), id);
      await page.waitForTimeout(500);
      const r = await page.evaluate(async () => {
        const G = window.GGApp, App = G.App, sc = document.getElementById("fieldscroll");
        G.act({ type: "end" });
        for (let i = 0; i < 200 && App.lesson && App.lesson.state === "opponent"; i++) await new Promise((r) => setTimeout(r, 50));
        await new Promise((r) => setTimeout(r, 100));
        const a = sc.scrollTop; await new Promise((r) => setTimeout(r, 700));
        return { state: App.lesson && App.lesson.state, toMove: App.st.toMove, turn: App.st.turn, a, b: sc.scrollTop, snapped: App.ui.snapped === undefined || App.ui.snapped === null, due: typeof G.focusDue === "function" ? G.focusDue() : false };
      });
      ok(r.snapped && !r.due && r.a === r.b, `a lesson (${id}): no turn-start slide (turn ${r.turn}, ${r.toMove} to move, state ${r.state}, scroll ${r.a} → ${r.b})`);
    }
  }
  await page.close();

  ok(!errors.length, "no page errors: " + errors.join("; "));
  await browser.close();
  console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} turn-view checks passed`);
  process.exit(fails ? 1 : 0);
})();
