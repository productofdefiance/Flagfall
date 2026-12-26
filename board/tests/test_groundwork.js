// @test job=rules quick=1 release=3 night=no
// Brief 012 section 0: the groundwork for Cavalry, before any Cavalry rule. node tests/test_groundwork.js [full games]
// Runs on the TEST RULE SET (v3.10 plus the two Cavalry cards as test cards: mounted, 2 UC, no trait, brace or special,
// so no Cavalry rule plays) and on every preset that has mounted cards (none until v3.11), so section 2 re-runs it on v3.11.
//   0.1 lab lineups and squad rules: lineup_a / lineup_b / squad go into the link; the mixes default, open and mixed read
//       the rule set's default lineups; a lab row's link sets up (and plays) the same game; illegal lineups are refused.
//   0.2 sim-only games replay: switches off and numbers changed ride in the link; a field the board doesn't know is refused.
//   0.3 Random draws only the cards allowed: no rider at 5v5 or 7v7, the same draw as v3.10 there, legal at 9v9 and 13v13.
//   0.4 9v9 and 13v13 links open with mounted cards, and stay refused without them.
//   0.5 the keeper is never a mounted unit, for every brain, in every lineup of the brief; with no foot unit there is none.
//   0.7 links carry the new brain setting group (cav, keeperPick).
// The number is how many full games each replay check plays (0: set-ups only). 0.6 (hash lines) is regress_engine.js.
"use strict";
const path = require("path");
const E = require("../engine.js"), D = require("../data.js"), W = require("../watch.js"), Bot = require("../bot.js"), BR = require("../brain.js"), SQ = require("../squad.js");
const O = require(path.join(__dirname, "..", "..", "sims", "lab", "order.js"));
const rng = require("./rng.js");
const FULL = Math.max(0, process.argv[2] === undefined ? 1 : +process.argv[2]);
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

// ---- The test rule set (Brief 012, Order row): v3.10 plus the two Cavalry cards (Unit Stats rows 15–16), no Cavalry rules ----
const V310 = W.rulesById("v3.10");
const TEST = E.clone(V310);
TEST.id = "test-cav"; TEST.name = "Test: v3.10 plus the Cavalry cards"; TEST.note = "Brief 012 hold point only.";
TEST.cards.HC = { icon: "heavyCav", name: "Heavy Cavalry", hp: 25, str: 10, range: 1, armor: 3, dodge: false, hexCost: 1, cap: 4, stamina: 4, zone: true, trait: "none", brace: "none", reload: false, beings: 2, mounted: true };
TEST.cards.LC = { icon: "lightCav", name: "Light Cavalry", hp: 18, str: 8, range: 1, armor: 0, dodge: true, hexCost: 0.5, cap: 6, stamina: 4, zone: false, trait: "none", brace: "none", reload: false, beings: 2, mounted: true, evade: true };
// Section 3's default lineups (squad rule Open): 9 UC and 13 UC.
TEST.lineups = { 9: ["HC", "LC", "HM", "HA", "HR", "LR", "LA"], 13: ["HC", "LC", "HM", "HM", "HA", "HA", "HR", "LR", "LA", "LM", "LM"] };
D.PRESETS.push(TEST);   // in this process only: watch.js finds rule sets in D.PRESETS
const SETS = [TEST].concat(D.PRESETS.filter((p) => p !== TEST && SQ.hasMounted(p)));
const HEAVY9 = ["HC", "HC", "LC", "HM", "HA", "HR"];   // the brief's Cavalry-heavy 9v9

