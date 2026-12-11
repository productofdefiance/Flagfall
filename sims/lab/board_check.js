// @test job=board quick=10 release=10 night=no browser
// Board check (Brief 008): N simulated games and the same N games opened on the board from their watch links must
// play identical moves (same hash). node sims/lab/board_check.js [games, default 10] [board folder, default ../../board]
// Brief 012-2: plus one v3.11 9v9 Cavalry game with the default lineups (the games count is the foot games before it).
// Needs Playwright with Chromium (pre-installed in Claude sessions; `npx playwright install chromium` elsewhere).
// Brief 034: the board is served over a local web server (as GitHub Pages serves it) so its bot thinks in the Web
// Worker; every game must have gone through the worker (GGBotPath: worker answers > 0, none on the screen's thread).
const path = require("path");
const games = +(process.argv[2] || 10), boardDir = path.resolve(process.argv[3] || path.join(__dirname, "..", "..", "board"));
const W = require(path.join(boardDir, "watch.js")), V = require(path.join(boardDir, "version.js"));
const rnd = require(path.join(boardDir, "tests", "rng.js"))("board_check", 0);
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
(async () => {
  const server = http.createServer((req, res) => {
    const f = path.join(boardDir, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
    if (!f.startsWith(boardDir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const body = fs.readFileSync(f); res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Content-Length": body.length, "Cache-Control": "no-store" }); res.end(body);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  let fails = 0;
  // Mixed formats, lineups and brains, all fast: Standard and Brain 5 at 5v5, and one 7v7.
  const plan = Array.from({ length: games }, (_, i) => ({
    seed: W.seedFrom(rnd), v: V.game || null, rules: "v3.4", format: i % 5 === 4 ? "std7" : "blitz5",
    n: i % 3 === 0 ? "standard" : "brain5", s: i % 2 ? "standard" : "brain5", mixN: i % 4 === 1 ? "light" : "mixed", mixS: i % 4 === 2 ? "light" : "mixed", first: i % 3 === 2 ? "S" : "coin",
    // Brief 012 §0.1, §0.2: links with a side's own lineup, and sim-only links (a switch off, a number changed), open on the board too
    ...(i % 5 === 2 ? { lineN: "HM.HM.HA.HR.LR" } : {}), ...(i % 5 === 3 ? { off: ["tackleUsesCap"], set: { "game.poleHP": 12 } } : {}) }));
  // Brief 012-2 (red team F10): one Cavalry game too, v3.11 at 9v9 with the default lineups and Brain 11 on both sides,
  // its seed dealt after the others so theirs stay as they were.
  plan.push({ seed: W.seedFrom(rnd), v: V.game || null, rules: "v3.11", format: "s9", n: "brain11", s: "brain11", mixN: "default", mixS: "default", first: "coin" });
  for (const spec of plan) {
    const sim = W.playOut(spec), want = W.actionsHash(sim.st.actions);
    const page = await browser.newPage();
    const errors = []; page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "index.html" + W.toQuery(spec) + "&fast=1");
    let got = null, res = null, via = null;
    try {
      await page.waitForFunction(() => window.GGWatchState && window.GGWatchState().over, null, { timeout: 600000, polling: 500 });
      const s = await page.evaluate(() => window.GGWatchState());
      got = W.actionsHash(s.actions); res = s.result;
      via = await page.evaluate(() => (window.GGBotPath ? window.GGBotPath() : null));
    } catch (e) { errors.push(e.message); }
    const viaWorker = !!(via && via.worker > 0 && via.direct === 0);
    if (!viaWorker) errors.push(`not through the worker (${via ? `worker ${via.worker}, direct ${via.direct}` : "no GGBotPath"})`);
    const same = got === want && JSON.stringify(res) === JSON.stringify(sim.st.result) && viaWorker;
    if (!same) fails++;
    console.log(`${same ? "same" : "DIFFERENT"}  ${spec.seed} ${spec.format} ${spec.n} v ${spec.s} (${spec.mixN}/${spec.mixS}, first ${spec.first}${spec.lineN ? ", ln " + spec.lineN : ""}${spec.off ? ", off " + spec.off + ", set " + JSON.stringify(spec.set) : ""}): sim ${want} ${sim.st.result && sim.st.result.how} | board ${got} ${res && res.how}${via ? ` | worker ${via.worker}, direct ${via.direct}` : ""}${errors.length ? " | errors: " + errors.join("; ") : ""}`);
    await page.close();
  }
  await browser.close();
  server.close();
  console.log(`${plan.length} games, ${fails} different`);
  process.exit(fails ? 1 : 0);
})();
