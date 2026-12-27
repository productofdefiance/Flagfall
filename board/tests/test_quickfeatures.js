// @test job=board quick=yes release=yes night=no browser
// Quick features (Brief 064) in a headless browser at 393 × 665:
// A. Rematch in the game menu:
// - the item shows in deploy and play on either side's turn (below the separator, above Surrender, not red), never once
//   the match is over and never in a primer lesson; Surrender keeps its own rule (a human's turn in play only);
// - it opens the rematch sheet; while that is open over a match in progress the bot starts nothing and the field
//   takes no taps; Cancel and Escape go back to the game (not to the end sheet), and the bot carries on;
// - the go button over a match in progress asks first (New game's box, "Abandon and rematch"); Cancel there keeps the
//   sheet as set; yes: the match left is in Matches as unfinished (New game's record), the new one follows the switches;
// - Same lineups: No: the Lineup screen's back arrow leaves the old match live and unfiled; it is filed only once the
//   rematch starts;
// - a finished match's rematch asks nothing and its Cancel still returns to the end sheet;
// - a rematch from Your first match leaves that row as it was.
// B. Mirror on the bot's Pick lineup screen (Brief 064-2 moved it there from the human's Lineup footer):
// - never on the human's own Lineup screen (vs a bot, hot seat, a rematch's): its footer is Reset and the main button;
// - on the bot's Pick lineup screen: Reset · Mirror · Done at 1 : 1 : 2, no label wraps at 393 px;
// - greyed with "Pick your own units first." when the human's pick is empty, with the squad check's own reason when
//   blocked; a short squad may be mirrored;
// - a tap sets the screen's pick to the human's, unit for unit and keeper, and stays; the pill names the bot side; Done
//   keeps it (the bot box shows it), the back arrow doesn't; the started match holds both lineups equal; Clear there empties
//   it (Clear on your screen too);
// - the bot box on your Lineup screen shows the squad the bot side will field: its own (Pick <Side> lineup · Mirror) or
//   the one set; the whole box opens the bot's screen (tap or Enter), one corner button is Mirror or Reset and opens
//   nothing; Mirror copies yours; Reset gives the bot its own back (a Reset straight after Mirror, a double tap, is
//   ignored); the started match fields what the box showed.
// C. Nothing lost or stuck on a trip to another screen (Brief 071; fails on the board before it):
// - units placed but not confirmed survive the rematch's Lineup screen and a reload; only legal ones come back; never
//   for another side or match; gone on Ready, an abandon and a started rematch; never in the match, its saved copy or a
//   copied record; a lesson leaves them alone; hot seat: the cover first, and one side's never shown to the other;
// - leaving the match screen closes the rematch sheet over a match in progress and the bot carries on (Home, Matches);
//   a finished match's sheet stays.
// Fails on main's board before Brief 064-2 (Mirror on the human's footer); on the board before Brief 064 (no Rematch item).
// node tests/test_quickfeatures.js [board folder]   (needs Playwright with Chromium)
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const click = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s); if (!b) throw new Error("no " + s); b.click(); }, sel);

