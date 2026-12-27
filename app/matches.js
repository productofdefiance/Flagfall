/* Flagfall Arena — board app (Brief 045): saving matches, the rematch, watching a simulated game, and the Matches
   screen. */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, Bot, BR, Squad, V, $, esc, say, sideName, ic, toast, Store, WT, formatOf, noKeeper, toLineup, App,
    resetUi, Anim, show, backbar, dialog, confirmBox, paintView } = GGApp;   // core.js
  // ---------- Matches ----------
  const isBot = (t) => !!(App.match && App.match.opts.players && App.match.opts.players[t] && App.match.opts.players[t].type === "bot");
  const brainOf = (t) => (App.match && App.match.brains && App.match.brains[t]) || BR.DEFAULT_BRAINS.standard;
  const bothHuman = () => !isBot("N") && !isBot("S");
  /** A repeatable random number from the match seed: draw n always gives the same value, so a reloaded match carries on the same way. */
  function rand() {
    const m = App.match;
    if (!m || !m.opts.seed) return Math.random();
    const n = m.draws || 0; m.draws = n + 1;
    return E.seededRandom(m.opts.seed + "#" + n)();
  }
  const roll = () => E.rollWith(App.st, rand);
  function rebuild() {
    const m = App.match;
    if (m.lesson) { App.st = GGApp.rebuildLesson(m); Anim.plays = []; Anim.last = null; return; }   // Brief 046: a lesson starts from its own set-up
    App.st = replayState(m);
    Anim.plays = []; Anim.last = null;   // Brief 039: another state: nothing from the old one keeps playing
  }
  /** A match's state from its record: its set-up, then every action with its recorded die. */
  function replayState(m) {
    const st = E.newMatch(m.rs, m.opts);
    for (const a of m.actions) {
      const r = E.act(st, a, () => a.die);
      if (!r.ok) { console.error("Replay failed at", a, r.error); break; }
    }
    return st;
  }
  /** File a match that is being left unfinished under Matches as unfinished (New game's abandon, Brief 029; Brief 064:
      a rematch from the game menu). A match already filed with a result is never re-filed. */
  function fileAbandoned(m, st) {
    const kept = (Store.local("matches") || {})[m.id] || (App.matches || []).find((x) => x.id === m.id);
    if (!(kept && kept.how !== "abandoned") && st.phase !== "over") Store.saveAbandoned(m, st);
  }
  /** Brief 064: a match still being played (deploy or play), not a lesson: the game menu offers Rematch. */
  const inProgress = (m, st) => !!(m && st && !m.lesson && !App.lesson && (st.phase === "deploy" || st.phase === "play"));
  function deployTeam() {
    const st = App.st;
    if (!st || st.phase !== "deploy") return null;
    return [st.first, E.foeOf(st.first)].find((t) => !st.deployed[t]) || null;
  }
  function nextUnplaced(team) {
    const u = App.st.units.find((x) => x.team === team && !App.ui.placements[x.uid]);
    return u ? u.uid : null;
  }
  /** Brief 071: units placed but not yet confirmed (Ready) are kept on this device only, with the match and the side they
      belong to, so a trip to another screen or a reload loses nothing. Never in the match, its record or a link; never
      for a lesson or a watched game. Store.clearLive drops them when the match is left for good. */
  const keepsPlaced = () => !!(App.match && !App.match.lesson && !App.match.watch);
  function savePlaced() {
    const team = deployTeam();
    if (team && keepsPlaced()) Store.local("placed", { id: App.match.id, team, at: App.ui.placements });
  }
  function dropPlaced() { if (keepsPlaced()) Store.local("placed", null); }
  /** The kept placements for `team` in this match that are still legal: its own units, in its zone, one to a hex. */
  function keptPlaced(team) {
    const k = keepsPlaced() && Store.local("placed"), out = {};
    if (!k || k.id !== App.match.id || k.team !== team || !k.at) return out;
    const zone = new Set(E.deployZone(App.st, team)), used = new Set();
    for (const u of App.st.units) {
      const h = u.team === team && k.at[u.uid];
      if (h && zone.has(h) && !used.has(h)) { out[u.uid] = h; used.add(h); }
    }
    return out;
  }
  /** Bot sides deploy at once, hidden. A human side gets the bench; a cover goes up only when both sides are human. */
  function beginDeploy() {
    let t;
    while ((t = deployTeam()) && isBot(t)) {
      const r = E.act(App.st, { type: "deploy", team: t, placements: Bot.deploy(App.st, t, brainOf(t), rand) });
      if (!r.ok) { console.error(r.error); break; }
      App.match.actions = E.clone(App.st.actions);
    }
    if (t) {
      App.ui.placements = keptPlaced(t); App.ui.deploySel = nextUnplaced(t);
      App.ui.cover = bothHuman() ? { kind: "deploy", team: t } : null;
      App.ui.deployView = t;   // drawn by render(): the deploying side's half, phone and desktop alike
    } else {
      App.ui.cover = bothHuman() ? { kind: "start" } : null;
      App.ui.scrollTo = GGApp.fld().NCOL > 9 ? GGApp.ownHalf(GGApp.viewer()) : GGApp.fld().centre;   // Brief 012 (decision D): 9v9 and 13v13 open on your own half
      App.ui.zoom = null;   // play starts at the default view
    }
  }
  /** Start a match from the New game set-up. Every lineup passes the squad check first (Game Laws 2.2, 2.16): an
      illegal lineup never starts, from any path. Returns false (and says why) if one is refused.
      Brief 054: `setup` and `picks` (the human sides' lineups) start one from another set-up (Your first match, from the
      primer) by the same path; without them, New game's own (App.setup, App.picks). */
  function startMatch(setup, picks) {
    const s = setup || App.setup, humanPicks = picks || App.picks, rsId = GGApp.rsIdOf(s), rs = App.rulesets[rsId] || D.DEFAULT_RULESET, fm = formatOf(s.format), rule = Squad.isRule(s.squad) ? s.squad : "open";
    const players = {}, brains = {}, names = {}, lineups = {}, mix = {};
    for (const t of ["N", "S"]) {
      const p = s.players[t];
      let pick;
      if (p.type === "bot") {
        const b = App.brains[GGApp.brainIdOf(p)] || BR.DEFAULT_BRAINS.standard;
        mix[t] = rule === "open" ? (p.mix || "open") : rule;   // the squad rule replaces the old mix (Brief 030 §6); kept so a rematch can draw again
        players[t] = { type: "bot", brainId: b.id }; brains[t] = E.clone(b); names[t] = p.name && p.name !== sideName(t) ? p.name : sideName(t);
        pick = App.botPicks && App.botPicks[t] ? App.botPicks[t] : WT.squadCounts(rs, fm.size, mix[t], s.seed, t, b);
      } else {
        players[t] = { type: "human" }; names[t] = (p.name || "").trim() || sideName(t);
        if (rule === "random") { mix[t] = "random"; pick = WT.squadCounts(rs, fm.size, "random", s.seed, t, null); }
        else pick = humanPicks[t];
      }
      const chk = pick ? Squad.check(rs, fm.size, pick, rule) : { status: "blocked", reason: "No lineup." };
      if (chk.status === "blocked") { toast(`${sideName(t)}: ${chk.reason}`); return false; }
      lineups[t] = toLineup(rs, pick);
    }
    App.match = { id: "m" + Date.now().toString(36), started: new Date().toISOString(), game: V.game || null, build: V.build, rs: E.clone(rs),
      opts: { first: "N", players, names, lineups, seed: s.seed, format: fm.id, size: fm.size, coin: s.first === "coin", squadRule: rule }, brains, actions: [], draws: 0,
      view: s.view || "handoff" };   // Brief 018 §3: display only, kept beside the options; the engine never sees it
    if (Object.keys(mix).length) App.match.mix = mix;   // Brief 029: each bot side's mix, so a rematch can draw again (display only; the lineups are in opts)
    // Brief 030: the set-up choices that are shown but not built go into the record (display only, unused by the game).
    App.match.setup = { overtime: s.overtime || "none", rounds: s.rounds || 1, dice: s.dice === undefined ? 2 : s.dice, seedMode: s.seedMode || "new",
      sides: { N: sideSetup(s.players.N), S: sideSetup(s.players.S) } };
    App.match.opts.first = s.first === "coin" ? (rand() < 0.5 ? "N" : "S") : s.first;
    if (s.players) GGApp.rememberGame(s);
    App.botPicks = {};
    rebuild();
    resetUi();
    beginDeploy();
    Store.saveLive(App.match);
    App.live = App.match;
    if (App.match.opts.coin) toast(`Coin toss: ${sideName(App.st.first)} moves first.`);
    show("play");
    return true;
  }
  const sideSetup = (p) => { const o = { era: p.era || "TEST", region: p.region || "TEST" }; if (p.type === "bot") { o.difficulty = p.difficulty || "TEST"; o.personality = p.persona && p.persona.custom ? E.clone(p.persona.custom) : "default"; } return o; };

  // ---------- Rematch (Brief 029, Approved UI v7) ----------
  /** A lineup in the engine's form back to the Lineup screen's pick (the inverse of toLineup). */
  function fromLineup(rs, lineup) {
    const pick = { keeper: null, counts: {} };
    for (const u of lineup || []) { if (u.fk && !noKeeper(rs)) pick.keeper = u.card; else pick.counts[u.card] = (pick.counts[u.card] || 0) + 1; }
    if (!pick.keeper && !noKeeper(rs)) pick.keeper = rs.cards.HM ? "HM" : Object.keys(rs.cards)[0];
    return pick;
  }
  /** The rematch sheet's choices, all Yes each time it opens; Same dice: No shows one new seed, kept while it is open. */
  const rematchSheet = () => ({ kind: "rematch", lineups: true, sides: true, dice: true, newSeed: E.makeSeed() });
  /** The new match, built from the finished match's own record: the rule set, format, brains (with their settings),
      types, names and hot-seat view as played. Same sides: No puts each team on the other end and keeps opts.first
      (the end that moved first moves first again). Same lineups: No redraws a bot from its mix with the rematch's
      seed and side, and takes a human's lineup from `picks` (the Lineup screen). */
  function rematchOf(m, c, picks) {
    const o = m.opts, rs = E.clone(m.rs), fm = formatOf(o.format), seed = c.dice ? o.seed : c.newSeed;
    const from = (t) => (c.sides ? t : E.foeOf(t));
    const players = {}, names = {}, lineups = {}, brains = {}, mix = {};
    for (const t of ["N", "S"]) {
      const f = from(t), p = o.players && o.players[f] ? E.clone(o.players[f]) : { type: "human" };
      players[t] = p;
      // A name that is just its end's name ("North") stays with the end; a name the player typed goes with the team.
      names[t] = o.names[f] === sideName(f) ? sideName(t) : o.names[f];
      if (m.brains && m.brains[f]) brains[t] = E.clone(m.brains[f]);
      if (m.mix && m.mix[f]) mix[t] = m.mix[f];
      if (c.lineups) lineups[t] = E.clone(o.lineups[f]);
      else if (p.type === "bot" || mix[t] === "random") lineups[t] = mix[t] ? toLineup(rs, WT.squadCounts(rs, fm.size, mix[t], seed, t, brains[t] || BR.DEFAULT_BRAINS.standard)) : E.clone(o.lineups[f]);   // Brief 030: inside the squad rule
      else lineups[t] = picks && picks[t] ? toLineup(rs, picks[t]) : E.clone(o.lineups[f]);
    }
    const r = { id: "m" + Date.now().toString(36), started: new Date().toISOString(), game: V.game || null, build: V.build, rs,
      opts: Object.assign(E.clone(o), { first: o.first, players, names, lineups, seed }, o.format ? { size: fm.size } : {}), brains, actions: [], draws: 0, view: m.view || "handoff" };
    if (Object.keys(mix).length) r.mix = mix;
    if (m.setup) r.setup = E.clone(m.setup);
    return r;
  }
  function startRematch(c, picks) {
    const m = App.rematch ? App.rematch.from : App.match;
    const next = rematchOf(m, c, picks), size = formatOf(next.opts.format).size, rule = next.opts.squadRule || "open";
    for (const t of ["N", "S"]) {   // Brief 030: the rematch re-checks both lineups against the squad rule
      const chk = Squad.checkLineup(next.rs, size, next.opts.lineups[t], rule);
      if (chk.status === "blocked") { toast(`${sideName(t)}: ${chk.reason}`); return false; }
    }
    // Brief 064: a rematch from the game menu leaves the match in progress: it is filed as unfinished (as New game's
    // abandon does) only now that the rematch really starts.
    const leftSt = m === App.match && App.st ? App.st : replayState(m);
    if (inProgress(m, leftSt)) { fileAbandoned(m, leftSt); Store.clearLive(); }
    App.rematch = null;
    App.match = next;
    // A coin-toss match tosses again whatever the dice: draw 0 is still taken (so every later roll keeps its draw
    // number and the same dice really repeat), but the side comes from a fresh toss. opts.first records it for replay.
    if (App.match.opts.coin) { rand(); App.match.opts.first = Math.random() < 0.5 ? "N" : "S"; }
    rebuild();
    resetUi();
    beginDeploy();
    Store.saveLive(App.match);
    App.live = App.match;
    if (App.match.opts.coin) toast(`Coin toss: ${sideName(App.st.first)} moves first.`);
    show("play");
    return true;
  }
  /** The rematch sheet's go button: straight in, or through the Lineup screen for each human side. */
  async function rematchGo() {
    const c = App.ui.sheet, m = App.match;
    if (!c || c.kind !== "rematch" || !m) return;
    // Brief 064: over a match in progress, ask first (New game's box); Cancel leaves the sheet open as set.
    if (inProgress(m, App.st) && !(await confirmBox("Abandon the match in progress?", "It is saved under Matches as unfinished.", "Abandon and rematch", "danger"))) return;
    if (App.match !== m || App.ui.sheet !== c) return;   // the screen moved on while the box was open
    const from = (t) => (c.sides ? t : E.foeOf(t));
    const humans = ["N", "S"].filter((t) => !(m.opts.players && m.opts.players[from(t)] && m.opts.players[from(t)].type === "bot"));   // the ends they will play
    if (c.lineups || !humans.length || m.opts.squadRule === "random") { startRematch(c); return; }   // Random: both lineups drawn again
    App.rematch = { from: m, c: E.clone(c), rs: m.rs, format: m.opts.format };
    App.picks = {};
    for (const t of humans) App.picks[t] = fromLineup(m.rs, m.opts.lineups[from(t)]);
    App.lineupQueue = humans; App.lineupMode = "human"; App.lineupKept = {};
    GGApp.openLineup(humans[0]);
  }

  // ---------- Watch a simulated game (Brief 008) ----------
  /** Open a "?watch=" link: a Computer vs Computer match set up from its seed, brains, rule set, format and lineups
      exactly as a simulated game was, using the board's built-in brains. If this board can't play it exactly, say so. */
  async function startWatch(spec, fast) {
    const why = WT.problem(spec, V.game);
    if (why) { await dialog(`<h2>Can't play this game here</h2><p class="note">${esc(why)} This board would play a different game, so it won't start one. Open the board of the version it was simulated on (${esc(spec.v || "unknown")}).</p><button class="btn primary" data-dlg="ok">OK</button>`); return; }
    if (window.GGVersion && window.GGVersion.differs(spec.v, V)) {   // a build's own "+NNN" label counts as the version that brief got once merged (Brief 032)
      const became = window.GGVersion.resolve(spec.v, V), was = became !== spec.v ? `${spec.v} (merged as ${became})` : spec.v;
      const go = await confirmBox("A different version", `This game was simulated on ${was}; this board is ${V.game}. If a brain or rule changed in between, it will play differently from the simulation.`, "Watch anyway");
      if (!go) return;
    }
    App.match = WT.setupMatch(spec, { id: "w" + Date.now().toString(36), started: new Date().toISOString(), game: V.game || null, build: V.build });
    App.match.opts.names = { N: "North", S: "South" };
    { const size = formatOf(App.match.opts.format).size, rule = App.match.opts.squadRule || "open";   // Brief 030: the squad check on a watch link too
      for (const t of ["N", "S"]) { const chk = Squad.checkLineup(App.match.rs, size, App.match.opts.lineups[t], rule); if (chk.status === "blocked") { App.match = null; await dialog(`<h2>Can't play this game here</h2><p class="note">${sideName(t)}'s lineup breaks the squad rule: ${esc(chk.reason)}</p><button class="btn primary" data-dlg="ok">OK</button>`); return; } } }
    if (fast) for (const t of ["N", "S"]) App.match.brains[t].settings.pauseMs = 0;   // the board check only: pauses never change a choice
    App.noAnim = !!fast;   // Brief 039 §11.3: the board check stays as it was: no beats, no waiting for them
    rebuild();
    resetUi();
    beginDeploy();
    toast(`Watching a simulated game: seed ${spec.seed}${spec.t > 1 ? `, from turn ${spec.t}` : ""}`);
    show("play");
  }
  // For the board check (sims/lab/board_check.js): what the board has played so far.
  window.GGWatchState = () => ({ actions: App.match ? App.match.actions : [], over: !!(App.st && App.st.phase === "over"), result: App.st ? App.st.result : null });

  // ---------- Matches ----------
  /** The record Claude reads: the same fields for the current match and any finished one. */
  function recordText(m, result) {
    return JSON.stringify({ ruleset: m.rs, opts: m.opts, brains: m.brains, started: m.started, game: m.game || null, build: m.build || null, actions: m.actions, botMoves: m.botMoves || [], result: result || null, uiTrail: m === App.match ? GGApp.TRAIL.slice() : undefined }, null, 1);
  }
  /** A saved match's result, worked out by replaying its moves (summaries don't keep the engine's result). */
  function replayResult(m) {
    if (!m || !m.rs || !Array.isArray(m.actions)) return null;
    const st = E.newMatch(m.rs, m.opts);
    for (const a of m.actions) { const r = E.act(st, a, () => a.die); if (!r.ok) break; }
    return st.result;
  }
  async function loadMatches() { App.matches = await Store.matches(); if (App.view === "match") renderMatchView(); }
  function renderMatchView() {
    const el = $("view-match"), st = App.st, m = App.match;
    let h = `<div class="scroll"><div class="wrap wide">${backbar("Matches", m && st ? "play" : "home")}`;
    if (m && st) {
      const status = st.phase === "over" ? (st.result.winner ? `${esc(st.names[st.result.winner])} won, ${esc(say(st.result.how))}` : "Draw") : st.phase === "deploy" ? "Deploying" : `Turn ${st.turn}, ${sideName(st.toMove)} to move`;
      const pl = (t) => (isBot(t) ? "bot (" + esc(brainOf(t).name) + ")" : "human");
      h += `<div class="card"><h3>Current match</h3><p class="note">${esc(st.names.N)} (North, ${pl("N")}) vs ${esc(st.names.S)} (South, ${pl("S")}) · ${esc(m.rs.name)}${esc(GGApp.buildNote(m))}${m.opts.format ? " · " + esc(formatOf(m.opts.format).label) : ""}${m.opts.squadRule && m.opts.squadRule !== "open" ? " · Squad rule " + esc(Squad.label(m.opts.squadRule)) : ""}${m.opts.seed ? ` · seed <span class="num">${esc(m.opts.seed)}</span>` : ""} · started ${new Date(m.started).toLocaleString()} · ${status}</p>
        <div class="actions"><button class="btn" data-act="copy-record">Copy match record for Claude</button>${st.phase === "play" && !isBot(st.toMove) ? `<button class="btn danger" data-act="surrender">${sideName(st.toMove)} surrenders</button>` : ""}</div>
        <textarea id="record" class="copyarea" readonly hidden></textarea></div>`;
      h += `<div><h3>Match log</h3><div class="fulllog lgwrap">${GGApp.logHtml(st)}</div></div>`;   // Brief 018 §10.6: the same rows
    }
    h += `<div class="card"><h3>Finished matches</h3>`;
    if (!App.matches.length) h += `<p class="note">None saved yet.</p>`;
    else {
      h += `<div class="tablewrap"><table class="data"><thead><tr><th></th><th>Finished</th><th>Rule set</th><th>Result</th><th>Turn</th><th>Pull damage N–S</th><th>Unit cap lost N–S</th></tr></thead><tbody>`;
      for (const x of App.matches) h += `<tr><td><button type="button" class="iconbtn" data-act="copy-finished" data-id="${esc(x.id)}" aria-label="Copy this match's record for Claude" title="Copy match record">${ic("copy", 18)}</button></td><td>${x.finished ? new Date(x.finished).toLocaleDateString() : ""}</td><td>${esc(x.ruleset)}${x.squad && x.squad !== "open" ? " · Squad rule " + esc(Squad.label(x.squad)) : ""}${V.startedOn && V.startedOn(x) ? `<br><span class="muted">${esc(V.startedOn(x))}</span>` : ""}</td><td>${x.how === "abandoned" ? "Abandoned" : x.winner ? esc(x.names ? x.names[x.winner] : sideName(x.winner)) + " (" + sideName(x.winner) + "), " + esc(say(x.how)) : "Draw, " + esc(say(x.how))}</td><td class="num">${x.turn}</td><td class="num">${x.pull ? x.pull.N + "–" + x.pull.S : ""}</td><td class="num">${x.lost ? x.lost.N + "–" + x.lost.S : ""}</td></tr>`;
      h += `</tbody></table></div><textarea id="record-finished" class="copyarea" readonly hidden></textarea>`;
    }
    h += `</div></div></div>`;
    paintView(el, h);
  }

  Object.assign(GGApp, { isBot, brainOf, bothHuman, rand, roll, rebuild, deployTeam, nextUnplaced, savePlaced, dropPlaced, beginDeploy,
    startMatch, rematchSheet, rematchOf, startRematch, rematchGo, replayState, fileAbandoned, inProgress, startWatch, recordText, replayResult,
    loadMatches, renderMatchView });
})();
