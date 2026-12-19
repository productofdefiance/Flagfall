// @test job=slow quick=200 release=2000 night=2000
// Brief 060 fuzz check (v3.15, the Breakaway weave): on random crowded positions (both default lineups of the 9v9 or
// 13v13 format dealt into the middle of the field, some braced, deals from tests/rng.js), (1) every Breakaway the board
// offers is one the engine accepts, and (2) every Breakaway the engine accepts can be built from the taps the board
// offers. The board's tap rules are copied here from board/app/ride.js (rideTap, breakPreview): an enemy tap is taken
// when the engine plans a ride striking it after the taps so far (the strike before it becoming a hit on the way); an
// empty hex when some strike is still legal after it; and (Brief 060) an enemy that can't be the strike yet, as a hit on
// the way, when some strike is still legal after it. Then a few positions check the plan's route rule (the quick
// path, used when nothing on the way can hurt the rider, picks the same ride as ranking every candidate would).
// node tests/test_weave_fuzz.js [positions, default 200]
const E = require("../engine.js"), rng = require("./rng.js");
const { PRESETS } = require("../data.js");
const RS = PRESETS.find((p) => p.id === "v3.15");
const N = process.argv[2] === undefined ? 200 : +process.argv[2];
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; if (fails <= 20) console.log("FAIL:", m); } };

/** A crowded position: both sides' default lineups dealt into the rows around the centre, ~30% braced, the first Light
    Cavalry of the side to move charged with its full Stamina. */
