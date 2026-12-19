// @test job=rules quick=yes release=yes night=yes
// Rule set v3.13 checks (Brief 049, Game Laws 2.7 and 2.8): at the turn limit, more damage to the enemy flag wins and
// level on the flag is a draw (units lost no longer break a tie); the double knockout follows the same order. Plus
// F012-2-1: a plain move never ends on the unit's own hex (E.options, every rule set), while two separate moves out and
// back, an Evade back to the hex the unit began its turn on, and a Breakaway path through its own start hex stay legal.
// node tests/test_v313.js
const E = require("../engine.js"), UI = require("../ui.js");
const { PRESETS } = require("../data.js");
const V313 = PRESETS.find((p) => p.id === "v3.13"), V312 = PRESETS.find((p) => p.id === "v3.12"), V32 = PRESETS.find((p) => p.id === "v3.2");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const copy = (o) => JSON.parse(JSON.stringify(o));
const L = (a) => a.map(([id, card]) => ({ id, card }));
const U = (st, id) => E.unitByUid(st, id);
/** A position on `rs` (size 7 unless opt.size): these lineups deployed, then each unit where the test says; `first` to
    move with a full turn's Command; specials spent unless opt.keep names the unit. */
function setup(rs, lineN, lineS, place, opt) {
  opt = opt || {};
  const first = opt.first || "N", st = E.newMatch(rs, Object.assign({ first, lineups: { N: L(lineN), S: L(lineS) } }, opt.size ? { size: opt.size } : {}));
  for (const team of [first, E.foeOf(first)]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  for (const uid in place) U(st, uid).hex = place[uid];
  for (const u of st.units) if (u.sp && !(opt.keep || []).includes(u.uid)) u.sp = "used";
  st.cmd = E.commandFor(st, st.toMove, "full");
  return st;
}

// ---------------------------------------------------------------- 1. The preset
ok(V313 && PRESETS.indexOf(V313) === PRESETS.findIndex((p) => p.id === "v3.12") + 1, "v3.13 follows v3.12");   // Brief 058: what comes after it isn't this test's business
// Brief 050: v3.14 (built on v3.13) keeps it too
ok(V313.switches.limitFlagOnly === true && PRESETS.slice(0, PRESETS.indexOf(V313)).every((p) => !p.switches.limitFlagOnly), "v3.13 has limitFlagOnly and no older preset has it (newer ones built on it keep it)");
{ const a = copy(V312), b = copy(V313);
  for (const k of ["id", "name", "note"]) { delete a[k]; delete b[k]; }
  delete b.switches.limitFlagOnly;
  ok(JSON.stringify(a) === JSON.stringify(b), "v3.13 is v3.12 plus the one switch"); }

// ---------------------------------------------------------------- 2. The turn-limit order (2.7)
/** A 7v7 position at the turn limit, the second mover to end its turn: flag damage on each side and units removed. */
function atLimit(rs, poleN, poleS, removeN, removeS) {
  const line = [["HM", "HM"], ["HM2", "HM"], ["LM", "LM"], ["HR", "HR"], ["LR", "LR"], ["HA", "HA"], ["LA", "LA"]];
  const st = setup(rs, line, line, {});
  for (const id of removeN || []) U(st, "N-" + id).hp = 0;
  for (const id of removeS || []) U(st, "S-" + id).hp = 0;
  st.pole.N = poleN; st.pole.S = poleS;
  st.turn = E.turnLimit(st); st.toMove = "S"; st.cmd = E.commandFor(st, "S", "full");
  for (const u of E.alive(st)) u.done = false;
  const r = E.act(st, { type: "end" }); if (!r.ok) throw new Error(r.error);
  return st;
}
const lastText = (st) => st.log[st.log.length - 1].text;
{ // more flag damage wins, on both rule sets
  for (const rs of [V312, V313]) {
    const st = atLimit(rs, 2, 5, [], ["LR", "LA"]);   // North has done 5 to South's flag, South 2 to North's; South lost more too
    ok(st.result && st.result.winner === "N" && st.result.how === "turn limit, more pull damage", `${rs.id}: more flag damage wins at the limit (${JSON.stringify(st.result)})`);
    const st2 = atLimit(rs, 5, 2, ["LR", "LA"], []);
    ok(st2.result && st2.result.winner === "S" && st2.result.how === "turn limit, more pull damage", `${rs.id}: more flag damage wins, whoever lost more units`);
  }
  // level on the flag, North lost less: v3.12 gives it to North, v3.13 calls it a draw
  const a = atLimit(V312, 3, 3, [], ["LR", "LA"]);
  ok(a.result && a.result.winner === "N" && a.result.how === "turn limit, fewer beings lost", `v3.12 unchanged: level on the flag, fewer units lost wins (${JSON.stringify(a.result)})`);
  const b = atLimit(V313, 3, 3, [], ["LR", "LA"]);
  ok(b.result && b.result.winner === null && b.result.how === "turn limit, draw", `v3.13: level on the flag with different units lost is a draw (${JSON.stringify(b.result)})`);
  ok(lastText(b) === "Draw at the turn limit", `v3.13: the log reads "Draw at the turn limit" (${lastText(b)})`);
  ok(UI.say(b.result.how) === "Draw at the turn limit", `v3.13: the result screen's reason reads "Draw at the turn limit" (${UI.say(b.result.how)})`);
  const c = atLimit(V313, 0, 0, ["LR"], []);
  ok(c.result && c.result.winner === null, "v3.13: no flag damage at all, South lost nothing and North a unit: still a draw");
  const d = atLimit(V313, 0, 0, [], []);
  ok(d.result && d.result.winner === null && d.result.how === "turn limit, draw", "v3.13: level on everything is a draw (as before)");
  // E.tiebreak, read directly
  const s = atLimit(V313, 0, 0, [], []); s.result = null; s.phase = "play";
  U(s, "S-LR").hp = 0;
  ok(E.tiebreak(s).winner === null && E.tiebreak(s).reason === "draw", "v3.13 tiebreak(): fewer units lost is no reason");
  s.rs.switches.limitFlagOnly = false;
  ok(E.tiebreak(s).winner === "N" && E.tiebreak(s).reason === "fewer beings lost", "the same board without the switch: fewer units lost wins (v3.12's order)"); }

// ---------------------------------------------------------------- 3. The double knockout (2.8) follows the same order
// North's flag is already down when North removes South's last unit: both sides hold a win condition (as test_v32.js).
function doubleKo(rs, poleN, poleS, deadN) {
  const lineN = [["HM", "HM"]].concat(deadN ? [["LR", "LR"]] : []);
  const st = setup(rs, lineN, [["LR", "LR"]], Object.assign({ "N-HM": "E8", "S-LR": "E9" }, deadN ? { "N-LR": "A6" } : {}));
  if (deadN) U(st, "N-LR").hp = 0;
  U(st, "S-LR").hp = 1; st.pole.N = poleN; st.pole.S = poleS;
  const r = E.act(st, { type: "attack", uid: "N-HM", target: "S-LR" }, () => 7);
  if (!r.ok) throw new Error(r.error);
  return st;
}
{ const P = V313.game.poleHP;
  let st = doubleKo(V313, P, 0);
  ok(st.result && st.result.winner === "S" && st.result.how === "double knockout, more pull damage", `v3.13: a double knockout goes to more flag damage (${JSON.stringify(st.result)})`);
  st = doubleKo(V313, P, P);   // level on the flag; South lost its unit, North none
  ok(st.result && st.result.winner === null && st.result.how === "double knockout, draw", `v3.13: a double knockout level on the flag is a draw, whatever the units lost (${JSON.stringify(st.result)})`);
  ok(/^Double knockout: draw$/.test(lastText(st)), `v3.13: the log reads "Double knockout: draw" (${lastText(st)})`);
  st = doubleKo(V312, P, P);
  ok(st.result && st.result.winner === "N" && st.result.how === "double knockout, fewer beings lost", "v3.12 unchanged: level on the flag, fewer units lost wins the double knockout");
  st = doubleKo(V32, P, P);
  ok(st.result && st.result.winner === "N" && st.result.how === "double knockout, fewer beings lost", "v3.2 unchanged"); }

// ---------------------------------------------------------------- 4. F012-2-1: no plain move to the unit's own hex
// 9v9 (riders). X: a hex in the middle of the field; P next to it; Q next to P and two hexes from X.
const NINE_N = [["HC", "HC"], ["LC", "LC"], ["HM", "HM"]], NINE_S = [["HM", "HM"], ["HA", "HA"], ["HR", "HR"]];
function riderSpot(rs) {
  const st = setup(rs, NINE_N, NINE_S, {}, { size: 9 }), G = E.fieldOf(st);
  const used = new Set(st.units.map((u) => u.hex)), near = (h) => [h, ...G.NBRS[h]].some((x) => used.has(x) || G.onFlag(x) || G.GOAL.N.has(x) || G.GOAL.S.has(x));
  const mid = [...G.CELLSET].filter((h) => G.NBRS[h].length === 6 && G.NBRS[h].every((x) => G.NBRS[x].length === 6 && !near(x)) && !near(h))
    .sort((a, b) => Math.abs(G.dist(a, G.FLAG.N) - G.dist(a, G.FLAG.S)) - Math.abs(G.dist(b, G.FLAG.N) - G.dist(b, G.FLAG.S)) || (a < b ? -1 : 1));
  const X = mid[0], P = G.NBRS[X][0], Q = G.NBRS[P].find((h) => G.dist(h, X) === 2);
  return { X, P, Q, B: G.hexBehind(X, P) };
}
for (const rs of [V312, V313]) {
  const { X, P, Q } = riderSpot(rs);
  // (a) Heavy Cavalry starting in an enemy Heavy Melee's zone
  { const st = setup(rs, NINE_N, NINE_S, { "S-HM": X, "N-HC": P }, { size: 9 });
    ok(E.reachMap(st, U(st, "N-HC"))[P] !== undefined, `${rs.id}: the search still walks out and back in for HC at ${P} in S-HM's zone (the case is real)`);
    ok(!(P in E.options(st, "N-HC").moves), `${rs.id}: HC starting in an enemy zone no longer lists its own hex ${P}`);
    ok(Object.keys(E.options(st, "N-HC").moves).length > 0, `${rs.id}: ... and still lists its other moves`); }
  // (b) Light Cavalry starting beside a live spear (a braced Heavy Anti-Cavalry)
  { const st = setup(rs, NINE_N, NINE_S, { "S-HA": X, "N-LC": P }, { size: 9 });
    U(st, "S-HA").braced = true; U(st, "S-HA").spikeUsed = false;
    ok(E.reachMap(st, U(st, "N-LC"))[P] !== undefined, `${rs.id}: the search still walks out and back in for LC at ${P} beside a live spear (the case is real)`);
    ok(!(P in E.options(st, "N-LC").moves), `${rs.id}: LC starting beside a live spear no longer lists its own hex ${P}`); }
  // (c) two separate moves out and back stay legal
  { const st = setup(rs, NINE_N, NINE_S, { "S-HM": X, "N-HC": P }, { size: 9 });
    const r1 = E.act(st, { type: "move", uid: "N-HC", to: Q });
    ok(r1.ok && U(st, "N-HC").hex === Q, `${rs.id}: HC moves out of the zone to ${Q} (${r1.error || "ok"})`);
    ok(P in E.options(st, "N-HC").moves, `${rs.id}: ... then its start hex ${P} is listed as a second move`);
    const r2 = E.act(st, { type: "move", uid: "N-HC", to: P });
    ok(r2.ok && U(st, "N-HC").hex === P, `${rs.id}: ... and moving back to ${P} is legal (${r2.error || "ok"})`); }
  // (d) an Evade back to the hex the unit began its turn on
  { const { X: X2, P: P2, B: B2 } = riderSpot(rs);   // B2: the hex behind P2 from X2 (two hexes from X2)
    const st = setup(rs, NINE_N, NINE_S, { "S-HR": X2, "N-LC": B2 }, { size: 9 });
    const r1 = E.act(st, { type: "move", uid: "N-LC", to: P2 });
    const r2 = r1.ok && E.act(st, { type: "attack", uid: "N-LC", target: "S-HR" }, () => (E.normalDie(st)));
    const o = E.options(st, "N-LC");
    ok(r1.ok && r2 && r2.ok && U(st, "S-HR").hp > 0 && o.evading, `${rs.id}: LC moves ${B2}→${P2}, attacks S-HR and may evade (${(r1.error || "") + ((r2 && r2.error) || "")})`);
    ok(B2 in o.moves, `${rs.id}: the Evade lists ${B2}, the hex it began its turn on`);
    const r3 = E.act(st, { type: "move", uid: "N-LC", to: B2 });
    ok(r3.ok && U(st, "N-LC").hex === B2, `${rs.id}: ... and evading back to ${B2} is legal (${r3.error || "ok"})`); }
  // (e) a Breakaway path through its own start hex (6.17, amended 13 Dec): tap the hex behind it, ride back over its
  // start hex and strike from there
  { const st = setup(rs, NINE_N, NINE_S, { "S-HR": X, "N-LC": P }, { size: 9, keep: ["N-LC"] });
    const lc = U(st, "N-LC"); lc.sp = "charged";
    const A = E.fieldOf(st).hexBehind(X, P);   // straight on from X through P: next to P only
    const r = E.act(st, { type: "special", uid: "N-LC", target: "S-HR", taps: [A] }, () => E.normalDie(st));
    ok(r.ok, `${rs.id}: Breakaway tapping ${A} and riding back through its start hex ${P} is legal (${r.error || "ok"})`);
    ok(r.ok && U(st, "N-LC").hex === P, `${rs.id}: ... it strikes from its start hex ${P} (ended on ${U(st, "N-LC").hex})`); }
}
// Every rule set: no unit's own hex in its listed moves, on a few board positions from each preset's deployment
{ let checked = 0, listed = 0;
  for (const rs of PRESETS) {
    const line = [["HM", "HM"], ["LM", "LM"], ["LR", "LR"]];
    let st; try { st = setup(rs, line, line, {}); } catch (e) { continue; }
    for (const u of E.alive(st)) if (u.team === st.toMove) { checked++; if (u.hex in E.options(st, u.uid).moves) listed++; }
  }
  ok(checked > 0 && listed === 0, `no preset lists a unit's own hex as a move at deployment (${checked} units checked)`); }

console.log(`${n} checks, ${fails} failures`);
process.exit(fails ? 1 : 0);
