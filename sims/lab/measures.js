// The lab's measures (Brief 008). A measure is a name and a set of per-game columns; a job order lists the names it
// wants. A new measure is a new entry here, never a new workflow. Every measure reads the game as it is played (the
// hooks of watch.js playOut) and returns its columns at the end. Columns are numbers or short strings; totals are made
// by summing number columns per matchup (merge.js), so prefer counts over rates here.
//
// Each measure: { about: "plain words", columns: [...], make(ctx) -> { before?(st, choice, ms), after?(st, choice, r), end(st) -> {col: value} } }
// ctx: { E, Bot, aTeam (the side brain A plays, "N"/"S"), brains: { N, S } }
"use strict";

const ST = require("./sideturn.js");   // Brief 037-2: every bot side-turn, as a histogram per game
const isLight = (E, st, u) => /^light/.test(E.card(st, u).icon || "");

/** Who of `team` (not flag holders) stands inside the reach of an enemy special warmed up the turn before: Map uid → the
    warmed units' uids, in unit order; null when no enemy special is warm. The reach is the warmed unit's movement next
    turn plus its special's (Bot.canThreaten). Used by `specialsafety` and by sims/moments' warm_reach (Brief 065). */
function inWarmReach(E, Bot, st, team) {
  const reachOf = (w) => {
    const k = E.specialOf(st, w), n = (st.rs.specials && st.rs.specials[k]) || {}, c = E.card(st, w);
    if (k === "javelin") return n.maxRange || 3;
    if (k === "arcHit" || k === "pickOff" || k === "skewer") return 1;
    return c.range > 1 ? c.range : 1;
  };
  const warm = E.alive(st).filter((w) => w.team !== team && w.sp === "warm");
  if (!warm.length) return null;
  const out = new Map();
  for (const u of E.alive(st)) {
    if (u.team !== team || E.isHolder(st, u)) continue;
    const by = warm.filter((w) => Bot.canThreaten(st, w, u.hex, reachOf(w))).map((w) => w.uid);
    if (by.length) out.set(u.uid, by);
  }
  return out;
}

