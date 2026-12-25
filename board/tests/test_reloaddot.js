// @test job=board quick=yes release=yes night=no browser
// Brief 066 checks (the reload dot) in a headless browser: the red dot shows on exactly the units Reload stops, on both
// sides, at both zooms and over everything on the field; a tapped enemy that can't attack next turn, and your own unit
// on its reload turn, show their moves but no range; the unit bar's words fit; the key names each dotted unit.
// On the board before Brief 066 there is no dot and the ranges are drawn.
// node tests/test_reloaddot.js [board folder]   (needs Playwright with Chromium)
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

const LINE = [["HM", "HM", true], ["HR1", "HR"], ["HR2", "HR"], ["HR3", "HR"], ["HR4", "HR"], ["LR", "LR"], ["LA", "LA"]];
// North's Heavy Ranged 1 at E8 has South's Heavy Melee at E11 in range; everyone else is out of the way.
const PLACE = { "N-HM": "A6", "N-HR1": "E8", "N-HR2": "B6", "N-HR3": "C6", "N-HR4": "G6", "N-LR": "H6", "N-LA": "I6",
  "S-HM": "E11", "S-HR1": "A14", "S-HR2": "B14", "S-HR3": "C14", "S-HR4": "G14", "S-LR": "H14", "S-LA": "I14" };

