// @test job=rules quick=yes release=yes night=yes
// Brief 069 (added by the Editor, 27 Dec): what a warm enemy rider's preview shows. enemyPreview's special range for Charge
// and Breakaway is the whole next turn's: next turn's Stamina and Command, and a move first where it helps. Display only.
// The positions are made up. The brute check plays the rider's real next turn on seeded random positions: every strike the
// engine allows, at once or after any one move, must be inside the shown range.
// node tests/test_riderange.js
const E = require("../engine.js"), { PRESETS } = require("../data.js"), rng = require("./rng.js");
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const rules = (id) => PRESETS.find((p) => p.id === id), U = (st, id) => E.unitByUid(st, id);
/** South's rider S-R, warm with `stam` Stamina left after warming up, on North's turn; `foes` are North's units. */
function setup(rs, rider, foes, place, opt) {
  const o = opt || {}, L = (x) => x.map(([id, card]) => ({ id, card }));
  const st = E.newMatch(rs, { first: "S", size: 13, lineups: { N: L(foes), S: L([["R", rider]].concat(o.friends || [])) } });
  for (const team of ["S", "N"]) {
    const z = E.deployZone(st, team).filter((h) => h !== E.fieldOf(st).FLAG[team]), p = {}; let i = 0;
    for (const u of st.units.filter((x) => x.team === team)) p[u.uid] = z[i++];
    const r = E.act(st, { type: "deploy", team, placements: p }); if (!r.ok) throw new Error(r.error);
  }
  for (const uid in place) U(st, uid).hex = place[uid];
  Object.assign(U(st, "S-R"), { sp: "warm", stam: o.stam === undefined ? 1 : o.stam });
  st.toMove = "N"; st.cmd = E.commandFor(st, "N", "full");
  return st;
}
const V = rules("v3.18"), F = E.fieldOf(setup(V, "HC", [["T", "HM"]], {}));
/** Six hexes in a straight line in mid-field, well away from both flags. */
const line = (() => {
  for (const a of F.CELLS) for (const b of F.NBRS[a]) { const l = [a, b]; while (l.length < 7) { const c = F.hexBehind(l[l.length - 2], l[l.length - 1]); if (!c || !F.CELLSET.has(c)) break; l.push(c); } if (l.length === 7 && l.every((h) => !F.onFlag(h))) return l; }
})();
ok(!!line, "a straight line of seven hexes");
const H = line, sees = (st, uid) => { const ep = E.enemyPreview(st, "S-R"); return ep.special.includes(U(st, uid).hex) && ep.canHit.includes(uid); };
/** Can the rider really strike N-T on its next turn, at once or after one move? */
const strikes = (st) => {
  const s = E.clone(st), out = new Set(), r = E.act(s, { type: "end" }); if (!r.ok || s.result) return out;
  const at = (x) => { const o = E.options(x, "S-R"); if (o && o.special && o.special.fire !== false) for (const t of o.special.targets || []) out.add(U(x, t.target).hex); return o; };
  const o = at(s); let first = new Set(out);
  for (const to in (o && o.moves) || {}) { const x = E.clone(s); if (E.act(x, { type: "move", uid: "S-R", to }).ok && !x.result && U(x, "S-R").hp > 0) at(x); }
  out.first = first; return out;
};

// 1. A warm Heavy Cavalry with 1 Stamina left, its target 5 hexes away in a straight line
{ const st = setup(V, "HC", [["T", "HM"]], { "S-R": H[0], "N-T": H[5] }), real = strikes(st);
  ok(real.first.has(H[5]), "the engine lets it Charge the target 5 away next turn");
  ok(sees(st, "N-T"), "Heavy Cavalry, 1 Stamina left: a target 5 hexes away in a straight line is shown"); }
