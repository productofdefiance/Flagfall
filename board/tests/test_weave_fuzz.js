// @test job=slow quick=200 release=2000 night=2000
// The Breakaway weave's fuzz check (Briefs 060 and 071; v3.15 and v3.17): random crowded positions (both default lineups
// of the 9v9 or 13v13 format dealt into the middle of the field, some braced, deals from tests/rng.js), tapped through the
// board's own code (app/ride.js, loaded here with stand-ins for the screen), so the tap rules are never a copy.
// 1. Random tap sequences: every Breakaway the board offers is one the engine accepts; its rings are exactly the enemies
//    a tap turns into a ride; Undo gives back the ride before.
// 2. Every Breakaway the engine accepts can be tapped in its own order, and is then the very ride given.
// 3. Any order (Brief 071): every group of two enemies that some order can hit gives a ride tapped either way; for groups
//    of three, how many tap orders get stuck is reported, and one may be only where the first enemy needs two more
//    targets before it is legal. Which ride is found is checked against the brief's preference, worked out here.
// 4. The plan's route rule: the quick path picks the same ride as ranking every candidate would.
// It prints the slowest tap (the rings after it included). Before Brief 071: node tests/test_weave_fuzz.js 40 <old board>.
// node tests/test_weave_fuzz.js [positions, default 200, or a range as 200-400] [board folder, default this one]
const path = require("path"), DIR = path.resolve(process.argv[3] || path.join(__dirname, ".."));
const E = require(path.join(DIR, "engine.js")), rng = require("./rng.js");
const { PRESETS } = require(path.join(DIR, "data.js"));
const SETS = ["v3.15", "v3.17"].map((id) => PRESETS.find((p) => p.id === id));
const [FROM, TO] = /-/.test(process.argv[2] || "") ? process.argv[2].split("-").map(Number) : [0, +(process.argv[2] || 200)], N = TO - FROM;
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; if (fails <= 20) console.log("FAIL:", m); } };

/** A crowded position: both sides' default lineups dealt into the rows around the centre, ~30% braced, the first Light
    Cavalry of the side to move charged with its full Stamina. */
function position(k) {
  const RS = SETS[(k >> 1) % 2], r = rng("weave-fuzz", k), size = k % 2 ? 13 : 9;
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
/** The engine's own answer, kept for the position being checked (this check asks the same question many times). */
let asked = new Map(), askedOf = null;
function legal(st, u, taps, t) {
  if (askedOf !== st) { asked = new Map(); askedOf = st; }
  const key = taps.join(".") + ">" + t.uid;
  if (!asked.has(key)) { const p = E.breakawayPlan(st, u, taps, t); asked.set(key, !p.why && !p.removed); }
  return asked.get(key);
}

// ---- The board's own tap code, with the screen stood in for ----
const App = { ui: {}, st: null }, screen = { pill: null };
global.window = { GGApp: {
  E, App, UI: require(path.join(DIR, "ui.js")), esc: String, fmt: E.fmt, Store: { local: () => null },
  R: 1, pos: () => [0, 0], hexPts: () => "", tr: 1, selOptions: () => null, badge: () => "", routeLine: () => "", keyNote: () => {}, revealAbove: () => {},
  render: () => {}, reasonPill: (t) => { screen.pill = t; }, specialSheet: (target) => ({ kind: "special", target })
} };
require(path.join(DIR, "app/ride.js"));
const B = global.window.GGApp;
let slowest = 0, slowAt = "", taps = 0, tapMs = 0;
const arm = (st, lc) => { App.st = st; App.ui = { sel: lc.uid, armed: "special", ride: null, sheet: null }; };
/** Tap a hex; with `draw`, work out what the screen shows after it too (rings, reach), and time the lot. True when the tap was taken. */
function tap(st, lc, hex, where, draw) {
  const o = { special: { targets: [] } }, here = E.alive(st).find((x) => x.hex === hex), before = B.rideNow().seq.length;
  screen.pill = null;
  const t0 = process.hrtime.bigint();
  B.rideTap(st, lc, o, hex, here);
  if (!draw) return B.rideNow().seq.length > before;
  B.spTargets(st, lc, o); if (B.breakReach) B.breakReach(st, lc, B.rideNow());
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  taps++; tapMs += ms; if (ms > slowest) { slowest = ms; slowAt = where; }
  return B.rideNow().seq.length > before;
}
const now = () => { const r = B.rideNow(); return { taps: r.taps.slice(), strike: r.strike }; };
/** Tap a group of hexes from scratch: the ride found ({ taps, strike }), or null when a tap was refused. */
function tapAll(st, lc, hexes, where, draw) { arm(st, lc); for (const h of hexes) if (!tap(st, lc, h, where, draw)) return null; return now(); }
const perms = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x) => perms(xs.filter((y) => y !== x)).map((p) => [x].concat(p))));
/** The ride the brief asks for when only targets are tapped, by trying every order here: the order tapped; the last
    target tapped still the strike; another as the strike, the most recently tapped; within each, the fewest swaps. */
