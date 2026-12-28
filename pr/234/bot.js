/* Flagfall Arena — computer opponent.
   A layer on top of the engine: it only ever asks the engine what is legal and picks one action.
   It never changes rules or state itself. How it thinks is set by a brain (brain.js, editable on the board).

   Method: for every legal action of every unit (and every move followed by its best attack or pull),
   it plays the action on a scratch copy of the match, scores the result, and picks the best.
   Dice are averaged over the rule set's cases (engine dieCases): one d6, or two d6 graded. */
(function (root) {
  "use strict";
  const E = (typeof module !== "undefined") ? require("./engine.js") : root.GGEngine;

  /** Average damage over the rule set's dice (one d6, or two graded d6), with Dodge applied after the roll. */
  function avgDamage(st, value, dodge) {
    return E.dieCases(st).reduce((s, [d, p]) => s + p * E.applyDie(st, value, d, dodge), 0);
  }

  const flagHolderRules = (st) => !!(st.rs.switches && st.rs.switches.flagHolder);
  /** A mounted unit (Cavalry): the card says so, or its icon is a Cavalry icon, not Anti-Cavalry (as squad.js reads it). */
  const isMounted = (c) => !!c && (c.mounted === true || (c.mounted !== false && /cav/i.test(c.icon || "") && !/anticav/i.test(c.icon || "")));
  /** Who plays keeper. A designated Flagkeeper if the lineup has one; under v3 flag-holder rules, the brain's keeper pick
      (Brief 012 §0.5: B.cav.keeperPick; 0, the only pick so far and the default for every brain, is the toughest foot
      unit by full HP and Armor), so the choice stays the same while the bot looks ahead. The keeper is never a mounted
      unit; with no foot unit left there is none. Rule sets without mounted cards pick exactly as before. */
  function keeperOf(st, team, B) {
    const mine = E.alive(st).filter((u) => u.team === team);
    const fk = mine.find((u) => u.fk);
    if (fk || !flagHolderRules(st)) return fk || null;
    // keeperPick 0 = the toughest foot unit. It is the only code so far: any other reads as 0 until bot styles add picks.
    let best = null, bs = -1;
    for (const u of mine) {
      const c = E.card(st, u);
      if (isMounted(c)) continue;
      const sc = u.maxHp + 4 * c.armor + (c.zone ? 3 : 0);
      if (sc > bs || (sc === bs && u.uid < best.uid)) { bs = sc; best = u; }
    }
    return best;
  }
  const isKeeper = (st, u) => { const k = keeperOf(st, u.team); return !!k && k.uid === u.uid; };

  // ---------- Coaching kit v0: shared behaviours, adjusted per unit type and class ----------
  const typeOf = (c) => (c.trait === "reach" ? "antiCav" : c.range > 1 ? "ranged" : "melee");   // cavalry joins later
  const classOf = (c) => (c.dodge || c.hexCost < 1 ? "light" : "heavy");
  /** A behaviour's value for one unit: global × type multiplier × class multiplier. Missing = the default. */
  function bval(B, st, u, key, dflt) {
    const bh = B.behaviours;
    if (!bh || bh[key] === undefined) return dflt;
    const c = E.card(st, u);
    const tm = (B.typeMult && B.typeMult[typeOf(c)] && B.typeMult[typeOf(c)][key]);
    const cm = (B.classMult && B.classMult[classOf(c)] && B.classMult[classOf(c)][key]);
    return bh[key] * (tm === undefined ? 1 : tm) * (cm === undefined ? 1 : cm);
  }

  /** Can enemy `e` reach striking distance of `hex` on its next turn (ignoring blockers and zones)?
      v3.6 (flagBlocksLine): a shot from where it stands across a flag is no threat unless it can step off that line. */
  function canThreaten(st, e, hex, reachOver) {
    const c = E.card(st, e), g = st.rs.game;
    const stam = E.nextStamina(st, e);
    // Brief 055 (candidate D): a warmed Charge (reachOver given) rides cheaper than a move; chargeSteps is null elsewhere
    const cs = reachOver ? chargeSteps(st, e, stam, E.capOf(st, e)) : null;
    const steps = cs !== null ? cs : Math.max(0, Math.min(E.capOf(st, e), Math.floor((stam - g.attackCost) / c.hexCost + 1e-9)));
    const reach = reachOver || (c.range > 1 ? c.range : (c.trait === "reach" ? 2 : 1));   // reachOver: v3.7, a warmed Javelin
    const d = E.fieldOf(st).dist(e.hex, hex);
    if (d > steps + reach) return false;
    if (steps === 0 && d >= 2 && st.rs.switches.flagBlocksLine && E.fieldOf(st).flagBetween(e.hex, hex)) return false;
    return true;
  }
  /** Brief 055 (candidate D, bot check a): the hexes a Heavy Cavalry can cover on the turn it fires Charge, from `stam`
      Stamina (or Command) and `capLeft` hexes of movement, and still strike, when its ride is cheaper than a move
      (game.chargeRideCost): up to chargeMaxHexes ridden at chargeRideCost x the hex cost, then steps walked before the ride at
      the hex cost, within the cap. Blockers, zones and the straight line are left out, as in the callers. Null on every rule
      set without chargeRideCost and for any other unit, so every caller counts as before there. */
  function chargeSteps(st, u, stam, capLeft) {
    const g = st.rs.game;
    if (g.chargeRideCost == null || E.specialOf(st, u) !== "charge") return null;
    const c = E.card(st, u), budget = stam - g.attackCost, rc = c.hexCost * g.chargeRideCost;
    if (budget < -1e-9 || capLeft <= 0) return 0;
    const r = Math.max(0, Math.min(g.chargeMaxHexes || 3, capLeft, Math.floor(budget / rc + 1e-9)));
    return r + Math.max(0, Math.min(capLeft - r, Math.floor((budget - r * rc) / c.hexCost + 1e-9)));
  }
  /** Brief 055 (candidate D): the Stamina and Command a Charge needs to cover `steps` hexes before its strike (the ride
      first, at chargeRideCost x the hex cost), or null where chargeSteps is null. */
  function chargeMoveCost(st, u, steps) {
    const g = st.rs.game;
    if (g.chargeRideCost == null || E.specialOf(st, u) !== "charge") return null;
    const c = E.card(st, u), r = Math.min(steps, g.chargeMaxHexes || 3);
    return r * c.hexCost * g.chargeRideCost + (steps - r) * c.hexCost;
  }
  /** v3.6 rules for a unit's pull next turn: its Strength before Support (full under pullFullStrength), and whether it
      can pull at all (not while reloading under pullCountsForReload: it acted this turn, so next turn it reloads). */
  const pullStr = (st, c) => (c.range > 1 && !st.rs.switches.pullFullStrength ? c.str / 2 : c.str);
  const canPullNext = (st, u) => !(st.rs.switches.pullCountsForReload && E.card(st, u).reload && u.attackedThis);

  /** Expected damage of e attacking u (normal positions, no Support counted). */
  function expectedHit(st, e, u) {
    const c = E.card(st, e);
    if (c.reload && e.attackedThis) return 0;
    const from = c.range > 1 ? e.hex : E.fieldOf(st).NBRS[u.hex][0];
    const b = E.breakdown(st, e, u, from);
    return avgDamage(st, b.value, b.dodge);
  }

  /** What the enemy could do to `team` next turn. Plays out their turn greedily: each enemy acts once,
      picking the attack or pull worth most, and damage piles up on a target so focus fire can kill
      (a unit already "killed" is worth nothing to the next attacker). */
  function threat(st, team, B, ownSide) {
    const foe = E.foeOf(team), w = B.weights;
    const own = E.alive(st).filter((u) => u.team === team);
    const enemies = E.alive(st).filter((e) => e.team === foe);
    const acc = new Map(own.map((u) => [u, 0]));
    const hits = new Map();
    for (const e of enemies) for (const u of own) if (canThreaten(st, e, u.hex)) hits.set(e.uid + ">" + u.uid, expectedHit(st, e, u));
    const goal = [...E.fieldOf(st).GOAL[team]];
    const pulls = new Map();
    for (const e of enemies) if (canPullNext(st, e) && goal.some((h) => canThreaten(st, e, h))) pulls.set(e.uid, avgDamage(st, E.pullValue(st, e).value) * w.pull);
    let total = 0;
    const left = new Set(enemies);
    while (left.size) {
      let best = null;
      for (const e of left) {
        for (const u of own) {
          const d = hits.get(e.uid + ">" + u.uid);
          if (d === undefined) continue;
          const a = acc.get(u), hp = E.effHp ? E.effHp(st, u) : u.hp;
          if (a >= hp) continue;
          const dealt = Math.min(d, hp - a);
          // Killing a flag holder brings the flag down too: worth the match, not just a unit.
          const killV = w.unitBase + (u.fk ? w.keeperBase : 0) + (E.isHolder && E.isHolder(st, u) ? w.pull * 20 : 0);
          // Caution (kit): how much this side fears losses on this particular unit. Only for its own units.
          const care = ownSide ? bval(B, st, u, "caution", 1) : 1;
          const v = (dealt * w.hp + (a + d >= hp ? killV : 0)) * care;
          if (!best || v > best.v) best = { e, u, d, v };
        }
        const pv = pulls.get(e.uid);
        if (pv !== undefined && (!best || pv > best.v)) best = { e, u: null, d: 0, v: pv };
      }
      if (!best || best.v <= 0) break;
      total += best.v;
      if (best.u) acc.set(best.u, acc.get(best.u) + best.d);
      left.delete(best.e);
    }
    return total;
  }

  function keeperCommitted(st, team, B) {
    const foe = E.foeOf(team), s = B.settings;
    const mine = E.alive(st).filter((u) => u.team === team).length, theirs = E.alive(st).filter((u) => u.team === foe).length;
    if (mine - theirs >= s.commitKeeperWhenAhead) return true;
    if (st.turn >= E.turnLimit(st) - s.lateTurns && st.pole[foe] <= st.pole[team]) return true;
    return false;
  }

  function position(st, u, team, B, committed) {
    const w = B.weights, foe = E.foeOf(team);
    const enemies = E.alive(st).filter((e) => e.team === foe);
    if (isKeeper(st, u)) {
      const d = E.fieldOf(st).dist(u.hex, E.fieldOf(st).FLAG[team]);
      const leash = flagHolderRules(st) ? 0 : B.settings.keeperLeash;   // a flag holder belongs on the flag itself
      let p = committed ? 0 : -w.keeperHome * Math.max(0, d - leash);
      if (enemies.some((e) => E.fieldOf(st).dist(e.hex, E.fieldOf(st).FLAG[team]) <= 2)) p -= w.defend * Math.max(0, d - 1);
      if (committed) p -= w.advance * E.fieldOf(st).dist(u.hex, E.fieldOf(st).FLAG[foe]);
      return p;
    }
    const c = E.card(st, u);
    let p = -w.advance * E.fieldOf(st).dist(u.hex, E.fieldOf(st).FLAG[foe]);
    const kit = !!B.behaviours;
    // Retreat: below its retreat point a unit wants to be out of reach, and stops being drawn to the enemy.
    const retreating = kit && u.hp < bval(B, st, u, "retreatPoint", 0) * u.maxHp;
    if (enemies.length) {
      const near = Math.min(...enemies.map((e) => E.fieldOf(st).dist(e.hex, u.hex)));
      if (c.range > 1) p -= w.spacing * (Math.abs(near - c.range) + (near === 1 ? 2 : 0));
      else if (!retreating) p -= kit ? w.engage * Math.abs(near - bval(B, st, u, "engageDistance", 1)) : w.engage * near;
    }
    if (retreating) p -= bval(B, st, u, "retreatWeight", 3) * enemies.filter((e) => canThreaten(st, e, u.hex)).length;
    // Room: open hexes around the unit (the engine's own Dodge count; an adjacent enemy blocks three).
    const room = kit ? bval(B, st, u, "room", 0) : 0;
    if (room && E.dodgeRoom) p += room * E.dodgeRoom(st, u).open;
    const friends = E.alive(st).filter((f) => f.team === team && f !== u && E.fieldOf(st).dist(f.hex, u.hex) === 1).length;
    if (kit) p += w.cohesion * bval(B, st, u, "together", 1) * Math.min(2, friends);
    // Guard allies (kit): stand next to a weaker friend or the flag holder.
    const guard = kit ? bval(B, st, u, "guard", 0) : 0;
    if (guard && E.alive(st).some((f) => f.team === team && f !== u && E.fieldOf(st).dist(f.hex, u.hex) === 1 && (f.hp < u.hp || (E.isHolder && E.isHolder(st, f))))) p += guard;
    // Under room Dodge a Light unit loses 5% Dodge per friend beside it, so it spreads out instead of clustering.
    else if (c.dodge && st.rs.switches && st.rs.switches.dodgeRoom) p -= w.cohesion * friends;
    else p += w.cohesion * Math.min(2, friends);
    // Goal guard (v3): a held flag can only be attacked from the goal zone, so a friend standing in it takes away an
    // attack hex. Worth goalGuard (default 2) per enemy near our goal zone, counting up to 2.
    if (flagHolderRules(st)) {
      const gg = w.goalGuard === undefined ? 2 : w.goalGuard, goal = E.fieldOf(st).GOAL[team];
      const near = enemies.filter((e) => [...goal].some((h) => E.fieldOf(st).dist(e.hex, h) <= 4)).length;
      if (gg && goal.has(u.hex)) p += gg * Math.min(2, near);
      // Come home: while enemies are near our goal zone, every other unit is drawn back toward it (homeGuard per hex,
      // default 0), so a unit with nothing to do up field returns to defend instead of idling.
      const hg = w.homeGuard || 0;
      if (hg && near && !goal.has(u.hex)) p -= hg * Math.min(2, near) * Math.min(...[...goal].map((h) => E.fieldOf(st).dist(u.hex, h)));
    }
    return p;
  }

  /** Flag risk (v3): an empty flag of ours that enemy units could reach next turn. 10 HP falls to one or two pulls,
      so the cost grows with how much of the flag's remaining HP the reachable enemies could pull, up to the flagRisk
      weight (default 60, about two Heavy units) when they could finish it. A held flag carries no risk here: attacks
      on the holder are already in the threat sum. */
  function flagRisk(st, team, B) {
    if (!flagHolderRules(st) || E.holderOf(st, team)) return 0;
    const left = E.flagLeft(st, team);
    if (left <= 0) return 0;
    const foe = E.foeOf(team), goal = [...E.fieldOf(st).GOAL[team]];
    let pot = 0;
    for (const e of E.alive(st)) {
      if (e.team !== foe || !canPullNext(st, e) || !goal.some((h) => canThreaten(st, e, h))) continue;
      const c = E.card(st, e);
      pot += avgDamage(st, pullStr(st, c));
    }
    if (!pot) return 0;
    const W = B.weights.flagRisk === undefined ? 60 : B.weights.flagRisk;
    return W * Math.min(1, pot / left);
  }

  /** Brain 11 (Brief 040, red team H2): can enemy `e` stand on one of our goal-zone hexes next turn and still pull from
      there? A pull is made from a goal-zone hex (engine canPullFrom on the unit's own hex) and costs an attack's Stamina,
      so the hexes it may walk are canThreaten's (next turn's Stamina less the attack cost, over its hex cost, within its
      cap), with no attack range added. Blockers and zones are ignored, as in canThreaten. */
  function canPullStep(st, e, goal) {
    const c = E.card(st, e), g = st.rs.game;
    const steps = Math.max(0, Math.min(E.capOf(st, e), Math.floor((E.nextStamina(st, e) - g.attackCost) / c.hexCost + 1e-9)));
    if (E.nextStamina(st, e) < g.attackCost - 1e-9) return false;
    const F = E.fieldOf(st);
    return goal.some((h) => F.dist(e.hex, h) <= steps);
  }
  /** Brain 11 (Brief 040): the enemy's pull threat on our empty flag next turn: each enemy unit that can pull next turn
      (not reloading) and can step onto our goal zone (canPullStep) adds its average pull, as flagRisk prices a pull.
      0 when our flag is held or already down. */
  function flagThreat(st, team) {
    if (!flagHolderRules(st) || E.holderOf(st, team) || E.flagLeft(st, team) <= 0) return 0;
    const foe = E.foeOf(team), goal = [...E.fieldOf(st).GOAL[team]];
    let pot = 0;
    for (const e of E.alive(st)) if (e.team === foe && canPullNext(st, e) && canPullStep(st, e, goal)) pot += avgDamage(st, pullStr(st, E.card(st, e)));
    return pot;
  }
  /** Brain 11's fort cost (model.fortFlag): no threat costs nothing (the holder may step out); a threat that could finish
      the flag costs the price of a lost match (fortFlag); a smaller threat costs what the model already charges per point
      of damage on our flag (model.pull). */
  function fortCost(st, team, W) {
    const t = flagThreat(st, team);
    if (!t) return 0;
    const left = E.flagLeft(st, team);
    if (t >= left) return W.fortFlag;
    if (W.fortPull && bestPull13(st, team) >= left - 1e-9) return W.fortFlag;   // Brain 13 (Brief 049, Game 4): one pull with Support could finish it
    return W.pull * t;
  }
  /** Brain 13 (Brief 049, model.fortPull): the enemy's best single pull on our empty flag next turn. Each enemy that can
      pull next turn and step onto our goal zone (as flagThreat reads it) pulls with its pull Strength plus the Support its
      friends can bring: every other enemy that can walk onto one of our goal-zone hexes next turn (the engine's pull
      Support counts friendly units in the goal zone, 4.6), one supportBonus each, no more than the goal hexes our own
      units leave free, less the puller's own. Read on the top die. 0 when our flag is held, already down, or no enemy can
      pull next turn. */
  function bestPull13(st, team) {
    if (!flagHolderRules(st) || E.holderOf(st, team) || E.flagLeft(st, team) <= 0) return 0;
    const foe = E.foeOf(team), G = E.fieldOf(st), goal = [...G.GOAL[team]], g = st.rs.game;
    const free = goal.filter((h) => !E.alive(st).some((u) => u.team === team && u.hex === h)).length;
    const walks = (e) => { const c = E.card(st, e), n = Math.max(0, Math.min(E.capOf(st, e), Math.floor(E.nextStamina(st, e) / c.hexCost + 1e-9))); return goal.some((h) => G.dist(e.hex, h) <= n); };
    const foes = E.alive(st).filter((e) => e.team === foe);
    const top = E.dieCases(st).reduce((a, c) => (c[0] > a ? c[0] : a), -Infinity);
    let best = 0;
    for (const e of foes) {
      if (!canPullNext(st, e) || !canPullStep(st, e, goal)) continue;
      let v = pullStr(st, E.card(st, e));
      if (st.rs.switches.pullSupport) v += (g.supportBonus || 0) * Math.max(0, Math.min(free - 1, foes.filter((f) => f.uid !== e.uid && walks(f)).length));
      best = Math.max(best, E.applyDie(st, v, top));
    }
    return best;
  }
  /** Brain 13 (Brief 049, model.loneHold): the race check for a lone holder. Race7's reading of our side (every unit of
      ours, here the holder alone, against the enemy holder's pool; against an empty enemy flag, its pulls), against the
      soonest the enemy side can bring our flag down: every enemy unit that can pull walks to our goal zone and pulls once
      a turn from the turn it arrives, each with the Support of the others already there (one supportBonus each). Our turn
      k comes before the enemy's turn k. */
  function race13(st, team, B) {
    const foe = E.foeOf(team), G = E.fieldOf(st), g = st.rs.game, now = st.toMove === team;
    const them = E.holderOf(st, foe) || keeperOf(st, foe, B);
    const ours = E.alive(st).filter((u) => u.team === team);
    let us = Infinity;
    if (them) {
      const pool = E.effHp(st, them), list = ours.map((u) => ({ k: turnsTo7(st, u, G.GOAL[foe], now && !u.done), d: expectedHit(st, u, them) }));
      for (let k = 1; k <= 40; k++) { let dmg = 0; for (const o of list) if (o.k <= k) dmg += o.d * (k - o.k + 1); if (dmg >= pool - 1e-9) { us = k; break; } }
    } else {
      const fl = E.flagLeft(st, foe);
      if (fl <= 0) us = 0;
      else for (const u of ours) {
        const pv = avgDamage(st, E.pullValue(st, u).value), a = turnsTo7(st, u, G.GOAL[foe], now && !u.done);
        if (pv > 0 && isFinite(a)) us = Math.min(us, a + Math.ceil(fl / pv - 1e-9) - 1);
      }
    }
    const left = E.flagLeft(st, team);
    const pullers = E.alive(st).filter((e) => e.team === foe && pullStr(st, E.card(st, e)) > 0)
      .map((e) => ({ k: turnsTo7(st, e, G.GOAL[team], false), str: pullStr(st, E.card(st, e)) })).filter((o) => isFinite(o.k));
    let theirs = Infinity, dmg = 0;
    if (left <= 0) theirs = 0;
    else for (let k = 1; k <= 40 && pullers.length; k++) {
      const here = pullers.filter((o) => o.k <= k).slice(0, G.GOAL[team].size);
      const sup = st.rs.switches.pullSupport ? (g.supportBonus || 0) * Math.max(0, here.length - 1) : 0;
      for (const o of here) dmg += avgDamage(st, o.str + sup);
      if (dmg >= left - 1e-9) { theirs = k; break; }
    }
    return { ok: us <= theirs, us, them: theirs };
  }
  /** Brain 13's lone-holder reading at the plan's start (model.loneHold): our side has one unit left, our keeper. Null
      otherwise, so nothing is added. */
  function lone13Context(st, B) {
    const team = st.toMove, k = keeperOf(st, team, B), ours = E.alive(st).filter((u) => u.team === team);
    if (!flagHolderRules(st) || !k || ours.length !== 1 || ours[0].uid !== k.uid) return null;
    const race = race13(st, team, B);
    return { team, keeper: k.uid, race, ok: race.ok };
  }

  /** Siege (kit batch C): how close our units are to finishing the enemy flag next turn. Counts every unit of ours
      (not our own holder) that could reach the enemy goal zone: against an empty flag, their pulls against what is left;
      against a held flag, their hits on the holder against the pool. Worth up to 40 × raid when they could finish it, so
      two units together are worth more than either alone. */
  function siege(st, team, B) {
    const raid = B.behaviours && B.behaviours.raid;
    if (!raid || !flagHolderRules(st)) return 0;
    const foe = E.foeOf(team), goal = [...E.fieldOf(st).GOAL[foe]], holder = E.holderOf(st, foe);
    const target = holder ? E.effHp(st, holder) : E.flagLeft(st, foe);
    if (target <= 0) return 0;
    let pot = 0;
    for (const u of E.alive(st)) {
      if (u.team !== team || E.isHolder(st, u) || !goal.some((h) => canThreaten(st, u, h))) continue;
      const c = E.card(st, u);
      if (!holder && !canPullNext(st, u)) continue;
      pot += holder ? expectedHit(st, u, holder) : avgDamage(st, pullStr(st, c));
    }
    return 40 * raid * Math.min(1, pot / target);
  }
  /** Late game (kit batch C): in the last lateTurns turns, a side not ahead on pull damage presses harder and one
      ahead guards harder. Returns multipliers for pressure and danger. */
  function lateGame(st, team, B) {
    const ug = B.behaviours && B.behaviours.urgency;
    if (!ug || st.turn < E.turnLimit(st) - B.settings.lateTurns) return { press: 1, guard: 1 };
    const foe = E.foeOf(team);
    return st.pole[foe] > st.pole[team] ? { press: 1, guard: 1 + ug / 2 } : { press: 1 + ug, guard: 1 };
  }

  /** How good the match looks for `team`. */
  function evaluate(st, team, B) {
    const w = B.weights, foe = E.foeOf(team);
    if (st.result) return st.result.winner === team ? 10000 : st.result.winner ? -10000 : 0;
    let v = 0;
    for (const u of st.units) {
      if (u.hp <= 0) continue;
      const val = w.unitBase + w.hp * u.hp + (u.fk ? w.keeperBase : 0);
      v += u.team === team ? val : -val;
    }
    v += w.pull * (st.pole[foe] - st.pole[team]);
    const committed = keeperCommitted(st, team, B);
    for (const u of E.alive(st)) if (u.team === team) v += position(st, u, team, B, committed);
    const lg = lateGame(st, team, B);
    v -= w.danger * lg.guard * threat(st, team, B, true);
    v += w.pressure * lg.press * threat(st, foe, B, false);
    v -= flagRisk(st, team, B) * lg.guard;
    v += siege(st, team, B) * lg.press;
    return v;
  }

  function tryApply(st, action, die) {
    const s = E.cloneLite(st);
    try { E.apply(s, action, () => die || E.normalDie(st)); return s; } catch (e) { return null; }
  }
  function scoreAction(st, action, team, B, rolls) {
    if (!rolls) { const s = tryApply(st, action); return s ? { v: evaluate(s, team, B), s } : null; }
    let v = 0;
    for (const [d, p] of E.dieCases(st)) { const s = tryApply(st, action, d); if (!s) return null; v += p * evaluate(s, team, B); }
    return { v };
  }

  function describe(st, u, plan) {
    const a = plan.first;
    const t = a.target && E.unitByUid(st, a.target);
    if (a.type === "attack") return `${u.id} attacks ${t.id}`;
    if (a.type === "pull") return `${u.id} pulls the flag`;
    if (a.type === "brace") return `${u.id} braces`;
    if (a.type === "swap") return `${u.id} swaps with ${E.unitByUid(st, a.with).id}`;
    if (a.type === "move") {
      if (plan.then && plan.then.type === "attack") return `${u.id} moves to ${a.to} to attack ${E.unitByUid(st, plan.then.target).id}`;
      if (plan.then && plan.then.type === "pull") return `${u.id} moves to ${a.to} to pull`;
      return `${u.id} moves to ${a.to}`;
    }
    return a.type;
  }

  // ---------- Kit D: turn planner (Brief 005) ----------
  // The rest of the bot picks one action at a time, so it can't coordinate a turn. The planner looks at every attack its
  // units could make this turn (moving first where needed), picks a target the team can remove, commits enough
  // attackers to it, and returns the next step of that plan. It plans again after every action. Anything the plan
  // doesn't cover falls back to Kit B's one-action choice. Each behaviour can be switched off in the brain (B.planner).
  const planMemory = new WeakMap();   // st -> { key, target }: keeps the same target across a turn's steps
  const expOf = (a) => a.cases.reduce((s2, [d, p]) => s2 + d * p, 0);
  /** Every attack each of our units could make this turn: [{u, hex, move (null = from where it stands), t, exp, kill}]. */
  function attackOptions(st, team) {
    const out = [], keeper = keeperOf(st, team);
    for (const u of E.alive(st)) {
      if (u.team !== team || u.done) continue;
      const o = E.options(st, u.uid);
      if (o.evading) continue;
      for (const a of o.attacks) out.push({ u: u.uid, hex: u.hex, move: null, t: a.target, exp: expOf(a), kill: a.killChance, melee: E.fieldOf(st).dist(u.hex, E.unitByUid(st, a.target).hex) === 1 });
      if (keeper && keeper.uid === u.uid && flagHolderRules(st)) continue;   // our holder never leaves its flag to attack
      for (const h in o.moves) {
        const s1 = tryApply(st, { type: "move", uid: u.uid, to: h });
        if (!s1) continue;
        const u1 = E.unitByUid(s1, u.uid);
        if (!u1 || u1.hp <= 0 || u1.done) continue;
        // Brief 017: the move is played through the engine, so u1 stands where the route really ends (it may stop
        // short in a Mark); on older rule sets that is always h.
        for (const a of E.options(s1, u.uid).attacks) out.push({ u: u.uid, hex: u1.hex, move: h, t: a.target, exp: expOf(a), kill: a.killChance, melee: E.fieldOf(st).dist(u1.hex, E.unitByUid(s1, a.target).hex) === 1 });
      }
    }
    return out;
  }
  /** Value of removing an enemy unit: what the evaluation counts for it, plus (pick off the weak) a little for Light units.
      Bringing down a held flag wins the match. */
  function removalValue(st, t, B) {
    const w = B.weights;
    if (E.isHolder(st, t)) return 1000;
    return w.unitBase + w.hp * t.hp + (B.planner.pickWeak && classOf(E.card(st, t)) === "light" ? 2 : 0);
  }
  /** Commit attackers to target t: best attack per unit, distinct hexes, until the expected damage covers what's needed. */
  function commit(st, B, opts, t, sticky) {
    const need = E.effHp(st, t), sb = st.rs.game.supportBonus || 0, P = B.planner;
    const byUnit = new Map();
    for (const a of opts) if (a.t === t.uid) { const l = byUnit.get(a.u) || []; l.push(a); byUnit.set(a.u, l); }
    const used = new Set(), plan = []; let total = 0;
    const units = [...byUnit.keys()].sort((x, y) => Math.max(...byUnit.get(y).map((a) => a.exp)) - Math.max(...byUnit.get(x).map((a) => a.exp)));
    for (const uid of units) {
      if (total >= need - 1e-9) break;
      const choices = byUnit.get(uid).filter((a) => !used.has(a.hex)).sort((x, y) => y.exp - x.exp || (x.move === null ? -1 : 1));
      if (!choices.length) continue;
      const a = choices[0];
      // Support: a committed attacker that moves in next to the target helps every other committed attack (the ones
      // already standing there are counted in each option's damage already). Moves happen before attacks.
      const helpersIn = plan.filter((p) => p.melee && p.move).length;
      total += a.exp + sb * helpersIn + (a.melee && a.move ? sb * plan.length : 0);
      used.add(a.hex); plan.push(a);
    }
    const killable = total >= need - 1e-9;
    const holder = E.isHolder(st, t);
    if (holder && P.fort) {
      // Crack the fort: at least two attackers in the goal zone, unless one attack is a near-certain kill.
      const sure = plan.some((a) => a.kill >= 0.9);
      if (plan.length < 2 && !sure) return null;
    }
    // Attack order: with fort on, the least valuable attacker goes first and takes the (once per turn) parry.
    const val = (uid) => { const u = E.unitByUid(st, uid); return B.weights.unitBase + B.weights.hp * u.hp; };
    if (P.fort && t.braced && E.card(st, t).brace === "parry") plan.sort((x, y) => val(x.u) - val(y.u));
    else plan.sort((x, y) => y.exp - x.exp);
    const value = removalValue(st, t, B) + (sticky ? 3 : 0);
    return { t, plan, killable, need, total, score: P.pickWeak ? value / Math.max(need, 0.5) : value };
  }
  function planAction(st, B, rnd) {
    const team = st.toMove, foe = E.foeOf(team), P = B.planner;
    const mine = E.alive(st).filter((u) => u.team === team && !u.done);
    if (!mine.length) return null;
    const key = st.turn + team, mem = planMemory.get(st);
    const last = mem && mem.key === key ? mem.target : null;
    // Finish: pull an empty enemy flag whenever a unit can reach it.
    if (P.finish && !E.holderOf(st, foe)) {
      for (const u of mine) {
        const o = E.options(st, u.uid);
        if (o.pull) return { action: { type: "pull", uid: u.uid }, reason: `${u.id} pulls the empty flag`, score: 1 };
      }
      for (const u of mine) {
        const o = E.options(st, u.uid);
        for (const h in o.moves) { const s1 = tryApply(st, { type: "move", uid: u.uid, to: h }); if (s1 && E.options(s1, u.uid).pull) return { action: { type: "move", uid: u.uid, to: h }, reason: `${u.id} moves to ${h} to pull the empty flag`, score: 1 }; }
      }
    }
    // Focus fire / pick off the weak / crack the fort.
    if (P.focus) {
      const opts = attackOptions(st, team);
      const targets = [...new Set(opts.map((a) => a.t))].map((id) => E.unitByUid(st, id));
      const plans = targets.map((t) => commit(st, B, opts, t, last === t.uid)).filter(Boolean);
      let best = plans.filter((p) => p.killable).sort((x, y) => y.score - x.score)[0];
      if (!best) {
        // Nobody can be removed this turn: pile damage onto the enemy closest to removal, but only with attacks
        // Kit B's own scoring doesn't count as harmful (keeps its caution).
        const base = evaluate(st, team, B);
        const pile = plans.filter((p) => p.plan.length).sort((x, y) => (x.need - x.total) - (y.need - y.total))[0];
        if (pile) {
          const ok = pile.plan.filter((a) => {
            const s1 = a.move ? tryApply(st, { type: "move", uid: a.u, to: a.move }) : st;
            if (!s1) return false;
            const r = scoreAction(s1, { type: "attack", uid: a.u, target: a.t }, team, B, true);
            return r && r.v >= base - 1e-9;
          });
          if (ok.length) best = Object.assign({}, pile, { plan: ok });
        }
      }
      if (best && best.plan.length) {
        planMemory.set(st, { key, target: best.t.uid });
        const t = best.t, mover = best.plan.find((a) => a.move && E.unitByUid(st, a.u).hex !== a.move);
        // Moves first, so every attack gets the Support of the others; then attacks in plan order.
        if (mover) return { action: { type: "move", uid: mover.u, to: mover.move }, reason: `${E.unitByUid(st, mover.u).id} moves to ${mover.move} to attack ${t.id}${best.killable ? " (focus)" : ""}`, score: 1 };
        const a = best.plan[0];
        return { action: { type: "attack", uid: a.u, target: t.uid }, reason: `${E.unitByUid(st, a.u).id} attacks ${t.id}${best.killable ? " (focus)" : ""}`, score: 1 };
      }
    }
    // Finish: with only the enemy holder left (or one unit besides it), every unit but our own holder heads for their goal zone.
    if (P.finish) {
      const theirs = E.alive(st).filter((e) => e.team === foe), h = E.holderOf(st, foe);
      if (h && theirs.length <= 2) {
        const keeper = keeperOf(st, team), goal = [...E.fieldOf(st).GOAL[foe]];
        const dGoal = (hex) => Math.min(...goal.map((g) => E.fieldOf(st).dist(hex, g)));
        for (const u of mine) {
          if (keeper && keeper.uid === u.uid) continue;
          let bestH = null, bd = dGoal(u.hex);
          for (const hx in E.options(st, u.uid).moves) { const d = dGoal(hx); if (d < bd) { bd = d; bestH = hx; } }
          if (bestH) return { action: { type: "move", uid: u.uid, to: bestH }, reason: `${u.id} heads for the enemy goal zone (finish)`, score: 1 };
        }
      }
    }
    return null;
  }

  // ---------- Brain 5: whole-turn planner on one value model (Brief 006) ----------
  // Every choice (attack, move, brace, Evade, spacing) comes from one score: what the position gains, what it risks next
  // turn, and what it leaves for next turn. No "if X then Y" behaviours. The planner builds whole-turn plans out of unit
  // activations, keeps only the ones the engine accepts (so it never plans what it can't pay for), picks the best, and
  // plans again after every roll of the dice.
  const plan5 = new WeakMap();   // st -> { key, at: st.actions.length when the next step is due, steps }
  // plans: whole-turn plans made; values: positions scored. Brief 033 (the work cap, plan5.workCap): menu = positions
  // scored building each unit's activations (the rest is the beam); capNarrow = plans made narrower than the brain's own
  // search; capKept = plans not made because the side-turn's budget was spent (the plan in hand carries on); capFallback
  // = one-unit plans for a unit whose planned steps the engine refused after the budget was spent; widths = plans made
  // under a cap, by width ("perUnit x beam").
  const stats5 = { plans: 0, values: 0, menu: 0, capNarrow: 0, capKept: 0, capFallback: 0, widths: {}, menuBy: {} };   // menuBy (Brief 012): menu positions and menus by card
  /** What the enemy can realistically do to `team` next turn: each enemy that can reach a unit attacks once, within the
      enemy's Command for the turn (movement plus the attack), damage piling up so focus fire can remove a unit, and each
      extra attacker on the same unit adding Support. Our Armor, Brace, Dodge room and holder pool all count (engine). */
  // ---------- Specials (v3.7, Brief 011): what a warmed-up special is likely worth next turn ----------
  /* Only units with u.sp (the specials switch) ever reach these, so every older rule set plays exactly as before. */
  const specOn = (B) => !(B.model && B.model.useSpecials === 0);
  /** Brief 012: the brain's Cavalry settings when the rule set has the Cavalry rules, else null (every older rule set,
      and every brain without them, plays exactly as before). */
  /** Brief 041: does this brain use Arc Hit's hex centres (model.arcEmpty) on a rule set that has them (v3.12)? Every
      older rule set, and a brain without the setting, plays exactly as before. */
  const arcEmptyOn = (st, B) => !!(B && B.model && B.model.arcEmpty && st.rs.switches && st.rs.switches.arcEmptyCentre);
  /** Brief 043 (model.arcPair, F041-1): the weight of a hex-centre pair in specMult's Arc Hit estimate, when this brain
      uses hex centres on this rule set (arcEmptyOn); null otherwise. Brains without the setting weigh it 0.5, as before. */
  const pairWeight = (W) => (W && W.arcPair !== undefined ? W.arcPair : 0.5);
  const arcPairOn = (st, B) => (arcEmptyOn(st, B) ? pairWeight(B.model) : null);
  /** Brief 041: friends of `u` that one hex-centred Arc Hit could catch with it. The two sides of an arc are two hexes
      apart with two hexes next to both: the centre and the Heavy Melee's own hex. So: a friend two hexes away, off the
      straight line, where neither of those two hexes is a flag hex or holds u's side (one is the centre, the other where
      the Heavy Melee stands). */
  function arcPairs(st, u) {
    const G = E.fieldOf(st), own = new Set(E.alive(st).filter((f) => f.team === u.team).map((f) => f.hex));
    let n = 0;
    for (const f of E.alive(st)) {
      if (f.team !== u.team || f === u || G.onFlag(f.hex) || G.dist(f.hex, u.hex) !== 2) continue;
      const mid = G.NBRS[u.hex].filter((m) => G.dist(m, f.hex) === 1);
      if (mid.length === 2 && mid.every((m) => !G.onFlag(m) && !own.has(m))) n++;
    }
    return n;
  }
  const cavOf = (st, B) => (B && B.cav && B.cav.taught !== 0 && st.rs.switches && st.rs.switches.cavalry ? B.cav : null);
  /** Rough multiplier a warmed-up special `e` would put on its usual hit on `u` next turn (rule-set numbers): Arc Hit counts
      half a hit for each friend of `u` that could share the arc, Pick Off its friends, Skewer half a hit behind when `u`
      has a friend next to it. */
  function specMult(st, e, u, cv, ae) {
    const kind = E.specialOf(st, e); if (!kind || e.sp !== "warm") return 1;
    if (cv && kind === "charge") return cv.chargeGuess || 1;   // Brief 012: a Charge's multiplier depends on the ride next turn
    if (cv && kind === "breakaway") return cv.breakGuess || 1; // and a Breakaway's on what it rides over
    const n = (st.rs.specials && st.rs.specials[kind]) || {};
    const near = E.alive(st).filter((f) => f.team === u.team && f !== u && E.fieldOf(st).dist(f.hex, u.hex) === 1).length;
    // Brief 041 (ae: arcEmptyOn): on v3.12 a hex centre also catches `u` with a friend two hexes away (one extra hit at most).
    // Brief 043: ae is the pair's weight (model.arcPair; true reads as 0.5), split from a friend next to `u` (0.5 each, up
    // to 2). At 0.5 this is Brief 041's 0.5 x min(2, max(near, min(1, pairs))) exactly.
    if (kind === "arcHit") { const nb = 0.5 * Math.min(2, near); return n.mult * (1 + (ae ? Math.max(nb, (ae === true ? 0.5 : ae) * Math.min(1, arcPairs(st, u))) : nb)); }
    if (kind === "pickOff") return Math.max(n.floor !== undefined ? n.floor : 1, n.mult - (n.lessPerFriend || 0) * near);
    if (kind === "skewer") return n.first + (near ? n.behind / 2 : 0);   // a second hit only if a friend of `u` could stand behind it
    return n.mult || 1;
  }
  /** v3.7: what a warmed-up special by `e` would deal to `u` next turn, as the engine works it out: no dice, the
      multiplier on the finished hit, and Arrow Storm with no Dodge (a Light unit's Dodge doesn't save it). Normal
      positions as expectedHit (no Support counted). */
  function specHit(st, e, u, cv, ae, mult) {
    const c = E.card(st, e);
    if (c.reload && e.attackedThis) return 0;
    const from = c.range > 1 ? e.hex : E.fieldOf(st).NBRS[u.hex][0];
    const b = E.breakdown(st, e, u, from), dodge = E.specialOf(st, e) === "arrowStorm" ? 0 : b.dodge;
    // Brief 051 (cav.warmFromRide): `mult`, when given, replaces specMult (a rider's warm-up valued from its ride next turn)
    return Math.max(st.rs.game.minDamage, b.value * (1 - dodge / 100) * (mult !== undefined ? mult : specMult(st, e, u, cv, ae)));
  }
  /** Reach of a warmed-up special next turn: Javelin up to its maxRange; Arc Hit, Pick Off and Skewer only next to the target. */
  function reachNext(st, e) {
    const ce = E.card(st, e), kind = E.specialOf(st, e);
    if (kind === "javelin") return ((st.rs.specials && st.rs.specials.javelin) || {}).maxRange || 3;
    if (kind === "arcHit" || kind === "pickOff" || kind === "skewer") return 1;   // next to its target
    return ce.range > 1 ? ce.range : (ce.trait === "reach" ? 2 : 1);
  }
  /** Brain 5 under specials: what our warmed-up special adds next turn over a normal hit, at its best reachable target. */
  function warmEdge(st, u, W, cv) {
    let best = 0;
    // Brief 051 (cav.warmFromRide, F043-3): a rider's warm-up is valued at (1 - w) x its guess + w x its best ride next
    // turn (rideBest51: from its own hex and its rideHexes best move hexes), in the guess's units. Worked out once, and
    // only when a target is in reach. 0 (Brain 13) leaves the guess alone.
    const kind0 = cv && cv.warmFromRide ? E.specialOf(st, u) : null;
    let over;
    const rideMult = () => {
      if (over === undefined) {
        const w = cv.warmFromRide, guess = kind0 === "charge" ? (cv.chargeGuess || 1) : (cv.breakGuess || 1);
        over = (1 - w) * guess + w * rideBest51(st, u, cv);
      }
      return over;
    };
    const fromRide = kind0 === "charge" || kind0 === "breakaway";
    for (const e of E.alive(st)) {
      if (e.team === u.team || E.isHolder(st, e)) continue;   // no special on a flag hex
      // in reach next turn (its movement plus the special's reach), with `warmSlack` hexes to spare: the target moves too
      const c = E.card(st, u), cs = chargeSteps(st, u, E.nextStamina(st, u), E.capOf(st, u));   // Brief 055: Charge's ride under D
      const steps = cs !== null ? cs : Math.max(0, Math.min(E.capOf(st, u), Math.floor((E.nextStamina(st, u) - st.rs.game.attackCost) / c.hexCost + 1e-9)));
      const d0 = E.fieldOf(st).dist(u.hex, e.hex), kind = E.specialOf(st, u);
      if (d0 > steps + reachNext(st, u) - (W.warmSlack || 0)) continue;
      if (kind === "javelin" && steps === 0 && d0 < 2) continue;
      const d = expectedHit(st, u, e), ds = specHit(st, u, e, cv, W.arcEmpty && st.rs.switches.arcEmptyCentre ? pairWeight(W) : null, fromRide ? rideMult() : undefined), hp = E.effHp(st, e);
      // extra HP taken over a normal hit, plus a unit's worth (in HP terms) when only the special removes it
      best = Math.max(best, Math.min(ds, hp) - Math.min(d, hp) + (ds >= hp && d < hp ? W.unit / (W.hp || 1) : 0));
    }
    // Brief 043 (cav.warmRide, F012-7): a rider's warm-up is worth nothing unless its best ride next turn, from where it
    // stands, is worth at least warmRide x its guess. 0 (Brain 11) skips the check.
    if (best > 0 && cv && cv.warmRide) {
      const kind = E.specialOf(st, u), need = kind === "charge" ? cv.warmRide * (cv.chargeGuess || 1) : kind === "breakaway" ? cv.warmRide * (cv.breakGuess || 1) : 0;
      if (need && rideNext5(st, u, need, cv) < need - 1e-9) return 0;
    }
    return best;
  }
  /** Brief 043 (cav.warmRide): the best ride `u` could make next turn from the hex it stands on, with the enemy where
      they stand now, as `u` will start that turn (next turn's Stamina, its side's full Command, charged). In the guess's
      units: a Charge's multiplier (chargeRides), a Breakaway's hits (the strike plus the enemies ridden over, each x the
      special's mult; the same taps rideCands5 tries). Stops once `need` is met. No plan search: it adds no positions. */
  const rideMemo = new Map();
  /** The rider `u` as it will start next turn, on a scratch copy of `st`: { s, su }. */
  function rideScratch5(st, u) {
    const s = E.cloneLite(st), su = E.unitByUid(s, u.uid);
    s.toMove = u.team; s.cmd = E.commandFor(st, u.team, "full");
    Object.assign(su, { stam: E.nextStamina(st, u), sp: "charged", braced: false, done: false, moved: 0, zmode: null, tackled: false, evadeFrom: null, evadeMoved: false, spearTaken: false, speared: null, attackedThis: false });
    return { s, su };
  }
  const rideKey5 = (st, u) => E.specialOf(st, u) + "|" + u.uid + "|" + u.hex + "|" + E.nextStamina(st, u) + "|" + E.alive(st).map((x) => x.uid + ":" + x.hex + ":" + x.hp + (x.braced ? "b" : "")).join(",");
  function rideNext5(st, u, need, cv) {
    const wv = weaveOn(st, cv), key = (wv ? "w" : "") + rideKey5(st, u);   // Brief 060: the weave pool is its own memo
    if (rideMemo.has(key)) return rideMemo.get(key);
    const { s, su } = rideScratch5(st, u), best = rideCore5(s, su, need, wv ? cv : null);
    if (rideMemo.size > 20000) rideMemo.clear();
    rideMemo.set(key, best);
    return best;
  }
  /** Brief 051 (cav.warmFromRide): the best ride `u` could make next turn, as rideNext5 counts it (no early stop), from the
      hex it stands on and from its rideHexes best move hexes next turn. "Best" move hexes, without a plan search: the hexes
      it could move to next turn that are next to no enemy (a ride needs room), nearest an enemy off its flag first, ties
      by hex name. Its friends are left off the board (they can move out of the way first next turn), except one on a
      flag hex. So it is a pure function of the rider, the enemy and Command, kept in its own memo, and a plan that moves
      only friends works it out once. */
  const rideMemo51 = new Map();
  function rideBest51(st, u, cv) {
    const G = E.fieldOf(st), n = cv.rideHexes || 0, cmd = E.commandFor(st, u.team, "full");
    const keep = (x) => x.team !== u.team || x.uid === u.uid || G.onFlag(x.hex);
    const key = (weaveOn(st, cv) ? "w" : "") + n + "#" + E.specialOf(st, u) + "|" + u.uid + "|" + u.hex + "|" + E.nextStamina(st, u) + "|" + cmd + "|" + E.alive(st).filter(keep).map((x) => x.uid + ":" + x.hex + ":" + x.hp + (x.braced ? "b" : "")).join(",");
    if (rideMemo51.has(key)) return rideMemo51.get(key);
    const { s, su } = rideScratch5(st, u);
    s.units = s.units.filter((x) => x.hp <= 0 || keep(x));
    let best = rideCore5(s, su, Infinity, cv);
    if (n > 0) {
      const foes = E.alive(s).filter((e) => e.team !== su.team), off = foes.filter((e) => !G.onFlag(e.hex));
      const near = (h) => off.reduce((m, e) => Math.min(m, G.dist(h, e.hex)), Infinity);
      const hexes = Object.keys(E.options(s, su.uid).moves || {}).filter((h) => !foes.some((e) => G.dist(e.hex, h) === 1))
        .map((h) => ({ h, d: near(h) })).sort((a, b) => a.d - b.d || (a.h < b.h ? -1 : a.h > b.h ? 1 : 0)).slice(0, n);
      for (const x of hexes) {
        const s2 = tryAct(s, { type: "move", uid: su.uid, to: x.h }); if (!s2) continue;
        const su2 = E.unitByUid(s2, su.uid);
        if (su2 && su2.hp > 0 && !su2.done) best = Math.max(best, rideCore5(s2, su2, Infinity, cv));
      }
    }
    if (rideMemo51.size > 20000) rideMemo51.clear();
    rideMemo51.set(key, best);
    return best;
  }
  /** The best ride of `su` on scratch `s` (rideNext5's sums; Brief 051: with the cap it has left after a move). */
  function rideCore5(s, su, need, cv) {
    const kind = E.specialOf(s, su), G = E.fieldOf(s), g = s.rs.game;
    let best = 0;
    if (kind === "charge") {
      for (const r of E.chargeRides(s, su)) if (!r.removed) for (const t of r.targets) best = Math.max(best, t.mult);
    } else if (kind === "breakaway") {
      const c = E.card(s, su), mult = ((s.rs.specials && s.rs.specials.breakaway) || {}).mult || 1;
      const steps = Math.max(0, Math.min(E.capOf(s, su) - (su.moved || 0), Math.floor((Math.min(su.stam, s.cmd) - g.attackCost) / c.hexCost + 1e-9)));
      const foes = E.alive(s).filter((e) => e.team !== su.team && !G.onFlag(e.hex)), near = (x) => G.dist(su.hex, x.hex);
      const targets = foes.filter((t) => near(t) <= steps + 1).sort((a, b) => near(a) - near(b)).slice(0, 4);
      const soft = weavePool(s, su, foes, near, steps, cv) || foes.filter((e) => near(e) <= steps && !isMounted(E.card(s, e)) && E.card(s, e).trait !== "reach" && (E.card(s, e).range > 1 || classOf(E.card(s, e)) === "light"))
        .sort((a, b) => near(a) - near(b)).slice(0, 3);
      const fits = weaveFits(s, G, near, steps, cv);
      const tries = (t) => {
        const out = [[]];
        for (const a of soft) if (a !== t && fits(a, null, t)) out.push([a.hex]);
        for (let i = 0; i < soft.length; i++) for (let j = 0; j < soft.length; j++) {
          const a = soft[i], b = soft[j];
          if (i !== j && a !== t && b !== t && fits(a, b, t)) out.push([a.hex, b.hex]);
        }
        return out;
      };
      outer: for (const t of targets) for (const tp of tries(t)) {
        if ((1 + tp.length) * mult <= best + 1e-9) continue;
        const plan = E.breakawayPlan(s, su, tp, t);
        if (plan.why || plan.removed) continue;
        best = Math.max(best, (1 + plan.over.length) * mult);
        if (best >= need - 1e-9) break outer;
      }
    }
    return best;
  }
  /** Brief 043 (F040-3, model.fortBrace and model.fortGuard): our holder on its flag where the enemy could finish its pool
      next turn: every enemy that could reach it (canThreaten) adds its expected hit on the holder as if unbraced, and the
      sum reaches the pool (holder HP plus flag): the same could-finish reading as the fort flag's and siege's. Then a braced
      holder is worth fortBrace x the pool HP its brace saves over those hits, and each friend within 2 hexes of it (up to
      2) fortGuard x model.pull. No such threat: nothing. */
  function fortDefence(st, team, W) {
    const h = E.holderOf(st, team);
    if (!h) return 0;
    // Brief 067 (F043-2, model.fortSoon): at 1, every enemy that could strike within two of its turns, not one
    const foes = E.alive(st).filter((e) => e.team !== team && (canThreaten(st, e, h.hex) || (W.fortSoon && threatSoon18(st, e, h.hex))));
    if (!foes.length) return 0;
    const was = h.braced, hit = W.fortSoon ? (e) => hitSoon18(st, e, h) : (e) => expectedHit(st, e, h);
    let open = 0, shut = 0;
    try {
      h.braced = false; for (const e of foes) open += hit(e);
      if (was && W.fortBrace) { h.braced = was; for (const e of foes) shut += hit(e); }
    } finally { h.braced = was; }
    if (open < E.effHp(st, h) - 1e-9) return 0;
    let v = 0;
    if (was && W.fortBrace) v += W.fortBrace * W.hp * Math.max(0, open - shut);
    if (W.fortGuard) {
      const G = E.fieldOf(st), n = E.alive(st).filter((f) => f.team === team && f !== h && G.dist(f.hex, h.hex) <= 2).length;
      v += W.fortGuard * W.pull * Math.min(2, n);
    }
    return v;
  }

  /** Brief 067 (model.fortSoon): could `e` strike `hex` by the end of its second turn from now: one full turn's walk (no
      attack, from the Stamina it will start with), then a turn's walk and an attack from its base Stamina? Blockers and
      zones are ignored, as in canThreaten. */
  function threatSoon18(st, e, hex) {
    const c = E.card(st, e);
    const walk = Math.max(0, Math.min(E.capOf(st, e), Math.floor(Math.min(E.nextStamina(st, e), E.commandFor(st, e.team, "full")) / c.hexCost + 1e-9)));
    return E.fieldOf(st).dist(e.hex, hex) <= walk + steps7(st, e, false) + reachOf(c);
  }
  /** Its expected hit then: a unit reloading next turn has reloaded by its second. */
  function hitSoon18(st, e, u) {
    const was = e.attackedThis;
    try { e.attackedThis = false; return expectedHit(st, e, u); } finally { e.attackedThis = was; }
  }

  /** `foeSpecials` (v3.7): count the attackers' warmed-up specials. On for the risk to us, off for our own pressure (our
      warmed specials are valued once, by model.special in value5). */
  function risk5(st, team, B, foeSpecials, care) { return risk5Detail(st, team, B, foeSpecials, care).total; }
  /** Brief 051 (cav.riderCaution): the riders of `team` whose risk is multiplied by riderCaution: every mounted unit
      except one that removed an enemy with its attack this turn (marked by attackLine) or ends next to a friend. null
      when the setting is 1 (Brain 13) or the side has no rider. */
  function riderCare51(st, team, B) {
    const cv = cavOf(st, B);
    if (!cv || cv.riderCaution === undefined || cv.riderCaution === 1) return null;
    const G = E.fieldOf(st), own = E.alive(st).filter((u) => u.team === team), set = new Set();
    for (const u of own) if (isMounted(E.card(st, u)) && !u._kill51 && !(B._k51 && B._k51.has(u.uid)) && !own.some((f) => f !== u && G.dist(f.hex, u.hex) === 1)) set.add(u);
    return set.size ? { set, mult: cv.riderCaution } : null;
  }
  /** Brief 051 (riderCaution), read when a plan is made: the uids of riders on the side to move whose attack earlier this
      turn (the match's actions since the last End turn) aimed at an enemy now removed. A plan made again after a roll so
      still counts a ride that killed. null when the setting is 1 or there is none. */
  function kills51(st, B) {
    const cv = cavOf(st, B);
    if (!cv || cv.riderCaution === undefined || cv.riderCaution === 1 || !st.actions) return null;
    const out = new Set();
    for (let i = st.actions.length - 1; i >= 0; i--) {
      const a = st.actions[i];
      if (a.type === "end" || a.type === "deploy") break;
      if ((a.type === "attack" || a.type === "special") && a.target !== undefined) {
        const u = E.unitByUid(st, a.uid), t = E.unitByUid(st, a.target);
        if (u && u.team === st.toMove && isMounted(E.card(st, u)) && (!t || t.hp <= 0)) out.add(a.uid);
      }
    }
    return out.size ? out : null;
  }
  /** Brief 051: mark a rider whose attack (`act` from st0 to s1) removed an enemy; riderCare51 reads the mark. */
  function markKill51(st0, s1, uid, B) {
    const cv = cavOf(st0, B);
    if (!s1 || !cv || cv.riderCaution === undefined || cv.riderCaution === 1) return;
    const u = E.unitByUid(s1, uid);
    if (!u || !isMounted(E.card(s1, u))) return;
    const foes = (s) => E.alive(s).filter((x) => x.team !== u.team).length;
    if (foes(s1) < foes(st0)) u._kill51 = true;
  }
  /** risk5 with the damage it piles on each unit (Brain 7 reads who it expects to be removed). Same sums as before.
      `care` (Brief 051, riderCare51): the riders whose hits count riderCaution times. */
  function risk5Detail(st, team, B, foeSpecials, care) {
    const W = B.model, foe = E.foeOf(team), g = st.rs.game;
    const own = E.alive(st).filter((u) => u.team === team), enemies = E.alive(st).filter((e) => e.team === foe);
    const opts = [];
    for (const e of enemies) {
      const sp = foeSpecials && e.sp === "warm" && specOn(B);
      const ce = E.card(st, e), reach = sp ? reachNext(st, e) : ce.range > 1 ? ce.range : (ce.trait === "reach" ? 2 : 1);
      for (const u of own) {
        if (!canThreaten(st, e, u.hex, sp ? reach : undefined)) continue;
        const steps = Math.max(0, E.fieldOf(st).dist(e.hex, u.hex) - reach);
        // v3.7: a warmed-up enemy special fires next turn as the engine deals it (not on a holder: no special on a flag hex)
        const rideCost = sp ? chargeMoveCost(st, e, steps) : null;   // Brief 055: a warmed Charge's ride under D
        opts.push({ e, u, d: sp && !E.isHolder(st, u) ? specHit(st, e, u, cavOf(st, B), arcPairOn(st, B)) : expectedHit(st, e, u), cost: g.attackCost + (rideCost !== null ? rideCost : steps * ce.hexCost) });
      }
    }
    // greedy: the enemy's most valuable hit first, as long as its Command lasts
    let cmd = E.commandFor(st, team, "full"), total = 0;
    const acc = new Map(), hits = new Map(), used = new Set();
    for (;;) {
      let best = null;
      for (const o of opts) {
        if (used.has(o.e) || o.cost > cmd + 1e-9) continue;
        const hp = E.effHp(st, o.u), a = acc.get(o.u) || 0;
        if (a >= hp) continue;
        const d = o.d + (hits.get(o.u) || 0) * (g.supportBonus || 0) * 0.5;   // a second attacker brings Support (about half a point after the roll)
        const kill = a + d >= hp;
        let v = Math.min(d, hp - a) * W.hp + (kill ? W.unit + (E.isHolder(st, o.u) ? W.pull * E.flagLeft(st, team) + 50 : 0) : 0);
        if (care && care.set.has(o.u)) v *= care.mult;   // Brief 051: a rider out alone
        if (!best || v / o.cost > best.r) best = { o, v, d, r: v / o.cost };
      }
      if (!best) break;
      total += best.v; cmd -= best.o.cost; used.add(best.o.e);
      acc.set(best.o.u, (acc.get(best.o.u) || 0) + best.d); hits.set(best.o.u, (hits.get(best.o.u) || 0) + 1);
    }
    return { total, acc };
  }
  /** One score for a position, from `team`'s side: gained (units, HP, flag), risked (risk5 both ways), next turn
      (Stamina each unit starts with, placement for the goal and for defence). Weights live in the brain (B.model). */
  function value5(st, team, B) {
    stats5.values++;
    const W = B.model, foe = E.foeOf(team), c7 = B._c7;   // c7: Brain 7's reading of the lead at the plan's start (null otherwise)
    const c8 = B._c8, join = (c7 && c7.join) || (c8 && c8.join);   // c8: Brain 8's reading at the plan's start (null otherwise)
    const c9 = B._c9;   // c9: Brain 9's reading at the plan's start (null otherwise)
    if (st.result) return c9 && c9.values ? SCALE9 * endValue9(st, team, B.victory) : st.result.winner === team ? 1e5 : st.result.winner ? -1e5 : 0;
    let v = 0;
    for (const u of E.alive(st)) {
      const val = W.unit + W.hp * u.hp;
      v += u.team === team ? val : -val;
      if (u.team === team) {
        v += W.stamina * E.nextStamina(st, u);                        // next turn: Stamina it starts with (2 after a brace)
        if (u.sp === "warm" && W.special && specOn(B)) v += W.special * W.hp * warmEdge(st, u, W, cavOf(st, B));   // v3.7: a warmed special's edge next turn
        if (!isKeeper(st, u)) v -= (c8 && c8.open ? c8.advance : W.advance) * E.fieldOf(st).dist(u.hex, E.fieldOf(st).FLAG[foe]); // placement for the goal (Brain 8 A3: scaled in the opening)
        else if (join) v -= W.advance * E.fieldOf(st).dist(u.hex, E.fieldOf(st).FLAG[foe]);   // Brain 7 / Brain 8 B4: the holder joins the storm
        else if (flagHolderRules(st)) v -= W.home * E.fieldOf(st).dist(u.hex, E.fieldOf(st).FLAG[team]);   // placement for defence
      }
    }
    v += W.pull * (st.pole[foe] - st.pole[team]);
    if (W.killBonus) for (const u of st.units) if (u.team === foe && u.hp <= 0) v += W.killBonus;   // Brief 067 (F060-5): extra for each enemy unit removed; our own losses keep their price
    const cv = cavOf(st, B);
    if (cv) v += cav5(st, team, W, cv);   // Brief 012: braced Cavalry's reactions, and a side with no foot unit left
    const r = risk5(st, team, B, true, riderCare51(st, team, B));
    v -= (c8 && c8.open && c8.risk !== undefined ? c8.risk : W.risk) * r;
    v += (c8 && c8.open ? c8.pressure : W.pressure) * risk5(st, foe, B);
    if (!join) v -= W.fortFlag > 0 ? fortCost(st, team, W) : W.flagDanger * Math.min(1, flagRisk(st, team, Object.assign({}, B, { weights: Object.assign({}, B.weights, { flagRisk: 1 }) })));
    if (!join && B._c13 && B._c13.team === team && !B._c13.ok && flagThreat(st, team) > 0) v -= W.fortFlag;   // Brain 13 (loneHold): the lone holder stays on a threatened flag
    if (W.fortBrace || W.fortGuard) v += fortDefence(st, team, W);   // Brief 043 (F040-3): both 0 on Brain 11
    if (W.clock) { const near = clockNear(st, W); if (near > 0) v += W.clock * near * tiebreakOutlook(st, team); }   // Brain 6 (Brief 007): the clock
    if (W.quickDrawBrace) v += quickDraw5(st, team, W);   // Brief 069 (v3.18): a braced archer's Quick Draw
    if (c7) v += lead7Value(st, team, B, c7, r);   // Brain 7 (Brief 019)
    if (c8) v -= approach8Cost(st, team, B, c8);   // Brain 8 (Brief 022)
    if (c9) { if (c9.values) v += victory9Term(st, team, B); if (c9.spend) v -= spend9Cost(st, team, B); }   // Brain 9 (Brief 020)
    return v;
  }

  /** Brief 069 (v3.18, model.quickDrawBrace; the Editor's rule, F069-2): each braced Light Ranged of `team` with its
      Quick Draw ready is worth quickDrawBrace x Quick Draw's damage x model.hp, only when bracing pays: all three of
      1. an enemy could hit it from 2 or 3 hexes next turn, and it would survive that hit (quickDrawFoe5);
      2. no enemy that attacks only from next to it could get next to it next turn (a warmed Javelin counts as ranged);
      3. no enemy is within its own range, so it gives up no shot. 0 on every rule set without Quick Draw. */
  function quickDraw5(st, team, W) {
    let v = 0;
    for (const u of E.alive(st)) {
      if (u.team !== team || !u.braced || u.quickDrawUsed || E.card(st, u).brace !== "quickDraw") continue;
      const amount = E.quickDrawAmount(st, u);
      if (!(amount > 0)) continue;
      const foes = E.alive(st).filter((e) => e.team !== team), range = E.card(st, u).range, F = E.fieldOf(st);
      if (foes.some((e) => F.dist(e.hex, u.hex) <= range)) continue;
      if (foes.some((e) => meleeOnly5(st, e) && canThreaten(st, e, u.hex, e.sp === "warm" ? 1 : undefined))) continue;
      if (foes.some((e) => quickDrawFoe5(st, e, u))) v += W.quickDrawBrace * amount * W.hp;
    }
    return v;
  }
  /** An enemy that can attack only from next to its target next turn: not Ranged, no Reach, no warmed Javelin. */
  function meleeOnly5(st, e) {
    const c = E.card(st, e);
    return !(c.range > 1) && c.trait !== "reach" && !(e.sp === "warm" && reachNext(st, e) > 1);
  }
  /** Could `e` hit the braced `u` from 2 or 3 hexes next turn (a Ranged unit not reloading, Reach, a warmed Arrow Storm or
      Javelin), and would `u` survive it? The hit is the bot's usual average, its warmed special's where that is harder;
      Reach and Javelin are worked out from 2 hexes away, so their Reach penalty counts. */
  function quickDrawFoe5(st, e, u) {
    const c = E.card(st, e), ranged = c.range > 1, warm = e.sp === "warm" && reachNext(st, e) > 1;
    if (c.reload && e.attackedThis) return false;
    const F = E.fieldOf(st), near = ranged ? e.hex : F.NBRS[u.hex].flatMap((h) => F.NBRS[h]).find((h) => F.dist(h, u.hex) === 2);
    const b = E.breakdown(st, e, u, near);
    let hit = 0;
    if ((ranged || c.trait === "reach") && canThreaten(st, e, u.hex, Math.min(3, reachNormal5(c)))) hit = avgDamage(st, b.value, b.dodge);
    if (warm && canThreaten(st, e, u.hex, Math.min(3, reachNext(st, e)))) hit = Math.max(hit, st.rs.game.minDamage, b.value * (1 - (E.specialOf(st, e) === "arrowStorm" ? 0 : b.dodge) / 100) * specMult(st, e, u));
    return hit > 0 && hit < E.effHp(st, u) - 1e-9;
  }
  const reachNormal5 = (c) => (c.range > 1 ? c.range : c.trait === "reach" ? 2 : 1);
  /** Brief 012 (Cavalry, Brain 11's cav settings): what value5 adds on a rule set with the Cavalry rules.
      Trample: a braced HC with its Trample ready is worth trampleBrace times Trample's damage while an enemy melee unit
      could reach it next turn. Pursuit: a braced LC with its Pursuit ready, pursuitBrace times Pursuit's damage for each
      enemy next to it (up to 2), since those must take it to leave. Last foot unit: a side with no foot unit left can't
      hold its flag again (4.8), which costs lastFoot times the flag points it has left (the enemy's the same, as a gain). */
  function cav5(st, team, W, cv) {
    const G = E.fieldOf(st), g = st.rs.game;
    let v = 0;
    for (const u of E.alive(st)) {
      if (u.team !== team || !u.braced) continue;
      const c = E.card(st, u);
      if (c.brace === "trample" && !u.trampleUsed && cv.trampleBrace) {
        if (E.alive(st).some((e) => e.team !== team && E.card(st, e).range === 1 && canThreaten(st, e, u.hex))) v += cv.trampleBrace * W.hp * E.trampleAmount(st, u, u.hp);
      } else if (c.brace === "pursuit" && !u.pursuitUsed && (cv.pursuitBrace || cv.pursuitSetup)) {
        if (cv.pursuitBrace) {
          const near = E.alive(st).filter((e) => e.team !== team && G.dist(e.hex, u.hex) === 1).length;
          v += cv.pursuitBrace * W.hp * E.half(c.str * (g.pursuitDamagePct || 0) / 100) * Math.min(2, near);
        }
        // Brief 051 (cav.pursuitSetup): pursuitSetup x (Pursuit's damage x model.hp + the Pursued Stamina loss x
        // model.stamina) for each enemy next to it with an open hex (empty, not a flag) not next to the rider: it can
        // step away, so it must choose between taking the Pursuit and staying. 0 (Brain 13): nothing.
        if (cv.pursuitSetup) {
          const occ = new Set(E.alive(st).map((x) => x.hex));
          const n = E.alive(st).filter((e) => e.team !== team && G.dist(e.hex, u.hex) === 1 && G.NBRS[e.hex].some((h) => !occ.has(h) && !G.onFlag(h) && G.dist(h, u.hex) !== 1)).length;
          v += cv.pursuitSetup * (W.hp * E.half(c.str * (g.pursuitDamagePct || 0) / 100) + (W.stamina || 0) * (g.pursuitStamina || 0)) * n;
        }
      }
    }
    if (cv.lastFoot) for (const t of [team, E.foeOf(team)]) {
      if (E.alive(st).some((u) => u.team === t && !isMounted(E.card(st, u)))) continue;
      v += (t === team ? -1 : 1) * cv.lastFoot * W.pull * E.flagLeft(st, t);
    }
    return v;
  }
  /** Brief 060 (Brain 17, cav.weaveTaps 1, on rule sets with the weave): Breakaway's tap pool is every enemy in reach
      (off a flag), of any type, nearest first, at most 3 (the same cap): an enemy can be hit from the side from the hex
      next to it, so its reach is the rider's steps plus one. Null otherwise (the old pool: Ranged or Light foot only). */
  const weaveOn = (s, cv) => !!(cv && cv.weaveTaps && s.rs.switches.breakawayWeave);
  function weavePool(s, u, foes, near, steps, cv) {
    if (!weaveOn(s, cv)) return null;
    return foes.filter((e) => near(e) <= steps + 1).sort((a, b) => near(a) - near(b) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0)).slice(0, 3);
  }
  /** Whether a tap list (a, then b or none, then the strike t) could fit the rider's steps: the old sum (each tap ridden
      over, landing next to t) or, for the weave pool, the same with each tap passed one hex short (from the side). A
      quick filter only: the engine's plan decides. */
  function weaveFits(s, G, near, steps, cv) {
    const old = (a, b, t) => (b ? near(a) + G.dist(a.hex, b.hex) + G.dist(b.hex, t.hex) : near(a) + G.dist(a.hex, t.hex)) - 1 <= steps;
    if (!weaveOn(s, cv)) return old;
    const leg = (d, slack) => Math.max(0, d - slack);
    return (a, b, t) => (b ? leg(near(a), 1) + leg(G.dist(a.hex, b.hex), 2) + leg(G.dist(b.hex, t.hex), 2) : leg(near(a), 1) + leg(G.dist(a.hex, t.hex), 2)) <= steps;
  }
  /** Brief 012: Charge and Breakaway candidates for `uid` from position `s0`, the best rideCands by the engine's exact
      damage (ridePreview). Charge: every ride end and target (chargeRides). Breakaway: each enemy in reach struck directly,
      through one or two soft enemies (Ranged or Light, never Cavalry or Anti-Cavalry) ridden over, and one landing of its
      own choosing per target (the empty hex beside it with the fewest other enemies next to it). Returns actions. */
  function rideCands5(s0, team, B, uid, cv) {
    const u = E.unitByUid(s0, uid), kind = E.specialOf(s0, u), G = E.fieldOf(s0), W = B.model, out = [];
    const score = (p) => {
      let q = 0;
      for (const h of p.hits) { const x = E.unitByUid(s0, h.uid); q += Math.min(h.dmg, h.hpBefore) * W.hp + (h.kills ? W.unit + E.ucOf(s0.rs, E.card(s0, x)) + (W.killBonus || 0) : 0); }
      if (p.parry) q -= p.parry.amount * W.hp;
      if (p.trample) q -= p.trample.amount * W.hp;
      return q;
    };
    if (kind === "charge") {
      for (const r of E.chargeRides(s0, u)) for (const t of r.targets) {
        const p = E.ridePreview(s0, u, E.unitByUid(s0, t.target), { from: r.from, ride: r });
        if (p) out.push({ a: { type: "special", uid, target: t.target, from: r.from }, q: score(p) });
      }
    } else if (kind === "breakaway") {
      const c = E.card(s0, u), g = s0.rs.game;
      const steps = Math.max(0, Math.min(E.capOf(s0, u) - u.moved, Math.floor((Math.min(u.stam, s0.cmd) - g.attackCost) / c.hexCost + 1e-9)));
      const foes = E.alive(s0).filter((e) => e.team !== team && !G.onFlag(e.hex));
      const near = (x) => G.dist(u.hex, x.hex);
      const targets = foes.filter((t) => near(t) <= steps + 1).sort((a, b) => near(a) - near(b)).slice(0, 4);
      const soft = weavePool(s0, u, foes, near, steps, cv) || foes.filter((e) => near(e) <= steps && !isMounted(E.card(s0, e)) && E.card(s0, e).trait !== "reach" && (E.card(s0, e).range > 1 || classOf(E.card(s0, e)) === "light"))
        .sort((a, b) => near(a) - near(b)).slice(0, 3);
      const fits = weaveFits(s0, G, near, steps, cv);
      const occ = new Set(E.alive(s0).map((x) => x.hex));
      for (const t of targets) {
        const taps = [[]];
        for (const a of soft) if (a !== t && fits(a, null, t)) taps.push([a.hex]);
        for (let i = 0; i < soft.length; i++) for (let j = 0; j < soft.length; j++) {
          const a = soft[i], b = soft[j];
          if (i === j || a === t || b === t || !fits(a, b, t)) continue;
          taps.push([a.hex, b.hex]);
        }
        const land = G.NBRS[t.hex].filter((h) => !occ.has(h) && !G.onFlag(h)).map((h) => ({ h, n: foes.filter((e) => e !== t && G.dist(e.hex, h) === 1).length }))
          .sort((a, b) => a.n - b.n || G.dist(u.hex, a.h) - G.dist(u.hex, b.h))[0];
        if (land) taps.push([land.h]);
        const seen = new Set();
        for (const tp of taps) {
          const plan = E.breakawayPlan(s0, u, tp, t);
          if (plan.why || plan.removed) continue;
          const key = plan.path.join(".");
          if (seen.has(key)) continue;
          seen.add(key);
          const p = E.ridePreview(s0, u, t, { taps: tp, plan });
          if (p) out.push({ a: { type: "special", uid, target: t.uid, taps: tp }, q: score(p) });
        }
      }
    }
    out.sort((x, y) => y.q - x.q);
    return out.slice(0, cv.rideCands || 12).map((x) => x.a);
  }

  // ---------- Brain 8: safe approach, respect for a warmed special, opening tempo, holder joins (Brief 022) ----------
  // A copy of Brain 5 plus four behaviours, each behind a switch in B.approach. approach8Context reads the board when a
  // plan is made (start of the turn and after each roll), so nothing is carried between turns. With all four off it
  // returns null and every Brain 5 sum runs exactly as before.
  /** The opening (A3): no unit has taken damage or been removed, and no flag has been pulled or hit. */
  function opening8(st) {
    return st.pole.N <= 1e-9 && st.pole.S <= 1e-9 && st.units.every((u) => u.hp >= u.maxHp - 1e-9);
  }
  /** Brief 067 (approach.standoff): the side-turns ended since the last one with an attack, special or pull by either side,
      from the match's own action list; 0 once one has happened this side-turn. */
  function quiet18(st) {
    let ends = 0;
    for (let i = (st.actions || []).length - 1; i >= 0; i--) {
      const t = st.actions[i].type;
      if (t === "end") ends++;
      else if (t === "attack" || t === "special" || t === "pull") return Math.max(0, ends - 1);   // the End turn of that side-turn itself doesn't count
    }
    return ends;
  }
  /** Brief 067: the share of its fear it keeps: 1 up to quietStart quiet side-turns, then falling evenly over the next 4 to
      (1 - standoff). 1 during the opening (no unit hurt, no flag touched) and with standoff 0. */
  function fear18(st, A) {
    if (!A || !A.standoff || opening8(st)) return 1;
    const f = Math.max(0, Math.min(1, (quiet18(st) - (A.quietStart || 0)) / 4));
    return 1 - Math.min(1, A.standoff) * f;
  }
  /** The brain with model.risk and approach.warmedRespect at that share; the brain itself when nothing changes. */
  function standoff18(st, B) {
    const k = fear18(st, B.approach);
    if (k === 1) return B;
    return Object.assign({}, B, { model: Object.assign({}, B.model, { risk: B.model.risk * k }), approach: Object.assign({}, B.approach, { warmedRespect: B.approach.warmedRespect * k }) });
  }
  function approach8Context(st, B) {
    const A = B.approach;
    if (!A || !(A.holderJoins || A.safe || A.respect || A.tempo)) return null;
    const team = st.toMove, foe = E.foeOf(team), W = B.model;
    const c = { team, join: false, race: null, open: false, tempo: 0, advance: W.advance, hold: 0, firstStrike: A.safe ? A.firstStrike : 0, respect: A.respect ? A.warmedRespect : 0 };
    if (A.respect && A.respectOnce) c.once = true;   // Brief 067: each warm special charges one unit
    if (A.holderJoins && flagHolderRules(st)) {   // B4, exactly as Brain 7's (lead7Context), without B1
      const k = keeperOf(st, foe);
      const others = E.alive(st).filter((u) => u.team === foe && !(k && k.uid === u.uid));
      if (k && !others.length) { c.race = race7(st, team, B); c.join = c.race.ok; }
    }
    if (A.tempo && opening8(st)) {
      const t = Math.max(-1, Math.min(1, (st.first === team ? A.tempoFirst : A.tempoSecond) || 0));
      if (t) {
        c.open = true; c.tempo = t;
        c.advance = W.advance * (1 + t);              // +1: twice the pull forward; -1: none
        c.hold = t < 0 ? -t * W.advance : 0;          // -1: each hex beyond its deploy area costs what a hex of advance is worth
        c.pressure = W.pressure * (1 + Math.max(0, t));   // +1: twice the value of threats it could make next turn (close to strike first)
        if (!A.safe && t > 0) c.risk = W.risk * (1 - t / 2);   // A1 off: +1 halves its fear of damage taken instead (A1's caution is what the slider scales when A1 is on)
        c.firstStrike *= 1 - t;                       // +1: no first-strike caution; -1: twice as much
        if (c.hold) c.zone = E.deployZone(st, team);
      }
    }
    return c;
  }
  /** A1's first strike on `u` next turn: the enemy that can reach it with the biggest expected hit (normal attack; a warmed
      special is left to A2 when A2 is on), and whether a friend of `u` could hit that enemy back next turn. */
  function firstStrike8(st, u, skipWarm) {
    let best = 0, by = null;
    for (const e of E.alive(st)) {
      if (e.team === u.team || (skipWarm && e.sp === "warm") || !canThreaten(st, e, u.hex)) continue;
      const d = expectedHit(st, e, u);
      if (d > best) { best = d; by = e; }
    }
    const answered = !!by && E.alive(st).some((f) => f.team === u.team && f.uid !== u.uid && canThreaten(st, f, by.hex));
    return { d: best, by, answered };
  }
  /** Brain 8's cost for a position (taken off Brain 5's value): A1 first strikes, A2 warmed specials, A3's hold. */
  function approach8Cost(st, team, B, c8) {
    const W = B.model, G = E.fieldOf(st), k = keeperOf(st, team);
    let cost = 0;
    const lose = (u, d) => { const hp = E.effHp(st, u); return W.hp * Math.min(d, hp) + (d >= hp - 1e-9 ? W.unit : 0); };
    const warm = c8.respect && specOn(B) ? E.alive(st).filter((e) => e.team !== team && e.sp === "warm") : [];
    for (const u of E.alive(st)) {
      if (u.team !== team || (k && k.uid === u.uid)) continue;   // the holder stays on its flag either way
      // A1: left where an enemy strikes first, without having struck this turn and with no friend to answer
      if (c8.firstStrike && !u.attackedThis) {
        const f = firstStrike8(st, u, warm.length > 0);
        if (f.d > 0 && !f.answered) cost += c8.firstStrike * lose(u, f.d);
      }
      // A2: the full damage of the worst warmed special that can reach it next turn (none on a flag hex)
      if (warm.length && !c8.once && !E.isHolder(st, u)) {
        let d = 0;
        for (const e of warm) if (canThreaten(st, e, u.hex, reachNext(st, e))) d = Math.max(d, specHit(st, e, u, undefined, arcPairOn(st, B)));
        if (d > 0) cost += c8.respect * lose(u, d);
      }
      // A3, sitting back: each hex beyond its own deploy area
      if (c8.hold) cost += c8.hold * Math.min(...c8.zone.map((h) => G.dist(u.hex, h)));
    }
    // Brief 067 (approach.respectOnce): a warmed special fires at one unit, so each charges only the unit in its reach
    // where it would cost us most, with Charge and Breakaway at the brain's own guesses (chargeGuess, breakGuess).
    if (c8.once) for (const e of warm) {
      let worst = 0;
      for (const u of E.alive(st)) {
        if (u.team !== team || (k && k.uid === u.uid) || E.isHolder(st, u) || !canThreaten(st, e, u.hex, reachNext(st, e))) continue;
        worst = Math.max(worst, lose(u, specHit(st, e, u, cavOf(st, B), arcPairOn(st, B))));
      }
      cost += c8.respect * worst;
    }
    return cost;
  }

  // ---------- Brain 7: know the lead, keep it, storm together (Brief 019) ----------
  // A copy of Brain 5 plus five behaviours, each behind a switch in B.lead. All of them read the board as it stands when
  // the plan is made (lead7Context, at the start of the turn and after each roll), so nothing is carried between turns.
  // With all five off, lead7Context returns null and every Brain 5 sum runs exactly as before.
  const beingsOf = (st, u) => E.ucOf(st.rs, E.card(st, u));   // Brief 055: riderUC
  /** B1: material, the sum over a side's units other than its holder (the designated keeper, stable while the bot looks
      ahead) of unit cap × share of HP left. */
  function material7(st, team) {
    const k = keeperOf(st, team); let m = 0;
    for (const u of E.alive(st)) if (u.team === team && !(k && k.uid === u.uid)) m += beingsOf(st, u) * Math.max(0, u.hp) / (u.maxHp || 1);
    return m;
  }
  const reachOf = (c) => (c.range > 1 ? c.range : (c.trait === "reach" ? 2 : 1));
  /** Hexes a unit can walk this turn (now) or on a full later turn and still pay for an attack: movement cap, Stamina,
      Command. Blockers and zones are left out. */
  function steps7(st, u, now) {
    const c = E.card(st, u), g = st.rs.game;
    if (now) return Math.max(0, Math.min(E.capOf(st, u) - (u.moved || 0), Math.floor((Math.min(u.stam, st.cmd) - g.attackCost) / c.hexCost + 1e-9)));
    return Math.max(0, Math.min(E.capOf(st, u), Math.floor((Math.min(E.baseStamina(st, u), E.commandFor(st, u.team, "full")) - g.attackCost) / c.hexCost + 1e-9)));
  }
  /** Turns (1 = the first turn counted) until `u` can stand on one of `hexes` and still act there. `nowFirst`: the first
      turn is this one (u's side is moving and u hasn't finished); otherwise its next turn, from the Stamina it starts with. */
  function turnsTo7(st, u, hexes, nowFirst) {
    const d = Math.min(...[...hexes].map((h) => E.fieldOf(st).dist(u.hex, h)));
    if (d === 0) return 1;
    const c = E.card(st, u), g = st.rs.game;
    const first = nowFirst ? steps7(st, u, true) : Math.max(0, Math.min(E.capOf(st, u), Math.floor((Math.min(E.nextStamina(st, u), E.commandFor(st, u.team, "full")) - g.attackCost) / c.hexCost + 1e-9)));
    if (d <= first) return 1;
    const full = steps7(st, u, false);
    return full > 0 ? 1 + Math.ceil((d - first) / full) : Infinity;
  }
  /** B4's race check: can our storm, with our holder joining, bring the enemy flag down before the enemy holder walks to
      our goal zone and pulls our flag down (from its base minus damage already on it)? Counts Command, Stamina and
      movement cap. Mark and other blockers are left out: they would only slow the enemy holder, and the check never
      assumes it can't come. Our turn k comes before the enemy's turn k. */
  function race7(st, team, B) {
    const foe = E.foeOf(team), them = E.holderOf(st, foe) || keeperOf(st, foe);
    if (!them) return { ok: true, us: 0, them: Infinity };
    const pool = E.effHp(st, them), goalFoe = E.fieldOf(st).GOAL[foe], now = st.toMove === team;
    const ours = E.alive(st).filter((u) => u.team === team).map((u) => ({ k: turnsTo7(st, u, goalFoe, now && !u.done), d: expectedHit(st, u, them) }));
    let us = Infinity;
    for (let k = 1; k <= 40; k++) { let dmg = 0; for (const o of ours) if (o.k <= k) dmg += o.d * (k - o.k + 1); if (dmg >= pool - 1e-9) { us = k; break; } }
    const pv = avgDamage(st, E.pullValue(st, them).value);   // it pulls once a turn from our goal zone
    const left = E.flagLeft(st, team);
    const arrive = turnsTo7(st, them, E.fieldOf(st).GOAL[team], false);
    const theirs = pv > 0 && isFinite(arrive) ? arrive + Math.ceil(left / pv - 1e-9) - 1 : Infinity;
    return { ok: us <= theirs, us, them: theirs };
  }
  /** Units of `team` (other than its keeper) that could attack the enemy holder this turn: they stand in, or can walk
      into, the enemy goal zone with an attack still paid for. */
  function strikersNow7(st, team) {
    const foe = E.foeOf(team), k = keeperOf(st, team);
    return E.alive(st).filter((u) => u.team === team && !u.done && !(k && k.uid === u.uid) && turnsTo7(st, u, E.fieldOf(st).GOAL[foe], true) === 1).length;
  }
  /** ...and those that could by next turn: walking this turn (if it still can) and attacking next turn. */
  function strikersNext7(st, team) {
    const foe = E.foeOf(team), k = keeperOf(st, team), now = st.toMove === team;
    return E.alive(st).filter((u) => u.team === team && !(k && k.uid === u.uid) && (now && !u.done ? turnsTo7(st, u, E.fieldOf(st).GOAL[foe], true) <= 2 : turnsTo7(st, u, E.fieldOf(st).GOAL[foe], false) === 1)).length;
  }
  /** Brain 7's reading of the board when a plan is made: the lead, ahead or behind, storm or hold (B6), whether a strike
      on the holder should wait (B3), whether to regroup (B5) and whether the holder may join (B4). Null when Brain 7's
      behaviours are all off (or B1 is off), so it plays as Brain 5. */
  function lead7Context(st, B) {
    const L = B.lead;
    if (!L || !L.lead) return null;
    const team = st.toMove, foe = E.foeOf(team), lim = E.turnLimit(st);
    const ours = material7(st, team), theirs = material7(st, foe), lead = ours - theirs;
    const ahead = lead >= L.aheadAt - 1e-9, behind = lead <= -L.aheadAt + 1e-9;
    const flagAhead = st.pole[foe] > st.pole[team] + 1e-9;   // more damage on their flag than on ours
    const turnsLeft = lim - st.turn + 1;                     // this turn included
    const c = { team, ours, theirs, lead, ahead, behind, flagAhead, both: ahead && flagAhead, turnsLeft, care: false, storm: false, hold: false, strikeOK: true, regroup: false, join: false, need: null, race: null };
    if (ahead && L.care) c.care = true;
    if (ahead && L.storm) {
      if (flagAhead && lead < L.stormLead - 1e-9) c.hold = true;
      else {
        c.storm = true;
        const nowN = strikersNow7(st, team), nextN = strikersNext7(st, team);
        c.strikeOK = nowN >= L.stormMin || nextN <= nowN || turnsLeft <= 1;
        c.strikers = { now: nowN, next: nextN };
      }
    } else if (ahead && flagAhead && lead < L.stormLead - 1e-9) c.hold = true;
    if (behind && L.regroup) {
      const k = keeperOf(st, team);
      const units = E.alive(st).filter((u) => u.team === team && !(k && k.uid === u.uid));
      const need = units.length ? Math.max(...units.map((u) => turnsTo7(st, u, E.fieldOf(st).GOAL[foe], !u.done))) : Infinity;
      c.need = need;
      c.regroup = isFinite(need) && turnsLeft >= need + L.regroupSpare;
    }
    if (L.holderJoins && flagHolderRules(st)) {
      const k = keeperOf(st, foe);
      const others = E.alive(st).filter((u) => u.team === foe && !(k && k.uid === u.uid));
      if (k && !others.length) { c.race = race7(st, team, B); c.join = c.race.ok; }
    }
    return c;
  }
  /** Brain 7's extra value for a position (added to Brain 5's): B1 the lead ratio, B2 extra fear of damage when ahead,
      B3 gathering for the storm, B5 staying together while regrouping. `r` is Brain 5's risk5 for this position. */
  function lead7Value(st, team, B, c7, r) {
    const L = B.lead, W = B.model, foe = E.foeOf(team);
    let v = 0;
    const ours = material7(st, team), theirs = material7(st, foe);
    if (ours + theirs > 0) v += L.leadWeight * (ours - theirs) / (ours + theirs);
    if (c7.care && L.aheadCaution !== 1) v -= (L.aheadCaution - 1) * W.risk * r;
    if (c7.storm && L.gather) v += L.gather * flagPotential(st, team);
    if (c7.storm && L.press) { const k = keeperOf(st, foe); v -= L.press * (E.flagLeft(st, foe) + (k ? Math.max(0, k.hp) : 0)); }   // B3: what's left of the holder's pool
    if (c7.regroup && L.together) {
      const k = keeperOf(st, team), units = E.alive(st).filter((u) => u.team === team && !(k && k.uid === u.uid));
      for (const u of units) if (!units.some((f) => f !== u && E.fieldOf(st).dist(f.hex, u.hex) <= 2)) v -= L.together;
    }
    return v;
  }
  /** B2 / B5: could a friend (not the attacker, not the keeper) join an attack on `t` this turn, or attack it next turn? */
  function friendJoins7(st, team, uid, t) {
    const k = keeperOf(st, team);
    return E.alive(st).some((f) => {
      if (f.team !== team || f.uid === uid || (k && k.uid === f.uid)) return false;
      if (!f.done && st.toMove === team && E.fieldOf(st).dist(f.hex, t.hex) <= steps7(st, f, true) + reachOf(E.card(st, f))) return true;
      return canThreaten(st, f, t.hex);
    });
  }
  /** B2 / B5: is this attack (by uid on target, from the position before it, `st`) a lone losing one? Not a likely kill
      (expected damage short of the target's effective HP and kill chance under killChance), no friend can join, and
      after it (`after`, the usual roll) Brain 5's risk reckoning expects the enemy to remove the attacker next turn. */
  function loneLosing7(st, after, team, B, uid, target, killChance) {
    const u = E.unitByUid(st, uid), t = E.unitByUid(st, target);
    if (!u || !t || t.hp <= 0) return false;
    const b = E.breakdown(st, u, t, u.hex), hp = E.effHp(st, t);
    let exp = 0, kill = 0;
    for (const [d, p] of E.dieCases(st)) { const dm = E.applyDie(st, b.value, d, b.dodge); exp += p * dm; if (dm >= hp - 1e-9) kill += p; }
    if (exp >= hp - 1e-9 || kill >= killChance - 1e-9) return false;
    if (friendJoins7(st, team, uid, t)) return false;
    const u1 = after && E.unitByUid(after, uid);
    if (!u1 || u1.hp <= 0) return true;   // the parry already removed it
    if (after.result) return false;
    const det = risk5Detail(after, team, B, true), a = [...det.acc].find(([x]) => x.uid === uid);
    return !!a && a[1] >= E.effHp(after, u1) - 1e-9;
  }
  /** Brain 7's cost on one attack in a plan (B2, B3, B5), from the position before it (`st`) and after it (`after`). */
  function attack7Cost(st, after, team, B, uid, target) {
    const c7 = B._c7, L = B.lead, W = B.model;
    if (!c7) return 0;
    const u = E.unitByUid(st, uid), t = E.unitByUid(st, target);
    if (!u || !t) return 0;
    let cost = 0;
    const worth = W.unit + W.hp * Math.max(0, u.hp);
    if ((c7.care || c7.regroup) && loneLosing7(st, after, team, B, uid, target, L.killChance)) cost += (c7.care ? L.care : L.regroup) * worth;
    if (c7.storm && !c7.strikeOK && E.isHolder(st, t)) cost += L.storm * worth;   // B3: don't strike the holder alone yet
    return cost;
  }
  // ---------- Brain 9: victory values, the spent opening and per-format settings (Brief 020) ----------
  // A copy of Brain 8 plus two behaviours, each behind its own switch: victory values (B.victory.playToFinish) and the
  // spent opening (B.spend.spendOpening). victory9Context reads the board when a plan is made (start of the turn and after
  // each roll); nothing is carried between turns. With both off it returns null and every Brain 8 sum runs as before.
  const GROUPS9 = ["model", "plan5", "lead", "approach", "victory", "spend", "planner", "weights", "settings", "cav"];   // Brief 012: cav = Cavalry knowledge and keeperPick
  const fmtCache9 = new WeakMap();
  /** Item 7 (F022-10): the brain with its per-format values for this match's format applied (B.perFormat[size]); the
      brain itself when it has none for this format, so a brain with no per-format values plays exactly as before. */
  function forFormat9(B, st) {
    const pf = B && B.perFormat; if (!pf) return B;
    const size = E.matchSize(st), o = pf[size];
    if (!o || !Object.keys(o).length) return B;
    let c = fmtCache9.get(B); if (!c) fmtCache9.set(B, (c = {}));
    if (c[size]) return c[size];
    const b = JSON.parse(JSON.stringify(B));
    for (const k in o) { const g = GROUPS9.find((x) => b[x] && Object.prototype.hasOwnProperty.call(b[x], k)); if (g) b[g][k] = o[k]; }
    return (c[size] = b);
  }
  const SCALE9 = 1e4;   // a finished game's value times this outweighs any position (positions are worth hundreds at most)
  /** The value of a finished game for `team` by the victory values. A turn-limit game decided on "fewer units lost" is a
      draw (Game Laws 2.7, locked 19 Nov), whatever the board's result says. */
  function endValue9(st, team, V) {
    const r = st.result; if (!r || !r.winner) return V.draw;
    const tl = /turn limit/.test(r.how || "");
    if (tl && !/pull damage/.test(r.how)) return V.draw;
    const won = r.winner === team;
    return tl ? (won ? V.clockWin : V.clockLoss) : (won ? V.finish : V.finished);
  }
  /** The tiebreak as the Laws now read it: flag damage only. +1 ahead, -1 behind, 0 level (fewer units lost is a draw). */
  function standing9(st, team) {
    const foe = E.foeOf(team), us = st.pole[foe], them = st.pole[team];
    return us > them ? 1 : us < them ? -1 : 0;
  }
  /** Brain 6's tiebreakOutlook on flag damage alone: the standing now, moved by the chance that a side still to play
      changes it. Flag potential counts guards as finishChance9 does (attack9). */
  function outlook9(st, team, V) {
    const foe = E.foeOf(team), s = standing9(st, team), lim = E.turnLimit(st);
    const usLeft = lim - st.turn, themLeft = lim - st.turn + (st.first === team ? 1 : 0);
    const gap = Math.abs(st.pole[foe] - st.pole[team]), p = (pot) => Math.min(1, pot / (gap + 0.5));
    let out = s;
    if (s >= 0 && themLeft > 0) out -= (s > 0 ? 2 : 1) * p(attack9(st, foe, V).flag);
    if (s <= 0 && usLeft > 0) out += (s < 0 ? 2 : 1) * p(attack9(st, team, V).flag);
    return Math.max(-1, Math.min(1, out));
  }
  /** Guards: `team`'s units other than its holder in or next to its own goal zone (the measure's definition too). */
  function guards9(st, team) {
    const G = E.fieldOf(st), goal = G.GOAL[team], h = E.holderOf(st, team);
    return E.alive(st).filter((u) => u.team === team && !(h && h.uid === u.uid) && (goal.has(u.hex) || G.NBRS[u.hex].some((x) => goal.has(x)))).length;
  }
  /** What `team` can do to the enemy flag next turn, from the board as it stands: every unit (not its holder) that can
      walk into the enemy goal zone next turn and still act hits the enemy holder or pulls an empty flag, best first; each
      enemy guard ties up `guardBlocks` of the best attackers; no more attackers than free goal-zone hexes or Command allow.
      Returns { full: damage on the pool (holder HP plus flag), flag: the flag's share as the engine splits it, need: the
      pool (or the flag left when nobody holds it) }. */
  function attack9(st, team, V) {
    const foe = E.foeOf(team), G = E.fieldOf(st), h = E.holderOf(st, foe), g = st.rs.game, goal = [...G.GOAL[foe]], fl = E.flagLeft(st, foe);
    const need = h ? E.effHp(st, h) : fl;
    const pots = [];
    for (const u of E.alive(st)) {
      if (u.team !== team || isKeeper(st, u)) continue;
      const c = E.card(st, u), steps = Math.max(0, Math.min(E.capOf(st, u), Math.floor((E.nextStamina(st, u) - g.attackCost) / c.hexCost + 1e-9)));
      if (!goal.some((x) => G.dist(u.hex, x) <= steps)) continue;
      if (h) pots.push(expectedHit(st, u, h));
      else if (canPullNext(st, u)) pots.push(avgDamage(st, E.pullValue(st, u).value));
    }
    pots.sort((a, b) => b - a);
    const blocked = guards9(st, foe) * (V.guardBlocks || 0), whole = Math.floor(blocked + 1e-9), frac = blocked - whole;
    const rest = pots.slice(whole);
    if (rest.length && frac > 0) rest[0] *= 1 - frac;
    const inGoal = E.alive(st).filter((u) => u.team === foe && goal.includes(u.hex) && !(h && h.uid === u.uid)).length;
    const room = Math.max(0, Math.min(goal.length - inGoal, Math.floor(E.commandFor(st, team, "full") / g.attackCost)));
    const full = rest.slice(0, room).reduce((a, b) => a + b, 0);
    return { full, flag: h ? full * fl / Math.max(1e-9, h.hp + fl) : full, need };
  }
  /** The chance that `team` finishes the enemy within `left` of its turns (at most 2 counted): attack9's damage against
      what must fall gives one turn's chance, scaled by the material share (a side with more units keeps its attacks
      coming: x0.5 with none, x1.5 with all). TKO is left out. */
  function finishChance9(st, team, V, left) {
    if (left <= 0) return 0;
    const a = attack9(st, team, V);
    if (a.need <= 0) return 1;
    const mU = material7(st, team), mT = material7(st, E.foeOf(team)), share = mU + mT > 0 ? mU / (mU + mT) : 0.5;
    const q = Math.min(1, (a.full / a.need) * (0.5 + share));
    return 1 - Math.pow(1 - q, Math.min(left, 2));
  }
  /** Brain 9's reading at the plan's start: which of its two behaviours apply now. Null when both are off. */
  function victory9Context(st, B) {
    const V = B.victory, S = B.spend;
    const values = !!(V && V.playToFinish), spend = !!(S && S.spendOpening) && st.turn === 1 && opening8(st);
    if (!values && !(S && S.spendOpening)) return null;
    return { team: st.toMove, values, spend };
  }
  /** Brain 9's end-of-game term: endWeight x how near the limit is x the expected value of the ending. The enemy plays
      next, so its chance to finish us comes first; what is left ends on the clock, valued by the flag-damage outlook. */
  function victory9Term(st, team, B) {
    const V = B.victory, H = V.endTurns > 0 ? V.endTurns : 0;
    if (!H || !V.endWeight) return 0;
    const lim = E.turnLimit(st), near = Math.max(0, Math.min(1, 1 - (lim - st.turn) / H));
    if (near <= 0) return 0;
    const d = victory9Detail(st, team, B);
    return V.endWeight * near * d.ev;
  }
  /** The parts of the expected ending (for the term, the tests and the Report): chances, clock outlook and value. */
  function victory9Detail(st, team, B) {
    const V = B.victory, foe = E.foeOf(team), lim = E.turnLimit(st);
    const usLeft = lim - st.turn, themLeft = lim - st.turn + (st.first === team ? 1 : 0);
    const them = finishChance9(st, foe, V, themLeft), us = finishChance9(st, team, V, usLeft) * (1 - them);
    const o = outlook9(st, team, V), clockEV = o >= 0 ? o * V.clockWin + (1 - o) * V.draw : -o * V.clockLoss + (1 + o) * V.draw;
    const clock = Math.max(0, 1 - us - them);
    return { us, them, clock, outlook: o, clockEV, ev: us * V.finish + them * V.finished + clock * clockEV };
  }
  /** The spent opening: Command left unspent on its own first turn costs spareCommand per point; units it leaves in reach
      of a warmed enemy special count that special's full damage (Brain 8's A2 reading), so spending never means walking in. */
  function spend9Cost(st, team, B) {
    const S = B.spend, A = B.approach || {};
    let cost = (S.spareCommand || 0) * Math.max(0, st.cmd);
    if (!A.respect && specOn(B)) cost += approach8Cost(st, team, B, { respect: A.warmedRespect || 1, firstStrike: 0, hold: 0 });
    return cost;
  }

  /** Brain 6 (Brief 007): how close the turn limit is, from 0 (clockTurns or more turns to go) to 1 (the last turn).
      Turns to go counts this one: on the last turn it is 0, so the weight is full. */
  function clockNear(st, W) {
    const H = W.clockTurns > 0 ? W.clockTurns : 0;
    if (!H) return 0;
    const left = E.turnLimit(st) - st.turn;
    return Math.max(0, Math.min(1, 1 - left / H));
  }
  /** Brain 6: expected flag damage `team` could do to the enemy flag on its next turn: hits on the enemy holder (the
      flag's share of the pool, as the engine splits it) or pulls on an empty flag, by every unit that can reach, each once,
      best first, as many as its Command pays for. */
  function flagPotential(st, team) {
    const foe = E.foeOf(team), h = E.holderOf(st, foe), g = st.rs.game, goal = [...E.fieldOf(st).GOAL[foe]], fl = E.flagLeft(st, foe);
    if (fl <= 0) return 0;
    const pots = [];
    for (const u of E.alive(st)) {
      if (u.team !== team || (h && u.uid === h.uid)) continue;
      // Both a pull and an attack on a held flag are made from its goal zone (engine canPullFrom, canAttackFrom), so the
      // unit must be able to walk into it next turn and still pay for the action.
      const c = E.card(st, u), steps = Math.max(0, Math.min(E.capOf(st, u), Math.floor((E.nextStamina(st, u) - g.attackCost) / c.hexCost + 1e-9)));
      if (!goal.some((x) => E.fieldOf(st).dist(u.hex, x) <= steps)) continue;
      if (h) pots.push(expectedHit(st, u, h) * fl / (h.hp + fl));
      else if (canPullNext(st, u)) pots.push(avgDamage(st, E.pullValue(st, u).value));
    }
    pots.sort((a, b) => b - a);
    return pots.slice(0, Math.max(0, Math.floor(E.commandFor(st, team, "full") / g.attackCost))).reduce((a, b) => a + b, 0);
  }
  /** Brain 6: the tiebreak as it is likely to finish, from +1 (we win it) to -1 (we lose it). It starts from the standing
      now and moves it by the chance that a side still to play can change it: the enemy's next turn against our lead, our
      next turn against our deficit (each its flag potential against the gap, plus half a point to get past it). Only
      turns still left count, so on the last turn of the second mover it is the standing itself. */
  function tiebreakOutlook(st, team) {
    const foe = E.foeOf(team), s = tiebreakStanding(st, team), lim = E.turnLimit(st);
    const usLeft = lim - st.turn, themLeft = lim - st.turn + (st.first === team ? 1 : 0);
    const gap = Math.abs(st.pole[foe] - st.pole[team]);   // flag damage between the sides; 0 when level
    const p = (pot) => Math.min(1, pot / (gap + 0.5));
    let out = s;
    if (s >= 0 && themLeft > 0) out -= (s > 0 ? 2 : 1) * p(flagPotential(st, foe));
    if (s <= 0 && usLeft > 0) out += (s < 0 ? 2 : 1) * p(flagPotential(st, team));
    return Math.max(-1, Math.min(1, out));
  }
  /** Brain 6: the tiebreak as it stands (Game Laws 2.7, engine tiebreak): +1 if `team` would win it now, -1 if it would
      lose, 0 if level. More damage on the enemy flag first (hits on its holder's pool count, F20), then fewer units lost. */
  function tiebreakStanding(st, team) {
    const w = E.tiebreak(st).winner;
    return w === team ? 1 : w ? -1 : 0;
  }
  const tryAct = (st, a, die) => { const s = E.cloneLite(st); try { E.apply(s, a, () => die || E.normalDie(st)); return s; } catch (e) { return null; } };
  /** Play an attack (and, for an evading Light unit, its best step away) on a copy. Dice: the score is the average over
      the rule set's dice; the plan carries on from the usual roll. Returns { s, acts, v } or null. */
  function attackLine(st, team, B, pre, uid, target, kind, extra) {
    let v = 0, s;
    const act = Object.assign({ type: kind || "attack", uid, target }, extra || {});   // extra (Brief 012): Charge's from, Breakaway's taps
    if (act.centre !== undefined) { delete act.target; target = (E.specialHits(st, E.unitByUid(st, uid), act.centre)[0] || {}).uid; }   // Brief 041: a hex centre; Brain 7 reads its first hit
    if (act.type === "special") {   // v3.7: no dice. It must beat the normal attack by the margin (model.specialMargin).
      s = tryAct(st, act); if (!s) return null;
      markKill51(st, s, uid, B);   // Brief 051 (riderCaution): a rider whose attack removed an enemy
      v = value5(s, team, B) - (B.model.specialMargin || 0);
    } else {
      for (const [d, p] of E.dieCases(st)) { const s1 = tryAct(st, act, d); if (!s1) return null; markKill51(st, s1, uid, B); v += p * value5(s1, team, B); }
      s = tryAct(st, act); markKill51(st, s, uid, B);
    }
    const acts = pre.concat([act]);
    const u = s && E.unitByUid(s, uid);
    if (u && u.hp > 0 && hold14(s, B) === 2 && E.options(s, uid).evading) { /* Brain 14, holdEvade 2: the step waits until no other unit can act */ }
    else if (u && u.hp > 0 && E.options(s, uid).evading) {
      // Evade: the step that scores best, or none
      let best = { s, v: value5(s, team, B), h: null };
      const steps = E.options(s, uid).moves;
      for (const h in steps) { const s2 = tryAct(s, { type: "move", uid, to: h }); if (s2) { const v2 = value5(s2, team, B); if (v2 > best.v) best = { s: s2, v: v2, h }; } }
      if (best.h) { v += best.v - value5(s, team, B); s = best.s; acts.push({ type: "move", uid, to: best.h }); }
      // Brain 6 (Brief 007): an adjacent attack that leaves no legal Evade step (movement, Stamina or Command used up on
      // the approach, tackle, no free hex) leaves the attacker beside a target that can hit back. It costs `evade` times
      // that target's expected hit on it next turn, so the plan prefers approaches that keep a step.
      else if (B.model.evade && !Object.keys(steps).length) { const t = E.unitByUid(s, target); if (t && t.hp > 0) v -= B.model.evade * expectedHit(s, t, u); }
    }
    // Brain 7 (Brief 019): lone losing attacks (B2, B5) and lone strikes on the holder (B3), judged after any Evade step
    const pen = B._c7 && s ? -attack7Cost(st, s, team, B, uid, target) : 0;
    if (pen) v += pen;
    return s ? { s, acts, v, pen } : null;
  }
  /** v3.7: the cost (value points) the plan books for a warm-up: the Stamina and Command it spends this turn. */
  const warmPen = (B) => B.model.warmCost || 0;
  /** Every whole activation of one unit from position st: [{ acts, s, v }]. */
  function activations5(st, team, B, uid) {
    const u = E.unitByUid(st, uid); if (!u || u.hp <= 0 || u.done) return [];
    // Brief 033: each activation carries `cost`, the positions scored since the one before it (what working it out again
    // later in the plan costs, about). Speed bookkeeping only: nothing reads it unless the brain has a work cap.
    let mark;
    const o = E.options(st, uid), out = [], add = (x) => { if (x) { x.cost = stats5.values - mark; out.push(x); } mark = stats5.values; };
    out.push({ acts: [], s: st, v: value5(st, team, B), cost: 0 });   // do nothing
    mark = stats5.values;
    if (o.evading) { for (const h in o.moves) { const s1 = tryAct(st, { type: "move", uid, to: h }); if (s1) add({ acts: [{ type: "move", uid, to: h }], s: s1, v: value5(s1, team, B) }); } return out; }
    const cv = cavOf(st, B), rides = cv && cv.rides && (E.specialOf(st, u) === "charge" || E.specialOf(st, u) === "breakaway");
    // Brief 012: a rider's ride candidates (its own hex here; its best few move hexes below, never every move hex)
    const rideFrom = (s0, pre) => { for (const a of rideCands5(s0, team, B, uid, cv)) add(attackLine(s0, team, B, pre, uid, a.target, "special", a.from !== undefined ? { from: a.from } : { taps: a.taps })); };
    const fromHere = (s0, pre) => {
      const o0 = E.options(s0, uid);
      for (const a of o0.attacks) add(attackLine(s0, team, B, pre, uid, a.target));
      if (o0.special && specOn(B)) {   // v3.7 (Brief 011): fire at every legal target; warm up (no attack, pull or brace after)
        if (o0.special.fire && rides) { if (!pre.length) rideFrom(s0, pre); }
        else if (o0.special.fire) for (const t of o0.special.targets) add(attackLine(s0, team, B, pre, uid, t.target, "special"));
        // Brief 041 (model.arcEmpty, v3.12): every legal hex centre too, each played through the engine and scored as any special
        if (o0.special.fire && o0.special.centres && arcEmptyOn(s0, B)) for (const c of o0.special.centres) add(attackLine(s0, team, B, pre, uid, undefined, "special", { centre: c.centre }));
        if (o0.special.warmup) { const s1 = tryAct(s0, { type: "warmup", uid }); if (s1) add({ acts: pre.concat([{ type: "warmup", uid }]), s: s1, v: value5(s1, team, B) - warmPen(B) }); }
      }
      if (o0.brace) { const s1 = tryAct(s0, { type: "brace", uid }); if (s1) add({ acts: pre.concat([{ type: "brace", uid }]), s: s1, v: value5(s1, team, B) }); }
      if (o0.pull) { let v = 0; for (const [d, p] of E.dieCases(s0)) { const s1 = tryAct(s0, { type: "pull", uid }, d); if (s1) v += p * value5(s1, team, B); } const s1 = tryAct(s0, { type: "pull", uid }); if (s1) add({ acts: pre.concat([{ type: "pull", uid }]), s: s1, v }); }
    };
    fromHere(st, []);
    const moved = [];
    for (const h in o.moves) {
      const s1 = tryAct(st, { type: "move", uid, to: h }); if (!s1) continue;
      const mv = [{ type: "move", uid, to: h }];
      const m1 = { acts: mv, s: s1, v: value5(s1, team, B) };
      add(m1); moved.push(m1);
      const u1 = E.unitByUid(s1, uid); if (u1 && u1.hp > 0 && !u1.done) fromHere(s1, mv);
    }
    if (rides && o.special && o.special.fire) {
      const best = moved.slice().sort((x, y) => y.v - x.v).slice(0, cv.rideHexes || 0);
      for (const m1 of best) { const u1 = E.unitByUid(m1.s, uid); if (u1 && u1.hp > 0 && !u1.done && E.fireBlock(m1.s, u1) === null) rideFrom(m1.s, m1.acts); }
    }
    // v3.7: warm up, then move. Same end state as moving first, so it is tried after the best few moves only.
    if (o.special && o.special.warmup && specOn(B)) {
      moved.sort((x, y) => y.v - x.v);
      for (const m1 of moved.slice(0, (B.plan5 && B.plan5.warmMoves) || 4)) {
        const s2 = tryAct(m1.s, { type: "warmup", uid }); if (s2) add({ acts: [{ type: "warmup", uid }].concat(m1.acts), s: s2, v: value5(s2, team, B) - warmPen(B) });
      }
    }
    return out;
  }
  /** Replay a list of actions on a copy; null if any is refused (an attack uses the usual roll). */
  function replay5(st, acts) { let s = st; for (const a of acts) { s = tryAct(s, a); if (!s) return null; } return s; }
  /* Brief 033: the work cap (plan5.workCap, F24). The widths a capped plan may use, widest first: the brain's own search,
     then fewer choices per unit, then a narrower beam, down to 1 and 1 (each unit's best activation, in the best order
     found). Worked out from the position and the budget alone, never from a clock, so every device picks the same move. */
  function widths5(M, K) {
    const out = [];
    for (let m = M; m >= 1; m--) out.push([m, K]);
    for (let k = K - 1; k >= 1; k--) out.push([1, k]);
    return out;
  }
  /** About how many positions the beam scores at width (m, k): each unit's m best activations, worked out again (their
      menu cost) for each of k plans at every depth after the first, with fewer units left at each depth. */
  function beamCost5(menu, m, k, n) {
    if (n <= 1) return 0;
    let sum = 0;
    for (const keep of menu.values()) { let i = 0; for (const a of keep) { if (!a.acts.length) continue; if (i++ >= m) break; sum += a.cost || 1; } }
    return k * sum * (n - 1) / 4;   // measured (brief 033, 7v7): about the beam's real cost at full width (median)
  }
  /** The menu a search keeping m choices per unit would have built (the same rule as planTurn5's): the m best distinct
      activations, and doing nothing added when none of them is doing nothing. */
  function trimMenu5(keep, m, st) {
    const out = keep.filter((a) => !a.added).slice(0, m);
    if (!out.some((a) => !a.acts.length)) out.push({ acts: [], s: st, v: 0, added: true });
    return out;
  }
  /** Brain 5 family's whole-turn plan. `cap` (Brief 033, only with plan5.workCap): { left } positions this plan may score;
      the plan picks the widest search that fits and sets cap.width. `only`: plan these units only (a fallback). */
  /** The brain as a plan reads it: this format's values and the board read once (Brains 7, 8, 9, 13). */
  function context5(st, B) {
    if (B.perFormat) B = forFormat9(B, st);   // Brain 9 (Brief 020, F022-10): this format's own values, if it has any
    if (B.approach && B.approach.standoff) B = standoff18(st, B);   // Brief 067: a long quiet stretch lowers its fear
    if (B.lead) { const c7 = lead7Context(st, B); if (c7) B = Object.assign({}, B, { _c7: c7 }); }   // Brain 7: read the lead once per plan
    if (B.approach) { const c8 = approach8Context(st, B); if (c8) B = Object.assign({}, B, { _c8: c8 }); }   // Brain 8: read the board once per plan
    if (B.victory || B.spend) { const c9 = victory9Context(st, B); if (c9) B = Object.assign({}, B, { _c9: c9 }); }   // Brain 9: read the board once per plan
    if (B.model && B.model.loneHold) { const c13 = lone13Context(st, B); if (c13) B = Object.assign({}, B, { _c13: c13 }); }   // Brain 13 (Brief 049): a lone holder's race, once per plan
    { const k51 = kills51(st, B); if (k51) B = Object.assign({}, B, { _k51: k51 }); }   // Brief 051 (riderCaution): riders that have already killed this turn
    return B;
  }
  /** Brain 14 (Brief 050): model.holdEvade where it can fire (a rule set with bankEvade), else 0. 1: a pending Evade is a
      step-only activation the plan may put after other units' actions; 2 (lab only): every Evade is held until no other
      unit can act; 3 (Brief 067): as 1, but only while mayHold18 allows. 0, or any rule set without bankEvade: an Evade is now or never, as Brains 5 to 13 play it. */
  const hold14 = (st, B) => (B.model && B.model.holdEvade && st.rs.switches && st.rs.switches.bankEvade ? B.model.holdEvade : 0);
  /** Is `uid` waiting on its Evade in position s? (Cheap: read the unit, not the options.) */
  const waiting14 = (s, uid) => { const u = E.unitByUid(s, uid); return !!(u && u.hp > 0 && !u.done && u.evadeFrom); };
  /** Brief 067 (holdEvade 3, F050-2): may `x`, waiting on its Evade, go on waiting? Only while a friend that can still act
      this turn has a legal attack (from where it stands or after a move) or a special ready to fire, on a target where
      the engine would count x's Support. Never under the brake: a waiting unit gives no Support there, and the engine's
      own list of supporters says so. */
  function mayHold18(st, x) {
    const F = E.fieldOf(st), near = E.alive(st).filter((t) => t.team !== x.team && F.dist(t.hex, x.hex) === 1);
    if (!near.length) return false;
    const counts = (s, f) => {
      const o = E.options(s, f.uid), at = o.attacks.map((a) => a.target).concat(o.special && o.special.fire ? o.special.targets.map((t) => t.target) : []);
      return at.some((uid) => { const t = near.find((n) => n.uid === uid); if (!t) return false; const d = E.breakdown(s, E.unitByUid(s, f.uid), E.unitByUid(s, uid), E.unitByUid(s, f.uid).hex).detail; return !d.noSupport && d.supporters.includes(x.uid); });
    };
    for (const f of E.alive(st)) {
      if (f.team !== x.team || f === x || f.done || f.evadeFrom) continue;
      if (counts(st, f)) return true;
      for (const h in E.options(st, f.uid).moves) {
        const s = tryAct(st, { type: "move", uid: f.uid, to: h }), g = s && E.unitByUid(s, f.uid);
        if (g && g.hp > 0 && !g.done && counts(s, g)) return true;
      }
    }
    return false;
  }
  function planTurn5(st, B, cap, only) {
    stats5.plans++;
    B = context5(st, B);
    const team = st.toMove, P = B.plan5 || {}, hold = hold14(st, B);
    let K = P.beam || 3, M = P.perUnit || 5;
    let K0 = K, M0 = M;
    let units = E.alive(st).filter((u) => u.team === team && !u.done).map((u) => u.uid);
    if (only) units = units.filter((uid) => only.includes(uid));
    // An Evade is now or never (another unit acting ends it), so the evader decides first. Brain 14 on a banked rule set:
    // the Evade waits, so the evader is one more unit the plan may order anywhere (holdEvade 2: last of all).
    const evader = hold ? null : units.find((uid) => E.options(st, uid).evading);
    // Brief 067 (holdEvade 3): the waiting units that may not hold settle first, one at a time, before any other unit acts
    const settle = hold === 3 ? units.filter((uid) => E.options(st, uid).evading && !mayHold18(st, E.unitByUid(st, uid))) : [];
    // Each unit's best few activations from the position as it stands
    const menu = new Map(), v0 = stats5.values;
    for (const uid of units) {
      const m0 = stats5.values, acts = activations5(st, team, B, uid).sort((x, y) => y.v - x.v);
      { const c = E.unitByUid(st, uid).card, mb = stats5.menuBy[c] || (stats5.menuBy[c] = { positions: 0, menus: 0 }); mb.positions += stats5.values - m0; mb.menus++; }   // counting only
      const keep = [], seen = new Set();
      for (const a of acts) { const k = JSON.stringify(a.acts); if (!seen.has(k)) { seen.add(k); keep.push(a); } if (keep.length >= M) break; }
      if (!keep.some((a) => !a.acts.length)) keep.push({ acts: [], s: st, v: 0, added: true });
      menu.set(uid, keep);
    }
    stats5.menu += stats5.values - v0;
    if (cap) {   // Brief 033: the widest search whose beam fits in what the menu left of the budget (1 and 1 if none fits)
      const room = cap.left - (stats5.values - v0), all = widths5(M0, K0);
      const pick = all.find(([m, k]) => beamCost5(menu, m, k, units.length) <= room) || all[all.length - 1];
      [M, K] = pick;
      if (M < M0) for (const [uid, keep] of menu) menu.set(uid, trimMenu5(keep, M, st));
      cap.width = M + "x" + K; cap.est = beamCost5(menu, M, K, units.length); cap.menu = stats5.values - v0;
      if (M < M0 || K < K0) stats5.capNarrow++;
      stats5.widths[cap.width] = (stats5.widths[cap.width] || 0) + 1;
    }
    // Beam over the order and choice of activations
    let beam = [{ s: st, steps: [], left: units.slice(), v: value5(st, team, B) }];
    for (let depth = 0; depth < units.length; depth++) {
      const next = [];
      for (const b of beam) {
        let cand = depth === 0 && evader ? [evader] : b.left;
        if (hold === 2) { const rest = cand.filter((uid) => !waiting14(b.s, uid)); if (rest.length) cand = rest; }   // Brain 14, holdEvade 2: held to the end
        if (settle.length) { const rest = cand.filter((uid) => settle.includes(uid)); if (rest.length) cand = rest; }
        for (const uid of cand) {
          for (const a of menu.get(uid)) {
            // pen: Brain 7's attack costs taken so far in this plan, carried so a later unit's step doesn't wash them out (0 for Brain 5)
            let s2, v2, acts = a.acts, pen = b.pen || 0;
            if (!acts.length) { s2 = b.s; v2 = b.v; }
            else if (b.s === st) { s2 = a.s; v2 = a.v; pen = a.pen || 0; }
            else {
              const atk = acts.findIndex((x) => x.type === "attack" || x.type === "special");
              if (atk >= 0) { const s0 = replay5(b.s, acts.slice(0, atk)); if (!s0) continue; const ax = acts[atk], ex = ax.centre ? { centre: ax.centre } : ax.from || ax.taps ? (ax.from ? { from: ax.from } : { taps: ax.taps }) : undefined; const r = attackLine(s0, team, B, acts.slice(0, atk), uid, ax.target, ax.type, ex); if (!r) continue; s2 = r.s; v2 = r.v; acts = r.acts; if (b.pen) v2 += b.pen; if (r.pen) pen += r.pen; }
              else { s2 = replay5(b.s, acts); if (!s2) continue; v2 = value5(s2, team, B) - (acts.some((x) => x.type === "warmup") ? warmPen(B) : 0); if (b.pen) v2 += b.pen; }
            }
            const nb = { s: s2, v: v2, steps: b.steps.concat(acts), left: b.left.filter((x) => x !== uid) };
            if (pen) nb.pen = pen;
            next.push(nb);
          }
        }
      }
      if (!next.length) break;
      next.sort((x, y) => y.v - x.v);
      const kept = [], seen = new Set();
      for (const c of next) { const k = JSON.stringify(c.steps); if (seen.has(k)) continue; seen.add(k); kept.push(c); if (kept.length >= K) break; }
      beam = kept;
    }
    if (cap) cap.beam = stats5.values - v0 - cap.menu;
    stats5.lastBeam = beam.map((b) => ({ steps: b.steps.slice(), v: b.v }));   // Brief 059: the plans kept at the end, best first (read only by tests; never by play)
    return beam[0];
  }
  /** Brain 5's next action: the next step of its plan, planning again at the start of the turn and after every roll. */
  function chooseAction5(st, B) {
    const hold = hold14(st, B), r = choosePlanned5(st, B, hold);
    if (!hold || r.action.type !== "end") return r;
    // Brain 14 (Brief 050): before ending the turn, take every held Evade that scores above staying; one that doesn't ends
    // its unit (so an Evade is never left to lapse by oversight).
    const h = heldEvade14(st, B);
    if (!h) return r;
    const p = plan5.get(st); if (p) p.at = st.actions.length + 1;   // the plan in hand (now empty) stays in hand
    return h;
  }
  /** Brain 14: the next held Evade to settle at the end of the plan: the best step if it scores above staying, else End
      unit. null when none is waiting. */
  function heldEvade14(st, B) {
    const team = st.toMove, w = E.alive(st).filter((u) => u.team === team && !u.done && u.evadeFrom && E.options(st, u.uid).evading);
    if (!w.length) return null;
    const Bc = context5(st, B), stay = value5(st, team, Bc);
    let best = null;
    for (const u of w) for (const h in E.options(st, u.uid).moves) {
      const mv = { type: "move", uid: u.uid, to: h }, s1 = tryAct(st, mv);
      if (!s1) continue;
      const gain = value5(s1, team, Bc) - stay;
      if (!best || gain > best.gain) best = { mv, gain, u };
    }
    if (best && best.gain > 0) return { action: best.mv, reason: `${best.u.id} evades to ${best.mv.to} (held Evade)`, score: best.gain };
    return { action: { type: "done", uid: w[0].uid }, reason: `${w[0].id} stays (no better hex to evade to)`, score: 0 };
  }
  function choosePlanned5(st, B, hold) {
    const key = st.turn + st.toMove;
    let p = plan5.get(st);
    const last = st.actions[st.actions.length - 1];
    // Brain 14 (holdEvade on a banked rule set): plan again after a special too, so an Evade it leaves can be held.
    const rolled = (a) => a.type === "attack" || a.type === "pull" || (hold && a.type === "special");
    const fresh = !p || p.key !== key || p.at !== st.actions.length || (last && rolled(last) && p.rolled !== st.actions.length);
    const cap = (B.plan5 && B.plan5.workCap) || 0;
    if (cap > 0) return chooseCapped5(st, B, cap, key, p, fresh, hold);   // Brief 033: the work cap (Brain 10)
    if (fresh) {
      const best = planTurn5(st, B);
      p = { key, at: st.actions.length, steps: best ? best.steps : [], v: best ? best.v : 0, rolled: st.actions.length };
      plan5.set(st, p);
    }
    return nextStep5(st, p, hold);
  }
  /** Brief 033: chooseAction5 under a work cap of `cap` positions per side-turn. Each plan of the side-turn (the first, and
      each one after a roll) picks the widest search that fits in what is left. Once the budget is spent no new plan is
      made: the plan in hand carries on, a step the engine now refuses is dropped, and a unit left with no step it can
      take (and none taken yet this side-turn) gets a one-unit plan at width 1 and 1. So a side-turn scores at most the cap
      plus the plan that crossed it (and any such one-unit plans), every unit still acts, and nothing reads a clock. */
  function chooseCapped5(st, B, cap, key, p, fresh, hold) {
    const same = p && p.key === key, used = same ? p.used || 0 : 0, acted = same && p.acted ? p.acted : new Set();
    if (fresh && (!same || used < cap)) {
      const c = { left: cap - used }, v0 = stats5.values;
      const best = planTurn5(st, B, c);
      p = { key, at: st.actions.length, steps: best ? best.steps : [], v: best ? best.v : 0, rolled: st.actions.length,
        used: used + stats5.values - v0, acted, width: c.width, cap: c };
      plan5.set(st, p);
    } else if (fresh) { stats5.capKept++; p.at = st.actions.length; p.rolled = st.actions.length; p.kept = true; }
    // A plan kept past a roll may hold steps the engine now refuses (it was made before that roll): drop them. A plan made
    // fresh is played exactly as Brain 8 plays its own, so a turn the cap never reaches is the same turn.
    const tried = new Set();
    while (p.kept && p.steps.length && !tryAct(st, p.steps[0])) {
      const gone = p.steps.shift();
      if (!acted.has(gone.uid) && !tried.has(gone.uid) && !p.steps.some((x) => x.uid === gone.uid)) {
        tried.add(gone.uid);   // that unit has nothing left it can do
        const u = E.unitByUid(st, gone.uid);
        if (u && u.hp > 0 && !u.done) {
          stats5.capFallback++;
          const v0 = stats5.values, one = planTurn5(st, Object.assign({}, B, { plan5: Object.assign({}, B.plan5, { perUnit: 1, beam: 1 }) }), null, [gone.uid]);
          p.used += stats5.values - v0;
          if (one && one.steps.length) p.steps = one.steps.concat(p.steps);
        }
      }
    }
    if (p.steps.length) acted.add(p.steps[0].uid);
    return nextStep5(st, p, hold);
  }
  /** The next step of plan p as chooseAction5 returns it. */
  function nextStep5(st, p, hold) {
    const a = p.steps.shift();
    if (!a) return { action: { type: "end" }, reason: "Plan done; ends its turn", score: 0 };
    p.at = st.actions.length + 1; p.rolled = a.type === "attack" || a.type === "pull" || (hold && a.type === "special") ? -1 : p.rolled;
    const u = E.unitByUid(st, a.uid), t = a.target && E.unitByUid(st, a.target);
    const nx = p.steps[0], intent = a.type === "move" && nx && nx.uid === a.uid && (nx.type === "attack" || nx.type === "special") ? E.unitByUid(st, nx.target) : null;
    const why = a.type === "special" ? `${u.id} fires ${E.specialName(E.specialOf(st, u))} ${a.centre ? `centred on ${a.centre}` : `at ${t.id}`}` : a.type === "warmup" ? `${u.id} warms up ${E.specialName(E.specialOf(st, u))}` : a.type === "attack" ? `${u.id} attacks ${t.id}` : a.type === "move" ? `${u.id} moves to ${a.to}${intent ? ` to attack ${intent.id}` : u.evadeFrom ? " (evade)" : ""}` : a.type === "brace" ? `${u.id} braces` : a.type === "pull" ? `${u.id} pulls` : a.type;
    return { action: a, reason: `${why} (plan: ${p.steps.length + 1} step${p.steps.length ? "s" : ""} left)`, score: p.v };
  }

  /** Pick the next action for the side to move. Returns {action, reason, score}. */
  function chooseAction(st, B, rnd) {
    rnd = rnd || Math.random;
    const team = st.toMove;
    if (st.phase !== "play") return null;
    if (B.model) return chooseAction5(st, B);   // Brain 5
    const base = evaluate(st, team, B);
    const noise = () => (B.settings.noise ? rnd() * B.settings.noise : 0);
    let best = null;
    const kit = !!B.behaviours;
    /** Batch B: extra value an action gets from the unit's behaviours (0 when the playbook has none). */
    const bonus = (u, plan, sBefore) => {
      if (!kit) return 0;
      let b = 0;
      const atk = plan.then && plan.then.type === "attack" ? plan.then : plan.first.type === "attack" ? plan.first : null;
      const sAt = plan.then ? tryApply(sBefore, plan.first) : sBefore;
      if (atk && sAt) {
        const t = E.unitByUid(sAt, atk.target), me = E.unitByUid(sAt, u.uid);
        if (t && me) {
          // Focus fire: prefer a target that is already hurt.
          b += bval(B, st, u, "focus", 0) * 4 * (1 - t.hp / t.maxHp);
          // Target priority: preferred kinds of target.
          const tc = E.card(sAt, t), tp = B.targetPriority || {};
          b += (tp[classOf(tc)] || 0) + (tp[typeOf(tc)] || 0) + (E.isHolder && E.isHolder(sAt, t) ? (tp.holder || 0) : 0);
          // Seek Support: friends next to the target.
          b += bval(B, st, u, "seekSupport", 0) * E.alive(sAt).filter((f) => f.team === team && f.uid !== u.uid && E.fieldOf(st).dist(f.hex, t.hex) === 1).length;
        }
      }
      if (plan.first.type === "brace") {
        // Bracing habit: brace a unit that is in reach of the enemy.
        const threatened = E.alive(st).some((e) => e.team !== team && canThreaten(st, e, u.hex));
        if (threatened) b += bval(B, st, u, "braceHabit", 0);
      }
      return b;
    };
    const consider = (u, plan, v, sBefore) => {
      const gain = v - base + noise() - (plan.first.type === "brace" ? B.weights.braceCost : 0) + bonus(u, plan, sBefore || st);
      if (!best || gain > best.gain) best = { u, plan, gain };
    };
    // v3.3 Evade is now or never: another unit acting would end it. So a unit that may evade decides first,
    // stepping to its best hex if that scores better than staying put (Brief 004).
    const evader = E.alive(st).find((u) => u.team === team && !u.done && E.options(st, u.uid).evading);
    if (evader) {
      const o = E.options(st, evader.uid);
      let bestMv = null;
      for (const h in o.moves) {
        const mv = { type: "move", uid: evader.uid, to: h }, s1 = tryApply(st, mv);
        if (!s1) continue;
        const gain = evaluate(s1, team, B) - base + noise();
        if (!bestMv || gain > bestMv.gain) bestMv = { mv, gain };
      }
      if (bestMv && bestMv.gain > 0) return { action: bestMv.mv, reason: `${evader.id} evades to ${bestMv.mv.to}`, score: bestMv.gain };
      return { action: { type: "done", uid: evader.uid }, reason: `${evader.id} stays (no better hex to evade to)`, score: 0 };
    }
    if (B.planner) { const pa = planAction(st, B, rnd); if (pa) return pa; }   // Kit D
    for (const u of E.alive(st)) {
      if (u.team !== team || u.done) continue;
      const o = E.options(st, u.uid);
      for (const a of o.attacks) { const act = { type: "attack", uid: u.uid, target: a.target }; const r = scoreAction(st, act, team, B, true); if (r) consider(u, { first: act }, r.v); }
      if (o.pull) { const act = { type: "pull", uid: u.uid }; const r = scoreAction(st, act, team, B, true); if (r) consider(u, { first: act }, r.v); }
      if (o.brace) { const act = { type: "brace", uid: u.uid }; const r = scoreAction(st, act, team, B, false); if (r) consider(u, { first: act }, r.v); }
      // Swaps (kit): only around the flag, so a tired holder can hand over to a fresh unit.
      if (kit && bval(B, st, u, "holderSwap", 0) > 0 && flagHolderRules(st) && o.swaps && o.swaps.length && (u.hex === E.fieldOf(st).FLAG[team] || o.swaps.some((f) => E.unitByUid(st, f).hex === E.fieldOf(st).FLAG[team]))) {
        for (const f of o.swaps) { const act = { type: "swap", uid: u.uid, with: f }; const r = scoreAction(st, act, team, B, false); if (r) consider(u, { first: act }, r.v); }
      }
      for (const h in o.moves) {
        const mv = { type: "move", uid: u.uid, to: h };
        const s1 = tryApply(st, mv);
        if (!s1) continue;
        const v1 = evaluate(s1, team, B);
        consider(u, { first: mv }, v1);
        const u1 = E.unitByUid(s1, u.uid);
        if (!u1 || u1.hp <= 0) continue;
        const o1 = E.options(s1, u.uid);
        for (const a of o1.attacks) { const act = { type: "attack", uid: u.uid, target: a.target }; const r = scoreAction(s1, act, team, B, true); if (r) consider(u, { first: mv, then: act }, r.v); }
        if (o1.pull) { const act = { type: "pull", uid: u.uid }; const r = scoreAction(s1, act, team, B, true); if (r) consider(u, { first: mv, then: act }, r.v); }
      }
    }
    if (!best || best.gain <= B.weights.endTurnBar) return { action: { type: "end" }, reason: "Nothing worth doing; ends its turn", score: 0 };
    return { action: best.plan.first, reason: describe(st, best.u, best.plan), score: best.gain };
  }

  /** Where to deploy: keeper on the goal hex facing the field, Heavy units in front, Light and Ranged behind and wide. */
  function deploy(st, team, B, rnd) {
    rnd = rnd || Math.random;
    const zone = E.deployZone(st, team);
    const G = E.fieldOf(st), flag = G.FLAG[team], mid = G.centre;   // the field's centre hex (E10 on the legacy field)
    const forward = (h) => -E.fieldOf(st).dist(h, mid);                          // closer to the centre spot is more forward
    const central = (h) => -Math.abs(G.offset(h));                    // the middle column is central
    const units = st.units.filter((u) => u.team === team);
    const taken = new Set(), out = {};
    const keeper = keeperOf(st, team, B);
    const roleScore = (u, h) => {
      const c = E.card(st, u), jitter = rnd() * 0.6;
      if (flagHolderRules(st) && keeper && u.uid === keeper.uid) return (h === flag ? 20 : -10) + jitter;
      if (flagHolderRules(st) && h === flag) return -50;
      if (u.fk) return (E.fieldOf(st).GOAL[team].has(h) ? 10 : -10) + forward(h) * 2 + central(h) + jitter;
      if (c.range > 1) return (E.fieldOf(st).dist(h, flag) === 2 ? 3 : 0) + central(h) * 0.5 + forward(h) * 0.5 + jitter;
      if (c.hexCost < 1) return forward(h) * 1.5 + (Math.abs(G.offset(h)) >= 1 ? 1.5 : 0) + jitter;
      return forward(h) * 2 + central(h) * 1.2 + jitter;
    };
    const order = [...units].sort((a, b) => ((keeper && b.uid === keeper.uid) - (keeper && a.uid === keeper.uid)) || (b.fk - a.fk) || (E.card(st, a).hexCost - E.card(st, b).hexCost));
    for (const u of order) {
      let bestH = null, bestS = -Infinity;
      for (const h of zone) { if (taken.has(h)) continue; const s = roleScore(u, h); if (s > bestS) { bestS = s; bestH = h; } }
      out[u.uid] = bestH; taken.add(bestH);
    }
    return out;
  }

  /** Squad picker (kit batch C): the brain's squad for this format size, as card counts, or null to use the
      balanced lineup. Only for rule sets without a designated keeper, and only if every card exists and the
      beings add up to the format size. */
  function squadCounts(rs, size, B) {
    const want = B && B.squad && B.squad[size];
    if (!want || !(rs.switches && rs.switches.noKeeper)) return null;
    let beings = 0;
    for (const c in want) { if (!rs.cards[c]) return null; beings += want[c] * E.ucOf(rs, rs.cards[c]); }
    return beings === size ? Object.assign({}, want) : null;
  }

  const api = { specMult, arcPairs, warmEdge, rideNext5, fortDefence, arcPairOn, chooseAction, squadCounts, deploy, evaluate, threat, flagRisk, flagThreat, fortCost, bestPull13, race13, lone13Context, canPullStep, bval, typeOf, classOf, canThreaten, value5, planTurn5, stats5, widths5, planOf5: (st) => plan5.get(st), tiebreakStanding, tiebreakOutlook, flagPotential, clockNear, attackLine5: attackLine,
    risk5, risk5Detail, chargeSteps, chargeMoveCost, forFormat9, endValue9, standing9, outlook9, guards9, attack9, finishChance9, victory9Context, victory9Term, victory9Detail, spend9Cost, GROUPS9, approach8Context, approach8Cost, firstStrike8, opening8, expectedHit, specHit, reachNext, lead7Context, lead7Value, material7, race7, loneLosing7, attack7Cost, turnsTo7, keeperOf, isMounted, rideCands5, activations5, context5, cav5, rideBest51, riderCare51, kills51, markKill51, quiet18, fear18, threatSoon18, mayHold18 };
  if (typeof module !== "undefined") module.exports = api; else root.GGBot = api;
})(this);