const MEASURES = {
  outcome: {
    about: "How the game ended, in the baseline table's terms, and how it went for brain A.",
    columns: ["end", "turn_limit", "decisive", "pulls", "a_result", "first_won"],
    make(ctx) {
      const { E } = ctx; let pulls = 0, lastPull = false;
      return {
        after(st, c, r) { if (r.ok && c.action.type === "pull") { pulls++; lastPull = true; } else if (r.ok && c.action.type !== "end") lastPull = false; },
        end(st) {
          const res = st.result, w = res && res.winner, how = res ? res.how : "unfinished";
          const end = !res ? "unfinished" : !w ? "draw" : how === "KO" ? (lastPull ? "pull_ko" : "holder_ko") : how === "TKO" ? "tko" : /turn limit/.test(how) ? "tiebreak_win" : "other";
          const tl = res && /turn limit/.test(how) ? 1 : 0;
          return { end, turn_limit: tl, decisive: w && !tl ? 1 : 0, pulls,
            a_result: !res ? "unfinished" : !w ? "draw" : (w === ctx.aTeam ? "win" : "loss") + (tl ? "_tiebreak" : ""),
            first_won: w && !tl ? (w === st.first ? 1 : 0) : "" };
        }
      };
    }
  },

  timing: {
    about: "How long the computer thought: total and worst time per side-turn, in milliseconds on the machine that ran it. Brief 019: and its work, as positions scored (Brain 5 family: every whole-turn plan step it examines is a scored position), total and worst side-turn; machine-independent (F24).",
    // Brief 037-2: and every side-turn, as a small histogram per game (sims/lab/sideturn.js), positions and milliseconds,
    // so the merge step gives the median, 95th percentile and worst over all of a run's side-turns (tables/sideturn.csv).
    columns: ["bot_turns", "bot_ms", "bot_ms_max_turn", "bot_positions", "bot_positions_max_turn", "bot_pos_hist", "bot_ms_hist"],
    make(ctx) {
      const S = ctx && ctx.Bot && ctx.Bot.stats5;
      let key = "", cur = 0, turns = 0, total = 0, max = 0, last = S ? S.values : 0, pos = 0, curPos = 0, maxPos = 0;
      const msList = [], posList = [];
      const close = () => { turns++; max = Math.max(max, cur); maxPos = Math.max(maxPos, curPos); msList.push(cur); if (S) posList.push(curPos); };
      return {
        before(st, c, ms) {
          const k = st.turn + st.toMove;
          if (k !== key) { if (key) close(); key = k; cur = 0; curPos = 0; }
          cur += ms; total += ms;
          if (S) { const d = S.values - last; last = S.values; curPos += d; pos += d; }
        },
        end() { if (key) close(); return { bot_turns: turns, bot_ms: total, bot_ms_max_turn: max, bot_positions: pos, bot_positions_max_turn: maxPos, bot_pos_hist: ST.encode(posList), bot_ms_hist: ST.encode(msList) }; }
      };
    }
  },

  evade: {
    about: "Evade chances after adjacent attacks by Light units: taken, safer hex available and taken, and why there was no legal step (engine whyNoMove).",
    columns: ["evade_chances", "evade_taken", "evade_safer_chances", "evade_safer_taken", "evade_no_step", "no_step_cap", "no_step_command", "no_step_stamina", "no_step_zone", "no_step_tackle", "no_step_blocked", "no_step_other"],
    make(ctx) {
      const { E, Bot } = ctx, o = Object.fromEntries(MEASURES.evade.columns.map((k) => [k, 0])), chance = new Set();
      return {
        before(st, c) {
          const a = c.action, u = a.uid && E.unitByUid(st, a.uid);
          if (a.type === "move" && u && u.evadeFrom && chance.has(u.uid)) { o.evade_taken++; chance.delete(u.uid); if (chance.delete(u.uid + "#safer")) o.evade_safer_taken++; }
        },
        after(st, c, r) {
          const a = c.action;
          if (a.type === "end") { chance.clear(); return; }
          if (!r.ok || a.type !== "attack") return;
          const u = E.unitByUid(st, a.uid);
          if (!u || u.hp <= 0 || !u.evadeFrom) return;
          const mv = Object.keys(E.options(st, u.uid).moves);
          if (mv.length) {
            o.evade_chances++; chance.add(u.uid);
            const B0 = ctx.brains[u.team], t0 = Bot.threat(st, u.team, B0, true);
            if (mv.some((h) => { const s1 = E.cloneLite(st); try { E.apply(s1, { type: "move", uid: u.uid, to: h }); } catch (e) { return false; } return Bot.threat(s1, u.team, B0, true) < t0 - 1e-9; })) { o.evade_safer_chances++; chance.add(u.uid + "#safer"); }
          } else {
            o.evade_no_step++;
            const why = E.whyNoMove(st, u) || "";
            const k = /^No free hex/.test(why) ? "blocked" : /full cap/.test(why) ? "cap" : /Command/.test(why) ? "command" : /Stamina for a step/.test(why) ? "stamina" : /zone/.test(why) ? "zone" : /Tackled/.test(why) ? "tackle" : "other";
            o["no_step_" + k]++;
          }
        },
        end() { return o; }
      };
    }
  },

  banked: {
    about: "Brief 050 (banked Evade, v3.14): every Evade an attack (or special) leaves pending, per game. chances: Evades left pending; taken: at least one step taken; held: another friendly unit acted while it waited; held_support: held, and a friend's attack counted its Support; lost_kill: lost because the attacked unit was removed (ruling 1); lost_end: still pending at End turn with a legal step left (a lapse); end_nostep: pending at End turn with no legal step; declined: ended with End unit and no step taken although one was legal; split: two or more Evade moves; cut: ended by another unit's action (the old rule, v3.13). support_wait: Support points on attacks from units waiting on their Evade; support_split: the part of those from units already part-way through a split Evade. _a columns: the same for brain A's side. light_lost_a / _b: Light units removed, brain A's side and brain B's.",
    columns: ["bank_chances", "bank_taken", "bank_held", "bank_held_support", "bank_lost_kill", "bank_lost_end", "bank_end_nostep", "bank_declined", "bank_split", "bank_cut",
      "bank_support_wait", "bank_support_split", "bank_chances_a", "bank_taken_a", "bank_held_a", "bank_held_support_a", "bank_lost_kill_a", "bank_lost_end_a", "bank_support_wait_a", "bank_support_split_a",
      "light_lost_a", "light_lost_b"],
    make(ctx) {
      const { E } = ctx, o = Object.fromEntries(MEASURES.banked.columns.map((k) => [k, 0])), ep = new Map();   // uid -> the Evade it waits on
      const add = (k, team, n) => { o[k] += n === undefined ? 1 : n; if (team === ctx.aTeam && o[k + "_a"] !== undefined) o[k + "_a"] += n === undefined ? 1 : n; };
      const close = (uid, e, how) => {
        add("bank_chances", e.team); if (e.moves) add("bank_taken", e.team); if (e.held) add("bank_held", e.team); if (e.held && e.supported) add("bank_held_support", e.team);
        if (e.moves >= 2) o.bank_split++;
        if (how) add(how, e.team);
        ep.delete(uid);
      };
      const legalStep = (st, uid) => Object.keys(E.options(st, uid).moves).length > 0;
      return {
        before(st, c) {
          const a = c.action;
          if (a.type === "attack" && a.uid && a.target) {   // Support from waiting units on this attack (specials not counted)
            const u = E.unitByUid(st, a.uid), t = E.unitByUid(st, a.target);
            if (u && t && u.hp > 0 && t.hp > 0) {
              const d = E.breakdown(st, u, t, u.hex).detail;
              if (!d.noSupport && d.support > 0) {
                const per = d.support / d.supporters.length;
                for (const sid of d.supporters) {
                  const e = ep.get(sid), x = E.unitByUid(st, sid);
                  if (!e || !x || x.done || !x.evadeFrom) continue;
                  add("bank_support_wait", e.team, per); if (x.evadeMoved) add("bank_support_split", e.team, per);
                  e.supported = true;
                }
              }
            }
          }
          if (a.type === "end") for (const [uid, e] of [...ep]) {
            const x = E.unitByUid(st, uid);
            close(uid, e, x && x.hp > 0 && !x.done && x.evadeFrom ? (legalStep(st, uid) ? "bank_lost_end" : "bank_end_nostep") : null);
          }
          if (a.type === "done" && ep.has(a.uid)) { const e = ep.get(a.uid); e.declining = !e.moves && legalStep(st, a.uid); }
        },
        after(st, c, r) {
          const a = c.action;
          if (!r || !r.ok || a.type === "end") return;
          for (const [uid, e] of [...ep]) {
            const x = E.unitByUid(st, uid);
            const still = !!(x && x.hp > 0 && !x.done && x.evadeFrom);
            if (a.uid === uid && a.type === "move") e.moves++;
            else if (a.uid && a.uid !== uid && still) e.held = true;   // it waited past another unit's action (the old rule cuts it instead)
            if (still) continue;
            const t = E.unitByUid(st, e.target);
            const how = x && x.hp <= 0 ? null : a.uid === uid ? (a.type === "done" && e.declining ? "bank_declined" : null) : t && t.hp <= 0 ? "bank_lost_kill" : "bank_cut";
            close(uid, e, how);
          }
          if ((a.type === "attack" || a.type === "special") && a.uid) {
            const u = E.unitByUid(st, a.uid);
            if (u && u.hp > 0 && !u.done && u.evadeFrom && !ep.has(u.uid)) ep.set(u.uid, { team: u.team, target: u.evadeFrom, moves: 0, held: false, supported: false });
          }
        },
        end(st) {
          for (const [uid, e] of [...ep]) close(uid, e, null);
          for (const u of st.units) if (u.hp <= 0 && isLight(E, st, u)) o[u.team === ctx.aTeam ? "light_lost_a" : "light_lost_b"]++;
          for (const k of ["bank_support_wait", "bank_support_split", "bank_support_wait_a", "bank_support_split_a"]) o[k] = Math.round(o[k] * 100) / 100;
          return o;
        }
      };
    }
  },

  evadehold: {
    about: "Brief 059 (Evade holding, v3.14), per game, each column for brain A's side (_a) and brain B's (_b). ev_pending: Evades an attack (or special) left pending with a legal step; ev_held: of those, still waiting after another friendly unit acted; ev_taken: a step taken; ev_lost_kill: lost because the attacked unit was removed (ruling 1); ev_lapsed: still pending at End turn with a legal step left. kill_ev_lost: kills (the target removed by an attack or special) that cost one or more Light units an Evade, the finisher's own included (a Light finisher next to its target would have had one); kill_ev_lost_heavy: of those, a Heavy friend that had not finished could attack the target just before the kill (in reach to finish instead; it need not have killed). light_kills: kills of a target that two or more of the side's units attacked that turn, all of them Light; light_kills_top_hp: of those, the finisher had the most HP left among the attackers still on the field (ties count). light_turn_end: Light units on the field at their side's End turn; light_exposed: of those, within reach of two or more enemies next turn (the bot's canThreaten). ev_no_cmd: Evades not taken for lack of Command (no legal step after the attack, or none at End turn, because Command ran out), each Evade counted once.",
    columns: ["ev_pending_a", "ev_pending_b", "ev_held_a", "ev_held_b", "ev_taken_a", "ev_taken_b", "ev_lost_kill_a", "ev_lost_kill_b", "ev_lapsed_a", "ev_lapsed_b",
      "kill_ev_lost_a", "kill_ev_lost_b", "kill_ev_lost_heavy_a", "kill_ev_lost_heavy_b", "light_kills_a", "light_kills_b", "light_kills_top_hp_a", "light_kills_top_hp_b",
      "light_turn_end_a", "light_turn_end_b", "light_exposed_a", "light_exposed_b", "ev_no_cmd_a", "ev_no_cmd_b"],
    make(ctx) {
      const { E, Bot } = ctx, o = Object.fromEntries(MEASURES.evadehold.columns.map((k) => [k, 0]));
      const inc = (k, team) => { o[k + (team === ctx.aTeam ? "_a" : "_b")]++; };
      const heavy = (st, u) => /^heavy/.test(E.card(st, u).icon || "");
      const ep = new Map();          // uid -> { team, target, moves, held, noCmd }
      let hit = new Map();           // target uid -> Set of attackers this side-turn
      let pre = null;                // what stood just before an attack or special
      const noCmd = (st, u) => /Command for a step/.test(E.whyNoMove(st, u) || "");
      const legal = (st, uid) => Object.keys(E.options(st, uid).moves).length > 0;
      const close = (uid, e, how) => { if (how) inc(how, e.team); if (e.moves) inc("ev_taken", e.team); if (e.held) inc("ev_held", e.team); ep.delete(uid); };
      return {
        before(st, c) {
          const a = c.action;
          pre = null;
          if ((a.type === "attack" || a.type === "special") && a.uid) {
            const u = E.unitByUid(st, a.uid), t = a.target && E.unitByUid(st, a.target);
            if (u && t && t.team !== u.team && t.hp > 0) {
              const waiting = [...ep].filter(([uid, e]) => e.target === t.uid && uid !== u.uid).map(([uid]) => uid);
              const ownEvade = isLight(E, st, u) && !!E.card(st, u).evade && E.fieldOf(st).dist(u.hex, t.hex) === 1;
              const heavyIn = E.alive(st).some((h) => h.team === u.team && h !== u && !h.done && heavy(st, h) && E.options(st, h.uid).attacks.some((x) => x.target === t.uid));
              const before = [...(hit.get(t.uid) || [])].filter((x) => x !== u.uid).map((x) => E.unitByUid(st, x)).filter((x) => x && x.hp > 0);
              pre = { team: u.team, target: t.uid, waiting, ownEvade, heavyIn, uHp: u.hp, uLight: isLight(E, st, u), others: before, allLight: isLight(E, st, u) && before.every((x) => isLight(E, st, x)), ids: new Set([u.uid].concat([...(hit.get(t.uid) || [])])) };
            }
          }
          if (a.type === "end") {
            for (const [uid, e] of [...ep]) {
              const x = E.unitByUid(st, uid);
              if (x && x.hp > 0 && !x.done && x.evadeFrom) {
                if (legal(st, uid)) close(uid, e, "ev_lapsed");
                else { if (!e.moves && !e.noCmd && noCmd(st, x)) { e.noCmd = true; inc("ev_no_cmd", e.team); } close(uid, e, null); }
              } else close(uid, e, null);
            }
            for (const u of E.alive(st)) if (u.team === st.toMove && isLight(E, st, u)) {
              inc("light_turn_end", u.team);
              if (E.alive(st).filter((e) => e.team !== u.team && Bot.canThreaten(st, e, u.hex)).length >= 2) inc("light_exposed", u.team);
            }
          }
          if (a.type === "done" && ep.has(a.uid)) {
            const e = ep.get(a.uid), x = E.unitByUid(st, a.uid);
            if (x && !e.moves && !e.noCmd && !legal(st, a.uid) && noCmd(st, x)) { e.noCmd = true; inc("ev_no_cmd", e.team); }
          }
        },
        after(st, c, r) {
          const a = c.action;
          if (a.type === "end") { hit = new Map(); pre = null; return; }
          if (!r || !r.ok) { pre = null; return; }
          if (pre) {
            const t = E.unitByUid(st, pre.target);
            if (!hit.has(pre.target)) hit.set(pre.target, new Set());
            hit.get(pre.target).add(a.uid);
            if (t && t.hp <= 0) {
              const lost = pre.waiting.some((uid) => { const x = E.unitByUid(st, uid); return x && isLight(E, st, x); }) || pre.ownEvade;
              if (lost) { inc("kill_ev_lost", pre.team); if (pre.heavyIn) inc("kill_ev_lost_heavy", pre.team); }
              if (pre.others.length >= 1 && pre.allLight) { inc("light_kills", pre.team); if (pre.others.every((x) => pre.uHp >= x.hp)) inc("light_kills_top_hp", pre.team); }
            }
          }
          for (const [uid, e] of [...ep]) {
            const x = E.unitByUid(st, uid), still = !!(x && x.hp > 0 && !x.done && x.evadeFrom);
            if (a.uid === uid && a.type === "move") e.moves++;
            else if (a.uid && a.uid !== uid && still) e.held = true;
            if (still) continue;
            const t = E.unitByUid(st, e.target);
            close(uid, e, x && x.hp > 0 && a.uid !== uid && t && t.hp <= 0 ? "ev_lost_kill" : null);
          }
          if ((a.type === "attack" || a.type === "special") && a.uid) {
            const u = E.unitByUid(st, a.uid);
            if (u && u.hp > 0 && !u.done && u.evadeFrom && !ep.has(u.uid)) {
              if (legal(st, u.uid)) { ep.set(u.uid, { team: u.team, target: u.evadeFrom, moves: 0, held: false, noCmd: false }); inc("ev_pending", u.team); }
              else if (noCmd(st, u)) inc("ev_no_cmd", u.team);
            }
          }
          pre = null;
        },
        end(st) { for (const [uid, e] of [...ep]) close(uid, e, null); return o; }
      };
    }
  },

  light: {
    about: "Light units: removed, attacked, and their Dodge when attacked (sum of percentages; divide by light_attacked).",
    columns: ["light_start", "light_removed", "light_attacked", "light_dodge_sum"],
    make(ctx) {
      const { E } = ctx; let attacked = 0, dodge = 0;
      return {
        before(st, c) {
          if (c.action.type !== "attack") return;
          const t = E.unitByUid(st, c.action.target);
          if (t && isLight(E, st, t)) { attacked++; dodge += E.card(st, t).dodge && st.rs.switches.dodgeRoom ? E.dodgeRoom(st, t).pct : 0; }
        },
        end(st) { const L = st.units.filter((u) => isLight(E, st, u)); return { light_start: L.length, light_removed: L.filter((u) => u.hp <= 0).length, light_attacked: attacked, light_dodge_sum: dodge }; }
      };
    }
  },

  clock: {
    about: "The last 3 turns: side-turns that start behind on the tiebreak, and of those, turns with an attack on the enemy holder or a pull; who led at turn limit - 3 and how that ended; what the side behind still had besides its holder.",
    columns: ["late_behind_turns", "late_behind_press", "late_ahead_turns", "late_ahead_press", "lead_at_3", "lead_at_3_end", "trail_attackers_at_3"],
    make(ctx) {
      const { E } = ctx; let key = "", cur = null, lead3, trail = "";
      const o = { late_behind_turns: 0, late_behind_press: 0, late_ahead_turns: 0, late_ahead_press: 0 };
      const close = () => { if (!cur) return; const k = cur.pos === "behind" ? "late_behind" : cur.pos === "ahead" ? "late_ahead" : null; if (k) { o[k + "_turns"]++; if (cur.press) o[k + "_press"]++; } cur = null; };
      return {
        before(st, c) {
          const lim = E.turnLimit(st), k = st.turn + st.toMove;
          if (k !== key) {
            key = k; close();
            if (st.turn >= lim - 2) { const l = E.tiebreak(st).winner; cur = { pos: l === st.toMove ? "ahead" : l ? "behind" : "level", press: false }; }
            if (lead3 === undefined && st.turn >= lim - 3) { lead3 = E.tiebreak(st).winner || ""; if (lead3) trail = E.alive(st).filter((x) => x.team === E.foeOf(lead3) && !E.isHolder(st, x)).length; }
          }
          if (cur && (c.action.type === "pull" || (c.action.type === "attack" && E.isHolder(st, E.unitByUid(st, c.action.target))))) cur.press = true;
        },
        end(st) {
          close();
          const w = st.result && st.result.winner, tl = st.result && /turn limit/.test(st.result.how);
          const l3 = lead3 === undefined ? "ended_earlier" : lead3 === "" ? "level" : lead3 === "N" ? "N" : "S";
          const e3 = lead3 ? (!w ? "draw" : w !== lead3 ? "lost" : tl ? "won_tiebreak" : "won_decisive") : "";
          return Object.assign(o, { lead_at_3: l3, lead_at_3_end: e3, trail_attackers_at_3: trail });
        }
      };
    }
  },

  flagrules: {
    about: "Brief 015: set spear hits; Ranged pulls; and (attacker, target) pairs at each side-turn start that a flag straight between makes illegal under flagBlocksLine (counted on every rule set, so v3.5 shows how many it would block).",
    columns: ["spear_hits", "ranged_pulls", "flag_line_pairs"],
    make(ctx) {
      const { E } = ctx, o = { spear_hits: 0, ranged_pulls: 0, flag_line_pairs: 0 };
      let seen = 0, key = "", pull = false;
      const open = (st) => Object.assign({}, st, { rs: Object.assign({}, st.rs, { switches: Object.assign({}, st.rs.switches, { flagBlocksLine: false }) }) });
      return {
        before(st, c) {
          const k = st.turn + st.toMove;
          if (k !== key) {
            key = k;
            const s2 = open(st);
            for (const u of E.alive(st)) if (u.team === st.toMove) for (const t of E.alive(st)) {
              if (t.team !== u.team && E.fieldOf(st).dist(u.hex, t.hex) >= 2 && E.fieldOf(st).flagBetween(u.hex, t.hex) && E.canAttackFrom(s2, u, u.hex, t)) o.flag_line_pairs++;
            }
          }
          const u = c.action.uid && E.unitByUid(st, c.action.uid);
          pull = c.action.type === "pull" && !!u && E.card(st, u).range > 1;
        },
        after(st, c, r) {
          if (pull && r.ok && !c.refusedEnd) o.ranged_pulls++;
          pull = false;
          for (; seen < st.log.length; seen++) { const t = st.log[seen].text || ""; const m = t.match(/braced \S+ at \S+ deals/g); if (m) o.spear_hits += m.length; }
        },
        end() { return o; }
      };
    }
  },

  specials: {
    about: "Brief 011 (v3.7): per special, times warmed up, fired, lapsed, warmed units removed before firing, kills, damage dealt and the average normal hit it replaced (engine preview, from the same hex); special hits on braced targets; and actions that left both sides with a win condition (F20). Brief 041 (v3.12): Arc Hits by centre (arc_<centre>_*, centre = enemy, empty or friend: fired, enemies hit, kills, parries and Tramples drawn); a hex-centred Arc Hit also counts in the sp_arcHit_* columns, its normal hit being the first enemy hit's.",
    columns: (() => {
      const c = ["sp_warm", "sp_fired", "sp_lapsed", "sp_removed", "sp_braced_hits", "sp_braced_dmg", "both_win_actions"];
      for (const k of ["arcHit", "pickOff", "bullseye", "arrowStorm", "skewer", "javelin"]) for (const x of ["warm", "fired", "lapsed", "removed", "kills", "hits", "dmg", "normal"]) c.push(`sp_${k}_${x}`);
      for (const k of ["enemy", "empty", "friend"]) for (const x of ["fired", "hits", "kills", "parry", "trample"]) c.push(`arc_${k}_${x}`);   // Brief 041
      return c;
    })(),
    make(ctx) {
      const { E } = ctx, o = Object.fromEntries(MEASURES.specials.columns.map((k) => [k, 0]));
      const warm = new Map();   // uid -> kind, while warmed up and not yet fired, lapsed or removed
      let pend = null;
      const winBoth = (st) => {
        const w = {};
        for (const team of ["N", "S"]) {
          const foe = E.foeOf(team);
          if (st.pole[foe] >= st.rs.game.poleHP - 1e-9) w[team] = 1;
          else if (!st.units.some((u) => u.team === foe && u.hp > 0 && (st.rs.switches.tkoNeedsKeeper || !u.fk))) w[team] = 1;
        }
        return w.N && w.S;
      };
      return {
        before(st, c) {
          const a = c.action, u = a.uid && E.unitByUid(st, a.uid);
          pend = null;
          if (a.type === "end") {
            for (const x of E.alive(st)) if (x.team === st.toMove && x.sp === "charged" && warm.has(x.uid)) { const k = warm.get(x.uid); o.sp_lapsed++; o[`sp_${k}_lapsed`]++; warm.delete(x.uid); }
            return;
          }
          if (!u) return;
          const kind = E.specialOf(st, u);
          if (a.type === "warmup" && kind) pend = { type: "warmup", uid: u.uid, kind, again: warm.has(u.uid) };
          if (a.type === "special" && kind) {
            // Brief 041: an Arc Hit on a hex centre (empty or a friend) has no target unit: its first enemy hit stands in
            const hex = a.centre !== undefined && E.arcCentreWhy && !E.arcCentreWhy(st, u, a.centre) ? a.centre : null;
            const hits0 = hex ? E.specialHits(st, u, hex) : null;
            const t = hex ? hits0[0] && E.unitByUid(st, hits0[0].uid) : E.unitByUid(st, a.target);
            if (!t || (!hex && !E.specialCanTarget(st, u, t))) return;
            const hits = hits0 || E.specialHits(st, u, t), b = E.breakdown(st, u, t, u.hex);
            const normal = E.dieCases(st).reduce((s2, [d, p]) => s2 + p * E.applyDie(st, b.value, d, b.dodge), 0);
            const centre = kind !== "arcHit" ? null : !hex ? "enemy" : E.alive(st).some((f) => f.hex === hex && f.team === u.team) ? "friend" : "empty";
            pend = { type: "special", uid: u.uid, kind, centre, n0: st.log.length, hits: hits.map((h) => ({ uid: h.uid, dmg: h.dmg, braced: !!E.unitByUid(st, h.uid).braced })), normal };
          }
        },
        after(st, c, r) {
          if (!r.ok || c.refusedEnd) { pend = null; return; }
          if (winBoth(st)) o.both_win_actions++;
          if (pend && pend.type === "warmup") {
            if (pend.again) { /* a re-warm on the firing turn: the earlier warm-up neither fired nor lapsed */ o.sp_lapsed++; o[`sp_${pend.kind}_lapsed`]++; }
            o.sp_warm++; o[`sp_${pend.kind}_warm`]++; warm.set(pend.uid, pend.kind);
          }
          if (pend && pend.type === "special") {
            const k = pend.kind;
            o.sp_fired++; o[`sp_${k}_fired`]++; o[`sp_${k}_normal`] += pend.normal; warm.delete(pend.uid);
            for (const h of pend.hits) {
              o[`sp_${k}_hits`]++; o[`sp_${k}_dmg`] += h.dmg;
              if (E.unitByUid(st, h.uid).hp <= 0) o[`sp_${k}_kills`]++;
              if (h.braced) { o.sp_braced_hits++; o.sp_braced_dmg += h.dmg; }
            }
            if (pend.centre) {   // Brief 041: by centre; the reaction read from the action's own log line
              const c0 = pend.centre, text = st.log.slice(pend.n0).map((l) => l.text).join(" ");
              o[`arc_${c0}_fired`]++; o[`arc_${c0}_hits`] += pend.hits.length;
              o[`arc_${c0}_kills`] += pend.hits.filter((h) => E.unitByUid(st, h.uid).hp <= 0).length;
              if (/ parries for /.test(text)) o[`arc_${c0}_parry`]++;
              if (/ tramples /.test(text)) o[`arc_${c0}_trample`]++;
            }
          }
          pend = null;
          for (const [uid, k] of [...warm]) { const x = E.unitByUid(st, uid); if (!x || x.hp <= 0) { o.sp_removed++; o[`sp_${k}_removed`]++; warm.delete(uid); } }
        },
        end() { for (const k in o) if (/_(dmg|normal)$/.test(k)) o[k] = Math.round(o[k] * 100) / 100; return o; }
      };
    }
  },

  specialsafety: {
    about: "Brief 011 follow-up: how the other side reacts to a warmed-up special. At the start of each side-turn that faces at least one enemy special warmed up the turn before, counts that side's units inside its reach for next turn (the warmed unit's movement next turn plus the special's reach; flag holders are immune and left out), then at the end of that side-turn counts how many left, stayed (braced or not), came in, and how many inside reach braced. Then, on the warmed side's next turn, counts how many of the units that ended inside reach were hit by one of those warmed specials (each unit once). Brief 067, per brain (_a = brain A's side, _b = brain B's, the side facing the warm special): sw_threat_turns, sw_units_start, sw_entered, sw_exposed_end and sw_hit_next again, so a head to head shows which brain walks in.",
    columns: ["sw_threat_turns", "sw_units_start", "sw_exposed_start", "sw_left", "sw_stayed", "sw_entered", "sw_exposed_end", "sw_braced_in_reach", "sw_removed_in_reach",
      "sw_stayed_braced", "sw_stayed_unbraced", "sw_hit_next", "sw_hit_next_braced",
      "sw_threat_turns_a", "sw_threat_turns_b", "sw_units_start_a", "sw_units_start_b", "sw_entered_a", "sw_entered_b", "sw_exposed_end_a", "sw_exposed_end_b", "sw_hit_next_a", "sw_hit_next_b"],
    make(ctx) {
      const { E, Bot } = ctx, o = Object.fromEntries(MEASURES.specialsafety.columns.map((k) => [k, 0]));
      const by = (k, team, n) => { o[k + (team === ctx.aTeam ? "_a" : "_b")] += n; };   // Brief 067
      let key = "", start = null, watch = null, pend = null;   // watch: units that ended inside reach, waiting for the warmed side's next turn
      const warmers = (st, team) => E.alive(st).filter((w) => w.team !== team && w.sp === "warm").map((w) => w.uid);
      /** uids of `team`'s units (not holders) inside the reach of any warmed-up enemy special. */
      const exposed = (st, team) => { const x = inWarmReach(E, Bot, st, team); return x && new Set(x.keys()); };
      const close = (st) => {
        if (!start) return;
        const now = exposed(st, start.team) || new Set();
        for (const uid of start.set) {
          const u = E.unitByUid(st, uid); if (!u || u.hp <= 0) { o.sw_removed_in_reach++; continue; }
          if (now.has(uid)) { o.sw_stayed++; if (u.braced) o.sw_stayed_braced++; else o.sw_stayed_unbraced++; } else o.sw_left++;
        }
        for (const uid of now) { if (!start.set.has(uid)) { o.sw_entered++; by("sw_entered", start.team, 1); } if (E.unitByUid(st, uid).braced) o.sw_braced_in_reach++; }
        o.sw_exposed_end += now.size; by("sw_exposed_end", start.team, now.size);
        watch = now.size ? { warmers: new Set(warmers(st, start.team)), units: new Map([...now].map((uid) => [uid, !!E.unitByUid(st, uid).braced])), hit: new Set(), side: E.foeOf(start.team), turn: null } : null;
        start = null;
      };
      return {
        before(st, c) {
          const k = st.turn + st.toMove;
          if (k !== key) {
            key = k;
            if (watch) { if (watch.turn === null && st.toMove === watch.side) watch.turn = k; else if (watch.turn !== null) watch = null; }   // the warmed side's next turn only
            const set = exposed(st, st.toMove);
            if (set) { const n = E.alive(st).filter((u) => u.team === st.toMove && !E.isHolder(st, u)).length; o.sw_threat_turns++; o.sw_units_start += n; by("sw_threat_turns", st.toMove, 1); by("sw_units_start", st.toMove, n); o.sw_exposed_start += set.size; start = { team: st.toMove, set }; }
          }
          if (c.action.type === "end") close(st);
          pend = null;
          if (watch && watch.turn === k && c.action.type === "special" && watch.warmers.has(c.action.uid)) {
            const u = E.unitByUid(st, c.action.uid), t = E.unitByUid(st, c.action.target);
            if (u && t && E.specialCanTarget(st, u, t)) pend = E.specialHits(st, u, t).map((h) => h.uid);
            else if (u && c.action.centre !== undefined && E.arcCentreWhy && !E.arcCentreWhy(st, u, c.action.centre)) pend = E.specialHits(st, u, c.action.centre).map((h) => h.uid);   // Brief 041
          }
        },
        after(st, c, r) {
          if (pend && r.ok && !c.refusedEnd) for (const uid of pend) if (watch.units.has(uid) && !watch.hit.has(uid)) { watch.hit.add(uid); o.sw_hit_next++; by("sw_hit_next", E.foeOf(watch.side), 1); if (watch.units.get(uid)) o.sw_hit_next_braced++; }
          pend = null;
        },
        end(st) { close(st); return o; }
      };
    }
  },

  play: {
    about: "How each side played: braces, braces where no enemy could reach that unit next turn, attacks, attacks on a holder, moves, safety stops, actions the engine refused, and turns a brain ended because it hit an error.",
    columns: ["braces", "braces_no_threat", "attacks", "holder_attacks", "moves", "safety_stops", "refused", "bot_errors"],
    make(ctx) {
      const { E, Bot } = ctx, o = { braces: 0, braces_no_threat: 0, attacks: 0, holder_attacks: 0, moves: 0, safety_stops: 0, refused: 0, bot_errors: 0 };
      return {
        before(st, c) {
          const a = c.action;
          if (/Safety stop/.test(c.reason || "")) o.safety_stops++;
          if (/Hit an error/.test(c.reason || "")) o.bot_errors++;
          if (a.type === "brace") { o.braces++; const u = E.unitByUid(st, a.uid); if (u && !E.alive(st).some((e) => e.team !== u.team && Bot.canThreaten(st, e, u.hex))) o.braces_no_threat++; }
          if (a.type === "attack") { o.attacks++; if (E.isHolder(st, E.unitByUid(st, a.target))) o.holder_attacks++; }
          if (a.type === "move") o.moves++;
        },
        after(st, c, r) { if (!r.ok && !c.refusedEnd) o.refused++; },
        end() { return o; }
      };
    }
  }
};
// Brief 016: when the fighting started and stopped, how quiet the ending was, what each side had left. Read only.
const STALL_COLS = ["first_contact_turn", "first_attack_turn", "last_damage_turn", "quiet_end", "longest_quiet", "quiet_side_turns", "braces_last5",
  "units_n_l3", "units_s_l3", "uc_n_l3", "uc_s_l3", "holder_n_l3", "holder_s_l3", "flag_n_l3", "flag_s_l3", "gap_l3",
  "units_n_end", "units_s_end", "gap_end", "limit_decided_by", "limit_flag_margin", "damage_quiet_end"];
