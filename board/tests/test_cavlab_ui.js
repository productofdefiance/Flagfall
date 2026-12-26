// @test job=board quick=yes release=yes night=no browser
// Brief 055 on the board, in a headless browser at 393 × 665:
// - the lab's five candidate rule sets are off both Rules lists (New game's Rule set and the rule-set editor), and a
//   set-up kept from a game on a candidate plays the newest preset; a candidate's saved match still opens by id;
// - the short-squad warning (What to build, 6): a 13v13 squad on v3.16 half a UC short with nothing that fits starts on
//   the first tap; one with room for another unit still warns.
// node tests/test_cavlab_ui.js [boardDir]
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const click = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s); if (!b) throw new Error("no " + s); b.click(); }, sel);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, hasTouch: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  const url = "file://" + path.join(boardDir, "index.html") + "?shots=1";
  const load = async () => { await page.goto(url); await page.waitForFunction(() => window.GGShots && window.GGShots.App && document.querySelector('[data-act="new"]')); await page.waitForTimeout(120); };
  await load(); await page.evaluate(() => localStorage.clear()); await load();
  const pill = () => page.evaluate(() => { const p = document.getElementById("lpill"); return p && !p.hidden ? p.textContent : null; });

  // ---- The Rules lists ----
  const lists = await page.evaluate(() => {
    const G = window.GGShots, A = G.App;
    A.setup = G.loadSetup(); G.show("settings");
    const ng = [...document.querySelectorAll("#setup-rs option")].map((o) => o.value);
    G.show("rules");
    const ed = [...document.querySelectorAll("#rs-pick option")].map((o) => o.value);
    return { ng, ed, inApp: Object.keys(A.rulesets).filter((id) => /-055/.test(id)).length, newest: G.D.PRESETS[G.D.PRESETS.length - 1].id, kept: window.GGApp.rsIdOf({ rulesetId: "v3.15-055D" }), v315: window.GGApp.rsIdOf({ rulesetId: "v3.15" }) };
  });
  ok(lists.ng.length > 5 && lists.ng.includes("v3.16") && !lists.ng.some((id) => /-055/.test(id)), `New game's Rule set lists no candidate (${lists.ng.filter((id) => /^v3\.1[56]/.test(id)).join(", ")})`);
  ok(lists.ed.length > 5 && !lists.ed.some((id) => /-055/.test(id)), "the rule-set editor's list has no candidate");
  ok(lists.inApp === 5, "the board still knows all five candidates by id (old matches and links open)");
  ok(lists.kept === lists.newest && lists.v315 === "v3.15", `a set-up kept from a game on candidate D plays the newest preset (${lists.kept}); one on v3.15 stays (${lists.v315})`);

  // ---- The short-squad warning, 13v13 on v3.16 ----
  const lineup = async (counts) => {
    await page.evaluate((c) => {
      const G = window.GGShots;
      G.App.match = null; G.App.st = null; G.Store.clearLive();
      localStorage.setItem("gg.picks", JSON.stringify({ "s13:N": { keeper: null, counts: c } }));
      G.App.setup = G.loadSetup(); Object.assign(G.App.setup, { format: "s13", rulesetId: "v3.16", squad: "open" }); G.App.setup.players.S.type = "bot";
      G.show("setup");
    }, counts);
    await click(page, '[data-act="setup-next"]'); await page.waitForTimeout(80);
    return page.evaluate(() => window.GGShots.App.view);
  };
  ok((await lineup({ HC: 1, HM: 11 })) === "lineup", "13v13: the Lineup screen opens with the kept pick");
  await click(page, '[data-act="lineup-next"]'); await page.waitForTimeout(200);
  let r = await page.evaluate(() => { const m = window.GGShots.App.match; return { view: window.GGShots.App.view, rs: m && m.rs.id, n: m && m.opts.lineups.N.length } });
  ok(r.view === "play" && r.rs === "v3.16" && r.n === 12 && !(await pill()), `12.5 of 13 UC, nothing fits: the first tap starts (view ${r.view}, rules ${r.rs}, ${r.n} units)`);

  ok((await lineup({ HC: 1, HM: 10 })) === "lineup", "13v13 at 11.5 UC: the Lineup screen");
  await click(page, '[data-act="lineup-next"]'); await page.waitForTimeout(60);
  const p = await pill();
  ok(p === "You're 1.5 UC short. Tap Start match again to play short." && (await page.evaluate(() => window.GGShots.App.view)) === "lineup", `11.5 of 13 UC, a foot unit fits: the first tap warns (${p})`);

  ok(errors.length === 0, "no page errors: " + errors.join(" | "));
  await browser.close();
  console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} Cavalry lab board checks passed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("FAIL:", e.message); process.exit(1); });
