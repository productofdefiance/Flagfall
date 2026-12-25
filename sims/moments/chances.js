// What an attack or a special would do, asked of the engine (Brief 065): every roll is tried on a copy of the state.
// No damage formula lives here. The checks in checks/ read their chances from this file.
"use strict";
const { E } = require("./core.js");
const EPS = 1e-9;

/** Every total a roll can give, with its chance: 2 to 12 (two dice) or 1 to 6. */
function rolls(st) {
  if (!(st.rs.switches && st.rs.switches.dice2d6)) return [1, 2, 3, 4, 5, 6].map((d) => [d, 1 / 6]);
  return [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((d) => [d, (6 - Math.abs(d - 7)) / 36]);
}
/** A copy of `st` after `actions` (dice: `die`), or null if the engine refuses one. */
function after(st, actions, die) {
  const s = E.cloneLite(st);
  try { for (const a of actions) E.apply(s, a, () => die); } catch (e) { if (!e.illegal) throw e; return null; }
  return s;
}
const gone = (s, uid) => { const t = E.unitByUid(s, uid); return !t || t.hp <= 0; };
/** The chance (0 to 1) that `actions` remove unit `uid`: every roll of the last action tried. `only`: just this roll. */
function removeChance(st, actions, uid, only) {
  const last = actions[actions.length - 1], s0 = actions.length > 1 ? after(st, actions.slice(0, -1), 0) : st;
  if (!s0 || s0.phase !== "play") return 0;
  if (last.type === "special" || only) { const s = after(s0, [last], only || 0); return s && gone(s, uid) ? 1 : 0; }
  let p = 0;
  for (const [die, q] of rolls(s0)) { const s = after(s0, [last], die); if (!s) return 0; if (gone(s, uid)) p += q; }
  return p > 1 - 1e-6 ? 1 : p;
}

/** Can `u` still attack or fire this side-turn? */
const canStrike = (u) => u.hp > 0 && !u.done && !u.attackedThis && u.sp !== "warm";
/** The hexes `u` can strike from with the strike's cost kept back: where it stands, then each legal move, cheapest
    first: [{ hex, cost }]. */
function strikeHexes(st, u) {
  const keep = Math.min(u.stam, st.cmd) - st.rs.game.attackCost + EPS;
  if (keep < 0) return [];
  return [{ hex: u.hex, cost: 0 }].concat(Object.entries(E.reachMap(st, u)).filter(([h, m]) => h !== u.hex && m.cost <= keep).map(([hex, m]) => ({ hex, cost: m.cost })).sort((a, b) => a.cost - b.cost));
}
/** The most a normal attack of `u` on `t` could do from anywhere, on the highest roll (a quick no). */
function mostDamage(st, u, t) {
  const g = st.rs.game, G = E.fieldOf(st), friends = E.alive(st).filter((f) => f.team === u.team && f !== u && G.dist(f.hex, t.hex) === 1).length;
  return E.applyDie(st, E.card(st, u).str + g.supportBonus * friends, E.dieCases(st).slice(-1)[0][0], 0);
}

/** The best way for `u` alone to remove `t` now: at most one move, then an attack or its charged special.
    opt.min: the lowest chance that counts. opt.average: judge a normal attack on the average roll only.
    opt.hexes: strikeHexes(st, u), when the caller already has them.
    Returns { chance, actions, from, cost, special } or null. Not tried: two moves, a swap first, a Charge after a move,
    a Breakaway's hits on the way. */
function bestRemoval(st, u, t, opt) {
  if (!canStrike(u)) return null;
  const G = E.fieldOf(st), need = E.effHp(st, t), charged = u.sp === "charged";
  const normal = mostDamage(st, u, t) >= need - EPS;
  if (!normal && !charged) return null;
  const hexes = opt.hexes || strikeHexes(st, u), avg = opt.average ? E.normalDie(st) : null, cands = [];
  const s = E.cloneLite(st), su = E.unitByUid(s, u.uid), ts = E.unitByUid(s, t.uid);
  const kind = charged ? E.specialOf(st, u) : null, ride = kind === "charge" || kind === "breakaway";
  const move = (h) => (h === u.hex ? [] : [{ type: "move", uid: u.uid, to: h }]);
  for (const { hex, cost } of hexes) {
    su.hex = hex;
    if (normal && E.canAttackFrom(s, su, hex, ts)) {
      // The engine's own value from there sorts the candidates; the chance itself is then rolled out below.
      const b = E.breakdown(s, su, ts, hex);
      const p = avg ? (E.applyDie(s, b.value, avg, b.dodge) >= need - EPS ? 1 : 0) : E.dieCases(s).reduce((a, [d, q]) => a + (E.applyDie(s, b.value, d, b.dodge) >= need - EPS ? q : 0), 0);
      if (p >= opt.min - 1e-6 && p > 0) cands.push({ guess: p, cost, from: hex, special: null, actions: move(hex).concat([{ type: "attack", uid: u.uid, target: t.uid }]) });
    }
    if (kind && !ride) {
      const aims = E.alive(s).filter((x) => x.team !== u.team && G.dist(hex, x.hex) <= G.dist(hex, ts.hex) + 2 && E.specialCanTarget(s, su, x)).map((x) => [x, { target: x.uid }])
        .concat(E.arcCentres(s, su).map((h) => [h, { centre: h }]));
      for (const [aim, how] of aims) if (E.specialHits(s, su, aim).some((h) => h.uid === t.uid && h.kills)) cands.push({ guess: 1, cost, from: hex, special: kind, actions: move(hex).concat([Object.assign({ type: "special", uid: u.uid }, how)]) });
    }
  }
  su.hex = u.hex;
  if (ride && !E.fireBlock(st, u)) {
    const ways = kind === "charge" ? E.chargeRides(st, u).filter((r) => r.targets.some((x) => x.target === t.uid)).map((r) => ({ from: r.from, ride: r })) : [{ taps: [] }];
    for (const w of ways) {
      const p = E.ridePreview(st, u, t, w);
      if (p && p.strike.kills) cands.push({ guess: 1, cost: p.cost, from: p.from, special: kind, actions: [Object.assign({ type: "special", uid: u.uid, target: t.uid }, kind === "charge" ? { from: w.from } : { taps: [] })] });
    }
  }
  cands.sort((a, b) => (b.guess - a.guess) || (a.cost - b.cost));
  let best = null;
  for (const c of cands) {
    if (best && best.chance >= c.guess - 1e-6) break;
    const chance = removeChance(st, c.actions, t.uid, avg);
    if (chance >= opt.min - 1e-6 && (!best || chance > best.chance + 1e-6)) best = { chance, actions: c.actions, from: c.from, cost: c.cost, special: c.special };
  }
  return best;
}
/** Could `u` attack or fire at `t` now, from where it stands or after one legal move? */
function canReach(st, u, t) {
  if (!canStrike(u)) return false;
  const s = E.cloneLite(st), su = E.unitByUid(s, u.uid), ts = E.unitByUid(s, t.uid);
  return strikeHexes(st, u).some(({ hex }) => { su.hex = hex; return E.canAttackFrom(s, su, hex, ts); });
}

/** A side's total: every unit's HP and its flag's (a held flag shares its holder's pool, so the sum is always right). */
const sideTotal = (st, team) => st.units.reduce((a, u) => a + (u.team === team ? Math.max(u.hp, 0) : 0), 0) + Math.max(0, E.flagLeft(st, team));

module.exports = { rolls, after, removeChance, bestRemoval, strikeHexes, canStrike, canReach, sideTotal, EPS };
