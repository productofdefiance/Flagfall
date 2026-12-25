// Brief 066's screenshots at 393 × 665, 2× pixels: a reloading enemy tapped, the whole field, your own reloading unit
// tapped, the key; then both zooms at 5v5 and 13v13; and the desktop bar. Prints the dot's size on screen per format.
// node sims/shots_066.js   → briefs/img/066/build/
"use strict";
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const out = path.join(__dirname, "..", "briefs", "img", "066", "build");
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });

// In the page: South (you) to move against North's bot on turn 8; two Heavy Ranged a side, forward, some reloading.
function setup(format) {
  const G = window.GGShots, { App, E, D } = G, rs = JSON.parse(JSON.stringify(D.PRESETS.find((p) => p.id === "v3.15")));
  const fm = G.WT.formatOf(format), F5 = ["HM", "HR", "HR", "LM", "HA"], F7 = F5.concat(["LR", "LA"]);
  const cards = fm.size === 5 ? F5 : fm.size === 7 ? F7 : fm.size === 9 ? F7.concat(["LM", "HM"]) : F7.concat(["HR", "HR", "HM", "LM", "LR", "LA"]);
  const seen = {}, L = cards.map((c) => { seen[c] = (seen[c] || 0) + 1; return { id: c + (seen[c] > 1 ? seen[c] : ""), card: c, fk: false }; });
  App.match = { id: "shot", started: new Date().toISOString(), rs, view: "handoff", opts: { first: "S", players: { N: { type: "bot", brainId: "brain5" }, S: { type: "human" } }, names: { N: "North", S: "South" }, lineups: { N: L, S: L }, seed: "SHOT-066", format, size: fm.size },
    brains: { N: window.GGBrain.DEFAULT_BRAINS.brain5 }, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st, F = E.fieldOf(st);
  for (const team of ["S", "N"]) { const z = E.deployZone(st, team).filter((h) => h !== F.FLAG[team]), p = {}; let i = 0; for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++]; const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error); }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  // Each side in rows, two hexes in front of the halfway line, Heavy Ranged behind.
  const mid = G.pos(F.centre), used = new Set();
  for (const team of ["N", "S"]) {
    const up = G.pos(F.FLAG[team])[1] < mid[1] ? -1 : 1;
    const cells = F.CELLS.filter((h) => { const [x, y] = G.pos(h); return (y - mid[1]) * up > 40 && (Math.round(x / 45) + Math.round(y / 26)) % 3 !== 0; }).sort((a, b) => { const c = (h) => Math.abs(G.pos(h)[1] - mid[1]) + Math.abs(G.pos(h)[0] - mid[0]) * 0.35; return c(a) - c(b); });
    const us = st.units.filter((u) => u.team === team).sort((a, b) => (a.card === "HR") - (b.card === "HR"));
    for (const u of us) { u.hex = cells.find((h) => !used.has(h)); used.add(u.hex); }
  }
  for (const u of st.units) if (u.card === "HR") { if (u.team === "N" && u.id === "HR") u.attackedThis = true; if (u.team === "S") u.attackedLast = true; }
  st.turn = 8;
  G.resetUi(); G.show("play");
}
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, deviceScaleFactor: 2 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("file://" + path.join(__dirname, "..", "board", "index.html") + "?shots=1");
  await page.waitForFunction(() => window.GGShots && document.querySelector('[data-act="new"]'));
  await page.evaluate(() => { localStorage.clear(); window.GGShots.App.noAnim = true; return document.fonts.ready; });
  const shoot = async (name) => { await page.waitForTimeout(250); await page.screenshot({ path: path.join(out, name + ".png") }); };
  const view = (uid, zoom) => page.evaluate(([uid, zoom]) => { const G = window.GGShots, ui = G.App.ui; ui.sheet = null; ui.sel = uid; ui.zoom = zoom; G.render(); G.revealHex(G.E.unitByUid(G.App.st, uid || "N-HR").hex, true); }, [uid, zoom]);
  const size = () => page.evaluate(() => { const s = document.getElementById("board"), k = s.getBoundingClientRect().width / +s.getAttribute("viewBox").split(" ")[2], d = document.querySelector(".reloaddot"), r = +d.getAttribute("r"), w = +d.getAttribute("stroke-width"); return `hex ${(60 * k).toFixed(1)} px, red ${((2 * r - w) * k).toFixed(1)} px, with edge ${((2 * r + w) * k).toFixed(1)} px, token ${(2 * k * +document.querySelector("g.unit circle[fill^='var(--n']").getAttribute("r")).toFixed(1)} px`; });
  await page.evaluate(setup, "std7");
  await view("N-HR", null); await shoot("1-enemy-tapped");
  await view(null, 0.01); await shoot("2-whole-field");
  await view("S-HR", null); await shoot("3-own-tapped");
  await page.evaluate(() => document.querySelector('[data-act="key-open"]').click()); await shoot("4-key");
  for (const [f, lab] of [["blitz5", "5v5"], ["std7", "7v7"], ["s9", "9v9"], ["s13", "13v13"]]) {
    await page.evaluate(setup, f);
    await view(null, null); if (/^5|^13/.test(lab)) await shoot(`5-${lab}-close`); console.log(lab, "close:", await size());
    await view(null, 0.01); if (/^5|^13/.test(lab)) await shoot(`5-${lab}-whole`); console.log(lab, "whole field:", await size());
  }
  await page.setViewportSize({ width: 1280, height: 800 }); await page.evaluate(setup, "std7"); await view("N-HR", null); await shoot("6-desktop-enemy-tapped");
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
