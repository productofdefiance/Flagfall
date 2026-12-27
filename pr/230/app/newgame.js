/* Flagfall Arena — board app (Brief 045): Home, New game, Game settings, Settings in a match, the personality sheet
   and the discard prompt. */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, D, BR, Squad, V, $, esc, FXD, sideName, ic, toast, Store, WT, FORMATS, formatOf, noKeeper, App,
    teamColor, backbar, dialog, paintView } = GGApp;   // core.js
  const { bothHuman, startMatch } = GGApp;   // matches.js
  const { wide } = GGApp;   // sheets.js
  const { hexPillOn, VIEWS3 } = GGApp;   // zoom.js
  const { animSpeed } = GGApp;   // overlay.js
  const { shortBrain, renderMenu } = GGApp;   // bars.js
  // ---------- Home ----------
  function liveSummary() {
    const m = App.live;
    if (!m || !m.rs || !Array.isArray(m.actions)) return null;
    const st = E.newMatch(m.rs, m.opts);
    for (const a of m.actions) { const r = E.act(st, a, () => a.die); if (!r.ok) break; }
    if (st.phase === "over") return null;
    const opp = ["N", "S"].map((t) => (m.opts.players && m.opts.players[t] && m.opts.players[t].type === "bot" ? "Bot" : esc(m.opts.names[t]))).join(" vs ");
    const where = st.phase === "deploy" ? "Deploying" : `Turn ${st.turn} · ${sideName(st.toMove)} to move`;
    return `${where} · ${opp}`;
  }
  /** "Playtest board · v3.06.00 · Rules v3.4"; a preview copy also says which pull request it is (version.js). */
  function homeLine() {
    const newest = D.PRESETS && D.PRESETS.length ? D.PRESETS[D.PRESETS.length - 1].id : D.DEFAULT_RULESET.id;
    return V.line ? V.line(newest) : `Playtest board · Rules ${newest}`;
  }
  /** " · v3.06.00", plus what a match was started on when that differs: its game version, or "Build 6" for matches
      saved before Build 7 (never a guessed version). */
  function buildNote(m) { return V.note ? V.note(m) : ""; }
  function renderHome() {
    const cont = liveSummary();
    const item = (act, icon, t, s, primary) => `<button type="button" class="menuitem${primary ? " primary" : ""}" data-act="${act}">${ic(icon, 24)}<span><span class="mt">${t}</span>${s ? `<span class="ms">${s}</span>` : ""}</span></button>`;
    paintView($("view-home"), `<div class="scroll"><div class="wrap" style="padding-top:36px">
      <div><h1 class="title">Flagfall<br>Arena</h1><p class="note" style="margin-top:8px">${esc(homeLine())}</p></div>
      ${cont ? item("continue", "play", "Continue match", cont, true) : ""}
      ${item("new", "plus", "New game", "Format, sides, lineups", !cont)}
      ${GGApp.learnItem ? GGApp.learnItem(item) : ""}
      ${item("go-units", "table", "Unit data and rules", "Every number the rules use, editable")}
      ${item("go-opponent", "bot", "Opponent", "How the bot weighs its moves")}
      ${item("go-match", "list", "Matches", "Current match record, past results")}
      <p class="note">Storage: ${Store.mode === "db" ? "saved with the board, so it follows you between devices and Claude can read it." : "this device only."}</p>
    </div></div>`);
  }

  // ---------- New game (Brief 030, Approved UI v8) ----------
  /* New game (both sides, moves first, squad rule, the settings line, the seed) → Lineup (always, your last lineup
     filled in) → deployment. Game settings sits behind the settings line. Every choice is kept on this device for the
     next game except the seed (unless kept) and the coin toss. Era, region, difficulty, personality, overtime, rounds
     and dice are shown and saved but not built: the game ignores them. */
  const seg = (name, items, val, cls) => `<div class="seg${cls ? " " + cls : ""}" role="group">${items.map(([v, label, dis]) => `<button type="button" data-seg="${name}" data-val="${v}" aria-pressed="${v === val}" ${dis ? "disabled" : ""}>${label}</button>`).join("")}</div>`;
  const notBuilt = `<span class="nb-tag">Not built yet</span>`;
  /** Brief 018 §3: the Hot-seat view control (Game settings and the Options menu). Face to Face only under 900 px. */
  function viewField(name, val, off) {
    const opts = VIEWS3.filter(([v]) => v !== "table" || !wide());
    const cur = opts.some(([v]) => v === val) ? val : "handoff";
    return `<div class="field"><span class="lab">Hot-seat view</span>${seg(name, opts.map(([v, l]) => [v, l, off]), cur)}<span class="hint">${esc(off ? "Only when both sides are human." : VIEWS3.find(([v]) => v === cur)[2])}</span></div>`;
  }
  const PERSONALITY = [["agg", "Aggression"], ["speed", "Speed vs Strength"], ["close", "Close vs Far"], ["flag", "Flag vs Fight"], ["together", "Together vs Spread"]];
  const OVERTIME = [["none", "None", "No overtime"], ["golden", "Golden Flag", "Golden Flag"], ["flagoff", "Flag Off", "Flag Off"]];
  const ROUNDS = [[1, "Best of 1", "1 round"], [3, "Best of 3", "Best of 3"], [5, "Best of 5", "Best of 5"]];
  const DICE = [[0, "Zero"], [1, "One"], [2, "Two"]];
  const newestId = () => (D.PRESETS && D.PRESETS.length ? D.PRESETS[D.PRESETS.length - 1].id : D.DEFAULT_RULESET.id);
  /** The rule set a set-up plays: the newest preset while "Newest" is chosen (the default), else the one chosen. */
  const rsIdOf = (s) => (!s.rulesetId || s.rulesetId === "newest" || !App.rulesets[s.rulesetId] || App.rulesets[s.rulesetId].candidate ? newestId() : s.rulesetId);   // Brief 055: a lab candidate is no longer offered for new games
  /** A bot side's brain: the board's default opponent (brain.js) while "Default" is chosen, else the one chosen. */
  const brainIdOf = (p) => (!p.brainId || p.brainId === "default" || !App.brains[p.brainId] ? BR.DEFAULT_OPPONENT : p.brainId);
  const sizeLabel = (fm) => `${fm.size}v${fm.size}`;
  const sidePlayer = (t) => ({ type: t === "N" ? "human" : "bot", name: sideName(t), brainId: "default", era: "TEST", region: "TEST", difficulty: "TEST", persona: { preset: "default", custom: null } });
  /** Game settings' own defaults (its Reset). */
  const SETTINGS_DEFAULTS = { format: "std7", rulesetId: "newest", overtime: "none", rounds: 1, dice: 2, view: "handoff", seedMode: "new" };
  function defaultSetup() {
    return Object.assign({ v: 30, first: "coin", squad: "open", seed: E.makeSeed(), keptSeed: null }, SETTINGS_DEFAULTS, { players: { N: sidePlayer("N"), S: sidePlayer("S") } });
  }
  /** The set-up for a new game: what this device kept, over the defaults. A set-up kept before Brief 030 keeps its
      format, sides, names, moves first and view; its rule set and brain follow the newest and the default. */
  function loadSetup() {
    const d = defaultSetup(), k = Store.local("setup");
    if (k && typeof k === "object") {
      const keep = k.v === 30 ? k : { format: k.format, first: k.first, view: k.view };
      for (const key of Object.keys(d)) if (key !== "players" && key !== "seed" && keep[key] !== undefined && keep[key] !== null) d[key] = keep[key];
      if (k.v === 30 && k.keptSeed) d.keptSeed = k.keptSeed;
      for (const t of ["N", "S"]) {
        const p = k.players && k.players[t]; if (!p) continue;
        if (p.type === "human" || p.type === "bot") d.players[t].type = p.type;
        if (typeof p.name === "string") d.players[t].name = p.name;
        if (k.v === 30) { for (const f of ["brainId", "era", "region", "difficulty"]) if (p[f]) d.players[t][f] = p[f]; if (p.persona) d.players[t].persona = E.clone(p.persona); }
      }
    }
    if (!FORMATS.some((f) => f.id === d.format && !f.soon) && !(Squad.hasMounted(App.rulesets[rsIdOf(d)] || {}) && FORMATS.some((f) => f.id === d.format))) d.format = "std7";
    if (!Squad.isRule(d.squad) || (d.squad === "cavalry" && !Squad.cavalryFormat(formatOf(d.format).size))) d.squad = "open";
    d.seed = d.seedMode === "keep" && d.keptSeed ? d.keptSeed : E.makeSeed();
    return d;
  }
  const saveSetup = () => Store.local("setup", App.setup);
  /** Brief 071: a squad set for the bot (Mirror, Pick) lasts only as long as the format and squad rule it was made for.
      Every change to the set-up runs inside this: if either value is different afterwards, however it came to change,
      both sides' set squads go. The value already chosen, tapped again, changes nothing. */
  function changeSetup(change) {
    const key = () => (App.setup ? App.setup.format + "|" + (App.setup.squad || "open") : null), was = key();
    change();
    const s = App.setup;
    if (s && s.squad === "cavalry" && !Squad.cavalryFormat(formatOf(s.format).size)) s.squad = "open";   // Brief 071-2 (F071-1): however the format got to 5v5 or 7v7
    if (key() !== was) App.botPicks = {};
  }
  // ---------- The squads you keep (Brief 071-2) ----------
  /* One per format, squad rule and side ("std7:heavy:N"), on this device. Squads kept before Brief 071-2 ("std7:N") had
     no rule: they count as Open's. */
  const keptKey = (format, rule, t) => `${format}:${rule}:${t}`;
  function keptSquads() {
    const saved = Store.local("picks") || {}, out = {};
    for (const k in saved) { const m = /^([^:]+):([NS])$/.exec(k); if (!m) out[k] = saved[k]; else if (!saved[keptKey(m[1], "open", m[2])]) out[keptKey(m[1], "open", m[2])] = saved[k]; }
    return out;
  }
  /** A pick without its zero counts. */
  const tidyPick = (p) => ({ keeper: p.keeper || null, counts: Object.fromEntries(Object.entries(p.counts || {}).filter(([, n]) => n > 0)) });
  /** Keep `pick` under `key`; null forgets it. */
  function keepSquad(key, pick) {
    const all = keptSquads();
    if (pick) all[key] = tidyPick(pick); else delete all[key];
    Store.local("picks", all);
  }
  /** The squad kept for a side, if it can start on this rule set, format and squad rule; else null. */
  function keptSquad(rs, format, rule, t) {
    const p = keptSquads()[keptKey(format, rule, t)];
    if (!p || !p.counts || !!p.keeper !== !noKeeper(rs)) return null;
    const pick = tidyPick(p);
    return Squad.check(rs, formatOf(format).size, pick, rule).status === "blocked" ? null : pick;
  }

  /** The settings line's items: [key, text, value]. The value decides "different from your last game". */
  function settingsItems(s0) {
    const s = Object.assign({}, SETTINGS_DEFAULTS, s0);
    const fm = formatOf(s.format), rsId = rsIdOf(s), follow = !s.rulesetId || s.rulesetId === "newest";
    const out = [["rules", `Rules ${rsId}${follow ? " (newest)" : ""}`, rsId]];   // Brief 042: the format is on the New game screen itself
    for (const t of ["N", "S"]) {
      const p = s.players[t]; if (p.type !== "bot") continue;
      const id = brainIdOf(p);
      out.push(["brain" + t, `${sideName(t)}: ${shortBrain(App.brains[id] || { name: id })}${!p.brainId || p.brainId === "default" ? " (default)" : ""}`, id]);
    }
    out.push(["overtime", OVERTIME.find((x) => x[0] === s.overtime)[2], s.overtime]);
    out.push(["rounds", ROUNDS.find((x) => x[0] === s.rounds)[2], s.rounds]);
    out.push(["dice", `Dice: ${DICE.find((x) => x[0] === s.dice)[1]}`, s.dice]);
    out.push(["seedMode", s.seedMode === "keep" ? "Seed kept" : "New seed", s.seedMode]);
    if (s.players.N.type === "human" && s.players.S.type === "human") out.push(["view", `View: ${VIEWS3.find(([v]) => v === s.view) ? VIEWS3.find(([v]) => v === s.view)[1] : "Handoff"}`, s.view]);
    return out;
  }
  /** Nothing changes silently between games (the Editor, 27 Nov): an item that differs from the last game started on
      this device is bold. The seed is never bold. */
  function settingsLine(s) {
    const last = Store.local("lastGame") || null;
    let any = false;
    const parts = settingsItems(s).map(([k, text, val]) => {
      const bold = !!(last && Object.prototype.hasOwnProperty.call(last, k) && last[k] !== val);
      if (bold) any = true;
      return bold ? `<b>${esc(text)}</b>` : esc(text);
    });
    return { html: parts.join(" · "), any };
  }
  const rememberGame = (s) => { const o = {}; for (const [k, , v] of settingsItems(s)) o[k] = v; Store.local("lastGame", o); };

  const picker = (label, value, act, t, tag, cog) => `<div class="pk"><div class="pk-l"><span>${label}</span>${tag ? notBuilt : ""}</div>
    <div class="pk-row"><button type="button" class="pk-b" data-act="${act}" data-side="${t}" data-dir="-1" aria-label="Previous ${label.toLowerCase()}">${ic("back", 20)}</button>
    <div class="pk-v" aria-label="${label}: ${esc(value)}">${esc(value)}</div>
    ${cog ? `<button type="button" class="pk-b" data-act="persona-open" data-side="${t}" aria-label="${sideName(t)} personality settings">${ic("gear", 22)}</button>` : ""}
    <button type="button" class="pk-b" data-act="${act}" data-side="${t}" data-dir="1" aria-label="Next ${label.toLowerCase()}">${ic("fwd", 20)}</button></div></div>`;
  function renderSetup() {
    const s = App.setup, fm = formatOf(s.format);
    const side = (t) => {
      const p = s.players[t], col = teamColor(t), bot = p.type === "bot";
      return `<div class="blk side-blk" style="border-color:${col}"><div class="sb-head"><span class="blk-t" style="color:${col}">${sideName(t).toUpperCase()}</span>
          ${seg("player-" + t, [["human", ic("person", 16) + "Human"], ["bot", ic("bot", 16) + "Bot"]], p.type, "hb")}</div>
        ${bot ? "" : `<input class="inp nm-inp" data-setup="name-${t}" value="${esc(p.name || sideName(t))}" aria-label="${sideName(t)} name" maxlength="16">`}
        ${picker("ERA", p.era || "TEST", "pick-era", t)}${picker("REGION", p.region || "TEST", "pick-region", t)}
        ${bot ? picker("DIFFICULTY", p.difficulty || "TEST", "pick-difficulty", t, true) + picker("PERSONALITY", p.persona && p.persona.custom ? "CUSTOM" : "DEFAULT", "pick-persona", t, true, true) : ""}</div>`;
    };
    const firstHelp = s.first === "coin" ? "Tossed from the dice code." : `${sideName(s.first)} takes the first turn.`;
    const cavOk = Squad.cavalryFormat(fm.size);
    const sq = Squad.RULES.map((r) => [r.id, r.label, r.id === "cavalry" && !cavOk]);
    const line = settingsLine(s);
    // Brief 042 (the Editor, 12 Dec): the format decides the field, the turn limit, Command and Cavalry only, so it is
    // the first block on New game (moved from Game settings, unchanged).
    const rs = App.rulesets[rsIdOf(s)] || D.DEFAULT_RULESET, mounted = Squad.hasMounted(rs);
    const formatBlk = `<div class="blk"><div class="blk-t">FORMAT</div>${seg("format", FORMATS.map((f) => [f.id, sizeLabel(f), f.size >= 9 && !mounted]), s.format)}<span class="hint">${E.turnLimitFor(rs, fm.size)} turns per player.${mounted ? "" : " 9v9 and 13v13 come with Cavalry."}</span></div>`;
    paintView($("view-setup"), `<div class="scroll" style="display:flex;flex-direction:column"><div class="wrap" style="flex:1">
      ${backbar("New game")}
      ${formatBlk}
      ${side("N")}
      <div class="swaprow"><span class="hair"></span><span class="vs">VS</span><button type="button" class="swapbtn" data-act="swap-ends">${ic("swap", 18)}Swap ends</button><span class="hair"></span></div>
      ${side("S")}
      <div class="blk"><div class="blk-t">MOVES FIRST</div>${seg("first", [["N", "North"], ["S", "South"], ["coin", "Coin"]], s.first)}<span class="hint">${esc(firstHelp)}</span></div>
      <div class="blk"><div class="blk-t">SQUAD RULES</div>${seg("squad", sq, s.squad, "sqr")}<span class="hint">${esc(Squad.ruleOf(s.squad).help)}${cavOk ? "" : " Cavalry only needs 9v9 or 13v13."}</span></div>
      <div class="blk"><button type="button" class="gs-btn" data-act="go-settings"><span class="gs-main"><span class="gs-t">${ic("gear", 20)}GAME SETTINGS</span><span class="gs-line">${line.html}</span>${line.any ? `<span class="gs-key"><b>Bold</b>: different from your last game.</span>` : ""}</span>${ic("fwd", 18)}</button>
        <div class="seedrow"><span class="pk-l"><span>SEED</span></span><div class="seedbox num" id="setup-seed" aria-label="Game seed">${esc(s.seed)}</div>
        <button type="button" class="pk-b" data-act="seed-copy" aria-label="Copy seed">${ic("copy", 20)}</button>
        <button type="button" class="pk-b" data-act="seed-new" aria-label="New random seed">${ic("dice", 20)}</button></div></div>
    </div><div class="footer"><button class="btn" data-act="go" data-to="home" style="flex:1">Back</button><button class="btn primary" data-act="setup-next" style="flex:2">${s.squad === "random" || !(s.players.N.type === "human" || s.players.S.type === "human") ? "Start match" : "Next: Lineup"}</button></div></div>`);
  }
  function onSetupInput(e) {
    const t = e.target, s = App.setup, k = t.dataset.setup;
    if (!k) return;
    if (k === "rs") { changeSetup(() => { s.rulesetId = t.value; if (!Squad.hasMounted(App.rulesets[rsIdOf(s)]) && formatOf(s.format).soon) s.format = "std7"; }); saveSetup(); renderSettings(); return; }
    else if (k.startsWith("name-")) s.players[k.slice(5)].name = t.value;
    else if (k.startsWith("brain-")) { s.players[k.slice(6)].brainId = t.value; saveSetup(); renderSettings(); return; }
    saveSetup();
  }
  function onSeg(name, val) {
    const s = App.setup;
    if (name === "hsview") { if (App.match) { App.match.view = val; Store.saveLive(App.match); } renderMenu(); GGApp.render(); if (App.view === "prefs") renderPrefs(); return; }
    if (name === "animspeed") { Store.local("animSpeed", FXD.speedOf(val)); renderPrefs(); return; }   // Brief 039 §11.5: this phone only
    if (name === "hexsize") { Store.local("hexSize", val === "on"); renderPrefs(); return; }   // Brief 042: this phone only
    if (name === "first") s.first = val;
    else if (name === "squad") changeSetup(() => { s.squad = val; });
    else if (name === "format") changeSetup(() => { s.format = val; });   // Brief 042: on New game now
    else if (name.startsWith("player-")) {
      const t = name.slice(7), p = s.players[t];
      if (p.type !== val) { p.type = val; if (App.botPicks) delete App.botPicks[t]; }
    } else if (App.view === "settings") {
      if (name === "overtime") s.overtime = val;
      else if (name === "rounds") s.rounds = +val;
      else if (name === "dice") s.dice = +val;
      else if (name === "view") s.view = val;
      else if (name === "seedmode") { s.seedMode = val; s.keptSeed = val === "keep" ? s.seed : null; }
      saveSetup(); renderSettings(); return;
    }
    saveSetup();
    renderSetup();
  }
  /** Swap ends: everything set on the two sides changes ends (type, name, era, region, bot settings, lineups). A name
      that is just its end's name ("North") stays with the end. */
  function swapEnds() {
    const s = App.setup, n = s.players.N, so = s.players.S;
    const fix = (p, from, to) => { if (!p.name || p.name === sideName(from)) p.name = sideName(to); return p; };
    s.players = { N: fix(so, "S", "N"), S: fix(n, "N", "S") };
    if (App.botPicks) App.botPicks = { N: App.botPicks.S, S: App.botPicks.N };
    const saved = keptSquads(), out = {};
    for (const k in saved) { const m = /^(.*):([NS])$/.exec(k); if (m) out[m[1] + ":" + (m[2] === "N" ? "S" : "N")] = saved[k]; else out[k] = saved[k]; }
    Store.local("picks", out);
    saveSetup(); renderSetup();
  }
  /** Next: Lineup (Start match under Random, or with no human side). */
  function setupNext() {
    const s = App.setup;
    if (!s.seed) s.seed = E.makeSeed();
    App.rematch = null;
    const humans = ["N", "S"].filter((t) => s.players[t].type === "human");
    if (s.squad === "random" || !humans.length) { startMatch(); return; }
    App.picks = {}; App.lineupKept = {}; App.lineupOpened = {};
    const rs = App.rulesets[rsIdOf(s)], size = formatOf(s.format).size;
    for (const t of humans) {
      const kept = keptSquad(rs, s.format, s.squad, t);
      App.picks[t] = kept || WT.squadCounts(rs, size, s.squad, s.seed, t, App.brains[BR.DEFAULT_OPPONENT]);
      App.lineupKept[t] = !!kept;
      App.lineupOpened[t] = { pick: E.clone(App.picks[t]), kept: keptSquads()[keptKey(s.format, s.squad, t)] || null };   // Brief 071-2: what keepEdit compares with
    }
    App.lineupQueue = humans; App.lineupMode = "human";
    GGApp.openLineup(humans[0]);
  }

  // ---------- Game settings (Brief 030 §2) ----------
  function renderSettings() {
    const s = App.setup, rs = App.rulesets[rsIdOf(s)] || D.DEFAULT_RULESET, fm = formatOf(s.format);
    const lab = (t, tag) => `<div class="pk-l set-l"><span>${t}</span>${tag ? notBuilt : ""}</div>`;
    const rsOpts = `<option value="newest" ${!s.rulesetId || s.rulesetId === "newest" ? "selected" : ""}>Newest (Rules ${esc(newestId())})</option>` + Object.values(App.rulesets).filter((r) => !r.candidate).sort((a, b) => a.name.localeCompare(b.name)).map((r) => `<option value="${esc(r.id)}" ${r.id === s.rulesetId ? "selected" : ""}>${esc(r.name)}</option>`).join("");
    const brainOpts = (sel) => `<option value="default" ${!sel || sel === "default" ? "selected" : ""}>Default (${esc(App.brains[BR.DEFAULT_OPPONENT] ? App.brains[BR.DEFAULT_OPPONENT].name : BR.DEFAULT_OPPONENT)})</option>` + Object.values(App.brains).sort((a, b) => a.name.localeCompare(b.name)).map((b) => `<option value="${esc(b.id)}" ${b.id === sel ? "selected" : ""}>${esc(b.name)}</option>`).join("");
    const bots = ["N", "S"].filter((t) => s.players[t].type === "bot"), both = !bots.length;
    paintView($("view-settings"), `<div class="scroll" style="display:flex;flex-direction:column"><div class="wrap" style="flex:1">
      ${backbar("Game settings", "setup").replace('aria-label="Back"', 'aria-label="Back to New game"')}
      <p class="note">Kept for your next game. Format, sides, moves first and squad rules are on the New game screen.</p>
      <div class="blk"><div class="grp-t">MATCH</div>
        <div class="field"><label class="set-l" for="setup-rs">Rule set</label><select class="inp" id="setup-rs" data-setup="rs">${rsOpts}</select><span class="hint">${E.turnLimitFor(rs, fm.size)} turns per player at ${esc(sizeLabel(fm))}.</span></div>
        <div class="field">${lab("Overtime", true)}${seg("overtime", OVERTIME.map(([v, l]) => [v, l]), s.overtime)}<span class="hint">${s.overtime === "none" ? "A level game is settled by the turn-limit order (Game Laws 2.7)." : "Not built yet: a level game is settled by the turn-limit order."}</span></div>
        <div class="field">${lab("Rounds", true)}${seg("rounds", ROUNDS.map(([v, l]) => [v, l]), s.rounds)}<span class="hint">${s.rounds === 1 ? "One game." : "Not built yet: one game is played."}</span></div></div>
      ${bots.length ? `<div class="blk"><div class="grp-t">BOT</div>${bots.map((t) => `<div class="field"><label class="set-l" for="brain-${t}">${sideName(t)} brain</label><select class="inp" id="brain-${t}" data-setup="brain-${t}">${brainOpts(s.players[t].brainId)}</select></div>`).join("")}<span class="hint">Difficulty and personality are on the New game screen.</span></div>` : ""}
      <div class="blk"><div class="grp-t">PLAY</div><div class="field">${lab("Dice", true)}${seg("dice", DICE.map(([v, l]) => [v, l]), s.dice)}<span class="hint">Two is today's game. Zero and One: meanings to come.</span></div></div>
      <div class="blk"><div class="grp-t">HOT SEAT</div>${viewField("view", s.view, !both).replace('<span class="lab">', '<span class="lab set-l">')}</div>
      <div class="blk"><div class="grp-t">SEED</div><div class="field">${lab("Each game")}${seg("seedmode", [["new", "New seed"], ["keep", "Keep this seed"]], s.seedMode)}<span class="hint">New seed: new rolls, coin toss and bot choices every game. The seed itself is shown and copied on the New game screen.</span></div></div>
    </div><div class="footer"><button class="btn" data-act="settings-reset" style="flex:1">Reset</button><button class="btn primary" data-act="go" data-to="setup" style="flex:2">Done</button></div></div>`);
  }

  // ---------- Settings, in a match (Brief 039 §11.4) ----------
  /** How the game looks on this phone: the animation speed (kept on this phone, in no match, link or record) and, in a
      hot-seat match only, the match's Hot-seat view (moved here from the menu, unchanged). */
  function renderPrefs() {
    const sp = animSpeed(), S = FXD.SPEEDS, hs = !!App.match && bothHuman();
    const tail = " During the bot\u2019s turn, Skip jumps to the end of its turn; a tap jumps to the end of the attack playing.";
    paintView($("view-prefs"), `<div class="scroll" style="display:flex;flex-direction:column"><div class="wrap" style="flex:1">
      ${backbar("Settings", "play").replace('aria-label="Back"', 'aria-label="Back to the match"')}
      <p class="note">How the game looks on this phone. Nothing here changes the rules.</p>
      <div class="blk"><div class="grp-t">ANIMATIONS</div><div class="field"><span class="lab set-l">Animation speed</span>${seg("animspeed", Object.keys(S).map((k) => [k, S[k].label]), sp)}<span class="hint">${esc(S[sp].hint + tail)}</span></div></div>
      ${hs ? `<div class="blk"><div class="grp-t">HOT SEAT</div>${viewField("hsview", App.match.view || "handoff").replace('<span class="lab">', '<span class="lab set-l">')}</div>` : ""}
      <div class="blk"><div class="grp-t">FIELD</div><div class="field"><span class="lab set-l">Hex size</span>${seg("hexsize", [["off", "Off"], ["on", "On"]], hexPillOn() ? "on" : "off")}<span class="hint">Shows the hex size on the field as you zoom.</span></div></div>
    </div><div class="footer"><button class="btn primary" data-act="go" data-to="play" style="flex:1">Done</button></div></div>`);
  }

  // ---------- Personality sheet and the discard prompt (Brief 030 §3; display only) ----------
  function renderPersona() {
    const el = $("psheet"), dim = $("pscrim"), t = App.personaSide;
    if (!t || App.view !== "setup") { el.hidden = true; dim.hidden = true; return; }
    const p = App.setup.players[t], v = (p.persona && p.persona.custom) || {}, col = teamColor(t);
    el.innerHTML = `<div class="handle"></div><div class="ps-head"><h2 style="color:${col}">${sideName(t).toUpperCase()} PERSONALITY</h2>${p.persona && p.persona.custom ? `<span class="ps-badge" style="color:${col};background:color-mix(in srgb, ${col} 10%, transparent)">CUSTOM</span>` : ""}</div>
      <p class="hint">0 to 100; 50 is the brain as it is. Drag or type. Any change makes it Custom.</p>
      ${PERSONALITY.map(([k, name]) => { const x = v[k] !== undefined ? v[k] : 50; return `<div class="ps-row"><label for="ps-${k}">${name}</label><div class="ps-ctl"><input type="range" id="ps-${k}" min="0" max="100" step="1" value="${x}" data-persona="${k}" style="accent-color:${col}"><input class="ps-num num" type="text" inputmode="numeric" value="${x}" data-persona-num="${k}" aria-label="${name}"></div></div>`; }).join("")}
      <p class="hint">Not built yet: the bot plays as Default whatever these say.</p>
      <div class="ps-btns"><button class="btn" data-act="persona-default">Back to Default</button><button class="btn primary" data-act="persona-done">Done</button></div>`;
    el.hidden = false; dim.hidden = false;
  }
  function onPersonaInput(e) {
    const t = App.personaSide; if (!t) return;
    const p = App.setup.players[t], k = e.target.dataset.persona || e.target.dataset.personaNum;
    if (!k) return;
    const num = !!e.target.dataset.personaNum;
    let x = Math.round(+e.target.value);
    if (num && e.type === "input") { if (e.target.value.trim() === "" || isNaN(x) || x < 0 || x > 100) return; }   // a value outside 0 to 100 is clamped on leaving the box
    x = isNaN(x) ? 50 : Math.max(0, Math.min(100, x));
    const was = !!(p.persona && p.persona.custom);
    p.persona = p.persona || { preset: "default", custom: null };
    if (!p.persona.custom) { p.persona.custom = {}; for (const [kk] of PERSONALITY) p.persona.custom[kk] = 50; }
    p.persona.custom[k] = x;
    saveSetup();
    const other = $("psheet").querySelector(num ? `[data-persona="${k}"]` : `[data-persona-num="${k}"]`); if (other) other.value = x;
    if (num && e.type === "change") e.target.value = x;
    if (!was) { renderPersona(); renderSetup(); const f = $("psheet").querySelector(num ? `[data-persona-num="${k}"]` : `[data-persona="${k}"]`); if (f) f.focus(); }
  }
  async function stepPersona(t) {
    const p = App.setup.players[t];
    if (p.persona && p.persona.custom) {
      const v = await dialog(`<h2>DISCARD CUSTOM PERSONALITY?</h2><p class="note">${sideName(t)} goes to the next preset. Your slider settings are lost.</p><div class="dlg-row"><button class="btn" data-dlg="keep">Keep custom</button><button class="btn primary" data-dlg="discard">Discard</button></div>`);
      if (v !== "discard") return;
      p.persona = { preset: "default", custom: null }; saveSetup(); renderSetup(); return;
    }
    toast("DEFAULT is the only preset for now.");
  }

  Object.assign(GGApp, { liveSummary, buildNote, renderHome, rsIdOf, brainIdOf, sizeLabel, SETTINGS_DEFAULTS, defaultSetup,
    loadSetup, saveSetup, changeSetup, keptKey, keepSquad, tidyPick, settingsItems, rememberGame, renderSetup, onSetupInput, onSeg, swapEnds, setupNext,
    renderSettings, renderPrefs, renderPersona, onPersonaInput, stepPersona });
})();