// In the page: a match on the newest rule set, both sides as asked, started as New game would.
function begin(arg) {
  const G = window.GGShots, { App, D } = G;
  const rsId = D.PRESETS[D.PRESETS.length - 1].id;
  for (const id in App.brains) App.brains[id] = JSON.parse(JSON.stringify(App.brains[id]));
  for (const id in App.brains) if (App.brains[id].settings) App.brains[id].settings.pauseMs = 0;
  const pl = (t) => (arg[t] === "bot" ? { type: "bot", brainId: "brain8", name: t === "N" ? "North" : "South", mix: "open" } : { type: "human", name: t === "N" ? "North" : "South", mix: "open" });
  App.setup = { format: "blitz5", rulesetId: rsId, first: "N", seed: arg.seed || "QF64-SEED-0001", players: { N: pl("N"), S: pl("S") } };
  const W = window.GGWatch, rs = App.rulesets[rsId], size = W.formatOf("blitz5").size;
  App.picks = {};
  for (const t of ["N", "S"]) if (arg[t] !== "bot") App.picks[t] = W.balancedCounts(rs, size);
  App.lineupQueue = ["N", "S"].filter((t) => arg[t] !== "bot");
  G.startMatch();
  document.getElementById("cover").hidden = true; App.ui.cover = null;
  return App.match.id;
}
/** Deploy the human sides as the bot would. */
function deployHumans() {
  const G = window.GGShots, { App } = G, Bot = window.GGBot, B = window.GGBrain.DEFAULT_BRAINS.brain5, rnd = G.E.seededRandom("humans");
  for (const t of [App.st.first, App.st.first === "N" ? "S" : "N"]) if (App.st.phase === "deploy" && !App.st.deployed[t]) G.act({ type: "deploy", team: t, placements: Bot.deploy(App.st, t, B, rnd) });
  document.getElementById("cover").hidden = true; App.ui.cover = null; G.render();
  return App.st.phase;
}
/** The Options menu's items, as shown. */
function menuItems() {
  const G = window.GGShots; G.App.ui.menu = true; G.render();
  const el = document.getElementById("menu");
  const out = [...el.children].filter((c) => c.matches(".msep, [role=menuitem]")).map((c) => (c.matches(".msep") ? "|" : c.dataset.act + (c.classList.contains("danger") ? "!" : "")));
  G.App.ui.menu = false; G.render();
  return out.join(",");
}
const saved = (page, id) => page.evaluate((i) => ((JSON.parse(localStorage.getItem("gg.matches") || "{}"))[i] || null), id);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, hasTouch: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  const url = "file://" + path.join(boardDir, "index.html") + "?shots=1";
  const load = async () => { await page.goto(url); await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]')); await page.waitForTimeout(150); };
  await load(); await page.evaluate(() => localStorage.clear()); await load();
  const sheetKind = () => page.evaluate(() => (window.GGShots.App.ui.sheet ? window.GGShots.App.ui.sheet.kind : null));
  const dialogOpen = () => page.evaluate(() => !document.getElementById("dialog").hidden);
  const dialogText = () => page.evaluate(() => [...document.querySelectorAll("#dialogbox h2, #dialogbox .note, #dialogbox [data-dlg]")].map((e) => e.textContent + (e.classList.contains("danger") ? "!" : "")).join("|"));

  // ================= A. Rematch in the game menu =================
  // ---- When it shows ----
  const id1 = await page.evaluate(begin, { N: "human", S: "bot" });
  ok((await page.evaluate(() => window.GGShots.App.st.phase)) === "deploy", "A: the match starts in deploy");
  let items = await page.evaluate(menuItems);
  ok(/menu-home,\|,menu-rematch$/.test(items), "A: deploy: Rematch under the separator, no Surrender: " + items);
  await page.evaluate(deployHumans);
  // Your turn in play
  await page.waitForFunction(() => { const s = window.GGShots.App.st; return s.phase === "play" && s.toMove === "N"; }, null, { timeout: 15000 });
  items = await page.evaluate(menuItems);
  ok(/menu-home,\|,menu-rematch,menu-surrender!$/.test(items), "A: your turn: Rematch (plain) directly above Surrender (red): " + items);
  ok(await page.evaluate(() => { const G = window.GGShots; G.App.ui.menu = true; G.render(); const b = document.querySelector('#menu [data-act="menu-rematch"]'); const r = b && b.textContent.trim() === "Rematch" && !!b.querySelector("svg"); G.App.ui.menu = false; G.render(); return r; }), "A: the item reads Rematch, with its icon");
  // The bot's turn: Rematch alone under the separator; the bot-turn lock keeps Surrender, not Rematch
  const botTurn = await page.evaluate(() => { const G = window.GGShots; G.act({ type: "end" }); return G.App.st.toMove; });
  ok(botTurn === "S", "A: the bot's turn");
  items = await page.evaluate(menuItems);
  ok(/menu-home,\|,menu-rematch$/.test(items), "A: the bot's turn: Rematch alone under the separator: " + items);

  // ---- The bot holds while the sheet is open; Cancel resumes ----
  await page.evaluate(() => window.GGShots.onAction("menu-rematch", null));
  ok((await sheetKind()) === "rematch", "A: tapping Rematch opens the rematch sheet");
  const n0 = await page.evaluate(() => window.GGShots.App.st.actions.length);
  await page.waitForTimeout(1500);
  const held = await page.evaluate(() => ({ n: window.GGShots.App.st.actions.length, to: window.GGShots.App.st.toMove, kind: window.GGShots.App.ui.sheet && window.GGShots.App.ui.sheet.kind }));
  ok(held.n === n0 && held.to === "S" && held.kind === "rematch", `A: the bot starts nothing while the sheet is open (${n0} → ${held.n})`);
  await click(page, '#sheet [data-act="rm-cancel"]');
  ok((await sheetKind()) === null, "A: Cancel over a match in progress: back to the game, not the end sheet");
  await page.waitForFunction((k) => window.GGShots.App.st.actions.length > k, n0, { timeout: 15000 }).catch(() => {});
  ok((await page.evaluate(() => window.GGShots.App.st.actions.length)) > n0, "A: after Cancel the bot carries on");
  // a bot turn mid-way: it holds again
  await page.evaluate(() => window.GGShots.onAction("menu-rematch", null));
  const n1 = await page.evaluate(() => window.GGShots.App.st.actions.length);
  await page.waitForTimeout(1200);
  ok((await page.evaluate(() => window.GGShots.App.st.actions.length)) === n1, "A: opened mid-way through the bot's turn, it holds after the move it was playing");
  await page.keyboard.press("Escape");
  ok((await sheetKind()) === null, "A: Escape over a match in progress: back to the game");
  await page.waitForFunction(() => { const s = window.GGShots.App.st; return s.phase !== "play" || s.toMove === "N"; }, null, { timeout: 30000 });
  ok((await page.evaluate(() => window.GGShots.App.st.toMove)) === "N", "A: the bot finishes its turn");

  // ---- The field takes no taps under the sheet; the confirm; Cancel keeps the sheet as set ----
  await page.evaluate(() => window.GGShots.onAction("menu-rematch", null));
  const tapped = await page.evaluate(() => { const G = window.GGShots, u = G.App.st.units.find((x) => x.team === "N" && x.hp > 0); G.onBoardTap(u.hex); G.onAction("end", null); return { sel: G.App.ui.sel, kind: G.App.ui.sheet && G.App.ui.sheet.kind, to: G.App.st.toMove }; });
  ok(!tapped.sel && tapped.kind === "rematch" && tapped.to === "N", "A: under the sheet the field and End turn do nothing");
  await click(page, '[data-k="dice"][data-v="0"]');
  const newSeed = await page.evaluate(() => window.GGShots.App.ui.sheet.newSeed);
  await click(page, '#sheet [data-act="rm-go"]'); await page.waitForTimeout(60);
  ok(await dialogOpen(), "A: the go button over a match in progress asks first");
  const dt = await dialogText();
  ok(dt === "Abandon the match in progress?|It is saved under Matches as unfinished.|Abandon and rematch!|Cancel", "A: the confirm's words: " + dt);
  await click(page, '#dialog [data-dlg="cancel"]'); await page.waitForTimeout(60);
  const kept = await page.evaluate(() => { const G = window.GGShots, sh = G.App.ui.sheet; return { kind: sh && sh.kind, dice: sh && sh.dice, seed: sh && sh.newSeed, id: G.App.match.id }; });
  ok(kept.kind === "rematch" && kept.dice === false && kept.seed === newSeed && kept.id === id1, "A: Cancel on the confirm: the sheet stays, choices as set");
  ok(!(await saved(page, id1)), "A: nothing filed yet");
  const before = await page.evaluate(() => { const m = window.GGShots.App.match; return { lineups: JSON.stringify(m.opts.lineups), seed: m.opts.seed, players: JSON.stringify(m.opts.players), names: JSON.stringify(m.opts.names), rs: m.rs.id, format: m.opts.format, view: m.view }; });
  await click(page, '#sheet [data-act="rm-go"]'); await page.waitForTimeout(60);
  await click(page, '#dialog [data-dlg="ok"]'); await page.waitForTimeout(200);
  const after = await page.evaluate(() => { const G = window.GGShots, m = G.App.match; return { id: m.id, phase: G.App.st.phase, live: G.App.live === m, lineups: JSON.stringify(m.opts.lineups), seed: m.opts.seed, players: JSON.stringify(m.opts.players), names: JSON.stringify(m.opts.names), rs: m.rs.id, format: m.opts.format, view: m.view, n: m.actions.length }; });
  const rec1 = await saved(page, id1);
  ok(after.id !== id1 && after.live && after.phase === "deploy", "A: Abandon and rematch: a fresh match starts and is the live match");
  ok(rec1 && rec1.how === "abandoned", "A: the match left is in Matches as unfinished (how " + (rec1 && rec1.how) + ")");
  ok(after.lineups === before.lineups && after.players === before.players && after.names === before.names && after.rs === before.rs && after.format === before.format && after.view === before.view, "A: same lineups, sides, players, rule set, format and view");
  ok(after.seed === newSeed && after.seed !== before.seed, "A: Same dice: No takes the new seed");

  // ---- Same dice: Yes reuses the seed: the rolls repeat ----
  {
    const r = await page.evaluate(async () => {
      const G = window.GGShots, m0 = G.App.match;
      G.onAction("menu-rematch", null);
      return { seed: m0.opts.seed, id: m0.id };
    });
    await click(page, '#sheet [data-act="rm-go"]'); await page.waitForTimeout(60);
    await click(page, '#dialog [data-dlg="ok"]'); await page.waitForTimeout(200);
    const s2 = await page.evaluate(() => ({ seed: window.GGShots.App.match.opts.seed, id: window.GGShots.App.match.id }));
    ok(s2.seed === r.seed && s2.id !== r.id, "A: Same dice: Yes: the left match's seed again");
    ok(((await saved(page, r.id)) || {}).how === "abandoned", "A: a match left in deploy is filed as unfinished too");
  }

  // ---- Asked for during deployment, Same lineups: No, then back: the deploy bench is back under the sheet ----
  {
    const idD = await page.evaluate(() => window.GGShots.App.match.id);
    ok((await page.evaluate(() => window.GGShots.App.st.phase)) === "deploy", "A: (deploy) the rematch is in deploy");
    await page.evaluate(() => window.GGShots.onAction("menu-rematch", null));
    await click(page, '[data-k="lineups"][data-v="0"]');
    await click(page, '#sheet [data-act="rm-go"]'); await page.waitForTimeout(60);
    await click(page, '#dialog [data-dlg="ok"]'); await page.waitForTimeout(120);
    await click(page, '#view-lineup .backbar [data-act="rematch-back"]'); await page.waitForTimeout(80);
    const d = await page.evaluate(() => { const G = window.GGShots, u = G.App.ui; return { id: G.App.match.id, kind: u.sheet && u.sheet.kind, sel: u.deploySel, view: u.deployView }; });
    ok(d.id === idD && d.kind === "rematch" && !!d.sel, "A: back from the Lineup screen during deployment: the sheet over the deploy bench " + JSON.stringify(d));
    await click(page, '#sheet [data-act="rm-cancel"]');
    ok(!(await saved(page, idD)), "A: (deploy) backing out files nothing");
  }

  // ---- Same lineups: No: the back arrow leaves the old match live and unfiled ----
  {
    await page.evaluate(deployHumans);
    await page.waitForFunction(() => { const s = window.GGShots.App.st; return s.phase === "play" && s.toMove === "N"; }, null, { timeout: 15000 });
    const idL = await page.evaluate(() => window.GGShots.App.match.id);
    await page.evaluate(() => window.GGShots.onAction("menu-rematch", null));
    await click(page, '[data-k="lineups"][data-v="0"]');
    ok((await page.evaluate(() => document.querySelector('#sheet [data-act="rm-go"]').textContent)) === "Next: Lineup", "A: Same lineups: No: Next: Lineup");
    await click(page, '#sheet [data-act="rm-go"]'); await page.waitForTimeout(60);
    ok(await dialogOpen(), "A: Next: Lineup asks first too");
    await click(page, '#dialog [data-dlg="ok"]'); await page.waitForTimeout(120);
    const lu = await page.evaluate(() => ({ view: window.GGShots.App.view, live: window.GGShots.App.live && window.GGShots.App.live.id, mirror: !!document.querySelector('[data-act="lineup-mirror"]') }));
    ok(lu.view === "lineup" && lu.live === idL, "A: the Lineup screen; the old match still live");
    ok(!lu.mirror, "B: no Mirror on a rematch's Lineup screen");
    ok(!(await saved(page, idL)), "A: nothing filed while on the Lineup screen");
    await click(page, '#view-lineup .backbar [data-act="rematch-back"]'); await page.waitForTimeout(80);
    const back = await page.evaluate(() => { const G = window.GGShots; return { view: G.App.view, id: G.App.match.id, kind: G.App.ui.sheet && G.App.ui.sheet.kind, lineups: G.App.ui.sheet && G.App.ui.sheet.lineups, phase: G.App.st.phase }; });
    ok(back.view === "play" && back.id === idL && back.kind === "rematch" && back.lineups === false && back.phase === "play", "A: the back arrow: the sheet again over the old match, choices as left");
    ok(!(await saved(page, idL)) && (await page.evaluate((i) => (JSON.parse(localStorage.getItem("gg.live") || "null") || {}).id === i, idL)), "A: backing out: the old match unfiled and still the saved live match");
    await click(page, '#sheet [data-act="rm-cancel"]');
    ok((await sheetKind()) === null && (await page.evaluate(() => window.GGShots.App.st.phase)) === "play", "A: Cancel: the old match carries on");
    // now all the way through the Lineup screen
    await page.evaluate(() => window.GGShots.onAction("menu-rematch", null));
    await click(page, '[data-k="lineups"][data-v="0"]');
    await click(page, '#sheet [data-act="rm-go"]'); await page.waitForTimeout(60);
    await click(page, '#dialog [data-dlg="ok"]'); await page.waitForTimeout(120);
    await click(page, '[data-act="lineup-next"]'); await page.waitForTimeout(200);
    const done = await page.evaluate(() => ({ view: window.GGShots.App.view, id: window.GGShots.App.match.id }));
    ok(done.view === "play" && done.id !== idL && ((await saved(page, idL)) || {}).how === "abandoned", "A: Start match on the Lineup screen: the rematch starts, the old match filed as unfinished");
  }

  // ---- A finished match: no Rematch in the menu; the end sheet's rematch asks nothing, Cancel back to the end sheet ----
  {
    await page.evaluate(deployHumans);
    await page.waitForFunction(() => { const s = window.GGShots.App.st; return s.phase === "play" && s.toMove === "N"; }, null, { timeout: 15000 });
    const idF = await page.evaluate(() => { const G = window.GGShots; G.act({ type: "surrender", team: "N" }); return G.App.match.id; });
    await page.waitForTimeout(150);
    items = await page.evaluate(menuItems);
    ok(!/menu-rematch|menu-surrender/.test(items) && !/\|/.test(items), "A: over: no Rematch, no separator: " + items);
    await click(page, '#sheet [data-act="rematch"]');
    await click(page, '#sheet [data-act="rm-cancel"]');
    ok((await sheetKind()) === "over", "A: the end-of-match rematch's Cancel still returns to the end sheet");
    await click(page, '#sheet [data-act="rematch"]');
    await click(page, '#sheet [data-act="rm-go"]'); await page.waitForTimeout(150);
    ok(!(await dialogOpen()) && (await page.evaluate((i) => window.GGShots.App.match.id !== i, idF)), "A: a rematch from a finished match asks nothing");
    ok(((await saved(page, idF)) || {}).how !== "abandoned", "A: the finished match keeps its result");
  }

  // ---- New game's abandon: unchanged words and record ----
  {
    const idN = await page.evaluate(() => window.GGShots.App.match.id);
    await page.evaluate(() => window.GGShots.show("home"));
    await click(page, '[data-act="new"]'); await page.waitForTimeout(60);
    ok((await dialogText()) === "Abandon the match in progress?|It is saved under Matches as unfinished.|Abandon and start new!|Cancel", "A: New game's box unchanged");
    await click(page, '#dialog [data-dlg="ok"]'); await page.waitForTimeout(120);
    ok(((await saved(page, idN)) || {}).how === "abandoned" && (await page.evaluate(() => window.GGShots.App.view)) === "setup", "A: New game still files the match as unfinished");
  }

  // ---- Your first match: a rematch from it leaves the Learn to play row as it was ----
  {
    const idP = await page.evaluate(begin, { N: "human", S: "bot", seed: "QF64-FIRST-0001" });
    await page.evaluate((i) => localStorage.setItem("gg.primerFirst", JSON.stringify({ id: i, finale: "ch1.first" })), idP);
    const doneBefore = await page.evaluate(() => localStorage.getItem("gg.primer"));
    items = await page.evaluate(menuItems);
    ok(/menu-rematch/.test(items), "A: Your first match is a real match: Rematch shows");
    await page.evaluate(() => window.GGShots.onAction("menu-rematch", null));
    await click(page, '#sheet [data-act="rm-go"]'); await page.waitForTimeout(60);
    await click(page, '#dialog [data-dlg="ok"]'); await page.waitForTimeout(150);
    const pf = await page.evaluate(() => JSON.parse(localStorage.getItem("gg.primerFirst") || "null"));
    ok(pf && pf.id === idP && (await page.evaluate(() => localStorage.getItem("gg.primer"))) === doneBefore, "A: Your first match's row as it was after a rematch from it");
    await page.evaluate(() => localStorage.removeItem("gg.primerFirst"));
  }

  // ---- A primer lesson: no Rematch ----
  {
    await page.evaluate(() => { const G = window.GGShots; G.App.match = null; G.App.st = null; G.Store.clearLive(); window.GGApp.startLesson("ch1.move"); });
    await page.waitForTimeout(150);
    const ls = await page.evaluate(() => ({ lesson: !!window.GGShots.App.lesson, view: window.GGShots.App.view }));
    items = await page.evaluate(menuItems);
    ok(ls.lesson && ls.view === "play" && !/menu-rematch/.test(items), "A: a primer lesson: no Rematch: " + items);
    await page.evaluate(() => { window.GGApp.leaveLesson && window.GGApp.leaveLesson(); const G = window.GGShots; G.App.lesson = null; G.App.match = null; G.App.st = null; G.show("home"); });
  }

  // ================= B. Mirror on the bot's Pick lineup screen =================
  const fresh = async () => { await page.evaluate(() => { const G = window.GGShots; G.App.match = null; G.App.st = null; G.App.lesson = null; G.Store.clearLive(); G.show("home"); }); await click(page, '[data-act="new"]'); await page.waitForTimeout(60); };
  const seg = (name, val) => click(page, `[data-seg="${name}"][data-val="${val}"]`);
  const pill = () => page.evaluate(() => { const p = document.getElementById("lpill"); return p && !p.hidden ? p.textContent : null; });
  const foot = () => page.evaluate(() => [...document.querySelectorAll("#view-lineup .footer .btn")].map((b) => b.dataset.act + ":" + b.style.flex.split(" ")[0] + (b.getAttribute("aria-disabled") === "true" ? ":dis" : "")).join(","));
  const title = () => page.evaluate(() => document.querySelector("#view-lineup h2").textContent);
  const human = (t) => page.evaluate((x) => JSON.stringify(window.GGShots.App.picks[x]), t);
  const edit = () => page.evaluate(() => JSON.stringify(window.GGShots.App.botEdit || null));
  const stored = (t) => page.evaluate((x) => JSON.stringify((window.GGShots.App.botPicks || {})[x] || null), t);
  const newGame = async (N, S, squad) => {
    await fresh(); await seg("format", "blitz5"); await seg("squad", squad || "open");
    await page.evaluate(([n, s]) => { const st = window.GGShots.App.setup; st.players.N.type = n; st.players.S.type = s; }, [N, S]);
    await click(page, '[data-act="setup-next"]'); await page.waitForTimeout(60);
    await page.evaluate(() => { document.getElementById("cover").hidden = true; });
  };
  {
    await page.evaluate(() => localStorage.removeItem("gg.picks"));
    await newGame("human", "bot");
    await click(page, '[data-act="lineup-reset"]');
    let f = await foot();
    ok(f === "lineup-reset:1,lineup-next:2:dis" && !(await page.evaluate(() => document.querySelector('[data-act="lineup-mirror"]'))), "B: your own Lineup footer: Reset and Start match only: " + f);
    // empty: greyed on the bot's screen, with its pill
    await click(page, '[data-act="botpick-open"]'); await page.waitForTimeout(30);
    f = await foot();
    ok((await title()) === "South lineup" && f === "lineup-reset:1,lineup-mirror:1:dis,lineup-next:2", "B: the bot's Pick lineup: Reset · Mirror (greyed: your pick is empty) · Done at 1 : 1 : 2: " + f);
    const e0 = await edit();
    await click(page, '[data-act="lineup-mirror"]'); await page.waitForTimeout(30);
    ok((await pill()) === "Pick your own units first." && (await edit()) === e0, "B: empty: the pill says Pick your own units first.; nothing copied");
    await click(page, '#view-lineup .backbar [data-act="botpick-back"]'); await page.waitForTimeout(30);
    // a full pick, with the keeper changed where the rule set has one
    for (const c of ["HM", "LR", "LR", "LA", "LM"]) await click(page, `[data-act="pick-plus"][data-card="${c}"]`);
    if (await page.evaluate(() => !!document.getElementById("keeper-pick"))) await page.evaluate(() => { const s = document.getElementById("keeper-pick"); s.value = [...s.options].map((o) => o.value).find((v) => v !== s.value) || s.value; s.dispatchEvent(new Event("change", { bubbles: true })); });
    ok((await foot()) === "lineup-reset:1,lineup-next:2", "B: your own footer stays two buttons with a pick");
    await click(page, '[data-act="botpick-open"]'); await page.waitForTimeout(30);
    f = await foot();
    ok(f === "lineup-reset:1,lineup-mirror:1,lineup-next:2", "B: Mirror live once your pick is legal: " + f);
    ok(await page.evaluate(() => [...document.querySelectorAll("#view-lineup .footer .btn")].every((b) => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().height <= 56)), "B: no footer label wraps or is cut at 393 px");
    await click(page, '[data-act="lineup-mirror"]'); await page.waitForTimeout(30);
    const mine = await human("N");
    const after = await page.evaluate(() => ({ title: document.querySelector("#view-lineup h2").textContent, uc: document.querySelector("#view-lineup .counter .num").textContent, mode: window.GGShots.App.lineupMode }));
    ok((await edit()) === mine, "B: Mirror: the screen's pick equals yours, unit for unit and keeper: " + mine);
    ok(after.title === "South lineup" && after.mode === "bot" && after.uc === "5/5", "B: the screen stays open and redraws (UC " + after.uc + ")");
    ok((await pill()) === "South lineup now matches yours.", "B: the pill names the bot side");
    ok((await stored("S")) === "null", "B: nothing stored before Done");
    // the back arrow throws it away
    await click(page, '#view-lineup .backbar [data-act="botpick-back"]'); await page.waitForTimeout(30);
    ok((await title()) === "Your lineup" && (await stored("S")) === "null" && !!(await page.evaluate(() => document.querySelector('[data-act="botpick-open"]'))), "B: the back arrow throws the copy away");
    // Mirror, then edit here, Mirror again copies again; Done keeps it
    await click(page, '[data-act="botpick-open"]'); await page.waitForTimeout(30);
    await click(page, '[data-act="lineup-mirror"]');
    await click(page, '[data-act="pick-minus"][data-card="LR"]');
    ok((await edit()) !== mine && (await human("N")) === mine, "B: editing the bot's pick after Mirror leaves yours alone");
    await click(page, '[data-act="lineup-mirror"]');
    ok((await edit()) === mine, "B: Mirror again copies again");
    await click(page, '[data-act="lineup-next"]'); await page.waitForTimeout(30);
    const blk = await page.evaluate(() => { const b = document.querySelector(".bp-blk"); return b && b.textContent.replace(/\s+/g, " "); });
    ok((await title()) === "Your lineup" && (await stored("S")) === mine, "B: Done stores the copy");
    ok(/South lineup/.test(blk || "") && !/picked by you/.test(blk) && /5 of 5 UC/.test(blk) && /Reset/.test(blk) && !!(await page.evaluate(() => document.querySelector('.bp-blk[data-act="botpick-edit"]'))), "B: the bot box shows it, opens to edit, with Reset: " + blk);
    // later edits to your own pick don't follow
    await click(page, '[data-act="pick-minus"][data-card="LR"]'); await click(page, '[data-act="pick-plus"][data-card="LM"]');
    ok((await stored("S")) === mine && (await human("N")) !== mine, "B: one copy per tap: editing your pick afterwards doesn't change the bot's");
    await click(page, '[data-act="pick-minus"][data-card="LM"]'); await click(page, '[data-act="pick-plus"][data-card="LR"]');
    await click(page, '[data-act="lineup-next"]'); await page.waitForTimeout(30);
    if ((await page.evaluate(() => window.GGShots.App.view)) === "lineup") await click(page, '[data-act="lineup-next"]');
    await page.waitForTimeout(200);
    const m = await page.evaluate(() => { const mm = window.GGShots.App.match; const k = (l) => JSON.stringify(l.map((u) => u.card + (u.fk ? "*" : "")).sort()); return mm && { view: window.GGShots.App.view, N: k(mm.opts.lineups.N), S: k(mm.opts.lineups.S) }; });
    ok(m && m.view === "play" && m.N === m.S, "B: the started match's record holds both lineups equal: " + (m && m.N + " / " + m.S));
  }
  // blocked by the squad rule: greyed with the squad check's own reason; a short squad may be mirrored
  {
    await newGame("human", "bot", "light");
    await page.evaluate(() => { window.GGShots.App.picks.N = { keeper: null, counts: { HM: 1, LM: 2, LR: 2 } }; window.GGShots.show("lineup"); });   // Brief 071-2: the screen never opens on a blocked squad, so it is put there
    ok((await foot()) === "lineup-reset:1,lineup-next:2:dis", "B: blocked: your own footer still two buttons");
    await click(page, '[data-act="botpick-open"]'); await page.waitForTimeout(30);
    ok((await foot()) === "lineup-reset:1,lineup-mirror:1:dis,lineup-next:2", "B: your pick blocked by the squad rule: Mirror greyed");
    const e0 = await edit();
    await click(page, '[data-act="lineup-mirror"]'); await page.waitForTimeout(30);
    ok((await pill()) === "Heavy Melee is not allowed under Light only. Remove it to start." && (await edit()) === e0, "B: tapping it shows the squad check's reason");
    await click(page, '#view-lineup .backbar [data-act="botpick-back"]'); await page.waitForTimeout(30);
    await click(page, '[data-act="pick-minus"][data-card="HM"]');
    await click(page, '[data-act="botpick-open"]'); await page.waitForTimeout(30);
    await click(page, '[data-act="lineup-mirror"]');
    ok((await edit()) === (await human("N")), "B: a short squad may be mirrored");
    await click(page, '[data-act="lineup-next"]'); await page.waitForTimeout(30);
    ok(/UC short/.test((await pill()) || "") && (await title()) === "South lineup", "B: Done's short-squad first tap still warns");
    await click(page, '[data-act="lineup-next"]'); await page.waitForTimeout(30);
    ok((await title()) === "Your lineup" && (await stored("S")) === (await human("N")), "B: the second tap keeps the short copy");
    await page.evaluate(() => localStorage.removeItem("gg.picks"));
  }
  // ---- The bot box on your Lineup screen (Brief 064-2, the Editor's ruling 25 Dec) ----
  {
    const box = () => page.evaluate(() => { const b = document.querySelector(".bp-blk"); if (!b) return null; return { set: b.dataset.set, head: b.querySelector(".bp-1").textContent.trim(), text: b.textContent.replace(/\s+/g, " "),
      chips: [...b.querySelectorAll(".bp-chip")].map((c) => c.textContent.trim()).sort().join("|"), btns: b.dataset.act + "," + [...b.querySelectorAll(".bp-corner")].map((x) => x.dataset.act + (x.getAttribute("aria-disabled") === "true" ? ":dis" : "")).join(","),
      fit: [...b.querySelectorAll(".bp-corner")].every((x) => x.scrollWidth <= x.clientWidth + 1 && x.getBoundingClientRect().height >= 44), corner: (() => { const c = b.querySelector(".bp-corner").getBoundingClientRect(), r = b.getBoundingClientRect(); const ch = b.querySelector(".bp-chip"), u = b.querySelector(".bp-uc").getBoundingClientRect(), h = b.querySelector(".bp-1").getBoundingClientRect();
        return c.right > r.right - 30 && c.top < r.top + 30 && (!ch || ch.getBoundingClientRect().top >= c.bottom - 1) && u.top - h.bottom < 8 && [".bp-1", ".bp-uc"].every((q) => { const e = b.querySelector(q), x = e.getBoundingClientRect(); return x.right - parseFloat(getComputedStyle(e).paddingRight) <= c.left + 1; }); })(),
      arrow: !!b.querySelector(".bp-1 svg:last-child") }; });
    const chipsOf = (counts) => page.evaluate((c) => { const rs = window.GGShots.App.rulesets[window.GGShots.D.PRESETS[window.GGShots.D.PRESETS.length - 1].id]; return Object.keys(c).filter((k) => c[k]).map((k) => `${c[k]} ${rs.cards[k].name}`).sort().join("|"); }, counts);
    await page.evaluate(() => localStorage.removeItem("gg.picks"));
    await newGame("human", "bot");
    await click(page, '[data-act="lineup-reset"]');
    let b = await box();
    ok(b && b.set === "bot" && b.head === "South lineup" && !/picked by you/.test(b.text) && /\d of 5 UC · Open/.test(b.text) && b.chips.length > 0, "B box: before anything is set it shows the bot's own squad: " + (b && b.text));
    ok(b && b.btns === "botpick-open,botpick-mirror:dis" && b.fit && b.corner && b.arrow, "B box: the box opens Pick South lineup; one corner button, Mirror (greyed: your pick is empty), top right beside the title and UC line (no gap under the title, chips below it), 44 px tall, no wrap; › after the title: " + (b && b.btns));
    ok(await page.evaluate(() => { const x = document.querySelector(".bp-blk"); return x.getAttribute("role") === "button" && x.tabIndex === 0 && /^South lineup, \d of 5 UC\. Open to pick it\.$/.test(x.getAttribute("aria-label")); }), "B box: a button to screen readers, with its label");
    await click(page, '[data-act="botpick-mirror"]'); await page.waitForTimeout(30);
    ok((await pill()) === "Pick your own units first." && (await stored("S")) === "null", "B box: greyed Mirror says Pick your own units first.");
    const own = b.chips;
    // North's screen opens on the same squad; its Reset goes back to it, not to empty
    await click(page, '[data-act="botpick-open"]'); await page.waitForTimeout(30);
    ok((await chipsOf(JSON.parse(await edit()).counts)) === own, "B box: Pick South lineup opens on the squad the box shows");
    await click(page, '[data-act="pick-minus"][data-card="' + (await page.evaluate(() => Object.keys(window.GGShots.App.botEdit.counts).find((k) => window.GGShots.App.botEdit.counts[k]))) + '"]');
    ok((await chipsOf(JSON.parse(await edit()).counts)) !== own, "B box: (a count changed on the bot's screen)");
    await click(page, '[data-act="lineup-reset"]');
    ok(Object.values(JSON.parse(await edit()).counts).every((n) => !n) && (await title()) === "South lineup", "B box: Clear on the bot's screen empties the squad");
    await click(page, '#view-lineup .backbar [data-act="botpick-back"]'); await page.waitForTimeout(30);
    // a tap anywhere in the box (here a chip) opens the bot's screen; so does Enter on the box
    await click(page, ".bp-blk .bp-chip"); await page.waitForTimeout(30);
    ok((await title()) === "South lineup", "B box: a tap on the box (a chip) opens the bot's screen");
    await click(page, '#view-lineup .backbar [data-act="botpick-back"]'); await page.waitForTimeout(30);
    await page.focus(".bp-blk"); await page.keyboard.press("Enter"); await page.waitForTimeout(30);
    ok((await title()) === "South lineup", "B box: Enter on the box opens the bot's screen");
    await click(page, '#view-lineup .backbar [data-act="botpick-back"]'); await page.waitForTimeout(30);
    // Mirror from the box
    for (const c of ["HM", "LR", "LR", "LA", "LM"]) await click(page, `[data-act="pick-plus"][data-card="${c}"]`);
    b = await box();
    ok(b.btns === "botpick-open,botpick-mirror", "B box: Mirror live once your pick is legal");
    await click(page, '[data-act="botpick-mirror"]'); await page.waitForTimeout(30);
    const mine = await human("N");
    b = await box();
    ok((await stored("S")) === mine && (await pill()) === "South lineup now matches yours.", "B box: Mirror sets South's squad to yours, unit for unit and keeper; the pill names South");
    ok(b.set === "you" && b.btns === "botpick-edit,botpick-reset" && b.chips === (await chipsOf(JSON.parse(mine).counts)) && b.fit && b.corner, "B box: it now shows your squad, opens to edit, with Reset in Mirror's corner: " + b.btns);
    ok((await title()) === "Your lineup", "B box: tapping Mirror didn't open the bot's screen");
    // a Reset in the same spot straight after Mirror (a double tap) is ignored; a later one gives the bot its own back
    await click(page, '[data-act="botpick-reset"]');
    ok((await stored("S")) === mine, "B box: a Reset within 0.6 s of Mirror (double tap) is ignored");
    await page.waitForTimeout(700);
    await click(page, '[data-act="botpick-reset"]'); await page.waitForTimeout(30);
    b = await box();
    ok((await stored("S")) === "null" && b.set === "bot" && b.chips === own && (await pill()) === "South picks its own lineup again.", "B box: Reset: back to the bot's own squad, with a pill");
    // blocked by the squad rule: Mirror greyed with the rule's reason (Light only, a kept Heavy)
    await newGame("human", "bot", "light");
    await page.evaluate(() => { window.GGShots.App.picks.N = { keeper: null, counts: { HM: 1, LM: 2, LR: 2 } }; window.GGShots.show("lineup"); });   // Brief 071-2: the screen never opens on a blocked squad, so it is put there
    b = await box();
    ok(b.btns === "botpick-open,botpick-mirror:dis", "B box: your pick blocked by the squad rule: Mirror greyed");
    await click(page, '[data-act="botpick-mirror"]'); await page.waitForTimeout(30);
    ok((await title()) === "Your lineup", "B box: tapping the greyed Mirror doesn't open the bot's screen");
    await click(page, '[data-act="botpick-mirror"]'); await page.waitForTimeout(30);
    ok((await pill()) === "Heavy Melee is not allowed under Light only. Remove it to start.", "B box: tapping it shows the squad check's reason");
    await page.evaluate(() => localStorage.removeItem("gg.picks"));
    // the squad the box shows is the squad the bot fields
    await newGame("human", "bot");
    const shown = (await box()).chips;
    await click(page, '[data-act="lineup-next"]'); await page.waitForTimeout(30);
    if ((await page.evaluate(() => window.GGShots.App.view)) === "lineup") await click(page, '[data-act="lineup-next"]');
    await page.waitForTimeout(200);
    const fielded = await page.evaluate(() => { const m = window.GGShots.App.match, c = {}; for (const u of m.opts.lineups.S) if (!u.fk) c[u.card] = (c[u.card] || 0) + 1; return c; });
    ok((await chipsOf(fielded)) === shown, "B box: the started match fields exactly the squad the box showed: " + shown);
  }
  // the footer button that empties a squad reads Clear, on your screen and on the bot's (the Editor, 25 Dec)
  await newGame("human", "bot");
  ok((await page.evaluate(() => document.querySelector('#view-lineup .footer [data-act="lineup-reset"]').textContent.trim())) === "Clear", "Your Lineup footer: Clear (it empties your squad)");
  await click(page, '[data-act="pick-plus"][data-card="LM"]'); await click(page, '[data-act="lineup-reset"]');
  ok(JSON.parse(await human("N")).counts.LM === 0, "Clear empties your squad, as Reset did");
  await click(page, ".bp-blk"); await page.waitForTimeout(30);
  ok((await page.evaluate(() => document.querySelector('#view-lineup .footer [data-act="lineup-reset"]').textContent.trim())) === "Clear", "the bot's Pick lineup footer reads Clear too");
  await click(page, '#view-lineup .backbar [data-act="botpick-back"]'); await page.waitForTimeout(30);
  // hot seat: no Mirror; a bot on North: the pill names North; Random: no Lineup screen
  {
    await newGame("human", "human");
    ok(!(await page.evaluate(() => document.querySelector('[data-act="lineup-mirror"]'))), "B: hot seat: no Mirror (first side)");
    await page.evaluate(() => { const G = window.GGShots; G.App.lineupSide = "S"; G.App.picks.S = G.App.picks.S || { keeper: null, counts: {} }; G.show("lineup"); document.getElementById("cover").hidden = true; });
    ok(!(await page.evaluate(() => document.querySelector('[data-act="lineup-mirror"]'))), "B: hot seat: no Mirror (last side)");
    await newGame("bot", "human");
    await click(page, '[data-act="lineup-reset"]');
    for (const c of ["LM", "LM", "LR", "LA", "HM"]) await click(page, `[data-act="pick-plus"][data-card="${c}"]`);
    ok(!(await page.evaluate(() => document.querySelector('[data-act="lineup-mirror"]'))), "B: a bot on North: no Mirror on your own screen");
    await click(page, '[data-act="botpick-open"]'); await page.waitForTimeout(30);
    await click(page, '[data-act="lineup-mirror"]'); await page.waitForTimeout(30);
    ok((await title()) === "North lineup" && (await pill()) === "North lineup now matches yours." && (await edit()) === (await human("S")), "B: a bot on North: North's screen takes the copy, the pill names North");
    await fresh(); await seg("squad", "random");
    ok((await page.evaluate(() => document.querySelector('[data-act="setup-next"]').textContent)) === "Start match", "B: Random: no Lineup screen, so no Mirror");
  }

  // ================= C. Trips to another screen (Brief 071) =================
  {
    const place = (k) => page.evaluate((k) => { const G = window.GGShots, { App, E } = G, st = App.st, t = st.deployed[st.first] ? E.foeOf(st.first) : st.first; for (const h of E.deployZone(st, t).slice(0, k)) G.onBoardTap(h); return JSON.stringify(App.ui.placements); }, k);
    const placed = () => page.evaluate(() => JSON.stringify(window.GGShots.App.ui.placements));
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem("gg.placed") || "null"));
    const again = async () => { await load(); await page.waitForFunction(() => document.querySelector('[data-act="continue"]')); await click(page, '[data-act="continue"]'); await page.waitForTimeout(80); };
    const go = async (sel) => { await click(page, sel); await page.waitForTimeout(80); };
    const viaLineup = async () => { await page.evaluate(() => window.GGShots.onAction("menu-rematch", null)); await click(page, '[data-k="lineups"][data-v="0"]'); await go('#sheet [data-act="rm-go"]'); await go('#dialog [data-dlg="ok"]'); };

    const idC = await page.evaluate(begin, { N: "human", S: "bot" });
    const p3 = await place(3);
    ok(Object.keys(JSON.parse(p3)).length === 3, "C: three units placed " + p3);
    const texts = await page.evaluate(() => { const G = window.GGShots; return G.recordText(G.App.match) + JSON.stringify(G.App.match) + localStorage.getItem("gg.live"); });
    ok(!/placed|placements/.test(texts.replace(/"type":\s*"deploy",\s*"team":\s*"S",\s*"placements"/g, "")), "C: a copied record, the match and its saved copy hold no placements");
    await viaLineup(); await go('#view-lineup .backbar [data-act="rematch-back"]');
    ok((await sheetKind()) === "rematch" && !(await page.evaluate(() => window.GGShots.App.ui.sheet.lineups)), "C: the Lineup screen's back arrow: the sheet with its choices as left");
    await go('#sheet [data-act="rm-cancel"]');
    ok((await placed()) === p3, "C: the units are still placed after the Lineup trip " + (await placed()));
    await again();
    ok((await placed()) === p3 && (await page.evaluate(() => { const u = window.GGShots.App.ui; return !!u.deploySel && !u.placements[u.deploySel]; })), "C: and after a reload and Continue, the next unplaced unit picked " + (await placed()));
    // a lesson started during deployment leaves them alone, its own placements and Ready included
    await page.evaluate(() => { const G = window.GGShots; G.show("home"); window.GGApp.startLesson("ch1.move"); G.App.ui.placements = { x: "A1" }; window.GGApp.savePlaced && window.GGApp.savePlaced(); window.GGApp.dropPlaced && window.GGApp.dropPlaced(); G.show("home"); });
    await go('[data-act="continue"]');
    ok((await placed()) === p3, "C: a lesson in between leaves the match's placements alone " + (await placed()));
    // only what is still legal comes back
    await page.evaluate((p) => { const G = window.GGShots, at = JSON.parse(p), ids = Object.keys(at); at[ids[1]] = at[ids[0]]; at[ids[2]] = G.E.fieldOf(G.App.st).centre; at["N-XX"] = G.E.deployZone(G.App.st, "N")[5]; localStorage.setItem("gg.placed", JSON.stringify({ id: G.App.match.id, team: "N", at })); }, p3);
    await again();
    ok((await placed()) === JSON.stringify({ [Object.keys(JSON.parse(p3))[0]]: Object.values(JSON.parse(p3))[0] }), "C: a hex used twice, one outside the zone and a unit not in the squad are left out " + (await placed()));
    // never another match's or the other side's
    for (const other of [{ id: "m-other", team: "N" }, { id: idC, team: "S" }]) {
      await page.evaluate(([o, p]) => localStorage.setItem("gg.placed", JSON.stringify(Object.assign({ at: JSON.parse(p) }, o))), [other, p3]);
      await again(); ok((await placed()) === "{}", `C: nothing from ${other.team === "S" ? "the other side" : "another match"}`);
    }
    // a take-back is kept too; Ready drops them
    await place(2); await page.evaluate(() => { const G = window.GGShots; G.App.ui.deploySel = Object.keys(G.App.ui.placements)[0]; G.onAction("deploy-takeback", null); });
    ok(Object.keys((await stored()).at).length === 1, "C: a unit taken back is no longer kept");
    await page.evaluate(() => window.GGShots.onAction("deploy-fill", null));
    ok(Object.keys((await stored()).at).length === (await page.evaluate(() => window.GGShots.App.st.units.filter((u) => u.team === "N").length)), "C: the rest filled in are kept");
    await page.evaluate(() => window.GGShots.onAction("deploy-done", null));
    ok((await stored()) === null && (await page.evaluate(() => window.GGShots.App.st.phase)) === "play", "C: Ready drops them");
    // a started rematch and an abandon drop them
    await page.evaluate(begin, { N: "human", S: "bot" }); await place(2);
    await page.evaluate(() => window.GGShots.onAction("menu-rematch", null)); await go('#sheet [data-act="rm-go"]'); await go('#dialog [data-dlg="ok"]');
    ok((await stored()) === null && (await placed()) === "{}", "C: a started rematch opens on an empty field");
    await place(2); await page.evaluate(() => window.GGShots.show("home")); await click(page, '[data-act="new"]'); await page.waitForTimeout(60); await go('#dialog [data-dlg="ok"]');
    ok((await stored()) === null, "C: an abandoned match's placements go with it");
    // hot seat: North's come back behind North's cover; South never sees them
    await page.evaluate(begin, { N: "human", S: "human" }); const hp = await place(2);
    await again();
    const cover = await page.evaluate(() => (!document.getElementById("cover").hidden && document.getElementById("coverbox").textContent) || "");
    ok(/North deploys/.test(cover) && (await placed()) === hp, "C: hot seat: the cover first, then North's units as left");
    await go('[data-act="cover-ok"]'); await page.evaluate(() => { const G = window.GGShots; G.onAction("deploy-fill", null); G.onAction("deploy-done", null); });
    await again();
    ok(/South deploys/.test(await page.evaluate(() => document.getElementById("coverbox").textContent)) && (await placed()) === "{}", "C: hot seat: South's deployment opens empty");

    // ---- The rematch sheet closes on leaving the match screen ----
    await page.evaluate(begin, { N: "human", S: "bot" }); await page.evaluate(deployHumans);
    for (const [name, out, back] of [["Home", '#menu [data-act="menu-home"]', '#view-home [data-act="continue"]'], ["Matches", '#menu [data-act="menu-match"]', '#view-match .backbar [data-act="go"]']]) {
      await page.waitForFunction(() => { const s = window.GGShots.App.st; return s.phase === "play" && s.toMove === "N"; }, null, { timeout: 30000 });
      await page.evaluate(() => { const G = window.GGShots; G.act({ type: "end" }); G.onAction("menu-rematch", null); });
      ok((await sheetKind()) === "rematch" && (await page.evaluate(() => window.GGShots.App.st.toMove)) === "S", `C: ${name}: the sheet open on the bot's turn`);
      await page.evaluate(() => { const G = window.GGShots; G.App.ui.menu = true; G.render(); });
      await go(out);
      const k = await page.evaluate(() => window.GGShots.App.st.actions.length);
      await go(back);
      ok((await page.evaluate(() => window.GGShots.App.view)) === "play" && (await sheetKind()) === null, `C: ${name} and back: no sheet`);
      await page.waitForFunction((k) => window.GGShots.App.st.actions.length > k, k, { timeout: 15000 }).catch(() => {});
      ok((await page.evaluate(() => window.GGShots.App.st.actions.length)) > k, `C: ${name} and back: the bot plays on`);
    }
    // a finished match's sheet behaves as before: still there after a trip
    await page.waitForFunction(() => { const s = window.GGShots.App.st; return s.phase === "play" && s.toMove === "N"; }, null, { timeout: 30000 });
    await page.evaluate(() => { const G = window.GGShots; G.act({ type: "surrender", team: "N" }); G.onAction("rematch", null); G.show("match"); G.show("play"); });
    ok((await sheetKind()) === "rematch", "C: a finished match's rematch sheet stays as it was");
  }

  ok(!errors.length, "no page errors: " + errors.join(" | "));
  await browser.close();
  console.log(`${n - fails}/${n} quick-feature checks passed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
