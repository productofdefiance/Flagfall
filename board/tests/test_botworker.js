// @test job=board quick=yes release=yes night=no browser
// The bot thinks off the screen's thread (Brief 034). In a headless browser, with the board served over a local web
// server (as GitHub Pages serves it, so the Web Worker can start):
// (a) a match with a brain whose Sloppiness is above 0 (Easy) plays the same moves through the worker as through the
//     direct call and as the lab plays it, and the match's dice count (App.match.draws) ends equal;
// (b) a new game started while the bot is thinking receives no action from the old match;
// (c) with the worker made to fail at start (the browser refuses it), and with a worker that dies mid-match, a bot match
//     still plays to the end with the same moves;
// (d) during a think made artificially long (a test-only setting, nothing a player can reach), animation frames keep
//     arriving with no gap over 100 ms; the unit bar says "South is scheming" and the turn line shimmers;
// (e) a match reloaded in the middle of a bot's turn plays on through the worker exactly as it does through the direct
//     call (the board's behaviour before Brief 034);
// (f) no player-visible text says "Thinking…";
// (g) F034-2 (the Editor, 1 Dec): when the line is full but a re-plan after the last planned attack adds steps, the line
//     stays up (full, never fading) until the bot's turn ends, shimmers during a think over 1 s, then holds and fades.
// node tests/test_botworker.js   (needs Playwright with Chromium, as sims/lab/board_check.js does)
const path = require("path"), http = require("http"), fs = require("fs");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
const W = require(path.join(boardDir, "watch.js"));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };

// Run in the page before the board loads: the browser refuses every worker (as some do for a page opened from a folder).
const NO_WORKER = () => { window.Worker = function () { throw new Error("Workers refused (test)"); }; };
// Run in the page before the board loads: each worker dies after answering `k` questions.
const DYING_WORKER = (k) => {
  const Real = window.Worker;
  window.Worker = function (url) {
    const w = new Real(url); let answers = 0; const self = this;
    w.onmessage = (e) => { if (++answers > k) { w.terminate(); if (self.onerror) self.onerror({ message: "worker died (test)", preventDefault() {} }); return; } if (self.onmessage) self.onmessage(e); };
    this.postMessage = (m) => w.postMessage(m);
    this.terminate = () => w.terminate();
  };
};