MEASURES.stall = {
  about: "Stalls (Brief 016): first contact, first attack or pull, last damage (turns); side-turns with no attack or pull at the end, longest run and in all after the first attack; braces in the last 5 turns; each side's units (holder left out), unit cap (UC, holder in), held flag and flag health at turn limit − 3 and at the end; the closest two opposing non-holder units; what decided a turn-limit game and by how much flag damage; and side-turns at the end after the last damage (damage_quiet_end, added for the summary's 5-side-turn line).",
  columns: STALL_COLS,
  make(ctx) {
    const { E } = ctx;
    let firstContact = "", firstAttack = "", lastDamage = "", lastDamageSide = -1, turn0 = 0, totals = null, l3 = null;
    const sides = [];   // one per side-turn, in order: { key, turn, attack }
    const braces = [];   // turn of every brace
    const total = (st) => st.units.reduce((a, u) => a + Math.max(u.hp, 0), 0) - st.pole.N - st.pole.S;   // falls when anything takes damage
    const adjacent = (st) => E.alive(st).some((u) => E.alive(st).some((e) => e.team !== u.team && E.fieldOf(st).dist(u.hex, e.hex) === 1));
    const others = (st, t) => E.alive(st).filter((u) => u.team === t && !E.isHolder(st, u));
    const gap = (st) => { const a = others(st, "N"), b = others(st, "S"); if (!a.length || !b.length) return ""; let g = Infinity; for (const x of a) for (const y of b) g = Math.min(g, E.fieldOf(st).dist(x.hex, y.hex)); return g; };
    const uc = (st, t) => E.alive(st).filter((u) => u.team === t).reduce((a, u) => a + E.ucOf(st.rs, E.card(st, u)), 0);   // Brief 055: riderUC
    const snap = (st) => ({ units_n_l3: others(st, "N").length, units_s_l3: others(st, "S").length, uc_n_l3: uc(st, "N"), uc_s_l3: uc(st, "S"),
      holder_n_l3: E.holderOf(st, "N") ? 1 : 0, holder_s_l3: E.holderOf(st, "S") ? 1 : 0, flag_n_l3: +E.flagShown(st, "N").toFixed(2), flag_s_l3: +E.flagShown(st, "S").toFixed(2), gap_l3: gap(st) });
    return {
      before(st, c) {
        turn0 = st.turn;
        const key = st.turn + st.toMove;
        if (!sides.length || sides[sides.length - 1].key !== key) sides.push({ key, turn: st.turn, attack: false });
        if (firstContact === "" && adjacent(st)) firstContact = st.turn;
        if (!l3 && st.phase === "play" && st.turn >= E.turnLimit(st) - 3) l3 = snap(st);
        totals = total(st);
      },
      after(st, c, r) {
        if (!r.ok || c.refusedEnd) return;
        const t = c.action.type;
        if (t === "attack" || t === "pull") { sides[sides.length - 1].attack = true; if (firstAttack === "") firstAttack = turn0; }
        if (t === "brace") braces.push(turn0);
        if (totals !== null && total(st) < totals - 1e-9) { lastDamage = turn0; lastDamageSide = sides.length - 1; }
        if (firstContact === "" && adjacent(st)) firstContact = turn0;
      },
      end(st) {
        let lastA = -1; sides.forEach((s, i) => { if (s.attack) lastA = i; });
        const firstA = sides.findIndex((s) => s.attack);
        let longest = 0, run = 0, quiet = 0;
        if (firstA >= 0) for (const s of sides.slice(firstA)) { if (s.attack) run = 0; else { run++; quiet++; longest = Math.max(longest, run); } }
        const res = st.result, how = res ? res.how : "", tl = /^turn limit/.test(how);
        return Object.assign({
          first_contact_turn: firstContact, first_attack_turn: firstAttack, last_damage_turn: lastDamage,
          quiet_end: sides.length - 1 - lastA, longest_quiet: longest, quiet_side_turns: quiet,
          braces_last5: braces.filter((t) => t >= st.turn - 4).length
        }, l3 || { units_n_l3: "", units_s_l3: "", uc_n_l3: "", uc_s_l3: "", holder_n_l3: "", holder_s_l3: "", flag_n_l3: "", flag_s_l3: "", gap_l3: "" }, {
          units_n_end: others(st, "N").length, units_s_end: others(st, "S").length, gap_end: gap(st),
          limit_decided_by: !tl ? "" : /pull damage/.test(how) ? "flag" : /fewer/.test(how) ? "units" : /draw/.test(how) ? "draw" : how,
          limit_flag_margin: tl ? +Math.abs(st.pole.S - st.pole.N).toFixed(2) : "",
          damage_quiet_end: sides.length - 1 - lastDamageSide
        });
      }
    };
  }
};