const counts = (l) => { const c = {}; for (const x of l) c[x.card || x] = (c[x.card || x] || 0) + 1; return c; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
const sameCounts = (a, b) => sorted(a) === sorted(b);
/** Everything a game depends on, from a match record before deployment: equal set-ups play equal games. */
const setupKey = (m) => JSON.stringify([m.rs, m.opts, m.brains]);
const isRider = (st, u) => SQ.isMounted(E.card(st, u));
/** A full game from a spec, checking no rider ever stands on its own flag; returns its fingerprint. */
function play(spec, brains) {
  let rider = 0;
  const watchFlag = (st) => { for (const u of E.alive(st)) if (isRider(st, u) && u.hex === E.fieldOf(st).FLAG[u.team]) rider++; };
  const { st } = W.playOut(spec, Object.assign({ start: watchFlag, after: watchFlag }, brains ? { brains } : {}));
  return { key: W.actionsHash(st.actions) + " " + JSON.stringify(st.result), rider, st };
}
/** A lab row's link (play.js: site + toQuery(specOf(...))) read back as the board reads it. */
const linkOf = (spec) => W.fromQuery(W.toQuery(spec));
let fullLeft = FULL;
/** A lab row's game and its link's game are the same: equal set-ups, and (while full games are left) equal play. */
function replays(spec, what) {
  const q = linkOf(spec);
  ok(!W.problem(q), `${what}: the link opens (${W.problem(q)})`);
  ok(setupKey(W.setupMatch(spec)) === setupKey(W.setupMatch(q)), `${what}: the link sets up the same match`);
  if (fullLeft > 0) {
    fullLeft--;
    const a = play(spec), b = play(q);
    ok(a.key === b.key, `${what}: the link plays the same game (${a.key} vs ${b.key})`);
    ok(a.rider === 0, `${what}: no rider ever stood on its own flag (${a.rider} unit-steps)`);
    console.log(`  played ${what}: ${a.st.result && a.st.result.how}, turn ${a.st.turn}`);
  }
}
const r = rng("groundwork", 0);
const seed = () => W.seedFrom(r);

for (const RS of SETS) {
  console.log(`-- ${RS.id}`);
  // ---- 0.4: 9v9 and 13v13 open with mounted cards, stay refused without ----
  for (const format of ["s9", "s13"]) {
    ok(!W.problem({ seed: "X", rules: RS.id, format, n: "brain11", s: "brain11" }), `0.4 ${RS.id} ${format} link opens`);
    ok(/not playable/.test(W.problem({ seed: "X", rules: "v3.10", format, n: "brain11", s: "brain11" }) || ""), `0.4 v3.10 ${format} link stays refused`);
  }
  ok(W.playable(RS, "s13") && !W.playable(V310, "s13") && W.playable(V310, "std7"), "0.4 playable(): the same test as the board's screen code (Squad.hasMounted)");

  // ---- 0.1: the default lineups and the mixes ----
  for (const size of [9, 13]) {
    const want = counts(RS.lineups[size]);
    for (const mix of ["default", "open", "mixed"]) ok(same(W.mixCounts(RS, size, mix, "S", "N", BR.DEFAULT_BRAINS.brain11).counts, want), `0.1 ${RS.id} ${size}v${size} mix ${mix} reads the default lineup`);
    ok(SQ.check(RS, size, { keeper: null, counts: want }, "open").status === "ok", `0.1 ${RS.id} ${size}v${size} default lineup is legal and full`);
    // the board's computer opponent (squad rule Open, mix open), a lab order with no mix (mixed) and the release run (mixed)
    const m = W.setupMatch({ seed: "ABCD-EFGH-JKLM", rules: RS.id, format: size === 9 ? "s9" : "s13", n: "brain11", s: "brain11", mixN: "open", mixS: "mixed" });
    ok(sameCounts(counts(m.opts.lineups.N), want) && sameCounts(counts(m.opts.lineups.S), want), `0.1 ${RS.id} ${size}v${size}: the board's opponent and a lab order with no mix field the same squad`);
  }
  for (const size of [5, 7]) ok(same(W.mixCounts(V310, size, "default", "S", "N"), W.mixCounts(V310, size, "mixed", "S", "N")), `0.1 v3.10 ${size}v${size}: default is mixed`);
  for (const size of [5, 7]) ok(same(W.mixCounts(RS, size, "mixed", "S", "N"), W.mixCounts(V310, size, "mixed", "S", "N")), `0.1 ${RS.id} ${size}v${size}: no default lineup, so mixed is v3.10's`);

  // ---- 0.1: lab rows replay, for every new mix and squad rule, and for named lineups ----
  const base = { a: "brain5", b: "brain5", rules: RS.id };
  const g = (aTeam, first) => ({ seed: seed(), v: null, aTeam, first: first || "N", A: { id: base.a }, B: { id: base.b } });
  replays(O.specOf(Object.assign({}, base, { format: "s9", mix: "default" }), g("N")), `${RS.id} 9v9 mix default`);
  for (const mix of ["open", "mixed", "random", "light", "heavy"]) for (const format of ["s9", "s13"]) replays(O.specOf(Object.assign({}, base, { format, mix }), g(format === "s9" ? "S" : "N", "S")), `${RS.id} ${format} mix ${mix}`);
  replays(O.specOf(Object.assign({}, base, { format: "s9", squad: "cavalry" }), g("S")), `${RS.id} 9v9 squad cavalry`);
  for (const squad of ["open", "light", "heavy", "foot", "random"]) for (const format of ["s9", "s13"]) replays(O.specOf(Object.assign({}, base, { format, squad }), g("N")), `${RS.id} ${format} squad ${squad}`);
  for (const format of ["s9", "s13"]) {
    const m = W.setupMatch(O.specOf(Object.assign({}, base, { format, squad: "cavalry" }), g("N")));
    for (const t of ["N", "S"]) ok(SQ.checkLineup(m.rs, m.opts.size, m.opts.lineups[t], "cavalry").status !== "blocked" && SQ.footCount(m.rs, { counts: counts(m.opts.lineups[t]) }) === 1, `0.1 ${RS.id} ${format} Cavalry only: legal, exactly one foot unit`);
  }
  {
    const mu = Object.assign({}, base, { format: "s9", lineup_a: HEAVY9, lineup_b: "HM HM HA LM LR LA HR HC" });
    const s1 = O.specOf(mu, g("S"));
    ok(/&ls=HC\.HC\.LC\.HM\.HA\.HR/.test(W.toQuery(s1)) && /&ln=HM\.HM\.HA\.LM\.LR\.LA\.HR\.HC/.test(W.toQuery(s1)), `0.1 lineup_a rides in the link as ls when A plays South (${W.toQuery(s1)})`);
    const m = W.setupMatch(linkOf(s1));
    ok(sameCounts(counts(m.opts.lineups.S), counts(HEAVY9)) && sameCounts(counts(m.opts.lineups.N), counts(["HM", "HM", "HA", "LM", "LR", "LA", "HR", "HC"])), "0.1 the link fields each side's named lineup");
    replays(s1, `${RS.id} 9v9 lineup_a / lineup_b (Cavalry-heavy)`);
    // checked by squad.js: a lineup with no foot unit, one over the cap, a rider at 7v7, two foot units under Cavalry only
    const bad = [
      [{ format: "s9", lineup_a: ["HC", "HC", "LC", "LC"] }, /Add one foot unit/],
      [{ format: "s9", lineup_a: ["HC", "HC", "LC", "LC", "HM", "HM", "HM", "HM"] }, /over the unit cap/],   // 12 UC at 2 a rider, 10 at 1.5 (Brief 055)
      [{ format: "std7", lineup_b: ["HC", "HM", "HM", "HM", "HM", "HM"] }, /not allowed at 7v7/],
      [{ format: "s9", squad: "cavalry", lineup_a: ["HC", "HC", "LC", "HM", "HA"] }, /exactly one foot unit/]
    ];
    for (const [over, re] of bad) {
      const why = O.linkProblem(W, Object.assign({}, base, over));
      ok(re.test(why || ""), `0.1 an illegal lab lineup is refused before the run: ${why}`);
      ok(O.check(Object.assign({ id: "x", kind: "screen", question: "q", matchups: [Object.assign({ name: "m", games: 1 }, base, over)] }), { rules: () => true, brain: () => true, matchup: (m) => O.linkProblem(W, m) }).some((p) => re.test(p)), "0.1 order check reports it");
    }
    ok(!O.linkProblem(W, Object.assign({}, base, { format: "s13", squad: "random" })), "0.1 a legal matchup passes");
  }

  // ---- 0.3: Random draws only the cards allowed ----
  let riders57 = 0, diffs57 = 0, hm = { [RS.id]: 0, v310: 0 }, slots = 0, illegal = 0, riders913 = 0, noFoot = 0;
  for (let i = 0; i < 400; i++) for (const t of ["N", "S"]) {
    const sd = "RND" + i;
    for (const size of [5, 7]) {
      for (const via of ["mix", "squad"]) {
        const a = via === "mix" ? W.mixCounts(RS, size, "random", sd, t) : W.squadCounts(RS, size, "random", sd, t);
        const b = via === "mix" ? W.mixCounts(V310, size, "random", sd, t) : W.squadCounts(V310, size, "random", sd, t);
        if (a.counts.HC || a.counts.LC) riders57++;
        if (!same(a, b)) diffs57++;
        if (via === "squad") { hm[RS.id] += a.counts.HM || 0; hm.v310 += b.counts.HM || 0; slots += size; }
      }
    }
    for (const size of [9, 13]) for (const via of ["mix", "squad"]) {
      const a = via === "mix" ? W.mixCounts(RS, size, "random", sd, t) : W.squadCounts(RS, size, "random", sd, t);
      // Full: at the cap, or (riders at 1.5 UC, Brief 055) under it with no unit that still fits.
      { const k = SQ.check(RS, size, a, "random"); if (!(k.status === "ok" || (k.status === "short" && !k.room))) illegal++; }
      if (SQ.footCount(RS, a) < 1) noFoot++;
      if (a.counts.HC || a.counts.LC) riders913++;
    }
  }
  ok(riders57 === 0, `0.3 ${RS.id}: no rider in any 5v5 or 7v7 draw (${riders57} of 3,200)`);
  ok(diffs57 === 0, `0.3 ${RS.id}: every 5v5 and 7v7 draw is v3.10's draw for the same seed (${diffs57} differ)`);
  console.log(`  0.3 Random squad rule, Heavy Melee share at 5v5 and 7v7: ${RS.id} ${(100 * hm[RS.id] / slots).toFixed(1)}%, v3.10 ${(100 * hm.v310 / slots).toFixed(1)}% (${slots} slots)`);
  ok(hm[RS.id] === hm.v310, "0.3 Heavy Melee share equal to v3.10's");
  ok(illegal === 0 && noFoot === 0, `0.3 ${RS.id}: every 9v9 and 13v13 draw legal and full, with a foot unit (${illegal} illegal, ${noFoot} without a foot unit)`);
  ok(riders913 > 0, `0.3 ${RS.id}: riders are drawn at 9v9 and 13v13 (${riders913} of 3,200 draws)`);

  // ---- 0.5: the keeper is never a mounted unit, for every brain, in every lineup of the brief ----
  const lineups = { "default 9": [9, RS.lineups[9]], "default 13": [13, RS.lineups[13]], "Cavalry-heavy 9": [9, HEAVY9] };
  for (const size of [9, 13]) {
    const c = SQ.cavalryCounts(RS, size, null); lineups[`Cavalry only ${size}`] = [size, Object.keys(c.counts).flatMap((k) => Array(c.counts[k]).fill(k))];
    for (let i = 0; i < 5; i++) { const d = W.squadCounts(RS, size, "random", "K" + i, "N"); lineups[`Random ${size} #${i}`] = [size, Object.keys(d.counts).flatMap((k) => Array(d.counts[k]).fill(k))]; }
  }
  let checked = 0, bad5 = [];
  for (const id of Object.keys(BR.DEFAULT_BRAINS)) {
    const B = BR.DEFAULT_BRAINS[id];
    for (const name of Object.keys(lineups)) {
      const [size, codes] = lineups[name], L = W.toLineup(RS, { keeper: null, counts: counts(codes) });
      const st = E.newMatch(RS, { first: "N", lineups: { N: L, S: L }, size });
      const rnd = rng(`keeper:${id}:${name}`, 0);
      for (const t of ["N", "S"]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, B, rnd) });
      for (const t of ["N", "S"]) {
        const k = Bot.keeperOf(st, t, B), onFlag = E.alive(st).find((u) => u.team === t && u.hex === E.fieldOf(st).FLAG[t]);
        if (!k || isRider(st, k)) bad5.push(`${id} ${name}: keeper ${k ? k.card : "none"}`);
        if (onFlag && isRider(st, onFlag)) bad5.push(`${id} ${name}: deployed ${onFlag.card} on its flag`);
        checked++;
      }
    }
  }
  ok(!bad5.length, `0.5 ${RS.id}: no brain keeps or deploys a rider on its flag (${checked} side set-ups; ${bad5.slice(0, 3).join("; ")})`);
  { // no foot unit at all (bypassing the squad check): no keeper, and nobody deploys on the flag
    const L = W.toLineup(RS, { keeper: null, counts: { HC: 2, LC: 2 } });
    const st = E.newMatch(RS, { first: "N", lineups: { N: L, S: L }, size: 9 });
    for (const t of ["N", "S"]) E.act(st, { type: "deploy", team: t, placements: Bot.deploy(st, t, BR.DEFAULT_BRAINS.brain11, rng("nofoot", 0)) });
    ok(Bot.keeperOf(st, "N") === null && Bot.keeperOf(st, "S", BR.DEFAULT_BRAINS.brain11) === null, "0.5 with no foot unit there is no keeper");
    ok(!E.alive(st).some((u) => u.hex === E.fieldOf(st).FLAG[u.team]), "0.5 with no foot unit no rider is deployed on the flag");
  }
}

