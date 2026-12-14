/* Flagfall Arena — the primer's lesson runner (Brief 046). No screen code: it builds a lesson as a real match, fills its
   text from the rule set, checks its goal against the match, and searches whether the goal can be reached. The board
   (board/app/primer.js) and the every-lesson check (board/tests/test_primer.js) both use it, so they can never disagree.
   Lessons themselves are data in board/primer/lessons.js; nothing here knows any one lesson. */
(function (root) {
  "use strict";
  const node = typeof module !== "undefined";
  const E = node ? require("../engine.js") : root.GGEngine;
  const PRIMER = node ? require("./lessons.js") : root.GGLessons;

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
    const m = lesson.missed || {}, aa = m.afterAttack;
    const out = {
      name: f(lesson.name), subject: f(lesson.subject), goal: f(lesson.text.goal), why: f(lesson.text.why),
      done: { title: f((lesson.done && lesson.done.title) || PRIMER.doneTitle), line: f(lesson.done.line) },
      missed: { title: f(m.title), line: f(m.line) },
      afterAttack: aa ? { title: f(aa.title || m.title), line: f(aa.line) } : null
    };
    out.missing = missing;
    return out;
  }
  /** Runtime text values for a built lesson in match `st`: { hpLeft: the goal unit's HP, as the board shows it }. */
  function runtimeText(built, st) {
    const u = E.unitByUid(st, built.roles[built.lesson.goal.unit]);
    return { hpLeft: u ? E.fmt(Math.max(0, u.hp)) : undefined };
  }

  // ---------- Building a lesson ----------
  /** The newest preset: the rule set a real new game uses by default, so lessons run on it too. */
  function newestRules(D) { return D.PRESETS && D.PRESETS.length ? D.PRESETS[D.PRESETS.length - 1] : D.DEFAULT_RULESET; }
  /** Build a lesson as a real match on rule set `rs`: the engine's own new match on the 5v5 field, both sides deployed,
      then the set-up's units placed, the dummy's HP set and the side's per-turn Command, all before the first action.
      opt.without: roles to leave out (the must-fail variant). HP from a normal hit is always read from the full set-up.
      Returns { st, lesson, roles: { role: uid }, marks: { name: hex }, side } or throws with the reason. */
  function build(lesson, rs, opt) {
    opt = opt || {};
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
    if (!lineups[side].length) throw new Error("no unit on the player's side");
    if (!lineups[foe].length) throw new Error("no unit on the enemy side");
    const st = E.newMatch(rs, { first: side, size: PRIMER.size, lineups, names: { N: "North", S: "South" }, steadyDice: true });
    const G = E.fieldOf(st);
    // Both sides deploy anywhere legal (the engine's own path into play), then the set-up places them.
    for (const team of [side, foe]) {
      const zone = E.deployZone(st, team).filter((h) => h !== G.FLAG[team]), p = {};
      st.units.filter((x) => x.team === team).forEach((x, i) => { p[x.uid] = zone[i]; });
      const r = E.act(st, { type: "deploy", team, placements: p });
      if (!r.ok) throw new Error("deployment refused: " + r.error);
    }
    const taken = new Set();
    for (const u of all) {
      const team = u.side === "player" ? side : foe, h = placeHex(G, side, u.at);
      if (!h) throw new Error(`${u.role} is placed off the field`);
      if (G.onFlag(h)) throw new Error(`${u.role} is placed on a flag hex`);
      if (taken.has(h)) throw new Error(`two units on ${h}`);
      taken.add(h);
      E.unitByUid(st, roles[u.role]).hex = h;
      void team;
    }
    const marks = {};
    for (const name in lesson.setup.marks || {}) {
      const h = placeHex(G, side, lesson.setup.marks[name]);
      if (!h) throw new Error(`mark ${name} is off the field`);
      marks[name] = h;
    }
    // A normal turn, not the first: the side's per-turn Command (commandFor "full").
    st.cmd = E.commandFor(st, side, "full");
    const rec = st.spend[st.spend.length - 1]; if (rec) rec.cmd = st.cmd;
    for (let i = st.log.length - 1; i >= 0; i--) if (st.log[i].kind === "turn" && /Command$/.test(st.log[i].text || "")) { st.log[i].text = `${side === "N" ? "North" : "South"} turn ${st.turn}: ${E.fmt(st.cmd)} Command`; break; }
    // HP of exactly one normal hit, read from the full set-up (the must-fail variant keeps the full lesson's HP).
    for (const u of all) {
      if (!u.hp) continue;
      if (!u.hp.normalHitFrom) throw new Error(`${u.role}: unknown HP rule`);
      const hp = opt.hp && opt.hp[u.role] !== undefined ? opt.hp[u.role] : normalHit(lesson, rs, u.hp.normalHitFrom, u.role, u.hp.placing);
      E.unitByUid(st, roles[u.role]).hp = hp;
    }
    st.actions = [];   // the set-up is not an action: a lesson's record starts empty
    if (st.events) st.events.length = 0;
    return { st, lesson, roles, marks, side };
  }
  /** The normal hit of `fromRole` on `toRole` in the lesson's full set-up: the attack sheet's numbers (breakdown, then the
      normal die). placing: { role: mark } moves those units to those marks first (where the lesson expects the attack
      to come from, e.g. a friend that must walk in to support). */
  function normalHit(lesson, rs, fromRole, toRole, placing) {
    const b = build(lesson, rs, { hp: { [toRole]: 1 } });   // HP doesn't change the breakdown; 1 avoids recursion
    for (const role in placing || {}) {
      const x = E.unitByUid(b.st, b.roles[role]), h = b.marks[placing[role]];
      if (!x || !h) throw new Error(`normal hit: cannot place ${role} on ${placing[role]}`);
      if (b.st.units.some((y) => y !== x && y.hp > 0 && y.hex === h)) throw new Error(`normal hit: ${placing[role]} is taken`);
      x.hex = h;
    }
    const u = E.unitByUid(b.st, b.roles[fromRole]), t = E.unitByUid(b.st, b.roles[toRole]);
    if (!u || !t) throw new Error(`normal hit: no ${!u ? fromRole : toRole}`);
    const bd = E.breakdown(b.st, u, t, u.hex);
    return E.applyDie(b.st, bd.value, E.normalDie(b.st), bd.dodge);
  }

  // ---------- Goals ----------
  /** Is the lesson's goal met in match `st`? */
  function goalMet(built, st) {
    const g = built.lesson.goal, u = E.unitByUid(st, built.roles[g.unit]);
    if (!u) return false;
    if (g.type === "reach") return u.hp > 0 && u.hex === built.marks[g.mark];
    if (g.type === "removed") return u.hp <= 0;
    throw new Error(`unknown goal type ${g.type}`);
  }

  const ATTACKS = new Set(["attack", "special", "pull"]);
  /** After the player's `action` in match `st`: "done" (goal met), "missed" (a decide-by-first-attack lesson's attack
      fell short) or null (play on). The board and the search both ask this, so they can't disagree. */
  function decided(built, st, action) {
    if (goalMet(built, st)) return "done";
    if (built.lesson.goal.decide === "firstAttack" && action && ATTACKS.has(action.type)) return "missed";
    return null;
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
  /** Every taught action the side to move can take now, from the engine's own options. */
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
  const keyOf = (st) => st.cmd + "|" + st.units.map((u) => [u.uid, u.hex, u.hp, u.stam, u.done ? 1 : 0, u.braced ? 1 : 0, u.sp || ""].join(",")).join(";");
  /** Search the player's turn: every sequence of taught actions up to `depth` actions, at most `cap` positions.
      Returns { status: "solvable" | "impossible" | "tooBig", path, positions }. */
  function search(built, opt) {
    opt = opt || {};
    const depth = opt.depth || 8, cap = opt.cap || 20000;
    const start = built.st;
    if (goalMet(built, start)) return { status: "solvable", path: [], positions: 1 };
    const seen = new Set([keyOf(start)]);
    let frontier = [{ st: start, path: [] }];
    for (let d = 0; d < depth && frontier.length; d++) {
      const next = [];
      for (const n of frontier) {
        for (const a of moves(built, n.st)) {
          const s = E.cloneLite(n.st);
          try { E.apply(s, a); } catch (e) { if (!e.illegal) throw e; continue; }
          const k = keyOf(s);
          if (seen.has(k)) continue;
          seen.add(k);
          if (seen.size > cap) return { status: "tooBig", path: null, positions: seen.size };
          const path = n.path.concat([a]);
          const d = decided(built, s, a);
          if (d === "done") return { status: "solvable", path, positions: seen.size };
          if (d === "missed") continue;   // the first attack decided, short: a dead end
          if (s.phase === "play" && s.toMove === built.side) next.push({ st: s, path });
        }
      }
      frontier = next;
    }
    return { status: "impossible", path: null, positions: seen.size };
  }

  // ---------- The every-lesson check ----------
  /** Everything wrong with one lesson on rule set `rs`, as lines such as "<lesson id> on v3.12: must-fail solvable".
      Empty when the lesson builds, its text fills, its goal can be reached and isn't met already, and its must-fail
      variant can't be solved. */
  function check(lesson, rs, opt) {
    const name = `${lesson.id} on ${rs.id || rs.name}`, out = [];
    let built;
    try { built = build(lesson, rs); } catch (e) { return [`${name}: cannot build (${e.message})`]; }
    const tx = lessonText(lesson, rs, built.st, runtimeText(built, built.st));
    if (tx.missing.length) out.push(`${name}: unfilled ${tx.missing.map((m) => "{" + m + "}").join(", ")}`);
    if (lesson.goal.type === "reach" && !built.marks[lesson.goal.mark]) out.push(`${name}: goal names no mark "${lesson.goal.mark}"`);
    if (goalMet(built, built.st)) { out.push(`${name}: trivial`); return out; }
    const r = search(built, opt);
    if (r.status === "tooBig") out.push(`${name}: too big to check (${r.positions} positions)`);
    else if (r.status === "impossible") out.push(`${name}: impossible`);
    if (lesson.mustFail) {
      let v;
      try { v = build(lesson, rs, { without: lesson.mustFail.without }); } catch (e) { out.push(`${name}: must-fail variant cannot build (${e.message})`); return out; }
      const rv = search(v, opt);
      if (rv.status === "solvable") out.push(`${name}: must-fail solvable`);
      else if (rv.status === "tooBig") out.push(`${name}: must-fail too big to check (${rv.positions} positions)`);
    }
    return out;
  }
  /** Every lesson on rule set `rs`. */
  function checkAll(rs, opt) { return PRIMER.lessons.reduce((acc, l) => acc.concat(check(l, rs, opt)), []); }

  // ---------- Chapters and progress (for the screens) ----------
  const lessonsOf = (chId) => PRIMER.lessons.filter((l) => l.chapter === chId);
  /** Chapters that have lessons, in order. */
  const chapters = () => PRIMER.chapters.filter((c) => lessonsOf(c.id).length);
  const lessonById = (id) => PRIMER.lessons.find((l) => l.id === id) || null;
  /** A lesson's place in its chapter: { n, of }. */
  function placeOf(lesson) { const ls = lessonsOf(lesson.chapter); return { n: ls.indexOf(lesson) + 1, of: ls.length }; }
  /** The finished lesson ids kept on this device, cleaned of ids no lesson has (a lesson may have been renamed). */
  const doneSet = (ids) => new Set((Array.isArray(ids) ? ids : []).filter((id) => lessonById(id)));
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

  const api = { PRIMER, placeHex, stepOf, fill, tokenValue, lessonText, newestRules, build, normalHit, goalMet, decided, runtimeText, allowed, isReach, moves,
    search, check, checkAll, lessonsOf, chapters, lessonById, placeOf, doneSet, progress, rowState, homeChapter, nextLesson,
    groupsOf, introOf, finaleOf, numberWord };
  if (node) module.exports = api; else root.GGPrimer = api;
})(this);