// Brief 019: leads. Lead here counts non-holder unit cap (UC, whole units), as brief 016's uc_* columns do; Brain 7's
// own lead (HP-weighted) is separate. Read only.
const sideUc = (E, st, t) => E.alive(st).filter((u) => u.team === t && !E.isHolder(st, u)).reduce((a, u) => a + E.ucOf(st.rs, E.card(st, u)), 0);   // Brief 055: riderUC
MEASURES.lead = {
  about: "Leads (Brief 019). lead_lost: 1 if a side led by 1+ non-holder UC at every side-turn start for at least two full rounds (five side-turn starts in a row, the game's end counting as the last) and the game ended with that side not ahead on non-holder UC and not the winner; lead_lost_side (N, S or both), its largest lead in the game (lead_lost_peak) and the turn that lead began (lead_lost_first_turn). lead_unused: 1 if the game ended on the turn limit with a side 1+ non-holder UC ahead at the first side-turn start of turn limit − 3; lead_unused_side.",
  columns: ["lead_lost", "lead_lost_side", "lead_lost_peak", "lead_lost_first_turn", "lead_unused", "lead_unused_side"],
  make(ctx) {
    const { E } = ctx; const obs = []; let key = "", l3;
    return {
      before(st) {
        const k = st.turn + st.toMove;
        if (k === key || st.phase !== "play") return;
        key = k;
        const d = sideUc(E, st, "N") - sideUc(E, st, "S");
        obs.push({ turn: st.turn, d });
        if (l3 === undefined && st.turn >= E.turnLimit(st) - 3) l3 = d;
      },
      end(st) {
        const fin = sideUc(E, st, "N") - sideUc(E, st, "S"), all = obs.concat([{ turn: st.turn, d: fin }]);
        const w = st.result && st.result.winner, lost = [];
        let peak = 0, first = "";
        for (const t of ["N", "S"]) {
          const sg = t === "N" ? 1 : -1;
          let run = 0, start = null, qual = null, pk = 0;
          for (const o of all) {
            pk = Math.max(pk, sg * o.d);
            if (sg * o.d >= 1) { if (!run) start = o.turn; run++; if (run >= 5 && qual === null) qual = start; } else run = 0;
          }
          if (qual !== null && sg * fin <= 0 && w !== t) { lost.push(t); if (pk > peak || first === "") { peak = Math.max(peak, pk); first = first === "" ? qual : Math.min(first, qual); } }
        }
        const tl = st.result && /turn limit/.test(st.result.how);
        const un = tl && l3 !== undefined && Math.abs(l3) >= 1;
        return { lead_lost: lost.length ? 1 : 0, lead_lost_side: lost.length === 2 ? "both" : lost[0] || "", lead_lost_peak: lost.length ? peak : "", lead_lost_first_turn: lost.length ? first : "",
          lead_unused: un ? 1 : 0, lead_unused_side: un ? (l3 > 0 ? "N" : "S") : "" };
      }
    };
  }
};
MEASURES.alone = {
  about: "Units lost alone or together (Brief 019), per side of the unit removed: alone if, at the start of the side-turn in which it was removed, no friendly unit other than its own holder (and itself) stood within 2 hexes of it; otherwise together. holder_strikes_solo/group: side-turns in which exactly one unit (or two or more) of that side attacked the enemy holder.",
  columns: ["lost_alone_n", "lost_alone_s", "lost_together_n", "lost_together_s", "holder_strikes_solo_n", "holder_strikes_solo_s", "holder_strikes_group_n", "holder_strikes_group_s"],
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(MEASURES.alone.columns.map((k) => [k, 0]));
    let key = "", alone = new Map(), side = null, strikers = new Set(), hpBefore = null;
    const close = () => { if (side && strikers.size) o[(strikers.size === 1 ? "holder_strikes_solo_" : "holder_strikes_group_") + side.toLowerCase()]++; strikers = new Set(); };
    return {
      before(st, c) {
        const k = st.turn + st.toMove;
        if (k !== key && st.phase === "play") {
          close(); key = k; side = st.toMove; alone = new Map();
          for (const u of E.alive(st)) alone.set(u.uid, !E.alive(st).some((f) => f.team === u.team && f.uid !== u.uid && !E.isHolder(st, f) && E.fieldOf(st).dist(f.hex, u.hex) <= 2));
        }
        hpBefore = new Map(st.units.map((u) => [u.uid, u.hp]));
        if (c.action.type === "attack") { const t = E.unitByUid(st, c.action.target); if (t && E.isHolder(st, t)) strikers.add(c.action.uid); }
      },
      after(st, c, r) {
        if (!hpBefore || c.refusedEnd) return;
        for (const u of st.units) if (hpBefore.get(u.uid) > 0 && u.hp <= 0) o[(alone.get(u.uid) ? "lost_alone_" : "lost_together_") + u.team.toLowerCase()]++;
        if (!r.ok && c.action.type === "attack") strikers.delete(c.action.uid);
        hpBefore = null;
      },
      end() { close(); return o; }
    };
  }
};
MEASURES.brain7 = {
  about: "Brain 7's own reading of the board (Brief 019), counted at the start of each side-turn it plays (per side, n/s): side-turns ahead and behind on its material (B1), ahead on both material and flag damage, storming (B3/B6), holding (B6), storming but waiting to strike the holder (B3), regrouping (B5), holder joining (B4), and the first turn it was ahead on both. lone_losing: attacks made, by any Brain 5-family side while ahead on Brain 7's material reading, that B2 calls lone and losing (no likely kill, no friend can join, the attacker expected to be removed next turn).",
  columns: ["b7_turns_n", "b7_turns_s", "b7_ahead_n", "b7_ahead_s", "b7_behind_n", "b7_behind_s", "b7_both_n", "b7_both_s", "b7_storm_n", "b7_storm_s", "b7_hold_n", "b7_hold_s", "b7_wait_n", "b7_wait_s", "b7_regroup_n", "b7_regroup_s", "b7_join_n", "b7_join_s", "b7_both_first_n", "b7_both_first_s", "lone_losing_n", "lone_losing_s"],
  make(ctx) {
    const { E, Bot } = ctx, o = Object.fromEntries(MEASURES.brain7.columns.map((k) => [k, k.startsWith("b7_both_first") ? "" : 0]));
    const ref = require("path").join(__dirname, "..", "..", "board", "brain.js");
    let key = "", pending = null;
    const B7 = (t) => { const b = ctx.brains[t]; return b && b.lead ? b : null; };
    const refLead = (() => { try { return require(ref).DEFAULT_BRAINS.brain7.lead; } catch (e) { return { lead: 1, care: 1, aheadAt: 1, killChance: 0.5 }; } })();
    return {
      before(st, c) {
        const k = st.turn + st.toMove, t = st.toMove, x = t.toLowerCase();
        if (k !== key && st.phase === "play") {
          key = k;
          const b = B7(t), cx = b && Bot.lead7Context(st, b);
          if (cx) {
            o["b7_turns_" + x]++;
            for (const [f, col] of [["ahead", "ahead"], ["behind", "behind"], ["both", "both"], ["storm", "storm"], ["hold", "hold"], ["regroup", "regroup"], ["join", "join"]]) if (cx[f]) o[`b7_${col}_${x}`]++;
            if (cx.storm && !cx.strikeOK) o["b7_wait_" + x]++;
            if (cx.both && o["b7_both_first_" + x] === "") o["b7_both_first_" + x] = st.turn;
          }
        }
        pending = null;
        const b = ctx.brains[t];
        if (c.action.type === "attack" && b && b.model) {
          const lead = Bot.material7(st, t) - Bot.material7(st, E.foeOf(t));
          if (lead >= (b.lead ? b.lead.aheadAt : refLead.aheadAt) - 1e-9) pending = { st: E.cloneLite(st), b, kc: b.lead ? b.lead.killChance : refLead.killChance };
        }
      },
      after(st, c, r) {
        if (!pending || !r.ok || c.refusedEnd) { pending = null; return; }
        const a = c.action, t = pending.st.toMove;
        if (Bot.loneLosing7(pending.st, st, t, pending.b, a.uid, a.target, pending.kc)) o["lone_losing_" + t.toLowerCase()]++;
        pending = null;
      },
      end() { return o; }
    };
  }
};

// Brief 014: which field the game was played on, and how each side deployed (units outside the deploy area, which the
// engine refuses, and units started on their own flag). Read only.
MEASURES.fields = {
  about: "Fields (Brief 014): the field the game was played on, units deployed outside their side's deploy area (the engine refuses these, so anything above 0 is a bug), and units that started on their own flag.",
  columns: ["field", "deploy_outside", "deploy_on_flag"],
  make(ctx) {
    const { E } = ctx;
    return {
      end(st) {
        const G = E.fieldOf(st);
        let outside = 0, onFlag = 0;
        for (const a of st.actions.filter((x) => x.type === "deploy")) {
          const zone = new Set(E.deployZone(st, a.team));
          for (const uid in a.placements) { const h = a.placements[uid]; if (!zone.has(h)) outside++; if (h === G.FLAG[a.team]) onFlag++; }
        }
        return { field: G.id, deploy_outside: outside, deploy_on_flag: onFlag };
      }
    };
  }
};

// Brief 022: who loses the first unit and the first archer, and who gets the first strike. Sides are "first" or "second"
// (mover). Brief 016's stall measure already has a `first_contact_turn` (first adjacency), so the first turn on which a
// unit could attack is `reach_contact_turn` here (a column is never renamed). Read only.
MEASURES.firstloss = {
  about: "First losses (Brief 022): the first unit removed (its side as first or second mover, turn, card, and what removed it: the attacker's card and attack, special, or parry/spear when the attacker itself fell), the first Light Ranged removed (side, turn), the first side-turn on which a unit of the side to move could walk and attack an enemy (reach_contact_turn and _side; blockers left out), and the side that made the first attack or special.",
  columns: ["first_lost_side", "first_lost_turn", "first_lost_card", "first_lost_by", "first_lr_lost_side", "first_lr_lost_turn", "reach_contact_turn", "reach_contact_side", "first_strike_side"],
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(MEASURES.firstloss.columns.map((k) => [k, ""]));
    let key = "", hpBefore = null;
    const sideOf = (st, t) => (t === st.first ? "first" : "second");
    const canAttackNow = (st, u, e) => {
      const c = E.card(st, u), g = st.rs.game, reach = c.range > 1 ? c.range : (c.trait === "reach" ? 2 : 1);
      const steps = Math.max(0, Math.min(E.capOf(st, u), Math.floor((Math.min(u.stam, st.cmd) - g.attackCost) / c.hexCost + 1e-9)));
      return Math.min(u.stam, st.cmd) >= g.attackCost - 1e-9 && E.fieldOf(st).dist(u.hex, e.hex) <= steps + reach;
    };
    return {
      before(st, c) {
        const k = st.turn + st.toMove;
        if (k !== key && st.phase === "play") {
          key = k;
          if (o.reach_contact_turn === "" && E.alive(st).some((u) => u.team === st.toMove && E.alive(st).some((e) => e.team !== u.team && canAttackNow(st, u, e)))) { o.reach_contact_turn = st.turn; o.reach_contact_side = sideOf(st, st.toMove); }
        }
        hpBefore = new Map(st.units.map((u) => [u.uid, u.hp]));
      },
      after(st, c, r) {
        if (!hpBefore || !r.ok || c.refusedEnd) { hpBefore = null; return; }
        const a = c.action, me = a.uid && E.unitByUid(st, a.uid);
        if ((a.type === "attack" || a.type === "special") && o.first_strike_side === "") o.first_strike_side = sideOf(st, me ? me.team : st.toMove);
        for (const u of st.units) {
          if (!(hpBefore.get(u.uid) > 0 && u.hp <= 0)) continue;
          const by = !me ? a.type : me.uid === u.uid ? `${(E.unitByUid(st, a.target) || {}).card || "?"} parry/spear` : `${me.card} ${a.type}`;
          if (o.first_lost_side === "") Object.assign(o, { first_lost_side: sideOf(st, u.team), first_lost_turn: st.turn, first_lost_card: u.card, first_lost_by: by });
          if (o.first_lr_lost_side === "" && u.card === "LR") Object.assign(o, { first_lr_lost_side: sideOf(st, u.team), first_lr_lost_turn: st.turn });
        }
        hpBefore = null;
      },
      end() { return o; }
    };
  }
};
// Brief 022: Brain 8's own reading at the start of each side-turn it plays (n/s): side-turns read, in the opening with a
// tempo slider in use (A3), and holder joining (B4).
MEASURES.brain8 = {
  about: "Brain 8's reading of the board (Brief 022), at the start of each side-turn a Brain 8 side plays (n/s): side-turns read, side-turns in the opening with its tempo slider in use (A3), and side-turns its holder may join the storm (B4).",
  columns: ["b8_turns_n", "b8_turns_s", "b8_open_n", "b8_open_s", "b8_join_n", "b8_join_s"],
  make(ctx) {
    const { Bot } = ctx, o = Object.fromEntries(MEASURES.brain8.columns.map((k) => [k, 0]));
    let key = "";
    return {
      before(st) {
        const k = st.turn + st.toMove, t = st.toMove, x = t.toLowerCase(), b = ctx.brains[t];
        if (k === key || st.phase !== "play" || !b || !b.approach || !Bot.approach8Context) return;
        key = k;
        const c = Bot.approach8Context(st, b);
        if (!c) return;
        o["b8_turns_" + x]++; if (c.open) o["b8_open_" + x]++; if (c.join) o["b8_join_" + x]++;
      },
      end() { return o; }
    };
  }
};
MEASURES.routes = {
  about: "Brief 017 (Game Laws 2.11, v3.9 routes): every move the bots made, how many stopped short of the hex they chose (a Mark entered on the way), how many took set spear and how much, and how many ended where the engine's route() said they would. Older rule sets jump, so they never stop short.",
  columns: ["route_moves", "moves_short", "moves_spear", "spear_damage_moves", "moves_mark_end", "moves_predicted"],
  make(ctx) {
    const { E } = ctx; let moves = 0, short = 0, spear = 0, dmg = 0, markEnd = 0, predicted = 0, pend = null;
    return {
      before(st, c) {
        pend = null;
        if (!c || !c.action || c.action.type !== "move") return;
        const u = E.unitByUid(st, c.action.uid);
        pend = { uid: c.action.uid, to: c.action.to, hp: u ? u.hp : 0, n: st.log.length, end: E.route ? (E.route(st, c.action.uid, c.action.to) || {}).end : c.action.to };
      },
      after(st, c, r) {
        if (!pend || !r || !r.ok || !c.action || c.action.type !== "move") { pend = null; return; }
        const u = E.unitByUid(st, pend.uid), line = st.log.slice(pend.n).map((x) => x.text).join(" | ");
        moves++;
        if (u.hex !== pend.to) short++;
        if (u.hex === pend.end) predicted++;
        const m = line.match(/braced \S+ at \S+ deals ([0-9.]+)/);
        if (m) { spear++; dmg += +m[1]; }
        if (/stopped by Zone of Control/.test(line)) markEnd++;
        pend = null;
      },
      end() { return { route_moves: moves, moves_short: short, moves_spear: spear, spear_damage_moves: dmg, moves_mark_end: markEnd, moves_predicted: predicted }; }
      };
    }
};

// Brief 020: victory values. "Behind" and "ahead" are on flag damage (the board's first tiebreak step), read at the start of a
// side-turn. The reading is taken at the first side-turn of turn limit − 5; the last 5 turns are limit − 4 to the limit.
// Guards: a side's units other than its holder in or next to its own goal zone (as Brain 9 counts them, bot.js guards9).
// Points by the Editor's table: finish +3, clock win +1, draw 0 (a turn-limit game on "fewer units lost" counts as a draw,
// Game Laws 2.7), clock loss −1, finished −1 (points_*) or −2 (points2_*). Read only.
const V20_COLS = ["late_behind_side", "late_behind_finished", "late_behind_comeback",
  "late_guard_behind_n", "late_guard_behind_s", "late_guard_behind_turns_n", "late_guard_behind_turns_s",
  "late_guard_level_n", "late_guard_level_s", "late_guard_level_turns_n", "late_guard_level_turns_s",
  "late_guard_ahead_n", "late_guard_ahead_s", "late_guard_ahead_turns_n", "late_guard_ahead_turns_s",
  "late_ahead_side", "late_ahead_attacks", "late_ahead_sideturns", "late_ahead_result",
  "points_n", "points_s", "points2_n", "points2_s", "finish_win", "turn1_cmd_first", "turn1_cmd_second"];