// ---- 0.5 / 0.7: the brain setting ----
ok(BR.DEFAULT_BRAINS.brain11.cav && BR.DEFAULT_BRAINS.brain11.cav.keeperPick === 0, "0.5 Brain 11 has keeperPick, starting at 0 (the toughest foot unit)");
ok(!!BR.BRAIN_LABELS["cav.keeperPick"], "0.5 keeperPick has a label on the Opponent screen");
ok(W.GROUPS.includes("cav") && Bot.GROUPS9.includes("cav"), "0.7 watch.js and bot.js know the cav group");
ok(require("fs").readFileSync(path.join(__dirname, "..", "..", "sims", "brainhash.js"), "utf8").includes('"settings", "cav"'), "0.7 sims/brainhash.js knows the cav group");
ok(W.brainFromSpec("brain11:keeperPick=0").brain.cav.keeperPick === 0, "0.7 a spec sets keeperPick");
ok(/no setting keeperPick/.test(W.problem({ seed: "X", rules: "v3.10", format: "std7", n: "brain5:keeperPick=0", s: "brain11" }) || ""), "0.7 a brain without the cav group refuses keeperPick");
{ const spec = { seed: seed(), rules: TEST.id, format: "s9", n: "brain11:keeperPick=0", s: "brain11", first: "N", mixN: "default", mixS: "default" };
  ok(/n=brain11%3AkeeperPick%3D0/.test(W.toQuery(spec)), "0.7 the link carries the setting");
  replays(spec, "test-cav 9v9 brain11:keeperPick=0 (0.7)"); }
{ // the keeper pick never moves an older preset: Brain 11 with and without the setting, set-up and play identical at 7v7
  const a = W.setupMatch({ seed: "ABCD-EFGH-JKLM", rules: "v3.10", format: "std7", n: "brain11", s: "brain11:keeperPick=0" });
  ok(same(a.brains.N, a.brains.S), "0.7 brain11 and brain11:keeperPick=0 are the same brain"); }

