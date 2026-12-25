// @test job=rules quick=4 release=100 night=no
// Format from the match (Brief 035). node tests/test_format_size.js [short-squad games per format]
// 1. The match's size comes from the format chosen (opts.size, stored as st.size): a short North squad plays on its
//    format's field, turn limit and deploy area. A match without opts.size (every saved match, watch link and lab
//    record from before Brief 035) sizes itself from North's lineup exactly as before.
// 2. One Command reader (E.commandFor): today's numbers on every preset; per-format keys read only at their size; and
//    no other place in board/ reads Command from a rule set. turnLimitFor reads turnLimit9 / turnLimit13.
// 3. Squads by UC: Squad.legalise never leaves a squad short through its foot-unit swap where the cards allow, and
//    Random's draw fills the cap in UC; with every card 1 UC it is exactly the old draw (every preset, 5 and 7, 200 seeds).
//    The other bot mixes (Heavy, Light, balanced) count UC too (F035-1).
// 4. Bot minimum: short-squad games started with opts.size finish with no illegal action on 5v5 and 7v7. The brief's
//    count is 100 per format: node tests/test_format_size.js 100
"use strict";
const fs = require("fs"), path = require("path");
const E = require("../engine.js"), D = require("../data.js"), W = require("../watch.js"), SQ = require("../squad.js"), Bot = require("../bot.js"), BR = require("../brain.js");
const rng = require("./rng.js");
const N = Math.max(0, +process.argv[2] || 4);
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const rules = (id) => D.PRESETS.find((p) => p.id === id);
const line = (codes) => { const c = {}; return codes.map((x) => { c[x] = (c[x] || 0) + 1; return { id: c[x] === 1 ? x : x + c[x], card: x }; }); };
const L7 = ["HM", "HM", "LM", "HR", "LR", "HA", "LA"], L5 = ["HM", "HM", "HA", "LM", "LR"];
const zone = (st, t) => E.deployZone(st, t).slice().sort().join(",");