/** The Editor's points for `team` (finished = −1, or `fin`). */
function points20(st, team, fin) {
  const r = st.result; if (!r || !r.winner) return 0;
  const tl = /turn limit/.test(r.how || "");
  if (tl && !/pull damage/.test(r.how)) return 0;
  const won = r.winner === team;
  return tl ? (won ? 1 : -1) : (won ? 3 : fin);
}
MEASURES.victory = {
  about: "Victory values (Brief 020). At the first side-turn of turn limit − 5, the side behind on flag damage (late_behind_side: N, S, level or ended_earlier), 1 if it was then finished (lost by full pull, holder KO or TKO; late_behind_finished) and 1 if it won or drew (late_behind_comeback); the same reading's side ahead (late_ahead_side), its attacks, specials and pulls over its side-turns in the last 5 turns (late_ahead_attacks, late_ahead_sideturns: divide for a rate; `clock` already has a late_ahead_turns, for the last 3 turns) and how it ended (late_ahead_result: finished, clock_win, draw, lost). late_guard_*: guards (units other than the holder in or next to their own goal zone) summed over a side's side-turns in the last 5 turns, split by its standing on flag damage at that side-turn's start, with the side-turns counted in late_guard_*_turns_* (divide for the average). points_n/s: the Editor's table (finish 3, clock win 1, draw 0 with fewer units lost a draw, clock loss −1, finished −1); points2_n/s the same with finished −2; finish_win 1 if a side won by a finish. turn1_cmd_first/second: Command each side spent on its first side-turn.",
  columns: V20_COLS,
  make(ctx) {
    const { E, Bot } = ctx, o = Object.fromEntries(V20_COLS.map((k) => [k, ""]));
    for (const k of V20_COLS) if (/^late_guard_|^late_ahead_attacks$|^late_ahead_sideturns$/.test(k)) o[k] = 0;
    let key = "", read = false, cur = null;   // cur: the side-turn on turn 1 being watched for Command spent
    const standing = (st, t) => { const us = st.pole[E.foeOf(t)], them = st.pole[t]; return us > them ? "ahead" : us < them ? "behind" : "level"; };
    const guards = (st, t) => (Bot.guards9 ? Bot.guards9(st, t) : 0);
    const closeCmd = (st) => { if (!cur) return; const kk = cur.side === st.first ? "turn1_cmd_first" : "turn1_cmd_second"; if (o[kk] === "") o[kk] = +(cur.start - cur.last).toFixed(2); cur = null; };
    return {
      before(st, c) {
        const k = st.turn + st.toMove, lim = E.turnLimit(st), t = st.toMove, x = t.toLowerCase();
        if (k !== key && st.phase === "play") {
          key = k; closeCmd(st);
          if (st.turn === 1) cur = { side: t, start: st.cmd, last: st.cmd };
          if (!read && st.turn >= lim - 5) {
            read = true;
            const sN = standing(st, "N");
            o.late_behind_side = sN === "behind" ? "N" : sN === "ahead" ? "S" : "level";
            o.late_ahead_side = sN === "ahead" ? "N" : sN === "behind" ? "S" : "level";
          }
          if (st.turn >= lim - 4) {
            const sd = standing(st, t);
            o[`late_guard_${sd}_${x}`] += guards(st, t); o[`late_guard_${sd}_turns_${x}`]++;
            if (t === o.late_ahead_side) o.late_ahead_sideturns++;
          }
        }
      },
      after(st, c, r) {
        if (!r || !r.ok || c.refusedEnd) return;
        if (cur && st.phase === "play" && st.turn === 1 && st.toMove === cur.side) cur.last = st.cmd;
        const me = c.action.uid && E.unitByUid(st, c.action.uid);
        if (me && me.team === o.late_ahead_side && st.turn >= E.turnLimit(st) - 4 && ["attack", "special", "pull"].includes(c.action.type)) o.late_ahead_attacks++;
      },
      end(st) {
        closeCmd(st);
        const r = st.result, w = r && r.winner, tl = r && /turn limit/.test(r.how || ""), fin = w && !tl;
        if (!read) { o.late_behind_side = "ended_earlier"; o.late_ahead_side = "ended_earlier"; }
        if (o.late_behind_side === "N" || o.late_behind_side === "S") {
          const b = o.late_behind_side;
          o.late_behind_finished = fin && w !== b ? 1 : 0;
          o.late_behind_comeback = !w || w === b ? 1 : 0;
        }
        if (o.late_ahead_side === "N" || o.late_ahead_side === "S") {
          const a = o.late_ahead_side;
          o.late_ahead_result = !w ? "draw" : w !== a ? "lost" : tl ? "clock_win" : "finished";
        }
        Object.assign(o, { points_n: points20(st, "N", -1), points_s: points20(st, "S", -1), points2_n: points20(st, "N", -2), points2_s: points20(st, "S", -2), finish_win: fin ? 1 : 0 });
        return o;
      }
    };
  }
};

// Brief 028 (Game Laws 3.2, v3.10): how often the minimum damage raised a real hit, pull or special hit. Counted on the
// played actions only (never the bot's look-ahead). md_*_floor: raised by this rule set's own minimum; md_*_under1: the
// damage before the floor was under 1 (what the old 1-point floor would have raised), so v3.9 and v3.10 compare.
MEASURES.mindamage = {
  about: "Minimum damage (Brief 028): normal attacks, pulls and special hits actually made (md_attack, md_pull, md_special), how many of each the rule set's minimum damage raised (_floor), and how many came to under 1 before the floor (_under1: what a 1-point floor raises). Real actions only, not the bot's look-ahead.",
  columns: ["md_attack", "md_attack_floor", "md_attack_under1", "md_pull", "md_pull_floor", "md_pull_under1", "md_special", "md_special_floor", "md_special_under1"],
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(MEASURES.mindamage.columns.map((k) => [k, 0]));
    let pend = null;
    const noFloor = (st) => Object.assign({}, st, { rs: Object.assign({}, st.rs, { game: Object.assign({}, st.rs.game, { minDamage: 0 }) }) });
    const count = (st, kind, raw) => { o[`md_${kind}`]++; if (raw < st.rs.game.minDamage - 1e-9) o[`md_${kind}_floor`]++; if (raw < 1 - 1e-9) o[`md_${kind}_under1`]++; };
    return {
      before(st, c) {
        const a = c.action, u = a.uid && E.unitByUid(st, a.uid); pend = null;
        if (!u || u.hp <= 0) return;
        try {
          if (a.type === "attack") { const t = E.unitByUid(st, a.target); if (t) { const b = E.breakdown(st, u, t, u.hex); pend = { kind: "attack", value: b.value, dodge: b.dodge }; } }
          else if (a.type === "pull") { pend = { kind: "pull", value: E.pullValue(st, u).value, dodge: 0 }; }
          else if (a.type === "special") {
            const t = a.centre !== undefined ? a.centre : E.unitByUid(st, a.target);   // Brief 041: a hex centre
            if (t && (a.centre !== undefined ? E.arcCentreWhy && !E.arcCentreWhy(st, u, t) : E.specialCanTarget(st, u, t))) pend = { kind: "special", raws: E.specialHits(st, u, t).map((h) => { const x = h.value * (1 - (h.dodgeIgnored ? 0 : h.dodge) / 100) * h.mult; return st.rs.switches.halfPoints ? E.half(x) : Math.round(x); }) };
          }
        } catch (e) { pend = null; }
      },
      after(st, c, r) {
        if (!pend || !r || !r.ok || c.refusedEnd) { pend = null; return; }
        if (pend.kind === "special") for (const raw of pend.raws) count(st, "special", raw);
        else if (r.die !== undefined) count(st, pend.kind, E.applyDie(noFloor(st), pend.value, r.die, pend.dodge));
        pend = null;
      },
      end() { return o; }
    };
  }
};

// Brief 033 (F022-6's next step, F24): the timing measure split per side. For every side-turn: its time, whose it was
// (brain A or B), the positions scored and plans made, the units it had and its Command; and, for a brain with a work cap,
// whether the cap bit. Wall-clock values live only in columns ending in _ms (the lab blanks those when it compares two
// runs of the same games); everything else is the same on every machine.
MEASURES.sideturn = {
  about: "The timing measure split per side (Brief 033, F022-6, F24). a_/b_: brain A's and brain B's side-turns, total ms (a_ms) and worst side-turn ms (a_max_turn_ms), worst positions scored and plans made in one side-turn, side-turns where a work cap bit (cap_turns: a plan made narrower or not made), plans narrowed (cap_narrow), plans not made (cap_kept), one-unit fallback plans (cap_fallback), and the widths its capped plans used (widths, perUnit x beam: plans). worst_pos_*: the side-turn with the most positions scored, its owner (a or b), turn, units and Command. side_turns: every side-turn as owner:positions:plans:units:command, with :c when the cap bit; side_turn_ms: the same side-turns' ms, in the same order.",
  columns: ["a_turns", "a_ms", "a_max_turn_ms", "a_positions_max_turn", "a_plans_max_turn", "a_cap_turns", "a_cap_narrow", "a_cap_kept", "a_cap_fallback", "a_widths",
    "b_turns", "b_ms", "b_max_turn_ms", "b_positions_max_turn", "b_plans_max_turn", "b_cap_turns", "b_cap_narrow", "b_cap_kept", "b_cap_fallback", "b_widths",
    "worst_pos_owner", "worst_pos_turn", "worst_pos_units", "worst_pos_command", "side_turns", "side_turn_ms"],
  make(ctx) {
    const S = ctx && ctx.Bot && ctx.Bot.stats5;
    const snap = () => (S ? { v: S.values, p: S.plans, n: S.capNarrow || 0, k: S.capKept || 0, f: S.capFallback || 0, w: Object.assign({}, S.widths || {}) } : { v: 0, p: 0, n: 0, k: 0, f: 0, w: {} });
    const o = {}, widths = { a: {}, b: {} }, list = [], times = [];
    for (const x of ["a", "b"]) Object.assign(o, { [x + "_turns"]: 0, [x + "_ms"]: 0, [x + "_max_turn_ms"]: 0, [x + "_positions_max_turn"]: 0, [x + "_plans_max_turn"]: 0, [x + "_cap_turns"]: 0, [x + "_cap_narrow"]: 0, [x + "_cap_kept"]: 0, [x + "_cap_fallback"]: 0 });
    let key = "", cur = null, last = snap(), worst = null;
    const close = () => {
      if (!cur) return;
      const x = cur.owner, bit = cur.n + cur.k > 0;
      o[x + "_turns"]++; o[x + "_ms"] += cur.ms;
      o[x + "_max_turn_ms"] = Math.max(o[x + "_max_turn_ms"], cur.ms);
      o[x + "_positions_max_turn"] = Math.max(o[x + "_positions_max_turn"], cur.v);
      o[x + "_plans_max_turn"] = Math.max(o[x + "_plans_max_turn"], cur.p);
      if (bit) o[x + "_cap_turns"]++;
      o[x + "_cap_narrow"] += cur.n; o[x + "_cap_kept"] += cur.k; o[x + "_cap_fallback"] += cur.f;
      if (!worst || cur.v > worst.v) worst = cur;
      list.push(`${x}:${cur.v}:${cur.p}:${cur.units}:${cur.cmd}${bit ? ":c" : ""}`); times.push(cur.ms);
    };
    return {
      before(st, c, ms) {
        const k = st.turn + st.toMove;
        if (k !== key) {
          close(); key = k;
          cur = { owner: st.toMove === ctx.aTeam ? "a" : "b", turn: st.turn, ms: 0, v: 0, p: 0, n: 0, k: 0, f: 0,
            units: st.units.filter((u) => u.hp > 0 && u.team === st.toMove).length, cmd: st.cmd };
        }
        const now = snap();
        cur.ms += ms || 0; cur.v += now.v - last.v; cur.p += now.p - last.p; cur.n += now.n - last.n; cur.k += now.k - last.k; cur.f += now.f - last.f;
        for (const w in now.w) { const d = now.w[w] - (last.w[w] || 0); if (d) widths[cur.owner][w] = (widths[cur.owner][w] || 0) + d; }
        last = now;
      },
      end() {
        close();
        const ws = (x) => Object.keys(widths[x]).sort().map((w) => `${w}:${widths[x][w]}`).join(" ");
        return Object.assign(o, { a_widths: ws("a"), b_widths: ws("b"), worst_pos_owner: worst ? worst.owner : "", worst_pos_turn: worst ? worst.turn : "",
          worst_pos_units: worst ? worst.units : "", worst_pos_command: worst ? worst.cmd : "", side_turns: list.join(" "), side_turn_ms: times.join(" ") });
      }
    };
  }
};

// Brief 033: a fingerprint of every action in the game (watch.js actionsHash), so two matchups on the same seeds can be
// compared game for game ("every game identical").
MEASURES.hash = {
  about: "A fingerprint of every action in the game (Brief 033: board/watch.js actionsHash, type, unit, target, hex and dice, then the number of actions). Two games with the same fingerprint played the same.",
  columns: ["actions_hash"],
  make() {
    const W = require("../../board/watch.js");
    return { end(st) { return { actions_hash: W.actionsHash(st.actions) }; } };
  }
};

// Always collected: the outcome (it feeds the summary's key table), timing, (Brief 016) stall and (Brief 019) lead and alone.
// Brief 040: holder sorties. A sortie starts when a side's flag goes from held to empty with the unit that held it still
// alive (it walked off, by any action); it ends when a unit of that side stands on the flag again, or at the game's end.
const HS_KINDS = ["join", "threat", "free"], HS_COLS = [];
for (const who of ["a", "b"]) for (const k of HS_KINDS) HS_COLS.push(`hs_${who}_${k}`, `hs_${who}_${k}_hit`, `hs_${who}_${k}_fell`);
MEASURES.holder_sorties = {
  about: "Holder sorties (Brief 040): each time a side's flag holder leaves its own flag (the flag goes from held to empty with that unit alive), per brain (a_ = brain A's side, b_ = brain B's), split at the moment it leaves: join (that side's B4, holder joins the storm, was on in its Brain 7 or Brain 8 reading just before the move), threat (otherwise, and some enemy unit could pull the empty flag next turn: the bot's flagThreat reading) and free (no enemy could). _hit: the flag lost HP before a unit of that side stood on it again (or the game ended); _fell: the flag fell in that time.",
  columns: HS_COLS,
  make(ctx) {
    const { E, Bot } = ctx, o = Object.fromEntries(HS_COLS.map((k) => [k, 0]));
    if (!Bot || !Bot.flagThreat) return { end: () => ({}) };   // a board from before Brief 040: blank columns
    const open = {};   // team -> { col, pole } while a sortie is out
    let held = {}, joinNow = false;
    const who = (t) => (t === ctx.aTeam ? "a" : "b");
    const joinOf = (st, t) => {
      const b = ctx.brains && ctx.brains[t];
      if (!b) return false;
      if (b.lead && Bot.lead7Context) { const c = Bot.lead7Context(st, b); if (c && c.join) return true; }
      if (b.approach && Bot.approach8Context) { const c = Bot.approach8Context(st, b); if (c && c.join) return true; }
      return false;
    };
    const close = (st, t) => {
      const s = open[t]; if (!s) return;
      if (st.pole[t] > s.pole) o[s.col + "_hit"]++;
      if (E.flagLeft(st, t) <= 0) o[s.col + "_fell"]++;
      delete open[t];
    };
    return {
      before(st, c) {
        held = {}; joinNow = false;
        for (const t of ["N", "S"]) { const h = E.holderOf(st, t); if (h) held[t] = h.uid; }
        const mover = c && c.action && c.action.uid && E.alive(st).find((u) => u.uid === c.action.uid);
        if (mover && held[mover.team] === mover.uid) joinNow = joinOf(st, mover.team);
      },
      after(st, c, r) {
        if (!r || !r.ok) return;
        for (const t of ["N", "S"]) {
          const h = E.holderOf(st, t);
          if (h) { close(st, t); continue; }
          if (open[t] || !held[t]) continue;
          const u = E.alive(st).find((x) => x.uid === held[t]);
          if (!u) continue;   // the holder fell on its flag: not a sortie
          const mine = c && c.action && c.action.uid === u.uid;
          const kind = mine && joinNow ? "join" : Bot.flagThreat(st, t) > 0 ? "threat" : "free";
          const col = `hs_${who(t)}_${kind}`;
          o[col]++; open[t] = { col, pole: st.pole[t] };
        }
      },
      end(st) { for (const t of Object.keys(open)) close(st, t); return o; }
    };
  }
};

// Brief 012 (Cavalry, v3.11): the bot-minimum rates, the watch-list and the fort, per game. a_ = brain A's side, b_ =
// brain B's. Reads the rules' own log lines and unit state (never st.events, display only). Blank-safe on older rule sets:
// every column stays 0 there.
const CAV_SIDE = ["hc_apps", "lc_apps", "charge_warm", "charge_fired", "charge_lapsed", "charge_removed", "charge_kills", "charge_dmg", "charge_mult", "charge_headon", "charge_full",
  "break_warm", "break_fired", "break_lapsed", "break_removed", "break_kills", "break_hits", "break_over", "break_dmg",
  "braces", "braces_reach", "vaults", "vault_behind", "trample", "pursuit", "spear_riders", "cav_pulls", "lc_hits_ranged", "lost_last_foot", "lost_keeper_heavy", "lost_keeper_light", "three_ha"];
