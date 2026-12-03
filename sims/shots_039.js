// Brief 039's screenshots (Approved UI v10, frames 01 to 40) at 393 × 665, 2× pixels. Positions are set up in a hot-seat
// match on the newest preset (no bot moves in between); "hit" shots freeze the beats at a moment (Slow's clock) so the
// picture is the same every run. Section 9's Cavalry helpers are drawn with test points on foot tokens (Cavalry comes
// with Brief 012), as frames 25 to 33 do. Frames 34 to 40 play a real Computer vs Computer watch link.
// node sims/shots_039.js   → briefs/img/039/build/
"use strict";
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const boardDir = path.join(__dirname, "..", "board");
const W = require(path.join(boardDir, "watch.js"));
const out = path.join(__dirname, "..", "briefs", "img", "039", "build");
fs.mkdirSync(out, { recursive: true });

// In the page: a hot-seat 7v7 with units where `arg` puts them (others parked at the back), North to move.
function scene(arg) {
  const G = window.GGShots, { App, E, D } = G, rs = JSON.parse(JSON.stringify(D.PRESETS[D.PRESETS.length - 1]));
  const line = (list) => { const cnt = {}; return list.map(([c]) => { cnt[c] = (cnt[c] || 0) + 1; return { id: cnt[c] === 1 ? c : c + cnt[c], card: c, fk: false }; }); };
  const NL = line(arg.N), SL = line(arg.S);
  App.match = { id: "shot" + Math.random().toString(36).slice(2, 7), started: new Date().toISOString(), rs, view: "handoff",
    opts: { first: "N", players: { N: { type: "human" }, S: { type: "human" } }, names: { N: "North", S: "South" }, lineups: { N: NL, S: SL }, seed: "SHOT-0390-0001", format: "std7" }, brains: {}, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st;
  for (const t of ["N", "S"]) { const z = E.deployZone(st, t).filter((h) => h !== E.fieldOf(st).FLAG[t]), p = {}; st.units.filter((u) => u.team === t).forEach((u, i) => (p[u.uid] = z[i])); E.act(st, { type: "deploy", team: t, placements: p }); }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  for (const t of ["N", "S"]) st.units.filter((u) => u.team === t).forEach((u, i) => { u.hex = arg[t][i][1]; });
  for (const uid in arg.hp || {}) E.unitByUid(st, uid).hp = arg.hp[uid];
  for (const uid of arg.braced || []) E.unitByUid(st, uid).braced = true;
  for (const uid of arg.charged || []) { const u = E.unitByUid(st, uid); u.sp = "charged"; u.stam = 5; }
  st.cmd = 10;
  G.resetUi(); G.show("play");
  App.ui.scrollTo = arg.focus || null; G.render();
}
// In the page: pick the attacker, arm, and tap the target (the preview opens).
function aim(a) {
  const G = window.GGShots, { App, E } = G, st = App.st;
  App.ui.sel = a.uid; App.ui.armed = a.armed || "attack";
  G.onBoardTap(E.unitByUid(st, a.target).hex);
}
// In the page: freeze every play at `ms` on Slow's clock (the picture stops there).
function freeze(ms) {
  const { Anim, fxPaint } = window.GGShots, now = performance.now(), F = 1e5;
  for (const r of Anim.plays) { r.play.factor = F; r.t0 = now - ms * F; r.dur = r.play.end * F; }
  fxPaint();
}
const N7 = (over) => over;   // readability only

(async () => {
  const server = http.createServer((req, res) => {
    const f = path.join(boardDir, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
    if (!f.startsWith(boardDir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": /\.js$/.test(f) ? "text/javascript" : /\.html$/.test(f) ? "text/html" : "application/octet-stream" }); res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, deviceScaleFactor: 2 });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem("gg.animSpeed", JSON.stringify("slow")); } catch (e) { /* none */ } });
  await page.goto(base + "index.html?shots=1");
  await page.waitForFunction(() => window.GGShots && window.GGShots.App);
  await page.evaluate(() => document.fonts && document.fonts.ready);
  const shoot = async (name) => { await page.waitForTimeout(250); await page.screenshot({ path: path.join(out, name + ".png") }); console.log(name); };

  // A South block round F12 as in the frames, and North's attacker next to it.
  const S = [["HM", "F12"], ["HM", "E12"], ["LM", "D12"], ["HR", "F14"], ["LR", "D11"], ["HA", "E13"], ["LA", "G11"]];
  const Npark = (list) => list.concat([["HM", "A6"], ["LM", "B6"], ["HR", "C6"], ["LR", "G6"], ["HA", "H6"], ["LA", "I6"], ["HM", "A7"]]).slice(0, 7);
  const shots = [
    // [name, N list (first is the attacker), S list, the action, aim's arm, freeze ms, extras]
    ["01-cut", Npark([["LM", "F11"]]), S, { type: "attack", uid: "N-LM", target: "S-HM" }],
    ["03-thrust", Npark([["LA", "F11"]]), S, { type: "attack", uid: "N-LA", target: "S-HM" }],
    ["05-reach", Npark([["HA", "F10"]]), S, { type: "attack", uid: "N-HA", target: "S-HM" }, "reach"],
    ["07-arrow", Npark([["HR", "F8"]]), S, { type: "attack", uid: "N-HR", target: "S-HM" }],
    ["12-kill", Npark([["HM", "F11"]]), S, { type: "attack", uid: "N-HM", target: "S-HM" }, null, 450, { hp: { "S-HM": 2 } }],
    ["11-parry", Npark([["LM", "F11"]]), S, { type: "attack", uid: "N-LM", target: "S-HM" }, null, 950, { braced: ["S-HM"] }],
    ["13-arc-hit", Npark([["HM", "F11"]]), S, { type: "special", uid: "N-HM", target: "S-HM" }, "special", 450, { charged: ["N-HM"] }],
    ["15-pick-off", Npark([["LM", "F11"]]), S, { type: "special", uid: "N-LM", target: "S-HM" }, "special", 950, { charged: ["N-LM"], hp: { "S-HM": 3 } }],
    ["17-bullseye", Npark([["HR", "F8"]]), S, { type: "special", uid: "N-HR", target: "S-HM" }, "special", 450, { charged: ["N-HR"] }],
    ["19-arrow-storm", Npark([["LR", "F9"]]), S, { type: "special", uid: "N-LR", target: "S-HM" }, "special", 450, { charged: ["N-LR"] }],
    ["21-skewer", Npark([["HA", "F11"]]), S.map(([c, h]) => [c, h === "F14" ? "F13" : h === "E13" ? "E14" : h]), { type: "special", uid: "N-HA", target: "S-HM" }, "special", 450, { charged: ["N-HA"] }],
    ["23-javelin", Npark([["LA", "F9"]]), S, { type: "special", uid: "N-LA", target: "S-HM" }, "special", 450, { charged: ["N-LA"] }]
  ];
  for (const [name, Nl, Sl, action, armed, ms, extra] of shots) {
    await page.evaluate(scene, Object.assign({ N: Nl, S: Sl, focus: "F12" }, extra || {}));
    await page.waitForTimeout(150);
    await page.evaluate(aim, { uid: action.uid, target: action.target, armed });
    await shoot(name + "-aim");
    await page.evaluate((a) => window.GGShots.act(a), action);
    await page.evaluate(freeze, ms || 450);
    await shoot(name + "-hit");
  }
  // Section 9: Cavalry's helpers with the frames' hexes, drawn over a set-up field (foot tokens stand in for riders).
  const cav = async (name, fn) => {
    await page.evaluate(scene, { N: Npark([["LM", "F6"]]), S, focus: "F10" });
    await page.evaluate(() => window.GGShots.revealHex("F10", true));
    await page.waitForTimeout(150);
    await page.evaluate(fn);
    await shoot(name);
  };
  await cav("25-charge-aim", () => { const G = window.GGShots, p = G.pos, svg = document.getElementById("board"); const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = G.FXD.chargeAim(["F7", "F8", "F9", "F10"].map(p), p("F12"), true); svg.appendChild(g); });
  await cav("26-charge-hit", () => { const G = window.GGShots, p = G.pos, E = G.E, st = G.App.st, f = E.unitByUid(st, "S-HM"); const play = G.FXD.ride({ rider: { uid: "N-LM", team: "N", card: "LM", hpBefore: 16, hpAfter: 16 }, route: ["F6", "F7", "F8", "F9", "F10", "F11"].map(p), target: { unit: { uid: f.uid, team: "S", card: "HM", hpBefore: 20, hpAfter: 4 }, at: p("F12"), dmg: 16 }, fmt: E.fmt }); G.Anim.plays.push({ t0: performance.now(), dur: 1e9, uids: play.uids, play }); play.factor = 1e5; G.Anim.plays[0].t0 = performance.now() - 1150 * 1e5; G.fxPaint(); });
  await cav("27-breakaway-aim", () => { const G = window.GGShots, p = G.pos, svg = document.getElementById("board"); const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = G.FXD.breakawayAim(["F9", "F10", "F11", "G11", "H11"].map(p), [p("F11"), p("G11")].slice(0, 1), p("E12"), 30); svg.appendChild(g); });
  await cav("29-trample-aim", () => { const G = window.GGShots, p = G.pos, svg = document.getElementById("board"); const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = G.FXD.trampleAim(p("F11"), p("F12"), "lance", 30); svg.appendChild(g); });
  await cav("30-trample-hit", () => { const G = window.GGShots, p = G.pos, E = G.E; const play = G.FXD.trample({ attacker: { uid: "N-LM", team: "N", card: "LM", hpBefore: 16, hpAfter: 13.5 }, A: p("F6"), defender: { uid: "S-HM", team: "S", card: "HM", hpBefore: 20, hpAfter: 14 }, B: p("F12"), line: "lance", dmg: 6, trample: 2.5, fmt: E.fmt }); play.factor = 1e5; G.Anim.plays.push({ t0: performance.now() - 1200 * 1e5, dur: 1e12, uids: play.uids, play }); G.fxPaint(); });
  await cav("31-pursuit-badge", () => { const G = window.GGShots, p = G.pos, svg = document.getElementById("board"); const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = G.FXD.pursuitBadge(p("E11"), 30); svg.appendChild(g); });
  await cav("32-pursuit-hit", () => { const G = window.GGShots, p = G.pos, E = G.E; const play = G.FXD.pursuit({ mover: { uid: "S-LM", team: "S", card: "LM", hpBefore: 16, hpAfter: 14.5 }, path: ["D12", "C12", "B12"].map(p), breakAt: 1, pursuer: { uid: "x", at: p("D11") }, dmg: 1.5, fmt: E.fmt }); play.factor = 1e5; G.Anim.plays.push({ t0: performance.now() - 300 * 1e5, dur: 1e12, uids: play.uids, play }); G.fxPaint(); });

  // Frames 34 to 37: a bot turn at each speed (three moments each), then Skip. A real watch link, so a real bot.
  const spec = { seed: "FX39-SHOT-0001", v: null, rules: "v3.10", format: "std7", n: "brain8", s: "brain8", first: "N" };
  for (const speed of ["slow", "medium", "fast"]) {
    await page.evaluate((sp) => localStorage.setItem("gg.animSpeed", JSON.stringify(sp)), speed);
    await page.goto(base + "index.html" + W.toQuery(spec) + "&shots=1");
    await page.waitForFunction(() => window.GGShots && window.GGShots.App.st && window.GGShots.App.st.phase === "play" && window.GGShots.App.st.turn >= 2, null, { timeout: 120000 });
    for (let i = 1; i <= 3; i++) {
      await page.waitForFunction(() => /class="fxnum"/.test((document.querySelector("#fxlayer") || {}).innerHTML || ""), null, { timeout: 60000, polling: 15 });
      await page.waitForTimeout(speed === "fast" ? 60 : 200);
      await page.screenshot({ path: path.join(out, `34-36-${speed}-${i}.png`) }); console.log(`34-36-${speed}-${i}`);
      await page.waitForTimeout(speed === "slow" ? 1600 : 700);
    }
  }
  await page.evaluate(() => { const b = document.querySelector('#actions [data-act="skip"]'); if (b) b.click(); });
  await shoot("37-after-skip");
  await page.evaluate(() => document.getElementById("menubtn").click());
  await shoot("38-menu");
  await page.evaluate(() => document.querySelector('#menu [data-act="menu-settings"]').click());
  await page.evaluate(() => { localStorage.setItem("gg.animSpeed", JSON.stringify("medium")); window.GGShots.renderPrefs(); });
  await shoot("39-settings-vs-bot");
  await page.evaluate(scene, { N: Npark([["LM", "F11"]]), S, focus: "F12" });
  await page.evaluate(() => window.GGShots.show("prefs"));
  await shoot("40-settings-hot-seat");

  console.log(errors.length ? "page errors: " + errors.join("; ") : "no page errors");
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
