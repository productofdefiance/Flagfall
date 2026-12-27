// @test job=board quick=yes release=yes night=no browser
// Your squad is remembered per squad rule (Brief 071-2), in a headless browser at 393 × 665:
// - after an Open game at each format, every squad rule that format allows opens on a squad that can start, on both
//   sides of a hot-seat game; each squad comes back under its own format, rule and side; a kept squad the rule set no
//   longer allows gives the default; the note says "Kept from last time." only for a kept one;
// - an edited squad survives the back arrow, Home and a reload; a blocked one leaves what was kept before, an empty one
//   leaves nothing, an untouched default isn't kept;
// - a rematch's Lineup screen writes only when the rematch starts; Swap ends swaps every key; squads kept before this
//   brief count as Open's; lessons and Your first match write nothing;
// - Reset and a rule set without Cavalry move Cavalry only to Open with the format (F071-1), and clear the bot's squad.
// Fails on the board before Brief 071-2.
// node tests/test_squadmemory.js [board folder]   (needs Playwright with Chromium)
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, hasTouch: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  const load = async () => { await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1"); await page.waitForFunction(() => window.GGShots && document.querySelector('[data-act="new"]')); await page.waitForTimeout(120); };
  const click = async (sel) => { await page.evaluate((s) => { const b = document.querySelector(s); if (!b) throw new Error("no " + s); b.click(); }, sel); await page.waitForTimeout(30); };
  const uncover = () => page.evaluate(() => { document.getElementById("cover").hidden = true; });
  await load(); await page.evaluate(() => localStorage.clear()); await load();
  /** New game with nothing in progress, on a format, squad rule, sides and rule set; stops at the New game screen. */
  const setup = (format, squad, S = "bot", rules = "newest") => page.evaluate(async ([format, squad, S, rules]) => {
    const G = window.GGShots; G.App.match = null; G.App.st = null; G.Store.clearLive(); G.show("home"); await G.onAction("new", null);
    G.App.setup.rulesetId = rules; G.onSeg("player-N", "human"); G.onSeg("player-S", S); G.onSeg("format", format); G.onSeg("squad", squad);
  }, [format, squad, S, rules]);
  const next = async () => { await click('[data-act="setup-next"]'); await uncover(); };
  const open = async (...a) => { await setup(...a); await next(); };
  const see = () => page.evaluate(() => { const G = window.GGShots, A = G.App, p = A.picks[A.lineupSide], c = {}; for (const k of Object.keys(p.counts).sort()) if (p.counts[k]) c[k] = p.counts[k];
    return { view: A.view, side: A.lineupSide, units: JSON.stringify(c), kept: /Kept from last time\.$/.test(document.querySelector("#view-lineup .note").textContent), note: document.querySelector("#view-lineup .note").textContent, bad: document.querySelectorAll("#view-lineup .urow.bad").length, off: document.querySelector('[data-act="lineup-next"]').getAttribute("aria-disabled") === "true" }; });
  const stored = () => page.evaluate(() => localStorage.getItem("gg.picks"));
  const keep = (o) => page.evaluate((o) => localStorage.setItem("gg.picks", JSON.stringify(o)), o);
  const plus = (c) => click(`[data-act="pick-plus"][data-card="${c}"]`), minus = (c) => click(`[data-act="pick-minus"][data-card="${c}"]`);
  const fill = async (list) => { await click('#view-lineup [data-act="lineup-reset"]'); for (const c of list) await plus(c); };
  const P = (counts) => ({ keeper: null, counts });
  const back = () => click('#view-lineup .backbar [data-act="go"]');

  // ---- 1, 2: after an Open game, every rule opens on a squad that can start ----
  const RULES = ["open", "light", "heavy", "foot", "cavalry"];
  for (const f of ["blitz5", "std7", "s9", "s13"]) {
    await keep({}); await open(f, "open", "human");
    await click('[data-act="lineup-next"]'); await uncover(); await click('[data-act="lineup-next"]');
    ok((await page.evaluate(() => window.GGShots.App.view)) === "play", `${f}: an Open hot-seat game starts`);
    for (const rule of RULES.filter((r) => r !== "cavalry" || f === "s9" || f === "s13")) {
      await open(f, rule, "human");
      const a = await see(); await click('[data-act="lineup-next"]'); await uncover(); const b = await see();
      ok(a.side === "N" && b.side === "S" && !a.off && !b.off && !a.bad && !b.bad, `${f} ${rule}: both sides open on a squad that can start (${a.units} / ${b.units})`);
      ok(a.kept === (rule === "open") && b.kept === (rule === "open"), `${f} ${rule}: the note says kept only for the squad kept (${a.note} / ${b.note})`);
    }
  }
  // ---- Each under its own rule, format and side ----
  await keep({});
  await open("blitz5", "heavy"); await fill(["HM", "HM", "HR", "HR", "HA"]); await click('[data-act="lineup-next"]');
  await open("blitz5", "light"); await fill(["LM", "LM", "LM", "LR", "LA"]); await click('[data-act="lineup-next"]');
  await open("blitz5", "heavy"); let x = await see(); ok(x.units === '{"HA":1,"HM":2,"HR":2}' && x.kept, "Heavy only: the Heavy squad started with is back " + JSON.stringify(x));
  await open("blitz5", "light"); x = await see(); ok(x.units === '{"LA":1,"LM":3,"LR":1}' && x.kept, "Light only: the Light squad is back " + JSON.stringify(x));
  await open("std7", "light"); x = await see(); ok(!x.kept && !x.off, "another format: the default " + JSON.stringify(x));
  // ---- A rule set without the riders kept: the default; a short squad is legal and loads ----
  await page.evaluate(() => localStorage.clear()); await load();
  const old = { "s9:open:N": P({ HC: 2, HM: 5 }), "blitz5:open:N": P({ HM: 3 }), "std7:open:N": P({ HC: 1, HM: 6 }) };
  await keep(old);
  await open("blitz5", "open"); x = await see(); ok(x.kept && x.units === '{"HM":3}', "a short squad loads " + JSON.stringify(x));
  await open("std7", "open", "bot", "v3.4"); x = await see(); ok(!x.kept && !x.off && !/HC/.test(x.units), "riders kept, a rule set without them: the default " + JSON.stringify(x));
  await back(); ok(JSON.parse(await stored())["std7:open:N"].counts.HC === 1, "looking and leaving changes nothing kept");

  // ---- 3: an unfinished squad ----
  await keep({}); await open("blitz5", "open"); await back(); ok(!Object.keys(JSON.parse((await stored()) || "{}")).length, "an untouched default isn't kept");
  const mine = '{"HA":1,"HM":1,"LM":2,"LR":1}';
  const ways = { "the back arrow": async () => { await back(); await next(); }, Home: async () => { await page.evaluate(() => window.GGShots.show("home")); await open("blitz5", "open"); }, "a reload": async () => { await load(); await open("blitz5", "open"); } };
  for (const w in ways) {
    await keep({}); await open("blitz5", "open"); await fill(["HM", "LM", "LM", "LR", "HA"]); await ways[w](); x = await see();
    ok(x.units === mine && x.kept, `${w}: the edited squad is still there ${JSON.stringify(x)}`);
    // blocked: what was kept before stays, though the squad was legal (short) on the way there
    await minus("HM"); await page.evaluate(() => { const G = window.GGShots; G.App.picks.N.counts.LM = 6; G.show("lineup"); }); await minus("LM"); x = await see();
    ok(x.off, `${w}: (a blocked squad on the screen)`);
    await ways[w](); x = await see(); ok(x.units === mine && x.kept, `${w}: a blocked squad isn't kept, the one before it stays ${JSON.stringify(x)}`);
    await click('#view-lineup [data-act="lineup-reset"]'); await ways[w](); x = await see();
    ok(!x.kept && !x.off && x.units !== "{}", `${w}: an emptied squad gives the default next time ${JSON.stringify(x)}`);
  }

  // ---- 4: a rematch writes only when it starts ----
  await keep({}); await open("blitz5", "light"); await fill(["LM", "LM", "LM", "LR", "LA"]); await click('[data-act="lineup-next"]');
  await keep({ "blitz5:light:N": P({ LR: 5 }) }); const before = await stored();
  // New game's own choices since then are something else: the match's format and rule count
  await page.evaluate(() => { const s = window.GGShots.App.setup; s.format = "std7"; s.squad = "open"; });
  const rematch = async () => { await page.evaluate(() => { const G = window.GGShots; G.onAction("menu-rematch", null); G.App.ui.sheet.lineups = false; G.onAction("rm-go", null); }); await page.waitForTimeout(40); await click('#dialog [data-dlg="ok"]'); };
  await rematch(); x = await see(); ok(x.units === '{"LA":1,"LM":3,"LR":1}' && !x.kept, "a rematch opens on the match's own squad " + JSON.stringify(x));
  await minus("LM"); await plus("LR"); await click('#view-lineup .backbar [data-act="rematch-back"]');
  ok((await stored()) === before, "backing out of a rematch changes nothing kept " + (await stored()));
  await click('#sheet [data-act="rm-cancel"]'); await rematch(); await minus("LM"); await plus("LR"); ok((await stored()) === before, "nor does editing"); await click('[data-act="lineup-next"]');
  const k = JSON.parse(await stored()); ok(Object.keys(k).join() === "blitz5:light:N" && JSON.stringify(Object.entries(k["blitz5:light:N"].counts).sort()) === '[["LA",1],["LM",2],["LR",2]]', "started: kept under the match's format and rule " + JSON.stringify(k));

  // ---- 5, 6: Swap ends; squads kept before this brief ----
  await setup("blitz5", "heavy", "human");
  await keep({ "blitz5:N": P({ HM: 1, LM: 4 }), "blitz5:heavy:N": P({ HM: 5 }), "blitz5:heavy:S": P({ HR: 5 }), "std7:light:S": P({ LM: 7 }) });
  await click('[data-act="swap-ends"]'); await next(); x = await see(); ok(x.side === "N" && x.units === '{"HR":5}', "Swap ends: North has South's Heavy squad " + JSON.stringify(x));
  await click('[data-act="lineup-next"]'); await uncover(); x = await see(); ok(x.side === "S" && x.units === '{"HM":5}', "and South North's " + JSON.stringify(x));
  await open("std7", "light", "human"); x = await see(); ok(x.units === '{"LM":7}' && x.kept, "under every key " + JSON.stringify(x));
  await keep({ "blitz5:N": P({ HM: 1, LM: 4 }) });
  await open("blitz5", "open"); x = await see(); ok(x.units === '{"HM":1,"LM":4}' && x.kept, "a squad from before counts as Open's " + JSON.stringify(x));
  await open("blitz5", "light"); x = await see(); ok(!x.kept && !x.off, "and not as Light only's " + JSON.stringify(x));

  // ---- Lessons and Your first match write nothing ----
  const b0 = await stored();
  await page.evaluate(() => { const G = window.GGShots, D = G.D, s = G.loadSetup(); s.format = "std7"; s.squad = "open"; window.GGApp.startLesson("ch1.move"); G.show("home");
    const rs = D.PRESETS[D.PRESETS.length - 1]; G.startMatch(Object.assign(s, { first: "N" }), { N: G.WT.squadCounts(rs, 7, "open", s.seed, "N", null), S: G.WT.squadCounts(rs, 7, "open", s.seed, "S", null) }); });
  ok((await stored()) === b0, "a lesson and a match started from its own set-up (Your first match) write nothing");

  // ---- 8: F071-1 ----
  const cav = () => page.evaluate(() => { const A = window.GGShots.App; A.botPicks = { S: { keeper: null, counts: { HM: 5 } } }; window.GGShots.show("settings"); });
  const now = () => page.evaluate(() => { const A = window.GGShots.App; return `${A.setup.format} ${A.setup.squad} ${Object.keys(A.botPicks || {}).length}`; });
  await setup("s13", "cavalry"); await cav(); await click('[data-act="settings-reset"]'); ok((await now()) === "std7 open 0", "Reset moves Cavalry only to Open, and the bot's set squad goes: " + (await now()));
  await setup("s9", "cavalry"); await cav(); await page.evaluate(() => { const e = document.getElementById("setup-rs"); e.value = "v3.4"; e.dispatchEvent(new Event("change", { bubbles: true })); });
  ok((await now()) === "std7 open 0", "so does a rule set without Cavalry: " + (await now()));
  await page.evaluate(() => window.GGShots.show("setup")); await next(); x = await see(); ok(!x.off, "and the Lineup screen opens on a squad that can start");
  await setup("s13", "cavalry"); await page.evaluate(() => window.GGShots.onSeg("format", "s9")); ok((await now()) === "s9 cavalry 0", "13v13 to 9v9 keeps Cavalry only: " + (await now()));

  ok(!errors.length, "no page errors: " + errors.join(" | "));
  await browser.close();
  console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} squad memory checks passed.`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