const CAV_COLS = [];
for (const w of ["a", "b"]) for (const k of CAV_SIDE) CAV_COLS.push(`cv_${w}_${k}`);
CAV_COLS.push("cv_first_removed_turn", "cv_first_pull_turn", "cv_lc_ranged_turn", "cv_trample_swaps", "cv_trample_into_spear", "cv_trample_removed",
  "cv_pursuit_dmg", "cv_pursuit_removed", "cv_pursuit_stamina", "cv_lastfoot_flag_dmg", "cv_lastfoot_end", "cv_three_ha_end",
  "cv_fort_parry", "cv_fort_trample", "cv_fort_weave", "cv_fort_fend", "cv_fort_spear", "cv_fort_pursuit", "cv_aimed_removed",
  "cv_menu_rider_pos", "cv_menu_rider_n", "cv_menu_foot_pos", "cv_menu_foot_n");
// Brief 060 (the Breakaway weave, v3.15), added after every older column: per side, Breakaway hits taken from the side
// (break_pass), of them on Cavalry or Anti-Cavalry (break_pass_ca), firings with three hits (break_three), and firings
// with at least one hit on the way on Cavalry or Anti-Cavalry (break_ca_firings, the brief's 25% bar). 0 before v3.15.
const CAV_SIDE_060 = ["break_pass", "break_pass_ca", "break_three", "break_ca_firings"];
for (const w of ["a", "b"]) for (const k of CAV_SIDE_060) CAV_COLS.push(`cv_${w}_${k}`);
MEASURES.cavalry = {
  about: "Brief 012 (v3.11 Cavalry), per side (a_ = brain A's, b_ = brain B's): HC and LC appearances; Charge and Breakaway warmed, fired, lapsed, warmed riders removed before firing, kills, damage; Charge multipliers summed (charge_mult / charge_fired = the average), head-on and full (3 hexes ridden) Charges; Breakaway hits (strike plus ridden over) and ridden-over hits (on v3.15, every hit on the way); braces, and braces with an enemy in reach (the bot's canThreaten); vault moves, and HC vaults landing nearer the enemy flag than a unit ridden over (landing behind a line); Tramples and Pursuits made by that side's riders; that side's riders hit by a set spear; pulls by riders; LC attacks or specials on Ranged; the side losing its last foot unit; its keeper lost (by Heavy or Light); a turn with three or more Heavy Anti-Cavalry braced. Game-wide: the first turn a unit was removed and the first pull turn (the game's own KO turn is `turns` where `how` is KO), the first LC hit on a Ranged unit, Trample swaps (into a set spear, attackers removed), Pursuit damage, units removed and Stamina taken, flag damage taken after a side lost its last foot unit and how such games ended, how three-spear games ended, what the fort blocked (parry and Trample from the log; Weave, Fend, spear stepping onto the flag, Pursuit stepping off it, counted where they would have worked), and side parries that only-the-aimed-unit removed. Menu work (both sides): positions scored building riders' and foot units' activation menus, and how many menus (positions per menu by unit type). Brief 060 (v3.15), per side: Breakaway hits from the side (break_pass), of them on Cavalry or Anti-Cavalry (break_pass_ca), firings with three hits (break_three), and firings with a hit on the way on Cavalry or Anti-Cavalry (break_ca_firings).",
  columns: CAV_COLS,
  make(ctx) {
    const { E, Bot } = ctx, o = Object.fromEntries(CAV_COLS.map((k) => [k, 0]));
    for (const k of ["cv_first_removed_turn", "cv_first_pull_turn", "cv_lc_ranged_turn", "cv_lastfoot_end", "cv_three_ha_end"]) o[k] = "";
    const who = (t) => (t === ctx.aTeam ? "a" : "b"), inc = (t, k, n) => { o[`cv_${who(t)}_${k}`] += n === undefined ? 1 : n; };
    const on = (st) => !!(st.rs.switches && st.rs.switches.cavalry);
    const mounted = (st, u) => !!E.card(st, u).mounted, kindOf = (st, u) => E.specialOf(st, u);
    const foot = (st, t) => E.alive(st).filter((u) => u.team === t && !mounted(st, u)).length;
    let started = false, pend = null, n0 = 0, lostFoot = {}, footPole = {}, threeHa = {}, keeper = {};
    const S = Bot && Bot.stats5, mb0 = S && S.menuBy ? JSON.parse(JSON.stringify(S.menuBy)) : null;   // menu work by card, both sides, this game
    const warm = new Map(), spearSeen = new Set();
    const start = (st) => {
      started = true;
      for (const u of st.units) { const c = E.card(st, u); if (c.special === "charge") inc(u.team, "hc_apps"); if (c.special === "breakaway") inc(u.team, "lc_apps"); }
      for (const t of ["N", "S"]) { const k = Bot && Bot.keeperOf ? Bot.keeperOf(st, t, ctx.brains && ctx.brains[t]) : null; if (k) keeper[t] = k.uid; }
    };
    return {
      before(st, c) {
        pend = null; n0 = st.log.length;
        if (!on(st) || st.phase !== "play") return;
        if (!started) start(st);
        const a = c.action, u = a.uid && E.unitByUid(st, a.uid), G = E.fieldOf(st);
        if (a.type === "end") {
          for (const x of E.alive(st)) if (x.team === st.toMove && x.sp === "charged" && warm.has(x.uid)) { inc(x.team, warm.get(x.uid) + "_lapsed"); warm.delete(x.uid); }
          const ha = E.alive(st).filter((x) => x.team === st.toMove && x.braced && E.card(st, x).brace === "spike").length;
          if (ha >= 3 && !threeHa[st.toMove]) { threeHa[st.toMove] = true; inc(st.toMove, "three_ha"); }
          return;
        }
        if (!u) return;
        pend = { a, uid: u.uid, team: u.team, hex: u.hex, kind: kindOf(st, u), mounted: mounted(st, u) };
        const t = a.target && E.unitByUid(st, a.target);
        if (a.type === "special" && (pend.kind === "charge" || pend.kind === "breakaway") && t) {
          const p = E.ridePreview(st, u, t, a);
          if (p) { pend.ride = p; }
        }
        if (a.type === "brace") pend.reach = Bot && Bot.canThreaten ? E.alive(st).some((e) => e.team !== u.team && Bot.canThreaten(st, e, u.hex)) : false;
        if (E.card(st, u).special === "breakaway" && t) {   // an LC reaching a Ranged unit: its attack, or any hit of its Breakaway
          if (a.type === "attack") pend.lcRanged = E.card(st, t).range > 1;
          if (a.type === "special" && pend.ride) pend.lcRanged = (pend.ride.hits || []).some((h) => { const x = E.unitByUid(st, h.uid); return x && E.card(st, x).range > 1; });
        }
        // The fort, where it would have worked (Weave, Fend: brace benefits against a holder attacking from its flag)
        const fortOn = st.rs.switches.fort && st.rs.switches.flagHolder;
        if (fortOn && (a.type === "attack" || a.type === "special") && t && E.isHolder(st, u) && t.braced) {
          const b = E.card(st, t).brace; if (b === "weave") o.cv_fort_weave++; if (b === "fend") o.cv_fort_fend++;
        }
        if (fortOn && a.type === "move" && a.to === G.FLAG[u.team] && E.alive(st).some((e) => e.team !== u.team && e.braced && E.card(st, e).brace === "spike" && !e.spikeUsed && G.dist(e.hex, a.to) === 1 && G.dist(e.hex, u.hex) !== 1)) o.cv_fort_spear++;
        if (fortOn && a.type === "move" && u.hex === G.FLAG[u.team] && E.alive(st).some((e) => e.team !== u.team && e.braced && E.card(st, e).brace === "pursuit" && G.dist(e.hex, u.hex) === 1)) o.cv_fort_pursuit++;
        // Only the aimed unit reacts: side hits on braced parriers next to the attacker
        if (st.rs.switches.aimedReacts && a.type === "special" && t && pend.kind !== "charge" && pend.kind !== "breakaway") {
          for (const h of E.specialHits(st, u, t, a)) { const x = E.unitByUid(st, h.uid); if (x && x !== t && x.braced && E.card(st, x).brace === "parry" && G.dist(u.hex, x.hex) === 1) o.cv_aimed_removed++; }
        }
      },
      after(st, c, r) {
        if (!on(st) || !r || !r.ok || c.refusedEnd) { pend = null; return; }
        const lines = st.log.slice(n0).map((x) => x.text).join(" ");
        if (pend) {
          const p = pend, a = p.a, team = p.team, u = E.unitByUid(st, p.uid);
          if (a.type === "warmup" && (p.kind === "charge" || p.kind === "breakaway")) { const k = p.kind === "charge" ? "charge" : "break"; inc(team, k + "_warm"); warm.set(p.uid, k); }
          if (a.type === "special" && p.ride) {
            const k = p.kind === "charge" ? "charge" : "break", hits = p.ride.hits || [];
            inc(team, k + "_fired"); warm.delete(p.uid);
            let dmg = 0, kills = 0;
            for (const h of hits) { dmg += h.dmg || 0; const x = E.unitByUid(st, h.uid); if (x && x.hp <= 0) kills++; }
            inc(team, k + "_dmg", Math.round(dmg * 100) / 100); inc(team, k + "_kills", kills);
            if (k === "charge") {
              inc(team, "charge_mult", p.ride.mult || 1);
              if (p.ride.headOn) inc(team, "charge_headon");
              if ((p.ride.hexes || 0) >= (st.rs.game.chargeMaxHexes || 3)) inc(team, "charge_full");
            } else {
              inc(team, "break_hits", hits.length); inc(team, "break_over", Math.max(0, hits.length - 1));
              // Brief 060: hits from the side (v3.15 previews list them), on riders and spears, and three-hit firings
              const side = p.ride.side || [], isCa = (uid) => { const x = E.unitByUid(st, uid); const c = x && E.card(st, x); return !!c && (!!c.mounted || /anticav/i.test(c.icon || "")); };
              const caWay = (p.ride.over || []).filter(isCa).length;
              inc(team, "break_pass", side.length); inc(team, "break_pass_ca", side.filter(isCa).length);
              if (hits.length >= 3) inc(team, "break_three");
              if (caWay) inc(team, "break_ca_firings");
            }
          }
          if (a.type === "brace") { inc(team, "braces"); if (p.reach) inc(team, "braces_reach"); }
          if (/riding over/.test(lines) && (a.type === "move" || a.type === "special")) {
            inc(team, "vaults");
            const m = /riding over ([A-K]\d+(?: [A-K]\d+)*)/.exec(lines), G = E.fieldOf(st), foeFlag = G.FLAG[E.foeOf(team)];
            if (m && u && E.card(st, u).special === "charge" && m[1].split(" ").some((h) => G.dist(u.hex, foeFlag) < G.dist(h, foeFlag))) inc(team, "vault_behind");
          }
          if (a.type === "pull" && p.mounted) inc(team, "cav_pulls");
          if (p.lcRanged && (a.type === "attack" || a.type === "special")) { inc(team, "lc_hits_ranged"); if (o.cv_lc_ranged_turn === "") o.cv_lc_ranged_turn = st.turn; }
          if (a.type === "pull" && o.cv_first_pull_turn === "") o.cv_first_pull_turn = st.turn;
        }
        // Trample (by the side whose HC was attacked), Pursuit (by the pursuer's side): from the rules' log lines
        for (const m of lines.matchAll(/; (\S+) tramples (\S+) for ([\d.]+)[^;]*(?:; they swap[^;]*((?:; braced [^;]*)?))?/g)) {
          const t = st.toMove === "N" ? "S" : "N"; inc(t, "trample");
          if (/REMOVED/.test(m[0])) o.cv_trample_removed++;
          if (/they swap/.test(m[0])) { o.cv_trample_swaps++; if (m[4]) o.cv_trample_into_spear++; }
        }
        for (const m of lines.matchAll(/pursues (\S+)(?: for ([\d.]+))?[^;]*/g)) {
          const t = st.toMove === "N" ? "S" : "N"; inc(t, "pursuit");
          o.cv_pursuit_dmg += +(m[2] || 0);   // v3.18 (Brief 069): no damage, so no "for"
          if (/REMOVED/.test(m[0])) o.cv_pursuit_removed++; else o.cv_pursuit_stamina += st.rs.game.pursuitStamina || 0;
        }
        if (/no parry \(\S+ attacks from its own flag\)/.test(lines)) o.cv_fort_parry++;
        if (/no Trample \(/.test(lines)) o.cv_fort_trample++;
        // Riders hit by a set spear (each rider once a turn: `speared` is set when it stops)
        for (const u of st.units) if (u.speared && !spearSeen.has(u.uid + ":" + st.turn + st.toMove)) { spearSeen.add(u.uid + ":" + st.turn + st.toMove); inc(u.team, "spear_riders"); }
        // KOs, last foot unit, keeper
        if (o.cv_first_removed_turn === "" && st.units.some((u) => u.hp <= 0)) o.cv_first_removed_turn = st.turn;
        for (const t of ["N", "S"]) {
          if (!lostFoot[t] && foot(st, t) === 0) { lostFoot[t] = true; footPole[t] = st.pole[t]; inc(t, "lost_last_foot"); }
          if (keeper[t]) { const k = E.unitByUid(st, keeper[t]); if (k && k.hp <= 0) { inc(t, /^heavy/.test(E.card(st, k).icon || "") ? "lost_keeper_heavy" : "lost_keeper_light"); delete keeper[t]; } }
        }
        for (const [uid, k] of [...warm]) { const x = E.unitByUid(st, uid); if (!x || x.hp <= 0) { if (x) inc(x.team, k + "_removed"); warm.delete(uid); } }
        pend = null;
      },
      end(st) {
        if (!on(st)) return o;
        if (mb0) for (const c in S.menuBy) {
          const b = mb0[c] || { positions: 0, menus: 0 }, rider = !!(st.rs.cards[c] && st.rs.cards[c].mounted), k = rider ? "rider" : "foot";
          o[`cv_menu_${k}_pos`] += S.menuBy[c].positions - b.positions; o[`cv_menu_${k}_n`] += S.menuBy[c].menus - b.menus;
        }
        const res = st.result, how = !res ? "unfinished" : !res.winner ? "draw" : res.how;
        for (const t of ["N", "S"]) if (lostFoot[t]) { o.cv_lastfoot_flag_dmg += Math.round((st.pole[t] - footPole[t]) * 100) / 100; o.cv_lastfoot_end = (res && res.winner ? (res.winner === t ? "lost_foot_won" : "lost_foot_lost") : "lost_foot_draw") + ":" + how; }
        if (threeHa.N || threeHa.S) o.cv_three_ha_end = (res && res.winner ? (threeHa[res.winner] ? "spears_won" : "spears_lost") : "draw") + ":" + how;
        for (const k in o) if (typeof o[k] === "number") o[k] = Math.round(o[k] * 100) / 100;
        return o;
      }
    };
  }
};

// Brief 043 (F012-7, F041-1, F028-3): warm-ups per special, per side (a_ = brain A's, b_ = brain B's), riders and foot:
// warmed, fired, lapsed. A warm-up fires when that unit's special is fired on its next turn; it lapses when that turn
// ends unfired (or the unit warms again instead). A warmed unit removed before its turn counts in none of fired or lapsed.
const WU_KINDS = ["arcHit", "pickOff", "bullseye", "arrowStorm", "skewer", "javelin", "charge", "breakaway"], WU_COLS = [];
for (const w of ["a", "b"]) for (const k of WU_KINDS) for (const x of ["warm", "fired", "lapsed"]) WU_COLS.push(`wu_${w}_${k}_${x}`);
MEASURES.warmups = {
  about: "Warm-ups per special (Brief 043), per side (a_ = brain A's, b_ = brain B's), every special (riders and foot): warmed, fired (on the turn after the warm-up) and lapsed (that turn ended unfired, or it warmed again instead). A warmed unit removed before it could fire counts in neither.",
  columns: WU_COLS,
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(WU_COLS.map((k) => [k, 0])), warm = new Map();   // uid -> kind
    const who = (t) => (t === ctx.aTeam ? "a" : "b");
    let pend = null;
    return {
      before(st, c) {
        pend = null;
        const a = c.action;
        if (a.type === "end") {
          for (const x of E.alive(st)) if (x.team === st.toMove && x.sp === "charged" && warm.has(x.uid)) { o[`wu_${who(x.team)}_${warm.get(x.uid)}_lapsed`]++; warm.delete(x.uid); }
          return;
        }
        const u = a.uid && E.unitByUid(st, a.uid), kind = u && E.specialOf(st, u);
        if (kind && WU_KINDS.includes(kind) && (a.type === "warmup" || a.type === "special")) pend = { type: a.type, uid: u.uid, team: u.team, kind, again: a.type === "warmup" && warm.has(u.uid) };
      },
      after(st, c, r) {
        if (!r || !r.ok || c.refusedEnd) { pend = null; return; }
        if (pend) {
          const col = `wu_${who(pend.team)}_${pend.kind}_`;
          if (pend.type === "warmup") { if (pend.again) o[col + "lapsed"]++; o[col + "warm"]++; warm.set(pend.uid, pend.kind); }
          else if (warm.has(pend.uid)) { o[col + "fired"]++; warm.delete(pend.uid); }
        }
        pend = null;
        for (const uid of [...warm.keys()]) { const x = E.unitByUid(st, uid); if (!x || x.hp <= 0) warm.delete(uid); }
      },
      end() { return o; }
    };
  }
};

