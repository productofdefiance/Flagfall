// @test job=board quick=yes release=yes night=no browser
// Banked Evade on the screen (Brief 050, item 3), in a headless browser at 393 × 665:
// - v3.14: picking another unit keeps a pending Evade (the unit is not ended); picking it again shows its Evade hexes;
// - v3.13 (and older): picking another unit ends the pending Evade, as before;
// - the Rules sheet: v3.14's Evade row reads as the amended 6.5; v3.13's keeps its text; every switch row draws (the
//   switch table drew nothing after Brief 049's missing comma).
// node tests/test_bankevade_ui.js   (needs Playwright with Chromium)
const path = require("path");
const { chromium } = require("playwright");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

// In the page: a human-vs-human 7v7 on rule set `rules`: the North Light Melee next to the South Heavy Melee (the
// field's centre), a North Heavy Melee next to it too; North to move. Then the Light Melee attacks (normal die).
function setup(rules) {
  const G = window.GGShots, { App, E, D } = G, Bot = window.GGBot, BR = window.GGBrain;
  const rs = JSON.parse(JSON.stringify(D.PRESETS.find((p) => p.id === rules)));
  const L = (a) => a.map((c) => ({ id: c, card: c, fk: false }));
  App.match = { id: "t", started: new Date().toISOString(), rs, view: "handoff",
    opts: { first: "N", players: { N: { type: "human" }, S: { type: "human" } }, names: { N: "North", S: "South" }, lineups: { N: L(["LM", "HM"]), S: L(["HA", "HR"]) }, seed: "t", format: "std7" },
    brains: {}, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st, rnd = E.seededRandom("bank-ui");
  for (const t of ["N", "S"]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, BR.DEFAULT_BRAINS.brain13, rnd) });
  const F = E.fieldOf(st), T = F.centre, ring = F.NBRS[T], A = ring[0], B = ring.find((h) => F.dist(h, A) === 2);
  E.unitByUid(st, "S-HA").hex = T; E.unitByUid(st, "N-LM").hex = A; E.unitByUid(st, "N-HM").hex = B;
  for (const u of st.units) if (u.sp) u.sp = "used";
  st.toMove = "N"; st.cmd = E.commandFor(st, "N", "full");
  E.act(st, { type: "attack", uid: "N-LM", target: "S-HA" }, () => E.normalDie(st));
  G.resetUi(); G.show("play"); App.ui.sel = "N-LM"; G.render();
  return { A, B };
}
const read = () => {
  const G = window.GGShots, { App, E } = G, st = App.st, lm = E.unitByUid(st, "N-LM"), o = G.selOptions();
  return { sel: App.ui.sel, evadeFrom: lm.evadeFrom, done: lm.done, evading: !!(o && o.evading), moves: o ? Object.keys(o.moves).length : 0 };
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, hasTouch: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1");
  await page.waitForFunction(() => window.GGShots && window.GGShots.App);

  // v3.14: the Evade waits through a pick of another unit
  const at = await page.evaluate(setup, "v3.14");
  let s = await page.evaluate(read);
  ok(s.sel === "N-LM" && s.evading && s.moves > 0, `v3.14: the Light Melee may evade after its attack (${JSON.stringify(s)})`);
  await page.evaluate((h) => window.GGShots.onBoardTap(h), at.B);
  s = await page.evaluate(read);
  ok(s.sel === "N-HM" && s.evadeFrom === "S-HA" && !s.done, `v3.14: picking the Heavy Melee keeps the Light Melee's Evade (${JSON.stringify(s)})`);
  await page.evaluate((h) => window.GGShots.onBoardTap(h), at.A);
  s = await page.evaluate(read);
  ok(s.sel === "N-LM" && s.evading && s.moves > 0, `v3.14: picking the Light Melee again shows its Evade hexes (${JSON.stringify(s)})`);
  const lit = await page.evaluate(() => { const o = window.GGShots.selOptions(); return Object.keys(o.moves).filter((h) => document.querySelector(`#board g.cell[data-hex="${h}"]`)).length; });
  ok(lit === s.moves, `v3.14: its Evade hexes are drawn on the field (${lit} of ${s.moves})`);
  const chip = await page.evaluate(() => document.querySelectorAll("#unitbar .rchip, #unitbar .uchip").length);
  ok(chip > 0, `v3.14: the unit bar keeps its Evade chip (${chip})`);

  // v3.13: picking another unit ends the Evade, as before
  const at3 = await page.evaluate(setup, "v3.13");
  await page.evaluate((h) => window.GGShots.onBoardTap(h), at3.B);
  s = await page.evaluate(read);
  ok(s.sel === "N-HM" && !s.evadeFrom && s.done, `v3.13: picking another unit ends the pending Evade (${JSON.stringify(s)})`);

  // The Rules sheet
  const rules = async (id) => page.evaluate((id) => {
    const G = window.GGShots, { App, E } = G;
    App.editId = id; App.edit = E.clone(App.rulesets[id]); G.show("rules"); window.GGApp.renderRules();
    const rows = [...document.querySelectorAll("#view-rules tr")].map((r) => r.textContent);
    return { evade: rows.find((t) => /^Evade \(Light units\)/.test(t)) || "", routes: rows.some((t) => /^Routes \(2\.11\)/.test(t)), limit: rows.some((t) => /Turn limit: flag damage only/.test(t)), bank: rows.some((t) => /Evade waits until the turn ends/.test(t)) };
  }, id);
  const r14 = await rules("v3.14");
  ok(/It still gives Support; no attack, brace, pull or swap after\./.test(r14.evade) && /may keep moving, each step further from the target/.test(r14.evade), `v3.14: the Rules sheet's Evade row reads as amended (${r14.evade})`);
  ok(r14.routes && r14.limit && r14.bank, `v3.14: every switch row draws, Routes, the turn limit and the banked Evade included (${JSON.stringify(r14)})`);
  const r13 = await rules("v3.13");
  ok(/^Evade \(Light units\)v3\.3: after an adjacent attack/.test(r13.evade.replace(/\s+/g, " ").replace("Evade (Light units) ", "Evade (Light units)")) || /v3\.3: after an adjacent attack/.test(r13.evade), `v3.13: the Evade row keeps its text (${r13.evade})`);
  ok(!/still gives Support/.test(r13.evade), "v3.13: no banked wording");
  ok(!errors.length, `no page errors (${errors.join(" | ")})`);
  await browser.close();
  console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} banked Evade screen checks passed.`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