// ---- 0.2: sim-only games replay ----
{
  const spec = { seed: seed(), v: "v9.99.99", rules: "v3.10", format: "std7", n: "brain11", s: "brain11", first: "S", mixN: "mixed", mixS: "mixed",
    off: ["flagBlocksLine", "spearOnArrival"], set: { "specials.arrowStorm.mult": 2, "game.minDamage": 1 } };
  const q = W.toQuery(spec), back = W.fromQuery(q);
  ok(/off=flagBlocksLine\.spearOnArrival/.test(q) && /set=specials\.arrowStorm\.mult%3A2%2Cgame\.minDamage%3A1/.test(q), `0.2 the link carries switches off and numbers set (${q})`);
  ok(!W.problem(back), `0.2 the board accepts it (${W.problem(back)})`);
  const rs = W.setupMatch(back).rs;
  ok(rs.switches.flagBlocksLine === false && rs.switches.spearOnArrival === false && rs.specials.arrowStorm.mult === 2 && rs.game.minDamage === 1, "0.2 the link's game plays the changed rules");
  ok(V310.switches.flagBlocksLine === true && V310.specials.arrowStorm.mult === 1.5, "0.2 the preset itself is untouched");
  // The old way (play.js before Brief 012): the preset copy with the changes, passed straight to playOut.
  const old = E.clone(V310); old.switches.flagBlocksLine = false; old.switches.spearOnArrival = false; old.specials.arrowStorm.mult = 2; old.game.minDamage = 1;
  ok(same(rs, old), "0.2 the link's rule set is the copy the lab used to play");
  if (FULL > 0) { const a = W.playOut(Object.assign({}, spec, { off: [], set: {} }), { rs: old }), b = W.playOut(back); ok(W.actionsHash(a.st.actions) === W.actionsHash(b.st.actions) && same(a.st.result, b.st.result), "0.2 the link plays the lab's sim-only game"); }
  ok(/has no switch flagBlocksLinee/.test(W.problem(Object.assign({}, spec, { off: ["flagBlocksLinee"] })) || ""), "0.2 a switch the rule set doesn't have is refused");
  ok(/has no specials\.arrowStorm\.mul/.test(W.problem(Object.assign({}, spec, { set: { "specials.arrowStorm.mul": 2 } })) || ""), "0.2 a number the rule set doesn't have is refused");
  ok(/doesn't know \(zz\)/.test(W.problem(W.fromQuery(q + "&zz=1")) || ""), "0.2 a link field the board doesn't know is refused, and named");
  ok(!W.problem(W.fromQuery(q + "&fast=1")), "0.2 the board check's fast=1 is still accepted");
  // An older link (no new fields) reads exactly as before.
  const oldLink = "?watch=ABCD-EFGH-JKLM&v=v3.20.00&rules=v3.10&format=std7&n=brain10&s=brain10&mixn=mixed&mixs=mixed&first=N";
  ok(W.toQuery(W.fromQuery(oldLink)) === oldLink, "0.2 an older link round-trips unchanged");
}

console.log(`${n} checks, ${fails} failed (${FULL} full game${FULL === 1 ? "" : "s"} per replay check budget: ${FULL - fullLeft} played)`);
process.exit(fails ? 1 : 0);
