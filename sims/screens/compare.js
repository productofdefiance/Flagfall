#!/usr/bin/env node
/* Screen comparison (Brief 045, kept for later refactors of the screen code).
 * Opens two board folders in headless Chromium, drives both through the same scripted screens, and compares the
 * screenshots pixel by pixel. Brief 045 split board/app.js into board/app/*.js with no change in behaviour: this is the
 * proof that every screen still draws the same. Use it again whenever screen code is moved without meaning to change it.
 *
 *   node sims/screens/compare.js <boardA> <boardB> [--out <dir>] [--only <state number>] [--save-all] [--turn-slide]
 *
 * Always run it with the same board on both sides first (`compare.js <main> <main>`): every state must show 0 pixels
 * differing. If it doesn't, the script isn't deterministic and a difference between two boards proves nothing.
 *
 * Every state is shot at 393 × 665 (phone) and 1280 × 800 (desktop), pixel ratio 1, in a fresh browser context
 * (empty storage). What keeps two runs identical:
 * - the page clock is frozen (Playwright's page.clock): the match ids, dates and every timer and animation frame move
 *   only when the script steps the clock, by the same amounts in every run;
 * - Math.random is the engine's own seeded generator (engine.js seededRandom, the one tests/rng.js uses), so the new
 *   game's seed and coin toss are the same in every run;
 * - scrolling the board asks to be smooth is done at once (smooth scrolling runs on the browser's own time);
 * - CSS animations are stopped for the shot (Playwright's animations: "disabled"); most states also ask for reduced
 *   motion; the bot's turn (10) and the attack overlay (11) don't, as those are the moving parts being shown;
 * - the bot thinks on the screen's thread (Think.brokenFor), never in its Web Worker, whose timing can't be frozen;
 * - the turn-start slide (Brief 056) is off (App.noTurnSlide): it moves the field when a play state opens on a human's
 *   turn, so with it on every phone play shot differs from a board without it (F056-1, the Editor, 17 Dec). With it off,
 *   the one shot that still differs from a board before Brief 056 is the hot-seat Flip view, whose old snap to the flag
 *   end the slide replaced. --turn-slide leaves it on (to look at the slide itself);
 * - nothing leaves the machine: requests to other hosts (the web fonts) get an empty answer, so both boards draw with
 *   the same fallback fonts.
 * Both boards are served one after the other from the same local address, so their pages have the same URL.
 *
 * For each shot it prints the pixels that differ (or "unreachable: why") and whether document.body.innerHTML matches
 * (extra evidence; <script> tags left out, as they name the files each board loads). PNGs of both boards and a diff
 * image (red = differing pixel) go to --out (default: a new temporary folder) for every shot that differs; --save-all
 * saves every shot. Page errors and console errors from either board are listed and count as a failure. Exits 1 if
 * anything differs, is unreachable or logged an error.
 * Not a test (no @test line, not named test_*.js): run it by hand. Needs Playwright with Chromium. */
"use strict";
const path = require("path"), fs = require("fs"), os = require("os"), http = require("http"), crypto = require("crypto");
const { chromium } = require("playwright");

// ---------- Arguments ----------
const argv = process.argv.slice(2), pos = [];
let outDir = null, only = null, saveAll = false, turnSlide = false;
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--out") outDir = argv[++i];
  else if (argv[i] === "--only") only = argv[++i].split(",").map(Number);
  else if (argv[i] === "--save-all") saveAll = true;
  else if (argv[i] === "--turn-slide") turnSlide = true;
  else pos.push(argv[i]);
}
if (pos.length !== 2) { console.log("usage: node sims/screens/compare.js <boardA> <boardB> [--out <dir>] [--only <n>[,<n>…]] [--save-all] [--turn-slide]"); process.exit(2); }
const boards = pos.map((p) => path.resolve(p));
for (const b of boards) if (!fs.existsSync(path.join(b, "index.html"))) { console.log(`no index.html in ${b}`); process.exit(2); }
outDir = path.resolve(outDir || fs.mkdtempSync(path.join(os.tmpdir(), "ff-screens-")));
fs.mkdirSync(outDir, { recursive: true });
console.log(`turn-start slide (Brief 056): ${turnSlide ? "on (--turn-slide)" : "off"}`);

