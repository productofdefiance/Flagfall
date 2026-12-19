// @test job=board quick=yes release=yes night=no browser
// The Breakaway weave on the screen (Brief 060, Approved UI v15), in a headless browser at 393 × 665, 13v13:
// - v3.15's words: the first hint, the refused tap "already hit on the way";
// - tap order: a braced Heavy Melee tapped first shows Parry on its row; a second enemy tapped makes it a hit on the way
//   (its row keeps the Brace 2 less and loses Parry); Undo brings Parry back. The same with a braced Heavy Cavalry and
//   Trample;
// - a unit hit from the side gets its own gold lance (the aim drawn is GGFx.breakawayAim with the hit's hex), and its
//   number sits top left when the lance comes in from the right;
// - the set spear badge on the braced spearman when a ride would take its spear (Breakaway on v3.15, Charge on v3.14),
//   none when it wouldn't.
// node tests/test_weave_ui.js   (needs Playwright with Chromium)
const path = require("path");
const { chromium } = require("playwright");
const FX = require("../fx.js");
const boardDir = path.resolve(process.argv[2] || path.join(__dirname, ".."));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

// The disc moves to the top left when a side hit's lance comes in from the right (fx.js alone)
{ const right = FX.breakawayAim([[0, 0], [10, 0]], [[100, 100]], [200, 200], 30, [[140, 100]]), left = FX.breakawayAim([[0, 0], [10, 0]], [[100, 100]], [200, 200], 30, [[60, 100]]);
  const over = FX.breakawayAim([[0, 0], [10, 0]], [[100, 100]], [200, 200], 30, [null]);
  ok(/cx="84" cy="84" r="9\.5"/.test(right) && /cx="116" cy="84" r="9\.5"/.test(left) && /cx="116" cy="84" r="9\.5"/.test(over), "the hit's number: top left under a lance from the right, else top right");
  ok(right.length > over.length && left.length > over.length, "a hit from the side draws a lance; one ridden over doesn't"); }

/** In the page: a human-vs-human 13v13 on `rules`, North's Light Cavalry (charged) and the given South units placed,
    braced as listed; North to move; the Light Cavalry selected and its special armed. */