// ---- 1. Size from the format ----
const V310 = rules("v3.10");
{
  const short = { N: line(L7.slice(0, 6)), S: line(L7) }, full = { N: line(L7), S: line(L7) };
  const a = E.newMatch(V310, { lineups: short, size: 7 }), b = E.newMatch(V310, { lineups: short }), f = E.newMatch(V310, { lineups: full });
  ok(a.size === 7 && E.matchSize(a) === 7, "North 6 / South 7 with opts.size 7: the match is 7v7");
  ok(a.field === f.field && E.fieldOf(a).size === 7 && E.fieldOf(a).CELLS.length === E.fieldOf(f).CELLS.length, `North 6 with opts.size 7 plays the 7v7 field (${a.field})`);
  ok(E.fieldOf(a).FLAG.N === "E3" && E.fieldOf(a).FLAG.S === "E17", `the 7v7 field's flags are E3 and E17 (${E.fieldOf(a).FLAG.N}, ${E.fieldOf(a).FLAG.S})`);
  ok(E.turnLimit(a) === 35, `North 6 with opts.size 7: turn limit 35 (${E.turnLimit(a)})`);
  ok(zone(a, "N") === zone(f, "N") && zone(a, "S") === zone(f, "S"), "North 6 with opts.size 7: the 7v7 deploy areas");
  ok(!("size" in b) && b.field === "legacy" && E.turnLimit(b) === 25, `the same without opts.size: legacy field, limit 25, as before (${b.field}, ${E.turnLimit(b)})`);
  ok(E.fieldOf(b).CELLS.length === 139, `the legacy field has 139 hexes (${E.fieldOf(b).CELLS.length})`);
  const s5 = { N: line(L5.slice(0, 4)), S: line(L5) }, f5 = E.newMatch(V310, { lineups: { N: line(L5), S: line(L5) } });
  const c = E.newMatch(V310, { lineups: s5, size: 5 }), d = E.newMatch(V310, { lineups: s5 });
  ok(c.field === f5.field && E.fieldOf(c).size === 5, `North 4 / South 5 with opts.size 5: the 5v5 field (${c.field})`);
  ok(E.deployRadiusFor(c.rs, E.matchSize(c)) === 2 && zone(c, "N") === zone(f5, "N"), "North 4 with opts.size 5: deploy radius 2, the 5v5 deploy area");
  ok(d.field === "legacy", "North 4 / South 5 without opts.size: legacy field, as before");
  // A full squad: opts.size changes nothing.
  for (const rs of D.PRESETS) for (const [size, codes] of [[5, L5], [7, L7]]) {
    const lu = line(codes.map((x) => (rs.cards[x] ? x : "HM"))), x = E.newMatch(rs, { lineups: { N: lu, S: lu }, size }), y = E.newMatch(rs, { lineups: { N: lu, S: lu } });
    ok(x.field === y.field && E.turnLimit(x) === E.turnLimit(y) && zone(x, "N") === zone(y, "N"), `${rs.id} ${size}v${size} full squad: opts.size changes nothing`);
  }
  // A size the rule set has no field for, or an old rule set without fields: legacy field, the rule set's own limit.
  const v34 = rules("v3.4"), o = E.newMatch(v34, { lineups: short, size: 7 });
  ok(o.field === undefined && E.fieldOf(o).id === "legacy" && E.turnLimit(o) === E.turnLimitFor(v34, 7), "v3.4 (no fields) with opts.size 7: legacy field, its own 7v7 limit");
  const v1 = D.PRESETS[0], p = E.newMatch(v1, { lineups: short, size: 7 });
  ok(E.fieldOf(p).id === "legacy" && E.turnLimit(p) === v1.game.turnLimit, "the oldest preset with opts.size: plays exactly as today");
  // The board and watch links set opts.size from the format.
  const m = W.setupMatch({ seed: "ABCD-EFGH-JKLM", rules: "v3.10", format: "blitz5", n: "standard", s: "standard" });
  ok(m.opts.size === 5 && m.opts.format === "blitz5", "a watch link's match carries opts.size from its format");
  const app = (() => { const d = path.join(__dirname, "..", "app"); return fs.readdirSync(d).filter((f) => f.endsWith(".js")).sort().map((f) => fs.readFileSync(path.join(d, f), "utf8")).join("\n"); })();   // the screen code, board/app/ (Brief 045)
  ok(/format: fm\.id, size: fm\.size/.test(app), "the board's new game passes opts.size from the format");
}