// Brief 043 (F040-3): fort deaths. Per side (a_ / b_, the side whose holder fell): its holder removed while on its own
// flag, split by whether it was braced and by its friends within 2 hexes (0, 1, 2+), both read just before the action
// that removed it (as F040-3's sample read them).
const FD_COLS = [];
for (const w of ["a", "b"]) { FD_COLS.push(`fd_${w}_n`); for (const b of ["braced", "open"]) for (const f of ["f0", "f1", "f2"]) FD_COLS.push(`fd_${w}_${b}_${f}`); }
MEASURES.fort_deaths = {
  about: "Fort deaths (Brief 043, F040-3): per side (a_ = brain A's, b_ = brain B's), its holder removed on its own flag; split by braced or open (not braced) and by friends within 2 hexes (f0, f1, f2 = 2 or more), read just before the action that removed it.",
  columns: FD_COLS,
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(FD_COLS.map((k) => [k, 0]));
    const who = (t) => (t === ctx.aTeam ? "a" : "b");
    let snap = [];
    return {
      before(st) {
        snap = [];
        if (!st.rs.switches || !st.rs.switches.flagHolder) return;
        const G = E.fieldOf(st);
        for (const t of ["N", "S"]) {
          const h = E.holderOf(st, t);
          if (h) snap.push({ uid: h.uid, team: t, braced: !!h.braced, friends: E.alive(st).filter((f) => f.team === t && f !== h && G.dist(f.hex, h.hex) <= 2).length });
        }
      },
      after(st, c, r) {
        if (!r || !r.ok) return;
        for (const x of snap) {
          const h = E.unitByUid(st, x.uid);
          if (!h || h.hp > 0) continue;
          const w = who(x.team);
          o[`fd_${w}_n`]++; o[`fd_${w}_${x.braced ? "braced" : "open"}_f${Math.min(2, x.friends)}`]++;
        }
        snap = [];
      },
      end() { return o; }
    };
  }
};

// Brief 043: ride-overs. Units ridden over by a Breakaway, per side of the unit ridden over (a_ / b_): how many, how many
// were braced, and how many the ride removed.
const RO_COLS = [];
for (const w of ["a", "b"]) RO_COLS.push(`ro_${w}_n`, `ro_${w}_braced`, `ro_${w}_removed`);
MEASURES.rideovers = {
  about: "Ride-overs (Brief 043): units ridden over by a Breakaway, per side of the unit ridden over (a_ = brain A's, b_ = brain B's): how many, how many were braced, and how many the ride removed.",
  columns: RO_COLS,
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(RO_COLS.map((k) => [k, 0]));
    const who = (t) => (t === ctx.aTeam ? "a" : "b");
    let pend = null;
    return {
      before(st, c) {
        pend = null;
        const a = c.action;
        if (a.type !== "special") return;
        const u = a.uid && E.unitByUid(st, a.uid), t = a.target && E.unitByUid(st, a.target);
        if (!u || !t || E.specialOf(st, u) !== "breakaway") return;
        const p = E.ridePreview(st, u, t, a);
        if (!p) return;
        pend = (p.hits || []).filter((h) => h.uid !== t.uid).map((h) => { const x = E.unitByUid(st, h.uid); return { uid: x.uid, team: x.team, braced: !!x.braced }; });
      },
      after(st, c, r) {
        if (!r || !r.ok || !pend) { pend = null; return; }
        for (const x of pend) {
          const w = who(x.team), u = E.unitByUid(st, x.uid);
          o[`ro_${w}_n`]++; if (x.braced) o[`ro_${w}_braced`]++;
          if (!u || u.hp <= 0) o[`ro_${w}_removed`]++;
        }
        pend = null;
      },
      end() { return o; }
    };
  }
};

// Brief 049 (Game 4): side-turns that end with a side's flag empty (its holder off it, the flag not yet down) while an
// enemy could pull it next turn (Bot.flagThreat: an enemy that can pull next turn and step onto the goal zone, the
// canPullStep reading), per brain (of_a_ = brain A's side, of_b_ = brain B's), and how many of those were followed by
// the flag falling on the enemy's turn. _lone: the same when that side had one unit left.
const OF_COLS = [];
for (const w of ["a", "b"]) for (const k of ["turns", "fell", "lone", "lone_fell"]) OF_COLS.push(`of_${w}_${k}`);
MEASURES.open_flag = {
  about: "Open flag (Brief 049): side-turns that end with the side's flag empty (holder off it, flag not down) while an enemy could pull it next turn (the canPullStep reading), per brain (of_a_ = brain A's side, of_b_ = brain B's): of_*_turns, and of_*_fell those followed by the flag falling on the enemy's turn; of_*_lone and of_*_lone_fell the same when the side had one unit left.",
  columns: OF_COLS,
  make(ctx) {
    const { E, Bot } = ctx, o = Object.fromEntries(OF_COLS.map((k) => [k, 0]));
    if (!Bot || !Bot.flagThreat) return { end: () => ({}) };
    const who = (t) => (t === ctx.aTeam ? "a" : "b"), open = {};   // team -> { lone } while the enemy's turn runs
    return {
      before(st, c) {
        if (!c || !c.action || c.action.type !== "end" || st.phase !== "play") return;
        const t = st.toMove, foe = E.foeOf(t);
        delete open[foe];   // the side ending now was the enemy of an open flag: that turn is over, the flag stood
        if (Bot.flagThreat(st, t) > 0) {
          const lone = E.alive(st).filter((u) => u.team === t).length === 1;
          o[`of_${who(t)}_turns`]++; if (lone) o[`of_${who(t)}_lone`]++;
          open[t] = { lone };
        }
      },
      after(st) {
        for (const t of Object.keys(open)) if (E.flagLeft(st, t) <= 0) {
          o[`of_${who(t)}_fell`]++; if (open[t].lone) o[`of_${who(t)}_lone_fell`]++;
          delete open[t];
        }
      },
      end() { return o; }
    };
  }
};

// Brief 051 (Riding): the Bot behaviour queue's three rider habits, per side (a_ = brain A's, b_ = brain B's).
const RD_SIDE = ["riders", "dead_t3", "break_run", "break_run3", "hc_brace_run", "hc_brace_run3"], RD_COLS = [];
for (const w of ["a", "b"]) for (const k of RD_SIDE) RD_COLS.push(`rd_${w}_${k}`);
MEASURES.riding = {
  about: "Brief 051 (Riding), the Bot behaviour queue's items 2, 7 and 11, per side (a_ = brain A's, b_ = brain B's): riders at the start (riders); riders removed before their side's 4th turn starts, so by the end of the enemy turn after its 3rd (dead_t3, item 2: the lone ride on turn 2); the longest run of Breakaway warm-ups by one Light Cavalry with no Breakaway fired between them (break_run, item 7; a lapse doesn't end the run, a firing does) and how many runs reached 3 (break_run3); the longest run of a Heavy Cavalry's own turns ending braced (hc_brace_run, item 11) and how many reached 3 (hc_brace_run3).",
  columns: RD_COLS,
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(RD_COLS.map((k) => [k, 0]));
    const who = (t) => (t === ctx.aTeam ? "a" : "b"), inc = (t, k) => { o[`rd_${who(t)}_${k}`]++; }, top = (t, k, v) => { const c = `rd_${who(t)}_${k}`; if (v > o[c]) o[c] = v; };
    const mounted = (st, u) => !!E.card(st, u).mounted;
    const turns = { N: 0, S: 0 }, counted = { N: false, S: false }, brk = new Map(), hcb = new Map();
    let started = false, pend = null;
    const count3 = (st, t) => { if (counted[t]) return; counted[t] = true; for (const u of st.units) if (u.team === t && mounted(st, u) && u.hp <= 0) inc(t, "dead_t3"); };
    return {
      before(st, c) {
        pend = null;
        if (!(st.rs.switches && st.rs.switches.cavalry) || st.phase !== "play") return;
        if (!started) { started = true; for (const u of st.units) if (mounted(st, u)) inc(u.team, "riders"); }
        const a = c.action, t = st.toMove;
        if (turns[t] === 3 && !counted[t]) count3(st, t);   // its 4th turn starts
        if (a.type === "end") {
          for (const x of E.alive(st)) if (x.team === t && E.card(st, x).special === "charge") {
            const n = x.braced ? (hcb.get(x.uid) || 0) + 1 : 0; hcb.set(x.uid, n);
            if (n) { top(t, "hc_brace_run", n); if (n === 3) inc(t, "hc_brace_run3"); }
          }
          pend = { end: t };
          return;
        }
        const u = a.uid && E.unitByUid(st, a.uid);
        if (u && E.specialOf(st, u) === "breakaway" && (a.type === "warmup" || a.type === "special")) pend = { uid: u.uid, team: u.team, type: a.type };
      },
      after(st, c, r) {
        if (!r || !r.ok || c.refusedEnd || !pend) { pend = null; return; }
        if (pend.end) turns[pend.end]++;
        else if (pend.type === "warmup") { const n = (brk.get(pend.uid) || 0) + 1; brk.set(pend.uid, n); top(pend.team, "break_run", n); if (n === 3) inc(pend.team, "break_run3"); }
        else brk.set(pend.uid, 0);
        pend = null;
      },
      end(st) {
        if (started) for (const t of ["N", "S"]) if (turns[t] >= 3 || st.result) count3(st, t);
        return o;
      }
    };
  }
};

// Brief 051 Stage B readings (the Editor, 17 Dec: readings only, no new setting), per side (a_ / b_).
const RP_SIDE = ["rider_turns", "rider_attacks", "cmd_unused", "charge_warm", "charge_noride", "leave_full", "two_rider_turns"], RP_COLS = [];
for (const w of ["a", "b"]) for (const k of RP_SIDE) RP_COLS.push(`rp_${w}_${k}`);
MEASURES.rider_play = {
  about: "Brief 051 Stage B readings (the Editor, 17 Dec), per side (a_ = brain A's, b_ = brain B's): side-turns that start with at least one of its riders alive (rider_turns); attacks and specials by its riders (rider_attacks); Command left unspent at the end of those side-turns, summed (cmd_unused; / rider_turns = the average); Charge warm-ups (charge_warm) and those after which the Heavy Cavalry, at the start of its next turn, had no Charge to make (charge_noride: the engine refuses a Charge from every ride end; a rider removed before then counts in neither); riders at full HP that start a side-turn with an enemy within 2 hexes and end it with none within 2, without attacking (leave_full: leaving the fight, the guard on cav.riderCaution); side-turns with two or more rider attacks or specials (two_rider_turns). The 13v13 turn-limit share is the outcome table's.",
  columns: RP_COLS,
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(RP_COLS.map((k) => [k, 0]));
    const who = (t) => (t === ctx.aTeam ? "a" : "b"), inc = (t, k, n) => { o[`rp_${who(t)}_${k}`] += n === undefined ? 1 : n; };
    const mounted = (st, u) => !!E.card(st, u).mounted;
    const near2 = (st, u) => E.alive(st).some((e) => e.team !== u.team && E.fieldOf(st).dist(e.hex, u.hex) <= 2);
    let key = null, turn = null, pend = null;
    const pendWarm = new Map();   // HC uid -> its side, warmed and waiting for its next turn
    const startTurn = (st) => {
      const t = st.toMove, riders = E.alive(st).filter((u) => u.team === t && mounted(st, u));
      turn = { team: t, riders: riders.length > 0, attacks: 0, attacked: new Set(), close: riders.filter((u) => u.hp >= u.maxHp - 1e-9 && near2(st, u)).map((u) => u.uid) };
      if (turn.riders) inc(t, "rider_turns");
      for (const [uid, side] of [...pendWarm]) {
        if (side !== t) continue;
        pendWarm.delete(uid);
        const u = E.unitByUid(st, uid);
        if (u && u.hp > 0 && u.sp === "charged" && E.fireBlock(st, u) !== null) inc(t, "charge_noride");
      }
    };
    return {
      before(st, c) {
        pend = null;
        if (!(st.rs.switches && st.rs.switches.cavalry) || st.phase !== "play") return;
        const k = st.turn + st.toMove;
        if (k !== key) { key = k; startTurn(st); }
        const a = c.action, u = a.uid && E.unitByUid(st, a.uid);
        if (a.type === "end") { pend = { end: true, cmd: st.cmd }; return; }
        if (u && mounted(st, u) && (a.type === "attack" || a.type === "special")) pend = { attack: u.uid };
        else if (u && a.type === "warmup" && E.specialOf(st, u) === "charge") pend = { warm: u.uid, team: u.team };
      },
      after(st, c, r) {
        if (!r || !r.ok || c.refusedEnd || !pend || !turn) { pend = null; return; }
        if (pend.attack) { turn.attacks++; turn.attacked.add(pend.attack); inc(turn.team, "rider_attacks"); }
        if (pend.warm) { inc(pend.team, "charge_warm"); pendWarm.set(pend.warm, pend.team); }
        if (pend.end) {
          if (turn.riders) inc(turn.team, "cmd_unused", Math.round(pend.cmd * 100) / 100);
          if (turn.attacks >= 2) inc(turn.team, "two_rider_turns");
          for (const uid of turn.close) { const u = E.unitByUid(st, uid); if (u && u.hp >= u.maxHp - 1e-9 && !turn.attacked.has(uid) && !near2(st, u)) inc(turn.team, "leave_full"); }
          key = null; turn = null;
        }
        pend = null;
      },
      end() { for (const k in o) o[k] = Math.round(o[k] * 100) / 100; return o; }
    };
  }
};