(async () => {
  const server = http.createServer((req, res) => {
    const f = path.join(boardDir, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
    if (process.env.BW_DEBUG && /\.js/.test(req.url)) console.log("GET", req.url);
    if (!f.startsWith(boardDir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const body = fs.readFileSync(f); res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Content-Length": body.length, "Cache-Control": "no-store" }); res.end(body);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const open = async (url, init, arg) => {
    const page = await browser.newPage({ viewport: { width: 393, height: 665 } });
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    if (process.env.BW_DEBUG) page.on("console", (m) => console.log("console:", m.text()));
    if (init) await page.addInitScript(init, arg);
    await page.goto(base + url);
    return { page, errors };
  };
  const finish = async (page) => {
    await page.waitForFunction(() => window.GGWatchState && window.GGWatchState().over, null, { timeout: 300000, polling: 200 });
    return page.evaluate(() => ({ s: window.GGWatchState(), draws: window.GGShots.App.match.draws, path: window.GGBotPath() }));
  };

  // (a) and (c): Easy (Sloppiness 4) against Brain 5, 5v5, three ways on the board and once in the lab.
  const spec = { seed: "BW34-EASY-0001", v: null, rules: "v3.4", format: "blitz5", n: "easy", s: "brain5", mixN: "mixed", mixS: "light", first: "coin" };
  const sim = W.playOut(spec), want = W.actionsHash(sim.st.actions);
  const url = "index.html" + W.toQuery(spec) + "&fast=1&shots=1";
  const runs = {};
  for (const [name, init, arg] of [["worker"], ["refused", NO_WORKER], ["dies", DYING_WORKER, 6]]) {
    const { page, errors } = await open(url, init, arg);
    try { runs[name] = await finish(page); } catch (e) { errors.push(e.message); runs[name] = null; }
    const r = runs[name];
    ok(r && W.actionsHash(r.s.actions) === want, `(a/c) ${name}: same moves as the lab (${r && W.actionsHash(r.s.actions)} vs ${want})`);
    ok(r && r.draws === sim.m.draws, `(a/c) ${name}: dice count ${r && r.draws} equals the lab's ${sim.m.draws}`);
    ok(!errors.length, `(a/c) ${name}: no page errors (${errors.join("; ")})`);
    if (name === "worker") ok(r && r.path.worker > 0 && r.path.direct === 0, `(a) every bot action came through the worker (${r && JSON.stringify({ w: r.path.worker, d: r.path.direct })})`);
    if (name === "refused") ok(r && r.path.worker === 0 && r.path.direct > 0, `(c) worker refused: every action came from the direct call (${r && JSON.stringify({ w: r.path.worker, d: r.path.direct })})`);
    if (name === "dies") ok(r && r.path.worker === 6 && r.path.direct > 0, `(c) worker died after 6 answers, then the direct call (${r && JSON.stringify({ w: r.path.worker, d: r.path.direct })})`);
    await page.close();
  }
  ok(runs.worker && sim.m.draws > 40, `(a) Easy's Sloppiness really drew dice (${sim.m.draws} draws)`);

  // A human-vs-bot match set up in the page: North human, South `brain`, South to move after North ends turn 1.
  const setup = (arg) => {
    const G = window.GGShots, { App, E, D } = G, BR = window.GGBrain;
    const rs = JSON.parse(JSON.stringify(D.PRESETS.find((p) => p.id === "v3.4")));
    const L = [["HM", "HM", true], ["LM", "LM"], ["HR", "HR"], ["LR", "LR"], ["HA", "HA"]].map(([id, card, fk]) => ({ id, card, fk: !!fk }));
    const B = JSON.parse(JSON.stringify(BR.DEFAULT_BRAINS[arg.brain]));
    if (arg.pause !== undefined) B.settings.pauseMs = arg.pause;
    App.match = { id: arg.id, started: new Date().toISOString(), rs, opts: { first: "N", players: { N: { type: "human" }, S: { type: "bot", brainId: arg.brain } }, names: { N: "North", S: "South" }, lineups: { N: L, S: L }, seed: arg.id, format: "blitz5" }, brains: { S: B }, actions: [], draws: 0 };
    G.rebuild(); G.resetUi();
    const st = App.st;
    const zone = E.deployZone(st, "N").filter((h) => h !== E.fieldOf(st).FLAG.N), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === "N")) p[u.uid] = zone[i++];
    E.act(st, { type: "deploy", team: "N", placements: p });
    App.match.actions = JSON.parse(JSON.stringify(st.actions));
    G.beginDeploy();   // the bot side deploys
    G.resetUi(); G.show("play");
    if (arg.endTurn) G.act({ type: "end" });
  };

  // (d) a long think: frames keep coming, the bar and the line say the bot is thinking.
  {
    const { page, errors } = await open("index.html?shots=1");
    await page.evaluate(() => { window.GGShots.Think.spinMs = 1600; });
    await page.evaluate(setup, { id: "bwlong", brain: "brain5", pause: 0, endTurn: true });
    await page.waitForFunction(() => !!window.GGShots.Think.pending, null, { timeout: 30000 });
    const bar = await page.evaluate(() => document.getElementById("unitbar").textContent.trim());
    ok(bar === "South is scheming", `(d) the unit bar says "South is scheming" before the first move (got "${bar}")`);
    const dots = await page.evaluate(() => document.querySelectorAll("#unitbar .dots i").length);
    ok(dots === 3, `(d) three dots after the words (${dots})`);
    const gap = await page.evaluate(() => new Promise((done) => {
      let last = performance.now(), max = 0, frames = 0;
      const t0 = last;
      const step = (t) => { max = Math.max(max, t - last); last = t; frames++; if (window.GGShots.Think.pending && t - t0 < 4000) requestAnimationFrame(step); else done({ max, frames, ms: t - t0 }); };
      requestAnimationFrame(step);
    }));
    ok(gap.frames > 20 && gap.max <= 100, `(d) longest gap between frames during a ${gap.ms.toFixed(0)} ms think: ${gap.max.toFixed(1)} ms over ${gap.frames} frames`);
    console.log(`(d) longest frame gap through the worker during a long think: ${gap.max.toFixed(1)} ms (${gap.frames} frames in ${gap.ms.toFixed(0)} ms)`);
    const line = await page.evaluate(() => { const el = document.getElementById("turnline"); return { hidden: el.hidden, cls: el.className, h: el.getBoundingClientRect().height, ub: document.getElementById("unitbar").getBoundingClientRect().height }; });
    ok(!line.hidden && line.h === 3, `(d) the turn line shows on the bar's edge, 3 px (${JSON.stringify(line)})`);
    ok(line.ub === 63, `(d) the unit bar stays 63 px with the line on it (${line.ub})`);
    await page.waitForFunction(() => !window.GGShots.Think.pending, null, { timeout: 60000 });
    await page.waitForTimeout(150);
    const after = await page.evaluate(() => ({ bar: document.getElementById("unitbar").textContent.trim(), fill: +document.getElementById("turnline").dataset.fill, moves: (window.GGShots.App.match.botMoves || []).length }));
    ok(after.moves >= 1 && !/plan:/.test(after.bar) && after.bar.length > 3, `(d) after its first move the bar shows the reason without the step count ("${after.bar}")`);
    ok(after.fill > 0 && after.fill <= 1, `(d) the line has filled (${after.fill})`);
    ok(!errors.length, `(d) no page errors (${errors.join("; ")})`);
    await page.close();
  }

  // (b) a new game while the bot thinks: no move from the old match lands in the new one.
  {
    const { page, errors } = await open("index.html?shots=1");
    await page.evaluate(() => { window.GGShots.Think.spinMs = 2000; });
    await page.evaluate(setup, { id: "bwold", brain: "brain5", pause: 0, endTurn: true });
    await page.waitForFunction(() => !!window.GGShots.Think.pending, null, { timeout: 30000 });
    await page.evaluate(() => { window.GGShots.Think.spinMs = 0; });
    await page.evaluate(setup, { id: "bwnew", brain: "brain5", pause: 0, endTurn: false });
    const n0 = await page.evaluate(() => window.GGShots.App.match.actions.length);
    await page.waitForTimeout(3000);
    const s = await page.evaluate(() => ({ id: window.GGShots.App.match.id, n: window.GGShots.App.match.actions.length, bot: (window.GGShots.App.match.botMoves || []).length, toMove: window.GGShots.App.st.toMove, path: window.GGBotPath() }));
    ok(s.id === "bwnew" && s.n === n0 && s.bot === 0 && s.toMove === "N", `(b) the new game received no action from the old one (${JSON.stringify({ id: s.id, n: s.n, n0, bot: s.bot, toMove: s.toMove })})`);
    ok(s.path.worker === 0, `(b) the old answer was thrown away (${s.path.worker} worker answers played)`);
    // and the bot side can't be played or its turn ended by the player while it thinks
    await page.evaluate(() => { window.GGShots.Think.spinMs = 1500; window.GGShots.act({ type: "end" }); });
    try { await page.waitForFunction(() => !!window.GGShots.Think.pending, null, { timeout: 30000 }); } catch (e) { console.log(await page.evaluate(() => { const G = window.GGShots, A = G.App; return JSON.stringify({ view: A.view, phase: A.st.phase, toMove: A.st.toMove, n: A.st.actions.length, timer: !!A.bot.timer, cover: A.ui.cover, anim: A.ui.anim, path: window.GGBotPath() }); })); throw e; }
    const before = await page.evaluate(() => window.GGShots.App.match.actions.length);
    await page.evaluate(async () => { const G = window.GGShots; await G.onAction("end"); await G.onAction("end"); await G.onAction("undo"); });
    const tried = await page.evaluate(() => ({ n: window.GGShots.App.match.actions.length, toMove: window.GGShots.App.st.toMove }));
    ok(tried.n === before && tried.toMove === "S", `(b) End turn and Undo do nothing during the bot's think (${JSON.stringify(tried)})`);
    ok(!errors.length, `(b) no page errors (${errors.join("; ")})`);
    await page.close();
  }

  // (e) a reload in the middle of a bot's turn: through the worker exactly as through the direct call.
  {
    const play = async (init) => {
      const { page, errors } = await open("index.html?shots=1", init);
      await page.evaluate(setup, { id: "bwreload", brain: "brain8", pause: 500, endTurn: true });
      // wait for South's third action this turn (the 500 ms pause keeps the fourth away), then reload the match from its
      // record (as the page does on reopening)
      await page.waitForFunction(() => (window.GGShots.App.match.botMoves || []).length >= 3 || window.GGShots.App.st.toMove !== "S", null, { timeout: 180000, polling: 10 });
      await page.evaluate(() => { const G = window.GGShots; G.App.match = JSON.parse(JSON.stringify(G.App.match)); G.rebuild(); G.resetUi(); G.show("play"); });
      await page.waitForFunction(() => window.GGShots.App.st.toMove === "N" && window.GGShots.App.st.turn >= 2, null, { timeout: 180000, polling: 50 });
      const r = await page.evaluate(() => ({ actions: window.GGShots.App.match.actions, draws: window.GGShots.App.match.draws, path: window.GGBotPath() }));
      await page.close();
      return { r, errors };
    };
    const a = await play(), b = await play(NO_WORKER);
    ok(JSON.stringify(a.r.actions) === JSON.stringify(b.r.actions) && a.r.draws === b.r.draws, `(e) after a mid-turn reload, worker and direct call play the same turn (${a.r.actions.length} vs ${b.r.actions.length} actions)`);
    ok(a.r.path.worker > 0 && b.r.path.direct > 0, `(e) one run through the worker, one through the direct call`);
    ok(!a.errors.length && !b.errors.length, `(e) no page errors (${a.errors.concat(b.errors).join("; ")})`);
  }


  // (g) the line full mid-turn, then a re-plan after the last planned attack adds steps: it stays up until the turn ends.
  {
    const { page, errors } = await open("index.html?shots=1");
    await page.evaluate(() => { window.GGShots.Think.spinMs = 2500; });
    await page.evaluate(setup, { id: "bwfull", brain: "brain5", pause: 0, endTurn: true });
    await page.waitForFunction(() => !!window.GGShots.Think.pending, null, { timeout: 30000 });
    // The record as the bot would leave it: its last planned step, an attack ("1 step left"), puts the line at full
    await page.evaluate(() => {
      const G = window.GGShots, A = G.App, st = A.st;
      (A.match.botMoves = A.match.botMoves || []).push({ i: st.actions.length, team: "S", turn: st.turn, reason: "HM attacks LR (plan: 1 step left)" });
      G.updateTurnLine();
      // watch every frame: during South's turn the line must never be hidden or fading
      window.__g = { bad: [], passedAt: null, hiddenAt: null };
      const watch = () => {
        const el = document.getElementById("turnline"), s2 = A.st, now = performance.now();
        if (s2.phase === "play" && s2.toMove === "S" && (el.hidden || /fade/.test(el.className))) window.__g.bad.push({ n: s2.actions.length, cls: el.className, hidden: el.hidden });
        if (s2.toMove !== "S" && window.__g.passedAt === null) window.__g.passedAt = now;
        if (window.__g.passedAt !== null && el.hidden && window.__g.hiddenAt === null) window.__g.hiddenAt = now;
        if (window.__g.hiddenAt === null) requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    });
    await page.waitForTimeout(1300);
    const full = await page.evaluate(() => { const el = document.getElementById("turnline"); return { fill: +el.dataset.fill, cls: el.className, hidden: el.hidden, pending: !!window.GGShots.Think.pending }; });
    ok(full.fill === 1 && !full.hidden && !/fade/.test(full.cls), `(g) full mid-turn, the line stays up (${JSON.stringify(full)})`);
    ok(!full.pending || /think/.test(full.cls), `(g) a think over 1 s shimmers over the full line (${full.cls})`);
    // the re-plan after that attack adds steps; the bot plays on to the end of its turn
    await page.evaluate(() => {
      const G = window.GGShots, A = G.App, st = A.st;
      A.match.botMoves.push({ i: st.actions.length + 1, team: "S", turn: st.turn, reason: "HM moves to E5 (plan: 3 steps left)" });
      G.Think.spinMs = 200; G.updateTurnLine();
    });
    await page.waitForFunction(() => window.__g.hiddenAt !== null, null, { timeout: 180000, polling: 50 });
    const g = await page.evaluate(() => ({ bad: window.__g.bad.slice(0, 3), nBad: window.__g.bad.length, after: window.__g.hiddenAt - window.__g.passedAt, moves: window.GGShots.App.match.botMoves.filter((b) => b.team === "S").length }));
    ok(g.nBad === 0, `(g) the line never hid or faded while South was still playing (${g.nBad} bad frames ${JSON.stringify(g.bad)}; ${g.moves} South moves recorded)`);
    ok(g.after >= 700 && g.after <= 1600, `(g) after the turn passed it held full, then faded (${g.after.toFixed(0)} ms from the turn passing to gone; 250 + 500 + 150 expected)`);
    ok(!errors.length, `(g) no page errors (${errors.join("; ")})`);
    await page.close();
  }

  // (f) no "Thinking…" anywhere the player can read
  for (const f of [...fs.readdirSync(path.join(boardDir, "app")).filter((x) => x.endsWith(".js")).sort().map((x) => "app/" + x), "ui.js", "index.html"]) ok(!/Thinking…|Thinking\.\.\./.test(fs.readFileSync(path.join(boardDir, f), "utf8")), `(f) ${f} has no "Thinking…"`);

  await browser.close();
  server.close();
  console.log(`test_botworker: ${n - fails}/${n} passed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
