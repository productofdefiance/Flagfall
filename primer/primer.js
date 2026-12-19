/* Flagfall Arena — the primer's lesson runner (Brief 046; Brief 053: the opponent's turn, more goals, two-turn lessons;
   Brief 054: a lesson that starts at deployment, real dice, the last turn, a unit on its own flag, the win goal).
   No screen code: it builds a lesson as a real match, fills its text from the rule set, plays the opponent's scripted
   turn, checks its goal against the match, and searches whether the goal can be reached. The board
   (board/app/primer.js) and the every-lesson check (board/tests/test_primer.js) both use it, so they can never disagree.
   Lessons themselves are data in board/primer/lessons.js; nothing here knows any one lesson. */
(function (root) {
  "use strict";
  const node = typeof module !== "undefined";
  const E = node ? require("../engine.js") : root.GGEngine;
  const PRIMER = node ? require("./lessons.js") : root.GGLessons;
  const AB = node ? require("../abilities.js") : root.GGAbilities;   // Brief 053: {special:<code>} reads the shared ability names
  // Brief 054: the computer's Pick lineup (watch.js) and its default brain, for a lesson's squad. Read when first needed:
  // on the board they load after this file.
  const WT = () => (node ? require("../watch.js") : root.GGWatch);
  const BR = () => (node ? require("../brain.js") : root.GGBrain);
  const EPS = 1e-9;

  const foeOf = (t) => (t === "N" ? "S" : "N");
  // The six steps, as cube offsets for a side whose enemy end is North (South). North's are the same turned round.
  const STEPS_S = { ahead: [0, 1, -1], behind: [0, -1, 1], aheadRight: [1, 0, -1], behindRight: [1, -1, 0], aheadLeft: [-1, 1, 0], behindLeft: [-1, 0, 1] };
  function stepOf(side, name) {
    const s = STEPS_S[name];
    if (!s) throw new Error(`unknown step "${name}"`);
    return side === "S" ? s : s.map((v) => -v);
  }
  /** The hex a place names: steps from the anchor, toward the enemy end for "ahead". Null when it leaves the field. */
  function placeHex(G, side, steps) {
    let c = G.cube(...G.parse(G.centre));
    for (const name of steps || []) { const d = stepOf(side, name); c = [c[0] + d[0], c[1] + d[1], c[2] + d[2]]; }
    return G.fromCube(c);
  }

  // ---------- Text ----------
  const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
  const numberWord = (n) => NUMBER_WORDS[n] || String(n);
  /** The value of one {token} on rule set `rs` (and the lesson's match `st`, for Command), or undefined. */
  function tokenValue(tok, rs, st, extra) {
    const g = rs.game || {}, cards = rs.cards || {};
    if (extra && Object.prototype.hasOwnProperty.call(extra, tok)) return extra[tok];
    let m;
    if ((m = /^unit:([A-Z0-9]+)$/.exec(tok))) return cards[m[1]] ? cards[m[1]].name : undefined;
    if ((m = /^game:(\w+)$/.exec(tok))) return typeof g[m[1]] === "number" ? E.fmt(g[m[1]]) : undefined;
    if ((m = /^special:([A-Z0-9]+)$/.exec(tok))) return AB.specialOfCard(rs, m[1]);   // Brief 053: that class's special, by name
    if ((m = /^card:([A-Z0-9]+)\.(\w+)$/.exec(tok))) return cards[m[1]] && cards[m[1]][m[2]] !== undefined ? (typeof cards[m[1]][m[2]] === "number" ? E.fmt(cards[m[1]][m[2]]) : String(cards[m[1]][m[2]])) : undefined;
    const num = (v) => (typeof v === "number" ? E.fmt(v) : undefined);
    switch (tok) {
      case "stamina": return num(g.stamina);
      case "command": return st ? num(E.commandFor(st, st.toMove || PRIMER.side, "full")) : num(g.command);
      case "firstTurnCommand": return st ? num(E.commandFor(st, st.toMove || PRIMER.side, "first")) : num(g.firstTurnCommand);
      case "heavyHexCost": return cards.HM ? num(cards.HM.hexCost) : undefined;
      case "heavyMoveCap": return cards.HM ? num(cards.HM.cap) : undefined;
      case "supportBonus": return num(g.supportBonus);
      case "attackCost": return num(g.attackCost);
      case "dice": return rs.switches && rs.switches.dice2d6 ? "two dice" : "a die";   // Brief 054: how the rule set rolls, in words
      case "deployRings": return num(E.deployRadiusFor(rs, PRIMER.size));   // Brief 054: the format's deploy distance from the flag
      default: return undefined;
    }
  }
  /** Fill every {token} in `s`. Returns { text, missing: [tokens nothing filled] }. */
  function fill(s, rs, st, extra) {
    const missing = [];
    const text = String(s).replace(/\{([^{}]+)\}/g, (all, tok) => {
      const v = tokenValue(tok.trim(), rs, st, extra);
      if (v === undefined || v === null) { missing.push(tok); return all; }
      return String(v);
    });
    return { text, missing };
  }
  /** Every piece of a lesson's text, filled. `missing` lists any token left unfilled. extra: values for the runtime
      tokens ({hpLeft}, from hpLeftIn); the check passes them from the lesson's start, so it still sees every token. */
  function lessonText(lesson, rs, st, extra) {
    const missing = [], f = (s) => { const r = fill(s, rs, st, extra); missing.push(...r.missing); return r.text; };
    const m = lesson.missed || {}, aa = m.afterAttack, rm = m.removed;
    const out = {
      name: f(lesson.name), subject: f(lesson.subject), goal: f(lesson.text.goal), why: f(lesson.text.why),
      done: { title: f((lesson.done && lesson.done.title) || PRIMER.doneTitle), line: f(lesson.done.line) },
      missed: { title: f(m.title), line: f(m.line) },
      afterAttack: aa ? { title: f(aa.title || m.title), line: f(aa.line) } : null,
      removed: rm ? { title: f(rm.title || m.title), line: f(rm.line) } : null   // Brief 053: a hold goal's unit was removed
    };
    out.missing = missing;
    return out;
  }
  /** Runtime text values for a built lesson in match `st`: { hpLeft: the goal unit's HP, as the board shows it;
      dealt: the damage of the goal unit's first attack, read from the match's own record of it (Brief 054), 0 before it
      attacks or where the match keeps no record (the search's copies) }. */
  function runtimeText(built, st) {
    const uid = built.roles[goalUnits(built.lesson.goal)[0]], u = E.unitByUid(st, uid);
    const ev = uid && st.events ? st.events.find((e) => e.action === "attack" && e.unit && e.unit.uid === uid && e.targets && e.targets.length) : null;
    return { hpLeft: u ? E.fmt(Math.max(0, u.hp)) : undefined, dealt: E.fmt(ev ? ev.targets[0].dmg || 0 : 0) };
  }

  // ---------- Building a lesson ----------
  /** The newest preset: the rule set a real new game uses by default, so lessons run on it too. */
  function newestRules(D) { return D.PRESETS && D.PRESETS.length ? D.PRESETS[D.PRESETS.length - 1] : D.DEFAULT_RULESET; }
  /** How many of the player's turns a lesson lasts (Brief 053; default 1). */
  const turnsOf = (lesson) => lesson.turns || 1;
  /** A mark's hexes: a place (one hex), or { nextToFlag: "player" | "enemy" }, every hex next to that flag (Brief 053).
      Null when a place leaves the field. */
  function markHexes(G, side, spec) {
    if (Array.isArray(spec)) { const h = placeHex(G, side, spec); return h ? [h] : null; }
    if (spec && spec.nextToFlag) {
      const team = spec.nextToFlag === "player" ? side : spec.nextToFlag === "enemy" ? foeOf(side) : null;
      if (!team) throw new Error(`nextToFlag "${spec.nextToFlag}": player or enemy`);
      return G.NBRS[G.FLAG[team]].slice();
    }
    throw new Error("a mark is a place or { nextToFlag }");
  }
  /** Build a lesson as a real match on rule set `rs`: the engine's own new match on the 5v5 field, both sides deployed,
      then the set-up's units placed, their HP set and the side's per-turn Command, all before the first action.
      opt.without: roles to leave out (a must-fail variant). HP rules are always read from the full set-up: from
      opt.hpLesson and opt.hpRules when a variant changes the lesson or the rule set (a must-fail variant keeps the real
      lesson's HP), else from `lesson` and `rs`. opt.noHp: every unit at full HP (the scratch copies the HP rules read).
      opt.emptyOk (must-fail variants only, never the board): the player may have no unit left; the engine would end
      that match at once, so its result is pre-set and it stays in play for the opponent's turn.
      opt.steady: steady dice even in a `dice: "real"` lesson (the check: its goal never depends on the roll).
      Brief 054: a lesson with `start: "deploy"` is built by buildDeploy; `dice: "real"` keeps the dice real;
      `turn: "last"` sets the turn to the format's turn limit; a unit `at: "ownFlag"` stands on its own flag.
      Returns { st, lesson, roles: { role: uid }, marks: { name: [hexes] }, side } or throws with the reason. */
  function build(lesson, rs, opt) {
    opt = opt || {};
    if (lesson.start === "deploy") return buildDeploy(lesson, rs);
    const side = PRIMER.side, foe = foeOf(side), without = new Set(opt.without || []);
    const units = lesson.setup.units;
    for (const u of units) if (!rs.cards || !rs.cards[u.card]) throw new Error(`unknown class ${u.card}`);
    const all = units.filter((u) => !without.has(u.role));
    const lineups = { N: [], S: [] }, roles = {}, count = {};
    for (const u of all) {
      const team = u.side === "player" ? side : foe, key = team + u.card;
      count[key] = (count[key] || 0) + 1;
      const id = u.card + (count[key] > 1 ? count[key] : "");
      lineups[team].push({ id, card: u.card, fk: false });
      roles[u.role] = team + "-" + id;
    }
    const emptyPlayer = !lineups[side].length;
    if (emptyPlayer && !opt.emptyOk) throw new Error("no unit on the player's side");
    if (!lineups[foe].length) throw new Error("no unit on the enemy side");
    const st = E.newMatch(rs, { first: side, size: PRIMER.size, lineups, names: { N: "North", S: "South" }, steadyDice: lesson.dice !== "real" || !!opt.steady });
    if (emptyPlayer) st.result = { check: "the player has no unit (a must-fail variant)" };   // the engine never ends it
    const G = E.fieldOf(st);
    // Both sides deploy anywhere legal (the engine's own path into play), then the set-up places them.
    for (const team of [side, foe]) {
      const zone = E.deployZone(st, team).filter((h) => h !== G.FLAG[team]), p = {};
      st.units.filter((x) => x.team === team).forEach((x, i) => { p[x.uid] = zone[i]; });
      const r = E.act(st, { type: "deploy", team, placements: p });
      if (!r.ok) throw new Error("deployment refused: " + r.error);
    }
    if (emptyPlayer) st.phase = "play";
    const taken = new Set();
    for (const u of all) {
      const team = u.side === "player" ? side : foe;
      const h = u.at === "ownFlag" ? G.FLAG[team] : placeHex(G, side, u.at);   // Brief 054: on its own flag it holds it, as in a match
      if (!h) throw new Error(`${u.role} is placed off the field`);
      if (G.onFlag(h) && u.at !== "ownFlag") throw new Error(`${u.role} is placed on a flag hex`);
      if (taken.has(h)) throw new Error(`two units on ${h}`);
      taken.add(h);
      E.unitByUid(st, roles[u.role]).hex = h;
    }
    const marks = {};
    for (const name in lesson.setup.marks || {}) {
      const hs = markHexes(G, side, lesson.setup.marks[name]);
      if (!hs) throw new Error(`mark ${name} is off the field`);
      marks[name] = hs;
    }
    // Brief 054: the last turn. The format's turn limit, before the first action: the player's End turn, then the
    // opponent's turn, ends the match at the limit.
    if (lesson.turn === "last") { st.turn = E.turnLimit(st); const rec0 = st.spend[st.spend.length - 1]; if (rec0) rec0.turn = st.turn; }
    // A normal turn, not the first: the side's per-turn Command (commandFor "full").
    st.cmd = E.commandFor(st, side, "full");
    const rec = st.spend[st.spend.length - 1]; if (rec) rec.cmd = st.cmd;
    for (let i = st.log.length - 1; i >= 0; i--) if (st.log[i].kind === "turn" && /Command$/.test(st.log[i].text || "")) { st.log[i].text = `${side === "N" ? "North" : "South"} turn ${st.turn}: ${E.fmt(st.cmd)} Command`; break; }
    // HP rules, read from the full set-up (a must-fail variant keeps the full lesson's HP).
    if (!opt.noHp) {
      for (const u of all) {
        if (!u.hp) continue;
        const hp = opt.hp && opt.hp[u.role] !== undefined ? opt.hp[u.role] : hpOf(opt.hpLesson || lesson, opt.hpRules || rs, u.role);
        E.unitByUid(st, roles[u.role]).hp = hp;
      }
    }
    st.actions = [];   // the set-up is not an action: a lesson's record starts empty
    if (st.events) st.events.length = 0;
    return { st, lesson, roles, marks, side };
  }
  /** The computer's Pick lineup for `team` under squad rule `rule` on the lesson's format (the Lineup screen's Pick lineup,
      with today's default opponent), as the engine's lineup. Brief 054: lesson 11 and Your first match field the same. */
  function pickLineup(rs, rule, team) {
    const W = WT(), B = BR(), brain = B.DEFAULT_BRAINS[B.DEFAULT_OPPONENT] || B.DEFAULT_BRAINS.standard;
    return W.toLineup(rs, W.squadCounts(rs, PRIMER.size, rule, "primer", team, brain));
  }
  /** Brief 054 §A.1: a lesson that starts at deployment. The engine's own new match on the 5v5 field, still deploying:
      each side's squad is the computer's Pick lineup under the set-up's squad rule (setup.squad), nobody placed yet, the
      player's side first (it deploys first, then the opponent as the computer does). */
  function buildDeploy(lesson, rs) {
    const side = PRIMER.side, foe = foeOf(side), rule = (lesson.setup && lesson.setup.squad) || "open";
    const lineups = { [side]: pickLineup(rs, rule, side), [foe]: pickLineup(rs, rule, foe) };
    const st = E.newMatch(rs, { first: side, size: PRIMER.size, lineups, names: { N: "North", S: "South" }, steadyDice: true });
    if (st.events) st.events.length = 0;
    return { st, lesson, roles: {}, marks: {}, side };
  }
  /** Brief 054 §D.1: the player's placements on the deployment screen's own legal hexes (its deploy zone, the field's
      order; a mounted unit never on the flag). Null when the squad doesn't fit. */
  function deployPlacements(built, st) {
    const G = E.fieldOf(st), side = built.side, zone = E.deployZone(st, side), p = {}, used = new Set();
    for (const u of st.units.filter((x) => x.team === side)) {
      const mounted = !!E.card(st, u).mounted;
      const h = zone.find((x) => !used.has(x) && !(mounted && x === G.FLAG[side]));
      if (!h) return null;
      p[u.uid] = h; used.add(h);
    }
    return p;
  }
  /** One unit's HP from its set-up rule (Brief 046, Brief 053):
      { normalHitFrom: role, placing }   exactly one normal hit from that unit;
      { mostThisTurn: true }             the most damage the player's side can deal it this turn (only the best plan removes it);
      { specialFrom: role, centre: role, placing }   what that unit's special does to it, centred on the named unit. */
  function hpOf(lesson, rs, role) {
    const u = lesson.setup.units.find((x) => x.role === role), r = u && u.hp;
    if (!r) throw new Error(`${role}: no HP rule`);
    if (r.normalHitFrom) return normalHit(lesson, rs, r.normalHitFrom, role, r.placing);
    if (r.mostThisTurn) return mostThisTurn(lesson, rs, role);
    if (r.specialFrom) return specialOn(lesson, rs, r.specialFrom, role, r.centre, r.placing);
    throw new Error(`${role}: unknown HP rule`);
  }
  /** The lesson's full set-up at full HP, with `placing` ({ role: mark }) moving those units to those (one-hex) marks first. */
  function scratch(lesson, rs, placing, what) {
    const b = build(lesson, rs, { noHp: true });
    for (const role in placing || {}) {
      const x = E.unitByUid(b.st, b.roles[role]), hs = b.marks[placing[role]];
      if (!x || !hs || hs.length !== 1) throw new Error(`${what}: cannot place ${role} on ${placing[role]}`);
      if (b.st.units.some((y) => y !== x && y.hp > 0 && y.hex === hs[0])) throw new Error(`${what}: ${placing[role]} is taken`);
      x.hex = hs[0];
    }
    return b;
  }
  /** The normal hit of `fromRole` on `toRole` in the lesson's full set-up: the attack sheet's numbers (breakdown, then the
      normal die). placing: { role: mark } moves those units to those marks first (where the lesson expects the attack
      to come from, e.g. a friend that must walk in to support, or your unit on the hex it must hold). */
  function normalHit(lesson, rs, fromRole, toRole, placing) {
    const b = scratch(lesson, rs, placing, "normal hit");
    const u = E.unitByUid(b.st, b.roles[fromRole]), t = E.unitByUid(b.st, b.roles[toRole]);
    if (!u || !t) throw new Error(`normal hit: no ${!u ? fromRole : toRole}`);
    const bd = E.breakdown(b.st, u, t, u.hex);
    return E.applyDie(b.st, bd.value, E.normalDie(b.st), bd.dodge);
  }
  /** What `fromRole`'s special does to `toRole`, fired at `centreRole` after `placing`, read from the engine's preview
      (the numbers the special sheet shows). */
  function specialOn(lesson, rs, fromRole, toRole, centreRole, placing) {
    const b = scratch(lesson, rs, placing, "special");
    const u = E.unitByUid(b.st, b.roles[fromRole]), t = E.unitByUid(b.st, b.roles[toRole]), c = E.unitByUid(b.st, b.roles[centreRole]);
    if (!u || !t || !c) throw new Error(`special: no ${!u ? fromRole : !t ? toRole : centreRole}`);
    if (!u.sp) throw new Error(`special: ${fromRole} has no special on this rule set`);
    u.sp = "charged";
    const p = E.specialPreview(b.st, u, c);
    if (!p) throw new Error(`special: ${fromRole} cannot aim at ${centreRole} from there`);
    const h = p.hits.find((x) => x.uid === t.uid);
    if (!h) throw new Error(`special: ${toRole} is not hit`);
    return h.dmg;
  }
  /** The most damage the player's side can deal `role` this turn with the lesson's taught actions (mostDamage). */
  function mostThisTurn(lesson, rs, role) {
    const b = build(lesson, rs, { noHp: true }), t = E.unitByUid(b.st, b.roles[role]);
    if (!t) throw new Error(`most damage: no ${role}`);
    t.hp = 1e6;   // never removed while the search counts what it takes
    const r = mostDamage(b, t.uid);
    if (r.status === "tooBig") throw new Error(`most damage: too big to search (${r.positions} positions)`);
    if (!(r.damage > 0)) throw new Error(`most damage: ${role} cannot be hit this turn`);
    return r.damage;
  }

  // ---------- Goals ----------
  /* Decided at once, mid-turn: reach, removed, flagDown; deployed and attacked (Brief 054). Decided when the opponent's
     turn ends (Brief 053): hold, keepOut, flagStands; win (Brief 054), when the match ends. A goal is never a number. */
  const NOW = ["reach", "removed", "flagDown", "deployed", "attacked"], AT_END = ["hold", "keepOut", "flagStands", "win"], GOAL_TYPES = NOW.concat(AT_END);
  /** The units a goal names: { unit } or { units: [...] }. */
  const goalUnits = (g) => (g.units ? g.units.slice() : g.unit ? [g.unit] : []);
  const flagTeam = (built, which) => (which === "player" ? built.side : which === "enemy" ? foeOf(built.side) : null);
  /** Is the lesson's goal met in match `st`? */
  function goalMet(built, st) {
    const g = built.lesson.goal, unit = (r) => E.unitByUid(st, built.roles[r]);
    const on = (u, m) => !!u && u.hp > 0 && (built.marks[m] || []).includes(u.hex);
    switch (g.type) {
      case "reach": case "hold": return on(unit(g.unit), g.mark);
      case "removed": { const us = goalUnits(g).map(unit); return us.length > 0 && us.every((u) => !!u && u.hp <= 0); }
      case "keepOut": return !on(unit(g.unit), g.mark);
      case "flagDown": return E.flagLeft(st, flagTeam(built, g.side)) <= EPS;
      case "flagStands": return E.flagLeft(st, flagTeam(built, g.side)) > EPS;
      case "deployed": return !!(st.deployed && st.deployed[built.side]);   // Brief 054: Ready tapped with every unit placed
      case "attacked": { const u = unit(g.unit); return !!u && !!u.attackedThis; }   // Brief 054: one attack, any result
      case "win": return !!st.result && st.result.winner === built.side;   // Brief 054: by any ending; a draw or a loss is missed
      default: throw new Error(`unknown goal type ${g.type}`);
    }
  }

  const ATTACKS = new Set(["attack", "special", "pull"]);
  /** After the player's `action` in match `st`: "done" (a goal decided at once is met), "missed" (a decide-by-first-attack
      lesson's attack fell short), or null (play on). A match the engine ended mid-turn (a flag down, every unit of a side
      removed) is decided then. The board and the search both ask this, so they can't disagree. */
  function decided(built, st, action) {
    const g = built.lesson.goal;
    if (NOW.includes(g.type) && goalMet(built, st)) return "done";
    if (st.phase === "over") return final(built, st);   // deployment (Brief 054) plays on
    if (g.decide === "firstAttack" && action && ATTACKS.has(action.type)) return "missed";
    return null;
  }
  /** The attempt's end (the last turn over, the opponent's turn played): "done" or "missed". */
  const final = (built, st) => (goalMet(built, st) ? "done" : "missed");
  /** Which missed line the sheet shows: "removed" (a hold goal's unit was removed) or "turn". */
  function missedWhy(built, st) {
    const g = built.lesson.goal;
    if (g.type === "hold") { const u = E.unitByUid(st, built.roles[g.unit]); if (!u || u.hp <= 0) return "removed"; }
    return "turn";
  }

  // ---------- The opponent's turn (Brief 053) ----------
  /* A lesson's `opponent`: absent (End turn ends the attempt), "act", { walkTo: mark } or "hold". A script, not the bot:
     every action goes through the engine like any match action, so every rule applies. */
  /** Does the opponent take actions in this lesson ("act" or walkTo)? "hold" only stands. */
  const opponentActs = (lesson) => lesson.opponent === "act" || !!(lesson.opponent && lesson.opponent.walkTo);
  /** A side's units in set-up order (uids). */
  const roleOrder = (built, which) => built.lesson.setup.units.filter((u) => u.side === which && built.roles[u.role]).map((u) => built.roles[u.role]);
  /** What opponent unit `u` does now, or null (it stays). "act": pull the player's flag if it can; else attack the
      player's unit with the lowest HP it can hit from where it stands (ties: set-up order). walkTo: move to the hex it
      can reach this turn nearest any hex of the mark (fewest hexes; ties: the engine's hex order), never away. */
  function opponentChoice(built, st, u) {
    const spec = built.lesson.opponent, o = E.options(st, u.uid);
    if (spec === "act") {
      if (o.pull) return { type: "pull", uid: u.uid };
      const mine = roleOrder(built, "player");
      let best = null;
      for (const a of o.attacks) {
        const t = E.unitByUid(st, a.target), k = mine.indexOf(t.uid);
        if (k < 0) continue;
        if (!best || t.hp < best.hp - EPS || (Math.abs(t.hp - best.hp) <= EPS && k < best.k)) best = { uid: t.uid, hp: t.hp, k };
      }
      return best ? { type: "attack", uid: u.uid, target: best.uid } : null;
    }
    if (spec && spec.walkTo) {
      const G = E.fieldOf(st), to = built.marks[spec.walkTo] || [];
      if (!to.length) return null;
      const near = (h) => Math.min(...to.map((m) => G.dist(h, m)));
      let best = null, bd = near(u.hex);
      for (const h of G.CELLS) if (o.moves[h] && near(h) < bd) { best = h; bd = near(h); }
      return best ? { type: "move", uid: u.uid, to: best } : null;
    }
    return null;
  }
  /** The opponent's next scripted action, looking at its units in set-up order from position `from`: { action, next }
      (next: where to look after it), or null when its turn has nothing more. Each unit is asked once. */
  function opponentStep(built, st, from) {
    if (!opponentActs(built.lesson)) return null;
    const order = roleOrder(built, "enemy");
    for (let i = from || 0; i < order.length; i++) {
      if (st.phase !== "play") return null;
      const u = E.unitByUid(st, order[i]);
      if (!u || u.hp <= 0 || u.done || u.team !== st.toMove) continue;
      const a = opponentChoice(built, st, u);
      if (a) return { action: a, next: i + 1 };
    }
    return null;
  }
  /** Play the opponent's whole scripted turn on `st` (in place). Returns its actions. */
  function playOpponent(built, st) {
    const acts = [];
    let i = 0, step;
    while ((step = opponentStep(built, st, i))) { E.apply(st, step.action); acts.push(step.action); i = step.next; }
    return acts;
  }
  /** Brief 054: a lesson on the match's last turn (`turn: "last"`): its attempt ends when the match does, at the limit. */
  const atLimit = (lesson) => lesson.turn === "last";
  /** Is the player's turn now the attempt's last? */
  const lastTurn = (built, st) => atLimit(built.lesson) || st.turn >= turnsOf(built.lesson);
  /** Does End turn now end the attempt without the engine's end of turn (the last turn, and no opponent that acts)?
      Lessons 1 to 3 work this way, as in Brief 046. A last-turn lesson never does: the match must reach its limit. */
  const endsAtOnce = (built, st) => lastTurn(built, st) && !opponentActs(built.lesson) && !atLimit(built.lesson);
  /** End the player's turn on `st` (in place), as End turn does in a lesson. On the last turn the opponent plays (if it
      acts) and the attempt ends: "done" or "missed". Before it, the opponent's turn plays and ends, and the player's
      next turn starts with Stamina and Command back as in a match: "next". */
  function endTurn(built, st) {
    if (endsAtOnce(built, st)) return final(built, st);
    E.apply(st, { type: "end" });
    if (st.phase === "play") playOpponent(built, st);
    return afterOpponent(built, st);
  }
  /** The opponent's scripted turn has played on `st`: "done" or "missed" when the attempt is over (the last turn; the
      match ended), else its turn ends and the player's next starts: "next". A last-turn lesson ends the opponent's turn
      too, so the match ends at the limit (Brief 054). The board's opponent turn asks the same (opponentEnds). */
  function afterOpponent(built, st) {
    if (!opponentEnds(built, st)) return final(built, st);
    E.apply(st, { type: "end" });
    return st.phase === "play" ? "next" : final(built, st);
  }
  /** After the opponent's scripted actions: does its turn still end through the engine (a turn follows, or the match
      reaches its limit)? False when the attempt is over now. */
  const opponentEnds = (built, st) => st.phase === "play" && (atLimit(built.lesson) || st.turn < turnsOf(built.lesson));
  /** Is the lesson won before the player does anything: its goal already met, or met by ending every turn at once? */
  function trivial(built) {
    if (NOW.includes(built.lesson.goal.type) && goalMet(built, built.st)) return true;
    const s = E.cloneLite(built.st);
    let r;
    do r = endTurn(built, s); while (r === "next");
    return r === "done";
  }

  // ---------- What a lesson lets the player do ----------
  /** The action types a lesson's `teaches` allows (End unit and End turn always). A Reach shot counts as Reach. */
  function allowed(lesson, action, st) {
    const t = lesson.teaches || [];
    switch (action.type) {
      case "done": case "end": return true;
      case "move": return t.includes("move");
      case "attack": return isReach(st, action) ? t.includes("reach") : t.includes("attack");
      case "warmup": case "special": return t.includes("special");
      default: return t.includes(action.type);   // pull, brace, swap
    }
  }
  function isReach(st, a) {
    if (!st || a.type !== "attack") return false;
    const u = E.unitByUid(st, a.uid), x = E.unitByUid(st, a.target);
    return !!(u && x && E.card(st, u).trait === "reach" && E.card(st, u).range === 1 && E.fieldOf(st).dist(u.hex, x.hex) === 2);
  }
  /** Every taught action the side to move can take now, from the engine's own options (End turn aside). */
  function moves(built, st) {
    const out = [], t = built.lesson.teaches || [];
    for (const u of st.units) {
      if (u.team !== st.toMove || u.hp <= 0 || u.done) continue;
      const o = E.options(st, u.uid);
      if (t.includes("move")) for (const h of Object.keys(o.moves)) out.push({ type: "move", uid: u.uid, to: h });
      for (const a of o.attacks) { const act = { type: "attack", uid: u.uid, target: a.target }; if (allowed(built.lesson, act, st)) out.push(act); }
      if (o.pull && t.includes("pull")) out.push({ type: "pull", uid: u.uid });
      if (o.brace && t.includes("brace")) out.push({ type: "brace", uid: u.uid });
      if (t.includes("swap")) for (const w of o.swaps) out.push({ type: "swap", uid: u.uid, with: w });
      if (t.includes("special") && o.special) {
        if (o.special.warmup) out.push({ type: "warmup", uid: u.uid });
        for (const x of o.special.targets || []) out.push({ type: "special", uid: u.uid, target: x.target });
      }
    }
    return out;
  }
  const keyOf = (st) => st.turn + st.toMove + "|" + st.cmd + "|" + st.pole.N + "," + st.pole.S + "|" + st.units.map((u) => [u.uid, u.hex, u.hp, u.stam, u.done ? 1 : 0, u.braced ? 1 : 0, u.sp || ""].join(",")).join(";");

  // ---------- A bound on damage (Brief 053: lesson 5's four units are too many positions to search blind) ----------
  /** How far unit card `c` can attack with the lesson's taught actions: its range for Attack, 2 for a Reach unit when
      Reach is taught; 0 when neither is. */
  function attackRange(c, tch) {
    let r = tch.includes("attack") ? c.range : 0;
    if (tch.includes("reach") && c.trait === "reach") r = Math.max(r, 2);
    return r;
  }
  /** The most one attack by `u` could take off `t` from anywhere in range, with every other unit of its side beside `t`
      (a hit never shrinks with more support). Cached per unit, target and target hex. */
  function hitMax(st, u, t, R, cache) {
    const key = u.uid + ">" + t.uid + "@" + t.hex + "/" + R;
    if (cache.has(key)) return cache.get(key);
    const G = E.fieldOf(st), foeOn = (s, h) => s.units.some((y) => y.hp > 0 && y.team !== u.team && y.hex === h);
    let best = 0;
    for (const h of G.CELLS) {
      const d = G.dist(h, t.hex);
      if (d < 1 || d > R || G.onFlag(h) || foeOn(st, h)) continue;
      const s = E.cloneLite(st), su = E.unitByUid(s, u.uid), stt = E.unitByUid(s, t.uid);
      su.hex = h;
      const ring = G.NBRS[t.hex].filter((x) => x !== h && !G.onFlag(x) && !foeOn(s, x));
      for (const f of s.units) if (f.team === u.team && f !== su && f.hp > 0 && ring.length) f.hex = ring.shift();
      const bd = E.breakdown(s, su, stt, h), dmg = E.applyDie(s, bd.value, E.normalDie(s), bd.dodge);
      if (dmg > best) best = dmg;
    }
    cache.set(key, best);
    return best;
  }
  /** An upper bound on the damage the player's side can still deal unit `t` this turn: every unit that can still step
      into range and attack (its hex cost a step, then the attack, within its Stamina), the best set the Command left
      pays for, each at hitMax. Infinity when it can't bound the lesson (a special is taught, or the dice aren't
      steady). It only cuts the search short; it is never lower than what a plan can really deal. */
  function damageBound(built, st, t, cache) {
    const tch = built.lesson.teaches || [];
    if (!st.steadyDice || tch.includes("special")) return Infinity;
    const g = st.rs.game, G = E.fieldOf(st), cands = [];
    for (const u of st.units) {
      if (u.team !== built.side || u.hp <= 0 || u.done || u.sp === "warm") continue;
      const c = E.card(st, u), R = attackRange(c, tch);
      if (!R) continue;
      const cost = Math.max(0, G.dist(u.hex, t.hex) - R) * c.hexCost + g.attackCost;
      if (u.stam + EPS < cost) continue;
      cands.push({ cost, hit: hitMax(st, u, t, R, cache) });
    }
    if (cands.length > 12) return Infinity;
    let best = 0;
    for (let m = 1; m < 1 << cands.length; m++) {
      let c = 0, h = 0;
      for (let i = 0; i < cands.length; i++) if (m & (1 << i)) { c += cands[i].cost; h += cands[i].hit; }
      if (c <= st.cmd + EPS && h > best) best = h;
    }
    return best;
  }
  /** Can a removed goal no longer be met this turn, whatever the player does? */
  function hopeless(built, st, cache) {
    const g = built.lesson.goal;
    if (g.type !== "removed") return false;
    for (const r of goalUnits(g)) {
      const t = E.unitByUid(st, built.roles[r]);
      if (t && t.hp > 0 && damageBound(built, st, t, cache) < E.effHp(st, t) - EPS) return true;
    }
    return false;
  }
  /** `list` (taught actions) in the order a search toward unit `t` tries them: steps toward it first (nearest it, then
      shortest), then attacks and the rest, then every other step. A good plan is met early. */
  function towardFirst(st, t, list) {
    const G = E.fieldOf(st);
    const rank = (a) => {
      if (a.type !== "move") return 0;
      const u = E.unitByUid(st, a.uid), to = G.dist(a.to, t.hex), len = G.dist(u.hex, a.to);
      return to < G.dist(u.hex, t.hex) ? to * 10 + len - 1000 : 1000 + to * 10 + len;
    };
    return list.map((a, i) => ({ a, k: rank(a), i })).sort((x, y) => x.k - y.k || x.i - y.i).map((x) => x.a);
  }
  /** A one-turn removed goal, searched depth-first toward its unit and cut by damageBound: finds a plan fast when there
      is one, even with Command to spare (breadth-first would first list every way to wander). { status, path,
      positions }; "impossible" only after every position was seen. */
  function guided(built, opt) {
    const depth = opt.depth || 8, cap = opt.cap || 20000, cache = new Map(), g = built.lesson.goal;
    const seen = new Map([[keyOf(built.st), 0]]);
    let found = null, tooBig = false;
    (function dfs(st, p) {
      if (p.length >= depth) return;
      const t = goalUnits(g).map((r) => E.unitByUid(st, built.roles[r])).find((u) => u && u.hp > 0);
      const list = t ? towardFirst(st, t, moves(built, st)) : moves(built, st);
      for (const a of list) {
        const s = E.cloneLite(st);
        try { E.apply(s, a); } catch (e) { if (!e.illegal) throw e; continue; }
        const k = keyOf(s), at = seen.get(k);
        if (at !== undefined && at <= p.length + 1) continue;
        seen.set(k, p.length + 1);
        if (seen.size > cap) { tooBig = true; return; }
        const path = p.concat([a]), v = decided(built, s, a);
        if (v === "done") { found = path; return; }
        if (v === "missed" || s.phase !== "play" || s.toMove !== built.side || hopeless(built, s, cache)) continue;
        dfs(s, path);
        if (found || tooBig) return;
      }
    })(built.st, []);
    return { status: found ? "solvable" : tooBig ? "tooBig" : "impossible", path: found, positions: seen.size };
  }
  /** The most damage the player's taught actions can deal unit `uid` this turn (at most `depth` actions, `cap`
      positions in each pass): a depth-first search, steps toward the target first, cut by damageBound. A first pass
      looks only for a plan that reaches the bound at the start (usually there is one, and it is found at once); if none
      does, a second pass finds the best. { status: "ok", damage, path, positions } or { status: "tooBig" }. */
  function mostDamage(built, uid, opt) {
    opt = opt || {};
    const depth = opt.depth || 8, cap = opt.cap || 20000, cache = new Map(), hp0 = E.unitByUid(built.st, uid).hp;
    const dealt = (st) => hp0 - E.unitByUid(st, uid).hp;
    const ceiling = damageBound(built, built.st, E.unitByUid(built.st, uid), cache);   // nothing can beat it
    const order = (st, list) => towardFirst(st, E.unitByUid(st, uid), list);
    let best = 0, path = [], positions = 0;
    /** One pass. need(): the least a branch must still be able to reach to be worth searching. */
    function pass(need) {
      const seen = new Map([[keyOf(built.st), 0]]);
      let tooBig = false;
      (function dfs(st, p) {
        const d0 = dealt(st);
        if (d0 > best + EPS) { best = d0; path = p; }
        if (best >= ceiling - EPS || p.length >= depth || st.phase !== "play" || st.toMove !== built.side) return;
        if (d0 + damageBound(built, st, E.unitByUid(st, uid), cache) < need() - EPS) return;
        for (const a of order(st, moves(built, st))) {
          const s = E.cloneLite(st);
          try { E.apply(s, a); } catch (e) { if (!e.illegal) throw e; continue; }
          const k = keyOf(s), at = seen.get(k);
          if (at !== undefined && at <= p.length + 1) continue;
          seen.set(k, p.length + 1);
          if (seen.size > cap) { tooBig = true; return; }
          dfs(s, p.concat([a]));
          if (tooBig || best >= ceiling - EPS) return;
        }
      })(built.st, []);
      positions += seen.size;
      return !tooBig;
    }
    if (!pass(() => ceiling)) return { status: "tooBig", positions };
    if (best < ceiling - EPS && !pass(() => best + 2 * EPS)) return { status: "tooBig", positions };
    return { status: "ok", damage: best, path, positions };
  }

  // ---------- The search ----------
  /** Search the player's turns: every sequence of taught actions, up to `depth` actions and `cap` positions a turn, with
      End turn tried at every point (the opponent's turn then plays, Brief 053). On the last turn a removed goal that
      damageBound shows out of reach is cut. Returns { status: "solvable" | "impossible" | "tooBig", path, positions }. */
  function search(built, opt) {
    opt = opt || {};
    const depth = opt.depth || 8, cap = opt.cap || 20000, turns = turnsOf(built.lesson), cache = new Map();
    const start = built.st;
    if (NOW.includes(built.lesson.goal.type) && goalMet(built, start)) return { status: "solvable", path: [], positions: 1 };
    let positions = 0;
    if (built.lesson.goal.type === "removed" && turns === 1 && !opponentActs(built.lesson)) {   // Brief 053: try the quick way first
      const q = guided(built, opt);
      if (q.status === "solvable") return q;
      positions = q.positions;   // none found: breadth-first proves it (it sees each position once)
    }
    let starts = [{ st: start, path: [] }];
    for (let turn = 1; turn <= turns && starts.length; turn++) {
      const last = turn === turns, seen = new Set(starts.map((n) => keyOf(n.st))), nextSeen = new Set(), nextStarts = [];
      let frontier = starts;
      for (let d = 0; frontier.length; d++) {
        const next = [];
        for (const n of frontier) {
          const e = E.cloneLite(n.st), ePath = n.path.concat([{ type: "end" }]), r = endTurn(built, e);
          if (r === "done") return { status: "solvable", path: ePath, positions: positions + seen.size };
          if (r === "next") { const k = keyOf(e); if (!nextSeen.has(k)) { nextSeen.add(k); nextStarts.push({ st: e, path: ePath }); } }
          if (d >= depth) continue;
          for (const a of moves(built, n.st)) {
            const s = E.cloneLite(n.st);
            try { E.apply(s, a); } catch (err) { if (!err.illegal) throw err; continue; }
            const k = keyOf(s);
            if (seen.has(k)) continue;
            seen.add(k);
            if (seen.size > cap) return { status: "tooBig", path: null, positions: positions + seen.size };
            const path = n.path.concat([a]), v = decided(built, s, a);
            if (v === "done") return { status: "solvable", path, positions: positions + seen.size };
            if (v === "missed") continue;   // the first attack decided, short, or the match ended: a dead end
            if (s.phase !== "play" || s.toMove !== built.side) continue;
            if (last && hopeless(built, s, cache)) continue;
            next.push({ st: s, path });
          }
        }
        frontier = next;
      }
      positions += seen.size;
      starts = nextStarts;
    }
    return { status: "impossible", path: null, positions };
  }

  // ---------- The every-lesson check ----------
  /** A lesson's must-fail variant on `rs` (Brief 046, Brief 053): without (roles left out), withoutTeach (actions left
      out of teaches), command / stamina (that rule-set number changed, e.g. -1, for this lesson only). HP is always read
      from the full lesson on the real rule set. */
  function variant(lesson, rs) {
    const mf = lesson.mustFail || {};
    let l = lesson, r = rs;
    if (mf.withoutTeach) l = Object.assign({}, lesson, { teaches: (lesson.teaches || []).filter((t) => !mf.withoutTeach.includes(t)) });
    if (mf.command || mf.stamina) {
      r = E.clone(rs);
      r.id = `${rs.id || rs.name} (${mf.command ? `Command ${mf.command > 0 ? "+" : ""}${mf.command}` : `Stamina ${mf.stamina > 0 ? "+" : ""}${mf.stamina}`})`;
      if (mf.command) { const k = r.game["command" + PRIMER.size] !== undefined ? "command" + PRIMER.size : "command"; r.game[k] += mf.command; }
      if (mf.stamina) { r.game.stamina += mf.stamina; for (const code in r.cards) if (r.cards[code].stamina !== undefined) r.cards[code].stamina += mf.stamina; }
    }
    return build(l, r, { without: mf.without, hpLesson: lesson, hpRules: rs, emptyOk: true, steady: true });
  }
  /** Does rule set `rs` have every switch the lesson's idea relies on (its `needs`)? A lesson only ever runs on the
      newest preset; the check skips it, and says so, on an older one without them (F053-1). */
  const applies = (lesson, rs) => (lesson.needs || []).every((k) => !!(rs.switches && rs.switches[k]));
  /** Everything wrong with one lesson on rule set `rs`, as lines such as "<lesson id> on v3.12: must-fail solvable".
      Empty when the lesson builds, its text fills, its goal can be reached and isn't met already (or by ending the
      turn at once), and its must-fail variant can't be solved. */
  function check(lesson, rs, opt) {
    const name = `${lesson.id} on ${rs.id || rs.name}`, out = [], g = lesson.goal;
    if (!GOAL_TYPES.includes(g.type)) return [`${name}: unknown goal type ${g.type}`];
    if (lesson.start === "deploy") return checkDeploy(lesson, rs, name);
    if (g.type === "deployed") return [`${name}: a deployed goal needs start "deploy"`];
    let built;
    // Brief 054 §D.2: checked with steady dice, even in a real-dice lesson (its goal doesn't depend on the roll).
    try { built = build(lesson, rs, { steady: true }); } catch (e) { return [`${name}: cannot build (${e.message})`]; }
    const tx = lessonText(lesson, rs, built.st, runtimeText(built, built.st));
    if (tx.missing.length) out.push(`${name}: unfilled ${tx.missing.map((m) => "{" + m + "}").join(", ")}`);
    if (g.mark !== undefined && !built.marks[g.mark]) out.push(`${name}: goal names no mark "${g.mark}"`);
    for (const r of goalUnits(g)) if (!built.roles[r]) out.push(`${name}: goal names no unit "${r}"`);
    if (lesson.opponent && lesson.opponent.walkTo && !built.marks[lesson.opponent.walkTo]) out.push(`${name}: the opponent walks to no mark "${lesson.opponent.walkTo}"`);
    if (lesson.opponent === "hold" && turnsOf(lesson) < 2 && !atLimit(lesson)) out.push(`${name}: opponent "hold" is only for lessons of more than one turn, or on the last turn`);
    if (atLimit(lesson) && turnsOf(lesson) > 1) out.push(`${name}: a lesson on the last turn has one turn`);
    if (out.length) return out;
    let tv;
    try { tv = trivial(built); } catch (e) { return [`${name}: the opponent's turn fails (${e.message})`]; }
    if (tv) { out.push(`${name}: trivial`); return out; }
    const r = search(built, opt);
    if (r.status === "tooBig") out.push(`${name}: too big to check (${r.positions} positions)`);
    else if (r.status === "impossible") out.push(`${name}: impossible`);
    if (lesson.mustFail) {
      let v;
      try { v = variant(lesson, rs); } catch (e) { out.push(`${name}: must-fail variant cannot build (${e.message})`); return out; }
      const rv = search(v, opt);
      if (rv.status === "solvable") out.push(`${name}: must-fail solvable`);
      else if (rv.status === "tooBig") out.push(`${name}: must-fail too big to check (${rv.positions} positions)`);
    }
    return out;
  }
  /** Brief 054 §D.1: a lesson that starts at deployment. It builds still deploying, isn't won before Ready, and the
      player's squad placed on the deployment screen's own legal hexes, then Ready, meets its goal at once. Not searched. */
  function checkDeploy(lesson, rs, name) {
    let built;
    try { built = build(lesson, rs); } catch (e) { return [`${name}: cannot build (${e.message})`]; }
    const st = built.st, out = [], tx = lessonText(lesson, rs, st, runtimeText(built, st));
    if (tx.missing.length) out.push(`${name}: unfilled ${tx.missing.map((m) => "{" + m + "}").join(", ")}`);
    if (lesson.goal.type !== "deployed") out.push(`${name}: a lesson that starts at deployment has the deployed goal`);
    if (lesson.mustFail || lesson.opponent) out.push(`${name}: a lesson that starts at deployment has no must-fail or opponent`);
    if (out.length) return out;
    if (st.phase !== "deploy" || !st.units.some((u) => u.team === built.side) || st.units.some((u) => u.hex)) return [`${name}: doesn't start at deployment with the squad unplaced`];
    if (goalMet(built, st)) return [`${name}: trivial`];
    const p = deployPlacements(built, st), s = E.clone(st);
    if (!p) return [`${name}: impossible (the squad doesn't fit the deploy zone)`];
    const a = { type: "deploy", team: built.side, placements: p }, r = E.act(s, a);
    if (!r.ok) return [`${name}: impossible (deployment refused: ${r.error})`];
    if (decided(built, s, a) !== "done") out.push(`${name}: impossible`);
    return out;
  }
  /** Every lesson on rule set `rs`. */
  function checkAll(rs, opt) { return PRIMER.lessons.filter((l) => applies(l, rs)).reduce((acc, l) => acc.concat(check(l, rs, opt)), []); }

  // ---------- Chapters and progress (for the screens) ----------
  const lessonsOf = (chId) => PRIMER.lessons.filter((l) => l.chapter === chId);
  /** Chapters that have lessons, in order. */
  const chapters = () => PRIMER.chapters.filter((c) => lessonsOf(c.id).length);
  const lessonById = (id) => PRIMER.lessons.find((l) => l.id === id) || null;
  /** A lesson's place in its chapter: { n, of }. */
  function placeOf(lesson) { const ls = lessonsOf(lesson.chapter); return { n: ls.indexOf(lesson) + 1, of: ls.length }; }
  /** A chapter's finale (Brief 054: Your first match) by its progress id, or null. */
  const finaleById = (id) => { const ch = PRIMER.chapters.find((c) => c.finale && c.finale.id === id); return ch ? ch.finale : null; };
  /** The finished lesson ids kept on this device, cleaned of ids no lesson (or finale) has (a lesson may have been renamed). */
  const doneSet = (ids) => new Set((Array.isArray(ids) ? ids : []).filter((id) => lessonById(id) || finaleById(id)));
  /** Chapter progress: { done, of, next (the first lesson not finished, or null) }. */
  function progress(chId, done) {
    const ls = lessonsOf(chId), d = ls.filter((l) => done.has(l.id)).length;
    return { done: d, of: ls.length, next: ls.find((l) => !done.has(l.id)) || null };
  }
  /** In a set path only the next lesson and finished ones open; in a free chapter every lesson does. */
  function rowState(lesson, done) {
    if (done.has(lesson.id)) return "done";
    const ch = PRIMER.chapters.find((c) => c.id === lesson.chapter), p = progress(lesson.chapter, done);
    if (ch && ch.path === "free") return "open";
    return p.next === lesson ? "next" : "locked";
  }
  /** The chapter Home names: the first with lessons left, else the last with lessons. */
  function homeChapter(done) {
    const cs = chapters();
    return cs.find((c) => progress(c.id, done).next) || cs[cs.length - 1] || null;
  }
  /** The lesson after `lesson` in its chapter, or null after the last one built. */
  function nextLesson(lesson) { const ls = lessonsOf(lesson.chapter), i = ls.indexOf(lesson); return ls[i + 1] || null; }
  /** A chapter's groups that have lessons, each with its lessons' numbers ("lessons 1–3"). */
  function groupsOf(ch) {
    const ls = lessonsOf(ch.id), gs = ch.groups && ch.groups.length ? ch.groups : [{ id: null, title: "" }];
    return gs.map((g) => {
      const mine = ls.filter((l) => (g.id === null ? true : l.group === g.id));
      const nums = mine.map((l) => ls.indexOf(l) + 1);
      return { id: g.id, title: g.title, lessons: mine, range: nums.length ? (nums.length > 1 ? `lessons ${nums[0]}–${nums[nums.length - 1]}` : `lesson ${nums[0]}`) : "" };
    }).filter((g) => g.lessons.length);
  }
  /** The chapter's intro line, with {count} as a word ("Three lessons in order..."). */
  const introOf = (ch) => String(ch.intro || "").replace("{count}", numberWord(lessonsOf(ch.id).length));
  /** The finale row (Then: a real match) shows only once the lesson it follows exists. */
  const finaleOf = (ch) => (ch.finale && lessonById(ch.finale.after) ? ch.finale : null);
  /** Brief 054 §B: the finale row's state. "soon" until the lesson it follows is done (as Brief 046 drew it); then
      "next" (Your first match, with Start); "done" once that match has ended (Replay). */
  function finaleState(fin, done) {
    if (!fin || !fin.id) return "soon";
    if (done.has(fin.id)) return "done";
    return done.has(fin.after) ? "next" : "soon";
  }

  const api = { PRIMER, placeHex, stepOf, fill, tokenValue, lessonText, newestRules, build, normalHit, goalMet, decided, runtimeText, allowed, isReach, moves,
    search, guided, check, checkAll, buildDeploy, pickLineup, deployPlacements, checkDeploy, atLimit, lastTurn, afterOpponent, opponentEnds, turnsOf, markHexes, hpOf, specialOn, mostThisTurn, mostDamage, damageBound, GOAL_TYPES, NOW, AT_END, goalUnits, final,
    applies, missedWhy, opponentActs, opponentStep, playOpponent, endsAtOnce, endTurn, trivial, variant, lessonsOf, chapters, lessonById, placeOf, doneSet, progress, rowState, homeChapter, nextLesson,
    groupsOf, introOf, finaleOf, finaleById, finaleState, numberWord };
  if (node) module.exports = api; else root.GGPrimer = api;
})(this);