// 2. A target it reaches only by moving first
for (const card of ["HC", "LC"]) {
  const base = setup(V, card, [["T", "HM"]], { "S-R": H[0], "N-T": H[5] });
  const h = F.CELLS.find((x) => { if (F.onFlag(x) || x === H[0]) return false; const st = setup(V, card, [["T", "HM"]], { "S-R": H[0], "N-T": x }), r = strikes(st); return r.has(x) && !r.first.has(x); });
  if (card === "HC") { ok(!!h, "a target Charge needs a step for exists"); const st = setup(V, card, [["T", "HM"]], { "S-R": H[0], "N-T": h }); ok(sees(st, "N-T"), `Heavy Cavalry: a target it must step first to Charge is shown (${H[0]} to ${h})`); }
  // the range's far edge, whatever the Stamina left after warming up
  const show = (stam) => E.enemyPreview(setup(V, card, [["T", "HM"]], { "S-R": H[0], "N-T": H[5] }, { stam }), "S-R").special.join();
  ok(show(0) === show(1) && show(1) === show(3), `${card}: the range doesn't depend on the Stamina left this turn`);
  ok(!E.enemyPreview(base, "S-R").special.includes(H[0]), `${card}: never its own hex`);
}
// 3. Light Cavalry's Breakaway with 1 Stamina left: the farthest target on the line it can really strike
{ const far = [6, 5, 4, 3].find((k) => strikes(setup(V, "LC", [["T", "HM"]], { "S-R": H[0], "N-T": H[k] })).has(H[k]));
  ok(far >= 4, `Breakaway reaches ${far} hexes`);
  ok(sees(setup(V, "LC", [["T", "HM"]], { "S-R": H[0], "N-T": H[far] }), "N-T"), `Light Cavalry, 1 Stamina left: a target ${far} hexes away is shown`); }
// 4. Nothing else moves: an unwarmed rider has no special range, and a Javelin's is as before
{ const st = setup(V, "HC", [["T", "HM"]], { "S-R": H[0], "N-T": H[5] }); U(st, "S-R").sp = "unused"; ok(E.enemyPreview(st, "S-R").special === null, "a rider that isn't warm shows no special range");
  const la = setup(V, "LA", [["T", "HM"]], { "S-R": H[0], "N-T": H[3] }); ok(E.enemyPreview(la, "S-R").special.join() === E.rangeHexes(la, "S-R", H[0], "special").join(), "Javelin: from where it stands, as before");
  const before = JSON.stringify(la); E.enemyPreview(la, "S-R"); ok(JSON.stringify(la) === before, "the preview changes nothing in the match"); }
// 5. Random positions: every strike the engine allows next turn is inside the shown range and in canHit
{ let strikesSeen = 0, stepped = 0, missed = [], tested = 0;
  const cards = Object.keys(V.cards), end = 28;
  for (const id of ["v3.11", "v3.15", "v3.16", "v3.18"]) for (const card of ["HC", "LC"]) for (let g = 0; g < end; g++) {
    const rnd = rng(`riderange-${id}-${card}`, g), pick = (a) => a[Math.floor(rnd() * a.length)], used = new Set(), spot = () => { for (;;) { const h = pick(F.CELLS); if (!used.has(h) && !F.onFlag(h)) { used.add(h); return h; } } };
    const foes = [0, 1, 2, 3, 4].map((i) => ["T" + i, pick(cards)]), friends = [["A", pick(cards)], ["B", pick(cards)]], place = {};
    for (const [k] of foes) place["N-" + k] = spot(); for (const [k] of friends) place["S-" + k] = spot(); place["S-R"] = spot();
    const st = setup(rules(id), card, foes, place, { friends, stam: pick([0, 0.5, 1, 2]) });
    for (const [k] of foes) if (rnd() < 0.4) U(st, "N-" + k).braced = true;
    const ep = E.enemyPreview(st, "S-R"), real = strikes(st); tested++;
    for (const h of real) { strikesSeen++; if (!real.first.has(h)) stepped++; const t = E.alive(st).find((x) => x.hex === h); if (!ep.special.includes(h) || !ep.canHit.includes(t.uid)) missed.push(`${id} ${card} ${g} ${h}`); }
  }
  ok(strikesSeen > 100 && stepped > 10, `the check saw enough (${tested} positions, ${strikesSeen} strikes, ${stepped} needing a move first)`);
  ok(!missed.length, `every allowed strike is shown (${strikesSeen} strikes; missed ${missed.length}: ${missed.slice(0, 5).join(", ")})`);
  console.log(`${tested} random positions: ${strikesSeen} allowed strikes, ${stepped} of them after a move first, ${missed.length} missed`); }
console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} rider range checks passed.`);
process.exit(fails ? 1 : 0);
