// Brief 042's screenshots at 393 × 665 and 1440 × 900, 2× pixels.
// node sims/shots_042.js                       → briefs/img/042/build/ (every frame the brief asks for)
// node sims/shots_042.js off <board> <outdir>  → the play screen with the readout Off only (Before/After pixel compare:
//                                                run it on a copy of the board from before the build and on this one)
"use strict";
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const OFF = process.argv[2] === "off";
const boardDir = path.resolve(OFF ? process.argv[3] : path.join(__dirname, "..", "board"));
const out = path.resolve(OFF ? process.argv[4] : path.join(__dirname, "..", "briefs", "img", "042", "build"));
fs.mkdirSync(out, { recursive: true });

// In the page: a hot-seat match at `format`, Random squads from a fixed seed, both sides deployed, North to move.
function startAt(format) {
  const G = window.GGShots, { App, E } = G;
  if (!App.setup) App.setup = G.loadSetup();
  Object.assign(App.setup, { format, squad: "random", seed: "SHOT-0420-0001", first: "N" });
  App.setup.players.N.type = "human"; App.setup.players.S.type = "human";
  App.rematch = null; App.botPicks = null;
  G.startMatch();
  const st = App.st;
  for (const team of ["N", "S"]) if (st.phase === "deploy") {
    const zone = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = zone[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  App.match.started = "2026-12-12T00:00:00.000Z"; App.match.id = "shot042";
  G.resetUi(); App.ui.zoom = null; G.show("play");
  document.getElementById("fieldscroll").scrollTop = 0;
}

(async () => {
  const browser = await chromium.launch();
  for (const [w, h, tag] of [[393, 665, "phone"], [1440, 900, "desktop"]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const url = "file://" + path.join(boardDir, "index.html") + "?shots=1";
    await page.goto(url); await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]'));
    await page.evaluate(() => localStorage.clear());
    await page.goto(url); await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]'));
    try { await page.evaluate(() => document.fonts.ready); } catch (e) { /* offline */ }
    await page.waitForTimeout(150);
    const shot = async (name) => { await page.waitForTimeout(120); await page.screenshot({ path: path.join(out, `${tag}-${name}.png`) }); console.log(`${tag}-${name}`); };
    const zoom = async (d) => { await page.evaluate((x) => window.GGShots.zoomStep(x), d); await page.waitForTimeout(100); };

    // The field with the readout Off (the pixel compare)
    for (const f of ["std7", "s13"]) { await page.evaluate(startAt, f); await shot(`play-off-${f}`); }
    if (OFF) { await ctx.close(); continue; }

    // New game with the Format block (7v7 and 13v13), Game settings without it
    await page.evaluate(() => { const G = window.GGShots; G.App.match = null; G.App.st = null; G.App.setup = G.loadSetup(); G.App.setup.seed = "SHOT-0420-0001"; G.show("setup"); });
    await page.evaluate(() => document.querySelector('#view-setup [data-seg="format"][data-val="std7"]').click()); await shot("newgame-7v7");
    await page.evaluate(() => document.querySelector('#view-setup [data-seg="format"][data-val="s13"]').click()); await shot("newgame-13v13");
    await page.evaluate(() => document.querySelector('[data-act="go-settings"]').click()); await shot("game-settings");

    // The in-match Settings screen with the new group (hot seat, so HOT SEAT shows too), Off then On
    await page.evaluate(startAt, "std7");
    await page.evaluate(() => window.GGShots.show("prefs")); await shot("settings-off");
    await page.evaluate(() => document.querySelector('#view-prefs [data-seg="hexsize"][data-val="on"]').click()); await shot("settings-on");

    // The field with the readout On: default, in, out, a mid-pinch value; 13v13 default
    for (const f of ["std7", "s13"]) {
      await page.evaluate(startAt, f); await shot(`readout-${f}-default`);
      if (f !== "std7") continue;
      await zoom(1); await shot(`readout-${f}-in`);
      await zoom(-1); await shot(`readout-${f}-out`);
      await page.evaluate(() => { const G = window.GGShots, v = document.getElementById("fieldwrap"); G.zoomTo(1.37, [300, 400], v.clientWidth / 2, v.clientHeight / 2); }); await shot(`readout-${f}-pinch`);
      await page.evaluate(() => document.getElementById("hexpill").click()); await page.waitForTimeout(30); await shot(`readout-${f}-copied`);
      await page.waitForTimeout(1000);
    }
    await ctx.close();
  }
  await browser.close();
})();