function position(k) {
  const r = rng("weave-fuzz", k), size = k % 2 ? 13 : 9;
  const codes = RS.lineups[size], cnt = {}, line = codes.map((c) => { cnt[c] = (cnt[c] || 0) + 1; return { id: cnt[c] === 1 ? c : c + cnt[c], card: c }; });
  const st = E.newMatch(RS, { first: "N", size, lineups: { N: line, S: line } });
  for (const team of ["N", "S"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    E.act(st, { type: "deploy", team, placements: p });
  }
  const G = E.fieldOf(st), c = G.centre;
  const band = G.CELLS.filter((h) => G.dist(h, c) <= (size === 9 ? 3 : 4) && !G.onFlag(h));
  for (let i = band.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [band[i], band[j]] = [band[j], band[i]]; }
  st.units.forEach((u, i) => { u.hex = band[i]; u.braced = r() < 0.3; u.sp = "used"; u.done = false; u.moved = 0; u.stam = E.card(st, u).stamina !== undefined ? E.card(st, u).stamina : st.rs.game.stamina; });
  const team = r() < 0.5 ? "N" : "S", lc = st.units.find((u) => u.team === team && E.card(st, u).special === "breakaway");
  for (const u of st.units) if (u.team === team) u.braced = false;
  lc.sp = "charged"; st.toMove = team; st.cmd = E.commandFor(st, team, "full");
  return { st, lc, r };
}
const legal = (st, u, taps, t) => { const p = E.breakawayPlan(st, u, taps, t); return !p.why && !p.removed; };
/** The board's state after a tap sequence: { taps, strike } (ride.js setRideSeq). */
const boardState = (seq) => { const last = seq[seq.length - 1], strike = last && last.uid && !last.way ? last.uid : null; return { strike, taps: (strike ? seq.slice(0, -1) : seq).map((x) => x.hex) }; };
/** rideTap on an enemy: "strike" (breakPreview: the strike so far becomes a hit on the way), "way" (it can't be the
    strike yet but a strike is legal after it: tapped to be hit on the way), or false. */
function boardEnemy(st, u, seq, t) {
  const b = boardState(seq);
  if (b.strike === t.uid) return "strike";
  const s0 = b.strike && E.unitByUid(st, b.strike), taps = s0 ? b.taps.concat([s0.hex]) : b.taps;
  if (taps.includes(t.hex)) return false;
  if (legal(st, u, taps, t)) return "strike";
  const t2 = taps.concat([t.hex]);
  return !seq.some((x) => x.hex === t.hex) && E.alive(st).some((x) => x.team !== u.team && !t2.includes(x.hex) && legal(st, u, t2, x)) ? "way" : false;
}
/** rideTap on an empty hex: taken when some strike is still legal after it. */
function boardEmpty(st, u, seq, hex) {
  const taps = seq.map((x) => x.hex).concat([hex]);
  return E.alive(st).some((t) => t.team !== u.team && !taps.includes(t.hex) && legal(st, u, taps, t));
}

let offered = 0, accepted = 0, built = 0;
for (let k = 0; k < N; k++) {
  const { st, lc, r } = position(k), G = E.fieldOf(st), foes = E.alive(st).filter((e) => e.team !== lc.team);
  const pick = (a) => a[Math.floor(r() * a.length)];
  // (1) Random tap sequences, as a player taps: each one the board takes, then confirm with the strike
  for (let s = 0; s < 3; s++) {
    const seq = [];
    for (let i = 0; i < 5; i++) {
      const reach = E.breakawayReach(st, lc, boardState(seq).strike ? boardState(seq).taps.concat([E.unitByUid(st, boardState(seq).strike).hex]) : boardState(seq).taps);
      const empties = G.CELLS.filter((h) => !E.alive(st).some((x) => x.hex === h) && !G.onFlag(h) && G.dist(h, lc.hex) <= 6);
      const tryEnemy = r() < 0.6;
      if (tryEnemy) { const t = pick(foes), how = boardEnemy(st, lc, seq, t); if (how && boardState(seq).strike !== t.uid) seq.push(how === "way" ? { hex: t.hex, uid: t.uid, way: true } : { hex: t.hex, uid: t.uid }); }
      else { const h = pick(reach.filter((x) => empties.includes(x)).concat(pick(empties) ? [pick(empties)] : [])); if (h && boardEmpty(st, lc, seq, h)) seq.push({ hex: h, uid: null }); }
    }
    const b = boardState(seq);
    if (!b.strike) continue;
    offered++;
    const s2 = JSON.parse(JSON.stringify(st)), res = E.act(s2, { type: "special", uid: lc.uid, target: b.strike, taps: b.taps }, () => E.normalDie(s2));
    ok(res.ok, `position ${k}: the board offers taps ${b.taps.join(",")} then ${b.strike}, the engine refuses: ${res.error}`);
  }
  // (2) Random rides the engine accepts: can the board build each one, tap by tap?
  for (let s = 0; s < 4; s++) {
    const t = pick(foes), others = foes.filter((x) => x !== t), taps = [];
    const m = Math.floor(r() * 3);
    for (let i = 0; i < m; i++) { const x = pick(others); if (!taps.includes(x.hex)) taps.push(x.hex); }
    if (!legal(st, lc, taps, t)) continue;
    accepted++;
    const seq = []; let fine = true, at = "";
    for (const h of taps) {
      const x = E.alive(st).find((y) => y.hex === h);
      if (x) { const how = boardEnemy(st, lc, seq, x); if (!how) { fine = false; at = x.uid; break; } seq.push(how === "way" ? { hex: h, uid: x.uid, way: true } : { hex: h, uid: x.uid }); }
      else { if (!boardEmpty(st, lc, seq, h)) { fine = false; at = h; break; } seq.push({ hex: h, uid: null }); }
    }
    if (fine && boardEnemy(st, lc, seq, t) !== "strike") { fine = false; at = t.uid; }
    if (fine) built++;
    // the quick route rule picks the same ride as ranking every candidate
    const q = E.breakawayPlan(st, lc, taps, t), f = E.breakawayPlan(st, lc, taps, t, { full: true });
    ok(!f.why && q.path.join(">") === f.path.join(">") && JSON.stringify(q.hitPlan) === JSON.stringify(f.hitPlan), `position ${k}: the quick route rule and the full ranking agree (${q.path.join(">")} / ${f.why || f.path.join(">")})`);
    ok(fine, `position ${k}: the engine accepts ${taps.join(",") || "no taps"} then ${t.uid}, but the board refuses the tap on ${at}`);
  }
}
console.log(`${N} positions: ${offered} board-built Breakaways fired, ${accepted} engine-accepted rides, ${built} of them built tap by tap.`);
console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} weave fuzz checks passed.`);
process.exit(fails ? 1 : 0);