// Brief 055 (Cavalry lab, Reading 4): damage dealt by each unit type, both sides together. Every action's damage to the
// other side's units (HP, flag holders included) and to the enemy flag is credited to the acting unit's card; damage the
// acting side takes during its own action (parry, set spear, Trample, Pursuit) is cd_react. cd_total is the cards' sum
// (cd_react left out): cd_LA / cd_total is Light Anti-Cavalry's share.
const CD_CARDS = ["HM", "LM", "HR", "LR", "HA", "LA", "HC", "LC"];
MEASURES.card_damage = {
  about: "Brief 055 (Reading 4): damage dealt in each unit type's own actions (attacks, specials, pulls, rides), both sides together: HP taken off the other side's units plus damage to the enemy flag, by the acting unit's card (cd_<card>); cd_other for a card not listed; cd_total, the sum of those; cd_react, damage the acting side took in its own action (parry, set spear, Trample, Pursuit), not in cd_total. cd_LA / cd_total is Light Anti-Cavalry's share.",
  columns: CD_CARDS.map((c) => `cd_${c}`).concat(["cd_other", "cd_total", "cd_react"]),
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(MEASURES.card_damage.columns.map((k) => [k, 0]));
    let pend = null;
    const hpOf = (st) => new Map(st.units.map((u) => [u.uid, Math.max(0, u.hp)]));
    return {
      before(st, c) {
        pend = null;
        const a = c.action, u = a && a.uid && E.unitByUid(st, a.uid);
        if (!u || st.phase !== "play" || a.type === "end" || a.type === "brace" || a.type === "warmup") return;
        pend = { team: u.team, card: u.card, hp: hpOf(st), pole: { N: st.pole.N, S: st.pole.S } };
      },
      after(st, c, r) {
        if (!pend || !r || !r.ok) { pend = null; return; }
        const foe = E.foeOf(pend.team);
        let dealt = st.pole[foe] - pend.pole[foe], took = 0;
        for (const u of st.units) {
          const d = (pend.hp.get(u.uid) || 0) - Math.max(0, u.hp);
          if (d <= 0) continue;
          if (u.team === pend.team) took += d; else dealt += d;
        }
        if (dealt > 0) { const k = CD_CARDS.includes(pend.card) ? `cd_${pend.card}` : "cd_other"; o[k] += dealt; o.cd_total += dealt; }
        o.cd_react += took;
        pend = null;
      },
      end() { for (const k in o) o[k] = Math.round(o[k] * 100) / 100; return o; }
    };
  }
};

// Brief 069 (v3.18, the brace benefits): which braces get used and what they do, per side (a_ / b_) and card. Reads unit
// state, the rules' own log lines and the engine's list of a special's hits, never st.events.
const BU_CARDS = ["HM", "LM", "HA", "LA", "HR", "LR", "HC", "LC"], BU_REACT = ["HM", "HA", "HC", "LR", "LC"];
const BU_COLS = [];
for (const w of ["a", "b"]) for (const c of BU_CARDS) {
  for (const k of ["turns", "braced", "hit_adj", "hit_mid", "hit_far", "lost"]) BU_COLS.push(`bu_${w}_${c}_${k}`);
  if (BU_REACT.includes(c)) for (const k of ["fired", "dealt", "removed"]) BU_COLS.push(`bu_${w}_${c}_${k}`);
}
MEASURES.braces_by_unit = {
  about: "Brief 069, per side (a_ = brain A's, b_ = brain B's) and card: the side's turns that unit was alive at the end of (turns) and ended braced (braced); hits it took from attacks and specials while braced, by the attacker's distance (hit_adj: next to it, every Charge and Breakaway hit included; hit_mid: 2 or 3 hexes; hit_far: 4 or more) and how many of them removed it (lost). For the five cards whose brace benefit reacts (HM Parry, HA Set Spear, HC Trample, LR Quick Draw, LC Pursuit): times it fired, the damage it dealt (0 for a Pursuit without damage) and the enemies it removed. Pulls aren't hits.",
  columns: BU_COLS,
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(BU_COLS.map((k) => [k, 0]));
    const inc = (team, card, k, n) => { const c = `bu_${team === ctx.aTeam ? "a" : "b"}_${card}_${k}`; if (o[c] !== undefined) o[c] += n === undefined ? 1 : n; };
    let pend = null, n0 = 0;
    return {
      before(st, c) {
        pend = null; n0 = st.log.length;
        const a = c.action;
        if (st.phase !== "play" || !a) return;
        if (a.type === "end") { pend = { end: E.alive(st).filter((x) => x.team === st.toMove).map((x) => [x.team, x.card, !!x.braced]) }; return; }
        const u = a.uid && E.unitByUid(st, a.uid), t = a.target && E.unitByUid(st, a.target), G = E.fieldOf(st);
        if (!u) return;
        const kind = a.type === "special" ? E.specialOf(st, u) : null, ride = kind === "charge" || kind === "breakaway";
        const at = a.type === "attack" && t ? [t.uid] : a.type === "special" ? E.specialHits(st, u, a.centre || t, a).map((h) => h.uid) : [];
        pend = { team: u.team, hits: [...new Set(at)].map((uid) => E.unitByUid(st, uid)).filter((x) => x && x.braced).map((x) => ({ x: x.uid, hp: E.effHp(st, x), d: ride ? 1 : G.dist(u.hex, x.hex) })) };
      },
      after(st, c, r) {
        const p = pend; pend = null;
        if (!p || !r || !r.ok || c.refusedEnd) return;
        if (p.end) { for (const [team, card, b] of p.end) { inc(team, card, "turns"); if (b) inc(team, card, "braced"); } return; }
        const text = st.log.slice(n0).map((l) => l.text).join(" ;; "), foe = E.foeOf(p.team);
        for (const h of p.hits) {
          const x = E.unitByUid(st, h.x);
          if (!(E.effHp(st, x) < h.hp - 1e-9)) continue;   // the hit never landed (its rider was stopped or removed on the way)
          inc(x.team, x.card, h.d <= 1 ? "hit_adj" : h.d <= 3 ? "hit_mid" : "hit_far");
          if (x.hp <= 0 && !text.includes(`; ${x.id} tramples `)) inc(x.team, x.card, "lost");
        }
        const cardOf = (team, id) => (st.units.find((x) => x.team === team && x.id === id) || {}).card;
        const fired = (team, id, dealt, seg) => { const k = cardOf(team, id); if (!k) return; inc(team, k, "fired"); inc(team, k, "dealt", +dealt || 0); if (/REMOVED/.test(seg)) inc(team, k, "removed"); };
        // One segment a clause: the rules join them with "; "
        for (const seg of text.split(";")) {
          let m;
          if ((m = /^ (?:parry deals|\S+ parries for) ([\d.]+)/.exec(seg))) {
            inc(foe, "HM", "fired"); inc(foe, "HM", "dealt", +m[1]); if (/REMOVED/.test(seg)) inc(foe, "HM", "removed");
          } else if ((m = /^ (\S+) tramples \S+ for ([\d.]+)/.exec(seg))) fired(foe, m[1], m[2], seg);
          else if ((m = /^ (\S+) shoots back \(Quick Draw\) for ([\d.]+)/.exec(seg))) fired(foe, m[1], m[2], seg);
          else if ((m = /^ (\S+) \([A-Z]\d+\) pursues \S+(?: for ([\d.]+))?/.exec(seg))) fired(foe, m[1], m[2], seg);
          else if ((m = /^ braced (\S+) at ([A-Z]\d+) deals ([\d.]+)[^(]*\((\S+) HP/.exec(seg))) {
            // A set spear can also catch the Heavy Cavalry a Trample's swap moves, so its side is read from the hex it stands on
            const x = st.units.find((y) => y.id === m[1] && y.hex === m[2]) || st.units.find((y) => y.team === foe && y.id === m[1]);
            if (x) fired(x.team, x.id, m[3], seg);
          }
        }
      },
      end() { for (const k in o) o[k] = Math.round(o[k] * 100) / 100; return o; }
    };
  }
};

// Brief 067: attacking together, and enemies left almost finished, per side (_a = brain A's side, _b = brain B's).
MEASURES.together = {
  about: "Brief 067, per side (_a = brain A's, _b = brain B's): side-turns ended (tg_turns), side-turns in which any of its units attacked (tg_any; specials included, pulls not) and in which three or more different units did (tg_three).",
  columns: ["tg_turns_a", "tg_turns_b", "tg_any_a", "tg_any_b", "tg_three_a", "tg_three_b"],
  make(ctx) {
    const o = Object.fromEntries(MEASURES.together.columns.map((k) => [k, 0]));
    let key = "", team = null, who = new Set();
    const close = () => { if (!team) return; const w = team === ctx.aTeam ? "_a" : "_b"; o["tg_turns" + w]++; if (who.size) o["tg_any" + w]++; if (who.size >= 3) o["tg_three" + w]++; };
    return {
      before(st) { const k = st.turn + st.toMove; if (k !== key) { close(); key = k; team = st.toMove; who = new Set(); } },
      after(st, c, r) { if (r && r.ok && !c.refusedEnd && (c.action.type === "attack" || c.action.type === "special")) who.add(c.action.uid); },
      end() { close(); team = null; return o; }
    };
  }
};
MEASURES.unfinished = {
  about: "Brief 067, per side (_a = brain A's, _b = brain B's), read as that side ends its turn: enemy units left on 2 HP or less (uf_left; a holder on its flag counts its pool, HP plus flag), and how many of those a unit that had taken no action that turn could still have hit with a normal attack, from where it stood or after a move, with the Command left (uf_could).",
  columns: ["uf_left_a", "uf_left_b", "uf_could_a", "uf_could_b"],
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(MEASURES.unfinished.columns.map((k) => [k, 0]));
    let key = "", acted = new Set();
    return {
      before(st, c) {
        const k = st.turn + st.toMove;
        if (k !== key) { key = k; acted = new Set(); }
        if (c.action.type !== "end" || st.phase !== "play") return;
        const w = st.toMove === ctx.aTeam ? "_a" : "_b", weak = new Set(E.alive(st).filter((t) => t.team !== st.toMove && E.effHp(st, t) <= 2 + 1e-9).map((t) => t.uid));
        if (!weak.size) return;
        o["uf_left" + w] += weak.size;
        const could = new Set(), look = (s, uid) => { for (const a of E.options(s, uid).attacks) if (weak.has(a.target)) could.add(a.target); };
        for (const u of E.alive(st)) {
          if (u.team !== st.toMove || u.done || acted.has(u.uid)) continue;
          look(st, u.uid);
          for (const h of Object.keys(E.options(st, u.uid).moves)) {
            if (could.size === weak.size) break;
            const s = E.cloneLite(st);
            try { E.apply(s, { type: "move", uid: u.uid, to: h }, () => E.normalDie(s)); } catch (e) { continue; }
            look(s, u.uid);
          }
        }
        o["uf_could" + w] += could.size;
      },
      after(st, c, r) { if (r && r.ok && c.action.uid) acted.add(c.action.uid); },
      end() { return o; }
    };
  }
};
// Brief 067 (bracing archers at 5v5): how long a Light Ranged waits before its next attack, after a turn it ended braced
// and after a turn it ended unbraced.
MEASURES.archer_wait = {
  about: "Brief 067, per side (_a = brain A's, _b = brain B's): each of a Light Ranged's own turns, by how it ended (br = braced, un = not): how many (_n), of those how many were followed by another attack or special of its own (_next), and the own turns until it, summed (_wait; 1 = its very next turn). _wait / _next is the average; _n less _next never attacked again (removed, or the game ended).",
  columns: ["aw_br_n_a", "aw_br_n_b", "aw_br_next_a", "aw_br_next_b", "aw_br_wait_a", "aw_br_wait_b", "aw_un_n_a", "aw_un_n_b", "aw_un_next_a", "aw_un_next_b", "aw_un_wait_a", "aw_un_wait_b"],
  make(ctx) {
    const { E } = ctx, o = Object.fromEntries(MEASURES.archer_wait.columns.map((k) => [k, 0])), open = new Map();   // uid -> [{ kind, wait }]
    let hits = new Set();
    return {
      before(st, c) {
        if (c.action.type !== "end" || st.phase !== "play") return;
        const w = st.toMove === ctx.aTeam ? "_a" : "_b";
        for (const u of E.alive(st)) {
          if (u.team !== st.toMove || u.card !== "LR") continue;
          const list = open.get(u.uid) || [];
          for (const x of list) x.wait++;
          if (hits.has(u.uid)) { for (const x of list) { o[`aw_${x.kind}_next${w}`]++; o[`aw_${x.kind}_wait${w}`] += x.wait; } list.length = 0; }
          const kind = u.braced ? "br" : "un";
          o[`aw_${kind}_n${w}`]++; list.push({ kind, wait: 0 }); open.set(u.uid, list);
        }
      },
      after(st, c, r) {
        if (c.action.type === "end") { hits = new Set(); return; }
        if (r && r.ok && (c.action.type === "attack" || c.action.type === "special")) hits.add(c.action.uid);
      },
      end() { return o; }
    };
  }
};

const ALWAYS = ["outcome", "timing", "stall", "lead", "alone", "victory", "sideturn", "holder_sorties", "open_flag"];   // sideturn: Brief 033; holder_sorties: Brief 040; open_flag: Brief 049
module.exports = { inWarmReach, MEASURES, ALWAYS };