function wanted(st, lc, ts) {
  const inv = (p) => { let n = 0; p.forEach((x, i) => p.slice(i + 1).forEach((y) => { if (ts.indexOf(x) > ts.indexOf(y)) n++; })); return n; };
  const good = perms(ts).filter((p) => legal(st, lc, p.slice(0, -1).map((x) => x.hex), p[p.length - 1]));
  good.sort((p, q) => (ts.indexOf(q[q.length - 1]) - ts.indexOf(p[p.length - 1])) || (inv(p) - inv(q)));
  return good.length ? { taps: good[0].slice(0, -1).map((x) => x.hex), strike: good[0][good[0].length - 1].uid } : null;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

let offered = 0, accepted = 0, built = 0;
const pairs = { groups: 0, orders: 0, asTapped: 0, ok: 0 }, threes = { groups: 0, orders: 0, asTapped: 0, swapped: 0, other: 0, stuck: 0 };
for (let k = FROM; k < TO; k++) {
  const { st, lc, r } = position(k), G = E.fieldOf(st), foes = E.alive(st).filter((e) => e.team !== lc.team), where = `position ${k}`;
  const pick = (a) => a[Math.floor(r() * a.length)];
  // (1) Random tap sequences, as a player taps: each one the board takes, then confirm with the strike
  for (let s = 0; s < 3; s++) {
    arm(st, lc);
    for (let i = 0; i < 5; i++) {
      const empties = G.CELLS.filter((h) => !E.alive(st).some((x) => x.hex === h) && !G.onFlag(h) && G.dist(h, lc.hex) <= 6);
      const h = r() < 0.6 ? pick(foes).hex : pick(empties);
      const b0 = now(), seq0 = B.rideNow().seq.map((x) => x.hex), foe = foes.find((x) => x.hex === h);
      const ringed = B.breakReach && foe && seq0.length ? B.spTargets(st, lc, { special: { targets: [] } }).some((x) => x.target === foe.uid) : null;
      const took = tap(st, lc, h, where, true), b1 = now();
      if (took && ringed !== null) ok(ringed === !!b1.strike, `${where}: after ${seq0.join(",")}, ${foe.uid} is ${ringed ? "" : "not "}ringed but its tap gives ${b1.strike ? "a" : "no"} ride`);
      if (!took && ringed && foe.uid !== b0.strike) ok(false, `${where}: after ${seq0.join(",")}, ${foe.uid} is ringed but its tap is refused`);
      if (took && r() < 0.3) { B.setRideSeq(B.rideNow(), B.rideNow().seq.slice(0, -1)); ok(same(now(), b0), `${where}: Undo after ${seq0.concat([h]).join(",")} gives back the ride before`); }
    }
    const b = now();
    if (!b.strike) continue;
    offered++;
    const s2 = JSON.parse(JSON.stringify(st)), res = E.act(s2, { type: "special", uid: lc.uid, target: b.strike, taps: b.taps }, () => E.normalDie(s2));
    ok(res.ok, `${where}: the board offers taps ${b.taps.join(",")} then ${b.strike}, the engine refuses: ${res.error}`);
  }
  // (2) Random rides the engine accepts, enemies and empty hexes: tapped in their own order, the board gives that ride
  for (let s = 0; s < 6; s++) {
    const t = pick(foes), others = foes.filter((x) => x !== t), empties = G.CELLS.filter((h) => !E.alive(st).some((x) => x.hex === h) && !G.onFlag(h) && G.dist(h, lc.hex) <= 3), on = [];
    const m = Math.floor(r() * 3);
    for (let i = 0; i < m; i++) { const h = s > 3 && r() < 0.5 && empties.length ? pick(empties) : pick(others).hex; if (!on.includes(h)) on.push(h); }
    if (!legal(st, lc, on, t)) continue;
    accepted++;
    const got = tapAll(st, lc, on.concat([t.hex]), where);
    if (got) built++;
    ok(same(got, { taps: on, strike: t.uid }), `${where}: the engine accepts ${on.join(",") || "no taps"} then ${t.uid}; tapped in that order the board gives ${JSON.stringify(got)}`);
    const q = E.breakawayPlan(st, lc, on, t), f = E.breakawayPlan(st, lc, on, t, { full: true });
    ok(!f.why && q.path.join(">") === f.path.join(">") && JSON.stringify(q.hitPlan) === JSON.stringify(f.hitPlan), `${where}: the quick route rule and the full ranking agree (${q.path.join(">")} / ${f.why || f.path.join(">")})`);
  }
  // (3) Any order: groups of two and three enemies near the rider
  const near = foes.filter((x) => G.dist(x.hex, lc.hex) <= 5 && !G.onFlag(x.hex));
  for (let g = 0; g < 5 && near.length >= 3; g++) {
    const group = [], size = g < 3 ? 2 : 3;
    while (group.length < size) { const x = pick(near); if (!group.includes(x)) group.push(x); }
    if (!wanted(st, lc, group)) continue;
    const c = size === 2 ? pairs : threes;
    c.groups++;
    tapAll(st, lc, group.map((x) => x.hex), where, true);   // once with the rings drawn, for the time a tap takes
    for (const ts of perms(group)) {
      c.orders++;
      const asTapped = legal(st, lc, ts.slice(0, -1).map((x) => x.hex), ts[size - 1]), got = tapAll(st, lc, ts.map((x) => x.hex), where), want = wanted(st, lc, ts);
      const names = ts.map((x) => x.uid).join(", ");
      if (asTapped) c.asTapped++;
      if (got) {
        ok(same(got, want), `${where}: ${names} tapped: the ride should be ${JSON.stringify(want)}, not ${JSON.stringify(got)}`);
        if (size === 2) c.ok++; else if (!asTapped) c[got.strike === ts[2].uid ? "swapped" : "other"]++;
      } else if (size === 2) ok(false, `${where}: ${names} can be hit in some order, but the board refuses them in this one`);
      else {
        c.stuck++;
        // allowed only when the first enemy is no ride alone nor with any one more target
        const lone = legal(st, lc, [], ts[0]) || foes.some((x) => x !== ts[0] && wanted(st, lc, [ts[0], x]));
        ok(!lone, `${where}: ${names} can be hit in some order; the tap order got stuck though the first enemy is legal`);
      }
    }
  }
}
const pc = (a, b) => (b ? Math.round((100 * a) / b) : 0) + "%";
console.log(`${N} positions: ${offered} board-built Breakaways fired, ${accepted} engine-accepted rides, ${built} of them built tap by tap.`);
console.log(`Two targets: ${pairs.groups} groups, ${pairs.orders} tap orders: ${pc(pairs.asTapped, pairs.orders)} work as tapped, ${pc(pairs.ok, pairs.orders)} give a ride.`);
console.log(`Three targets: ${threes.groups} groups, ${threes.orders} tap orders: ${pc(threes.asTapped, threes.orders)} work as tapped, ${pc(threes.swapped, threes.orders)} with the same strike, ${pc(threes.other, threes.orders)} with another strike, ${threes.stuck} stuck.`);
console.log(`${taps} timed taps, ${(tapMs / taps).toFixed(1)} ms on average, the slowest ${slowest.toFixed(0)} ms (${slowAt}).`);
console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} weave fuzz checks passed.`);
process.exit(fails ? 1 : 0);