// ---- 2. One Command reader ----
for (const rs of D.PRESETS.concat([D.DEFAULT_RULESET])) for (const [size, codes] of [[5, L5], [7, L7]]) for (const first of ["N", "S"]) {
  const lu = line(codes.map((x) => (rs.cards[x] ? x : "HM"))), st = E.newMatch(rs, { first, lineups: { N: lu, S: lu }, size }), g = rs.game, foe = E.foeOf(first);
  ok(E.commandFor(st, first) === g.firstTurnCommand && E.commandFor(st, foe) === g.command, `${rs.id} ${size}v${size}: turn 1 gives ${g.firstTurnCommand} / ${g.command}`);
  ok(E.commandFor(st, first, "full") === g.command && E.commandFor(st, foe, "first") === g.firstTurnCommand, `${rs.id}: "full" and "first" read the two numbers outright`);
  st.turn = 2;
  ok(E.commandFor(st, first) === g.command && E.commandFor(st, foe) === g.command, `${rs.id} ${size}v${size}: later turns give ${g.command}`);
}
{
  const T = E.clone(V310); T.game.command9 = 12; T.game.firstTurnCommand9 = 7; T.game.turnLimit13 = 50;
  const nine = line(["HM", "HM", "LM", "LM", "HR", "LR", "HA", "LA", "LR"]);
  const s9 = E.newMatch(T, { first: "N", lineups: { N: nine, S: nine }, size: 9 }), s7 = E.newMatch(T, { first: "N", lineups: { N: line(L7), S: line(L7) }, size: 7 });
  ok(E.commandFor(s9, "N") === 7 && E.commandFor(s9, "S") === 12, `a rule set with command9 12 / firstTurnCommand9 7 at 9v9 gives 12 and 7 (${E.commandFor(s9, "S")}, ${E.commandFor(s9, "N")})`);
  ok(E.commandFor(s7, "N") === T.game.firstTurnCommand && E.commandFor(s7, "S") === T.game.command, "at 7v7 it ignores the 9v9 keys");
  ok(E.turnLimitFor(T, 13) === 50 && E.turnLimitFor(V310, 13) === V310.game.turnLimit, "turnLimitFor: turnLimit13 50 at 13 gives 50; without the key, today's value");
  ok(E.turnLimitFor(T, 9) === V310.game.turnLimit && E.turnLimitFor(T, 7) === E.turnLimitFor(V310, 7), "turnLimit13 changes no other size");
  // The turn start reads it too: deploy both sides on a 9-unit legacy field and the first player gets 7.
  for (const t of ["N", "S"]) E.act(s9, { type: "deploy", team: t, placements: Bot.deploy(s9, t, BR.DEFAULT_BRAINS.standard, rng("f035-dep", 1)) });
  ok(s9.phase === "play" && s9.cmd === 7, `the turn start gives the first player 7 at 9v9 (${s9.cmd})`);
  E.act(s9, { type: "end" });
  ok(s9.cmd === 12, `and the second player 12 (${s9.cmd})`);
}
{ // Single reader: nothing in board/ but commandFor reads .command or .firstTurnCommand from a rule set.
  const dir = path.join(__dirname, ".."), bad = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".js") && x !== "data.js")) {
    fs.readFileSync(path.join(dir, f), "utf8").split("\n").forEach((ln, i) => {
      const code = ln.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");
      if (/\.(command|firstTurnCommand)\b/.test(code.replace(/\be\.command\b/g, ""))) bad.push(`${f}:${i + 1}`);   // e.command: a log row's spend, not a rule set
      if (/\[\s*["'`](command|firstTurnCommand)\d*["'`]\s*\]/.test(code)) bad.push(`${f}:${i + 1}`);
    });
  }
  ok(bad.length === 0, `only E.commandFor reads Command from a rule set (found: ${bad.join(" ") || "none"})`);
}

// ---- 3. Squads by UC ----
const NEW = D.PRESETS[D.PRESETS.length - 1];
const CAV = E.clone(NEW);
delete CAV.game.riderUC;   // Brief 055: this section's riders are 2 UC by their cards (a rule set's riderUC would override them)
CAV.cards.HC = Object.assign(E.clone(NEW.cards.HM), { icon: "heavyCav", name: "Heavy Cavalry", beings: 2, mounted: true });
CAV.cards.LC = Object.assign(E.clone(NEW.cards.LM), { icon: "lightCav", name: "Light Cavalry", beings: 2, mounted: true });
const pick = (counts) => ({ keeper: null, counts });
const table = [];
for (const size of [9, 13]) for (const rule of SQ.RULES.map((r) => r.id)) {
  const half = (size - 1) / 2;
  const cases = [["short", { HM: 1, HC: half - 1 }], ["full", { HM: 1, HC: half }], ["over cap", { HM: 1, HC: half + 1 }],
    ["no foot", { HC: half }], ["no foot, over cap", { LC: 1, HC: half }], ["forbidden", { HM: 2, LC: 1, HR: size - 4 }]];
  for (const [name, counts] of cases) {
    const before = SQ.used(CAV, pick(counts)), out = SQ.legalise(CAV, size, pick(counts), rule), after = SQ.used(CAV, out), chk = SQ.check(CAV, size, out, rule);
    const legal = rule === "cavalry" ? chk.status !== "blocked" || /foot unit/.test(chk.reason) : chk.status === "ok";
    table.push([`${size}v${size}`, rule, name, before, after, chk.status]);
    // Cavalry only has its own picker (cavalryCounts); legalise only promises the cap and a foot unit there.
    ok(after === size || (rule === "cavalry" && after >= Math.min(before, size)), `legalise ${size}v${size} ${rule} ${name}: ${before} UC -> ${after} UC`);
    ok(legal || rule === "cavalry", `legalise ${size}v${size} ${rule} ${name}: ${chk.status} ${chk.reason || ""}`);
    ok(SQ.footCount(CAV, out) >= 1, `legalise ${size}v${size} ${rule} ${name}: a foot unit`);
  }
}
// The foot-unit swap itself. At 9 and 13 the odd cap always leaves room for a 1-UC foot filler, so the swap is reached
// only when the cap is even and full of 2-UC units (a 10-UC test cap; mounted units are allowed from 9). The old swap
// left it 1 UC short (HC 4 + HM 1 = 9 UC).
{
  const out = SQ.legalise(CAV, 10, pick({ HC: 5 }), "open");
  ok(SQ.used(CAV, out) === 10 && SQ.footCount(CAV, out) >= 1, `the foot swap after a 2-UC unit keeps the cap: 10 UC -> ${SQ.used(CAV, out)} UC (${JSON.stringify(out.counts)})`);
  const one = SQ.legalise(NEW, 7, pick({ HM: 0, LR: 7 }), "open");
  ok(JSON.stringify(one.counts) === JSON.stringify({ HM: 0, LR: 7 }), "a legal 1-UC pick is unchanged");
}
if (process.argv.includes("--table")) for (const r of table) console.log(r.join(" | "));

// Random by UC. The old draw, as it was before Brief 035 (watch.js mixCounts "random"):
/** Brief 012: presets whose cards are all 1 UC (v3.11's Cavalry is 2 UC, so its draw is new by design). */
const one = (rs) => Object.values(rs.cards).every((c) => (c.beings || 1) === 1);
function oldRandom(rs, size, seed, team) {
  const noK = !!(rs.switches && rs.switches.noKeeper), slots = noK ? size : size - 1, keeper = noK ? null : (rs.cards.HM ? "HM" : Object.keys(rs.cards)[0]);
  const r = E.seededRandom((seed || "") + "#team" + team), cards = Object.keys(rs.cards), counts = {};
  for (let i = 0; i < slots; i++) { const c = cards[Math.floor(r() * cards.length)]; counts[c] = (counts[c] || 0) + 1; }
  return { keeper, counts };
}
{
  let same = 0, all = 0;
  const seeds = rng("f035-random", 1);
  for (let k = 0; k < 200; k++) {
    const seed = W.seedFrom(seeds);
    for (const rs of D.PRESETS.filter(one)) for (const size of [5, 7]) for (const team of ["N", "S"]) {
      all++; if (JSON.stringify(W.mixCounts(rs, size, "random", seed, team)) === JSON.stringify(oldRandom(rs, size, seed, team))) same++;
    }
  }
  ok(same === all, `Random with every card 1 UC is exactly the old draw: ${same} of ${all} (${D.PRESETS.filter(one).length} presets × 5 and 7 × 200 seeds × 2 sides)`);
  let over = 0, shortN = 0;
  for (let k = 0; k < 200; k++) for (const size of [9, 13]) { const u = SQ.used(CAV, W.mixCounts(CAV, size, "random", "S" + k, "N")); if (u > size) over++; if (u < size) shortN++; }
  ok(over === 0 && shortN === 0, `Random with 2-UC cards fills the cap in UC: ${over} over, ${shortN} short in 400 draws`);
}

// The other mixes by UC (F035-1, the Editor, 1 Dec): Heavy, Light, the balanced lineup (and Mixed) are main's exactly
// with every card 1 UC, and fill the cap in UC with 2-UC cards. The old code, as it was before Brief 035:
function oldMix(rs, size, mix) {
  const noK = !!(rs.switches && rs.switches.noKeeper), slots = noK ? size : size - 1, keeper = noK ? null : (rs.cards.HM ? "HM" : Object.keys(rs.cards)[0]);
  const fill = (order) => { const have = order.filter((c) => rs.cards[c]); if (!have.length) return null; const counts = {}; for (let i = 0; i < slots; i++) counts[have[i % have.length]] = (counts[have[i % have.length]] || 0) + 1; return { keeper, counts }; };
  const balanced = () => {
    const want = size <= 5 ? ["HM", "HA", "LM", "LR"] : ["HM", "LM", "HR", "LR", "HA", "LA"], have = want.filter((c) => rs.cards[c]), counts = {};
    for (const c of have.slice(0, slots)) counts[c] = (counts[c] || 0) + 1;
    let n = Object.values(counts).reduce((x, y) => x + y, 0); const filler = rs.cards.HM ? "HM" : Object.keys(rs.cards)[0];
    while (n < slots) { counts[filler] = (counts[filler] || 0) + 1; n++; }
    return { keeper: noK ? null : (rs.cards.HM ? "HM" : Object.keys(rs.cards)[0]), counts };
  };
  if (mix === "heavy") return fill(["HM", "HA", "HR"]) || balanced();
  if (mix === "light") return fill(["LM", "LA", "LR"]) || balanced();
  return balanced();
}
{
  let same = 0, all = 0;
  for (const rs of D.PRESETS.concat([D.DEFAULT_RULESET]).filter(one)) for (const size of [5, 7]) for (const mix of ["heavy", "light", "mixed", "balanced"]) {
    all++; if (JSON.stringify(W.mixCounts(rs, size, mix, "ABCD-EFGH-JKLM", "N")) === JSON.stringify(oldMix(rs, size, mix))) same++;
    all++; if (JSON.stringify(W.balancedCounts(rs, size)) === JSON.stringify(oldMix(rs, size, "balanced"))) same++;
  }
  ok(same === all, `Heavy, Light and the balanced lineup with every card 1 UC are main's exactly: ${same} of ${all}`);
  // A test list where HA, LM and LR are 2 UC: every mix fills 9 and 13 exactly, never over.
  const T = E.clone(NEW); for (const c of ["HA", "LM", "LR"]) T.cards[c].beings = 2;
  delete T.lineups;   // Brief 012: a preset's own default lineups (0.1) are fixed codes; this checks the fill itself
  for (const size of [9, 13]) for (const mix of ["heavy", "light", "mixed"]) {
    const u = SQ.used(T, W.mixCounts(T, size, mix, "S", "N"));
    ok(u === size, `${mix} with 2-UC cards at ${size}v${size} fills the cap: ${u} UC`);
  }
}

// ---- 4. Bot minimum: short squads with opts.size ----
for (const [size, fmt, codes] of [[5, "blitz5", L5], [7, "std7", L7]]) {
  let illegal = 0, unfinished = 0, wrongField = 0;
  for (let g = 0; g < N; g++) {
    const rnd = rng(`f035-short-${size}`, g), B = BR.DEFAULT_BRAINS[BR.DEFAULT_OPPONENT] || BR.DEFAULT_BRAINS.standard;
    const drop = Math.floor(rnd() * codes.length), north = codes.filter((_, i) => i !== drop);
    const first = g % 2 ? "S" : "N", st = E.newMatch(NEW, { first, lineups: { N: line(north), S: line(codes) }, size, format: fmt });
    if (E.fieldOf(st).size !== size) wrongField++;
    for (const t of [first, E.foeOf(first)]) if (!E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B, rnd) }).ok) illegal++;
    let k = 0;
    while (st.phase === "play" && k++ < 6000) { const a = Bot.chooseAction(st, B, rnd).action; const r = E.act(st, a, () => E.rollWith(st, rnd)); if (!r.ok) { illegal++; E.act(st, { type: "end" }); } }
    if (st.phase !== "over") unfinished++;
  }
  ok(illegal === 0 && unfinished === 0 && wrongField === 0, `${size}v${size}, North one UC short, ${N} games: ${illegal} illegal actions, ${unfinished} unfinished, ${wrongField} on the wrong field`);
}

console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