const SIZES = [[393, 665], [1280, 800]];
const T0 = Date.UTC(2026, 10, 30, 9, 0, 0);   // the page clock starts here...
const T_PAUSE = T0 + 30000;                    // ...and is frozen here once the page has loaded
const SEEDED = require(path.join(boards[0], "engine.js")).seededRandom.toString();
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- In the page ----------
// Before any page script: seeded Math.random; scrolls asked to be smooth happen at once.
function initPage(src) {
  Math.random = (0, eval)("(" + src + ")")("screens-045");
  const inst = (o) => (o && typeof o === "object" && o.behavior === "smooth" ? Object.assign({}, o, { behavior: "instant" }) : o);
  for (const k of ["scrollTo", "scrollBy", "scroll"]) {
    const f = Element.prototype[k]; Element.prototype[k] = function (a, ...r) { return f.call(this, inst(a), ...r); };
    const w = window[k].bind(window); window[k] = (a, ...r) => w(inst(a), ...r);
  }
  const siv = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (o) { return siv.call(this, inst(o)); };
}
// A 7v7 (or 9v9) on the newest preset, North human, South Brain 5 (or human), both deployed, units placed (test_phone.js).
function setupPlay(arg) {
  const G = window.GGShots, { App, E, D } = G, BR = window.GGBrain;
  const rs = JSON.parse(JSON.stringify(D.PRESETS[D.PRESETS.length - 1]));
  const L = (list) => list.map(([id, card, fk]) => ({ id, card, fk: !!fk }));
  App.match = { id: "screens", started: new Date().toISOString(), rs, opts: { first: "N", players: { N: { type: "human" }, S: arg.south ? { type: "human" } : { type: "bot", brainId: "brain5" } }, names: { N: "North", S: "South" }, lineups: { N: L(arg.N), S: L(arg.S) }, seed: "SCRN-SHOT-0045", format: arg.format || "std7", size: arg.size }, brains: { S: BR.DEFAULT_BRAINS.brain5 || BR.DEFAULT_BRAINS.standard }, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st;
  for (const team of ["N", "S"]) {
    const zone = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = zone[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  for (const uid in arg.place) E.unitByUid(st, uid).hex = arg.place[uid];
  for (const uid of arg.charged || []) E.unitByUid(st, uid).sp = "charged";
  G.Think.brokenFor = App.match.id;   // the bot, if it moves, thinks on this thread (never the worker's timing)
  G.resetUi(); document.getElementById("fieldscroll").scrollTop = 0; G.show("play");
}
// A human-vs-human 7v7 played `turns` turns by Brain 5, seeded (test_hotseat.js), for a match log with rows.
function setupPlayed(arg) {
  const G = window.GGShots, { App, E, D } = G, Bot = window.GGBot, BR = window.GGBrain;
  const rs = JSON.parse(JSON.stringify(D.PRESETS[D.PRESETS.length - 1]));
  const codes = ["HM", "HM", "LM", "HR", "LR", "HA", "LA"];
  const cnt = {}; const L = codes.map((c) => { cnt[c] = (cnt[c] || 0) + 1; return { id: cnt[c] === 1 ? c : c + cnt[c], card: c, fk: false }; });
  App.match = { id: "screens", started: new Date().toISOString(), rs, view: "handoff",
    opts: { first: "N", players: { N: { type: "human" }, S: { type: "human" } }, names: { N: "North", S: "South" }, lineups: { N: L, S: L }, seed: "SCRN-SHOT-0045", format: "std7" }, brains: {}, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st, B = BR.DEFAULT_BRAINS.brain5, rnd = E.seededRandom("screens-log");
  for (const t of ["N", "S"]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B, rnd) });
  let k = 0;
  while (st.phase === "play" && st.turn <= arg.turns && k++ < 3000) { const a = Bot.chooseAction(st, B, rnd).action; const r = E.act(st, a, () => E.rollWith(st, rnd)); if (!r.ok) E.act(st, { type: "end" }); }
  App.match.actions = JSON.parse(JSON.stringify(st.actions));
  G.rebuild(); G.resetUi(); G.show("play");
}
const LINE = [["HM", "HM", true], ["HM2", "HM"], ["LM", "LM"], ["HR", "HR"], ["LR", "LR"], ["HA", "HA"], ["LA", "LA"]];
const PLACE = { "N-HM": "E4", "N-HM2": "D9", "N-LM": "G9", "N-HR": "E7", "N-LR": "C9", "N-HA": "F6", "N-LA": "D7",
  "S-HM": "E16", "S-HM2": "B10", "S-LM": "B9", "S-HR": "H13", "S-LR": "G10", "S-HA": "G12", "S-LA": "C14" };
const BASE = { N: LINE, S: LINE, place: PLACE };
const CAV = [["HC", "HC"], ["LC", "LC"], ["HM", "HM", true], ["HA", "HA"], ["HR", "HR"], ["LR", "LR"], ["LA", "LA"]];
const C9 = { N: CAV, S: CAV, format: "s9", size: 9, charged: ["N-HC", "N-LC"], place: { "N-HC": "F9", "N-LC": "D9", "N-HM": "F4", "N-HA": "E6", "N-HR": "G6", "N-LR": "C6", "N-LA": "H7",
  "S-HC": "J18", "S-LC": "B17", "S-HM": "F20", "S-HA": "F14", "S-HR": "F12", "S-LR": "D12", "S-LA": "C13" } };
// Read in the page: what the screen shows now.
function look() {
  const G = window.GGShots, App = G.App, ui = App.ui || {}, st = App.st;
  const vis = (id) => { const e = document.getElementById(id); return !!e && !e.hidden && getComputedStyle(e).display !== "none" && e.getClientRects().length > 0; };
  return { view: App.view, phase: st && st.phase, toMove: st && st.toMove, sel: ui.sel, ghost: ui.ghost, armed: ui.armed, sheet: ui.sheet && ui.sheet.kind, target: ui.sheet && ui.sheet.target,
    ride: ui.ride ? { from: ui.ride.from, taps: ui.ride.taps } : null, menu: !!ui.menu, flip: !!ui.flip, mview: App.match && App.match.view, placed: Object.keys(ui.placements || {}).length,
    lineupCard: App.lineupCard || null, format: App.setup && App.setup.format, plays: G.Anim.plays.length, fx: (document.getElementById("fxlayer") || {}).innerHTML ? 1 : 0,
    turnline: vis("turnline"), botMoves: (App.match && App.match.botMoves || []).length, logview: vis("logview"), logside: vis("logside"), hexpill: vis("hexpill"),
    spRow: !!document.querySelector("#actions [data-act=sp-big]"), cover: vis("cover"), matches: document.querySelectorAll("#view-match tr").length };
}

// ---------- The states ----------
// Each: n, name, the shots it takes (labels), reduced motion or not, and run(S). S.shot(label, test) refuses to shoot
// (the state is unreachable) when test(look()) is false, so a state that silently shows the wrong screen fails.
const STATES = [
  { n: 1, name: "Home", shots: ["Home"], run: async (S) => {
    await S.shot("Home", (l) => l.view === "home");
  } },
  { n: 2, name: "New game", shots: ["New game · default", "New game · 13v13"], run: async (S) => {
    await S.click('[data-act="new"]');
    await S.shot("New game · default", (l) => l.view === "setup" && l.format === "std7");
    await S.click('#view-setup [data-seg="format"][data-val="s13"]');
    await S.shot("New game · 13v13", (l) => l.view === "setup" && l.format === "s13");
  } },
  { n: 3, name: "Game settings", shots: ["Game settings"], run: async (S) => {
    await S.click('[data-act="new"]'); await S.click('[data-act="go-settings"]');
    await S.shot("Game settings", (l) => l.view === "settings");
  } },
  { n: 4, name: "Lineup", shots: ["Lineup · unit card"], run: async (S) => {
    await S.click('[data-act="new"]'); await S.click('[data-seg="first"][data-val="N"]'); await S.click('[data-act="setup-next"]');
    await S.click('#view-lineup [data-act="lineup-card"]');
    await S.shot("Lineup · unit card", (l) => l.view === "lineup" && !!l.lineupCard);
  } },
  { n: 5, name: "Deployment", shots: ["Deployment · 3 placed"], run: async (S) => {
    await S.click('[data-act="new"]'); await S.click('[data-seg="first"][data-val="N"]'); await S.click('[data-act="setup-next"]');
    await S.click('#view-lineup [data-act="lineup-next"]');
    const uids = await S.page.evaluate(() => { const { App, E } = window.GGShots, st = App.st;
      const zone = E.deployZone(st, "N").filter((h) => h !== E.fieldOf(st).FLAG.N);
      return st.units.filter((u) => u.team === "N").slice(0, 3).map((u, i) => [u.uid, zone[(i * 3 + 2) % zone.length]]); });
    for (const [uid, hex] of uids) { await S.click(`[data-act="deploy-pick"][data-uid="${uid}"]`); await S.ev((h) => window.GGShots.onBoardTap(h), hex); await S.settle(); }
    await S.click(`[data-act="deploy-pick"][data-uid="${(await S.page.evaluate(() => window.GGShots.App.st.units.filter((u) => u.team === "N")[3].uid))}"]`);
    await S.shot("Deployment · 3 placed", (l) => l.view === "play" && l.phase === "deploy" && l.placed === 3);
  } },
  { n: 6, name: "Play: a unit selected", shots: ["Unit selected", "Move previewed"], run: async (S) => {
    await S.ev(setupPlay, BASE); await S.settle();
    await S.ev(() => window.GGShots.onBoardTap("C9")); await S.settle();
    await S.shot("Unit selected", (l) => l.view === "play" && l.sel === "N-LR" && !l.ghost);
    await S.ev(() => window.GGShots.onBoardTap("C10")); await S.settle();
    await S.shot("Move previewed", (l) => l.sel === "N-LR" && l.ghost === "C10");
  } },
  { n: 7, name: "Attack preview", shots: ["Attack sheet"], run: async (S) => {
    await S.ev(setupPlay, BASE); await S.settle();
    await S.ev(() => { const G = window.GGShots; G.App.ui.sel = "N-LM"; G.App.ui.armed = "attack"; G.render(); G.onBoardTap("G10"); }); await S.settle();
    await S.shot("Attack sheet", (l) => l.sheet === "attack" && l.target === "S-LR");
  } },
  { n: 8, name: "Special, warmed", shots: ["Special row", "Special sheet"], run: async (S) => {
    // Heavy Ranged, charged, with two targets: the special row first, then a target tapped opens the gold sheet.
    await S.ev(setupPlay, Object.assign({}, BASE, { charged: ["N-HR"] })); await S.settle();
    await S.ev(() => window.GGShots.onBoardTap("E7")); await S.settle();
    await S.click('#actions [data-act="special"]');
    await S.shot("Special row", (l) => l.sel === "N-HR" && l.spRow && !l.sheet);
    await S.click('#actions [data-act="sp-big"]');
    await S.ev(() => window.GGShots.onBoardTap("G10")); await S.settle();
    await S.shot("Special sheet", (l) => l.sel === "N-HR" && l.sheet === "special" && l.target === "S-LR");
  } },
  { n: 9, name: "Charge and Breakaway (9v9)", shots: ["Charge aimed", "Breakaway route"], run: async (S) => {
    await S.ev(setupPlay, C9); await S.settle();
    await S.ev(() => { const G = window.GGShots; G.App.ui.sel = "N-HC"; G.render(); document.querySelector('#actions [data-act="special"]').click(); G.App.ui.sheet = null; G.onBoardTap("F11"); }); await S.settle();
    await S.shot("Charge aimed", (l) => l.ride && l.ride.from === "F11" && l.target === "S-HR");
    await S.ev(setupPlay, C9); await S.settle();
    await S.ev(() => { const G = window.GGShots; G.App.ui.sel = "N-LC"; G.render(); document.querySelector('#actions [data-act="special"]').click(); const b = document.querySelector('#actions [data-act="sp-big"]'); if (b) b.click(); G.onBoardTap("D12"); G.onBoardTap("C13"); }); await S.settle();
    await S.shot("Breakaway route", (l) => l.sheet === "special" && l.target === "S-LA" && l.ride && JSON.stringify(l.ride.taps) === '["D12"]');
  } },
  { n: 10, name: "Bot's turn", motion: true, shots: ["Bot's turn · turn line"], run: async (S) => {
    await S.ev(setupPlay, BASE); await S.settle();
    await S.click('#actions [data-act="end"]'); await S.click('#actions [data-act="end"]', 0);
    await S.settle(1200);
    await S.shot("Bot's turn · turn line", (l) => l.phase === "play" && l.toMove === "S" && l.turnline && l.botMoves >= 1);
  } },
  { n: 11, name: "Attack overlay mid-beat (Fast)", motion: true, shots: ["Overlay mid-beat"], run: async (S) => {
    await S.ev(setupPlay, BASE); await S.settle();
    await S.click('[data-act="options"]'); await S.click('[data-act="menu-settings"]');
    await S.click('#view-prefs [data-seg="animspeed"][data-val="fast"]'); await S.click('#view-prefs .footer [data-to="play"]');
    await S.ev(() => { const G = window.GGShots; G.App.ui.sel = "N-LM"; G.App.ui.armed = "attack"; G.render(); G.onBoardTap("G10"); }); await S.settle();
    await S.click('[data-act="attack-confirm"]', 0);
    const dur = await S.ev(() => { const p = window.GGShots.Anim.plays; return p.length ? p[0].dur : 0; });
    await S.page.clock.runFor(Math.round(dur * 0.45));   // mid-beat: no settle (it would step the clock on)
    await sleep(80);
    await S.shot("Overlay mid-beat", (l) => l.plays > 0 && l.fx === 1 && dur > 0);
  } },
  { n: 12, name: "Options menu", shots: ["Options menu"], run: async (S) => {
    await S.ev(setupPlay, BASE); await S.settle();
    await S.click('[data-act="options"]');
    await S.shot("Options menu", (l) => l.view === "play" && l.menu);
  } },
  { n: 13, name: "In-match Settings", shots: ["Settings"], run: async (S) => {
    await S.ev(setupPlay, BASE); await S.settle();
    await S.click('[data-act="options"]'); await S.click('[data-act="menu-settings"]');
    await S.shot("Settings", (l) => l.view === "prefs");
  } },
  { n: 14, name: "Match log", shots: ["Match log open"], run: async (S) => {
    await S.ev(setupPlayed, { turns: 2 }); await S.settle();
    if (!(await S.ev(look)).logside) await S.click('[data-act="log"]');   // desktop at 1280: the docked log is open already
    await S.shot("Match log open", (l) => l.view === "play" && (l.logview || l.logside));
  } },
  { n: 15, name: "End of match", shots: ["End sheet", "Rematch sheet"], run: async (S) => {
    await S.ev(setupPlay, BASE); await S.settle();
    await S.ev(() => window.GGShots.act({ type: "surrender", team: "N" })); await S.settle();
    await S.shot("End sheet", (l) => l.phase === "over" && l.sheet === "over");
    await S.click('#sheet [data-act="rematch"]');
    await S.shot("Rematch sheet", (l) => l.phase === "over" && l.sheet === "rematch");
  } },
  { n: 16, name: "Data screens", shots: ["Unit data", "Rules", "Opponent", "Matches"], run: async (S) => {
    await S.click('#view-home [data-act="go-units"]');
    await S.shot("Unit data", (l) => l.view === "units");
    if (await S.ev(() => !![...document.querySelectorAll('[data-act="go-rules"]')].find((e) => e.getClientRects().length))) await S.click('[data-act="go-rules"]');
    else { await S.ev(() => window.GGShots.show("rules")); await S.settle(); }
    await S.shot("Rules", (l) => l.view === "rules");
    await S.ev(() => window.GGShots.show("home")); await S.settle();
    await S.click('#view-home [data-act="go-opponent"]');
    await S.shot("Opponent", (l) => l.view === "opponent");
    await S.ev(setupPlay, BASE); await S.settle();   // a finished match, so Matches lists a result
    await S.ev(() => window.GGShots.act({ type: "surrender", team: "N" })); await S.settle();
    await S.ev(() => window.GGShots.show("home")); await S.settle();
    await S.click('#view-home [data-act="go-match"]');
    await S.shot("Matches", (l) => l.view === "match" && l.matches > 0);
  } },
  { n: 17, name: "Hot-seat Flip view", shots: ["Flip view"], run: async (S) => {
    await S.click('[data-act="new"]');
    await S.click('[data-seg="player-S"][data-val="human"]'); await S.click('[data-seg="first"][data-val="N"]'); await S.click('[data-seg="squad"][data-val="random"]');
    await S.click('[data-act="go-settings"]'); await S.click('#view-settings [data-seg="view"][data-val="flip"]'); await S.click('#view-settings [data-act="go"][data-to="setup"]');
    await S.click('[data-act="setup-next"]');
    for (let i = 0; i < 2; i++) { await S.click('[data-act="cover-ok"]'); await S.click('[data-act="deploy-fill"]'); await S.click('[data-act="deploy-done"]'); }
    await S.click('[data-act="cover-ok"]');
    await S.shot("Flip view", (l) => l.view === "play" && l.phase === "play" && l.mview === "flip" && l.flip && !l.cover && l.toMove === "N");
  } },
  { n: 18, name: "Hex size readout", shots: ["Hex size on"], run: async (S) => {
    await S.ev(setupPlay, BASE); await S.settle();
    await S.click('[data-act="options"]'); await S.click('[data-act="menu-settings"]');
    await S.click('#view-prefs [data-seg="hexsize"][data-val="on"]'); await S.click('#view-prefs .footer [data-to="play"]');
    await S.shot("Hex size on", (l) => l.view === "play" && l.hexpill);
  } }
];

// ---------- One board ----------
async function shootBoard(browser, base, label) {
  const shots = {}, errors = [];
  for (const st of STATES) {
    if (only && !only.includes(st.n)) continue;
    for (const [w, h] of SIZES) {
      const size = `${w}×${h}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: st.motion ? "no-preference" : "reduce", locale: "en-US", timezoneId: "UTC" });
      await ctx.route((u) => !u.href.startsWith(base), (r) => r.fulfill({ status: 200, contentType: /css/.test(r.request().url()) ? "text/css" : "text/plain", body: "" }));
      const page = await ctx.newPage();
      const where = `${label} ${st.n} ${size}`;
      page.on("pageerror", (e) => errors.push(`${where}: page error: ${e.message}`));
      page.on("console", (m) => { if (m.type() === "error") errors.push(`${where}: console error: ${m.text()}`); });
      await page.addInitScript(initPage, SEEDED);
      await page.clock.install({ time: T0 });
      const S = {
        page,
        ev: (fn, arg) => page.evaluate(fn, arg),
        settle: async (ms) => { await page.clock.runFor(ms == null ? 400 : ms); await sleep(40); await page.clock.runFor(100); await sleep(40); },
        click: async (sel, ms) => {
          await page.evaluate((s) => {
            const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length > 0 && getComputedStyle(x).visibility !== "hidden");
            if (!e) throw new Error("nothing visible to click: " + s);
            e.click();
          }, sel);
          if (ms !== 0) await S.settle(ms);
        },
        shot: async (name, test) => {
          const l = await page.evaluate(look);
          if (!test(l)) throw new Error(`"${name}" not reached: ${JSON.stringify(l)}`);
          await page.evaluate(() => document.fonts.ready.then(() => 0));
          // Repaint everything from scratch, so the picture doesn't depend on which parts the browser happened to
          // repaint during the state (that left anti-aliasing differences along old repaint edges).
          await page.evaluate(() => { document.documentElement.style.visibility = "hidden"; }); await sleep(60);
          await page.evaluate(() => { document.documentElement.style.visibility = ""; }); await sleep(60);
          const png = await page.screenshot({ animations: "disabled", caret: "hide" });
          // The <script> tags sit in <body> and name the files a board loads, which is what a split changes: left out.
          const html = await page.evaluate(() => document.body.innerHTML.replace(/<script\b[^>]*>[\s\S]*?<\/script>\s*/g, ""));
          shots[`${st.n}|${name}|${size}`] = { png, html };
        }
      };
      try {
        await page.goto(base + "index.html?shots=1");
        for (let i = 0; i < 200; i++) { if (await page.evaluate(() => !!(window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]')))) break; await sleep(50); }
        if (!turnSlide) await page.evaluate(() => { window.GGShots.App.noTurnSlide = true; });   // F056-1: like with like (a board without the slide ignores it)
        await page.evaluate(() => document.fonts.ready.then(() => 0));
        await page.clock.pauseAt(T_PAUSE);
        await S.settle();
        await st.run(S);
      } catch (e) {
        for (const name of st.shots) { const k = `${st.n}|${name}|${size}`; if (!shots[k]) shots[k] = { unreachable: String(e.message || e).split("\n")[0].slice(0, 300) }; }
      }
      await ctx.close();
    }
  }
  return { shots, errors };
}

// ---------- Pixel compare (in a blank page: no new packages) ----------
async function pixelDiff(page, a, b) {
  return page.evaluate(async ([a64, b64]) => {
    const img = async (s) => createImageBitmap(await (await fetch("data:image/png;base64," + s)).blob());
    const [ia, ib] = [await img(a64), await img(b64)];
    const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
    const data = (im) => { const c = new OffscreenCanvas(w, h), x = c.getContext("2d"); x.drawImage(im, 0, 0); return x.getImageData(0, 0, w, h).data; };
    const da = data(ia), db = data(ib), c = new OffscreenCanvas(w, h), x = c.getContext("2d"), out = x.createImageData(w, h);
    let n = 0;
    for (let i = 0; i < da.length; i += 4) {
      const same = da[i] === db[i] && da[i + 1] === db[i + 1] && da[i + 2] === db[i + 2] && da[i + 3] === db[i + 3];
      if (!same) { n++; out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 0; out.data[i + 3] = 255; }
      else { const g = 235 + Math.round((da[i] + da[i + 1] + da[i + 2]) / 3 / 255 * 20); out.data[i] = out.data[i + 1] = out.data[i + 2] = g; out.data[i + 3] = 255; }
    }
    x.putImageData(out, 0, 0);
    const blob = await c.convertToBlob({ type: "image/png" }), buf = new Uint8Array(await blob.arrayBuffer());
    let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return { n, sizeA: [ia.width, ia.height], sizeB: [ib.width, ib.height], diff: btoa(s) };
  }, [a.toString("base64"), b.toString("base64")]);
}

(async () => {
  const t0 = Date.now();
  let root = boards[0];
  const server = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    const body = fs.readFileSync(f); res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Content-Length": body.length, "Cache-Control": "no-store" }); res.end(body);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const runs = [];
  for (let i = 0; i < 2; i++) { root = boards[i]; runs.push(await shootBoard(browser, base, i ? "B" : "A")); }
  server.close();

  const cmp = await browser.newPage();
  const rows = [];
  let bad = 0;
  const slug = (k) => k.replace(/[^A-Za-z0-9×]+/g, "-").replace(/^-|-$/g, "");
  for (const k of Object.keys(runs[0].shots)) {
    const [n, name, size] = k.split("|"), a = runs[0].shots[k], b = runs[1].shots[k] || { unreachable: "not shot" };
    let px, note = "";
    if (a.unreachable || b.unreachable) { px = `unreachable: ${a.unreachable ? "A: " + a.unreachable : ""}${a.unreachable && b.unreachable ? "; " : ""}${b.unreachable ? "B: " + b.unreachable : ""}`; bad++; }
    else {
      let d = 0;
      if (!a.png.equals(b.png)) {
        const r = await pixelDiff(cmp, a.png, b.png);
        d = r.n;
        if (r.sizeA.join() !== r.sizeB.join()) note = `screenshot sizes ${r.sizeA.join("×")} vs ${r.sizeB.join("×")}; `;
        if (d > 0) fs.writeFileSync(path.join(outDir, slug(k) + "-diff.png"), Buffer.from(r.diff, "base64"));
      }
      px = String(d);
      if (d > 0) bad++;
      if (d > 0 || saveAll) { fs.writeFileSync(path.join(outDir, slug(k) + "-A.png"), a.png); fs.writeFileSync(path.join(outDir, slug(k) + "-B.png"), b.png); }
      const ha = crypto.createHash("sha1").update(a.html).digest("hex").slice(0, 10), hb = crypto.createHash("sha1").update(b.html).digest("hex").slice(0, 10);
      if (ha !== hb) {
        let i = 0; while (i < a.html.length && a.html[i] === b.html[i]) i++;
        note += `body HTML differs: ${a.html.length} vs ${b.html.length} chars, first at ${i}: A "${a.html.slice(Math.max(0, i - 40), i + 60).replace(/\s+/g, " ")}" | B "${b.html.slice(Math.max(0, i - 40), i + 60).replace(/\s+/g, " ")}"`;
        fs.writeFileSync(path.join(outDir, slug(k) + "-A.html"), a.html); fs.writeFileSync(path.join(outDir, slug(k) + "-B.html"), b.html);
      }
    }
    rows.push([n, name, size, px, note]);
  }
  await browser.close();

  const wN = Math.max(...rows.map((r) => (r[0] + " " + r[1]).length)), wS = Math.max(...rows.map((r) => r[2].length));
  console.log(`A: ${boards[0]}\nB: ${boards[1]}\n`);
  console.log(`${"State".padEnd(wN)}  ${"Size".padEnd(wS)}  Pixels differing`);
  for (const r of rows) console.log(`${(r[0] + " " + r[1]).padEnd(wN)}  ${r[2].padEnd(wS)}  ${r[3]}${r[4] ? "\n" + " ".repeat(wN + wS + 4) + "note: " + r[4] : ""}`);
  const errs = runs[0].errors.concat(runs[1].errors);
  if (errs.length) { console.log(`\nPage and console errors (${errs.length}):`); for (const e of errs) console.log("  " + e); }
  const htmlDiffs = rows.filter((r) => r[4] && /body HTML/.test(r[4])).length;
  console.log(`\n${rows.length} shots · ${bad} differ or unreachable · ${htmlDiffs} with different body HTML · ${errs.length} errors · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log(`Screenshots: ${outDir}`);
  process.exit(bad || errs.length ? 1 : 0);
})();