// In the page: a 7v7 on v3.14 (specials on), North to move. `bot`: the side a bot plays (it waits: its thinking never starts).
function setup(arg) {
  const G = window.GGShots, { App, E, D } = G, BR = window.GGBrain;
  const rs = JSON.parse(JSON.stringify(D.PRESETS.find((p) => p.id === "v3.14")));
  const L = arg.line.map(([id, card, fk]) => ({ id, card, fk: !!fk }));
  const who = (t) => (arg.bot === t ? { type: "bot", brainId: "brain5" } : { type: "human" });
  const brain = JSON.parse(JSON.stringify(BR.DEFAULT_BRAINS.brain5)); brain.settings.pauseMs = 600000;
  App.match = { id: "rd" + Math.random().toString(36).slice(2, 7), started: new Date().toISOString(), rs, view: "handoff",
    opts: { first: "N", players: { N: who("N"), S: who("S") }, names: { N: "North", S: "South" }, lineups: { N: L, S: L }, seed: "RELOAD-DOT-066", format: "std7", size: 7 },
    brains: arg.bot ? { [arg.bot]: brain } : {}, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st;
  for (const team of ["N", "S"]) {
    const zone = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = zone[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  for (const uid in arg.place) E.unitByUid(st, uid).hex = arg.place[uid];
  st.cmd = 20;
  G.resetUi(); G.show("play");
}
// In the page: what the field, the bar, the panel and the key show now.
function read() {
  const G = window.GGShots, { App, E } = G, st = App.st, svg = document.getElementById("board"), all = [...svg.querySelectorAll("*")];
  const dots = [...svg.querySelectorAll(".reloaddot")], cnt = (s) => svg.querySelectorAll(s).length;
  const lastToken = Math.max(...[...svg.querySelectorAll("g.unit *, circle[stroke-width='2.5'], path[stroke='var(--threat)'], circle[stroke='var(--attack)']")].map((x) => all.indexOf(x)));
  const bar = document.getElementById("unitbar"), side = bar.querySelector(".ub-side, .ub-right"), rows = (App.ui.keyRows || []);
  return { dots: dots.map((d) => d.dataset.dot).sort(),
    rule: st.phase === "play" ? E.alive(st).filter((u) => E.status(st, u).reloading).map((u) => u.uid).sort() : [],
    geo: dots.map((d) => { const u = E.unitByUid(st, d.dataset.dot), [x, y] = G.pos(u.hex), a = (k) => +d.getAttribute(k), c = getComputedStyle(d);
      return { dx: a("cx") - x, dy: a("cy") - y, r: a("r"), w: a("stroke-width"), fill: c.fill, edge: c.stroke, op: a("opacity"), pe: c.pointerEvents, above: all.indexOf(d) > lastToken }; }),
    enemyMoves: cnt('polygon[fill="var(--threat)"]'), enemyRange: cnt('path[stroke="var(--threat)"][stroke-width="1.6"]'), sight: cnt('path[stroke="var(--threat)"][stroke-width="3.6"]'), plum: cnt('polygon[stroke="var(--plum)"]'),
    ownMoves: cnt('polygon[fill="var(--move)"]'), ownRange: cnt('path[stroke="var(--move)"][stroke-width="1.6"]'), gold: cnt('polygon[stroke="var(--specialRange)"]'),
    keys: rows.map((r) => r.kind), reload: rows.filter((r) => r.kind === "reload").map((r) => r.line),
    words: side ? side.textContent.replace(/\s+/g, " ").trim() : "", panelDot: !!document.querySelector("#actions .act.reloading"), icons: App.ui.iconsOnly };
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1");
  await page.waitForFunction(() => window.GGShots && window.GGShots.App);
  await page.evaluate(() => { localStorage.clear(); window.GGShots.App.noAnim = true; });
  const js = (code) => new Function(`const G = window.GGShots, E = G.E, st = G.App.st, ui = G.App.ui, U = (x) => E.unitByUid(st, x); ${code}`);
  const q = (code) => page.evaluate(js(code));
  const go = async (o = {}) => { await page.evaluate(setup, { line: LINE, place: Object.assign({}, PLACE, o.place), bot: o.bot }); };
  const act = async (a, die) => { const r = await q(`const a = ${JSON.stringify(a)}; const r = ${die ? `E.act(st, a, () => ${die})` : "G.act(a)"}; ui.sel = null; ui.ghost = null; G.render(); return r && { ok: r.ok, error: r.error };`); if (!r || !r.ok) throw new Error(JSON.stringify(a) + ": " + JSON.stringify(r)); };
  const show = async (uid, more) => { await q(`ui.sel = ${JSON.stringify(uid)}; ui.ghost = null; ui.zoom = null; ${more || ""} G.render();`); return page.evaluate(read); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const HIT = { type: "attack", uid: "N-HR1", target: "S-HM" }, END = { type: "end" };

  // ---- 1, 2. The dot's life, hot seat: attack → enemy's turn → own reload turn → gone ----
  await go();
  let r = await show(null);
  ok(same(r.dots, []) && same(r.reload, []), "nobody has attacked: no dot, no key row");
  await act(HIT, 7);
  r = await show(null);
  ok(same(r.dots, []) && same(r.rule, []), "just attacked, own turn still on: no dot yet");
  await act(END);
  r = await show(null);
  ok(same(r.dots, ["N-HR1"]) && same(r.rule, ["N-HR1"]), `the other side's turn: a dot, untapped (${r.dots})`);
  ok(same(r.reload, ["North's Heavy Ranged 1 just attacked: no attack next turn."]), `key line, other side (${r.reload})`);

  // ---- 3, 4, 6. The enemy tapped: reloading, then a ready one ----
  r = await show("N-HR1");
  ok(r.enemyMoves > 0 && !r.enemyRange && !r.sight && !r.plum, `reloading enemy tapped: moves, no range, no sight marks (${r.enemyMoves}/${r.enemyRange}/${r.sight})`);
  ok(r.keys.includes("enemyMoves") && !r.keys.some((k) => ["enemyRange", "enemySpecial", "canHit"].includes(k)), `and none of their key rows (${r.keys})`);
  ok(/^Can't attack next turn → \d/.test(r.words), `the bar says so (${r.words})`);
  ok(!r.panelDot, "no dot on the Attack button with an enemy tapped");
  r = await show("N-HR1", `U("N-HR1").sp = "charged";`);
  ok(!r.plum && !r.keys.includes("enemySpecial"), "charged as well: no special range");
  await q(`U("N-HR1").sp = undefined;`);
  await q(`U("N-HR2").hex = "D8";`);
  r = await show("N-HR2");
  ok(r.enemyMoves > 0 && r.enemyRange === 1 && r.sight >= 1 && r.keys.includes("enemyRange") && r.keys.includes("canHit") && /^Next turn →/.test(r.words), `a ready enemy tapped: range, sight marks, "Next turn" (${r.enemyRange}/${r.sight}/${r.words})`);

  // Key: order and swatch.
  await show("N-HR1");
  const key = await q(`document.querySelector('[data-act="key-open"]').click(); const k = [...document.querySelectorAll("#fieldkey .key-row")].map((x) => ({ name: x.querySelector(".key-1").textContent, line: x.querySelector(".key-2").textContent, red: x.querySelectorAll('svg circle[fill="var(--attack)"]').length, grey: x.querySelectorAll('svg circle[fill="var(--muted)"]').length })); ui.sheet = null; G.render(); return k;`);
  const ki = key.findIndex((k) => k.name === "Reloading");
  ok(ki > 0 && key[ki - 1].name === "Enemy moves" && key[ki].red === 1 && key[ki].grey === 1, `key: Reloading right after Enemy moves, grey token and red dot (${key.map((k) => k.name)})`);

  // ---- 5. Your own reloading unit ----
  await act(END);
  r = await show("N-HR1");
  ok(same(r.dots, ["N-HR1"]) && same(r.reload, ["Heavy Ranged 1 attacked last turn: no attack this turn."]), `own reload turn: the dot stays, own words in the key (${r.dots} / ${r.reload})`);
  ok(r.ownMoves > 0 && !r.ownRange && !r.gold && !r.keys.includes("range"), `own reloading unit tapped: moves, no range (${r.ownMoves}/${r.ownRange})`);
  ok(r.panelDot, "its Attack button keeps the dot");
  r = await show("N-HR1", `ui.ghost = Object.keys(E.options(st, "N-HR1").moves).find((h) => h !== "E8");`);
  ok(r.keys.includes("noattack") && !r.ownRange, `a previewed move keeps the "no attack after" badge (${r.keys})`);
  r = await show("N-HR2");
  ok(r.ownRange === 1 && !r.panelDot, "own ready unit: range as before");

  // ---- Rules: brace and warm up on the reload turn; the dot stays, clear of the rings ----
  await act({ type: "warmup", uid: "N-HR1" });
  r = await show("N-HR1");
  ok(same(r.dots, ["N-HR1"]) && r.geo[0].above, "warming up on the reload turn: the dot stays, over the ring");
  await go(); await act(HIT, 7); await act(END); await act(END); await act({ type: "brace", uid: "N-HR1" });
  r = await show(null);
  ok(same(r.dots, ["N-HR1"]) && r.geo[0].above, "braced on the reload turn: the dot stays, over the ring");
  ok(r.geo[0] && r.geo[0].op === 0.5, `the dot fades with its token (${r.geo[0] && r.geo[0].op})`);
  await act(END);
  r = await show(null);
  ok(same(r.dots, []), "it didn't attack: the dot goes with the turn");

  // ---- Rules: pull, special, warm-up, a unit without Reload ----
  await go({ place: { "N-HR1": "E16" } }); await act({ type: "pull", uid: "N-HR1" }, 2); await act(END);
  ok(same((await show(null)).dots, ["N-HR1"]), "a flag pull gives the dot");
  await go(); await q(`U("N-HR1").sp = "charged";`); await act({ type: "special", uid: "N-HR1", target: "S-HM" }); await act(END);
  ok(same((await show(null)).dots, ["N-HR1"]), "a fired special gives the dot");
  await go(); await act({ type: "warmup", uid: "N-HR1" }); await act(END);
  ok(same((await show(null)).dots, []), "a warm-up gives none");
  await go({ place: { "N-LR": "E9" } }); await act({ type: "attack", uid: "N-LR", target: "S-HM" }, 7); await act(END);
  ok(same((await show(null)).dots, []), "Light Ranged has no Reload: no dot");
  // Both sides at once, against the engine's own word; none once the match is over.
  await q(`U("N-HR1").attackedThis = true; U("S-HR1").attackedLast = true; U("S-HR2").attackedLast = true; U("S-HR3").attackedThis = true;`);
  r = await show(null);
  ok(same(r.dots, ["N-HR1", "S-HR1", "S-HR2"]) && same(r.dots, r.rule) && r.reload.length === 3, `both sides: exactly status().reloading, a key row each (${r.dots})`);
  await q(`st.phase = "over"; st.result = { winner: "N", how: "KO" };`);
  await q("G.render();");
  ok(same((await page.evaluate(read)).dots, []), "match over: no dots");

  // ---- 1. Size and place at both zooms ----
  await go(); await act(HIT, 7); await act(END);
  const R = await q(`return +document.querySelector('g.unit[data-uid="N-HR1"] circle[fill="var(--north)"]').getAttribute("r");`);
  for (const [lab, zoom, rad, w, d] of [["close", "null", 5.5, 1.6, R - 0.5], ["whole field", "0.01", 8, 3, R]]) {
    r = await show(null, `ui.zoom = ${zoom};`);
    const g = r.geo[0] || {}, k = d * Math.SQRT1_2;
    ok(r.icons === (lab !== "close") && g.r === rad && g.w === w && Math.abs(g.dx - k) < 0.1 && Math.abs(g.dy + k) < 0.1, `${lab}: radius ${rad}, edge ${w}, top right (${JSON.stringify(g)})`);
    ok(g.fill === "rgb(198, 40, 40)" && g.edge === "rgb(255, 255, 255)" && g.pe === "none" && g.above, `${lab}: the Attack red, a white edge, takes no taps, above every token`);
  }
  r = await show("N-HR1");
  ok(r.geo[0] && r.geo[0].above, "above the selection ring");

  // ---- 3. During the bot's own turn the preview is its next turn, not this one ----
  for (const [lab, set, dot, idle] of [["reloading now", `U("N-HR1").attackedLast = true;`, ["N-HR1"], false], ["has just fired", `U("N-HR1").attackedThis = true;`, [], true]]) {
    await go({ bot: "N" }); await q(set); r = await show("N-HR1");
    ok(same(r.dots, dot), `bot's turn, ${lab}: dots ${JSON.stringify(dot)} (${r.dots})`);
    ok(idle ? !r.enemyRange && !r.sight && /^Can't attack next turn/.test(r.words) : r.enemyRange === 1 && r.sight >= 1 && /^Next turn/.test(r.words), `bot's turn, ${lab}: ${idle ? "no range" : "range and sight marks"} for its next turn (${r.enemyRange}/${r.sight}/${r.words})`);
    ok(r.enemyMoves > 0, `bot's turn, ${lab}: moves stay`);
  }

  // ---- 4. The words fit beside "Heavy Ranged 4" ----
  await go({ bot: "N" }); await q(`U("N-HR4").attackedThis = true;`); await show("N-HR4");
  for (const w of [360, 393, 900, 1280]) {
    await page.setViewportSize({ width: w, height: 665 }); await page.waitForTimeout(80); await show("N-HR4");
    const f = await page.evaluate(() => {
      const bar = document.getElementById("unitbar"), rc = (e) => e.getBoundingClientRect(), b = rc(bar);
      const name = bar.querySelector(".ub-name"), side = bar.querySelector(".ub-side, .ub-right"), id = bar.querySelector(".ub-id"), info = bar.querySelector(".ub-info");
      const range = document.createRange(); range.selectNodeContents(name); const nr = range.getBoundingClientRect();
      const word = [...side.querySelectorAll("span")].find((x) => /attack/.test(x.textContent) && !x.children.length) || side, wr = rc(word);
      return { name: name.textContent, words: word.textContent, left: wr.left, end: id ? rc(id).right : nr.right, sideRight: rc(side).right, limit: info ? rc(info).left : b.right, lines: Math.round(wr.height), nameH: nr.height, barClip: bar.scrollWidth > bar.clientWidth };
    });
    ok(f.name === "Heavy Ranged 4" && f.words === "Can't attack next turn" && f.left >= f.end + 3 && f.sideRight <= f.limit && f.lines <= (w < 900 ? 16 : 30) &&   // one line on a phone, two short ones on desktop
       f.nameH <= 26 && !f.barClip, `${w} px: the words fit clear of the name and (i) (${JSON.stringify(f)})`);
  }
  await page.setViewportSize({ width: 393, height: 665 });

  // ---- The dot rides with its token while a move plays ----
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await go(); await act(HIT, 7); await act(END); await act(END);
  const ride = await q(`G.App.noAnim = false; ui.sel = "N-HR1"; const to = Object.keys(E.options(st, "N-HR1").moves).find((h) => E.fieldOf(st).dist(h, "E8") === 2); G.act({ type: "move", uid: "N-HR1", to });
    const t = document.querySelector('g.unit[data-uid="N-HR1"]').getAttribute("transform"), d = document.querySelector('.reloaddot'); return { to, t, d: d && d.getAttribute("transform") };`);
  ok(ride.t && ride.t === ride.d, `moving: the dot has its token's place (${JSON.stringify(ride)})`);
  await page.waitForFunction(() => !window.GGShots.Anim.plays.length); await page.waitForTimeout(60);
  ok(await q(`const d = document.querySelector('.reloaddot'); return !!d && !d.hasAttribute("transform");`), "and lands with it");

  ok(!errors.length, "no page errors: " + errors.join(" | "));
  await browser.close();
  console.log(fails ? `${fails} of ${n} checks failed` : `All ${n} checks passed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