function setup(arg) {
  const G = window.GGShots, { App, E, D } = G, Bot = window.GGBot, BR = window.GGBrain;
  const rs = JSON.parse(JSON.stringify(D.PRESETS.find((p) => p.id === arg.rules)));
  const L = (a) => a.map(([id, c]) => ({ id, card: c, fk: false }));
  App.match = { id: "t", started: new Date().toISOString(), rs, view: "handoff",
    opts: { first: "N", players: { N: { type: "human" }, S: { type: "human" } }, names: { N: "North", S: "South" }, lineups: { N: L(arg.N), S: L(arg.S) }, seed: "t", format: "s13", size: 13 },
    brains: {}, actions: [], draws: 0 };
  G.rebuild();
  const st = App.st, rnd = E.seededRandom("weave-ui");
  for (const t of ["N", "S"]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, BR.DEFAULT_BRAINS.brain16, rnd) });
  for (const uid in arg.place) E.unitByUid(st, uid).hex = arg.place[uid];
  for (const u of st.units) { if (u.sp) u.sp = "used"; u.braced = (arg.braced || []).includes(u.uid); }
  E.unitByUid(st, arg.rider).sp = "charged";
  st.toMove = "N"; st.cmd = E.commandFor(st, "N", "full");
  G.resetUi(); G.show("play"); App.ui.sel = arg.rider; G.render();
  document.querySelector('#actions [data-act="special"]').click();
  const big = document.querySelector('#actions [data-act="sp-big"]'); if (big) big.click();
  return true;
}
/** The sheet as shown: its target and each row's unit and modifier labels; the hint; the pill. */
const read = () => {
  const G = window.GGShots, ui = G.App.ui;
  const rows = [...document.querySelectorAll("#sheet .r6")].map((r) => ({ uid: r.querySelector("[data-uid]") && r.querySelector("[data-uid]").dataset.uid, mods: [...r.querySelectorAll(".m6")].map((m) => m.getAttribute("aria-label")) }));
  return { target: ui.sheet && ui.sheet.target, rows, hint: (document.getElementById("hint") || {}).textContent || "", pill: ui.pill || "", taps: ui.ride && ui.ride.taps, spearBadges: document.querySelectorAll('#board rect[fill="var(--attack)"]').length };
};
const rowOf = (s, uid) => s.rows.find((r) => r.uid === uid) || { mods: [] };
const has = (row, word) => row.mods.some((m) => m.startsWith(word));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, hasTouch: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("file://" + path.join(boardDir, "index.html") + "?shots=1");
  await page.waitForFunction(() => window.GGShots && window.GGShots.App);
  const tap = (h) => page.evaluate((x) => window.GGShots.onBoardTap(x), h);
  const undo = () => page.evaluate(() => window.GGShots.undo());
  const N = [["LC", "LC"], ["HM", "HM"]], S = [["HM", "HM"], ["HC", "HC"], ["LR", "LR"], ["HA", "HA"], ["LC", "LC"]];
  const far = { "N-HM": "M18", "S-HA": "C6", "S-LC": "C8" };

  // ---- Parry: a braced Heavy Melee, then an archer
  await page.evaluate(setup, { rules: "v3.15", rider: "N-LC", N, S, place: Object.assign({}, far, { "N-LC": "G19", "S-HM": "G17", "S-HC": "K12", "S-LR": "G15" }), braced: ["S-HM"] });
  let s = await page.evaluate(read);
  ok(/Tap enemies to hit on the way, then the strike/.test(s.hint), `v3.15's first hint (${s.hint})`);
  await tap("G17"); s = await page.evaluate(read);
  ok(s.target === "S-HM" && has(rowOf(s, "S-HM"), "Parry") && has(rowOf(s, "S-HM"), "Brace"), `the braced Heavy Melee as the strike: its row shows Parry and its Brace (${JSON.stringify(s.rows)})`);
  await tap("G15"); s = await page.evaluate(read);
  ok(s.target === "S-LR" && !has(rowOf(s, "S-HM"), "Parry") && has(rowOf(s, "S-HM"), "Brace") && JSON.stringify(s.taps) === '["G17"]', `a second enemy tapped: the Heavy Melee keeps its 2 less and loses Parry (${JSON.stringify(s.rows)})`);
  await tap("G17"); s = await page.evaluate(read);
  ok(/already hit on the way/.test(s.pill), `tapping it again: "already hit on the way" (${s.pill})`);
  await undo(); s = await page.evaluate(read);
  ok(s.target === "S-HM" && has(rowOf(s, "S-HM"), "Parry"), `Undo of the second tap brings Parry back (${JSON.stringify(s)})`);

  // ---- Trample: a braced Heavy Cavalry, then an archer; and its lance from the side
  await page.evaluate(setup, { rules: "v3.15", rider: "N-LC", N, S, place: Object.assign({}, far, { "N-LC": "G19", "S-HC": "G17", "S-HM": "K12", "S-LR": "G15" }), braced: ["S-HC"] });
  await tap("G17"); s = await page.evaluate(read);
  ok(s.target === "S-HC" && has(rowOf(s, "S-HC"), "Trample"), `the braced Heavy Cavalry as the strike: its row shows Trample (${JSON.stringify(s.rows)})`);
  await tap("G15"); s = await page.evaluate(read);
  ok(s.target === "S-LR" && !has(rowOf(s, "S-HC"), "Trample") && has(rowOf(s, "S-HC"), "Brace"), `a second enemy tapped: the Heavy Cavalry keeps its 2 less and loses Trample (${JSON.stringify(s.rows)})`);
  const aim = await page.evaluate(() => {
    const G = window.GGShots, { App, E } = G, st = App.st, lc = E.unitByUid(st, "N-LC"), p = E.ridePreview(st, lc, E.unitByUid(st, "S-LR"), { taps: App.ui.ride.taps });
    const side = p.hitPlan.find((h) => h.uid === "S-HC" && !h.over), el = document.querySelector("#board .fxaim");
    const want = G.FXD.breakawayAim(p.path.map(G.pos), [G.pos(E.unitByUid(st, "S-HC").hex)], G.pos(E.unitByUid(st, "S-LR").hex), undefined, [side ? G.pos(side.from) : null]);
    return { side: !!side, from: side && side.from, drawn: el ? el.innerHTML.length : 0, discs: el ? el.querySelectorAll('circle[r="9.5"]').length : 0, lanceFromSide: !!el && want.length > 0 };
  });
  ok(aim.side && aim.discs === 1 && aim.drawn > 0, `the Heavy Cavalry is hit from the side (from ${aim.from}), one numbered disc drawn (${JSON.stringify(aim)})`);
  await undo(); s = await page.evaluate(read);
  ok(s.target === "S-HC" && has(rowOf(s, "S-HC"), "Trample"), `Undo brings Trample back (${JSON.stringify(s.rows)})`);

  // ---- The set spear badge: a Breakaway onto a braced spearman (v3.15), and one that takes no spear
  await page.evaluate(setup, { rules: "v3.15", rider: "N-LC", N, S, place: Object.assign({}, far, { "N-LC": "G19", "S-HA": "G16", "S-HM": "K12", "S-HC": "K14", "S-LR": "C10" }), braced: ["S-HA"] });
  const before = (await page.evaluate(read)).spearBadges;
  await tap("G16"); s = await page.evaluate(read);
  ok(s.target === "S-HA" && s.spearBadges > before, `a Breakaway that would take the set spear shows the spear badge (${before} → ${s.spearBadges})`);
  await page.evaluate(setup, { rules: "v3.15", rider: "N-LC", N, S, place: Object.assign({}, far, { "N-LC": "G19", "S-HA": "G16", "S-HM": "K12", "S-HC": "K14", "S-LR": "C10" }), braced: [] });
  const b2 = (await page.evaluate(read)).spearBadges;
  await tap("G16"); s = await page.evaluate(read);
  ok(s.target === "S-HA" && s.spearBadges === b2, `the same spearman unbraced: no spear badge (${b2} → ${s.spearBadges})`);
  // Charge on v3.14 (every rule set): one target, so its sheet opens at once; braced, the badge shows; unbraced, none
  const charge = (braced) => page.evaluate(setup, { rules: "v3.14", rider: "N-HC", N: [["HC", "HC"], ["HM", "HM"]], S, place: { "N-HM": "M18", "N-HC": "G19", "S-HA": "G16", "S-HM": "K12", "S-HC": "K14", "S-LR": "C10", "S-LC": "C8" }, braced });
  await charge(["S-HA"]); await tap("G17"); s = await page.evaluate(read);
  const c1 = s.spearBadges, t1 = s.target;
  await charge([]); await tap("G17"); s = await page.evaluate(read);
  ok(t1 === "S-HA" && c1 === 1 && s.target === "S-HA" && s.spearBadges === 0, `v3.14: a Charge that would take the set spear shows the spear badge, the same Charge on an unbraced spearman none (${c1} / ${s.spearBadges})`);

  ok(!errors.length, `no page errors (${errors.join("; ")})`);
  await browser.close();
  console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} weave screen checks passed.`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
