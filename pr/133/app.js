/* Flagfall Arena — board app: screens, drawing, taps, data sheets and storage.
   Rules live in engine.js, numbers in the rule set (data.js / saved sets), looks in skin.js, the bot in bot.js + brain.js.
   Screens: Home → New game (Game settings behind it) → Lineup (one per human side) → Play (Brief 030). Data screens:
   Unit data, Rules, Opponent, Matches. */
(function () {
  "use strict";
  const E = window.GGEngine, D = window.GGData, SK = window.GGSkin, Bot = window.GGBot, BR = window.GGBrain, Squad = window.GGSquad;
  const V = window.GGVersion || { game: null, build: null, preview: null };   // game version and build number: board/version.js is the only source
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const FXD = window.GGFx;   // Brief 039: the attack overlay's drawing and beats (fx.js)
  const UI = window.GGUi;   // UI v2 wording and preview logic (Brief 009); its say() turns engine text into what the player reads
  const say = UI.say;
  const sideName = (t) => (t === "N" ? "North" : "South");
  const fmt = E.fmt;
  const EPS = 1e-9;
  const LIGHT = { N: "#8fd0b4", S: "#f0a48f" };

  // ---------- Skin ----------
  (function applySkin() {
    const root = document.documentElement.style;
    for (const k in SK.colors) root.setProperty("--" + k, SK.colors[k]);
    root.setProperty("--display", SK.fonts.display);
    root.setProperty("--body", SK.fonts.body);
    root.setProperty("--num", SK.fonts.num);
  })();

  // ---------- Line icons (24×24, stroked) ----------
  const P = {
    attack: '<path d="M14.5 4.5 19.5 4l-.5 5L9 19l-4-4z"/><path d="M6.5 13.5l4 4"/><path d="M4 20l2.5-2.5"/>',
    reach: '<path d="M4 20 17 7"/><path d="M15 4.5 20 4l-.5 5-3.5-1z"/><path d="M6 15.5l2.5 2.5"/>',
    brace: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
    special: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
    undo: '<path d="M9 13.5 4.5 9 9 4.5"/><path d="M4.5 9H14a6 6 0 0 1 0 12h-3"/>',
    endunit: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.6"/>',
    endturn: '<path d="M5.5 5v14l9.5-7z"/><path d="M18.5 5v14"/>',
    flag: '<path d="M6 21V4"/><path d="M6 4h11l-2.5 4L17 12H6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    grid: '<path d="M7 4l-3 5 3 5h6l3-5-3-5z"/><path d="M13 14l3 5h4"/>',
    hourglass: '<path d="M7 3h10"/><path d="M7 21h10"/><path d="M8 3c0 4.5 8 5 8 9s-8 4.5-8 9"/><path d="M16 3c0 4.5-8 5-8 9s8 4.5 8 9"/>',
    hex: '<path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3z"/>',
    move: '<path d="M5 12h12"/><path d="M13 7l5 5-5 5"/>',
    zone: '<path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3z" stroke-dasharray="3 2.4"/><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/>',
    reload: '<path d="M19 12a7 7 0 1 1-2.05-4.95"/><path d="M19 4v4h-4"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9"/><path d="M14.5 9.5c-.5-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.1-.6-2.6-1.6"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4"/><circle cx="9.5" cy="13.5" r="1.2" fill="currentColor"/><circle cx="14.5" cy="13.5" r="1.2" fill="currentColor"/>',
    play: '<path d="M7 5v14l11-7z"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    table: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16"/><path d="M10 10v9"/>',
    fill: '<path d="M7 3.5 10.5 5.5v4L7 11.5 3.5 9.5v-4z"/><path d="M17 3.5 20.5 5.5v4L17 11.5 13.5 9.5v-4z"/><path d="M12 12.5 15.5 14.5v4L12 20.5 8.5 18.5v-4z" fill="currentColor"/>',
    list: '<path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>',
    // UI v2 (Brief 009)
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    lowflag: '<path d="M6 21V4"/><path d="M6 12h11l-2.5 4L17 20H6"/><path d="M3 21h6"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
    maul: '<path d="M19.5 19.5 11.5 11.5"/><path d="M7.8 2.9l5.3 5.3-4.9 4.9-5.3-5.3z"/><path d="M6.3 4.4l5.3 5.3"/>',
    support: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9" r="2.4"/><path d="M16 14.3c2.3.1 4.1 1.6 4.6 4.2"/>',
    evade: '<path d="M14 12H3.5"/><path d="M7.5 8l-4 4 4 4"/><path d="M18 6.5v2"/><path d="M18 15.5v2"/><path d="M21.5 12h-2"/><path d="M20.5 8.5l-1.2 1.2"/><path d="M20.5 15.5l-1.2-1.2"/>',
    armor: '<path d="M8.5 4h7l3.5 3-2 3.2V20H7V10.2L5 7z"/><path d="M10 4c.3 2.2 3.7 2.2 4 0"/><path d="M7 14h10"/>',
    dodge: '<path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3z" stroke-dasharray="3 2.6"/>',
    parry: '<path d="M4 20 18 6"/><path d="M15 4h5v5"/><path d="M6 15l3 3"/><path d="M20 20 6 6"/><path d="M9 4H4v5"/><path d="M18 15l-3 3"/>',
    arrow: '<path d="M5 12h12"/><path d="M13 7l5 5-5 5"/>',
    // Approved UI v3 (Brief 017)
    mark: '<path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3z"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><path d="M12 6.5v2.8"/><path d="M10.8 8.2 12 9.4l1.2-1.2"/><path d="M12 17.5v-2.8"/><path d="M10.8 15.8 12 14.6l1.2 1.2"/><path d="M6.8 12h2.6"/><path d="M8.3 10.8 9.5 12l-1.2 1.2"/><path d="M17.2 12h-2.6"/><path d="M15.7 10.8 14.5 12l1.2 1.2"/>',
    setspear: '<path d="M4.5 20.5 16 9"/><path d="M14.2 6.2 19.8 4.2l-2 5.6-2.4.2-1.4-1.4z"/><path d="M3 20.5h8"/><path d="M8.5 16.5l2 2"/>'
  };
  // Brief 030: the New game and Lineup screens
  P.heart = '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.2 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>';
  P.target = '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>';
  P.lock = '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
  P.gear = '<circle cx="12" cy="12" r="3"/><path d="M12 2.5l1.6 2.6 3-.8.8 3 2.6 1.6-1.3 2.7 1.3 2.7-2.6 1.6-.8 3-3-.8L12 21.5l-1.6-2.6-3 .8-.8-3-2.6-1.6 1.3-2.7L4 9.6 6.6 8l.8-3 3 .8z"/>';
  P.swap = '<path d="M8 19V5"/><path d="M4.5 8.5 8 5l3.5 3.5"/><path d="M16 5v14"/><path d="M12.5 15.5 16 19l3.5-3.5"/>';
  P.fwd = '<path d="M9 5l7 7-7 7"/>';
  P.sliders = FXD.ICONS.placeholderSliders; P.skip = FXD.ICONS.placeholderSkip;   // Brief 039 §11: placeholders, easy to replace
  P.sword = P.attack; P.spear = P.reach; P.shield = P.brace;
  function ic(name, size, color, extra, sw) {
    return `<svg width="${size || 22}" height="${size || 22}" viewBox="0 0 24 24" fill="none" stroke="${color || "currentColor"}" stroke-width="${sw || 1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra || ""}>${P[name]}</svg>`;
  }

  /** Brief 017 §9: "Pick one of your own units", just above the unit panel, gone after 2 seconds or on the next tap. */
  function pickNote() {
    const t = $("picknote"); if (!t) return;
    t.textContent = "Pick one of your own units"; t.hidden = false;
    clearTimeout(pickNote._t); pickNote._t = setTimeout(() => (t.hidden = true), 2000);
  }

  // ---------- Storage: the artifact's database, with this browser as a fallback ----------
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 3500);
  }
  const Store = {
    db: null, mode: "local", chains: {},
    async init() {
      try {
        if (window.claude && typeof window.claude.use === "function") {
          const db = await Promise.race([window.claude.use("db"), new Promise((r) => setTimeout(() => r(null), 10000))]);
          if (db) { this.db = db; this.mode = "db"; }
        }
      } catch (e) { this.db = null; }
    },
    local(key, val) {
      try {
        if (val === undefined) { const s = localStorage.getItem("gg." + key); return s ? JSON.parse(s) : null; }
        localStorage.setItem("gg." + key, JSON.stringify(val));
      } catch (e) { return null; }
    },
    write(path, data) {
      if (!this.db) return Promise.resolve();
      const prev = this.chains[path] || Promise.resolve();
      const next = prev.catch(() => {}).then(() => this.db.doc(path).set(data)).catch((e) => {
        toast(e && e.code === "quota_exceeded" ? "Storage is full; delete old matches." : "Could not save (" + ((e && e.code) || "error") + "). Your last action is kept on this device.");
        throw e;
      });
      this.chains[path] = next;
      return next;
    },
    async rulesets() {
      const out = {};
      if (this.db) {
        try { const q = await this.db.collection("rulesets").get(); q.docs.forEach((d) => { const v = d.data(); if (v && v.ruleset) out[d.id] = v.ruleset; }); } catch (e) { /* fall through */ }
      }
      const loc = this.local("rulesets") || {};
      for (const id in loc) if (!out[id]) out[id] = loc[id];
      return out;
    },
    saveRuleset(rs) {
      const loc = this.local("rulesets") || {}; loc[rs.id] = rs; this.local("rulesets", loc);
      return this.write("rulesets/" + rs.id, { name: rs.name, updated: new Date().toISOString(), ruleset: rs });
    },
    deleteRuleset(id) {
      const loc = this.local("rulesets") || {}; delete loc[id]; this.local("rulesets", loc);
      return this.db ? this.db.doc("rulesets/" + id).delete() : Promise.resolve();
    },
    async sets(coll) {
      const out = {};
      if (this.db) {
        try { const q = await this.db.collection(coll).get(); q.docs.forEach((d) => { const v = d.data(); if (v && v.item) out[d.id] = v.item; }); } catch (e) { /* fall through */ }
      }
      const loc = this.local(coll) || {};
      for (const id in loc) if (!out[id]) out[id] = loc[id];
      return out;
    },
    saveSet(coll, item) {
      const loc = this.local(coll) || {}; loc[item.id] = item; this.local(coll, loc);
      return this.write(coll + "/" + item.id, { name: item.name, updated: new Date().toISOString(), item });
    },
    deleteSet(coll, id) {
      const loc = this.local(coll) || {}; delete loc[id]; this.local(coll, loc);
      return this.db ? this.db.doc(coll + "/" + id).delete() : Promise.resolve();
    },
    async live() {
      let rec = null;
      if (this.db) { try { const d = await this.db.doc("live/current").get(); if (d.exists) rec = d.data().match; } catch (e) { /* ignore */ } }
      const loc = this.local("live");
      if (loc && (!rec || (loc.updated || "") > (rec.updated || ""))) rec = loc;
      // Records read from the board's database come back frozen; play needs its own editable copy.
      return rec ? JSON.parse(JSON.stringify(rec)) : rec;
    },
    saveLive(match) {
      if (match.watch) return Promise.resolve();   // a watched sim game (Brief 008) never replaces your own live match
      if (match === App.match && App.st && App.st.phase === "over") return Promise.resolve();   // Brief 029: a finished match is never the live one
      match.updated = new Date().toISOString();
      this.local("live", match);
      return this.write("live/current", { match }).catch(() => {});
    },
    /** Brief 029: a match that ends is no longer the live match, on this device and in the database. */
    clearLive() {
      App.live = null;
      this.local("live", null);
      return this.write("live/current", { match: null }).catch(() => {});
    },
    summary(match, st, how, winner) {
      return { id: match.id, started: match.started, finished: new Date().toISOString(), ruleset: match.rs.name, game: match.game || null, build: match.build || null, format: match.opts.format || null,
        names: match.opts.names, winner, how, turn: st.turn, seed: match.opts.seed || null, squad: match.opts.squadRule || "open",
        pull: { N: st.pole.S, S: st.pole.N }, lost: { N: E.beingsLost(st, "N"), S: E.beingsLost(st, "S") } };
    },
    saveFinished(match, st) {
      if (match.watch) return Promise.resolve();
      const s = this.summary(match, st, st.result.how, st.result.winner);
      const loc = this.local("matches") || {}; loc[match.id] = s; this.local("matches", loc);
      this.local("record." + match.id, match);   // the full match, for Copy on the Matches screen (Build 3 on)
      return this.write("matches/" + match.id, Object.assign({}, s, { match })).catch(() => {});
    },
    saveAbandoned(match, st) {
      const s = this.summary(match, st, "abandoned", null);
      const loc = this.local("matches") || {}; loc[match.id] = s; this.local("matches", loc);
      this.local("record." + match.id, match);
      return this.write("matches/" + match.id, Object.assign({}, s, { match })).catch(() => {});
    },
    /** The full saved match for a finished match, or null (device-only matches finished before Build 3 kept no moves). */
    async record(id) {
      if (this.db) { try { const d = await this.db.doc("matches/" + id).get(); if (d.exists && d.data().match) return JSON.parse(JSON.stringify(d.data().match)); } catch (e) { /* fall through */ } }
      return this.local("record." + id);
    },
    async matches() {
      let list = [];
      if (this.db) { try { const q = await this.db.collection("matches").get(); list = q.docs.map((d) => { const v = Object.assign({}, d.data()); delete v.match; return v; }); } catch (e) { /* ignore */ } }
      const loc = Object.values(this.local("matches") || {});
      for (const m of loc) if (!list.some((x) => x.id === m.id)) list.push(m);
      return list.sort((a, b) => (b.finished || "").localeCompare(a.finished || ""));
    }
  };

  // ---------- Formats ----------
  // The formats and the bot's lineups live in watch.js (Brief 008), so a simulated game and the board set up a match the same way.
  const WT = window.GGWatch;
  const FORMATS = WT.FORMATS;
  const formatOf = WT.formatOf;
  const noKeeper = (rs) => !!(rs.switches && rs.switches.noKeeper);
  const balancedCounts = WT.balancedCounts;
  /** Lineup in the engine's form: FK first, then each card; repeats get a number (HM, HM2). */
  const toLineup = WT.toLineup;
  const beingsOf = (rs, pick) => (noKeeper(rs) || !pick.keeper ? 0 : rs.cards[pick.keeper] ? rs.cards[pick.keeper].beings : 1) + Object.keys(pick.counts).reduce((s, c) => s + (pick.counts[c] || 0) * (rs.cards[c] ? rs.cards[c].beings : 1), 0);

  // ---------- App state ----------
  const App = {
    view: "home", rulesets: {}, editId: null, edit: null, dirty: false,
    match: null, st: null, live: null,
    brains: {}, brainId: null, brainEdit: null, brainDirty: false, bot: { timer: null, count: 0, turnKey: "" },
    setup: null, lineupSide: null, picks: {},
    ui: {}, matches: [], fresh: false
  };
  function resetUi() {
    App.ui = { sel: null, ghost: null, armed: null, sheet: null, confirmEnd: false, placements: {}, deploySel: null, cover: null, error: null, botReason: "", drag: null };
  }
  resetUi();
  /* Brief 039: the actions playing on the field. plays: { t0, dur, uids, play } still on screen; last: the last action
     applied (for when the bot's next may start); skip: the bot turn that Skip is playing out with no animation. */
  const Anim = { plays: [], last: null, raf: 0, skip: null, log: [] };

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
    const st = E.newMatch(m.rs, m.opts);
    for (const a of m.actions) {
      const r = E.act(st, a, () => a.die);
      if (!r.ok) { console.error("Replay failed at", a, r.error); break; }
    }
    App.st = st;
    Anim.plays = []; Anim.last = null;   // Brief 039: another state: nothing from the old one keeps playing
  }
  function deployTeam() {
    const st = App.st;
    if (!st || st.phase !== "deploy") return null;
    return [st.first, E.foeOf(st.first)].find((t) => !st.deployed[t]) || null;
  }
  function nextUnplaced(team) {
    const u = App.st.units.find((x) => x.team === team && !App.ui.placements[x.uid]);
    return u ? u.uid : null;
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
      App.ui.placements = {}; App.ui.deploySel = nextUnplaced(t);
      App.ui.cover = bothHuman() ? { kind: "deploy", team: t } : null;
      App.ui.deployView = t;   // drawn by render(): the deploying side's half, phone and desktop alike
    } else {
      App.ui.cover = bothHuman() ? { kind: "start" } : null;
      App.ui.scrollTo = fld().NCOL > 9 ? ownHalf(viewer()) : fld().centre;   // Brief 012 (decision D): 9v9 and 13v13 open on your own half
      App.ui.zoom = null;   // play starts at the default view
    }
  }
  /** Start a match from the New game set-up. Every lineup passes the squad check first (Game Laws 2.2, 2.16): an
      illegal lineup never starts, from any path. Returns false (and says why) if one is refused. */
  function startMatch() {
    const s = App.setup, rsId = rsIdOf(s), rs = App.rulesets[rsId] || D.DEFAULT_RULESET, fm = formatOf(s.format), rule = Squad.isRule(s.squad) ? s.squad : "open";
    const players = {}, brains = {}, names = {}, lineups = {}, mix = {};
    for (const t of ["N", "S"]) {
      const p = s.players[t];
      let pick;
      if (p.type === "bot") {
        const b = App.brains[brainIdOf(p)] || BR.DEFAULT_BRAINS.standard;
        mix[t] = rule === "open" ? (p.mix || "open") : rule;   // the squad rule replaces the old mix (Brief 030 §6); kept so a rematch can draw again
        players[t] = { type: "bot", brainId: b.id }; brains[t] = E.clone(b); names[t] = p.name && p.name !== sideName(t) ? p.name : sideName(t);
        pick = App.botPicks && App.botPicks[t] ? App.botPicks[t] : WT.squadCounts(rs, fm.size, mix[t], s.seed, t, b);
      } else {
        players[t] = { type: "human" }; names[t] = (p.name || "").trim() || sideName(t);
        if (rule === "random") { mix[t] = "random"; pick = WT.squadCounts(rs, fm.size, "random", s.seed, t, null); }
        else pick = App.picks[t];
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
    if (s.players) rememberGame(s);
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
  function rematchGo() {
    const c = App.ui.sheet, m = App.match;
    if (!c || c.kind !== "rematch" || !m) return;
    const from = (t) => (c.sides ? t : E.foeOf(t));
    const humans = ["N", "S"].filter((t) => !(m.opts.players && m.opts.players[from(t)] && m.opts.players[from(t)].type === "bot"));   // the ends they will play
    if (c.lineups || !humans.length || m.opts.squadRule === "random") { startRematch(c); return; }   // Random: both lineups drawn again
    App.rematch = { from: m, c: E.clone(c), rs: m.rs, format: m.opts.format };
    App.picks = {};
    for (const t of humans) App.picks[t] = fromLineup(m.rs, m.opts.lineups[from(t)]);
    App.lineupQueue = humans; App.lineupMode = "human"; App.lineupKept = {};
    openLineup(humans[0]);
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

  // ---------- Bot turns ----------
  /* Brief 034: the bot thinks in a Web Worker (botworker.js), so the screen keeps drawing while it does. The worker
     keeps its own copy of the match and the bot's plan, and draws the same dice (see botworker.js). Every question
     carries a ticket: the answer is played only if the match, its state object, its action count, its dice count and
     the side to move are still the ones asked about. If the worker can't start (a page opened straight from a folder,
     in some browsers) or fails, the bot thinks on the screen's thread as before, for the rest of that match. */
  const Think = { url: "botworker.js", worker: null, st: null, seq: 0, pending: null, ready: null, brokenFor: null, spinMs: 0, used: { worker: 0, direct: 0 }, ms: [] };
  function thinkWorker() {
    if (Think.worker) return Think.worker;
    try {
      if (typeof Worker === "undefined") throw new Error("No Web Worker here");
      const w = new Worker(Think.url);
      w.onmessage = (e) => { if (Think.worker === w) onThought(e); };   // a stopped worker's last words count for nothing
      w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); if (Think.worker === w) thinkFail(e && (e.message || e.type)); };
      w.onmessageerror = () => { if (Think.worker === w) thinkFail("message error"); };
      Think.worker = w; Think.st = null;
      return w;
    } catch (e) { thinkFail(e && e.message); return null; }
  }
  function stopWorker() {
    if (Think.worker) { try { Think.worker.terminate(); } catch (e) { /* gone */ } }
    Think.worker = null; Think.st = null; Think.pending = null; Think.ready = null;
  }
  /** The worker couldn't start or died: think on the screen's thread for the rest of this match. */
  function thinkFail(why) {
    const t = Think.pending;
    if (why) console.error("Bot worker:", why);
    stopWorker();
    Think.brokenFor = App.match ? App.match.id : null;
    if (t && ticketLive(t)) { if (canLand()) holdOrLand(t, chooseDirect(t.st, brainOf(t.team)), null); else render(); }
  }
  function chooseDirect(st, B) {
    const t0 = performance.now();
    let c;
    try { c = Bot.chooseAction(st, B, rand); } catch (e) { console.error(e); c = { action: { type: "end" }, reason: "Hit an error; ends its turn" }; }
    Think.used.direct++; Think.ms.push({ path: "direct", ms: performance.now() - t0 });
    return c;
  }
  /** Still the question that was asked: same match, same state object, nothing played and no dice drawn since. */
  function ticketLive(t) {
    const m = App.match, st = App.st;
    return !!(t && m && st && m.id === t.id && st === t.st && st.actions.length === t.n && (m.draws || 0) === t.draws && st.phase === "play" && st.toMove === t.team && isBot(t.team));
  }
  const canLand = () => App.view === "play" && !App.ui.cover;
  function onThought(ev) {
    const d = ev.data || {}, t = Think.pending;
    if (!t || d.seq !== t.seq) return;   // an answer nobody is waiting for any more
    Think.pending = null;
    if (typeof d.ms === "number") Think.ms.push({ path: "worker", ms: performance.now() - t.at, think: d.ms });
    if (!ticketLive(t)) { Think.st = null; updateTurnLine(); return; }   // stale: thrown away
    let c = d.c;
    if (d.error) { console.error("Bot:", d.error); Think.st = null; c = { action: { type: "end" }, reason: "Hit an error; ends its turn" }; }
    Think.used.worker++;
    if (canLand()) holdOrLand(t, c, d.used);
    else Think.ready = { t, c, used: d.used };   // kept until the match is on screen again
  }
  function botTick() {
    const st = App.st;
    if (Think.pending && !ticketLive(Think.pending)) stopWorker();   // the match was left or changed: no old answer lands
    if (Think.ready && !ticketLive(Think.ready.t)) Think.ready = null;
    if (App.view !== "play" || !st || st.phase !== "play" || !isBot(st.toMove) || App.bot.timer || App.ui.cover || Think.pending) return;
    if (Think.ready) { const r = Think.ready; Think.ready = null; holdOrLand(r.t, r.c, r.used); return; }
    const B = brainOf(st.toMove);
    App.bot.timer = setTimeout(() => {
      App.bot.timer = null;
      if (App.view !== "play" || App.st !== st || st.phase !== "play" || !isBot(st.toMove)) { if (App.view === "play") botTick(); return; }   // the match changed during the pause: look again
      const t = { seq: ++Think.seq, id: App.match.id, st, n: st.actions.length, draws: App.match.draws || 0, team: st.toMove, at: performance.now() };
      const w = Think.brokenFor === App.match.id ? null : thinkWorker();
      if (!w) { holdOrLand(t, chooseDirect(st, B), null); return; }
      const snap = Think.st !== st ? st : null;
      Think.st = st; Think.pending = t;
      try {
        w.postMessage({ type: "choose", seq: t.seq, snap, actions: st.actions, brain: B, seed: App.match.opts.seed || null, draws: t.draws, spinMs: Think.spinMs || 0 });
      } catch (e) { thinkFail(e && e.message); return; }
      setTimeout(updateTurnLine, SHIMMER_AFTER_MS + 20);
    }, App.noAnim ? Math.max(0, +B.settings.pauseMs || 0) : 0);   // Brief 039: it thinks at once; the pause now holds the landing (holdOrLand)
  }
  /** Brief 039 §11.1: land the bot's decided action when the screen allows: not before the speed's start time after
      the last action, and not while an action sharing a unit is still playing. The screen only waits; it never changes
      what the bot chose, its pause setting or the dice. */
  function holdOrLand(t, c, used) {
    const wait = App.noAnim ? 0 : botLandAt(t.st, c.action) - performance.now();
    if (wait <= 0) { landBot(t, c, used); return; }
    Think.ready = { t, c, used };
    clearTimeout(App.bot.timer);
    App.bot.timer = setTimeout(() => { App.bot.timer = null; botTick(); }, wait);
  }
  /** Play the bot's chosen action `c` for ticket `t`. `used`: dice the worker drew (null when the draws were taken here). */
  function landBot(t, c, used) {
    const st = t.st;
    if (used != null && App.match.opts.seed) App.match.draws = t.draws + used;
    const key = st.turn + st.toMove;
    App.bot.count = App.bot.turnKey === key ? App.bot.count + 1 : 1; App.bot.turnKey = key;
    if (App.bot.count > 40) c = { action: { type: "end" }, reason: "Safety stop; ends its turn" };
    App.ui.botReason = c.reason;
    const idx = st.actions.length, team = st.toMove, turn = st.turn;
    revealAction(st, c.action);   // Brief 039 §4.9: the acting unit (and its target) in view before it plays
    const r = act(c.action);
    if (r.ok && c.action.type !== "end") {
      (App.match.botMoves = App.match.botMoves || []).push({ i: idx, team, turn, reason: c.reason });
      const u = c.action.uid && E.unitByUid(App.st, c.action.uid);
      if (u && u.hp > 0) revealHex(u.hex);
      Store.saveLive(App.match);
      if (App.view === "play") { renderUnitbar(); updateTurnLine(); }   // the bar's words and the line come from botMoves
    }
    if (!r.ok) act({ type: "end" });
  }
  // For the board check and test_botworker.js: which way the bot thought, and how long it took.
  window.GGBotPath = () => ({ worker: Think.used.worker, direct: Think.used.direct, broken: Think.brokenFor, ms: Think.ms.slice() });

  /* The turn line (Brief 034 §3): on the unit bar's top edge for the whole of a bot's turn. Fill = the bot's moves played
     out of its current plan, read from its own reasons (UI.turnFill); the shimmer = the bot is thinking. Everything it
     shows comes from the match record and the worker's real state, never kept apart from them. It ends only when the
     bot's turn ends (its end action, or the turn passing): full, a 0.5 s hold, a fade (F034-2, the Editor, 1 Dec). */
  const SHIMMER_AFTER_MS = 1000;   // a later think shimmers only once it has run this long (quick re-plans don't flicker)
  const LINE_HOLD_MS = 500, LINE_FADE_MS = 150, LINE_SLIDE_MS = 250;
  let Line = null;   // { key, team, turn, fill, end: null | "hold" | "fade" }
  /** The first action index of the turn now being played (after the last end of turn or deployment). */
  function turnStartIdx(st) {
    for (let i = st.actions.length - 1; i >= 0; i--) if (st.actions[i].type === "end" || st.actions[i].type === "deploy") return i + 1;
    return 0;
  }
  /** The bot's actions this turn, for UI.turnFill: { p: actions played this turn including it, reason }. */
  function botMovesThisTurn(st) {
    const s = turnStartIdx(st);
    return (App.match.botMoves || []).filter((b) => b.i >= s && b.team === st.toMove && b.turn === st.turn).map((b) => ({ p: b.i - s + 1, reason: b.reason }));
  }
  /** The unit bar's bot line (Brief 034 §2): "North is scheming" and three moving dots before its first action of the
      turn; after that its last reason this turn, without the plan's step count. */
  function botBarLine(st) {
    const moves = botMovesThisTurn(st), last = moves[moves.length - 1];
    if (last) return `${ic("bot", 18)}<span>${esc(UI.botReasonShown(last.reason))}</span>`;
    return `${ic("bot", 18)}<span class="botthink">${esc(UI.botThinking(st.names[st.toMove] || sideName(st.toMove)))}<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span></span>`;
  }
  function lineEl() { return document.getElementById("turnline"); }
  function lineEnd() {
    if (!Line || Line.end) return;
    Line.end = "hold"; Line.fill = 1;
    const L = Line;
    setTimeout(() => { if (Line !== L) return; L.end = "fade"; updateTurnLine(); setTimeout(() => { if (Line === L) { Line = null; updateTurnLine(); } }, LINE_FADE_MS); }, LINE_SLIDE_MS + LINE_HOLD_MS);
  }
  function updateTurnLine() {
    const el = lineEl();
    if (!el) return;
    const st = App.st, m = App.match;
    const live = App.view === "play" && st && m && st.phase === "play" && !App.ui.cover;
    if (!st || !m || st.phase !== "play" || (Line && Line.match !== m.id)) Line = null;   // over, or another match: gone at once
    const bot = live && isBot(st.toMove) ? { key: m.id + ":" + st.turn + st.toMove, team: st.toMove, turn: st.turn } : null;
    if (Line && !Line.end && (!bot || bot.key !== Line.key)) lineEnd();   // its turn ended: run to full, hold, fade
    if (!Line && bot) Line = { key: bot.key, match: m.id, team: bot.team, turn: bot.turn, fill: 0, end: null };
    let think = false;
    if (Line && !Line.end && bot && bot.key === Line.key) {
      const moves = botMovesThisTurn(st);
      Line.fill = Math.max(Line.fill, UI.turnFill(moves));
      const p = Think.pending;
      think = !moves.length || !!(p && ticketLive(p) && performance.now() - p.at >= SHIMMER_AFTER_MS);
    }
    if (!Line || !live) { el.hidden = true; el.className = ""; return; }
    el.hidden = false;
    el.className = (think && !Line.end ? "think" : "") + (Line.end === "fade" ? " fade" : "");
    const fill = el.firstElementChild, shim = el.lastElementChild, pct = (100 * Line.fill).toFixed(2) + "%";
    fill.style.width = pct; fill.style.background = teamColor(Line.team);
    shim.style.clipPath = `inset(0 0 0 ${Line.fill >= 1 ? "0" : pct})`;   // full and still thinking: the shimmer runs over the whole line
    shim.style.setProperty("--shim", SK.tagColor(Line.team));
    el.dataset.fill = Line.fill.toFixed(4); el.dataset.team = Line.team;
  }
  function act(action) {
    const st = App.st, ui = App.ui;
    const before = st.actions.length, nEv = st.events ? st.events.length : 0, actor = st.toMove, turn0 = st.turn, skip0 = skipping();
    if (!isBot(actor) && Anim.plays.length) finishAll(true);   // §4.11: your own actions never overlap
    const r = E.act(st, action, roll);
    if (!r.ok) { toast(named(st, r.error)); render(); return r; }
    startPlay(st, action, st.events ? st.events.slice(nEv).find((e) => e.action) : null, actor, turn0, skip0);
    App.match.actions = E.clone(st.actions);
    ui.confirmEnd = false; ui.ghost = null; ui.armed = null; ui.sheet = null; ui.spRow = false;
    if (r.die) toast(UI.diceToast(st, r.die));   // Brief 039 §6: the damage is on the field now; the pill keeps only the dice
    const u = action.uid && E.unitByUid(st, action.uid);
    if (!u || u.hp <= 0 || u.done || action.type === "end") ui.sel = null;
    if (action.type === "end" && st.phase === "play" && !isBot(st.toMove)) ui.botReason = "";
    if (st.result) Store.clearLive(); else Store.saveLive(App.match);
    if (st.result && before < st.actions.length) { ui.sheet = { kind: "over" }; Store.saveFinished(App.match, st).then(loadMatches); }
    render();
    return r;
  }

  // ---------- The attack overlay (Brief 039, Approved UI v10) ----------
  /* Every applied action plays in beats (fx.js): the attacker's line draws, the number floats from the unit hit, the
     reactions follow, a token moves only when the engine moved it. The beats are built from the action's own match-log
     entry (st.events) and draw over the engine's state: during them, a token can be shown where it was and with the HP
     it had until its hit lands; after them the field is exactly the engine's state. Nothing here reaches the rules. */
  const animSpeed = () => FXD.speedOf(Store.local("animSpeed"));
  const turnKeyNow = () => (App.match && App.st ? App.match.id + ":" + App.st.turn + App.st.toMove : "");
  // Brief 012-2: a watch link's t= starts showing at that turn: every turn before it plays as Skip plays it (no beats).
  const watchSkip = () => !!(App.match && App.match.watch && App.match.watch.t && App.st && App.st.phase === "play" && App.st.turn < App.match.watch.t);
  const skipping = () => (!!Anim.skip && Anim.skip === turnKeyNow()) || watchSkip();
  const botPause = () => (App.st && isBot(App.st.toMove) ? Math.max(0, +brainOf(App.st.toMove).settings.pauseMs || 0) : 0);
  /** The flag pill's centre (renderBoard draws it on the flag hex's outer edge). */
  function flagPillAt(team) {
    const G = fld(), [fx, fy] = pos(G.FLAG[team]), midY = pos(G.centre)[1];
    return [fx, fy < midY ? fy - H / 2 : fy + H / 2];
  }
  function fxCtx(st) {
    return { pos, fmt, line: (card) => UI.lineKind(st.rs, card), flagHex: (t) => fld().FLAG[t], flagPill: flagPillAt, specialKind: null };
  }
  /** Start the beats for an action just applied (ev: its match-log entry). Every action is remembered for the bot's
      timing, even one with nothing to draw. */
  function startPlay(st, action, ev, actor, turn, skip) {
    const now = performance.now();
    let play = null;
    if (!App.noAnim && !skip && ev && App.view === "play") {
      const ctx = fxCtx(st);
      if (action.type === "special" && ev.unit) ctx.specialKind = E.specialOf(st, E.unitByUid(st, ev.unit.uid));
      try { play = FXD.build(ev, ctx); } catch (e) { console.error("Attack overlay:", e); play = null; }
    }
    const rec = { t0: now, dur: 0, uids: play ? play.uids : new Set([action.uid, action.target, action.with].filter(Boolean)), play };
    if (play) {
      play.factor = FXD.SPEEDS[animSpeed()].factor; play.reduced = reduced();
      rec.dur = FXD.duration(play);
      if (rec.dur > 0) Anim.plays.push(rec);
    }
    Anim.last = rec;
    Anim.log.push({ t0: now, dur: rec.dur, uids: [...rec.uids], type: action.type, team: actor, turn, bot: isBot(actor), skip: !!skip });   // for the tests (GGAnim)
    if (Anim.log.length > 400) Anim.log.shift();
  }
  /** A tap, Skip or your own action: everything playing jumps to its end state. `quiet`: the caller redraws. */
  function finishAll(quiet) {
    if (!Anim.plays.length) return;
    const now = performance.now();
    for (const r of Anim.plays) r.dur = Math.min(r.dur, now - r.t0);
    if (Anim.last && Anim.last.dur > now - Anim.last.t0) Anim.last.dur = now - Anim.last.t0;
    Anim.plays = [];
    if (!quiet) fxPaint();
    if (Think.ready && App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; botTick(); }   // a held bot action may go sooner now
  }
  /** The units an action involves (for "two actions overlap only when they share no unit"). */
  function actionUids(st, a) {
    const out = new Set([a.uid, a.target, a.with].filter(Boolean));
    if (a.type === "special") { try { const u = E.unitByUid(st, a.uid), t = E.unitByUid(st, a.target); for (const h of E.specialHits(st, u, t)) out.add(h.uid); } catch (e) { /* the engine refuses it anyway */ } }
    return out;
  }
  /** When the bot's decided action may land (performance.now() clock). */
  function botLandAt(st, a) {
    return FXD.nextStart(animSpeed(), Anim.last, { pause: botPause(), skip: skipping(), reduced: reduced(), plays: Anim.plays.filter((r) => performance.now() < r.t0 + r.dur), uids: actionUids(st, a), all: a.type === "end" });
  }
  /** §4.9: before an opponent's attack plays, the acting unit is in view; if the target is out of view, both. */
  function revealAction(st, a) {
    const u = a.uid && E.unitByUid(st, a.uid);
    if (!u || u.hp <= 0 || !u.hex) return;
    const t = a.target && E.unitByUid(st, a.target);
    if (t && t.hex && t.hp > 0) revealPair(u.hex, t.hex); else revealHex(u.hex);
  }
  function revealPair(h1, h2) {
    const sc = $("fieldscroll"), svg = $("board");
    if (!sc || !svg.clientHeight) return;
    const k = svg.clientHeight / boardH(), off = svgOff(svg), ys = [h1, h2].map((h) => pos(h)[1] * k + off[1]), xs = [h1, h2].map((h) => pos(h)[0] * k + off[0]);
    const vis = sc.clientHeight, visW = sc.clientWidth, m = R * k + 10;
    const inY = (y) => y > sc.scrollTop + 70 && y < sc.scrollTop + vis - 70, inX = (x) => x > sc.scrollLeft + 50 && x < sc.scrollLeft + visW - 50;
    if (ys.every(inY) && xs.every(inX)) return;
    const to = { behavior: reduced() ? "auto" : "smooth" };
    const lo = Math.min(...ys), hi = Math.max(...ys);
    to.top = Math.max(0, hi - lo + 2 * m <= vis ? (lo + hi) / 2 - vis / 2 : ys[0] - vis / 2);
    if (sc.scrollWidth > visW + 2) { const l = Math.min(...xs), r = Math.max(...xs); to.left = Math.max(0, r - l + 2 * m <= visW ? (l + r) / 2 - visW / 2 : xs[0] - visW / 2); }
    sc.scrollTo(to);
  }
  /** A token as the field draws it, for a unit the engine has removed while its beats still show it. */
  function ghostSvg(st, k) {
    const [x, y] = k.p, team = k.team === "N" ? "north" : "south";
    let g = `<g class="fxghost" opacity="${k.o.toFixed(3)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${tr}" fill="var(--${team})" stroke="${k.fk ? "var(--keeper)" : `var(--${team}Dark)`}" stroke-width="${k.fk ? 3 : 1.2}"/>`;
    if (App.ui.iconsOnly) g += iconShape(iconKey(st.rs, k.card), x, y, tr * 0.42, "#fff", 1.8);
    else g += iconShape(iconKey(st.rs, k.card), x, y - 3.5, tr * 0.33, "#fff", 1.6) + `<text x="${x.toFixed(1)}" y="${(y + tr * 0.76).toFixed(1)}" text-anchor="middle" font-size="${(tr * 0.55).toFixed(1)}" font-weight="600" fill="#fff" font-family="var(--num)">${fmt(k.hp)}</text>`;
    return g + `</g>`;
  }
  /** Draw the overlay for now and put each animated token where its beats have it; reset every other token to the
      engine's state. Called after every field redraw and on each animation frame while anything plays. */
  function fxPaint() {
    const svg = $("board"), layer = svg && svg.querySelector("#fxlayer"), st = App.st;
    if (!layer || !st) return;
    const now = performance.now();
    Anim.plays = Anim.plays.filter((r) => now < r.t0 + r.dur);
    const tok = {}, flags = {};
    let lines = "", ghosts = "";
    for (const r of Anim.plays) { const s = FXD.sample(r.play, now - r.t0); Object.assign(tok, s.tokens); Object.assign(flags, s.flags); lines += s.svg; }
    for (const g of svg.querySelectorAll("g.unit[data-uid]")) {
      const k = tok[g.dataset.uid], hp = g.querySelector("text.hp");
      if (k && !k.ghost) {
        const [x, y] = pos(g.dataset.hex);
        g.setAttribute("transform", `translate(${(k.p[0] - x).toFixed(1)} ${(k.p[1] - y).toFixed(1)})`);
        if (hp) hp.textContent = fmt(k.hp);
        g.setAttribute("opacity", ((+g.dataset.op || 1) * k.o).toFixed(3));
      } else if (g.hasAttribute("transform") || (hp && hp.textContent !== hp.dataset.hp) || g.getAttribute("opacity") !== g.dataset.op) {
        g.removeAttribute("transform");
        if (hp) hp.textContent = hp.dataset.hp;
        if (g.dataset.op) g.setAttribute("opacity", g.dataset.op);
      }
    }
    for (const uid in tok) if (tok[uid].ghost) ghosts += ghostSvg(st, tok[uid]);
    for (const el of svg.querySelectorAll("text[data-flag]")) { const v = flags[el.dataset.flag]; el.textContent = v != null ? fmt(v) : el.dataset.val; }
    layer.innerHTML = ghosts + lines;
    if (Anim.plays.length && !Anim.raf) Anim.raf = requestAnimationFrame(() => { Anim.raf = 0; fxPaint(); });
  }
  window.GGAnim = () => ({ playing: Anim.plays.length, speed: animSpeed(), skip: skipping(), last: Anim.last ? { t0: Anim.last.t0, dur: Anim.last.dur } : null, log: Anim.log.slice(), now: performance.now() });
  /** Why Undo is unavailable (Undo is a board feature, not a rule: it can't take back a roll of the dice). */
  function undoWhy() {
    const a = App.match && App.match.actions[App.match.actions.length - 1];
    if (!a || a.type === "deploy") return "Nothing to undo this turn";
    if (a.type === "end") return "Can't undo past the start of the turn";
    if (["attack", "pull"].includes(a.type)) return "Can't undo an attack or pull: the dice have been rolled";
    if (a.type === "special") return "Can't undo a special once fired";   // Brief 026 §9
    return null;
  }
  function canUndo() {
    const r = App.st && App.st.phase === "play" && rideNow();
    if (r && (r.kind === "charge" ? r.from : r.taps.length || r.strike)) return true;   // Brief 012: Undo takes back a ride's last tap first
    const a = App.match && App.match.actions[App.match.actions.length - 1];
    return !!(a && App.st.phase === "play" && !isBot(App.st.toMove) && ["move", "swap", "brace", "warmup", "done"].includes(a.type));   // Brief 026: a warm-up too (no dice)
  }
  function undo() {
    if (!canUndo()) return;
    const r = rideNow();
    if (r && (r.kind === "charge" ? r.from : r.taps.length || r.strike)) {   // Brief 012: the last tap of the ride being aimed
      if (r.kind === "charge") r.from = null; else setRideSeq(r, r.seq.slice(0, -1));   // Brief 012-2 (F3): one tap back
      App.ui.sheet = null; render(); return;
    }
    finishAll(true);
    App.match.actions.pop();
    rebuild();
    Object.assign(App.ui, { sel: null, ghost: null, armed: null, sheet: null, spRow: false, confirmEnd: false });
    Store.saveLive(App.match);
    render();
  }

  // ---------- Unit-type icons (shapes from the skin) ----------
  const iconKey = (rs, code) => { const c = rs.cards[code] || {}; return c.icon || D.DEFAULT_ICON_BY_CODE[code] || "heavyMelee"; };
  function iconShape(key, x, y, s, color, sw) {
    const k = (SK.icons && SK.icons[key]) || { shape: "square", filled: true };
    const paint = k.filled ? `fill="${color}" stroke="${color}" stroke-width="1"` : `fill="none" stroke="${color}" stroke-width="${sw || 2}"`;
    const f = (n) => n.toFixed(1);
    let out;
    if (k.shape === "square") out = `<rect x="${f(x - s)}" y="${f(y - s)}" width="${f(2 * s)}" height="${f(2 * s)}" ${paint}/>`;
    else if (k.shape === "triangle") out = `<polygon points="${f(x)},${f(y - s * 1.15)} ${f(x + s * 1.15)},${f(y + s * 0.85)} ${f(x - s * 1.15)},${f(y + s * 0.85)}" ${paint} stroke-linejoin="round"/>`;
    else if (k.shape === "diamond") out = `<polygon points="${f(x)},${f(y - s * 1.3)} ${f(x + s)},${f(y)} ${f(x)},${f(y + s * 1.3)} ${f(x - s)},${f(y)}" ${paint} stroke-linejoin="round"/>`;
    else out = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" ${paint}/>`;
    if (k.dot) out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * 0.35)}" fill="${color}"/>`;
    return out;
  }
  const iconInline = (key, color, size) => `<svg width="${size || 18}" height="${size || 18}" viewBox="0 0 20 20" aria-hidden="true" style="flex-shrink:0">${iconShape(key, 10, 10.5, 6.5, color || "currentColor", 2)}</svg>`;
  /** A round team token with the white unit icon, as on the field. */
  const tokenInline = (key, team, size, fk) => `<svg width="${size || 26}" height="${size || 26}" viewBox="0 0 20 20" aria-hidden="true" style="flex-shrink:0"><circle cx="10" cy="10" r="${fk ? 8.6 : 9.5}" fill="var(--${team === "N" ? "north" : "south"})" ${fk ? 'stroke="var(--keeper)" stroke-width="1.8"' : ""}/>${iconShape(key, 10, 10, 3.6, "#fff", 1.4)}</svg>`;
  const teamColor = (t) => `var(--${t === "N" ? "north" : "south"})`;
  const statLine = (c) => `HP ${c.hp} · Str ${c.str} · Armor ${c.armor} · Range ${c.range} · Move ${c.cap}`;

  // ---------- Navigation ----------
  const VIEWS = ["home", "setup", "settings", "lineup", "play", "units", "rules", "opponent", "match", "prefs"];
  function show(v) {
    if (Think.pending && !ticketLive(Think.pending)) stopWorker();   // Brief 034: leaving a match stops the bot's thinking
    if (App.view === "setup" && v !== "setup") { const sc = $("view-setup").querySelector(".scroll"); App.setupScroll = sc ? sc.scrollTop : 0; }   // Brief 030: kept when you come back
    if (v !== "setup" && App.personaSide) { App.personaSide = null; renderPersona(); }
    App.view = v;
    if (v !== "lineup" && App.lineupCard) { App.lineupCard = null; renderLineupCard(); }
    if (v !== "play" && App.ui.menu) { App.ui.menu = false; renderMenu(); }
    VIEWS.forEach((x) => ($("view-" + x).hidden = x !== v));
    if (v !== "play" && App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; }
    if (v !== "play") { document.body.classList.remove("turned"); App.ui.rot = false; App.ui.orientSet = false; }   // Brief 018: only the play screen turns
    if (v === "home") renderHome();
    else if (v === "setup") renderSetup();
    else if (v === "settings") renderSettings();
    else if (v === "lineup") renderLineup();
    else if (v === "units") renderUnits();
    else if (v === "rules") renderRules();
    else if (v === "opponent") renderOpponent();
    else if (v === "match") renderMatchView();
    else if (v === "prefs") renderPrefs();
    else if (v === "play") render();
    if (v !== "play") { const sc = $("view-" + v).querySelector(".scroll"); if (sc) sc.scrollTop = v === "setup" ? App.setupScroll || 0 : 0; }
  }
  const backbar = (title, target) => `<div class="backbar"><button type="button" class="iconbtn" data-act="go" data-to="${target || "home"}" aria-label="Back">${ic("back", 20)}</button><h2>${esc(title)}</h2></div>`;

  // ---------- Dialog ----------
  function dialog(html) {
    return new Promise((resolve) => {
      const d = $("dialog"), box = $("dialogbox");
      box.innerHTML = html; d.hidden = false;
      const done = (v) => { d.hidden = true; d.onclick = null; resolve(v); };
      d.onclick = (e) => { const b = e.target.closest("[data-dlg]"); if (b) done(b.dataset.dlg); else if (e.target === d) done(null); };
      const first = box.querySelector("[data-dlg]"); if (first) first.focus();
    });
  }
  const confirmBox = (title, body, ok, okClass) => dialog(`<h2>${esc(title)}</h2>${body ? `<p class="note">${esc(body)}</p>` : ""}<button class="btn ${okClass || "primary"}" data-dlg="ok">${esc(ok)}</button><button class="btn" data-dlg="cancel">Cancel</button>`).then((v) => v === "ok");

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
    $("view-home").innerHTML = `<div class="scroll"><div class="wrap" style="padding-top:36px">
      <div><h1 class="title">Flagfall<br>Arena</h1><p class="note" style="margin-top:8px">${esc(homeLine())}</p></div>
      ${cont ? item("continue", "play", "Continue match", cont, true) : ""}
      ${item("new", "plus", "New game", "Format, sides, lineups", !cont)}
      ${item("go-units", "table", "Unit data and rules", "Every number the rules use, editable")}
      ${item("go-opponent", "bot", "Opponent", "How the bot weighs its moves")}
      ${item("go-match", "list", "Matches", "Current match record, past results")}
      <p class="note">Storage: ${Store.mode === "db" ? "saved with the board, so it follows you between devices and Claude can read it." : "this device only."}</p>
    </div></div>`;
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
  const rsIdOf = (s) => (!s.rulesetId || s.rulesetId === "newest" || !App.rulesets[s.rulesetId] ? newestId() : s.rulesetId);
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
    $("view-setup").innerHTML = `<div class="scroll" style="display:flex;flex-direction:column"><div class="wrap" style="flex:1">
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
    </div><div class="footer"><button class="btn" data-act="go" data-to="home" style="flex:1">Back</button><button class="btn primary" data-act="setup-next" style="flex:2">${s.squad === "random" || !(s.players.N.type === "human" || s.players.S.type === "human") ? "Start match" : "Next: Lineup"}</button></div></div>`;
  }
  function onSetupInput(e) {
    const t = e.target, s = App.setup, k = t.dataset.setup;
    if (!k) return;
    if (k === "rs") { s.rulesetId = t.value; if (!Squad.hasMounted(App.rulesets[rsIdOf(s)]) && formatOf(s.format).soon) s.format = "std7"; saveSetup(); renderSettings(); return; }
    else if (k.startsWith("name-")) s.players[k.slice(5)].name = t.value;
    else if (k.startsWith("brain-")) { s.players[k.slice(6)].brainId = t.value; saveSetup(); renderSettings(); return; }
    saveSetup();
  }
  function onSeg(name, val) {
    const s = App.setup;
    if (name === "hsview") { if (App.match) { App.match.view = val; Store.saveLive(App.match); } renderMenu(); render(); if (App.view === "prefs") renderPrefs(); return; }
    if (name === "animspeed") { Store.local("animSpeed", FXD.speedOf(val)); renderPrefs(); return; }   // Brief 039 §11.5: this phone only
    if (name === "hexsize") { Store.local("hexSize", val === "on"); renderPrefs(); return; }   // Brief 042: this phone only
    if (name === "first") s.first = val;
    else if (name === "squad") s.squad = val;
    else if (name === "format") { s.format = val; if (s.squad === "cavalry" && !Squad.cavalryFormat(formatOf(val).size)) s.squad = "open"; }   // Brief 042: on New game now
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
    const saved = Store.local("picks") || {}, out = {};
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
    App.picks = {}; App.lineupKept = {};
    const rs = App.rulesets[rsIdOf(s)], size = formatOf(s.format).size;
    for (const t of humans) {
      const prev = (Store.local("picks") || {})[s.format + ":" + t];
      const fits = prev && prev.counts && Object.keys(prev.counts).every((c) => rs.cards[c]) && (!!prev.keeper === !noKeeper(rs)) && (!prev.keeper || rs.cards[prev.keeper]);
      App.picks[t] = fits ? E.clone(prev) : WT.squadCounts(rs, size, s.squad, s.seed, t, App.brains[BR.DEFAULT_OPPONENT]);
      App.lineupKept[t] = !!fits;
    }
    App.lineupQueue = humans; App.lineupMode = "human";
    openLineup(humans[0]);
  }

  // ---------- Game settings (Brief 030 §2) ----------
  function renderSettings() {
    const s = App.setup, rs = App.rulesets[rsIdOf(s)] || D.DEFAULT_RULESET, fm = formatOf(s.format);
    const lab = (t, tag) => `<div class="pk-l set-l"><span>${t}</span>${tag ? notBuilt : ""}</div>`;
    const rsOpts = `<option value="newest" ${!s.rulesetId || s.rulesetId === "newest" ? "selected" : ""}>Newest (Rules ${esc(newestId())})</option>` + Object.values(App.rulesets).sort((a, b) => a.name.localeCompare(b.name)).map((r) => `<option value="${esc(r.id)}" ${r.id === s.rulesetId ? "selected" : ""}>${esc(r.name)}</option>`).join("");
    const brainOpts = (sel) => `<option value="default" ${!sel || sel === "default" ? "selected" : ""}>Default (${esc(App.brains[BR.DEFAULT_OPPONENT] ? App.brains[BR.DEFAULT_OPPONENT].name : BR.DEFAULT_OPPONENT)})</option>` + Object.values(App.brains).sort((a, b) => a.name.localeCompare(b.name)).map((b) => `<option value="${esc(b.id)}" ${b.id === sel ? "selected" : ""}>${esc(b.name)}</option>`).join("");
    const bots = ["N", "S"].filter((t) => s.players[t].type === "bot"), both = !bots.length;
    $("view-settings").innerHTML = `<div class="scroll" style="display:flex;flex-direction:column"><div class="wrap" style="flex:1">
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
    </div><div class="footer"><button class="btn" data-act="settings-reset" style="flex:1">Reset</button><button class="btn primary" data-act="go" data-to="setup" style="flex:2">Done</button></div></div>`;
  }

  // ---------- Settings, in a match (Brief 039 §11.4) ----------
  /** How the game looks on this phone: the animation speed (kept on this phone, in no match, link or record) and, in a
      hot-seat match only, the match's Hot-seat view (moved here from the menu, unchanged). */
  function renderPrefs() {
    const sp = animSpeed(), S = FXD.SPEEDS, hs = !!App.match && bothHuman();
    const tail = " During the bot\u2019s turn, Skip jumps to the end of its turn; a tap jumps to the end of the attack playing.";
    $("view-prefs").innerHTML = `<div class="scroll" style="display:flex;flex-direction:column"><div class="wrap" style="flex:1">
      ${backbar("Settings", "play").replace('aria-label="Back"', 'aria-label="Back to the match"')}
      <p class="note">How the game looks on this phone. Nothing here changes the rules.</p>
      <div class="blk"><div class="grp-t">ANIMATIONS</div><div class="field"><span class="lab set-l">Animation speed</span>${seg("animspeed", Object.keys(S).map((k) => [k, S[k].label]), sp)}<span class="hint">${esc(S[sp].hint + tail)}</span></div></div>
      ${hs ? `<div class="blk"><div class="grp-t">HOT SEAT</div>${viewField("hsview", App.match.view || "handoff").replace('<span class="lab">', '<span class="lab set-l">')}</div>` : ""}
      <div class="blk"><div class="grp-t">FIELD</div><div class="field"><span class="lab set-l">Hex size</span>${seg("hexsize", [["off", "Off"], ["on", "On"]], hexPillOn() ? "on" : "off")}<span class="hint">Shows the hex size on the field as you zoom.</span></div></div>
    </div><div class="footer"><button class="btn primary" data-act="go" data-to="play" style="flex:1">Done</button></div></div>`;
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

  // ---------- Lineup (Brief 030 §4–5) ----------
  /** The rule set, format and squad rule the Lineup screen picks for: the finished match's during a rematch (Brief
      029), else the New game screen's. */
  const lineupCtx = () => (App.rematch ? { rs: App.rematch.rs, format: App.rematch.format, rule: App.rematch.from.opts.squadRule || "open" }
    : { rs: App.rulesets[rsIdOf(App.setup)] || D.DEFAULT_RULESET, format: App.setup.format, rule: App.setup.squad || "open" });
  /** The pick on screen: a human side's, or the bot lineup being picked for this game. */
  const curPick = () => (App.lineupMode === "bot" ? App.botEdit : App.picks[App.lineupSide]);
  const botSide = () => { if (App.rematch || !App.setup) return null; const b = ["N", "S"].filter((t) => App.setup.players[t].type === "bot"); return b.length === 1 && App.setup.squad !== "random" ? b[0] : null; };
  function openLineup(t) {
    App.lineupSide = t; App.lineupShortAt = 0;
    show("lineup");
    if (App.lineupQueue.length > 1 && App.lineupMode !== "bot") {
      showCover(`<h2>${sideName(t)} lineup</h2><p>${sideName(E.foeOf(t))}, look away. ${sideName(t)} picks its units without the other side seeing.</p><button class="btn" data-act="cover-ok">I'm ${sideName(t)}</button>`);
    }
  }
  /** The − / count / + stepper for one card, as on the Lineup row and the card's pinned bar. */
  function stepper(rs, pick, code, used, size, canAdd) {
    const c = rs.cards[code], n = pick.counts[code] || 0;
    return `<span class="stepper"><button type="button" class="step-btn" data-act="pick-minus" data-card="${code}" aria-label="One fewer ${esc(c.name)}" ${n ? "" : "disabled"}>−</button>
        <span class="cnt" aria-label="${n} ${esc(c.name)}">${n}</span>
        <button type="button" class="step-btn" data-act="pick-plus" data-card="${code}" aria-label="One more ${esc(c.name)}" ${canAdd === undefined ? (used + (c.beings || 1) <= size ? "" : "disabled") : canAdd ? "" : "disabled"}>+</button></span>`;
  }
  /** The unit card over the Lineup screen (Brief 009 §5): the card's base numbers, its abilities, and a pinned bar with a live stepper. */
  function renderLineupCard() {
    const el = $("lsheet"), dim = $("lscrim"), code = App.lineupCard;
    if (!code || App.view !== "lineup" || !curPick()) { el.hidden = true; dim.hidden = true; return; }
    const t = App.lineupSide, { rs, format, rule } = lineupCtx(), size = formatOf(format).size;
    const c = rs.cards[code]; if (!c) { App.lineupCard = null; el.hidden = true; dim.hidden = true; return; }
    const pick = curPick(), used = beingsOf(rs, pick), r = UI.rangeStat(c), st = Squad.row(rs, code, rule, size, pick);
    const keepScroll = el.querySelector(".ls-body") ? el.querySelector(".ls-body").scrollTop : 0;
    el.innerHTML = `<div class="ls-body card-sheet">${unitCardHtml(rs, code, { team: t, closeAct: "lineup-card-close",
        stats: [["HP", fmt(c.hp)], ["Str", fmt(c.str)], [r.label, fmt(r.val)], ["Move", fmt(c.cap)], ["Stamina", fmt(c.stamina !== undefined ? c.stamina : rs.game.stamina)]] })}</div>
      <div class="ls-bar" style="background:var(--${t === "N" ? "northArc" : "southArc"});border-top-color:${teamColor(t)}">
        <div><div class="ls-1">${App.lineupMode === "bot" ? sideName(t).toUpperCase() + " LINEUP" : "IN YOUR LINEUP"}</div><div class="ls-2">${st.locked ? esc(st.locked) : `${used} of ${size} unit cap`}</div></div>${st.locked ? "" : stepper(rs, pick, code, used, size, st.canAdd)}</div>`;
    const wasHidden = el.hidden;
    el.hidden = false; dim.hidden = false;
    el.querySelector(".ls-body").scrollTop = keepScroll;
    if (wasHidden) { const b = el.querySelector('[data-act="lineup-card-close"]'); if (b) b.focus(); }
  }
  /** One line of numbers: HP, Strength, Range (Ranged) or Reach (Anti-Cavalry) or nothing (melee, mounted), Move. */
  function unitNums(rs, c) {
    const kind = UI.typeOf(c), n = (icon, v, l) => `<span class="un" title="${l}">${ic(icon, 13)}<b>${fmt(v)}</b></span>`;
    return n("heart", c.hp, "HP") + n("maul", c.str, "Strength") + (kind === "Ranged" ? n("target", c.range, "Range") : kind === "Anti-Cavalry" ? n("reach", UI.rangeStat(c).val, "Reach") : "") + n("arrow", c.cap, "Move")
      + ((c.beings || 1) > 1 ? `<span class="uc-tag">${c.beings} UC</span>` : "");
  }
  function renderLineup() {
    const t = App.lineupSide, { rs, format, rule } = lineupCtx(), size = formatOf(format).size;
    const pick = curPick(), col = teamColor(t), used = beingsOf(rs, pick), bot = App.lineupMode === "bot";
    const kc = pick.keeper ? rs.cards[pick.keeper] : null;
    // Brief 012: 5v5 and 7v7 stay foot only, so mounted rows aren't listed there (unless a kept lineup holds one: it shows, marked)
    const cards = Object.keys(rs.cards).filter((code) => Squad.cavalryFormat(size) || !Squad.isMounted(rs.cards[code]) || pick.counts[code]);
    const pips = Array.from({ length: Math.max(size, used) }, (_, i) => `<span class="${i < used ? "on" : ""}" style="${i < used ? `background:${i < size ? col : "var(--attack)"}` : ""}"></span>`).join("");
    const rows = cards.map((code) => {
      const c = rs.cards[code], n = pick.counts[code] || 0, st = Squad.row(rs, code, rule, size, pick);
      const name = `<button type="button" class="un-name" data-act="lineup-card" data-card="${code}" aria-label="${esc(c.name)}: unit information">${esc(c.name)}${ic("info", 16, "var(--muted)")}</button>`;
      if (st.locked && !n) return `<div class="urow locked"><span class="lock">${ic("lock", 14, "#fff")}</span><span class="un-main">${name}<span class="un-why">${esc(st.locked)}</span></span></div>`;
      return `<div class="urow ${n ? "on" : ""}${st.locked ? " bad" : ""}" style="${n ? `border-color:${st.locked ? "var(--attack)" : col}` : ""}">${tokenInline(iconKey(rs, code), t, 26)}
        <span class="un-main">${name}<span class="un-nums">${st.locked ? `<span class="un-why">${esc(st.locked)}</span>` : unitNums(rs, c)}</span></span>
        ${stepper(rs, pick, code, used, size, st.canAdd)}</div>`;
    }).join("");
    const chk = Squad.check(rs, size, pick, rule);
    const kept = !bot && App.lineupKept && App.lineupKept[t] && !App.rematch;
    const title = bot ? `${sideName(t)} lineup` : App.lineupQueue.length > 1 ? `${sideName(t)} lineup` : "Your lineup";
    const last = bot || App.lineupQueue[App.lineupQueue.length - 1] === t;
    const label = bot ? "Done" : last ? "Start match" : "Next: " + sideName(E.foeOf(t)) + " lineup";
    const bs = !bot && last ? botSide() : null;
    let botBlock = "";
    if (bs) {
      const bp = App.botPicks && App.botPicks[bs], bc = teamColor(bs);
      botBlock = `<div class="lu-rule"></div>` + (bp ? `<div class="bp-blk" style="border-color:${bc};background:var(--${bs === "N" ? "northArc" : "southArc"})"><div class="bp-1" style="color:${bc}">${ic("bot", 18, bc)}${sideName(bs)} lineup: picked by you</div>
          <div class="hint">${beingsOf(rs, bp)} of ${size} UC · ${esc(Squad.label(rule))}</div>
          <div class="bp-chips">${cards.filter((c) => bp.counts[c]).map((c) => `<span class="bp-chip">${tokenInline(iconKey(rs, c), bs, 16)}${bp.counts[c]} ${esc(rs.cards[c].name)}</span>`).join("")}</div>
          <div class="bp-btns"><button class="btn" data-act="botpick-edit">Edit</button><button class="btn" data-act="botpick-clear">Clear</button></div></div>`
        : `<button type="button" class="bp-btn" data-act="botpick-open" style="border-color:${bc}">${ic("bot", 20, bc)}<span>Pick <b style="color:${bc}">${sideName(bs)}</b> lineup</span></button>`);
    }
    const back = bot ? backbar(title).replace('data-act="go" data-to="home" aria-label="Back"', 'data-act="botpick-back" aria-label="Back to Your lineup"')
      : App.rematch ? backbar(title).replace('data-act="go" data-to="home"', 'data-act="rematch-back"') : backbar(title, "setup").replace('aria-label="Back"', 'aria-label="Back to New game"');
    const blocked = chk.status === "blocked";
    $("view-lineup").innerHTML = `<div class="scroll" style="display:flex;flex-direction:column"><div class="wrap" style="flex:1">
      ${back}
      <p class="note">${sideName(t)} · Squad rule: ${esc(Squad.label(rule))}.${bot ? " For this game only." : kept ? ` Kept from your last ${esc(sizeLabel(formatOf(format)))} game.` : ""}</p>
      <div class="counter"><div class="row" style="justify-content:space-between"><span class="lab" style="font:600 13px/1 var(--body)">Unit cap (UC)</span><span class="num" style="font:600 15px/1 var(--num)">${used}/${size}</span></div><div class="pips">${pips}</div></div>
      <div class="ikey">${[["heart", "HP"], ["maul", "Strength"], ["target", "Range"], ["reach", "Reach"], ["arrow", "Move"]].map(([i, l]) => `<span>${ic(i, 12)}${l}</span>`).join("")}</div>
      ${kc ? `<div class="field"><label for="keeper-pick">Flagkeeper</label>
        <div class="keeper">${tokenInline(iconKey(rs, pick.keeper), t, 34, true)}<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
          <select class="inp" id="keeper-pick" data-keeper="1" style="height:40px;font-weight:600">${cards.map((c) => `<option value="${c}" ${c === pick.keeper ? "selected" : ""}>${esc(rs.cards[c].name)}</option>`).join("")}</select>
          <span class="hint">${statLine(kc)}. Moves ${E.capOf({ rs }, { card: pick.keeper, fk: true })} as keeper.</span></div></div></div>` : ""}
      <div class="urows">${rows}</div>${botBlock}
    </div><div class="lpill" id="lpill" role="status" hidden></div><div class="footer"><button class="btn" data-act="lineup-reset" style="flex:1">Reset</button>
      <button class="btn primary${blocked ? " dis" : ""}" data-act="lineup-next" style="flex:2" ${blocked ? `aria-disabled="true" data-why="${esc(chk.reason)}"` : ""}>${label}</button></div></div>`;
  }
  /** The board's dark pill above the Lineup footer, for 3 seconds. */
  function lineupPill(msg) {
    const el = $("lpill"); if (!el || !msg) return;
    el.textContent = msg; el.hidden = false;
    clearTimeout(lineupPill._t); lineupPill._t = setTimeout(() => { const x = $("lpill"); if (x) x.hidden = true; }, 3000);
  }
  /** Start match (or Done, or Next) on the Lineup screen: the squad check first; a short squad needs a second tap
      within 4 seconds. */
  function lineupNext() {
    const t = App.lineupSide, { rs, format, rule } = lineupCtx(), size = formatOf(format).size, bot = App.lineupMode === "bot";
    const chk = Squad.check(rs, size, curPick(), rule);
    if (chk.status === "blocked") { lineupPill(chk.reason); return; }
    if (chk.status === "short") {
      const now = Date.now();
      if (!App.lineupShortAt || now - App.lineupShortAt > 4000) {
        App.lineupShortAt = now;
        lineupPill(`You're ${chk.short} UC short. Tap ${bot ? "Done" : App.lineupQueue[App.lineupQueue.length - 1] === t ? "Start match" : "Next"} again to play short.`);
        return;
      }
    }
    App.lineupShortAt = 0;
    if (bot) { App.botPicks = App.botPicks || {}; App.botPicks[t] = E.clone(App.botEdit); App.lineupMode = "human"; App.botEdit = null; App.lineupSide = App.botReturn; App.lineupCard = null; show("lineup"); return; }
    const saved = Store.local("picks") || {}; saved[format + ":" + t] = App.picks[t]; Store.local("picks", saved);
    const i = App.lineupQueue.indexOf(t);
    if (i < App.lineupQueue.length - 1) openLineup(App.lineupQueue[i + 1]);
    else if (App.rematch) startRematch(App.rematch.c, App.picks);
    else startMatch();
  }
  /** Pick <Side> lineup: the bot side's lineup for this game, starting from a picked one or the bot's own choice. */
  function openBotPick() {
    const s = App.setup, bs = botSide(); if (!bs) return;
    const { rs, format, rule } = lineupCtx(), size = formatOf(format).size;
    App.botReturn = App.lineupSide; App.lineupMode = "bot"; App.lineupSide = bs; App.lineupShortAt = 0;
    App.botEdit = E.clone(App.botPicks && App.botPicks[bs] ? App.botPicks[bs] : WT.squadCounts(rs, size, rule, s.seed, bs, App.brains[brainIdOf(s.players[bs])]));
    App.lineupCard = null; show("lineup");
  }

  // ---------- Board geometry ----------
  const R = SK.board.hexRadius, H = Math.sqrt(3) * R, PAD = SK.board.pad;
  /* The field comes from the match (Brief 014): its size, positions and hex names. fld() is the match's field; the
     drawing is as wide as its columns (14 R for 9 columns) and as tall as its middle column (19 H for 19 rows). */
  const fld = () => E.fieldOf(App.st);
  const boardW = () => (1.5 * (fld().NCOL - 1) + 2) * R + 2 * PAD, boardH = () => fld().NROW * H + 2 * PAD;
  /* Brief 018 §4: the field can be drawn turned 180° (view 2 on North's turn, view 3 on North's turn): every hex is
     placed at the opposite point, so tokens, numbers, names and badges are all still drawn upright. */
  function pos(h) {
    const G = fld(), [q, r] = G.parse(h); const [gx, gy] = G.geo(q, r);
    const x = PAD + R + 1.5 * R * gx, y = PAD + H / 2 + H * (gy - 1);
    return App.ui.flip ? [boardW() - x, boardH() - y] : [x, y];
  }
  const hexPts = (x, y, r) => [0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 3) * i; return (x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1); }).join(" ");
  const tr = R * 0.62;

  /** What the selected unit can do, or null when it isn't the human side's own unit on its turn. */
  function selOptions() {
    const st = App.st, sel = App.ui.sel && E.unitByUid(st, App.ui.sel);
    if (!sel || st.phase !== "play" || sel.team !== st.toMove || isBot(st.toMove) || sel.hp <= 0) return null;
    return screenOptions(st, sel, E.options(st, sel.uid));
  }
  /** Brief 012-2 (red team F4, F6): what the screen offers agrees with what the engine accepts. A rider stopped by a set
      spear (6.15) may attack only that spearman (its special's targets are the engine's own), brace or warm up: no other
      attack, no pull, no swap. A unit's own hex is never a move (a rider that starts in an enemy zone or beside a live
      spear can walk out and back in the engine's search). Display only: E.options and the bots are unchanged. */
  function screenOptions(st, u, o) {
    if (!o) return o;
    if (o.moves && o.moves[u.hex]) { o.moves = Object.assign({}, o.moves); delete o.moves[u.hex]; }
    const sp = spearStopper(st, u);
    if (sp) { o.attacks = o.attacks.filter((a) => a.target === sp.uid); o.pull = null; o.swaps = []; }
    return o;
  }
  /** The spearman that stopped this rider this turn (6.15), or null. */
  const spearStopper = (st, u) => (u && u.speared && E.card(st, u).mounted === true && st.rs.switches.cavalry ? E.unitByUid(st, u.speared) || { uid: u.speared, id: "the spearman" } : null);
  const isReachShot = (st, u, t) => E.card(st, u).trait === "reach" && E.card(st, u).range === 1 && E.fieldOf(st).dist(u.hex, t.hex) === 2;
  function targetsFor(o, kind) {
    const st = App.st, u = E.unitByUid(st, App.ui.sel);
    return o.attacks.filter((a) => { const r = isReachShot(st, u, E.unitByUid(st, a.target)); return kind === "reach" ? r : kind === "attack" ? !r : true; });
  }

  // ---------- Drawing: field (Approved UI v3, Brief 017) ----------
  /* Every hex, route, range, number and badge comes from an engine function (route, rangeHexes, canAttackAfter,
     evadeHexes, killConsequences, enemyPreview, options, status). Nothing here works out a rule. While drawing, the field
     notes each kind of mark it puts on screen (App.ui.keyRows) so the key lists only what is there. */
  /** The side whose marks are blue: the side to move in a two-player game, the human against the bot. */
  function viewer() {
    const st = App.st;
    if (!st || st.phase !== "play") return st ? st.toMove : "N";
    if (bothHuman() || (isBot("N") && isBot("S"))) return st.toMove;
    return isBot("N") ? "S" : "N";
  }
  const AP = Math.sqrt(3) / 2;   // a hex's apothem per unit of radius
  /** The enemy unit the human tapped (section 9), or null. */
  function enemyTapped() {
    const st = App.st, sel = App.ui.sel && E.unitByUid(st, App.ui.sel);
    if (!sel || sel.hp <= 0 || st.phase !== "play") return null;
    const v = viewer();
    return sel.team !== v && !(isBot(v) && isBot(E.foeOf(v))) ? sel : null;
  }
  /** The move being previewed (first tap or hover): the engine's route, or null. */
  function previewRoute() {
    const st = App.st, ui = App.ui, o = selOptions();
    if (!o || ui.armed || !ui.ghost || !o.moves[ui.ghost]) return null;
    return E.route(st, ui.sel, ui.ghost);
  }
  /** Hex at a pixel position (to find the neighbour across an edge). */
  function hexByPos() {
    const m = {};
    for (const h of fld().CELLS) { const [x, y] = pos(h); m[Math.round(x) + "," + Math.round(y)] = h; }
    return (x, y) => m[Math.round(x) + "," + Math.round(y)] || null;
  }
  /** Edge i of a hex at inset `d` px inside its edge: [x1, y1, x2, y2]. Edge i runs from corner i to corner i+1. */
  function edgeAt(x, y, i, d) {
    const r = R - d / AP, a1 = (Math.PI / 3) * i, a2 = (Math.PI / 3) * (i + 1);
    return [x + r * Math.cos(a1), y + r * Math.sin(a1), x + r * Math.cos(a2), y + r * Math.sin(a2)];
  }
  /** The outer edge of a set of hexes, drawn `d` px inside: one path. */
  function outlinePath(set, d) {
    const at = hexByPos(); let p = "";
    for (const h of set) {
      const [x, y] = pos(h);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6, nb = at(x + H * Math.cos(a), y + H * Math.sin(a));
        if (nb && set.has(nb)) continue;
        const e = edgeAt(x, y, i, d);
        p += `M${e[0].toFixed(1)} ${e[1].toFixed(1)}L${e[2].toFixed(1)} ${e[3].toFixed(1)}`;
      }
    }
    return p;
  }
  /** The range outline (sections 3 and 9): Ranged = the outer edge of the set; Reach = its six spokes, each outlined;
      melee-only = nothing. Returns { svg, lined: hexes that carry the line }. */
  function rangeOutline(st, u, from, color) {
    const c = E.card(st, u), G = E.fieldOf(st), hexes = E.rangeHexes(st, u.uid, from, "normal");
    if (c.range > 1) {
      const set = new Set(hexes), at = hexByPos(), lined = new Set();
      for (const h of set) { const [x, y] = pos(h); for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6, nb = at(x + H * Math.cos(a), y + H * Math.sin(a)); if (!nb || !set.has(nb)) lined.add(h); } }
      return { svg: `<path d="${outlinePath(set, 1.2)}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" pointer-events="none"/>`, lined };
    }
    if (c.trait === "reach") {
      const spokes = hexes.filter((h) => G.dist(from, h) === 2);
      return { svg: spokes.map((h) => { const [x, y] = pos(h); return `<polygon points="${hexPts(x, y, R - 1.2 / AP)}" fill="none" stroke="${color}" stroke-width="1.6" pointer-events="none"/>`; }).join(""), lined: new Set(spokes) };
    }
    return { svg: "", lined: new Set() };
  }
  /** The special's range: a double line in every hex (3px at 1.8 inside + 1.2px at 5.8; 3px further in where the hex
      also carries the range line). */
  function specialOutline(st, u, from, color, lined) {
    return E.rangeHexes(st, u.uid, from, "special").map((h) => {
      const [x, y] = pos(h), k = lined.has(h) ? 3 : 0;
      return `<polygon points="${hexPts(x, y, R - (1.8 + k) / AP)}" fill="none" stroke="${color}" stroke-width="3" pointer-events="none"/><polygon points="${hexPts(x, y, R - (5.8 + k) / AP)}" fill="none" stroke="${color}" stroke-width="1.2" pointer-events="none"/>`;
    }).join("");
  }
  /** A ring with a white underlay 2.5px wider (every ring and line over the field holds on any fill). */
  function ring(x, y, r, color, w, dash) {
    const da = dash ? ` stroke-dasharray="${dash}"` : "";
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="${w + 2.5}"${da} pointer-events="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}"${da} pointer-events="none"/>`;
  }
  /* Badges (section 6): one pill, one spot per kind on a hex's sloped edges, 86% of the way out. */
  const BADGE = { mark: 330, spear: 210, noattack: 30, tackle: 150 };
  const BADGE_ICON = {
    mark: '<path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3z"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><path d="M12 6.5v2.8"/><path d="M10.8 8.2 12 9.4l1.2-1.2"/><path d="M12 17.5v-2.8"/><path d="M10.8 15.8 12 14.6l1.2 1.2"/><path d="M6.8 12h2.6"/><path d="M8.3 10.8 9.5 12l-1.2 1.2"/><path d="M17.2 12h-2.6"/><path d="M15.7 10.8 14.5 12l1.2 1.2"/>',
    spear: '<path d="M4.5 20.5 16 9"/><path d="M14.2 6.2 19.8 4.2l-2 5.6-2.4.2-1.4-1.4z"/><path d="M3 20.5h8"/><path d="M8.5 16.5l2 2"/>',
    noattack: P.attack + '<path d="M4 4l16 16" stroke-width="3.6"/>'
  };
  function badge(h, kind, amount) {
    const [cx, cy] = pos(h), a = (BADGE[kind] * Math.PI) / 180, k = 0.86 * AP * R;
    return pill(cx + k * Math.cos(a), cy + k * Math.sin(a), kind, amount);
  }
  function pill(x, y, kind, amount) {
    const wide = kind === "tackle", w = wide ? 30 : 19;
    const fill = kind === "spear" ? "var(--attack)" : kind === "noattack" ? "#f8f9f5" : "var(--ink)";
    const fg = kind === "noattack" ? "var(--muted)" : "#fff", edge = kind === "noattack" ? "var(--muted)" : "#fff";
    let g = `<g pointer-events="none"><rect x="${(x - w / 2).toFixed(1)}" y="${(y - 7.5).toFixed(1)}" width="${w}" height="15" rx="7.5" fill="${fill}" stroke="${edge}" stroke-width="1.2"/>`;
    if (wide) g += `<text x="${x.toFixed(1)}" y="${(y + 3.6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="var(--num)">+${fmt(amount)}</text>`;
    else g += `<g transform="translate(${(x - 6).toFixed(1)} ${(y - 6).toFixed(1)}) scale(0.5)" fill="none" stroke="${fg}" color="${fg}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${BADGE_ICON[kind]}</g>`;
    return g + `</g>`;
  }
  /** The route line: white underlay, blue line, one arrowhead at the middle of its length. */
  function routeLine(pts, color) {
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
    let out = `<path d="${d}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/><path d="${d}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`;
    return out;
  }
  function arrowHead(pts, color) {
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    let half = total / 2, i = 0;
    while (i < seg.length - 1 && half > seg[i]) { half -= seg[i]; i++; }
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], f = seg[i] ? half / seg[i] : 0, mx = x1 + (x2 - x1) * f, my = y1 + (y2 - y1) * f;
    const ang = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(ang), s = Math.sin(ang), L = 10, W = 13;
    const tip = [mx + c * L / 2, my + s * L / 2], b1 = [mx - c * L / 2 - s * W / 2, my - s * L / 2 + c * W / 2], b2 = [mx - c * L / 2 + s * W / 2, my - s * L / 2 - c * W / 2];
    return `<polygon points="${[tip, b1, b2].map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${color}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" pointer-events="none"/>`;
  }
  /** The tapped unit's token at 60% with a dashed edge (the ghost on the end hex). */
  function ghostToken(st, u, h) {
    const [x, y] = pos(h);
    return `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="${tr}" fill="${teamColor(u.team)}" fill-opacity="0.6" stroke="${teamColor(u.team)}" stroke-width="1.5" stroke-dasharray="3 2"/>${iconShape(iconKey(st.rs, u.card), x, y - 3.5, tr * 0.33, "#fff", 1.6)}</g>`;
  }
  /** Note a key row for what is on screen (section 10): kind, then the sentence for this exact mark. */
  function keyNote(kind, line) { const k = App.ui.keyRows; if (k && !k.some((r) => r.kind === kind && r.line === line)) k.push({ kind, line }); }
  function renderBoard() {
    const st = App.st, ui = App.ui, svg = $("board");
    svg.setAttribute("viewBox", `0 0 ${boardW().toFixed(0)} ${boardH().toFixed(0)}`);
    ui.keyRows = [];
    const arcs = { N: new Set(E.deployZone(st, "N")), S: new Set(E.deployZone(st, "S")) };
    const dTeam = deployTeam();
    const sel = ui.sel && E.unitByUid(st, ui.sel);
    const opts = selOptions();
    const zones = st.phase !== "deploy" ? E.zones(st) : null;
    const names = !!ui.names;
    const iconsOnly = ui.iconsOnly = hexPx() < 50;   // Brief 018 §8: hexes narrower than 50 px show icons only
    const v = viewer(), mine = "var(--move)", theirs = "var(--threat)";
    const enemy = enemyTapped(), ep = enemy ? E.enemyPreview(st, enemy.uid) : null;
    if (ep && ep.moves && ep.moves[enemy.hex]) { ep.moves = Object.assign({}, ep.moves); delete ep.moves[enemy.hex]; }   // Brief 012-2 (F6): never its own hex
    const rt = previewRoute();
    let out = "";
    const G = E.fieldOf(st);
    // Field: neutral zones (section 11), the flag hex in flag colour.
    let clip = "";
    for (const h of G.CELLS) {
      const [x, y] = pos(h);
      let fill = "var(--hex)";
      if (arcs.N.has(h) || arcs.S.has(h)) fill = "var(--zoneArc)";
      if (G.GOAL.N.has(h) || G.GOAL.S.has(h)) fill = "var(--zoneGoal)";
      const isFlag = G.onFlag(h);
      if (isFlag) fill = "var(--flag)";
      clip += `<polygon points="${hexPts(x, y, R + 0.4)}"/>`;
      out += `<g class="cell" data-hex="${h}"><polygon points="${hexPts(x, y, R)}" fill="${fill}" stroke="var(--line)" stroke-width="0.8"/>`;
      if (names && !isFlag) out += `<text x="${x}" y="${y}" dominant-baseline="central" text-anchor="middle" font-size="8" fill="var(--muted)" font-family="var(--num)" pointer-events="none">${h}</text>`;
      out += `</g>`;
    }
    const midY = pos(G.centre)[1];
    // Pitch lines (a picture only): the deployment arc and the goal circle round each flag, the halfway line.
    const rings = Math.max(...E.deployZone(st, "N").map((h) => G.dist(h, G.FLAG.N)));
    let pitch = "";
    for (const t of ["N", "S"]) { const [fx, fy] = pos(G.FLAG[t]); pitch += `<circle cx="${fx}" cy="${fy}" r="${((rings + 0.25) * H).toFixed(1)}"/><circle cx="${fx}" cy="${fy}" r="${(1.25 * H).toFixed(1)}"/>`; }
    pitch += `<path d="M0 ${midY.toFixed(1)}H${boardW().toFixed(0)}"/>`;
    out += `<g clip-path="url(#fieldclip)" fill="none" stroke="var(--pitchLine)" stroke-width="1.6" pointer-events="none">${pitch}</g>`;
    // Flag pills (section 11): on the flag hex's outer flat edge, the flag's own HP. Drawn above the tokens; when the
    // flag is held, pushed out just far enough to clear the holder's widest ring (selection, braced, warm-up).
    let flagPills = "";
    for (const t of ["N", "S"]) {
      const [fx, fy] = pos(G.FLAG[t]), held = st.phase !== "deploy" && E.holderOf(st, t);
      const ringOut = tr + 7.5 + 4.2 / 2 + 1.25;   // the widest ring a token can carry, with its white edge
      // Brief 018 §9: the pill is drawn in field units, so it scales with the hex (017's pill at 7v7 far); it sits on the
      // flag hex's outer edge as drawn (the edge away from the field's middle on screen, whichever way up).
      const off = held ? Math.max(H / 2, ringOut + 7.5 + 1) : H / 2, py = fy < midY ? fy - off : fy + off;
      if (iconsOnly) flagPills += `<g pointer-events="none" class="flagpill"><rect x="${fx - 8}" y="${(py - 7.5).toFixed(1)}" width="16" height="15" rx="7.5" fill="var(--flag)" stroke="#fff" stroke-width="1.2"/>
        <g transform="translate(${fx - 5} ${(py - 5).toFixed(1)}) scale(${(10 / 24).toFixed(3)})" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${P.flag}</g></g>`;
      else flagPills += `<g pointer-events="none" class="flagpill"><rect x="${fx - 15}" y="${(py - 7.5).toFixed(1)}" width="30" height="15" rx="7.5" fill="var(--flag)" stroke="#fff" stroke-width="1.2"/>
        <g transform="translate(${fx - 13} ${(py - 5).toFixed(1)}) scale(${(10 / 24).toFixed(3)})" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${P.flag}</g>
        <text data-flag="${t}" data-val="${fmt(E.flagShown(st, t))}" x="${fx + 5}" y="${(py + 3.6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="var(--num)">${fmt(E.flagShown(st, t))}</text></g>`;
    }
    if (dTeam) for (const h of arcs[dTeam]) { const [x, y] = pos(h); out += `<polygon points="${hexPts(x, y, R - 2.5)}" fill="none" stroke="${teamColor(dTeam)}" stroke-width="1.4" stroke-opacity="0.7" pointer-events="none"/>`; }
    if (zones) for (const team of ["N", "S"]) for (const h of zones[team]) {
      const [x, y] = pos(h);
      out += `<polygon points="${hexPts(x, y, R * (team === "N" ? 0.86 : 0.76))}" fill="none" stroke="${teamColor(team)}" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="3 3" pointer-events="none"/>`;
    }
    // Set spear hatching (section 3): every empty hex next to a loaded braced Heavy Anti-Cavalry, both sides, until it fires.
    if (st.phase === "play") {
      const occupied = new Set(E.alive(st).map((u) => u.hex)), hatched = new Set();
      for (const u of E.alive(st)) {
        if (!(u.braced && E.card(st, u).brace === "spike" && !u.spikeUsed)) continue;
        for (const n of G.NBRS[u.hex]) if (!occupied.has(n) && !G.onFlag(n)) hatched.add(n);
        keyNote("hatch", `${UI.unitName(st, u)} on ${u.hex} is braced: set spear ${fmt(st.rs.spikeDamage)} to the first enemy arriving next to it.`);
      }
      for (const h of hatched) { const [x, y] = pos(h); out += `<polygon points="${hexPts(x, y, R * 0.72)}" fill="url(#hatch)" stroke="none" pointer-events="none"/>`; }
    }
    // Move hexes: your unit's (blue, 16%; 9% under a preview), or the tapped enemy's next turn (threat orange).
    const showMoves = opts && !ui.armed && !(ui.sheet && (ui.sheet.kind === "attack" || ui.sheet.kind === "special"));
    if (showMoves) {
      for (const h in opts.moves) { const [x, y] = pos(h); out += `<g class="cell" data-hex="${h}"><polygon points="${hexPts(x, y, R - 2)}" fill="${mine}" fill-opacity="${rt ? 0.09 : 0.16}" stroke="none"/></g>`; }
      if (sel && E.card(st, sel).trait === "vault" && st.rs.switches.cavalry) {   // Brief 012: occupied hexes a live spear's ring closes to Vault
        const ring = new Set(); for (const e of E.alive(st)) if (e.team !== sel.team && e.braced && E.card(st, e).brace === "spike" && !e.spikeUsed) for (const n of G.NBRS[e.hex]) ring.add(n);
        for (const h of E.closedToVault(st, sel)) if (ring.has(h) && G.dist(h, sel.hex) <= E.capOf(st, sel)) { const [x, y] = pos(h); out += `<polygon points="${hexPts(x, y, R - 2.5)}" fill="none" stroke="var(--attack)" stroke-width="2" stroke-dasharray="5 3" pointer-events="none"/>`; keyNote("closed", `${h} is next to a braced spear: ${UI.unitName(st, sel)} can't ride over it.`); }
      }
      if (Object.keys(opts.moves).length) keyNote(opts.evading ? "evade" : "moves", opts.evading ? `${UI.unitName(st, sel)} may step further from the unit it attacked.` : `Where ${UI.unitName(st, sel)} can move this turn.`);
    }
    if (ep) {
      for (const h in ep.moves) { const [x, y] = pos(h); out += `<polygon points="${hexPts(x, y, R - 2)}" fill="${theirs}" fill-opacity="0.16" stroke="none" pointer-events="none"/>`; }
      if (Object.keys(ep.moves).length) keyNote("enemyMoves", `Where ${UI.unitName(st, enemy)} can move on its next turn.`);
    }
    if (opts && opts.pull && !ui.armed) {
      const [x, y] = pos(G.FLAG[E.foeOf(sel.team)]);
      out += `<polygon points="${hexPts(x, y, R - 1)}" fill="none" stroke="var(--attack)" stroke-width="${ui.sheet && ui.sheet.kind === "pull" ? 4 : 2.6}" pointer-events="none"/>`;
    }
    // Attack picked (section 5): the attacker's Evade hexes, when an outcome leaves the target standing.
    if (opts && ui.sheet && (ui.sheet.kind === "attack" || ui.sheet.kind === "special")) {
      const t = E.unitByUid(st, ui.sheet.target);
      let survives = false;
      if (ui.sheet.kind === "attack") { const a = opts.attacks.find((x) => x.target === ui.sheet.target); survives = !!(a && a.cases.some(([dm]) => dm < a.effHp - EPS)); }
      else { const p = spPick(st, sel, opts, ui.sheet.target); survives = !!(p && p.evade && !p.hits[0].kills); }
      if (t && survives) {
        const ev = E.evadeHexes(st, sel.uid, t.uid);
        for (const h in ev) { const [x, y] = pos(h); out += `<polygon points="${hexPts(x, y, R - 2)}" fill="${mine}" fill-opacity="0.18" stroke="none" pointer-events="none"/>`; }
        if (Object.keys(ev).length) keyNote("evade", `If ${UI.unitName(st, t)} survives, ${UI.unitName(st, sel)} may step to these hexes (Evade).`);
      }
    }
    // Range (section 3), redrawn from the end hex while a move is previewed; the special's range when it can fire.
    let rangeSvg = "", badges = "", routeSvg = "";
    const rangeOf = (u, from, col, spCol, spReady) => {
      const ro = rangeOutline(st, u, from, col);
      rangeSvg += ro.svg;
      if (ro.svg) keyNote(u.team === v ? "range" : "enemyRange", `What ${UI.unitName(st, u)} can hit from ${from}.`);
      if (spReady) { const so = specialOutline(st, u, from, spCol, ro.lined); if (so) { rangeSvg += so; keyNote(u.team === v ? "special" : "enemySpecial", `${E.specialName(E.specialOf(st, u))}: what ${UI.unitName(st, u)}'s special can hit from ${from}.`); } }
    };
    if (opts && sel && !ui.armed && !(ui.sheet && ui.sheet.kind !== "info") && !opts.evading) {
      const ready = !!(opts.special && opts.special.state === "Charged" && opts.special.fire);
      if (rt) {
        if (E.canAttackAfter(st, sel.uid, rt.end)) rangeOf(sel, rt.end, mine, "var(--specialRange)", ready);
        else { badges += badge(rt.end, "noattack"); keyNote("noattack", `${UI.unitName(st, sel)} can't attack after moving to ${rt.end}.`); }
      } else rangeOf(sel, sel.hex, mine, "var(--specialRange)", ready);
    }
    if (ep) rangeOf(enemy, enemy.hex, theirs, "var(--plum)", ep.specialNext);
    // The previewed move (section 4): route, arrow, stop short, badges for what happens on the way.
    if (rt && sel) {
      const pts = rt.path.map(pos), k = rt.path.indexOf(rt.end);
      routeSvg += routeLine(pts.slice(0, k + 1), mine);
      if (rt.stoppedShort) {
        const rest = pts.slice(k).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
        routeSvg += `<path d="${rest}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4" pointer-events="none"/>`;
        const [x, y] = pos(ui.ghost);
        routeSvg += `<polygon points="${hexPts(x, y, R - 3 / AP)}" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="4 3" pointer-events="none"/>`;
        keyNote("short", `The move stops at ${rt.end}, short of ${ui.ghost}: take shorter steps to go another way.`);
      }
      routeSvg += k > 0 ? arrowHead(pts.slice(0, k + 1), mine) : "";
      keyNote("route", `${UI.unitName(st, sel)} walks ${rt.path.slice(0, k + 1).join(" → ")}.`);
      for (const e of rt.events) {
        const by = e.by && E.unitByUid(st, e.by);
        if (e.type === "mark") { badges += badge(e.hex, "mark"); keyNote("mark", `${by ? `The ${UI.unitName(st, by)} on ${by.hex}` : "An enemy"} marks ${e.hex}: the move stops there.`); }
        if (e.type === "spear" && by) { badges += badge(by.hex, "spear"); keyNote("spear", `The braced ${UI.unitName(st, by)} on ${by.hex} deals ${fmt(e.amount)} when ${UI.unitName(st, sel)} arrives on ${e.hex}.`); }
        if (e.type === "tackle" && by) { badges += badge(by.hex, "tackle", e.amount); keyNote("tackle", `Breaking away from ${UI.unitName(st, by)} costs ${fmt(e.amount)} more Stamina.`); }
        if (e.type === "pursuit" && by) { badges += FXD.pursuitBadge(pos(e.hex), R * AP); keyNote("pursuit", `The braced ${UI.unitName(st, by)} on ${by.hex} pursues ${UI.unitName(st, sel)} for ${fmt(e.amount)} as it steps away: Pursued, ${fmt(st.rs.game.pursuitStamina || 0)} Stamina down next turn.`); }
      }
      // Brief 012: hexes ridden over with Vault (a gold ring round each unit vaulted)
      for (const h of rt.vaulted || []) { const [x, y] = pos(h); routeSvg += `<circle cx="${x}" cy="${y}" r="${tr + 5}" fill="none" stroke="var(--keeper)" stroke-width="2.4" stroke-dasharray="4 3" pointer-events="none"/>`; keyNote("vault", `${UI.unitName(st, sel)} rides over ${h} (Vault).`); }
    }
    // Attack picked: the set spear badge on the spearman that a kill would set off.
    if (opts && ui.sheet && ui.sheet.kind === "attack") {
      const kc = E.killConsequences(st, sel.uid, ui.sheet.target) || [];
      for (const e of kc) if (e.type === "spear") { const by = E.unitByUid(st, e.by); if (by) { badges += badge(by.hex, "spear"); keyNote("spear", `If the attack kills, ${UI.unitName(st, sel)} takes the hex and the braced ${UI.unitName(st, by)} on ${by.hex} deals ${fmt(e.amount)}.`); } }
    }
    // Brief 026 §6.4: a killing Pick Off sets off the spear too: the same badge, from the special sheet's own reading.
    if (opts && ui.sheet && ui.sheet.kind === "special" && opts.special) {
      const p = spPick(st, sel, opts, ui.sheet.target), t = p && E.unitByUid(st, p.target);
      const ss = t && UI.specialSheet(st, sel, t, p);
      for (const e of (ss && ss.rows[0].pills) || []) if (e.type === "spear") { const by = E.unitByUid(st, e.by); if (by) { badges += badge(by.hex, "spear"); keyNote("spear", `If ${E.specialName(E.specialOf(st, sel))} kills, ${UI.unitName(st, sel)} takes the hex and the braced ${UI.unitName(st, by)} on ${by.hex} deals ${fmt(e.amount)}.`); } }
    }
    out += rangeSvg + routeSvg;
    // Units
    const shown = st.phase === "deploy"
      ? st.units.filter((u) => u.team === dTeam).map((u) => Object.assign({}, u, { hex: ui.placements[u.uid] })).filter((u) => u.hex)
      : E.alive(st);
    for (const u of shown) {
      const [x, y] = pos(u.hex);
      const s = E.status(st, u), team = u.team === "N" ? "north" : "south";
      const isSel = ui.sel === u.uid || ui.deploySel === u.uid;
      out += `<g class="cell unit" data-hex="${u.hex}" data-uid="${u.uid}" opacity="${s.done ? 0.5 : 1}" data-op="${s.done ? 0.5 : 1}">`;
      if (isSel) out += ring(x, y, tr + 6, enemy && enemy.uid === u.uid ? theirs : mine, 2.5);
      if (s.braced) { out += ring(x, y, tr + 3.6, "var(--brace)", 3.2); keyNote("braced", `${UI.unitName(st, u)} is braced.`); }
      else if (s.bracedLast) { out += `<circle cx="${x}" cy="${y}" r="${tr + 3.6}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="4 3" pointer-events="none"/><circle cx="${x}" cy="${y}" r="${tr + 3.6}" fill="none" stroke="var(--brace)" stroke-width="3.2" stroke-dasharray="4 3" pointer-events="none"/>`; keyNote("bracedLast", `${UI.unitName(st, u)} braced last turn: ${fmt(s.stamNow !== null ? s.stamNow : s.stamNext)} Stamina now.`); }
      // Warm-up ring (6.16): gold on your units, plum on theirs; dashed while warming up, solid when ready to fire.
      const ready = u.sp === "charged", warm = u.sp === "warm";
      if (st.phase === "play" && (ready || warm)) {
        const col = u.team === v ? "var(--keeper)" : "var(--plum)", out2 = s.braced && ready ? tr + 7.5 : ready ? tr + 3.8 : tr + 3.5;
        out += ready ? ring(x, y, out2, col, 4.2) : ring(x, y, s.braced ? tr + 7.5 : out2, col, 2.6, "4 3");
        keyNote(u.team === v ? (ready ? "spReady" : "spWarm") : (ready ? "enemySpReady" : "enemySpWarm"), `${UI.unitName(st, u)}'s ${E.specialName(E.specialOf(st, u))} ${ready ? "is ready to fire this turn" : u.team === v ? "is warming up: it fires next turn" : "is warming up: it can fire on its next turn"}.`);
      }
      out += `<circle cx="${x}" cy="${y}" r="${tr}" fill="var(--${team})" stroke="${u.fk ? "var(--keeper)" : `var(--${team}Dark)`}" stroke-width="${u.fk ? 3 : 1.2}"/>`;
      if (iconsOnly) out += iconShape(iconKey(st.rs, u.card), x, y, tr * 0.42, "#fff", 1.8);
      else {
        out += iconShape(iconKey(st.rs, u.card), x, y - 3.5, tr * 0.33, "#fff", 1.6);
        out += `<text class="hp" data-hp="${fmt(s.hp)}" x="${x}" y="${(y + tr * 0.76).toFixed(1)}" text-anchor="middle" font-size="${(tr * 0.55).toFixed(1)}" font-weight="600" fill="#fff" font-family="var(--num)">${fmt(s.hp)}</text>`;
      }
      if (dupLabel(st, u)) out += `<text x="${x + tr - 1}" y="${y + tr + 3}" text-anchor="middle" font-size="8" font-weight="700" fill="var(--ink)" font-family="var(--num)">${esc(u.id.replace(/^[A-Z]+/, ""))}</text>`;
      out += `</g>`;
    }
    if (rt && sel) out += ghostToken(st, sel, rt.end);
    // It can hit you (section 9): four sight marks round each of your units the tapped enemy can hit now.
    if (ep) for (const uid of ep.canHit) {
      const t = E.unitByUid(st, uid), [x, y] = pos(t.hex);
      let m = "";
      for (const deg of [45, 135, 225, 315]) { const a = (deg * Math.PI) / 180, c = Math.cos(a), s2 = Math.sin(a); m += `M${(x + c * (tr + 3)).toFixed(1)} ${(y + s2 * (tr + 3)).toFixed(1)}L${(x + c * (tr + 10)).toFixed(1)} ${(y + s2 * (tr + 10)).toFixed(1)}`; }
      out += `<path d="${m}" stroke="#fff" stroke-width="6.1" stroke-linecap="round" pointer-events="none"/><path d="${m}" stroke="${theirs}" stroke-width="3.6" stroke-linecap="round" pointer-events="none"/>`;
      keyNote("canHit", `${UI.unitName(st, enemy)} can hit ${UI.unitName(st, t)} from where it stands.`);
    }
    if (opts && ui.drag && ui.drag.active) for (const uid of opts.swaps) { const f = E.unitByUid(st, uid); const [x, y] = pos(f.hex); out += `<circle cx="${x}" cy="${y}" r="${tr + 6}" fill="none" stroke="var(--move)" stroke-width="2.5" stroke-dasharray="5 3" pointer-events="none"/>`; }
    // Firing a special (5c): legal targets ringed as Attack's are; Arc Hit outlines its arc around the chosen target.
    if (opts && ui.armed === "special" && opts.special) {
      const list = spTargets(st, sel, opts), chosen = ui.sheet && ui.sheet.kind === "special" ? list.find((x) => spKey(x) === ui.sheet.target) : null;
      const arcFor = chosen || (ui.spHover && list.find((x) => spKey(x) === ui.spHover));
      if (arcFor && arcFor.arc) for (const h of arcFor.arc) { const [x, y] = pos(h); out += `<polygon points="${hexPts(x, y, R - 1.5)}" fill="none" stroke="var(--keeper)" stroke-width="3" pointer-events="none"/>`; }
      out += rideMarks(st, sel, opts, list, chosen);
      for (const p of list) {
        const on = !!chosen && spKey(chosen) === spKey(p);
        if (p.centre && !p.target) {   // Brief 041: a hex centre (empty or a friend's): the same ring, dashed, on the hex
          const [x, y] = pos(p.centre);
          out += ring(x, y, tr + 6, "var(--attack)", on ? 4.5 : 3, "5 3");
          keyNote("arcCentre", `Dashed ring: ${UI.unitName(st, sel)}'s Arc Hit can be aimed at that hex. Every enemy in its arc is hit; a unit of yours there is never hit.`);
          continue;
        }
        const t = E.unitByUid(st, p.target); const [x, y] = pos(t.hex);
        out += ring(x, y, tr + 6, "var(--attack)", on ? 4.5 : 3);
      }
    }
    if (opts && ui.armed !== "special" && !(ui.drag && ui.drag.active)) {
      for (const a of targetsFor(opts, ui.armed)) {
        const t = E.unitByUid(st, a.target); const [x, y] = pos(t.hex);
        const on = ui.sheet && ui.sheet.kind === "attack" && ui.sheet.target === a.target;
        out += ring(x, y, tr + 6, "var(--attack)", on ? 4.5 : 3);
      }
    }
    out += flagPills + badges;   // the flag pills and badges sit over tokens
    // Brief 039 §3: while an attack, Reach, special or pull is previewed, the attacker's own line, complete and still.
    let aim = "";
    if (opts && sel && ui.sheet) {
      const A = pos(sel.hex), line = UI.lineKind(st.rs, sel.card), t = ui.sheet.target && E.unitByUid(st, ui.sheet.target);
      const at = ui.sheet.kind === "attack" && t && opts.attacks.find((x) => x.target === t.uid);
      if (at && at.trample && at.trample.swap) { aim = FXD.trampleAim(A, pos(t.hex), line, R * AP); keyNote("trample", `If ${UI.unitName(st, t)} survives, it tramples ${UI.unitName(st, sel)} for ${fmt(at.trample.amount)} and they swap: you'd stand on ${t.hex}.`); }   // Brief 012: frame 29
      else if (at) aim = FXD.strike({ shape: line, from: A, to: pos(t.hex) }, 1);
      else if (ui.sheet.kind === "special" && t && opts.special) {
        const p = spPick(st, sel, opts, t.uid), kind = E.specialOf(st, sel), shp = FXD.SPECIAL_LINE[kind] || "cut";
        const hits = ((p && p.hits) || []).map((h) => E.unitByUid(st, h.uid)).filter((x) => x && x.hex);
        if (p && kind === "charge") aim = FXD.chargeAim(p.path.map(pos), pos(t.hex), p.headOn);
        else if (p && kind === "breakaway") aim = FXD.breakawayAim(p.path.map(pos), (p.over || []).map((uid) => E.unitByUid(st, uid)).filter((x) => x && x.hp > 0).map((x) => pos(x.hex)), pos(t.hex), R * AP);
        else if (p && shp === "arc") aim = FXD.strike({ shape: "arc", from: A, targets: hits.map((x) => pos(x.hex)), gold: true }, 1);
        else if (p && kind === "skewer") aim = FXD.strike({ shape: "thrust", from: A, to: pos((hits[hits.length - 1] || t).hex), gold: true }, 1);
        else if (p) aim = FXD.strike({ shape: shp, from: A, to: pos(t.hex), gold: true }, 1);
      } else if (ui.sheet.kind === "special" && !t && opts.special && String(ui.sheet.target).charAt(0) === "@") {   // Brief 041: the blade through the centre hex and every unit hit
        const p = spPick(st, sel, opts, ui.sheet.target);
        if (p) aim = FXD.strike({ shape: "arc", from: A, targets: [pos(p.centre)].concat(p.hits.map((h) => E.unitByUid(st, h.uid)).filter((x) => x && x.hex).map((x) => pos(x.hex))), gold: true }, 1);
      } else if (ui.sheet.kind === "pull" && opts.pull) aim = FXD.strike({ shape: line, from: A, to: pos(G.FLAG[E.foeOf(sel.team)]) }, 1);
      if (aim) aim = `<g class="fxaim" pointer-events="none">${aim}</g>`;
    }
    svg.innerHTML = `<defs><clipPath id="fieldclip">${clip}</clipPath>
      <pattern id="hatch" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#c62828" stroke-width="1.5" stroke-opacity="0.55"/></pattern></defs>` + out + aim + `<g id="fxlayer" pointer-events="none"></g>`;
    fxPaint();   // Brief 039: the beats playing, over the field just drawn
  }
  function dupLabel(st, u) {
    if (u.fk) return false;
    return st.units.some((o) => o !== u && o.team === u.team && !o.fk && o.card === u.card);
  }

  /** Where the field's drawing sits inside its scroll area (its centring margins). An <svg> has no offsetLeft/offsetTop,
      so they are read from the margins applyZoom sets (Build 20 fix: reading offsetTop gave NaN and every scroll jumped
      to the top of the field). */
  const svgOff = (svg) => [parseFloat(svg.style.marginLeft) || 0, parseFloat(svg.style.marginTop) || 0];
  /** Scroll the field so a hex is in view (smoothly), and keep edge markers and fades up to date. */
  /** Brief 012: the hex halfway between `team`'s flag and the centre (where 9v9 and 13v13 open). */
  function ownHalf(team) {
    const G = fld(), f = G.FLAG[team || "N"], c = G.centre, d = G.dist(f, c);
    return G.CELLS.filter((h) => G.dist(h, f) + G.dist(h, c) === d).sort((a, b) => Math.abs(G.dist(a, f) - d / 2) - Math.abs(G.dist(b, f) - d / 2))[0] || c;
  }
  function revealHex(h, center) {
    const sc = $("fieldscroll"), svg = $("board");
    if (!sc || !svg.clientHeight) return;
    const k = svg.clientHeight / boardH(), y = pos(h)[1] * k + svgOff(svg)[1], x = pos(h)[0] * k + svgOff(svg)[0];
    const top = sc.scrollTop, vis = sc.clientHeight, left = sc.scrollLeft, visW = sc.clientWidth;
    const inY = y > top + 70 && y < top + vis - 70, inX = x > left + 50 && x < left + visW - 50;
    if (!center && inY && inX) return;
    const to = { behavior: center ? "auto" : "smooth" };
    if (center || !inY) to.top = Math.max(0, y - vis / 2);
    if (sc.scrollWidth > visW + 2 && (center || !inX)) to.left = Math.max(0, x - visW / 2);
    sc.scrollTo(to);
  }
  /** The hexes a preview is about besides the unit: its target, a special's other targets, the flag it pulls. */
  function previewHexes() {
    const st = App.st, ui = App.ui, sh = ui.sheet, out = [];
    if (!sh) return out;
    const t = sh.target && E.unitByUid(st, sh.target);
    if ((sh.kind === "attack" || sh.kind === "special") && t) out.push(t.hex);
    if (sh.kind === "special") { const o = selOptions(), sel = E.unitByUid(st, ui.sel), p = o && o.special && sel && spPick(st, sel, o, sh.target); if (p) { for (const hh of p.hits) { const x = E.unitByUid(st, hh.uid); if (x && x.hex) out.push(x.hex); } if (p.path) out.push(...p.path); if (p.centre) out.push(p.centre); } }
    if (sh.kind === "pull" && ui.sel) out.push(fld().FLAG[E.foeOf(E.unitByUid(st, ui.sel).team)]);
    return out;
  }
  /** Put the unit and everything its preview is about in the part of the field above the sheet (phone). The field
      has scroll room below its last row while a sheet is open (fieldRoom), so a unit on the last rows can come up too. */
  function revealAbove(h) {
    const sc = $("fieldscroll"), svg = $("board"), sh = $("sheet");
    if (!svg.clientHeight || window.innerWidth >= 900) return;
    fieldRoom();
    const k = svg.clientHeight / boardH(), ys = [h, ...previewHexes()].map((x) => pos(x)[1] * k);
    const lo = Math.min(...ys), hi = Math.max(...ys), m = R * k + 8;   // a hex and a little air
    const vis = sc.clientHeight - (!sh.hidden && sh.parentNode === $("fieldwrap") ? sh.getBoundingClientRect().height : 0);
    let top = hi - lo + 2 * m <= vis ? (lo + hi) / 2 - vis / 2 : lo - m;
    top = Math.max(0, Math.min(top, sc.scrollHeight - sc.clientHeight));
    sc.scrollTo({ top, behavior: "smooth" });
  }
  function updateEdges() {
    const st = App.st, sc = $("fieldscroll"), svg = $("board");
    if (!st || App.view !== "play" || !svg.clientHeight) return;
    const top = sc.scrollTop, vis = sc.clientHeight, k = svg.clientHeight / boardH();
    $("fadeTop").style.opacity = top > 2 ? 1 : 0;
    $("fadeBottom").style.opacity = top + vis < sc.scrollHeight - 2 ? 1 : 0;
    const above = { N: 0, S: 0 }, below = { N: 0, S: 0 }, flags = { up: [], down: [] };
    const units = st.phase === "deploy" ? [] : E.alive(st);
    for (const u of units) { const y = pos(u.hex)[1] * k; if (y < top + 30) above[u.team]++; else if (y > top + vis - 30) below[u.team]++; }
    for (const t of ["N", "S"]) { const y = pos(fld().FLAG[t])[1] * k; if (y < top + 30) flags.up.push(t); else if (y > top + vis - 30) flags.down.push(t); }
    const chip = (t, n) => `<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="${teamColor(t)}"/><text x="10" y="14" text-anchor="middle" font-size="11" font-weight="600" fill="#fff" font-family="var(--num)">${n}</text></svg>`;
    const label = (cnt, fl) => ["N", "S"].filter((t) => cnt[t]).map((t) => `${cnt[t]} ${sideName(t)} unit${cnt[t] > 1 ? "s" : ""}`).concat(fl.map((t) => `${sideName(t)} flag`)).join(", ");
    const fill = (el, cnt, fl, dir) => {
      const parts = ["N", "S"].filter((t) => cnt[t]).map((t) => chip(t, cnt[t])).concat(fl.map((t) => ic("flag", 15, teamColor(t))));
      el.hidden = !parts.length;
      if (parts.length) { el.innerHTML = parts.join(""); el.setAttribute("aria-label", `More field ${dir}: ${label(cnt, fl)}`); }
    };
    fill($("edgeTop"), above, flags.up, "above");
    fill($("edgeBottom"), below, flags.down, "below");
  }

  // ---------- Field zoom, gestures, hot-seat views and the turn cue (Brief 018, Approved UI v4) ----------
  /* Zoom is k, screen px per field unit (a hex is 2R = 60 units wide, so k = 1 is "close", 60 px hexes). ui.zoom null
     means "far" (fill the width on a phone, the whole field on desktop) and follows the screen size. */
  // The Editor, 22 Nov (second review of #54): "zoom in" goes to 100 px hexes on every format and screen. Pinch reaches 120 px.
  const K_CLOSE = 100 / (2 * R), K_MAX = 120 / (2 * R);
  /* The Editor, 23 Nov (fourth review): on a phone "zoom in" is the field's width (the old far view) and "zoom out" is
     the whole field; a phone starts zoomed in. Desktop: in = 100 px hexes, out = the whole field, starts zoomed out. */
  // Brief 012 (decision D): fields wider than 7v7's 9 columns (9v9, 13v13) open with 7v7's hexes, not the whole width.
  const kWidth = () => { const v = viewBox(), cols = Math.min(fld().NCOL, 9); return v.w ? Math.min(v.w, 560) / ((1.5 * (cols - 1) + 2) * R + 2 * PAD) : 1; };
  const kClose = () => (wide() ? K_CLOSE : kWidth());
  const viewBox = () => { const w = $("fieldwrap"); return { w: w.clientWidth, h: w.clientHeight }; };
  function kFar() {
    const v = viewBox();
    if (!v.w) return 1;
    // The whole field in view, phone and desktop (the Editor: third and fourth reviews of #54, closing F018-2).
    return Math.min(v.w / boardW(), v.h / boardH(), kWidth());
  }
  /** Where a match starts and what "no zoom chosen" means: the whole field on desktop, the field's width on a phone. */
  const kDefault = () => (wide() ? kFar() : kClose());
  function kMin() { const v = viewBox(); return Math.min(kFar(), v.w / boardW(), v.h / boardH()); }
  const clampK = (k) => Math.max(kMin(), Math.min(K_MAX, k));
  const curK = () => (App.ui.zoom == null ? kDefault() : clampK(App.ui.zoom));
  const hexPx = () => 2 * R * curK();
  /** Deployment (the Editor, 23 Nov): the deploying side's half of the field fills the view, its own end in view, on
      phone and desktop alike (no nearer than "zoom in", no further than "zoom out"). */
  function deployFit() {
    const t = App.ui.deployView, v = viewBox();
    if (!v.w) return;
    App.ui.deployView = null;
    const k = Math.max(kFar(), Math.min(kClose(), v.w / boardW(), v.h / (boardH() / 2)));
    App.ui.zoom = Math.abs(k - kDefault()) < 1e-6 ? null : k;
    App.ui.scrollEnd = t;
  }
  /** Size the field for the current zoom; redraw when icons-only switches (Brief 018 §8). */
  function applyZoom() {
    const svg = $("board"), sc = $("fieldscroll"), k = curK(), v = viewBox();
    if (!App.st || !v.w) return;
    const w = boardW() * k, h = boardH() * k;
    svg.style.width = w.toFixed(1) + "px"; svg.style.height = h.toFixed(1) + "px";
    svg.style.marginLeft = svg.style.marginRight = w < v.w ? ((v.w - w) / 2).toFixed(1) + "px" : "0";
    svg.style.marginTop = h < v.h && App.ui.zoom != null ? ((v.h - h) / 2).toFixed(1) + "px" : "0";
    sc.classList.toggle("panx", w > v.w + 1);
    if ((hexPx() < 50) !== !!App.ui.iconsOnly && App.view === "play") renderBoard();
    renderZoomBtn(); renderHexPill();
  }
  // ---- Brief 042: the hex size readout, a tuning tool (Settings → FIELD → Hex size; kept on this phone only) ----
  const hexPillOn = () => Store.local("hexSize") === true;
  /** The zoom state's word: default (no zoom chosen), in, out, or custom (a pinch, the wheel or the deployment fit
      landing anywhere else). */
  function zoomWord() {
    if (App.ui.zoom == null) return "default";
    const k = curK(), near = (x) => Math.abs(k - x) / x < 1e-3;
    return near(kClose()) ? "in" : near(kFar()) ? "out" : "custom";
  }
  /** The readout's line: the hex's width corner to corner (hexPx, CSS px), the field area, the screen's pixel ratio,
      the match's format and the zoom state. */
  function hexLine() {
    const v = viewBox(), r = window.devicePixelRatio || 1, o = (App.match && App.match.opts) || {};
    const fm = o.format ? formatOf(o.format) : FORMATS.find((f) => f.size === o.size) || formatOf(null);
    return `Hex ${Math.round(hexPx())} px \u00b7 view ${Math.round(v.w)} \u00d7 ${Math.round(v.h)} \u00b7 \u00d7${Number.isInteger(r) ? r : r.toFixed(2)} \u00b7 ${sizeLabel(fm)} \u00b7 ${zoomWord()}`;
  }
  function renderHexPill() {
    const el = $("hexpill"); if (!el) return;
    const on = hexPillOn() && App.view === "play" && !!App.st && !!viewBox().w;
    el.hidden = !on;
    if (!on) return;
    const line = hexLine();
    el.dataset.line = line;
    if (!(App.ui.hexCopied > Date.now())) el.textContent = line;
  }
  async function copyHexLine() {
    const el = $("hexpill"), line = el.dataset.line || hexLine();
    try { await navigator.clipboard.writeText(line); } catch (e) {
      const ta = document.createElement("textarea"); ta.value = line; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (err) { /* nothing more to try */ } ta.remove();
    }
    App.ui.hexCopied = Date.now() + 1000; el.textContent = "Copied";
    clearTimeout(App.ui.hexCopyTimer);
    App.ui.hexCopyTimer = setTimeout(() => { App.ui.hexCopied = 0; renderHexPill(); }, 1000);
  }
  /** The board point (field units) under a point of the field view (px from its top left). */
  function boardAt(fx, fy) {
    const sc = $("fieldscroll"), svg = $("board"), k = curK();
    return [(sc.scrollLeft + fx - svgOff(svg)[0]) / k, (sc.scrollTop + fy - svgOff(svg)[1]) / k];
  }
  /** Zoom to k keeping board point bp at view point (fx, fy). */
  function zoomTo(k, bp, fx, fy) {
    App.ui.zoom = clampK(k);
    applyZoom();
    const sc = $("fieldscroll"), svg = $("board"), kk = curK();
    sc.scrollLeft = bp[0] * kk + svgOff(svg)[0] - fx;
    sc.scrollTop = bp[1] * kk + svgOff(svg)[1] - fy;
    requestAnimationFrame(updateEdges);
  }
  /** The zoom button (§6): snaps to close (on the selected unit, else the view's centre) or far, 250 ms. */
  function zoomStep(dir) {
    const v = viewBox(), k0 = curK(), inward = dir ? dir > 0 : k0 < kClose() * 0.98;
    const k1 = inward ? kClose() : kFar();
    const c = [v.w / 2, v.h / 2], from = boardAt(c[0], c[1]);
    const sel = App.ui.sel && E.unitByUid(App.st, App.ui.sel);
    const to = inward && sel && sel.hp > 0 && sel.hex ? pos(sel.hex) : from;
    const t0 = performance.now(), dur = reduced() ? 0 : 250;
    const step = (now) => {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const k = k0 * Math.pow(k1 / k0, e), bp = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
      zoomTo(k, bp, c[0], c[1]);
      if (t < 1) requestAnimationFrame(step); else { App.ui.zoom = Math.abs(k1 - kDefault()) < 1e-6 ? null : k1; applyZoom(); }
    };
    requestAnimationFrame(step);
  }
  const ZOOM_IN = '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M8.5 12h7"/><path d="M12 8.5v7"/>';
  const ZOOM_OUT = '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M8.5 12h7"/>';
  P.zoomIn = ZOOM_IN; P.zoomOut = ZOOM_OUT;
  P.showField = '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4z"/><path d="M12 8v8"/><path d="M8.5 10l7 4"/><path d="M15.5 10l-7 4"/>';
  function renderZoomBtn() {
    const b = $("zoombtn"); if (!b) return;
    // "Within 10% of each other": the gap measured against the smaller of the two (7v7 on a 393 px phone: 54 and 60 px
    // hexes, 11% apart, so the button shows).
    const far = kFar(), close = kClose(), hide = Math.abs(far - close) / Math.min(far, close) < 0.1;
    b.hidden = hide;
    const inward = curK() < kClose() * 0.98, want = inward ? "in" : "out";
    if (b.dataset.dir !== want) { b.dataset.dir = want; b.innerHTML = ic(inward ? "zoomIn" : "zoomOut", 20); b.setAttribute("aria-label", inward ? "Zoom in" : "Zoom out"); }
  }
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---- Gestures (§6): one finger pans, two pinch; a touch that moves more than 8 px is never a tap ----
  const GS = { pts: new Map(), mode: null, sx: 0, sy: 0, sl: 0, stp: 0, vx: 0, vy: 0, lt: 0, lx: 0, ly: 0 };
  const blockTaps = (ms) => { App.ui.tapBlock = Date.now() + (ms || 350); };
  const tapsBlocked = () => Date.now() < (App.ui.tapBlock || 0);
  /** A pointer's position in the field view, in its own (unturned) coordinates: in view 3 on South's turn the whole
      screen is turned, so physical movement runs the other way. */
  function local(x, y) {
    const r = $("fieldscroll").getBoundingClientRect();
    return App.ui.rot ? [r.right - x, r.bottom - y] : [x - r.left, y - r.top];
  }
  /** Once a gesture is a pan or a pinch, the field area holds its fingers: a redraw replaces the hexes under them, and
      a finger whose element is gone would stop reporting (review of #54: a pinch that started on your own unit did nothing). */
  function holdPointers() {
    const sc = $("fieldscroll");
    for (const id of GS.pts.keys()) { try { sc.setPointerCapture(id); } catch (err) { /* finger already lifted */ } }
  }
  function gDown(e) {
    if (App.view !== "play" || !App.st || (e.pointerType === "mouse" && e.button !== 0)) return;
    GS.pts.set(e.pointerId, local(e.clientX, e.clientY));
    const sc = $("fieldscroll");
    if (GS.pts.size === 1) {
      const [x, y] = GS.pts.get(e.pointerId);
      Object.assign(GS, { mode: App.ui.drag ? "drag" : "tap", sx: x, sy: y, sl: sc.scrollLeft, stp: sc.scrollTop, vx: 0, vy: 0, lt: performance.now(), lx: x, ly: y });
      cancelAnimationFrame(GS.inertia);
    } else if (GS.pts.size === 2) {
      // A second finger cancels any tap, preview drag or swap in progress.
      if (App.ui.drag) { const was = App.ui.drag.active; App.ui.drag = null; if (was) { App.ui.ghost = null; render(); } }
      const [a, b] = [...GS.pts.values()];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      Object.assign(GS, { mode: "pinch", d0: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k0: curK(), bp: boardAt(m[0], m[1]) });
      blockTaps(); holdPointers();
    }
  }
  function gMove(e) {
    if (!GS.pts.has(e.pointerId)) return;
    const p = local(e.clientX, e.clientY); GS.pts.set(e.pointerId, p);
    const sc = $("fieldscroll");
    if (GS.mode === "tap" && !App.ui.drag && Math.hypot(p[0] - GS.sx, p[1] - GS.sy) > 8) { GS.mode = "pan"; blockTaps(); holdPointers(); }
    if (GS.mode === "pan") {
      e.preventDefault();
      sc.scrollLeft = GS.sl - (p[0] - GS.sx); sc.scrollTop = GS.stp - (p[1] - GS.sy);
      const now = performance.now(), dt = Math.max(1, now - GS.lt);
      GS.vx = 0.7 * GS.vx + 0.3 * ((p[0] - GS.lx) / dt); GS.vy = 0.7 * GS.vy + 0.3 * ((p[1] - GS.ly) / dt);
      GS.lt = now; GS.lx = p[0]; GS.ly = p[1];
    } else if (GS.mode === "pinch" && GS.pts.size >= 2) {
      e.preventDefault();
      const [a, b] = [...GS.pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      zoomTo(GS.k0 * d / GS.d0, GS.bp, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
  }
  function gUp(e) {
    if (!GS.pts.has(e.pointerId)) return;
    GS.pts.delete(e.pointerId);
    if (GS.mode === "pan" || GS.mode === "pinch") blockTaps();
    if (GS.pts.size) { if (GS.mode === "pinch") GS.mode = "lifting"; return; }
    if (GS.mode === "pan" && e.type === "pointerup" && performance.now() - GS.lt < 80) {
      const sc = $("fieldscroll"); let vx = GS.vx * 16, vy = GS.vy * 16;
      const glide = () => { vx *= 0.94; vy *= 0.94; sc.scrollLeft -= vx; sc.scrollTop -= vy; if (Math.abs(vx) + Math.abs(vy) > 0.5) GS.inertia = requestAnimationFrame(glide); };
      GS.inertia = requestAnimationFrame(glide);
    }
    GS.mode = null;
  }
  function gWheel(e) {
    if (App.view !== "play" || !App.st) return;
    e.preventDefault();
    const [fx, fy] = local(e.clientX, e.clientY);
    zoomTo(curK() * Math.exp(-e.deltaY * 0.0015), boardAt(fx, fy), fx, fy);
  }

  // ---- Hot-seat views (§3, §4) ----
  const VIEWS3 = [["handoff", "Handoff", "Pass the phone. North stays at the top."], ["flip", "Flip", "Pass the phone. The field turns so your flag is always at the bottom."], ["table", "Face to Face", "Phone flat between you. The screen turns to face whoever is playing."]];
  /** The view this match is shown in: always Handoff unless both players are human; Face to Face only under 900 px. */
  function hsView() {
    const m = App.match;
    if (!m || !bothHuman()) return "handoff";
    const v = m.view || "handoff";
    return v === "table" && wide() ? "handoff" : v;
  }
  function moverNow() {
    const st = App.st;
    if (!st) return "N";
    if (st.phase === "play") return st.toMove;
    if (st.phase === "deploy") return deployTeam() || App.ui.lastMover || "N";
    return App.ui.lastMover || "N";
  }
  /** How the screen should be for the side to move: flip = the field drawn turned; rot = the interface turned (view 3). */
  function wantOrient() {
    const v = hsView(), t = moverNow();
    if (v === "flip") return { flip: t === "N", rot: false };
    if (v === "table") return { flip: t === "N", rot: t === "S" };
    return { flip: false, rot: false };
  }
  /** Put the orientation in place now (no animation), keeping the same part of the field in view. */
  function setOrient(w) {
    const ui = App.ui, sc = $("fieldscroll"), v = viewBox();
    const flipChanged = !!ui.flip !== w.flip;
    const c = flipChanged && App.st ? boardAt(v.w / 2, v.h / 2) : null;
    ui.flip = w.flip; ui.rot = w.rot;
    document.body.classList.toggle("turned", !!w.rot);
    if (c) { renderBoard(); const k = curK(), svg = $("board"); sc.scrollLeft = (boardW() - c[0]) * k + svgOff(svg)[0] - v.w / 2; sc.scrollTop = (boardH() - c[1]) * k + svgOff(svg)[1] - v.h / 2; }
  }
  /** The turn animation (§4): view 2 spins the field 180° about the middle of the view; view 3 turns everything but
      the field (the field is turned back the other way meanwhile, so it stays put). 400 ms; at once with reduced motion. */
  function turnAnim(w, done) {
    const ui = App.ui, sc = $("fieldscroll"), svg = $("board"), body = document.body;
    if (reduced()) { setOrient(w); done(); return; }
    ui.anim = true; renderTag();
    const finish = () => {
      for (const el of [svg, sc, body]) { el.style.transition = "none"; el.style.transform = ""; el.style.transformOrigin = ""; }
      setOrient(w);
      void body.offsetWidth;
      for (const el of [svg, sc, body]) el.style.transition = "";
      ui.anim = false; done();
    };
    const ease = "transform 400ms ease-in-out";
    if (w.rot !== !!ui.rot) {
      body.style.transition = "none"; body.style.transformOrigin = "50% 50%";
      body.style.transform = w.rot ? "rotate(0deg)" : "rotate(180deg)";
      body.classList.remove("turned");
      void body.offsetWidth;
      body.style.transition = ease; sc.style.transition = ease;
      body.style.transform = w.rot ? "rotate(180deg)" : "rotate(0deg)";
      sc.style.transform = w.rot ? "rotate(-180deg)" : "rotate(180deg)";
    } else {
      const v = viewBox();
      svg.style.transformOrigin = `${(sc.scrollLeft + v.w / 2 - svgOff(svg)[0]).toFixed(1)}px ${(sc.scrollTop + v.h / 2 - svgOff(svg)[1]).toFixed(1)}px`;
      svg.style.transition = ease; void svg.offsetWidth;
      svg.style.transform = "rotate(180deg)";
    }
    setTimeout(finish, 420);
  }

  // ---- The turn cue (§2): the edge tag ----
  /** The turn the tag is about: play turns, and each side's hot-seat deployment once its cover is down. */
  function tagKey() {
    const st = App.st;
    if (!st || App.ui.cover) return null;   // every game type (the Editor, 23 Nov: bot games, watch and replay too)
    if (st.phase === "play") return "P" + st.turn + st.toMove;
    if (st.phase === "deploy" && deployTeam()) return "D" + deployTeam();
    return null;
  }
  function renderTag() {
    const el = $("edgetag"); if (!el) return;
    const st = App.st, key = tagKey();
    // The Editor, 22 Nov (review of #54): the tag stays up for the whole turn; it goes when the turn passes.
    const show = !!key && !App.ui.anim && App.view === "play";
    if (key && st) {
      const t = st.phase === "play" ? st.toMove : deployTeam(), bg = SK.tagColor ? SK.tagColor(t) : LIGHT[t];
      el.className = "edgetag " + (t === "N" ? "n" : "s");
      el.style.background = bg; el.style.color = SK.tagInk ? SK.tagInk(bg) : "#1f2421";
      el.textContent = `${st.names[t]} ${st.phase === "play" ? "plays" : "deploys"}`;
      // Desktop (third review): the tag hangs under its side's name in the scoreboard, never off at the field's far edge.
      const names = document.querySelectorAll("#topbar .tb-row .tb-name"), nm = names[t === "N" ? 0 : 1], fw = $("fieldwrap");
      el.style.left = el.style.right = "";
      el.classList.toggle("float", wide() && !!nm);
      if (wide() && nm) {
        const r = nm.getBoundingClientRect(), f = fw.getBoundingClientRect(), pad = 12;
        if (t === "N") el.style.left = Math.max(0, r.left - f.left - pad) + "px";
        else el.style.right = Math.max(0, f.right - r.right - pad) + "px";
      }
    }
    el.classList.toggle("up", !show);
    el.setAttribute("aria-hidden", show ? "false" : "true");
  }

  // ---------- Drawing: top bar (UI v2, Brief 009) ----------
  /** Title row (FLAGFALL: Arena + Options) over the scoreboard. Every number is read from the engine's state. */
  function renderTopbar() {
    const st = App.st, g = st.rs.game;
    const fl = { N: +fmt(E.flagShown(st, "N")), S: +fmt(E.flagShown(st, "S")) };   // the rope measures flag HP only, never the pool
    const total = fl.N + fl.S, pct = total ? (100 * fl.N) / total : 50;
    const active = st.phase === "play" ? st.toMove : st.phase === "deploy" ? deployTeam() : null;
    const op = (t) => (!active || active === t ? 1 : 0.55);
    const count = (t) => st.units.filter((u) => u.team === t).length;
    const alive = (t) => (st.phase === "deploy" ? count(t) : E.alive(st).filter((u) => u.team === t).length);
    const dots = (t) => `<div class="dots" role="img" aria-label="${sideName(t)}: ${alive(t)} of ${count(t)} units on the field" style="justify-content:${t === "N" ? "flex-start" : "flex-end"}">${Array.from({ length: count(t) }, (_, i) => `<span style="${i < alive(t) ? `background:${LIGHT[t]}` : `border:1px solid ${LIGHT[t]};opacity:.6`}"></span>`).join("")}</div>`;
    let centre;
    if (st.phase === "play") {
      const max = E.commandFor(st, st.toMove), n = Math.max(E.commandFor(st, st.toMove, "full"), max), left = st.cmd;   // Brief 035: the one Command reader
      centre = `<div class="squares${n > 14 ? " many" : ""}" role="img" aria-label="${fmt(left)} of ${fmt(max)} Command left">${Array.from({ length: n }, (_, i) => {
        const bg = i + 1 <= left + EPS ? "var(--card)" : i < left ? "linear-gradient(to right, var(--card) 50%, rgba(248,249,245,.25) 50%)" : i < max ? "rgba(248,249,245,.25)" : "transparent";
        return `<span style="background:${bg}${i >= max ? ";border:1px dashed rgba(248,249,245,.18)" : ""}"></span>`;
      }).join("")}</div>`;
    } else if (st.phase === "deploy") centre = `<div class="tb-phase">DEPLOY</div>`;
    else centre = `<div class="tb-phase">FULL TIME</div>`;
    const end = (t) => {
      const num = `<span class="num" style="opacity:${op(t)}">${fl[t]}</span>`, f = ic("flag", 18, LIGHT[t], t === "S" ? ' style="transform:scaleX(-1)"' : "");
      return `<div class="tb-end" role="img" aria-label="${sideName(t)} flag HP ${fl[t]}">${t === "N" ? f + num : num + f}</div>`;
    };
    const who = (t) => `<span role="img" aria-label="${isBot(t) ? "Computer" : "Player"}" style="display:inline-flex">${ic(isBot(t) ? "bot" : "person", 15)}</span>`;
    $("topbar").innerHTML = `<div class="tb-title"><div class="tb-brand">FLAGFALL<span>: Arena</span></div>
        <button type="button" class="tb-options" id="optionsbtn" data-act="options" aria-label="Options" aria-haspopup="menu" aria-expanded="${App.ui.menu ? "true" : "false"}">${ic("menu", 22)}</button></div>
      <div class="tb-rule"></div>
      <div class="tb-board">
        <div class="tb-row">
          <div class="tb-name" style="color:${LIGHT.N};opacity:${op("N")}">${who("N")}<span>${esc(st.names.N)}</span></div>
          <div class="tb-turn num" role="img" aria-label="Turn ${st.turn} of ${E.turnLimit(st)}">${ic("hourglass", 13)}${st.turn}/${E.turnLimit(st)}</div>
          <div class="tb-name" style="color:${LIGHT.S};opacity:${op("S")};justify-content:flex-end"><span>${esc(st.names.S)}</span>${who("S")}</div></div>
        <div style="display:flex;align-items:center;gap:10px">${end("N")}
          <div style="flex:1"><div class="rope" role="img" aria-label="Flag HP balance: North ${fl.N}, South ${fl.S}" style="background:linear-gradient(to right, var(--north) 0%, var(--north) ${pct.toFixed(1)}%, var(--south) ${pct.toFixed(1)}%, var(--south) 100%)"><div class="knot" style="left:${pct.toFixed(1)}%"></div></div></div>
          ${end("S")}</div>
        <div class="tb-row">${dots("N")}${centre}${dots("S")}</div>
        ${active ? `<div class="underline" role="img" aria-label="${sideName(active)} to move" style="${active === "N" ? "left" : "right"}:0;background:${LIGHT[active]}"></div>` : ""}
      </div>`;
    const mb = $("menubtn");   // Brief 025 §2: on a phone the same Options button sits on the field, top left
    if (mb) { if (!mb.innerHTML) mb.innerHTML = ic("menu", 20); mb.setAttribute("aria-expanded", App.ui.menu ? "true" : "false"); }
  }
  /** The Options button the player can see: on the field (phone) or in the title bar (desktop). */
  const optionsButton = () => [$("menubtn"), $("optionsbtn")].find((b) => b && b.offsetWidth) || $("optionsbtn");

  // ---------- Options menu (UI v2, Brief 009) ----------
  const shortBrain = (b) => String((b && b.name) || "").replace(/\s*\(.*\)\s*$/, "");
  function renderMenu() {
    const el = $("menu"), dim = $("menudim"), st = App.st, m = App.match;
    if (!App.ui.menu || App.view !== "play" || !st || !m) { el.hidden = true; dim.hidden = true; return; }
    const fm = formatOf(m.opts.format), bots = ["N", "S"].filter(isBot);
    const nm = (t) => (isBot(t) ? "Bot" : st.names[t]);
    const preset = (D.PRESETS || []).some((p) => p.id === m.rs.id) || m.rs.id === D.DEFAULT_RULESET.id;
    const rsName = preset ? m.rs.id : m.rs.name;
    const brainNames = [...new Set(bots.map((t) => shortBrain(brainOf(t))))];
    const botPart = bots.length ? ` · ${bots.length > 1 ? "Bots" : "Bot"}: ${esc(brainNames.join(" vs "))}` : "";
    const ver = [V.game || "dev", V.build ? `Build ${V.build}` : null, V.preview ? `Preview of ${V.preview}` : null].filter(Boolean).join(" · ");
    const live = st.phase === "play" && !isBot(st.toMove);
    const item = (act, icon, label, cls) => `<button type="button" role="menuitem" class="mi${cls ? " " + cls : ""}" data-act="${act}">${ic(icon, 20)}<span>${esc(label)}</span></button>`;
    el.innerHTML = `<div class="mh"><div class="mh-text">
        <div class="mh-1">${esc(fm.label)} · ${esc(nm("N"))} vs ${esc(nm("S"))}</div>
        <div class="mh-2">Rule set ${esc(rsName)}${botPart}</div>
        ${m.opts.seed ? `<div class="mh-3">Seed ${esc(m.opts.seed)}</div>` : ""}
        ${ver ? `<div class="mh-3">${esc(ver)}${m.build && V.build && m.build !== V.build ? ` (started on Build ${esc(String(m.build))})` : ""}</div>` : ""}</div>
        <button type="button" class="iconbtn mh-close" data-act="menu-close" aria-label="Close options">${ic("close", 22)}</button></div>
      ${item("menu-match", "list", "Match log and record")}${item("menu-rules", "book", "Rules and unit data")}${item("menu-settings", "sliders", "Settings")}${item("menu-home", "home", "Home")}
      ${live ? `<div class="msep" role="separator"></div>${item("menu-surrender", "lowflag", `${sideName(st.toMove)} surrenders`, "danger")}` : ""}`;
    el.hidden = false; dim.hidden = false;
    // Open over the Options button, so ✕ lands near where Options was (phone: the field's top left, Brief 025; desktop:
    // over the centred button in the title bar).
    const btn = optionsButton(), r = btn && lrect(btn);
    if (r && r.width && btn.id === "menubtn") { el.style.top = Math.max(4, r.top - 4) + "px"; el.style.left = Math.max(4, r.left - 4) + "px"; el.style.right = "auto"; }
    else if (r && r.width) { el.style.left = ""; el.style.top = Math.max(4, r.top - 4) + "px"; el.style.right = Math.max(4, window.innerWidth - r.right - 8) + "px"; }
  }
  /** An element's box in the screen's own (unturned) coordinates: in view 3 on South's turn the screen is turned 180°. */
  function lrect(el) {
    const r = el.getBoundingClientRect();
    if (!App.ui.rot) return r;
    const W = window.innerWidth, Hh = window.innerHeight;
    return { top: Hh - r.bottom, bottom: Hh - r.top, left: W - r.right, right: W - r.left, width: r.width, height: r.height };
  }
  function openMenu() { App.ui.menu = true; renderTopbar(); renderMenu(); const f = $("menu").querySelector("[role=menuitem]"); if (f) f.focus(); }
  function closeMenu(refocus) {
    if (!App.ui.menu) return;
    App.ui.menu = false; renderMenu(); renderTopbar();
    if (refocus !== false) { const b = optionsButton(); if (b) b.focus(); }
  }

  // ---------- Drawing: unit bar ----------
  /** Stamina squares: filled = left, hollow = spent. `cost` (a move being previewed) shows in blue. `kind` "white"
      draws them for the red Attack button: left after the attack white, the part this attack spends faint. */
  function stamSquares(u, now, cost, kind) {
    const st = App.st, max = Math.max(E.baseStamina(st, u), now), out = [];   // the card's base Stamina (Brief 013)
    for (let i = 0; i < Math.ceil(max - EPS); i++) {
      const full = i + 1 <= now + EPS, half = !full && i < now - EPS;
      const afterFull = i + 1 <= now - cost + EPS, afterHalf = !afterFull && i < now - cost - EPS;
      let cls = kind === "white" ? "sq w" : kind === "ink" ? "sq k" : "sq";   // "ink": on the gold Special buttons
      if (cost > 0 && (full || half)) cls += afterFull ? " on" : afterHalf ? (full ? " halfcost" : " half") : " cost";
      else if (full) cls += " on"; else if (half) cls += " half";
      out.push(`<span class="${cls}"></span>`);
    }
    return `<span class="sqs" role="img" aria-label="Stamina ${fmt(now)} of ${fmt(max)}${cost ? `, this ${kind === "white" ? "attack" : kind === "ink" ? "special" : "move"} costs ${fmt(cost)}` : ""}">${out.join("")}</span>`;
  }
  /** Hexes of movement the unit has left now: the furthest hex the engine lets it reach (its cap on the other side's turn). */
  function movesLeft(st, u) {
    if (st.phase !== "play" || u.team !== st.toMove) return E.capOf(st, u);
    if (u.done) return 0;
    return Object.entries(E.reachMap(st, u)).reduce((m, [h, x]) => (h === u.hex ? m : Math.max(m, x.steps)), 0);   // Brief 012-2: never its own hex
  }
  function hpLine(hp, max, team, w) {
    const pct = max ? Math.max(0, Math.min(100, (100 * hp) / max)) : 0;
    return `<div style="display:flex;align-items:center;gap:7px" role="img" aria-label="HP ${fmt(hp)} of ${fmt(max)}"><div class="hpbar" style="width:${w || 70}px"><i style="width:${pct.toFixed(0)}%;background:${teamColor(team)}"></i></div><span class="num" style="font:600 13px/1 var(--num)">${fmt(hp)}/${fmt(max)}</span></div>`;
  }
  function renderUnitbar() {
    const st = App.st, ui = App.ui, el = $("unitbar");
    el.className = "";
    if (st.phase !== "deploy" && !wide()) { renderUnitbarPhone(); return; }
    if (st.phase === "deploy") {
      const t = deployTeam(), mine = st.units.filter((u) => u.team === t);
      el.innerHTML = `<div class="bench" role="group" aria-label="Units to place">${mine.map((u) => {
        const on = ui.deploySel === u.uid, placed = ui.placements[u.uid];
        return `<button type="button" class="${on ? "on" : ""}" data-act="deploy-pick" data-uid="${u.uid}" aria-pressed="${on}" style="${placed && !on ? "opacity:.45" : ""}">${on ? iconInline(iconKey(st.rs, u.card), "#fff", 16) : tokenInline(iconKey(st.rs, u.card), t, 20, u.fk)}${esc(u.id)}${placed ? ` <span class="num" style="font-weight:500">${placed}</span>` : ""}</button>`;
      }).join("")}</div>`;
      return;
    }
    const sel = ui.sel && E.unitByUid(st, ui.sel);
    if (!sel || sel.hp <= 0) {
      let msg;
      if (st.phase === "over") msg = st.result.winner ? `${esc(st.names[st.result.winner])} wins · ${esc(say(st.result.how))}` : "Draw";
      else if (isBot(st.toMove)) msg = botBarLine(st);
      else msg = `Tap one of your units`;
      el.innerHTML = `<div class="muted" style="display:flex;align-items:center;gap:8px;font:500 14px/1.3 var(--body)">${msg}</div>`;
      return;
    }
    const s = E.status(st, sel);
    const mine = st.phase === "play" && sel.team === st.toMove;
    const enemy = enemyTapped();
    const now = mine ? s.stamNow : s.stamNext;
    const o = selOptions(), rt = previewRoute();
    const cost = rt ? rt.cost : 0;
    const mv = movesLeft(st, sel);
    // The row under the HP bar (section 8): from → to and the route's events while a move is previewed; the Evade chip
    // in an Evade step; one line when the unit can't move; else nothing.
    const evChip = (n) => `<span class="rchip">${ic("evade", 14)}${n}</span>`;
    const evIcon = { mark: ic("mark", 14), spear: ic("setspear", 14) };
    let row = "";
    if (rt) {
      const chips = rt.events.map((e) => e.type === "spear" ? `<span class="rchip hurt">${evIcon.spear}${fmt(e.amount)}</span>` : e.type === "mark" ? `<span class="rchip">${evIcon.mark}</span>` : `<span class="rchip">+${fmt(e.amount)}</span>`);
      if (o && o.evading) chips.unshift(evChip(Object.values(o.moves).reduce((m, x) => Math.max(m, x.steps), 0)));
      row = `<span class="rfrom">${sel.hex}</span>${ic("arrow", 13)}<span class="rto">${ui.ghost}</span><span class="rchips">${chips.join("")}</span>`;
    } else if (o && o.evading) {
      row = `<span class="rchips">${evChip(Object.values(o.moves).reduce((m, x) => Math.max(m, x.steps), 0))}</span>`;
    } else if (o && o.special && o.special.state === "Warming up") row = `<span class="rline">Fires next turn · no attack or brace</span>`;   // Brief 026 §2
    else if (o && !sel.done && !Object.keys(o.moves).length) row = `<span class="rline">No movement available this turn</span>`;
    el.innerHTML = `${tokenInline(iconKey(st.rs, sel.card), sel.team, 30, sel.fk)}
      <div class="ub-left">
        <div class="ub-name">${esc(UI.unitName(st, sel))}</div>
        ${hpLine(s.hp, s.maxHp, sel.team, 110)}
        <div class="ub-route${rt ? " on" : ""}">${row}</div>
      </div>
      <div class="ub-right">
        <div style="display:flex;align-items:center;gap:10px">
          ${enemy ? `<span class="ub-stat muted">Next turn</span>` : `<span class="ub-stat" role="img" aria-label="At ${sel.hex}">${ic("hex", 14, "var(--muted)")}${sel.hex}</span>`}
          <span class="ub-stat" role="img" aria-label="Can move ${mv} hex${mv === 1 ? "" : "es"}">→ ${mv}</span></div>
        ${stamSquares(sel, now, cost)}
      </div>
      <button type="button" class="ub-info" data-act="info" aria-label="Unit information">${ic("info", 24)}</button>`;
  }

  /** The phone's unit bar (Brief 025 §3, §5, §7): 63 px in every play state. Row 1: token, full name, (i), then the
      route's chips (or a note) right-aligned toward the HP bar's end; hex and moves (or the previewed route) on the right.
      Row 2: the HP bar across the left column; HP and Stamina on the right. Every value from the engine, as before. */
  function renderUnitbarPhone() {
    const st = App.st, ui = App.ui, el = $("unitbar");
    el.className = "ub5";
    const sel = ui.sel && E.unitByUid(st, ui.sel);
    if (!sel || sel.hp <= 0) {
      let msg;
      if (st.phase === "over") msg = st.result.winner ? `${esc(st.names[st.result.winner])} wins · ${esc(say(st.result.how))}` : "Draw";
      else if (isBot(st.toMove)) msg = botBarLine(st);
      else msg = `Tap a unit`;
      el.innerHTML = `<div class="ub-empty">${msg}</div>`;
      return;
    }
    const s = E.status(st, sel);
    const mine = st.phase === "play" && sel.team === st.toMove;
    const enemy = enemyTapped();
    const now = mine ? s.stamNow : s.stamNext;
    const o = selOptions(), rt = previewRoute();
    const cost = rt ? rt.cost : 0;
    const mv = movesLeft(st, sel);
    const warm = !!(mine && o && o.special && o.special.state === "Warming up");   // Brief 026 §2: warming up this turn
    // Chips in walking order, filling from the right; the Evade chip first in an Evade step.
    const evChip = (n) => `<span class="uchip">${ic("evade", 12, "#fff", "", 2.4)}${n}</span>`;
    const evHexes = () => Object.values(o.moves).reduce((m, x) => Math.max(m, x.steps), 0);
    const chips = [];
    if (o && o.evading) chips.push(evChip(evHexes()));
    if (rt) for (const e of rt.events) chips.push(e.type === "pursuit" ? `<span class="uchip hurt">Pursued −${fmt(e.amount)}</span>` : e.type === "spear" ? `<span class="uchip hurt">${ic("setspear", 12, "#fff", "", 2.4)}${fmt(e.amount)}</span>` : e.type === "mark" ? `<span class="uchip">${ic("mark", 12, "#fff", "", 2.4)}</span>` : `<span class="uchip">+${fmt(e.amount)}</span>`);
    let note = "";
    if (warm && !rt) note = "Fires next turn · no attack or brace";
    else if (!rt && o && !o.evading && !sel.done && !Object.keys(o.moves).length) note = "No movement available this turn";
    const after = note ? `<span class="ub-note">${esc(note)}</span>` : `<span class="ub-chips">${chips.join("")}</span>`;
    // While a note shows (warm-up, can't move), it takes all of row 1: no hex and moves (review of #47, fix 1).
    let side;
    if (note) side = null;
    else if (rt) side = `<span class="rfrom">${sel.hex}</span>${ic("arrow", 13)}<span class="rto">${ui.ghost}</span>`;
    else side = `${enemy ? `<span class="muted">Next turn</span>` : `<span role="img" aria-label="At ${sel.hex}" style="display:inline-flex;align-items:center;gap:4px">${ic("hex", 14, "var(--muted)")}${sel.hex}</span>`}
        <span role="img" aria-label="Can move ${mv} hex${mv === 1 ? "" : "es"}">→ ${mv}</span>`;
    const pct = s.maxHp ? Math.max(0, Math.min(100, (100 * s.hp) / s.maxHp)) : 0;
    el.innerHTML = `<button type="button" class="ub-handle" data-act="key-open" aria-controls="fieldkey" aria-label="Show the key"><span></span></button>
      <div class="ub-grid">
        <div class="ub-r1${side === null ? " wide" : ""}"><button type="button" class="ub-id" data-act="info" aria-label="Unit information">${tokenInline(iconKey(st.rs, sel.card), sel.team, 24, sel.fk)}<span class="ub-name">${esc(UI.unitName(st, sel))}</span>${ic("info", 16, "var(--muted)")}</button>${after}</div>
        ${side === null ? "" : `<div class="ub-side">${side}</div>`}
        <div class="ub-hp" role="img" aria-label="HP ${fmt(s.hp)} of ${fmt(s.maxHp)}"><i style="width:${pct.toFixed(0)}%;background:${teamColor(sel.team)}"></i></div>
        <div class="ub-r2"><span class="num">${fmt(s.hp)}/${fmt(s.maxHp)}</span>${stamSquares(sel, now, cost)}</div>
      </div>`;
    fitChips(el);
    const nt = el.querySelector(".ub-note");   // a note never clips: two lines if one won't fit (review of #47, fix 1)
    if (nt && nt.scrollWidth > nt.clientWidth + 0.5) nt.classList.add("two");
  }
  /** §3: chips never cover the name or the (i). If they would not fit, they stop 8 px short of the (i) and the rest
      show as a last chip "+N". */
  function fitChips(el) {
    const box = el.querySelector(".ub-chips");
    if (!box || !box.children.length || box.scrollWidth <= box.clientWidth + 0.5) return;
    const all = [...box.children];
    let hidden = 0;
    const more = document.createElement("span"); more.className = "uchip"; box.appendChild(more);
    while (hidden < all.length && box.scrollWidth > box.clientWidth + 0.5) { all[all.length - 1 - hidden].remove(); hidden++; more.textContent = "+" + hidden; }
    App.ui.chipOverflow = (App.ui.chipOverflow || 0) + 1;
  }

  // ---------- Drawing: action bar ----------
  const PICK = "Pick one of your own units";
  /* Brief 026 §5: how the board words the engine's reasons. First built for the special (warmupBlock / fireBlock); since
     F026-2 every greyed-out button's reason (Attack, Reach, Brace, End unit) and the Evade hint go through it too.
     Display only: the engine's reason decides which line shows. `engine` is the engine's own text (with <id> for a unit
     code), so a test can check every one still exists in engine.js; a reason not listed shows in the engine's own words,
     with any unit code swapped for the unit's name (named()). No unit codes. */
  const SP_WORDS = [
    { engine: "Used", show: (r, c) => `${c.name} used · once a match` },
    { engine: "Braced this turn", show: () => "Braced this turn · warm up next turn" },
    { engine: "No target in reach", show: (r, c) => (c.moves ? "No targets available · move" : "No targets available") },
    { engine: "<id> has ended its turn", show: () => "Ended its turn" },
    { engine: "<id> attacked this turn and may only evade or end", show: () => "Attacked this turn · may only evade or end its turn" },
    { engine: "<id> is reloading this turn", show: () => "Reloading this turn" },
    { engine: "Not enough Stamina", show: () => "Not enough Stamina" },
    { engine: "Not enough Command", show: () => "Not enough Command" },
    { engine: "Fire it next turn", show: () => "Fires next turn" },
    { engine: "No free hex further from <id>", show: () => "No free hex further from the unit it attacked" },
  ];
  const spRe = (e) => new RegExp("^" + e.split("<id>").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\S+") + "$");
  /** A sentence with every unit code (a whole word that is a unit's id) swapped for its name; the side to move first. */
  function named(st, s) {
    if (!s || !st || !st.units) return s;
    return s.replace(/\b[A-Z]{2,3}\d*\b/g, (id) => { const u = st.units.find((x) => x.id === id && x.team === st.toMove) || st.units.find((x) => x.id === id); return u ? UI.unitName(st, u) : id; });
  }
  /** The engine's reason `r` as the screen words it. `c`: { name: the special's name, moves: hexes the unit can still move }. */
  function spWords(r, c) {
    if (!r) return r;
    for (const w of SP_WORDS) if (w.engine.includes("<id>") ? spRe(w.engine).test(r) : r === w.engine) return w.show(r, c || {});
    return named(App.st, r);
  }
  /** The big button's second line for a blocked special: the worded reason up to its first " · " (No targets for no target). */
  const spShort = (r, c) => (r === "No target in reach" ? "No targets" : spWords(r, c).split(" · ")[0]);
  /** Brief 026: a reason in the dark pill over the field (phone); desktop shows it where a greyed-out button's reason goes. */
  function reasonPill(msg) {
    if (!msg) return;
    msg = named(App.st, msg);   // Brief 012-2 (F5): an engine reason (a ride refusal) never shows a unit code
    if (wide()) { toast(msg); return; }
    App.ui.pill = msg; renderHint();
    clearTimeout(reasonPill._t); reasonPill._t = setTimeout(() => { App.ui.pill = null; renderHint(); }, 3000);
  }
  function renderActions() {
    const st = App.st, ui = App.ui, el = $("actions");
    // A greyed-out button stays tappable when it has a reason: the tap shows why (Brief 005). Reasons come from the engine.
    const b = (act, icon, label, opt) => `<button type="button" class="act${opt.cls ? " " + opt.cls : ""}" data-act="${act}" ${opt.dis ? (opt.why ? `aria-disabled="true" data-why="${esc(opt.why)}" title="${esc(opt.why)}"${opt.pill ? ' data-pill="1"' : ""}` : "disabled") : ""} ${opt.pressed !== undefined ? `aria-pressed="${opt.pressed}"` : ""}${opt.aria ? ` aria-label="${esc(opt.aria)}"` : ""}${opt.flex ? ` style="flex:${opt.flex} 1 0"` : ""}>${opt.dot ? `<i class="dot ${opt.dot}"></i>` : ""}${ic(icon, 22)}<span>${label}</span></button>`;
    if (st.phase === "deploy") {
      const t = deployTeam(), mine = st.units.filter((u) => u.team === t);
      const placed = mine.filter((u) => ui.placements[u.uid]).length;
      const sel = ui.deploySel && ui.placements[ui.deploySel];
      el.innerHTML = `<div class="arow"><span class="alabel">DEPLOY</span>${b("deploy-takeback", "undo", "Take back", { dis: !sel })}${b("deploy-fill", "fill", "Fill rest", { dis: placed === mine.length })}${b("deploy-done", "endturn", "Ready", { cls: "primary", dis: placed !== mine.length })}</div>`;
      return;
    }
    const human = st.phase === "play" && !isBot(st.toMove);
    const o = selOptions(), sel = o && E.unitByUid(st, ui.sel), enemy = enemyTapped();
    const turnRow = `<div class="arow"><span class="alabel">TURN</span>
        ${b("undo", "undo", "Undo", { dis: !canUndo(), why: human ? undoWhy() : null })}
        ${b("done", "endunit", "End unit", { dis: !(o && sel && !sel.done), why: enemy ? PICK : ui.sel && st.phase === "play" ? spWords(E.blockReasons(st, ui.sel).done) : human ? PICK : null })}
        ${st.phase === "play" && isBot(st.toMove) ? b("skip", "skip", "Skip", { cls: "primary", aria: "Skip to the end of the bot's turn" }) : b("end", "endturn", ui.confirmEnd ? "Confirm" : "End turn", { dis: !human, cls: ui.confirmEnd ? "confirm" : "primary" })}</div>`;
    // Confirms (section 7) take the three attack slots; Cancel takes Brace's slot.
    const cancel = `<button type="button" class="act" data-act="sheet-close" style="flex:1 1 0">${ic("close", 22)}<span>Cancel</span></button>`;
    const go = (act, cls, icon, label, cost, u, sq, target) => `<div class="arow"><span class="alabel">UNIT</span>
          <button type="button" class="act go${cls}" data-act="${act}" data-uid="${u.uid}"${target ? ` data-target="${target}"` : ""} style="flex:3 1 0">${ic(icon, 22)}
            <span class="go-text"><span class="go-1">${label}</span><span class="go-2">−${fmt(cost)} Stamina ${stamSquares(u, u.stam, cost, sq)}</span></span></button>${cancel}</div>`;
    const rt = previewRoute();
    if (rt && sel) { el.innerHTML = go("move-confirm", " blue", "move", "Move", rt.cost, sel, "white") + turnRow; return; }
    const sh = ui.sheet;
    if (sh && sh.kind === "attack" && o && o.attacks.some((x) => x.target === sh.target)) {
      const u = E.unitByUid(st, ui.sel), t = E.unitByUid(st, sh.target), reach = isReachShot(st, u, t);
      el.innerHTML = go("attack-confirm", "", reach ? "spear" : "sword", reach ? "Reach" : "Attack", st.rs.game.attackCost, u, "white", t.uid) + turnRow;
      return;
    }
    // Brief 026 §3: tapping a Charged special opens the special row: the special big in Attack's slot, Warm up in the
    // special's slot, Cancel in Brace's. It stays open after a warm-up from it ("Warming up instead").
    if (ui.spRow && o && o.special && (o.special.state === "Charged" || o.special.state === "Warming up")) {
      el.innerHTML = specialRow(st, o, E.unitByUid(st, ui.sel), b, cancel) + turnRow;
      return;
    }
    // Phone (Brief 025 §6.6): the flag pull's sheet leaves its buttons to the panel, as an attack does.
    if (sh && sh.kind === "pull" && o && o.pull && !wide()) {
      el.innerHTML = go("pull-confirm", "", "flag", "Pull", st.rs.game.attackCost, E.unitByUid(st, ui.sel), "white") + turnRow;
      return;
    }
    const nAtt = o ? targetsFor(o, "attack").length : 0, nReach = o ? targetsFor(o, "reach").length : 0;
    let why = enemy ? null : ui.sel && st.phase === "play" ? E.blockReasons(st, ui.sel) : null;
    { const stop = why && !nAtt && sel && spearStopper(st, sel);   // Brief 012-2 (F4): a spear-stopped rider's Attack says why
      if (stop && !why.attack) why = Object.assign({}, why, { attack: `${sel.id} was stopped by ${stop.id}'s set spear: it may attack only ${stop.id} this turn` }); }
    const pick = human || enemy ? PICK : null;
    const su = ui.sel && E.unitByUid(st, ui.sel), ss = su && su.hp > 0 ? E.status(st, su) : null;
    const hasReach = su && su.hp > 0 && E.card(st, su).trait === "reach";
    const reloading = !!(ss && ss.reloading && su.team === st.toMove);
    const W = (r) => (enemy ? PICK : spWords(r));   // F026-2: Attack, Reach and Brace word their reasons as the special does
    // Order (section 7): Attack, Reach (Anti-Cavalry only), Special, Brace: attack, attack, attack, defend.
    el.innerHTML = `<div class="arow"><span class="alabel">UNIT</span>
        ${b("arm-attack", "attack", "Attack", { dis: !nAtt, why: W(why ? why.attack : pick), cls: (ui.armed === "attack" ? "on" : "") + (reloading ? " reloading" : ""), pressed: ui.armed === "attack", dot: reloading ? "red" : "", aria: reloading ? "Attack, reloading" : "", flex: hasReach ? 1 : 2 })}
        ${hasReach ? b("arm-reach", "reach", "Reach", { dis: !nReach, why: W(why ? why.reach : pick), cls: ui.armed === "reach" ? "on" : "", pressed: ui.armed === "reach" }) : ""}
        ${specialButton(st, su, enemy ? null : o, why, pick, b, enemy)}
        ${b("brace", "brace", "Brace", { dis: !(o && o.brace), why: W(why ? why.brace : pick), cls: ss && ss.braced ? "brace-on" : ss && ss.bracedLast ? "brace-last" : "", aria: ss && ss.braced ? "Brace, braced" : ss && ss.bracedLast ? "Brace, braced last turn" : "" })}</div>${turnRow}`;
  }
  /** The Special button (Brief 011; Brief 026 §1): the unit's special by name in one of five looks, no state bar and no
      cost. Unused (white), Warming up (dashed gold on yellow-grey), Charged (gold), Used (grey), Can't warm up this turn
      (yellow-grey, no gold). Every look except a live one can be tapped for its reason. Older rule sets keep the greyed-out
      "Special" button. Every reason comes from the engine (warmupBlock, fireBlock, blockReasons). */
  function specialButton(st, su, o, why, pick, b, enemy) {
    const ss = su && su.hp > 0 ? E.status(st, su) : null;
    if (!ss || !ss.special) return b("special", "special", "Special", { dis: true, why: why ? why.special : pick || "No special actions in this rule set yet" });
    const name = E.specialName(E.specialOf(st, su)), mine = st.phase === "play" && su.team === st.toMove;
    const sp = o && o.special, ctx = { name, moves: movesLeft(st, su) };
    const look = { Unused: "", "Warming up": "sp-warm", Charged: "sp-charged", Used: "sp-used" }[ss.special];
    const aria = `${name}, ${ss.special.toLowerCase()}`;
    if (enemy || !mine) return b("special", "special", name, { dis: true, why: enemy ? PICK : (why && spWords(why.special, ctx)) || pick || PICK, cls: look, aria, pill: !enemy && !!why });
    // Its own unit on its turn. A unit that has ended its turn (or may only evade) has no options, only a reason.
    const reason = spWords((why && why.special) || (sp ? null : "No special actions now"), ctx);
    if (ss.special === "Used") return b("special", "special", name, { dis: true, why: spWords("Used", ctx), cls: "sp-used", aria, pill: true });
    if (ss.special === "Warming up") return b("special", "special", name, { dis: true, why: spWords("Fire it next turn", ctx), cls: "sp-warm", aria, pill: true });
    if (ss.special === "Charged") return sp ? b("special", "special", name, { cls: "sp-charged" + (App.ui.spRow ? " on" : ""), pressed: !!App.ui.spRow, aria })
      : b("special", "special", name, { dis: true, why: reason, cls: "sp-charged", aria, pill: true });
    // Unused: one tap warms up (§2); when the engine forbids it, the Can't-warm-up look and its reason.
    if (sp && sp.warmup) return b("special", "special", name, { aria });
    return b("special", "special", name, { dis: true, why: sp ? spWords(E.warmupBlock(st, su), ctx) : reason, cls: "sp-blocked", aria: `${name}, can't warm up this turn`, pill: true });
  }
  /** Brief 026 §3–4: the special row. Big gold special (flex 2), Warm up, Cancel. Its second line: "N targets", the
      Stamina it costs once the next tap fires, "No targets" or the engine's reason, or "Warming up instead". */
  function specialRow(st, o, u, b, cancel) {
    const ui = App.ui, sp = o.special, name = sp.name, ctx = { name, moves: movesLeft(st, u) };
    const bolt = ic("special", 22);
    const big = (act, cls, line2, attrs) => `<button type="button" class="act go spbig${cls}" data-act="${act}" data-uid="${u.uid}" style="flex:2 1 0"${attrs || ""}>${bolt}<span class="go-text"><span class="go-1">${esc(name)}</span><span class="go-2">${line2}</span></span></button>`;
    let first;
    if (sp.state === "Warming up") first = big("sp-big", " warmed", "Warming up instead", ` aria-disabled="true" aria-label="${esc(name)}: warming up instead"`);
    else {
      const chosen = ui.sheet && ui.sheet.kind === "special" && (spPick(st, u, o, ui.sheet.target) || spChoices(o).find((x) => spKey(x) === ui.sheet.target));   // Brief 041: hex centres too
      // Brief 012-2: a ride (Charge, Breakaway) costs its route as well as the strike: the chosen ride's own cost.
      const cost = st.rs.game.attackCost + (chosen && (chosen.kind === "charge" || chosen.kind === "breakaway") ? chosen.cost || 0 : 0);
      if (chosen) first = big("special-confirm", "", `−${fmt(cost)} Stamina ${stamSquares(u, u.stam, cost, "ink")}`, ` data-target="${esc(spKey(chosen))}"`);
      else if (sp.targets.length) first = big("sp-big", ui.armed === "special" ? " on" : "", sp.targets.length === 1 ? "1 target" : `${sp.targets.length} targets`);
      else { const r = E.fireBlock(st, u); first = big("sp-big", " blocked", esc(spShort(r, ctx)), ` data-why="${esc(spWords(r, ctx))}"`); }
    }
    let warm;
    if (sp.state === "Warming up") warm = b("sp-warm", "special", "Warm up", { dis: true, why: spWords("Fire it next turn", ctx), cls: "sp-warm", pill: true, aria: "Warm up, warming up" });
    else if (sp.warmup) warm = b("sp-warm", "special", "Warm up", {});
    else warm = b("sp-warm", "special", "Warm up", { dis: true, why: spWords(E.warmupBlock(st, u), ctx), cls: "sp-blocked", pill: true, aria: "Warm up, can't warm up this turn" });
    return `<div class="arow"><span class="alabel">UNIT</span>${first}${warm}${cancel}</div>`;
  }

  /** A special's preview on `target` (the key behaves as the attack preview's). */
  function specialSheet(target) { const sh = attackSheet(target); sh.kind = "special"; return sh; }
  // ---------- Brief 012: Charge and Breakaway, aimed on the field (decision E) ----------
  /** The ride being aimed for the selected unit while its special is armed: Charge's end hex ({ from }) or Breakaway's
      taps so far ({ taps: hexes ridden over or waypoints, strike: the last enemy tapped }). Null otherwise. */
  function rideNow() {
    const ui = App.ui, st = App.st, sel = ui.sel && E.unitByUid(st, ui.sel), k = sel && E.specialOf(st, sel);
    if (ui.armed !== "special" || !sel || (k !== "charge" && k !== "breakaway")) return null;
    if (!ui.ride || ui.ride.uid !== sel.uid) ui.ride = k === "charge" ? { uid: sel.uid, kind: k, from: null } : { uid: sel.uid, kind: k, seq: [], taps: [], strike: null };
    return ui.ride;
  }
  /** Brief 012-2 (Laws 6.17, red team F2, F3): Breakaway's taps are kept in the order tapped (`seq`: { hex, uid } for an
      enemy, { hex, uid: null } for an empty hex). The last tap, if an enemy, is the strike; every tap before it is ridden
      over or ridden through, in that order. Undo takes off the last tap, so after two enemy taps the first is the strike
      again. `taps` and `strike` are read from `seq`, never kept apart from it. */
  function setRideSeq(r, seq) {
    const last = seq[seq.length - 1];
    r.seq = seq;
    r.strike = last && last.uid ? last.uid : null;
    r.taps = (r.strike ? seq.slice(0, -1) : seq).map((x) => x.hex);
  }
  /** Breakaway: the engine's preview of striking `t` after the taps so far (the current strike, if another enemy is
      tapped, is ridden over instead). Null when the engine refuses it; `why` gets its reason. */
  function breakPreview(st, sel, r, t, why) {
    if (r.strike === t.uid) return E.ridePreview(st, sel, t, { taps: r.taps });
    const s0 = r.strike && E.unitByUid(st, r.strike), taps = s0 ? r.taps.concat([s0.hex]) : r.taps;
    if (taps.includes(t.hex)) { if (why) why.text = `${UI.unitName(st, t)} is already ridden over`; return null; }
    const plan = E.breakawayPlan(st, sel, taps, t);
    if (plan.why || plan.removed) { if (why) why.text = plan.why || `${UI.unitName(st, sel)} would be removed on the way`; return null; }
    return E.ridePreview(st, sel, t, { taps, plan });
  }
  /** The special's targets as the screen shows them now, each the engine's own preview: Charge with an end hex picked,
      that ride's targets; Breakaway with taps made, the strikes still legal after them; otherwise E.options' list. */
  function spTargets(st, sel, o) {
    if (!o || !o.special) return [];
    const r = rideNow();
    if (r && r.kind === "charge" && r.from) {
      const ride = (o.special.rides || []).find((x) => x.from === r.from);
      return ride ? ride.targets.map((tg) => E.ridePreview(st, sel, E.unitByUid(st, tg.target), { from: r.from, ride })).filter(Boolean) : [];
    }
    if (r && r.kind === "breakaway" && (r.taps.length || r.strike)) {
      const key = st.actions.length + "|" + sel.uid + "|" + r.taps.join(".") + "|" + r.strike;
      if (spTargets.key === key) return spTargets.list;
      const list = E.alive(st).filter((t) => t.team !== sel.team).map((t) => breakPreview(st, sel, r, t)).filter(Boolean);
      spTargets.key = key; spTargets.list = list;
      return list;
    }
    return o.special.centres && o.special.centres.length ? o.special.targets.concat(o.special.centres) : o.special.targets;   // Brief 041: Arc Hit's hex centres
  }
  /** Brief 041: a special preview's key on the sheet: its target unit's uid, or "@<hex>" for an Arc Hit centred on a hex
      (empty or a friend's: never the friend as a target). */
  const spKey = (p) => (p && p.centre && !p.target ? "@" + p.centre : p && p.target);
  /** Every choice the special row counts (enemy targets and hex centres), for "one choice: its sheet at once". */
  const spChoices = (o) => (o && o.special ? o.special.targets.concat(o.special.centres || []) : []);
  /** Breakaway: where the next tap can reach after the taps so far, the strike counted as one (the engine's breakawayReach). */
  function breakReach(st, sel, r) {
    const s0 = r.strike && E.unitByUid(st, r.strike), taps = s0 ? r.taps.concat([s0.hex]) : r.taps;
    const key = st.actions.length + "|" + sel.uid + "|" + taps.join(".");
    if (breakReach.key !== key) { breakReach.key = key; breakReach.list = E.breakawayReach(st, sel, taps); }
    return breakReach.list;
  }
  /** The preview for the special sheet's target. */
  const spPick = (st, sel, o, target) => spTargets(st, sel, o).find((x) => spKey(x) === target) || null;
  /** A tap on the field while Charge or Breakaway is armed (decision E). Charge: a lit end hex picks the ride (its
      targets light up), an unlit line gives its reason; a target picks the best ride to it if none is picked. Breakaway:
      an enemy becomes the strike (the strike before it is ridden over), an empty hex a waypoint; the engine refuses or
      allows each tap. Returns true when the tap was the ride's. */
  function rideTap(st, sel, o, hex, here) {
    const r = rideNow(), ui = App.ui;
    if (!r) return false;
    const open = (target) => { ui.sheet = target ? specialSheet(target) : null; ui.ghost = null; render(); if (target) revealAbove(sel.hex); return true; };
    if (r.kind === "charge") {
      if (here && here.team !== sel.team) {
        const p = spTargets(st, sel, o).find((x) => x.target === here.uid);
        if (p) { r.from = p.from; return open(here.uid); }
        if (r.from) { reasonPill(`${UI.unitName(st, here)} isn't next to ${r.from}`); return true; }
        return false;
      }
      const rd = (o.special.rides || []).find((x) => x.from === hex);
      if (rd && (!here || here.uid === sel.uid)) {
        if (!rd.targets.length) { reasonPill(rd.why || "No enemy to strike from there"); return true; }
        r.from = hex;
        return open(rd.targets.length === 1 ? rd.targets[0].target : null);
      }
      return false;
    }
    if (here && here.team !== sel.team) {
      const why = {}, p = breakPreview(st, sel, r, here, why);
      if (!p) { reasonPill(why.text || "Not a strike it can reach"); return true; }
      if (r.strike !== here.uid) setRideSeq(r, r.seq.concat([{ hex: here.hex, uid: here.uid }]));   // the strike before it is now ridden over
      return open(here.uid);
    }
    if (!here) {
      // An empty hex comes after every tap before it (Laws 6.17: in order): a strike tapped before it is ridden over.
      const taps = r.seq.map((x) => x.hex).concat([hex]);
      const any = E.alive(st).some((t) => t.team !== sel.team && !taps.includes(t.hex) && (() => { const pl = E.breakawayPlan(st, sel, taps, t); return !pl.why && !pl.removed; })());
      if (!any) { reasonPill(`No strike after ${hex}`); return true; }
      setRideSeq(r, r.seq.concat([{ hex, uid: null }])); return open(null);
    }
    return false;
  }
  /** What the field shows while Charge or Breakaway is armed: Charge's lit end hexes with their multiplier (no end hex
      picked yet), the picked end hex and head-on chips (picked); Breakaway's tapped units greyed, waypoints dotted, and
      the hexes the next tap can reach shaded after each tap (from its own hex before the first). The Tackle badge on the unit the ride leaves. */
  function rideMarks(st, sel, opts, list, chosen) {
    const r = rideNow();
    if (!r) return "";
    let out = "";
    const multText = (m) => "×" + fmt(m);
    const gold = "var(--keeper)", chipAt = (h, text) => {
      const [x, y] = pos(h), w = 7 + text.length * 6.2;
      return `<g pointer-events="none"><rect x="${(x - w / 2).toFixed(1)}" y="${(y + R * 0.38).toFixed(1)}" width="${w.toFixed(1)}" height="15" rx="7.5" fill="${gold}" stroke="#fff" stroke-width="1.2"/><text x="${x}" y="${(y + R * 0.38 + 11).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)" font-family="var(--num)">${esc(text)}</text></g>`;
    };
    const tackle = (ride) => {
      if (!ride || !ride.tackle) return;
      for (const e of E.alive(st)) if (e.team !== sel.team && E.card(st, e).trait === "tackle" && E.fieldOf(st).dist(e.hex, sel.hex) === 1) {
        out += badge(e.hex, "tackle", E.tackleCostFor(st, sel)); keyNote("tackle", `Breaking away from ${UI.unitName(st, e)} costs ${fmt(E.tackleCostFor(st, sel))} more Stamina.`);
      }
    };
    if (r.kind === "charge") {
      const per = st.rs.game.chargePerHex || 0;
      const rides = (opts.special.rides || []).filter((x) => x.targets.length);
      if (!r.from) {
        if (chosen) { tackle(rides.find((y) => y.from === chosen.from)); return out; }   // a target picked straight away: its ride is the aim line
        for (const x of rides) {
          const [cx, cy] = pos(x.from);
          out += `<polygon points="${hexPts(cx, cy, R - 2)}" fill="${gold}" fill-opacity="0.22" stroke="${gold}" stroke-width="2.4" pointer-events="none"/>`;
          if (x.from !== sel.hex) out += chipAt(x.from, multText(1 + per * x.hexes));
        }
        tackle(rides.find((y) => y.tackle));   // tackle counted in the lit hexes: its badge on the unit the ride leaves
        if (rides.length) keyNote("charge", `${UI.unitName(st, sel)} can end its Charge on the lit hexes: tap one, then a target next to it.`);
      } else {
        const x = rides.find((y) => y.from === r.from), [cx, cy] = pos(r.from);
        out += `<polygon points="${hexPts(cx, cy, R - 2)}" fill="${gold}" fill-opacity="0.3" stroke="${gold}" stroke-width="3.2" pointer-events="none"/>`;
        if (x && !chosen) out += routeLine(x.path.map(pos), gold);
        if (!chosen) for (const p of list) { const t = E.unitByUid(st, p.target); out += chipAt(t.hex, multText(p.mult) + (p.headOn ? " head-on" : "")); }   // once a target is picked, the aim line says HEAD-ON
        tackle(x);
      }
      return out;
    }
    const greyed = new Set(r.taps);
    for (const h of greyed) {
      const [x, y] = pos(h), occ = E.alive(st).find((u) => u.hex === h);
      out += occ ? `<circle cx="${x}" cy="${y}" r="${tr + 1}" fill="#fff" fill-opacity="0.55" pointer-events="none"/>` : `<circle cx="${x}" cy="${y}" r="5" fill="${gold}" stroke="#fff" stroke-width="1.4" pointer-events="none"/>`;
    }
    // F012-2 (Laws 6.17): the range shrinks after each tap. Shade where the next tap can reach from the last tapped hex
    // (the strike counts as one: tapping another enemy rides over it), the engine's own count (breakawayReach).
    for (const h of breakReach(st, sel, r)) { const [x, y] = pos(h); out += `<polygon class="reach" data-hex="${h}" points="${hexPts(x, y, R - 2)}" fill="${gold}" fill-opacity="0.12" stroke="none" pointer-events="none"/>`; }
    if (!r.taps.length && !r.strike) keyNote("breakaway", `Breakaway: tap enemies to ride over (Light or Heavy foot units, not next to a live spear), the last one is the strike; tap an empty hex to ride through it.`);
    else keyNote("breakaway", `Breakaway: the shaded hexes are where the next tap can reach with the Stamina, cap and Command left (the strike's cost kept back).`);
    if (chosen) tackle(chosen);
    return out;
  }
  /** The special action as the sheet shows it: Charge's end hex, Breakaway's taps. */
  function spAction(st, sel, target) {
    if (String(target).charAt(0) === "@") return { type: "special", uid: sel.uid, centre: String(target).slice(1) };   // Brief 041: a hex centre
    const a = { type: "special", uid: sel.uid, target }, p = spPick(st, sel, selOptions(), target);
    if (p && p.kind === "charge") a.from = p.from;
    if (p && p.kind === "breakaway") a.taps = p.taps.slice();
    return a;
  }
  /** A new attack preview on `target`. The key starts closed; the first two previews a player opens show
      "Pull up for the key" (counted in this board's local settings). Switching target keeps the key as it was. */
  function attackSheet(target) {
    const prev = App.ui.sheet;
    if (prev && (prev.kind === "attack" || prev.kind === "special")) return { kind: "attack", target, hint: prev.hint };
    App.ui.keyOpen = false;
    let seen = 0;
    try { seen = +Store.local("keyHintSeen") || 0; Store.local("keyHintSeen", seen + 1); } catch (e) { seen = 2; }
    return { kind: "attack", target, hint: seen < 2 };
  }
  // ---------- Drawing: sheet (attack preview, pull, unit card, result) ----------
  /** Is the wide (desktop) layout on? Then sheets sit in the right-hand column instead of over the field. */
  const wide = () => window.matchMedia && window.matchMedia("(min-width: 900px)").matches;
  function placeSheet() {
    const el = $("sheet"), want = wide() ? $("view-play") : $("fieldwrap");
    if (el.parentNode !== want) want.appendChild(el);
  }
  const statHtml = (s, right) => {
    const icon = ic(s.key, 14, s.red ? "var(--attack)" : "var(--muted)");
    const num = s.old !== undefined
      ? `<span class="fo-old">${esc(s.old)}</span><span class="fo-new${s.tone === "hurt" ? " hurt" : ""}">${esc(s.val)}</span>`
      : `<span class="fo-num${s.red ? " hurt" : ""}">${esc(s.val)}</span>`;
    return `<span class="fo-stat" role="img" aria-label="${esc(s.label)} ${s.old !== undefined ? esc(s.old) + " now " : ""}${esc(s.val)}">${right ? num + icon : icon + num}</span>`;
  };
  function faceSide(st, side, right) {
    const u = E.unitByUid(st, side.uid), pct = side.maxHp ? Math.max(0, Math.min(100, (100 * side.hp) / side.maxHp)) : 0;
    return `<div class="fo-side${right ? " right" : ""}">
      <div class="fo-row">${tokenInline(iconKey(st.rs, u.card), side.team, 24, u.fk)}<span class="fo-name">${esc(side.name)}</span></div>
      <div class="fo-row" role="img" aria-label="HP ${fmt(side.hp)} of ${fmt(side.maxHp)}"><span class="fo-hp">${fmt(side.hp)}/${fmt(side.maxHp)}</span><div class="fo-bar"><i style="width:${pct.toFixed(0)}%;background:${teamColor(side.team)};${right ? "margin-left:auto" : ""}"></i></div></div>
      <div class="fo-row fo-stats">${side.stats.map((x) => statHtml(x, right)).join("")}</div></div>`;
  }
  /** Kill consequences (section 5): under the kill outcomes, one pill per event the engine says a kill brings. */
  function killPills(st, u, t, segs, n) {
    const kc = E.killConsequences(st, u.uid, t.uid);
    if (!kc || !kc.length || !segs.some((sg) => sg.kills)) return "";
    const pills = kc.map((e) => e.type === "spear" ? `<span class="kpill hurt">${ic("setspear", 11, "#fff", "", 2.4)}${fmt(e.amount)}</span>` : `<span class="kpill">${ic("mark", 11, "#fff", "", 2.4)}</span>`).join("");
    const first = segs.findIndex((sg) => sg.kills), before = segs.slice(0, first).reduce((s2, sg) => s2 + sg.slots, 0), span = n - before;
    return `<div class="ob-row ob-k" style="grid-template-columns:repeat(${n}, minmax(0, 1fr))">${before ? `<div style="grid-column:span ${before}"></div>` : ""}<div style="grid-column:span ${span}">${pills}</div></div>`;
  }
  function renderPreview(st, u, t, a) {
    const ui = App.ui, pv = UI.attackPreview(st, u, t, a);
    const left = pv.attacker.team === "N" ? pv.attacker : pv.target, right = left === pv.attacker ? pv.target : pv.attacker;
    const pointsLeft = pv.attacker.team === "S";
    const n = a.cases.length;
    const segs = pv.segments;
    const cell = (sg, cls, style, html) => `<div class="${cls}" style="grid-column:span ${sg.slots};${style}">${html}</div>`;
    const row = (rowCls, fn) => `<div class="ob-row ${rowCls}" style="grid-template-columns:repeat(${n}, minmax(0, 1fr))">${segs.map(fn).join("")}</div>`;
    const outcome = `<div class="ob" role="img" aria-label="Outcomes: ${segs.map((sg) => `${UI.pct1(sg.p)} −${fmt(sg.shown)}${sg.kills ? (pv.pooled ? " brings the flag down" : " kills") : ""}`).join(", ")}">
      ${row("ob-p", (sg) => cell(sg, "", "", UI.pct1(sg.p)))}
      ${row("ob-bar", (sg, i) => cell(sg, (i === 0 ? "first " : "") + (i === segs.length - 1 ? "last" : ""), `background:${sg.kills ? "var(--attack)" : `rgba(31,36,33,${sg.opacity.toFixed(3)})`}`, ""))}
      ${row("ob-d", (sg) => cell(sg, sg.kills ? "kill" : "", "", `−${fmt(sg.shown)}`))}${killPills(st, u, t, segs, n)}</div>`;
    const keyOpen = !!ui.keyOpen;
    const key = keyOpen ? `<div class="key" id="attackkey"><div class="key-h">IN THIS ATTACK</div>${pv.rows.map((r) => `<div class="key-row">${ic(r.icon, 18, r.red || r.icon === "parry" ? "var(--attack)" : "var(--ink)")}<div>
        <div class="key-1${r.red ? " hurt" : ""}">${esc(r.name)}</div><div class="key-2">${esc(r.means)}</div><div class="key-3">${esc(r.why)}</div></div></div>`).join("") || `<div class="key-3">Nothing changes the numbers in this attack.</div>`}</div>` : "";
    const hint = !keyOpen && ui.sheet.hint ? `<div class="key-hint">Pull up for the key</div>` : "";
    return `<button type="button" class="handle" data-act="key-toggle" aria-expanded="${keyOpen}" aria-controls="attackkey" aria-label="${keyOpen ? "Hide" : "Show"} the key"><span></span></button>${hint}${key}
      <div class="fo">${faceSide(st, left, false)}
        <div class="fo-mid"><span>${esc(left === pv.attacker ? pv.from : pv.to)}</span>${ic("arrow", 16, "var(--attack)", pointsLeft ? ' style="transform:scaleX(-1)"' : "", 2.2)}<span>${esc(left === pv.attacker ? pv.to : pv.from)}</span></div>
        ${faceSide(st, right, true)}</div>
      ${outcome}`;
  }
  /** The special sheet (Brief 026 §6, Approved UI v6), phone and desktop alike, for every special, one target included:
      the attacker line in gold (Strength and the multiplier, always, "Sure hit"), then one row per target in the engine's
      hit order, mirrored as the defender's side of an attack preview, tied to the attacker by a thin gold rule. Every
      number from the engine (UI.specialSheet reads E.options().special and E.killConsequences). */
  function renderSpecialSheet(st, u, t, p) {
    const ss = UI.specialSheet(st, u, t, p), pv = UI.specialPreview(st, u, t, p), keyOpen = !!App.ui.keyOpen, A = ss.attacker;
    const mod = (m) => `<span class="m6${m.red ? " red" : ""}" role="img" aria-label="${esc(m.label)} ${esc(m.val)}">${ic(m.key, 13, m.red ? "var(--attack)" : "var(--muted)")}<span class="${m.struck ? "fo-old" : ""}">${esc(m.val)}</span></span>`;
    const kpill = (e) => (e.type === "spear" ? `<span class="kpill hurt" role="img" aria-label="Set spear ${fmt(e.amount)}">${ic("setspear", 11, "#fff", "", 2.4)}${fmt(e.amount)}</span>` : `<span class="kpill" role="img" aria-label="Mark">${ic("mark", 11, "#fff", "", 2.4)}</span>`);
    const rows = ss.rows.map((r) => {
      const x = E.unitByUid(st, r.uid), pct = r.maxHp ? Math.max(0, Math.min(100, (100 * r.hp) / r.maxHp)) : 0, cut = r.maxHp ? (100 * Math.min(r.hp, r.shown)) / r.maxHp : 0;
      return `<div class="r6"><div class="r6-1"><span class="d6${r.kills ? " kill" : ""}">−${fmt(r.shown)}</span>${r.pills.map(kpill).join("")}<span class="hp6">${fmt(r.hp)}/${fmt(r.maxHp)}</span><span class="sp6-gap"></span>
        <span class="mods6">${r.mods.map(mod).join("")}</span><button type="button" class="nb6" data-act="card" data-uid="${r.uid}" aria-label="${esc(r.name)}: unit information">${ic("info", 14, "var(--muted)")}<span class="nm6">${esc(r.name)}</span>${tokenInline(iconKey(st.rs, x.card), r.team, 18, x.fk)}</button></div>
        <div class="bar6" role="img" aria-label="HP ${fmt(r.hp)} of ${fmt(r.maxHp)}, −${fmt(r.shown)}${r.kills ? ", kills" : ""}"><i style="width:${pct.toFixed(1)}%;background:${teamColor(r.team)}"></i><i class="hatch6" style="right:${(pct - cut).toFixed(1)}%;width:${cut.toFixed(1)}%"></i></div></div>`;
    }).join("");
    const notes = ss.notes.map((n) => `<div class="n6${n.red ? " red" : ""}">${ic(n.key, 13, n.red ? "var(--attack)" : "var(--muted)")}<span>${esc(n.text)}</span></div>`).join("");
    return `<button type="button" class="handle6" data-act="key-toggle" aria-expanded="${keyOpen}" aria-controls="attackkey" aria-label="${keyOpen ? "Hide" : "Show"} the key"><span></span></button>
      <div class="a6"><button type="button" class="nb6 me" data-act="card" data-uid="${u.uid}" aria-label="${esc(A.name)}: unit information"><span class="glow6">${tokenInline(iconKey(st.rs, u.card), u.team, 22, u.fk)}</span><span class="nm6 big">${esc(A.name)}</span>${ic("info", 14, "var(--muted)")}</button>
        <span class="spn6">${ic("special", 13, "var(--gold)")}${esc(ss.name.toUpperCase())}</span><span class="sp6-gap"></span>
        <span class="str6" role="img" aria-label="Strength ${esc(A.str)}, ${esc(A.mult)}">${ic("maul", 13, "var(--muted)")}${esc(A.str)}<b>${esc(A.mult)}</b></span><span class="sure6">Sure hit</span></div>
      <div class="rows6">${rows}</div>${notes}${keyRows5("IN THIS SPECIAL", pv.rows, true)}`;
  }
  // ---------- The phone's sheet (Brief 025 §6, Approved UI v5) ----------
  /* One layout for the attack preview, the special preview and the flag pull: a name strip with the handle dead
     centre, the HP row with the hexes between the bars, the modifiers under the bars, the outcomes, then what a kill or
     a fallen flag brings. Every number from the engine (ui.js reads it), exactly as the desktop sheet shows it. */
  function nameBlock5(st, side, right) {
    const nm = `<span class="nm">${esc(side.name)}</span>`;
    if (side.flag) {
      const tok = `<span class="ftoken">${ic("flag", 12, "#fff", side.team === "S" ? ' style="transform:scaleX(-1)"' : "", 2.2)}</span>`;
      return `<div class="nb${right ? " right" : ""}" role="img" aria-label="${esc(side.name)}">${right ? nm + tok : tok + nm}</div>`;
    }
    const u = E.unitByUid(st, side.uid), tok = tokenInline(iconKey(st.rs, u.card), side.team, 22, u.fk), i = ic("info", 15, "var(--muted)");
    return `<button type="button" class="nb${right ? " right" : ""}" data-act="card" data-uid="${side.uid}" aria-label="${esc(side.name)}: unit information">${right ? i + nm + tok : tok + nm + i}</button>`;
  }
  function hpSide5(side, right) {
    const pct = side.maxHp ? Math.max(0, Math.min(100, (100 * side.hp) / side.maxHp)) : 0, col = side.flag ? "var(--flag)" : teamColor(side.team);
    const num = `<span class="fo-hp"${side.flag ? ' style="color:var(--flag)"' : ""}>${fmt(side.hp)}/${fmt(side.maxHp)}</span>`;
    const bar = `<div class="fo-bar"><i style="width:${pct.toFixed(0)}%;background:${col};${right ? "margin-left:auto" : ""}"></i></div>`;
    return `<div class="hpside" role="img" aria-label="HP ${fmt(side.hp)} of ${fmt(side.maxHp)}">${right ? bar + num : num + bar}</div>`;
  }
  const statHtml5 = (s, right) => {
    const icon = ic(s.key, 14, s.red ? "var(--attack)" : "var(--muted)");
    let num = s.old !== undefined
      ? `<span class="fo-old">${esc(s.old)}</span><span class="fo-new${s.tone === "hurt" ? " hurt" : ""}">${esc(s.val)}</span>`
      : `<span class="fo-num${s.red ? " hurt" : ""}">${esc(s.val)}</span>`;
    if (s.mult) num += `<span class="fo-mult">${esc(s.mult)}</span>`;
    return `<span class="fo-stat" role="img" aria-label="${esc(s.label)} ${s.old !== undefined ? esc(s.old) + " now " : ""}${esc(s.val)}${s.mult ? " " + esc(s.mult) : ""}">${right ? num + icon : icon + num}</span>`;
  };
  /** Strip, HP row and modifier row. `pv` has attacker, target, from, to; `col` is the arrow's colour. */
  function face5(st, pv, col, aStats) {
    const left = pv.attacker.team === "N" ? pv.attacker : pv.target, right = left === pv.attacker ? pv.target : pv.attacker;
    const pointsLeft = left !== pv.attacker, keyOpen = !!App.ui.keyOpen;
    const stats = (side) => (side === pv.attacker && aStats ? aStats : side.stats);
    const mid = `<span class="mid">${esc(pointsLeft ? pv.to : pv.from)}${ic("arrow", 12, col, pointsLeft ? ' style="transform:scaleX(-1)"' : "", 2.2)}${esc(pointsLeft ? pv.from : pv.to)}</span>`;
    return `<div class="strip" data-act="key-toggle">${nameBlock5(st, left, false)}<button type="button" class="handle" data-act="key-toggle" aria-expanded="${keyOpen}" aria-controls="attackkey" aria-label="${keyOpen ? "Hide" : "Show"} the key"><span></span></button>${nameBlock5(st, right, true)}</div>
      <div class="face">${hpSide5(left, false)}${mid}${hpSide5(right, true)}
        <div class="mods left">${stats(left).map((x) => statHtml5(x, false)).join("")}</div><span></span><div class="mods right">${stats(right).map((x) => statHtml5(x, true)).join("")}</div></div>`;
  }
  function outcomes5(segs, n, aria) {
    const cell = (sg, cls, style, html) => `<div class="${cls}" style="grid-column:span ${sg.slots};${style}">${html}</div>`;
    const row = (rowCls, fn) => `<div class="ob-row ${rowCls}" style="grid-template-columns:repeat(${n}, minmax(0, 1fr))">${segs.map(fn).join("")}</div>`;
    return `<div class="ob" role="img" aria-label="${esc(aria)}">
      ${row("ob-p", (sg) => cell(sg, "", "", UI.pct1(sg.p)))}
      ${row("ob-bar", (sg, i) => cell(sg, (i === 0 ? "first " : "") + (i === segs.length - 1 ? "last" : ""), `background:${sg.kills ? "var(--attack)" : `rgba(31,36,33,${sg.opacity.toFixed(3)})`}`, ""))}
      ${row("ob-d", (sg) => cell(sg, sg.kills ? "kill" : "", "", `−${fmt(sg.shown)}`))}</div>`;
  }
  /** §6.5: the results under the outcomes they apply to: a bracket over a range, or a line up to a single outcome. */
  function results5(segs, n, pills) {
    const ks = segs.map((sg, i) => (sg.kills ? i : -1)).filter((i) => i >= 0);
    if (!ks.length || !pills) return "";
    const slots = (a, b) => segs.slice(a, b).reduce((s2, sg) => s2 + sg.slots, 0);
    const before = slots(0, ks[0]), span = slots(ks[0], ks[ks.length - 1] + 1), after = n - before - span;
    const one = ks.length === 1 && before > 0;
    return `<div class="res" style="grid-template-columns:repeat(${n}, minmax(0, 1fr))">${before ? `<div style="grid-column:span ${before}"></div>` : ""}<div class="span" style="grid-column:span ${span}"><div class="${one ? "one" : "brk"}"></div><div class="pills">${pills}</div></div>${after ? `<div style="grid-column:span ${after}"></div>` : ""}</div>`;
  }
  function keyRows5(head, rows, special) {
    if (!App.ui.keyOpen) return "";
    return `<div class="key" id="attackkey"><div class="key-h">${head}</div>${rows.map((r) => `<div class="key-row">${ic(r.icon, 18, special && r.special ? "var(--gold)" : r.red || r.icon === "parry" ? "var(--attack)" : "var(--ink)")}<div>
        <div class="key-1${r.red ? " hurt" : ""}">${esc(r.name)}</div><div class="key-2">${esc(r.means)}</div><div class="key-3">${esc(r.why)}</div></div></div>`).join("") || `<div class="key-3">Nothing changes the numbers in this attack.</div>`}</div>`;
  }
  function renderPreviewPhone(st, u, t, a) {
    const pv = UI.attackPreview(st, u, t, a), segs = pv.segments, n = a.cases.length;
    const kc = E.killConsequences(st, u.uid, t.uid);
    const pills = kc && kc.length ? kc.map((e) => e.type === "spear" ? `<span class="kpill hurt">${ic("setspear", 11, "#fff", "", 2.4)}${fmt(e.amount)}</span>` : `<span class="kpill">${ic("mark", 11, "#fff", "", 2.4)}</span>`).join("") : "";
    return face5(st, pv, "var(--attack)") + outcomes5(segs, n, `Outcomes: ${segs.map((sg) => `${UI.pct1(sg.p)} −${fmt(sg.shown)}${sg.kills ? (pv.pooled ? " brings the flag down" : " kills") : ""}`).join(", ")}`) +
      results5(segs, n, pills) + keyRows5("IN THIS ATTACK", pv.rows);
  }
  function renderPullPhone(st, u, pull) {
    const pv = UI.pullPreview(st, u, pull), segs = pv.segments, n = pull.cases.length;
    const pills = `<span class="kpill hurt">${ic("flag", 11, "#fff", "", 2.4)}Flag falls</span>`;
    return face5(st, pv, "var(--attack)") + outcomes5(segs, n, `Pull outcomes: ${segs.map((sg) => `${UI.pct1(sg.p)} −${fmt(sg.shown)}${sg.kills ? " brings the flag down" : ""}`).join(", ")}`) + results5(segs, n, pills);
  }
  function chip(label, color, dot) { return `<span class="chip" style="color:${color};border-color:${color}"><i style="${dot === "hollow" ? `border:2px solid ${color}` : `background:${color}`}"></i>${esc(label)}</span>`; }
  /** The full unit card (in a match, or on the Lineup screen when `lineup` is given). Text from ui.js, numbers from the engine or the card. */
  function unitCardHtml(rs, code, opt) {
    const c = rs.cards[code], team = opt.team, col = teamColor(team), r = UI.rangeStat(c);
    const head = `<div class="uc-head">${tokenInline(iconKey(rs, code), team, 34, opt.fk)}<div style="flex:1;min-width:0">
        ${opt.side ? `<div class="uc-side" style="color:${col}">${esc(opt.side)}</div>` : ""}<div class="uc-name">${esc(opt.name || c.name)}</div><div class="uc-type">${esc(UI.cardTypeLine(c))}</div></div>
        <button type="button" class="iconbtn" data-act="${opt.closeAct || "sheet-close"}" aria-label="Close unit card">${ic("close", 22)}</button></div>`;
    const stats = opt.stats.map(([label, v]) => `<div><b class="num">${esc(String(v))}</b><span>${esc(label)}</span></div>`).join("");
    // Special (Brief 011, 5e): in a match the name carries a status chip; the Lineup card shows none.
    const spChip = (st) => (st === "Warming up" ? `<span class="spchip warm"><i></i>Warming up</span>` : st === "Used" ? `<span class="spchip used">Used</span>` : st ? `<span class="spchip">${st === "Charged" ? "Charged" : "Unused"}</span>` : "");
    const secs = UI.cardSections(rs, code).map((s) => `<div class="uc-sec"><div class="uc-sh">${esc(s.head.toUpperCase())}<span>${esc(s.sub)}</span></div>
      ${s.items.map((i) => `<div class="uc-ab"><div class="uc-an${i.special ? " sp" : ""}">${esc(i.name)}${i.cost ? `<span class="cost">Cost</span>` : ""}${i.special ? spChip(opt.special) : ""}</div><div class="uc-at">${esc(i.text)}</div></div>`).join("")}${s.note ? `<div class="uc-note">${esc(s.note)}</div>` : ""}</div>`).join("");
    return `<div class="grab" aria-hidden="true"></div>${head}${opt.status || ""}<div class="uc-stats">${stats}</div>${secs}`;
  }
  /* The key (section 10): only what is on the field now, each row drawn like its mark, one line saying why it is there. */
  const KEY_NAMES = { moves: "Move hexes", evade: "Evade", enemyMoves: "Enemy moves", range: "Range", enemyRange: "Enemy range", special: "Special range",
    enemySpecial: "Enemy special", route: "Route", short: "Stops short", mark: "Mark", spear: "Set spear", noattack: "No attack after", tackle: "Tackle",
    hatch: "Set spear", braced: "Braced", bracedLast: "Braced last turn", spReady: "Special ready", spWarm: "Special warming up",
    enemySpReady: "Enemy special ready", enemySpWarm: "Enemy special warming up", canHit: "It can hit you",
    vault: "Vault", closed: "Closed to Vault", pursuit: "Pursuit", charge: "Charge", breakaway: "Breakaway", trample: "Trample" };   // Brief 012
  const KEY_ORDER = Object.keys(KEY_NAMES);
  function keySwatch(kind) {
    const hx = (r, extra) => `<polygon points="${hexPts(14, 14, r)}" ${extra}/>`, c = 14;
    const tok = `<circle cx="14" cy="14" r="6" fill="var(--muted)"/>`;
    let g = "";
    switch (kind) {
      case "moves": case "evade": g = hx(12, `fill="var(--move)" fill-opacity="${kind === "evade" ? 0.18 : 0.16}"`); break;
      case "enemyMoves": g = hx(12, `fill="var(--threat)" fill-opacity="0.16"`); break;
      case "range": case "enemyRange": g = hx(12, `fill="none" stroke="var(--${kind === "range" ? "move" : "threat"})" stroke-width="1.6"`); break;
      case "special": case "enemySpecial": { const col = kind === "special" ? "var(--specialRange)" : "var(--plum)"; g = hx(12, `fill="none" stroke="${col}" stroke-width="3"`) + hx(8, `fill="none" stroke="${col}" stroke-width="1.2"`); break; }
      case "route": g = `<path d="M3 14H25" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M3 14H25" stroke="var(--move)" stroke-width="3.5" stroke-linecap="round"/><polygon points="19,14 9,7.5 9,20.5" fill="var(--move)" stroke="#fff" stroke-width="1.6"/>`; break;
      case "short": g = `<path d="M3 14H25" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4"/>`; break;
      case "hatch": g = hx(11, `fill="url(#keyhatch)" stroke="var(--attack)" stroke-opacity=".4" stroke-dasharray="3 3"`); break;
      case "braced": g = tok + `<circle cx="14" cy="14" r="9.6" fill="none" stroke="var(--brace)" stroke-width="3.2"/>`; break;
      case "bracedLast": g = tok + `<circle cx="14" cy="14" r="9.6" fill="none" stroke="var(--brace)" stroke-width="3.2" stroke-dasharray="4 3"/>`; break;
      case "spReady": case "enemySpReady": g = tok + `<circle cx="14" cy="14" r="9.8" fill="none" stroke="var(--${kind === "spReady" ? "keeper" : "plum"})" stroke-width="4.2"/>`; break;
      case "spWarm": case "enemySpWarm": g = tok + `<circle cx="14" cy="14" r="9.5" fill="none" stroke="var(--${kind === "spWarm" ? "keeper" : "plum"})" stroke-width="2.6" stroke-dasharray="4 3"/>`; break;
      case "canHit": { let m = ""; for (const deg of [45, 135, 225, 315]) { const a = (deg * Math.PI) / 180; m += `M${(c + Math.cos(a) * 7).toFixed(1)} ${(c + Math.sin(a) * 7).toFixed(1)}L${(c + Math.cos(a) * 12.5).toFixed(1)} ${(c + Math.sin(a) * 12.5).toFixed(1)}`; } g = `<circle cx="14" cy="14" r="5" fill="var(--muted)"/><path d="${m}" stroke="var(--threat)" stroke-width="3.2" stroke-linecap="round"/>`; break; }
      case "mark": case "spear": case "noattack": case "tackle": g = pill(14, 14, kind, 0.5); break;
      // Brief 012: the Cavalry marks
      case "vault": g = tok + `<circle cx="14" cy="14" r="10" fill="none" stroke="var(--keeper)" stroke-width="2.4" stroke-dasharray="4 3"/>`; break;
      case "closed": g = hx(11, `fill="none" stroke="var(--attack)" stroke-width="2" stroke-dasharray="5 3"`); break;
      case "charge": case "breakaway": g = hx(12, `fill="var(--keeper)" fill-opacity="0.22" stroke="var(--keeper)" stroke-width="2.4"`); break;
      case "pursuit": case "trample": g = FXD.badgePill([14, 14], kind === "pursuit" ? "pursuit" : "swap"); break;
    }
    return `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style="flex-shrink:0"><defs><pattern id="keyhatch" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#c62828" stroke-width="1.5" stroke-opacity="0.55"/></pattern></defs>${g}</svg>`;
  }
  function keyHtml(rows) {
    const sorted = rows.slice().sort((a, b) => KEY_ORDER.indexOf(a.kind) - KEY_ORDER.indexOf(b.kind));
    return `<div class="key" id="fieldkey"><div class="key-h">ON THE FIELD</div>${sorted.map((r) => `<div class="key-row mk">${keySwatch(r.kind)}<div><div class="key-1">${esc(KEY_NAMES[r.kind] || r.kind)}</div><div class="key-2">${esc(r.line)}</div></div></div>`).join("")}</div>`;
  }
  function renderSheet() { renderSheetBody(); fieldRoom(); }
  /** Phone (review of #47, fixes 2 and 5): while a sheet or the key drawer is over the field, the field buttons hide
      (they are never covered) and the field gets scroll room below its last row as tall as the sheet, so every unit
      in a preview can scroll above it. Nothing covers the top of the field, so it needs no room there. */
  function fieldRoom() {
    const el = $("sheet"), sc = $("fieldscroll");
    const open = !wide() && !el.hidden && el.parentNode === $("fieldwrap");
    $("view-play").classList.toggle("sheet-open", open);
    sc.style.paddingBottom = open ? Math.ceil(el.getBoundingClientRect().height) + "px" : "";
  }
  function renderSheetBody() {
    const st = App.st, ui = App.ui, el = $("sheet"), sc = $("scrim");
    let sh = ui.sheet;
    placeSheet();
    el.className = "";
    // Desktop: while a move is previewed or an enemy is tapped, the key sits in the right-hand column (section 13).
    if (!sh && wide() && st.phase === "play" && (previewRoute() || enemyTapped()) && (ui.keyRows || []).length) sh = { kind: "key", auto: true };
    const phone = !wide();
    $("view-play").classList.toggle("sheet-up", !!(phone && sh && !App.ui.cover && ["attack", "special", "pull"].includes(sh.kind)));   // §6: the sheet takes the unit bar's place
    $("view-play").classList.toggle("end-up", !!(phone && sh && !App.ui.cover && ["over", "rematch"].includes(sh.kind)));   // Brief 029: the end sheets take the bottom (nothing below is playable)
    if (!sh || App.ui.cover) { el.hidden = true; sc.hidden = true; return; }
    if (sh.kind === "key") {
      el.hidden = false; sc.hidden = true; el.className = "preview keysheet";
      el.innerHTML = (sh.auto ? "" : `<button type="button" class="handle" data-act="key-close" aria-expanded="true" aria-controls="fieldkey" aria-label="Hide the key"><span></span></button>`) + keyHtml(ui.keyRows || []);
      return;
    }
    el.hidden = false; sc.hidden = sh.kind === "over" || sh.kind === "rematch" || wide();
    const g = st.rs.game, grab = `<div class="grab" aria-hidden="true"></div>`;
    const two = !!(st.rs.switches && st.rs.switches.dice2d6);
    const diceRow = (v, dodge) => `<div class="dice">${E.dieCases(st).map(([d, p, label]) => `<div><small>${two ? "" : "Die "}${label}${two ? ` · ${Math.round(p * 1000) / 10}%` : ""}</small><b>${fmt(E.applyDie(st, v, d, dodge))}</b></div>`).join("")}</div>`;
    const o = selOptions(), u = ui.sel && E.unitByUid(st, ui.sel);
    if (sh.kind === "attack" && o) {
      const a = o.attacks.find((x) => x.target === sh.target);
      if (!a) { ui.sheet = null; el.hidden = true; sc.hidden = true; return; }
      const t = E.unitByUid(st, a.target);
      el.className = phone ? "preview v5" : "preview"; sc.hidden = true;   // the field stays live under the preview: tap another red ring to switch target
      el.innerHTML = phone ? renderPreviewPhone(st, u, t, a) : renderPreview(st, u, t, a);
    } else if (sh.kind === "special" && o && o.special) {
      const p = spPick(st, u, o, sh.target);
      if (!p) { ui.sheet = null; el.hidden = true; sc.hidden = true; return; }
      el.className = phone ? "preview v6" : "preview v6 wide6"; sc.hidden = true;
      el.innerHTML = renderSpecialSheet(st, u, E.unitByUid(st, p.target || p.hits[0].uid), p);   // Brief 041: a hex centre has no target unit
    } else if (sh.kind === "pull" && o && o.pull && phone) {
      el.className = "preview v5"; sc.hidden = true;
      el.innerHTML = renderPullPhone(st, u, o.pull);
    } else if (sh.kind === "pull" && o && o.pull) {
      const left = g.poleHP - st.pole[E.foeOf(u.team)];
      el.innerHTML = `${grab}<div style="font:700 20px/1.1 var(--display);letter-spacing:.02em">${esc(UI.unitName(st, u))} pulls the ${sideName(E.foeOf(u.team))} flag <span class="muted" style="font:500 13px/1 var(--body)">flag HP ${left}</span></div>
        <div class="calc">${esc(o.pull.parts.join(" · "))} = <b>${fmt(o.pull.value)}</b></div>${diceRow(o.pull.value)}
        <div class="row" style="flex-wrap:nowrap"><button class="btn" data-act="sheet-close" style="flex:1">Cancel</button><button class="btn go" data-act="pull-confirm" style="flex:2">Pull</button></div>`;
    } else if (sh.kind === "info") {
      const x = E.unitByUid(st, sh.uid);
      if (!x) { ui.sheet = null; renderSheet(); return; }
      const s = E.status(st, x), mine = st.phase === "play" && x.team === st.toMove, c = E.card(st, x), r = UI.rangeStat(c);
      const chips = [];
      if (x.hp > 0) {
        if (s.reloading) chips.push(chip("Reloading", "var(--attack)"));
        if (s.braced) chips.push(chip("Braced", "var(--brace)"));
        else if (s.bracedLast) chips.push(chip("Braced last turn", "var(--brace)", "hollow"));
        if (s.pursued) chips.push(chip(`Pursued −${fmt(st.rs.game.pursuitStamina || 0)}`, "var(--attack)"));   // Brief 012: Stamina down next turn (engine state)
        if (s.holder) chips.push(chip("Holding the flag", teamColor(x.team)));
      }
      const status = `<div class="uc-status">${hpLine(s.hp, s.maxHp, x.team, 90)}${x.hp > 0 ? stamSquares(x, mine ? s.stamNow : s.stamNext, 0) : ""}${chips.join("")}</div>`;
      el.className = "card-sheet";
      el.innerHTML = unitCardHtml(st.rs, x.card, { team: x.team, fk: x.fk, side: `${st.names[x.team]}${x.fk ? " · Flagkeeper" : ""}`, name: UI.unitName(st, x), status, special: x.hp > 0 ? s.special : null,
        stats: [["Str", fmt(c.str)], [r.label, fmt(r.val)], ["Move", fmt(E.capOf(st, x))]] });
    } else if (sh.kind === "over") {
      const r = st.result;
      el.className = "endsheet";   // Brief 029 §1 (Approved UI v7): New game the big button; See field · Copy record · Rematch under it
      el.innerHTML = `${grab}<h2>${r.winner ? esc(st.names[r.winner]) + " wins" : "Draw"}</h2><p class="note">${esc(say(r.how))} on turn ${st.turn}. Saved under Matches.</p>
        <button class="btn primary end-new" data-act="new">New game</button>
        <div class="end-row"><button class="btn" data-act="sheet-close">See field</button><button class="btn" data-act="copy-record">Copy record</button><button class="btn" data-act="rematch">Rematch</button></div>`;
    } else if (sh.kind === "rematch") {
      el.className = "endsheet";
      el.innerHTML = grab + rematchHtml(st, sh);
    } else { ui.sheet = null; el.hidden = true; sc.hidden = true; }
  }

  /** Brief 029 §2 (Approved UI v7): the rematch sheet. Each option's help line sits under its name and never wraps;
      the Yes/No switches share one 132 px column. */
  function rematchHtml(st, sh) {
    const m = App.match, o = m.opts;
    const who = (t) => (isBot(t) ? `Bot (${brainOf(t).name})` : st.names[t]);
    const first = sideName(o.first);
    const sw = (k, v) => `<div class="seg rm-seg" role="group" aria-label="${k === "lineups" ? "Same lineups" : k === "sides" ? "Same sides" : "Same dice"}">${[["1", "Yes"], ["0", "No"]].map(([x, l]) => `<button type="button" data-act="rm-set" data-k="${k}" data-v="${x}" aria-pressed="${(x === "1") === v}">${l}</button>`).join("")}</div>`;
    const row = (k, name, help, v, extra) => `<div class="rm-row"><div class="rm-main"><div class="rm-l"><div class="rm-n">${name}</div><div class="rm-h">${esc(help)}</div></div>${sw(k, v)}</div>${extra || ""}</div>`;
    const sidesHelp = o.coin ? (sh.sides ? "Same ends. New coin toss." : "Ends swap. New coin toss.") : (sh.sides ? `Same ends. ${first} moves first.` : `Ends swap. ${first} still moves first.`);
    const code = sh.dice ? o.seed : sh.newSeed;
    const seed = `<div class="rm-seed"><div class="rm-code" aria-label="Game seed"><span class="num">${esc(code || "")}</span>${sh.dice ? "" : `<small>New</small>`}</div><button type="button" class="iconbtn rm-copy" data-act="rm-seed-copy" aria-label="Copy game seed">${ic("copy", 20)}</button></div>`;
    const humans = ["N", "S"].some((t) => !isBot(t));
    return `<h2>Rematch</h2><p class="note">${esc(formatOf(o.format).label)} · Rules ${esc(m.rs.id)} · ${esc(who("N"))} vs ${esc(who("S"))}. Format and settings stay.</p>
      <div class="rm-rows">${row("lineups", "Same lineups", sh.lineups ? "Both sides keep their units." : "Pick again on the Lineup screen.", sh.lineups)}
      ${row("sides", "Same sides", sidesHelp, sh.sides)}
      ${row("dice", "Same dice", sh.dice ? "Same code: same moves, same rolls." : "New code, new rolls.", sh.dice, seed)}</div>
      <div class="rm-btns"><button class="btn" data-act="rm-cancel">Cancel</button><button class="btn primary" data-act="rm-go">${!sh.lineups && humans ? "Next: Lineup" : "Start rematch"}</button></div>`;
  }

  // ---------- The match log (Brief 018 §10, Approved UI v4) ----------
  /* Built from the engine's display-only facts (st.events): newest turn at the top, each turn's actions in play order.
     It shows only what has happened, so it is the same for every game type. Numbers are the board's half points; a
     holder's HP and the flag's share are the display split of the pool (the engine records them that way). */
  const LG = { ink: "#1f2421", muted: "#5f6762", red: "#c62828", flag: "#b07a33", gold: "#d9a514", brace: "#2e3338", light: "#f8f9f5" };
  P.holder = '<path d="M12 2.5 20.2 7.25v9.5L12 21.5 3.8 16.75v-9.5z" stroke-width="2"/><path d="M10 16.5V8h5.5l-1.3 2 1.3 2H10"/>';
  P.hexes = '<path d="M12 3.5 19.4 7.75v8.5L12 20.5 4.6 16.25v-8.5z"/>';
  P.parryX = '<path d="M5 4l11 11"/><path d="M19 4 8 15"/><path d="M13.5 16.5l3 3"/><path d="M10.5 16.5l-3 3"/><path d="M16 19.5l3-3"/><path d="M8 19.5l-3-3"/>';
  P.out = '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>';
  const icA = (name, size, color, label) => ic(name, size, color, label ? ` role="img" aria-label="${esc(label)}" aria-hidden="false"` : "");
  /** A unit's 30 px slot: the 22 px team disc with its white icon, and its ring (braced, warming up, firing). */
  function logToken(st, x, opt) {
    opt = opt || {};
    const size = opt.size || 30, c = size / 2, r = size === 30 ? 11 : 10 * size / 20 * 0.95;
    let rings = "";
    if (opt.braced) rings += `<circle cx="${c}" cy="${c}" r="${size === 30 ? 13.4 : c - 1.4}" fill="none" stroke="#fff" stroke-width="3.6"/><circle cx="${c}" cy="${c}" r="${size === 30 ? 13.4 : c - 1.4}" fill="none" stroke="${LG.brace}" stroke-width="2.2"/>`;
    if (opt.ring === "warm") rings += `<circle cx="${c}" cy="${c}" r="13.4" fill="none" stroke="${LG.gold}" stroke-width="2" stroke-dasharray="3 2.4"/>`;
    if (opt.ring === "fire") rings += `<circle cx="${c}" cy="${c}" r="13.2" fill="none" stroke="${LG.gold}" stroke-width="3"/>`;
    return `<svg class="lg-tok" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(UI.unitName(st, E.unitByUid(st, x.uid) || x))}">${rings}<circle cx="${c}" cy="${c}" r="${r}" fill="${teamColor(x.team)}" ${x.fk ? `stroke="var(--keeper)" stroke-width="1.6"` : ""}/>${iconShape(iconKey(st.rs, x.card), c, c, r * 0.36, "#fff", 1.4)}</svg>`;
  }
  const holderMark = () => icA("holder", 16, LG.flag, "on the flag");
  const hp2 = (a, b) => (b <= 0 ? `${fmt(a)} <span class="lg-ar">→</span> <b class="lg-out">OUT</b>` : a === b ? fmt(b) : `${fmt(a)} <span class="lg-ar">→</span> ${fmt(b)}`);
  const rollTxt = (p) => (!p ? "" : `<span style="color:${p > 0 ? LG.ink : LG.muted}">${p > 0 ? "+" : "−"}${Math.abs(p)}%</span>`);
  function logRow(st, e, open) {
    const u = e.unit, side = u.team, foe = E.foeOf(side), a = e.action === "warmup" ? "special" : e.action;
    const fight = a === "attack" || a === "pull" || (a === "special" && !e.warm);
    const t0 = e.targets && e.targets[0];
    const ring = a === "special" && !e.warm ? "fire" : e.warm || u.sp === "warm" ? "warm" : null;
    const unitCell = `<span class="lg-u">${logToken(st, u, { braced: u.braced, ring })}<span class="lg-hex">${esc(u.from || "")}</span>${u.holder ? holderMark() : ""}</span>`;
    let icon, target = "", result = "", l2 = ["", "", "", ""], l3 = [], extra = "";
    const removed = t0 && t0.removed;
    if (a === "move" || a === "swap") {
      icon = e.evading ? icA("evade", 18, LG.muted, "Evade") : icA("move", 18, LG.muted, a === "swap" ? "Swap" : "Move");
      if (a === "swap" && t0) target = `<span class="lg-u">${logToken(st, t0, { braced: t0.braced })}<span class="lg-hex">${esc(t0.from)}</span></span>`;
      else target = `<span class="lg-u"><span class="lg-slot"></span><span class="lg-hex">${esc(e.end || u.to)}</span>${e.mark ? icA("mark", 15, LG.ink, "stopped by a Mark") : ""}</span>`;
      result = `<span class="lg-mv" role="img" aria-label="${e.steps} hex${e.steps === 1 ? "" : "es"} moved">${ic("hexes", 15, LG.muted)}<b>${e.steps}</b></span>`;
      const sp = (e.spear || []).find((x) => x.uid === u.uid);
      if (sp) {
        l2[0] = `<span class="lg-in">${hp2(u.hpBefore, u.hpAfter)}</span>`;
        l2[2] = `<span class="lg-in lg-sp">${icA("setspear", 13, LG.red, "set spear")}<b style="color:${LG.red}">−${fmt(sp.amount)}</b> <span class="lg-mu">from</span> ${logToken(st, sp.by, { size: 20, braced: true })}<span class="lg-hex">${esc(sp.byHex)}</span></span>`;
      }
    } else if (a === "brace") {
      icon = icA("brace", 18, LG.brace, "Brace");
    } else if (a === "special" && e.warm) {
      icon = icA("special", 18, LG.gold, "Warm-up");
      target = `<span class="lg-spn">${esc(e.special)}</span>`;
    } else if (a === "pull") {
      icon = icA("flag", 18, LG.flag, "Pull");
      target = `<span class="lg-fp" role="img" aria-label="the ${sideName(foe)} flag">${ic("flag", 14, "#fff")}</span>`;
      result = `<b class="lg-dmg" style="color:${LG.flag}">−${fmt(FXD.capTo(e.dmg, e.flag[foe][0]))}</b>`;
      l2[0] = `<span class="lg-in">${fmt(u.hpAfter)}</span>`;
      l2[1] = `<span class="lg-str" role="img" aria-label="Strength ${e.str}">${ic("maul", 12, LG.ink)}${fmt(e.str)}</span>`;
      l2[2] = `<span style="color:${LG.flag}">${hp2(e.flag[foe][0], e.flag[foe][1])}</span>`;
      l2[3] = rollTxt(e.roll);
    } else {   // attack, Reach, special
      const reach = a === "attack" && e.reach;
      icon = a === "special" ? icA("special", 18, LG.gold, e.special) : icA(reach ? "spear" : "attack", 18, removed ? LG.red : LG.ink, reach ? "Reach" : "Attack");
      const tcell = (t) => `<span class="lg-u">${logToken(st, t, { braced: t.braced })}<span class="lg-hex">${esc(t.from)}</span>${t.holder ? holderMark() : ""}</span>`;
      const tHp = (t) => `<span class="lg-in">${hp2(t.hpBefore, t.hpAfter)}${t.holder ? ` <span class="lg-fl" style="color:${LG.flag}">${ic("flag", 13, LG.flag)}${hp2(e.flag[t.team][0], e.flag[t.team][1])}</span>` : ""}</span>`;
      target = t0 ? tcell(t0) : "";
      result = t0 ? `<b class="lg-dmg${t0.removed ? " k" : ""}">−${fmt(FXD.capTo(t0.dmg, FXD.leftOf(e, t0)))}</b>` : "";
      const atHex = a === "special" && e.centre && !(e.targets || []).some((x) => x.from === e.centre) ? ` · ${e.centre}` : "";   // Brief 041: a hex centre
      l2[0] = a === "special" ? `<span class="lg-in lg-spn s">${esc(e.special + atHex)}</span>` : `<span class="lg-in">${u.hpAfter < u.hpBefore ? hp2(u.hpBefore, u.hpAfter) : fmt(u.hpAfter)}</span>`;
      l2[1] = `<span class="lg-str" role="img" aria-label="Strength ${e.str}">${ic("maul", 12, LG.ink)}${fmt(e.str)}</span>`;
      l2[2] = t0 ? tHp(t0) : "";
      l2[3] = a === "special" ? (t0 ? `<span class="lg-mult">${ic("special", 12, LG.gold)}${fmt(t0.mult)}×</span>` : "") : rollTxt(e.roll);
      if (a === "special") for (const t of e.targets.slice(1)) {
        extra += `<span class="lg-l2 lg-x"><span></span><span></span><span>${tcell(t)}</span><span></span><span class="lg-r"><b class="lg-dmg${t.removed ? " k" : ""}">−${fmt(FXD.capTo(t.dmg, FXD.leftOf(e, t)))}</b></span></span>
          <span class="lg-l2"><span></span><span></span><span>${tHp(t)}</span><span></span><span class="lg-r"><span class="lg-mult">${ic("special", 12, LG.gold)}${fmt(t.mult)}×</span></span></span>`;
      }
      if (e.parry && !e.parry.fort) l3.push(`<span class="lg-it">${icA("parryX", 13, LG.red, "Parry")}<b style="color:${LG.red}">−${fmt(e.parry.amount)}</b></span>`);
      if (e.take) l3.push(`<span class="lg-it">${icA("move", 13, LG.ink, "takes the hex")}${esc(e.take)}</span>`);
      const sp = (e.spear || []).find((x) => x.uid === u.uid);
      if (sp) l3.push(`<span class="lg-it">${icA("setspear", 13, LG.red, "set spear")}<b style="color:${LG.red}">−${fmt(sp.amount)}</b> <span class="lg-mu">from</span> ${esc(sp.byHex)}</span>`);
    }
    const stam = `<span class="lg-st" role="img" aria-label="${fmt(u.stamina)} Stamina"><i></i>${fmt(u.stamina)}</span>`;
    const hasL2 = l2.some(Boolean);
    let box = "";
    if (fight && open) {
      const math = (parts, value) => `${esc(parts.join(" · "))} = <b>${fmt(value)}</b>`;
      box = `<span class="lg-box">${a === "special" ? (e.hits || []).map((h) => math(h.parts, h.value)).join("<br>") : math(e.parts || [], e.value)}</span>`;
    }
    return `<button type="button" class="lg-row ${side === "N" ? "n" : "s"}${open ? " open" : ""}" data-act="logrow" data-i="${e.i}"${fight ? ` aria-expanded="${open ? "true" : "false"}"` : ""} style="--sc:${LIGHT[side]}">
      <span class="lg-main">${unitCell}<span class="lg-ic">${icon}</span><span>${target}</span><span>${stam}</span><span class="lg-r">${result}</span></span>
      ${hasL2 ? `<span class="lg-l2"><span>${l2[0]}</span><span class="lg-c">${l2[1]}</span><span>${l2[2]}</span><span></span><span class="lg-r">${l2[3]}</span></span>` : ""}
      ${extra}${l3.length ? `<span class="lg-l3">${l3.join("")}</span>` : ""}${box}</button>`;
  }
  /** One divider per side-turn; South's mirrored. Kinds can be added later (overtime, §10.9). */
  function logDivider(st, g) {
    const side = g.team, foe = E.foeOf(side);
    const used = g.rows.reduce((s, e) => s + (e.command || 0), 0);
    let killed = 0, lost = 0;
    for (const e of g.rows) {
      for (const t of e.targets || []) if (t.removed && t.team !== side) killed++;
      if (e.unit && e.unit.removed) lost++;
      for (const sp of e.spear || []) if (sp.victim && sp.victim.removed && sp.victim.uid !== (e.unit && e.unit.uid)) { if (sp.victim.team === side) lost++; else killed++; }
    }
    const f0 = g.rows.length ? g.rows[0].flag[foe][0] : null, f1 = g.rows.length ? g.rows[g.rows.length - 1].flag[foe][1] : null;
    const sum = [`<span class="lg-di" role="img" aria-label="Command ${fmt(used)} of ${fmt(g.avail)} used"><i></i>${fmt(used)}/${fmt(g.avail)}</span>`];
    if (killed) sum.push(`<span class="lg-di" role="img" aria-label="${killed} enemy unit${killed > 1 ? "s" : ""} out">${ic("out", 13, "#ff9a8a")}${killed}</span>`);
    if (lost) sum.push(`<span class="lg-di" role="img" aria-label="${lost} own unit${lost > 1 ? "s" : ""} lost">${ic("parryX", 13, "#ff9a8a")}${lost}</span>`);
    if (f0 !== null && f0 !== f1) sum.push(`<span class="lg-di" role="img" aria-label="${sideName(foe)} flag ${fmt(f0)} to ${fmt(f1)}">${ic("flag", 13, LIGHT[foe])}${fmt(f0)} → ${fmt(f1)}</span>`);
    return `<div class="lg-div ${side === "N" ? "n" : "s"}" role="heading" aria-level="3" aria-label="Turn ${g.turn}, ${sideName(side)}"><span class="lg-dl"><i style="background:${LIGHT[side]}"></i>TURN ${g.turn}</span><span class="lg-dr">${sum.join("")}</span></div>`;
  }
  function logGroups(st) {
    const groups = []; let cur = null;
    for (const e of st.events || []) {
      if (e.kind === "turn" && e.team) {
        const sp = st.spend.find((x) => x.team === e.team && x.turn === e.turn);
        cur = { turn: e.turn, team: e.team, avail: sp ? sp.cmd : 0, rows: [] }; groups.push(cur); continue;
      }
      if (cur && e.unit && e.action && e.action !== "done") cur.rows.push(e);
    }
    return groups;
  }
  /** The settings bar: the match's real settings, never changing during a match. */
  function logBar(st) {
    const m = App.match, fm = formatOf(m.opts.format);
    const preset = (D.PRESETS || []).some((p) => p.id === m.rs.id) || m.rs.id === D.DEFAULT_RULESET.id;
    const bots = ["N", "S"].filter(isBot);
    const opp = bots.length ? `${ic("bot", 13)}${esc(bots.length === 2 ? [...new Set(bots.map((t) => shortBrain(brainOf(t))))].join(" vs ") : "vs " + shortBrain(brainOf(bots[0])))}` : `${ic("person", 13)}Hot seat`;
    return `<div class="lg-bar"><div class="lg-b1"><b>${esc(fm.label)}</b><span>FOOT ONLY · RULES ${esc(preset ? m.rs.id : m.rs.name)}</span></div>
      <div class="lg-b2"><span>${ic("hourglass", 13)}${E.turnLimit(st)} turns</span><span>${opp}</span><span><i style="background:${LIGHT[st.first]}"></i>${sideName(st.first)} first</span></div></div>`;
  }
  function logRowsHtml(st) {
    const open = App.ui.logRows || {};
    const groups = logGroups(st).reverse();
    let h = "";
    for (const g of groups) h += logDivider(st, g) + g.rows.map((e) => logRow(st, e, !!open[e.i])).join("");
    if (st.phase !== "deploy") h += `<div class="lg-end">Both sides deployed · ${sideName(st.first)} moves first</div>`;
    else h += `<div class="lg-end">Deploying</div>`;
    return h;
  }
  function logHtml(st) { return `<div class="lg">${logBar(st)}<div class="lg-rows">${logRowsHtml(st)}</div></div>`; }
  /** Phone: the field area swaps for the log; the top bar, tag and action panel stay. Desktop: the Recent list. */
  /* Desktop (the Editor, 22 Nov, review of #54; F018-6 for a lasting design): the log is a panel on the field's left.
     1200 px and wider it sits beside the field, open unless the player collapsed it (remembered on this device);
     narrower it starts collapsed and opens over the field. Phone (under 900 px): the field area swaps for the log. */
  const LOG_DOCK = 1200;
  const logDocked = () => window.innerWidth >= LOG_DOCK;
  function logPanelOpen() { return logDocked() ? Store.local("logPanel") !== false : !!App.ui.logOverlay; }
  function toggleLog() {
    if (!wide()) { App.ui.logOpen = !App.ui.logOpen; renderLog(); if (App.ui.logOpen) $("logview").scrollTop = 0; else requestAnimationFrame(updateEdges); return; }
    // Keep the same hex in the middle of the field while the field's width changes (third review: the field jumped).
    const v0 = viewBox(), mid = boardAt(v0.w / 2, v0.h / 2), wasFar = App.ui.zoom == null, k0 = curK();
    if (logDocked()) Store.local("logPanel", !logPanelOpen()); else App.ui.logOverlay = !App.ui.logOverlay;
    if (!wasFar && logDocked()) App.ui.zoom = k0;
    render();
    const v1 = viewBox(), sc = $("fieldscroll"), svg = $("board"), k = curK(), off = svgOff(svg);
    sc.scrollLeft = mid[0] * k + off[0] - v1.w / 2; sc.scrollTop = mid[1] * k + off[1] - v1.h / 2;
    requestAnimationFrame(updateEdges);
  }
  function renderLog() {
    const st = App.st, ui = App.ui, el = $("logview"), side = $("logside"), b = $("logbtn"), vp = $("view-play");
    const desk = wide(), on = !desk && !!ui.logOpen, panel = desk && logPanelOpen();
    vp.classList.toggle("log-open", on);
    vp.classList.toggle("log-docked", panel && logDocked());
    vp.classList.toggle("log-over", panel && !logDocked());
    el.hidden = !on; side.hidden = !panel;
    if (b) {
      const fieldMode = on || (panel && !logDocked()), want = fieldMode ? "field" : "log";
      b.hidden = desk && panel && logDocked();   // docked: the panel has its own Hide button
      if (b.dataset.mode !== want) { b.dataset.mode = want; b.innerHTML = ic(fieldMode ? "showField" : "list", 20); b.setAttribute("aria-label", fieldMode ? (desk ? "Hide match log" : "Show field") : "Show match log"); }
    }
    if (on) el.innerHTML = logHtml(st);
    if (panel) {
      const old = side.querySelector(".ls-scroll"), keep = old ? old.scrollTop : 0;
      side.innerHTML = `<button type="button" class="fbtn lg-hide" data-act="log" aria-label="Hide match log">${ic("back", 20)}</button><div class="ls-scroll">${logHtml(st)}</div>`;
      side.querySelector(".ls-scroll").scrollTop = keep;
    }
  }

  // ---------- Drawing: side column (desktop) ----------
  function renderSide() {
    const st = App.st, el = $("roster");
    if (st.phase === "deploy") { el.innerHTML = `<h3>Units</h3><p class="note">Shown once both sides have deployed.</p>`; return; }
    let h = `<h3>Units</h3><table><tbody>`;
    for (const t of ["N", "S"]) {
      h += `<tr class="teamhead" style="color:${teamColor(t)}"><td colspan="4">${esc(st.names[t])}</td></tr>`;
      for (const u of st.units.filter((x) => x.team === t)) {
        if (u.hp <= 0) { h += `<tr class="gone"><td>${esc(u.id)}</td><td></td><td>0</td><td></td></tr>`; continue; }
        const s = E.status(st, u);
        h += `<tr data-uid="${u.uid}" style="cursor:pointer"><td style="display:flex;align-items:center;gap:6px">${iconInline(iconKey(st.rs, u.card), teamColor(t), 16)}<b>${esc(u.id)}</b></td><td class="num">${u.hex}</td><td class="num">${fmt(s.hp)}/${s.maxHp}${s.dodge !== null && s.dodge !== undefined ? ` · ${s.dodge}%` : ""}</td><td>${[s.braced ? ic("brace", 14, "var(--brace)") : "", s.reloading ? ic("reload", 14, "var(--attack)") : "", s.warming ? ic("special", 14, "var(--gold)") : "", s.done ? ic("endunit", 14, "var(--muted)") : ""].join("")}</td></tr>`;
      }
    }
    el.innerHTML = h + `</tbody></table>`;
    // The match log's rows now live in the left panel (the Editor, 22 Nov), not a Recent list here.
  }

  // ---------- Hint over the field ----------
  function renderHint() {
    const st = App.st, ui = App.ui, el = $("hint"), o = st && st.phase === "play" ? selOptions() : null;
    let t = "";
    if (o && ui.ghost && o.moves[ui.ghost]) {
      t = "";   // Brief 017: the route, its badges and the Move button say it all
    } else if (o && ui.armed) { const r = rideNow(); t = r && r.kind === "charge" && !r.from ? "Tap an end hex or a target" : r && r.kind === "breakaway" ? (r.taps.length || r.strike ? "Tap the next enemy, or confirm" : "Tap enemies to ride over, then the strike") : "Tap a target"; }   // Brief 026: words name the thing, not the mark; Brief 012: the ride's taps
    else if (o && o.evading) { const tg = E.unitByUid(st, o.evading); t = Object.keys(o.moves).length ? `Evade: step further from ${tg ? UI.unitName(st, tg) : "the target"}, or End unit` : `Can't evade: ${spWords(E.whyNoMove(st, E.unitByUid(st, ui.sel)))} · End unit`; }
    if (ui.pill && st && st.phase === "play") t = ui.pill;   // Brief 026: a tapped reason, for a moment
    el.hidden = !t || !!ui.sheet; el.textContent = t;
  }

  // ---------- The hot-seat snap (Brief 014) ----------
  /* When both sides are human, each time the side to move changes during play (the first turn after the start cover
     included) the field scrolls so that side's own end is at the edge of the view nearest it: North to the very top,
     South to the very bottom. Not against the bot, not during deployment (its covers scroll on their own), not while a
     cover is up. The player can scroll freely after it. */
  function snapDue() {
    const st = App.st;
    return !!(st && st.phase === "play" && bothHuman() && !App.ui.cover && !App.ui.anim && App.ui.snapped !== st.turn + st.toMove);
  }
  /** Scroll so a side's own end of the field is in view (its flag's end as drawn), across onto its flag if wider. */
  function scrollToEnd(t) {
    const sc = $("fieldscroll"), k = curK(), [fx, fy] = pos(fld().FLAG[t]), off = svgOff($("board")), v = viewBox();
    sc.scrollTop = fy < boardH() / 2 ? 0 : sc.scrollHeight - sc.clientHeight;
    sc.scrollLeft = Math.max(0, fx * k + off[0] - v.w / 2);
  }
  function hotSeatSnap() {
    const st = App.st, sc = $("fieldscroll");
    App.ui.snapped = st.turn + st.toMove;
    if (!sc) return;
    // Brief 018: to the mover's own flag end as drawn (the top in view 1 for North; the bottom in view 2; the mover's near
    // end in view 3), and across onto its flag when the field is wider than the view.
    const k = curK(), [fx, fy] = pos(fld().FLAG[st.toMove]), svg = $("board"), v = viewBox();
    const to = { behavior: "smooth" };
    if (sc.scrollHeight > sc.clientHeight + 2) to.top = fy < boardH() / 2 ? 0 : sc.scrollHeight - sc.clientHeight;
    if (sc.scrollWidth > sc.clientWidth + 2) to.left = Math.max(0, fx * k + svgOff(svg)[0] - v.w / 2);
    if (to.top !== undefined || to.left !== undefined) sc.scrollTo(to);
  }

  // ---------- Covers ----------
  function showCover(html) { $("coverbox").innerHTML = html; $("cover").hidden = false; }
  function renderCover() {
    const c = App.ui.cover;
    if (!c) { if (App.view === "play") $("cover").hidden = true; return; }
    if (c.kind === "deploy") showCover(`<h2>${sideName(c.team)} deploys</h2><p>${sideName(E.foeOf(c.team))}, look away. ${sideName(c.team)} places its units without seeing the other side.</p><button class="btn" data-act="cover-ok">I'm ${sideName(c.team)}</button>`);
    else if (c.kind === "start") showCover(`<h2>Both sides deployed</h2><p>${sideName(App.st.first)} moves first${App.match.opts.coin ? " (coin toss)" : ""}, with ${fmt(E.commandFor(App.st, App.st.first, "first"))} Command on turn 1.</p><button class="btn" data-act="cover-ok">Show the field</button>`);
  }

  function render() {
    if (App.view !== "play" || !App.st) return;
    const ui = App.ui, w = wantOrient();
    let anim = false;
    if (!ui.anim && (w.flip !== !!ui.flip || w.rot !== !!ui.rot)) {
      if (App.st.phase === "play" && !ui.cover && ui.orientSet) anim = true;   // a turn change (or a new view): the turn animation
      else setOrient(w);
    }
    ui.orientSet = true;
    if (App.st.phase !== "over") ui.lastMover = moverNow();
    if (!ui.sel) ui.spRow = false;   // Brief 026: the special row belongs to the tapped unit
    renderTopbar(); renderBoard(); renderUnitbar(); updateTurnLine(); renderActions(); renderSheet(); renderSide(); renderCover(); renderHint(); renderMenu();
    renderLog();   // the log panel first: it changes the field's width
    if (ui.deployView) deployFit();
    applyZoom(); renderTag();
    $("namesbtn").setAttribute("aria-pressed", ui.names ? "true" : "false");
    if (anim) { turnAnim(w, () => render()); return; }
    if (ui.anim) return;
    if (snapDue()) { App.ui.scrollTo = null; requestAnimationFrame(() => { hotSeatSnap(); updateEdges(); }); }
    else if (App.ui.scrollEnd) { const t = App.ui.scrollEnd; App.ui.scrollEnd = null; requestAnimationFrame(() => { scrollToEnd(t); updateEdges(); }); }
    else if (App.ui.scrollTo) { const h = App.ui.scrollTo; App.ui.scrollTo = null; requestAnimationFrame(() => { revealHex(h, true); updateEdges(); }); }
    else requestAnimationFrame(updateEdges);
    botTick();
  }

  // ---------- Taps on the field ----------
  function onBoardTap(hex) {
    const st = App.st, ui = App.ui;
    if (!st || ui.cover) return;
    if (st.phase === "deploy") {
      const t = deployTeam(), zone = new Set(E.deployZone(st, t));
      const occupant = Object.keys(ui.placements).find((uid) => ui.placements[uid] === hex);
      if (occupant) {
        if (ui.deploySel && ui.deploySel !== occupant && ui.placements[ui.deploySel]) {
          const h0 = ui.placements[ui.deploySel]; ui.placements[occupant] = h0; ui.placements[ui.deploySel] = hex; ui.deploySel = nextUnplaced(t);
        } else if (ui.deploySel && ui.deploySel !== occupant) {
          delete ui.placements[occupant]; ui.placements[ui.deploySel] = hex; ui.deploySel = occupant;
        } else ui.deploySel = ui.deploySel === occupant ? nextUnplaced(t) : occupant;
      } else if (ui.deploySel && zone.has(hex)) { ui.placements[ui.deploySel] = hex; ui.deploySel = nextUnplaced(t); }
      else if (zone.has(hex)) toast("Pick a unit from the bench first.");
      else toast(`${hex} is outside ${sideName(t)}'s deployment area.`);
      render(); return;
    }
    if (st.phase === "over") { const here = E.alive(st).find((u) => u.hex === hex); ui.sel = here ? here.uid : null; render(); return; }
    ui.confirmEnd = false;
    const here = E.alive(st).find((u) => u.hex === hex);
    const sel = ui.sel && E.unitByUid(st, ui.sel);
    const o = selOptions();
    if (o) {
      if (ui.armed === "special" && o.special && rideTap(st, sel, o, hex, here)) return;   // Brief 012: Charge's end hex, Breakaway's taps
      // Brief 041: Arc Hit armed on v3.12. A legal hex centre (empty, or a friend's hex: the tap aims, it doesn't select
      // the friend) opens the sheet; an empty hex that isn't legal gives the engine's reason; a friend on a hex that
      // isn't a legal centre selects as before (Cancel the special first to switch units on a legal one).
      if (ui.armed === "special" && o.special && o.special.centres && E.specialOf(st, sel) === "arcHit") {
        if (o.special.centres.some((c) => c.centre === hex) && (!here || here.team === sel.team)) { ui.sheet = specialSheet("@" + hex); ui.ghost = null; render(); revealAbove(sel.hex); return; }
        if (!here) { reasonPill(E.arcCentreWhy(st, sel, hex) || "No enemy in that arc"); return; }
      }
      if (here && here.team !== sel.team && ui.armed === "special" && o.special) {   // Brief 011: fire at a ringed target
        if (spTargets(st, sel, o).some((x) => x.target === here.uid)) { ui.sheet = specialSheet(here.uid); ui.ghost = null; render(); revealAbove(sel.hex); return; }
      }
      if (here && here.team !== sel.team && ui.armed !== "special") {
        const a = targetsFor(o, ui.armed).find((x) => x.target === here.uid);
        if (a) { ui.sheet = attackSheet(here.uid); ui.ghost = null; render(); revealAbove(sel.hex); return; }
      }
      if (hex === fld().FLAG[E.foeOf(sel.team)] && o.pull) { ui.sheet = { kind: "pull" }; ui.ghost = null; ui.armed = null; render(); revealAbove(sel.hex); return; }
      if (!here && !ui.armed && !o.moves[hex] && E.card(st, sel).mounted && hex === fld().FLAG[sel.team]) {   // Brief 012 (4.2): refused, with the engine's reason
        const r = E.act(E.clone(st), { type: "move", uid: sel.uid, to: hex }); reasonPill(r.ok ? null : r.error); return;
      }
      if (!here && !ui.armed && o.moves[hex]) {
        if (ui.ghost === hex) { act({ type: "move", uid: sel.uid, to: hex }); return; }
        ui.ghost = hex; ui.sheet = null; render(); return;
      }
    }
    ui.ghost = null; ui.armed = null; ui.sheet = null; ui.spRow = false;
    if (o && o.evading && here && here.team === sel.team && here.uid !== sel.uid) endEvade(sel.uid);   // v3.3
    ui.sel = here ? (ui.sel === here.uid ? null : here.uid) : null;
    render();
  }
  /** v3.3: picking another unit ends a pending Evade, as End unit does. */
  function endEvade(uid) { const keep = App.ui.sel; act({ type: "done", uid }); App.ui.sel = keep; }

  // ---------- Drag one unit onto a friend to swap ----------
  function onPointerDown(e) {
    const g = e.target.closest(".unit"); const st = App.st;
    if (!g || !st || st.phase !== "play" || isBot(st.toMove)) return;
    const u = E.unitByUid(st, g.dataset.uid);
    if (!u || u.team !== st.toMove || u.done) return;
    App.ui.drag = { uid: u.uid, x: e.clientX, y: e.clientY, active: false };
    // Capture on the whole field: the token under the finger is redrawn during the drag, and a touch
    // whose target vanishes would otherwise be cancelled.
    try { $("board").setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
  }
  function hexAt(x, y) { const el = document.elementFromPoint(x, y), g = el && el.closest("#board [data-hex]"); return g ? g.dataset.hex : null; }
  function onPointerMove(e) {
    const d = App.ui.drag;
    // Brief 017 §13 (desktop, a mouse): pointing at a move hex shows the full first-tap preview; one click moves.
    if (GS.mode === "pan" || GS.mode === "pinch") return;
    if (!d && e.pointerType === "mouse" && wide() && App.st && App.view === "play" && !App.ui.armed && !(App.ui.sheet && App.ui.sheet.kind !== "info")) {
      const o = selOptions(), h = hexAt(e.clientX, e.clientY);
      const g = o && h && o.moves[h] && !E.alive(App.st).some((u) => u.hex === h) ? h : null;
      if (g !== App.ui.ghost && (g || App.ui.hoverGhost)) { App.ui.ghost = g; App.ui.hoverGhost = !!g; renderBoard(); renderUnitbar(); renderActions(); renderSheet(); renderHint(); }
      return;
    }
    if (!d) {   // Brief 011: while a special is armed, hovering a target outlines Arc Hit's arc
      if (App.ui.armed !== "special" || !App.st) return;
      const h = hexAt(e.clientX, e.clientY), x = h && E.alive(App.st).find((u) => u.hex === h), o = selOptions();
      const id = h && o && o.special && (o.special.centres || []).some((c) => c.centre === h) ? "@" + h : x ? x.uid : null;   // Brief 041: a hex centre outlines its arc
      if (id !== App.ui.spHover) { App.ui.spHover = id; renderBoard(); }
      return;
    }
    if (!d.active && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) {
      const o0 = selOptions(); if (o0 && o0.evading && App.ui.sel !== d.uid) endEvade(App.ui.sel);   // v3.3
      d.active = true; App.ui.sel = d.uid; App.ui.ghost = null; App.ui.armed = null; App.ui.sheet = null; App.ui.spRow = false; render();
    }
    if (!d.active) return;
    e.preventDefault();
    // Show where the unit would land while the finger is over a reachable hex.
    const h = hexAt(e.clientX, e.clientY), o = selOptions();
    const g = o && h && o.moves[h] && !E.alive(App.st).some((u) => u.hex === h) ? h : null;
    if (g !== App.ui.ghost) { App.ui.ghost = g; renderBoard(); renderUnitbar(); renderHint(); }
  }
  function onPointerUp(e) {
    const d = App.ui.drag; App.ui.drag = null;
    if (!d) return;
    App.ui.suppressClick = true; setTimeout(() => (App.ui.suppressClick = false), 60);
    // A press on your own unit that didn't drag is a tap (the browser's own click is blocked so the field doesn't scroll).
    if (!d.active) { const h0 = hexAt(e.clientX, e.clientY); if (h0 && !tapsBlocked() && Math.hypot(e.clientX - d.x, e.clientY - d.y) <= 8) onBoardTap(h0); return; }
    const st = App.st, o = selOptions(), h = hexAt(e.clientX, e.clientY);
    App.ui.ghost = null;
    if (!o || !h || h === E.unitByUid(st, d.uid).hex) { render(); return; }
    const here = E.alive(st).find((x) => x.hex === h);
    // Drop on a reachable empty hex: move. On a friend next to it: swap. On a target: open the attack preview.
    if (!here && o.moves[h]) { act({ type: "move", uid: d.uid, to: h }); return; }
    if (here && here.team === st.toMove) {
      if (o.swaps.includes(here.uid)) { act({ type: "swap", uid: d.uid, with: here.uid }); return; }
      toast("Swap needs a friend next to it and the Stamina for both moves.");
    } else if (here && targetsFor(o).some((a) => a.target === here.uid)) {
      App.ui.sheet = attackSheet(here.uid); render(); revealAbove(E.unitByUid(st, d.uid).hex); return;
    } else if (here) toast(`${UI.unitName(st, E.unitByUid(st, d.uid))} cannot attack that unit from here.`);
    else toast(`${UI.unitName(st, E.unitByUid(st, d.uid))} cannot reach ${h}.`);
    render();
  }

  // ---------- Actions ----------
  /** A short trail of the last button presses and what they did, copied with the match record (fourth review: to see
      what happened when a press seems to do nothing). Never saved with the match, never read by the rules. */
  const TRAIL = [];
  function trail(what) { TRAIL.push(new Date().toISOString().slice(11, 19) + " " + what); if (TRAIL.length > 40) TRAIL.shift(); }
  const BOT_TURN_LOCKED = new Set(["move-confirm", "attack-confirm", "pull-confirm", "special-confirm", "sp-big", "sp-warm", "brace", "done", "swap", "undo", "end", "menu-surrender"]);
  async function onAction(a, el) {
    const ui = App.ui, st = App.st;
    if (App.view === "play" && st) trail(`${a}${el && el.dataset.target ? " → " + el.dataset.target : ""} (sel ${ui.sel || "-"}, sheet ${ui.sheet ? ui.sheet.kind : "-"}, armed ${ui.armed || "-"}, actions ${App.match ? App.match.actions.length : 0})`);
    if (a !== "end" && ui.confirmEnd) { ui.confirmEnd = false; if (App.view === "play") renderActions(); }
    // Brief 034 §1.5: the screen stays live while the bot thinks, but nobody acts for the bot's side or ends its turn.
    if (App.view === "play" && st && st.phase === "play" && isBot(st.toMove) && BOT_TURN_LOCKED.has(a)) return;
    switch (a) {
      case "go": {
        const to = el.dataset.to;
        if ((App.view === "units" || App.view === "rules") && App.dirty && !(await confirmBox("Leave without saving?", "Your rule-set changes are not saved.", "Leave", "danger"))) break;
        if (App.view === "opponent" && App.brainDirty && !(await confirmBox("Leave without saving?", "Your brain changes are not saved.", "Leave", "danger"))) break;
        if (App.view === "units" || App.view === "rules") { App.edit = E.clone(App.rulesets[App.editId]); App.dirty = false; }
        if (App.view === "opponent") { App.brainEdit = E.clone(App.brains[App.brainId]); App.brainDirty = false; }
        show(to); break;
      }
      case "go-units": if (App.view !== "rules") App.sheetBack = el.dataset.from || "home"; show("units"); break;
      case "go-rules": show("rules"); break;
      case "go-opponent": show("opponent"); break;
      case "go-match": loadMatches(); show("match"); break;
      case "continue": {
        if (App.live && (!App.match || App.match.id !== App.live.id)) { App.match = E.clone(App.live); App.live = App.match; rebuild(); resetUi(); if (App.st.phase === "deploy") beginDeploy(); else App.ui.scrollTo = fld().centre; }
        show("play"); break;
      }
      case "new": {
        const cur = App.match && App.st && App.st.phase !== "over" ? App.match : (liveSummary() ? App.live : null);
        if (cur) {
          if (!(await confirmBox("Abandon the match in progress?", "It is saved under Matches as unfinished.", "Abandon and start new", "danger"))) break;
          if (!App.match || App.match.id !== cur.id) { App.match = E.clone(cur); rebuild(); }
          const kept = (Store.local("matches") || {})[cur.id] || App.matches.find((x) => x.id === cur.id);
          if (!(kept && kept.how !== "abandoned") && App.st.phase !== "over") Store.saveAbandoned(App.match, App.st);   // Brief 029: never re-file a finished match
          else Store.clearLive();
          App.match = null; App.st = null; Store.clearLive();
        }
        App.rematch = null;
        App.setup = loadSetup(); App.botPicks = {}; App.setupScroll = 0;
        show("setup"); break;
      }
      case "seed-new": App.setup.seed = E.makeSeed(); renderSetup(); toast("New seed."); break;   // this game only; Each game is unchanged (Round 16)
      case "seed-copy": {
        const v = App.setup.seed;
        try { await navigator.clipboard.writeText(v); toast("Seed copied."); } catch (e) { toast("Seed: " + v); }
        break;
      }
      case "setup-next": setupNext(); break;
      case "go-settings": show("settings"); break;
      case "settings-reset": {   // every Game settings choice back to its default, no confirm
        Object.assign(App.setup, E.clone(SETTINGS_DEFAULTS), { keptSeed: null });
        for (const t of ["N", "S"]) App.setup.players[t].brainId = "default";
        saveSetup(); renderSettings(); break;
      }
      case "swap-ends": swapEnds(); break;
      case "pick-era": toast("TEST is the only era for now."); break;
      case "pick-region": toast("TEST is the only region for now."); break;
      case "pick-difficulty": toast("TEST is the only difficulty for now."); break;
      case "pick-persona": stepPersona(el.dataset.side); break;
      case "persona-open": App.personaSide = el.dataset.side; renderPersona(); break;
      case "persona-done": App.personaSide = null; renderPersona(); break;
      case "persona-default": { const p = App.setup.players[App.personaSide]; if (p) { p.persona = { preset: "default", custom: null }; saveSetup(); renderPersona(); renderSetup(); } break; }
      case "pick-plus": { const p = curPick(); p.counts[el.dataset.card] = (p.counts[el.dataset.card] || 0) + 1; App.lineupShortAt = 0; renderLineup(); renderLineupCard(); break; }
      case "pick-minus": { const p = curPick(); p.counts[el.dataset.card] = Math.max(0, (p.counts[el.dataset.card] || 0) - 1); App.lineupShortAt = 0; renderLineup(); renderLineupCard(); break; }
      case "lineup-next": lineupNext(); break;
      case "lineup-reset": {   // Brief 029 §5: every unit count to 0; an old preset's Flagkeeper stays; no confirm
        const p = curPick(); if (!p) break;
        for (const c in p.counts) p.counts[c] = 0;
        App.lineupShortAt = 0; App.lineupCard = null; renderLineupCard(); renderLineup(); break;
      }
      case "botpick-open": case "botpick-edit": openBotPick(); break;
      case "botpick-clear": { const bs = botSide(); if (bs && App.botPicks) delete App.botPicks[bs]; renderLineup(); break; }
      case "botpick-back": App.lineupMode = "human"; App.botEdit = null; App.lineupSide = App.botReturn; App.lineupCard = null; show("lineup"); break;
      case "rematch-back": {   // Brief 029 §3: the Lineup screen's top arrow during a rematch: back to the sheet, choices as left
        const r = App.rematch; if (!r) { show("setup"); break; }
        App.rematch = null; $("cover").hidden = true;
        App.match = r.from; rebuild(); resetUi(); App.ui.sheet = r.c; show("play"); break;
      }
      case "rematch": ui.sheet = rematchSheet(); render(); break;
      case "rm-set": if (ui.sheet && ui.sheet.kind === "rematch") { ui.sheet[el.dataset.k] = el.dataset.v === "1"; renderSheet(); } break;
      case "rm-cancel": ui.sheet = { kind: "over" }; render(); break;
      case "rm-go": rematchGo(); break;
      case "rm-seed-copy": {
        const sh = ui.sheet; if (!sh || sh.kind !== "rematch") break;
        const v = sh.dice ? App.match.opts.seed : sh.newSeed;
        try { await navigator.clipboard.writeText(v); toast("Seed copied."); } catch (e) { toast("Seed: " + v); }
        break;
      }
      case "cover-ok": $("cover").hidden = true; if (App.view === "play") { ui.cover = null; render(); } break;
      case "zoom": zoomStep(); break;
      case "log": toggleLog(); break;
      case "logrow": {
        const i = +el.dataset.i; if (!el.hasAttribute("aria-expanded")) break;
        ui.logRows = ui.logRows || {}; ui.logRows[i] = !ui.logRows[i];
        if (App.view === "match") renderMatchView(); else renderLog();
        break;
      }
      case "names": ui.names = !ui.names; Store.local("names", ui.names); renderBoard(); $("namesbtn").setAttribute("aria-pressed", ui.names ? "true" : "false"); break;
      case "edge-top": $("fieldscroll").scrollBy({ top: -$("fieldscroll").clientHeight * 0.7, behavior: "smooth" }); break;
      case "edge-bottom": $("fieldscroll").scrollBy({ top: $("fieldscroll").clientHeight * 0.7, behavior: "smooth" }); break;
      // deploy
      case "deploy-pick": ui.deploySel = el.dataset.uid; render(); if (ui.placements[ui.deploySel]) revealHex(ui.placements[ui.deploySel]); break;
      case "deploy-takeback": delete ui.placements[ui.deploySel]; render(); break;
      case "deploy-fill": {
        const t = deployTeam(), auto = Bot.deploy(st, t, BR.DEFAULT_BRAINS.standard, () => 0.5);
        const taken = new Set(Object.values(ui.placements));
        const free = E.deployZone(st, t).filter((h) => !taken.has(h)).sort((a, b) => fld().dist(a, fld().centre) - fld().dist(b, fld().centre));
        for (const u of st.units.filter((x) => x.team === t && !ui.placements[x.uid])) {
          let h = auto[u.uid]; if (!h || taken.has(h)) h = free.find((x) => !taken.has(x));
          ui.placements[u.uid] = h; taken.add(h);
        }
        ui.deploySel = null; render(); break;
      }
      case "deploy-done": {
        const t = deployTeam();
        const r = E.act(st, { type: "deploy", team: t, placements: ui.placements });
        if (!r.ok) { toast(named(st, r.error)); render(); break; }
        App.match.actions = E.clone(st.actions);
        ui.deploySel = null;
        beginDeploy(); Store.saveLive(App.match);
        render(); break;
      }
      // play
      case "arm-attack": case "arm-reach": {
        const kind = a === "arm-attack" ? "attack" : "reach";
        ui.armed = ui.armed === kind ? null : kind; ui.ghost = null; ui.sheet = null;
        const o = selOptions(), list = o ? targetsFor(o, kind) : [];
        if (ui.armed && list.length === 1) ui.sheet = attackSheet(list[0].target);
        render(); if (ui.sheet) revealAbove(E.unitByUid(st, ui.sel).hex); break;
      }
      case "special": {   // Brief 026 §2–4: Unused → warms up at once; Charged → the special row
        const o = selOptions(); if (!o || !o.special) break;
        if (o.special.state === "Charged") {
          if (ui.spRow) { ui.spRow = false; ui.armed = null; ui.sheet = null; ui.ghost = null; render(); break; }   // a second tap closes it
          ui.spRow = true; ui.armed = null; ui.ghost = null; ui.sheet = null; ui.ride = null;
          if (spChoices(o).length === 1) { ui.armed = "special"; ui.sheet = specialSheet(spKey(spChoices(o)[0])); }   // one target (no hex centre): its sheet at once
          render(); if (ui.sheet) revealAbove(E.unitByUid(st, ui.sel).hex); break;
        }
        if (o.special.state === "Unused" && o.special.warmup) act({ type: "warmup", uid: ui.sel });
        break;
      }
      case "sp-big": {   // the big special: several targets → ring them; no target → the reason in the dark pill
        const o = selOptions(); if (!o || !o.special || o.special.state !== "Charged") break;
        if (!o.special.targets.length) { reasonPill(el.dataset.why); break; }
        if (spChoices(o).length === 1) { ui.armed = "special"; ui.sheet = specialSheet(spKey(spChoices(o)[0])); render(); revealAbove(E.unitByUid(st, ui.sel).hex); break; }
        ui.armed = ui.armed === "special" ? null : "special"; ui.sheet = null; ui.ghost = null; ui.ride = null; render(); break;
      }
      case "sp-warm": {   // Warm up in the special row: warms up at once and keeps the row open (§3)
        const uid = ui.sel, r = act({ type: "warmup", uid });
        if (r.ok && ui.sel === uid) { ui.spRow = true; render(); }
        break;
      }
      case "special-confirm": {
        const target = (el && el.dataset.target) || (ui.sheet && ui.sheet.kind === "special" && ui.sheet.target);
        if (target) act(spAction(st, E.unitByUid(st, ui.sel), target));   // Brief 012: with Charge's end hex or Breakaway's taps
        break;
      }
      case "move-confirm": { const r = previewRoute(); if (r) act({ type: "move", uid: ui.sel, to: ui.ghost }); break; }
      case "attack-confirm": {
        // The red button carries the attack it shows (fourth review: a press that "did nothing"), so it never depends on
        // the preview still being open; and it never fails silently.
        const uid = (el && el.dataset.uid) || ui.sel, target = (el && el.dataset.target) || (ui.sheet && ui.sheet.kind === "attack" && ui.sheet.target);
        if (!uid || !target) { toast("No attack to make: pick a target first."); trail("attack-confirm: no target"); break; }
        const r = act({ type: "attack", uid, target });
        if (!r.ok) trail("attack-confirm refused: " + r.error);
        break;
      }
      case "pull-confirm": act({ type: "pull", uid: ui.sel }); break;
      case "brace": act({ type: "brace", uid: ui.sel }); break;
      case "done": act({ type: "done", uid: ui.sel }); break;
      case "swap": act({ type: "swap", uid: ui.sel, with: el.dataset.with }); break;
      case "undo": undo(); break;
      case "end":
        if (!ui.confirmEnd) { ui.confirmEnd = true; renderActions(); break; }
        act({ type: "end" }); break;
      case "info": if (ui.sel) { ui.sheet = { kind: "info", uid: ui.sel }; render(); } break;
      case "sheet-close":
        if (ui.sheet && ui.sheet.kind === "info" && ui.sheet.back) { ui.sheet = ui.sheet.back; render(); break; }   // back to the preview it was opened from
        ui.sheet = null; ui.armed = null; ui.ghost = null; ui.spRow = false; render(); break;
      case "card": if (a && el && el.dataset.uid) { ui.sheet = { kind: "info", uid: el.dataset.uid, back: ui.sheet }; render(); } break;   // Brief 025 §6.1: a name in the sheet opens that unit's card
      // Options menu (Brief 009)
      case "options": if (ui.menu) closeMenu(); else openMenu(); break;
      case "menu-close": closeMenu(); break;
      case "menu-match": closeMenu(false); show("match"); break;
      case "menu-rules": closeMenu(false); App.sheetBack = "play"; show("units"); break;
      case "menu-settings": closeMenu(false); show("prefs"); break;
      case "skip":   // Brief 039 §11.2: the rest of this bot turn with no animation and no pauses
        if (!(st && st.phase === "play" && isBot(st.toMove))) break;
        Anim.skip = turnKeyNow(); finishAll(true);
        if (App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; }
        render(); break;
      case "menu-home": closeMenu(false); show("home"); break;
      case "menu-surrender": {
        closeMenu();
        if (st.phase === "play" && !isBot(st.toMove) && (await confirmBox(`${sideName(st.toMove)} surrenders?`, "The match ends and is saved.", "Surrender", "danger"))) act({ type: "surrender", team: st.toMove });
        break;
      }
      case "key-open": ui.sheet = { kind: "key" }; render(); break;   // Brief 025: from the unit bar's handle
      case "key-close": ui.sheet = null; render(); break;
      case "key-toggle": if (!App.ui.keySwiped) { ui.keyOpen = !ui.keyOpen; renderSheet(); } App.ui.keySwiped = false; break;
      // Lineup unit card (Brief 009)
      case "lineup-card": App.lineupCard = el.dataset.card; renderLineupCard(); break;
      case "lineup-card-close": App.lineupCard = null; renderLineupCard(); break;
      case "surrender": if (await confirmBox(`${sideName(st.toMove)} surrenders?`, "The match ends and is saved.", "Surrender", "danger")) { act({ type: "surrender", team: st.toMove }); show("play"); } break;
      case "copy-record": {
        const rec = recordText(App.match, App.st.result);
        try { await navigator.clipboard.writeText(rec); toast("Match record copied. Paste it into the chat."); }
        catch (e) { show("match"); const ta = $("record"); if (ta) { ta.value = rec; ta.hidden = false; ta.select(); } toast("Select the text and copy it."); }
        break;
      }
      case "copy-finished": {
        const m = await Store.record(el.dataset.id);
        if (!m) { toast("This match was saved before Build 3 on this device only, so its moves weren't kept. Nothing to copy."); break; }
        const rec = recordText(m, replayResult(m));
        try { await navigator.clipboard.writeText(rec); toast("Match record copied. Paste it into the chat."); }
        catch (e) { const ta = $("record-finished"); if (ta) { ta.value = rec; ta.hidden = false; ta.select(); } toast("Select the text and copy it."); }
        break;
      }
      // data sheets
      case "br-save": saveBrain(false); break;
      case "br-saveas": saveBrain(true); break;
      case "br-revert": App.brainEdit = E.clone(App.brains[App.brainId]); App.brainDirty = false; renderOpponent(); break;
      case "br-delete": {
        const id = App.brainId, name = App.brains[id].name;
        if (!(await confirmBox(`Delete “${name}”?`, "", "Delete", "danger"))) break;
        delete App.brains[id]; App.brainId = Object.keys(App.brains)[0]; App.brainEdit = E.clone(App.brains[App.brainId]); App.brainDirty = false;
        renderOpponent(); Store.deleteSet("brains", id).catch(() => {}); toast(`Deleted “${name}”.`); break;
      }
      case "rs-save": saveRs(false); break;
      case "rs-saveas": saveRs(true); break;
      case "rs-revert": App.edit = E.clone(App.rulesets[App.editId]); App.dirty = false; renderSheets(); break;
      case "rs-delete": {
        const id = App.editId, name = App.rulesets[id].name;
        if (!(await confirmBox(`Delete “${name}”?`, "", "Delete", "danger"))) break;
        delete App.rulesets[id];
        App.editId = Object.keys(App.rulesets)[0]; App.edit = E.clone(App.rulesets[App.editId]); App.dirty = false;
        renderSheets(); Store.deleteRuleset(id).catch(() => {}); toast(`Deleted “${name}”.`); break;
      }
    }
  }

  // ---------- Data sheet: rule sets ----------
  const GAME_FIELDS = [
    ["command", "Command per turn", "Shared pool for the whole team. Every action spends it; unspent Command is lost."],
    ["firstTurnCommand", "First player's turn-1 Command", "Offsets the first-mover advantage."],
    ["stamina", "Stamina per unit", "Each unit's cap on what it does in a turn."],
    ["attackCost", "Attack or pull cost", "Stamina and Command. An attack or pull ends the unit's turn."],
    ["braceCost", "Brace cost", "Stamina and Command. Bracing ends the unit's turn."],
    ["braceReduction", "Brace damage reduction", "Taken off every hit on a braced unit."],
    ["staminaAfterBrace", "Stamina after bracing", "What a braced unit starts its next turn with (Light Ranged keeps full Stamina)."],
    ["braceTiredness", "Brace tiredness", "How much Stamina bracing costs next turn (Light Ranged's Second Wind cancels it)."],
    ["staminaFloor", "Lowest starting Stamina", "No unit starts its turn below this, however many penalties stack."],
    ["supportBonus", "Support bonus", "Added to an attack when another attacker is adjacent to the target."],
    ["dodgeDivisor", "Dodge divisor", "Dodge takes 1 off per this many points of incoming Strength. Halved for a braced Light Melee."],
    ["reachPenalty", "Reach penalty", "Reach attacks (2 hexes, straight line) do this much less."],
    ["tackleCost", "Tackle cost", "Extra Stamina to move out of contact with an enemy Melee unit, once a turn."],
    ["keeperHomeReduction", "Keeper at home: damage reduction", "Flagkeeper in its own goal zone takes this much less."],
    ["keeperPullReduction", "Keeper at home: pull reduction", "Pulls on its flag do this much less while the keeper is home."],
    ["keeperCapPenalty", "Keeper movement penalty", "The Flagkeeper's movement cap is this much lower."],
    ["goalZoneReduction", "Goal-zone reduction", "Any other defender in its own goal zone takes this much less."],
    ["minDamage", "Minimum damage", "Every hit and pull does at least this."],
    ["poleHP", "Flagpole HP", "Pull it to 0 for a KO."],
    ["dodgePerHex", "Dodge per open hex (%)", "Room Dodge: each open hex round a Light unit is worth this much. An adjacent enemy blocks its hex and the two either side."],
    ["turnLimit", "Turn limit", "Turns per player. Then more pull damage wins, then less unit cap lost."],
    ["turnLimit5", "Turn limit, 5v5", "v3.4: turns per player at 5v5 (with the per-format switch on)."],
    ["turnLimit7", "Turn limit, 7v7", "v3.4: turns per player at 7v7 (with the per-format switch on)."],
    ["deployRadius", "Deployment radius", "Deploy within this many hexes of your own flag."],
    ["deployRadius5", "Deployment radius, 5v5", "v3.8: deploy within this many hexes of your own flag at 5v5 (with the fields switch on)."]
  ];
  const SWITCHES = [
    ["tkoNeedsKeeper", "TKO needs the Flagkeeper to fall", "Off: removing every other unit is enough for a TKO."],
    ["defenderSupport", "Defender Support", "A defender with a friend adjacent takes 1 less (does not stack with Brace). Dropped after match 2."],
    ["captureTriggersSpike", "A capture counts as entering", "A unit stepping in after a kill takes a braced Anti-Cavalry's spike damage."],
    ["flagBlocksLine", "A flag blocks the line", "v3.6: a flag hex (held or empty, either side) straight between attacker and target blocks Volley and Reach."],
    ["pullFullStrength", "Pulls at full Strength", "v3.6: a Ranged unit pulls at its full Strength, enemy next to it or not."],
    ["pullCountsForReload", "A pull counts for Reload", "v3.6: a Heavy Ranged that pulls must reload next turn, and can't pull while reloading."],
    ["spearOnArrival", "Set spear hits arrivals only", "v3.6: set spear fires only on a unit arriving next to it (not one already there), and hits a unit at most once a turn."],
    ["rangedHalfWhenAdjacent", "Ranged halved when an enemy is adjacent", "A Ranged unit with an enemy next to it shoots at half Strength."],
    ["dice2d6", "Two dice, graded", "Two d6 added: 2 = −50%, 3 = −25%, 4–10 normal, 11 = +25%, 12 = +50%. Off: one d6 (1 halves, 6 adds half)."],
    ["diceVariety", "Dice variety", "v3.5: with two dice, 4–5 deals 10% less and 9–10 deals 10% more; 6–8 normal. Average unchanged."],
    ["halfPoints", "Half points", "Damage rounds to the nearest half point; 0.5 HP is still in."],
    ["dodgeRoom", "Room Dodge", "Dodge is a percentage from open hexes round the unit, taken off after the roll. Off: 1 per full 4 points of Strength."],
    ["supportPerUnit", "Support per helper", "Support counts every friend next to the target. Off: a flat bonus however many."],
    ["flagHolder", "Flag holder (the flag is a fort)", "Any one friendly unit may stand on its own flag. Its HP pools with the flag's; hits are shared so both fall together; it can only be hit from the goal zone."],
    ["noKeeper", "No designated Flagkeeper", "Lineups have no keeper slot; a TKO needs every unit removed."],
    ["pullSupport", "Pull Support", "A pull gets +Support for every other friendly unit next to the flag."],
    ["zoneHardStop", "Zone of Control is a hard stop", "A unit that enters an enemy zone stops and may not move or swap again that turn. One that starts in a zone may still step out or shift 1."],
    ["holderHoldsHex", "A flag holder stays on its flag after a kill", "v3.1 fix (E1): a holder that kills an adjacent enemy does not step into the emptied hex."],
    ["poolAsOne", "The flag-and-holder pool is one number", "v3.1 fix (E2): a held flag falls only when the pool reaches 0. Shares are rounded only for display and when the holder leaves; the flag keeps the last half point."],
    ["simultaneousToActor", "A double knockout goes to the side that acted", "v3.1 fix (E3): if one action finishes both sides (e.g. the last attacker dies to parry), the side that acted wins."],
    ["parryNeedsSurvivor", "Dead units don't parry", "v3.2: parry fires only if the braced unit is still standing after the hit."],
    ["parryFirstOnly", "Parry once per enemy turn", "v3.2: a braced unit parries only the first adjacent attack against it each enemy turn. Ranged shots and Reach attacks never use it up. It is ready again when it next braces."],
    ["evade", "Evade (Light units)", "v3.3: after an adjacent attack that leaves the target standing, a unit with Evade may keep moving, each step further from the target, with its remaining movement, Stamina and Command. No attack, brace, pull or swap after."],
    ["tackleHexCost", "Tackle costs a hex", "v3.3: breaking tackle costs the leaving unit its own hex cost (Heavy 1, Light 0.5) instead of the flat tackle cost."],
    ["tackleUsesCap", "Tackle uses a hex of movement", "v3.3: breaking tackle also uses up one hex of the unit's movement cap."],
    ["doubleKoToTiebreak", "A double knockout goes to the tiebreaks", "v3.2: if one action finishes both sides, the turn-limit order decides: more pull damage, then less unit cap lost, then a draw."],
    ["turnLimitByFormat", "Turn limit per format", "v3.4: 5v5 and 7v7 each have their own turn limit (Turn limit, 5v5 / 7v7); other formats use Turn limit."],
    ["fields", "One field per format", "v3.8: 5v5 and 7v7 each play on their own field (5v5: 103 hexes, flags D3 and D15, deploy radius 5v5; 7v7: 147 hexes). Off: every format plays on the old 139-hex field."],
    ["routeRule211", "Routes (2.11)", "v3.9: a move walks the cheapest route to the hex you pick (then one that arrives, then fewer dangers, then toward the centre column, then toward your own flag). It stops where it enters a Mark on the way, and set spear can hit it on the way. Off: the move jumps to the hex."]
  ];
  const CARD_FIELDS = [
    ["icon", "Icon", "icon"],
    ["hp", "HP", "num", 1], ["str", "Strength", "num", 1], ["range", "Range", "num", 1], ["armor", "Armor", "num", 1],
    ["dodge", "Dodge", "bool"], ["hexCost", "Stamina per hex", "num", 0.5], ["cap", "Max hexes", "num", 1], ["zone", "Zone of Control", "bool"],
    ["trait", "Trait", "trait"], ["brace", "When braced", "brace"], ["reload", "Reloads", "bool"], ["evade", "Evade", "bool"], ["beings", "Unit cap (UC)", "num", 1]
  ];
  function rsOptions(selected) {
    return Object.values(App.rulesets).sort((a, b) => a.name.localeCompare(b.name)).map((r) => `<option value="${esc(r.id)}" ${r.id === selected ? "selected" : ""}>${esc(r.name)}</option>`).join("");
  }
  function rsBar() {
    const inMatch = App.match && App.st && App.st.phase !== "over" ? `The match in progress uses its own copy of “${esc(App.match.rs.name)}”. Changes apply to the next match.` : "Changes apply to the next match you start.";
    return `<div class="rsbar"><label for="rs-pick" class="saved">Rule set</label><select id="rs-pick">${rsOptions(App.editId)}</select>
      <button class="btn primary" data-act="rs-save" ${App.dirty ? "" : "disabled"}>Save</button>
      <input type="text" id="rs-newname" placeholder="New set name" aria-label="New rule set name">
      <button class="btn" data-act="rs-saveas">Save as new set</button>
      <button class="btn" data-act="rs-revert" ${App.dirty ? "" : "disabled"}>Revert</button>
      <button class="btn danger" data-act="rs-delete" ${Object.keys(App.rulesets).length > 1 ? "" : "disabled"}>Delete set</button>
      <span id="rs-status" class="${App.dirty ? "dirty" : "saved"}">${App.dirty ? "Unsaved changes" : Store.mode === "db" ? "Saved with the board" : "Saved on this device only"}</span></div>
      <p class="note">${inMatch} Every match records the rule set it was played with.</p>`;
  }
  const sheetTabs = (on) => `<div class="seg" style="max-width:320px"><button type="button" data-act="go-units" aria-pressed="${on === "units"}">Unit data</button><button type="button" data-act="go-rules" aria-pressed="${on === "rules"}">Rules</button></div>`;
  function renderUnits() {
    const rs = App.edit, el = $("view-units");
    if (!rs) { el.innerHTML = ""; return; }
    let h = `<div class="scroll"><div class="wrap wide">${backbar("Unit data", App.sheetBack === "play" && App.st ? "play" : "home")}${sheetTabs("units")}${rsBar()}`;
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Code</th><th>Name</th>${CARD_FIELDS.map((f) => `<th>${f[1]}</th>`).join("")}</tr></thead><tbody>`;
    for (const code in rs.cards) {
      const c = rs.cards[code];
      if (!c.icon) c.icon = D.DEFAULT_ICON_BY_CODE[code] || "heavyMelee";
      h += `<tr><td><span style="display:inline-flex;gap:4px;align-items:center">${iconInline(c.icon, "var(--ink)", 16)} <b>${esc(code)}</b></span></td><td><input type="text" data-card="${code}" data-field="name" value="${esc(c.name)}" style="width:150px"></td>`;
      for (const [k, , type, step] of CARD_FIELDS) {
        if (type === "num") h += `<td><input type="number" min="0" step="${step}" data-card="${code}" data-field="${k}" value="${c[k]}"></td>`;
        else if (type === "bool") h += `<td><input type="checkbox" data-card="${code}" data-field="${k}" ${c[k] ? "checked" : ""} aria-label="${k}"></td>`;
        else { const opts = type === "trait" ? D.TRAITS : type === "icon" ? D.ICONS : D.BRACES; h += `<td><select data-card="${code}" data-field="${k}">${Object.keys(opts).map((o) => `<option value="${o}" ${o === c[k] ? "selected" : ""}>${esc(opts[o])}</option>`).join("")}</select></td>`; }
      }
      h += `</tr>`;
    }
    h += `</tbody></table></div>`;
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Brace benefit numbers</th><th>Value</th><th>What it does</th></tr></thead><tbody>
      <tr><td>Set spear damage</td><td><input type="number" min="0" step="1" data-top="spikeDamage" value="${rs.spikeDamage}"></td><td class="desc">A braced unit with “Set spear” hits the first enemy to enter a hex next to it, once per enemy turn.</td></tr>
      <tr><td>Parry damage</td><td><input type="number" min="0" step="0.5" data-top="parryDamage" value="${rs.parryDamage}"></td><td class="desc">A braced unit with “Parry” hits back an adjacent attacker that hits it. Used when Parry % is 0.</td></tr>
      <tr><td>Parry %</td><td><input type="number" min="0" step="1" data-top="parryPct" value="${rs.parryPct || 0}"></td><td class="desc">Parry as this share of the attacker's Strength, to the half point. 0 = use the flat number above.</td></tr></tbody></table></div>`;
    h += `<p class="note">Traits and brace benefits are picked from a list because each one is a rule in the engine. A new kind of trait or benefit needs a code change; any number here does not.</p></div></div>`;
    el.innerHTML = h;
  }
  function renderRules() {
    const rs = App.edit, el = $("view-rules");
    if (!rs) { el.innerHTML = ""; return; }
    let h = `<div class="scroll"><div class="wrap wide">${backbar("Rules", App.sheetBack === "play" && App.st ? "play" : "home")}${sheetTabs("rules")}${rsBar()}`;
    h += `<div class="formrow"><label>Set name<input type="text" data-top="name" value="${esc(rs.name)}" style="width:240px"></label><label>Note<input type="text" data-top="note" value="${esc(rs.note || "")}" style="width:min(520px,80vw)"></label></div>`;
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Number</th><th>Value</th><th>What it does</th></tr></thead><tbody>`;
    // Brief 013: v3.4 on stores "Brace tiredness"; older rule sets keep "Stamina after bracing". Show only the one a set has.
    for (const [k, label, desc] of GAME_FIELDS.filter(([k]) => !(k === "staminaAfterBrace" || k === "braceTiredness") || rs.game[k] !== undefined)) h += `<tr><td>${label}</td><td><input type="number" min="0" step="1" data-game="${k}" value="${rs.game[k] === undefined ? "" : rs.game[k]}"></td><td class="desc">${desc}</td></tr>`;
    h += `</tbody></table></div>`;
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Switch</th><th>On</th><th>What it does</th></tr></thead><tbody>`;
    for (const [k, label, desc] of SWITCHES) h += `<tr><td>${label}</td><td><input type="checkbox" data-switch="${k}" ${rs.switches[k] ? "checked" : ""} aria-label="${label}"></td><td class="desc">${desc}</td></tr>`;
    h += `</tbody></table></div><p class="note">Lineups are picked on the New game screens, not here.</p></div></div>`;
    el.innerHTML = h;
  }
  function markDirty() {
    App.dirty = true;
    document.querySelectorAll("#rs-status").forEach((s) => { s.textContent = "Unsaved changes"; s.className = "dirty"; });
    document.querySelectorAll('[data-act="rs-save"],[data-act="rs-revert"]').forEach((b) => (b.disabled = false));
  }
  function onSheetInput(e) {
    const t = e.target, rs = App.edit;
    if (!rs || !t.dataset) return;
    const num = () => { const v = parseFloat(t.value); return isNaN(v) || v < 0 ? null : v; };
    if (t.dataset.card) {
      const c = rs.cards[t.dataset.card], f = t.dataset.field;
      if (t.type === "checkbox") c[f] = t.checked;
      else if (t.type === "number") { const v = num(); if (v === null) return; c[f] = v; }
      else c[f] = t.value;
    } else if (t.dataset.game) { const v = num(); if (v === null) return; rs.game[t.dataset.game] = v; }
    else if (t.dataset.switch) rs.switches[t.dataset.switch] = t.checked;
    else if (t.dataset.top) { if (t.type === "number") { const v = num(); if (v === null) return; rs[t.dataset.top] = v; } else rs[t.dataset.top] = t.value; }
    else return;
    markDirty();
  }
  function validateRs(rs) {
    for (const k in rs.cards) { const c = rs.cards[k]; if (c.hp < 1 || c.cap < 1 || c.range < 1 || c.hexCost <= 0) return `${c.name}: HP, range, max hexes and Stamina per hex must be above 0.`; }
    if (!rs.name.trim()) return "Give the rule set a name.";
    return null;
  }
  async function saveRs(asNew) {
    const rs = E.clone(App.edit);
    if (asNew) {
      const nm = ($("rs-newname").value || "").trim();
      if (!nm) { toast("Type a name for the new set first."); return; }
      rs.name = nm; rs.id = nm.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + Date.now().toString(36);
    }
    const err = validateRs(rs);
    if (err) { toast(err); return; }
    rs.updated = new Date().toISOString();
    App.rulesets[rs.id] = rs; App.editId = rs.id; App.edit = E.clone(rs); App.dirty = false;
    Store.local("editId", rs.id);
    renderSheets();
    try { await Store.saveRuleset(rs); toast(`Saved “${rs.name}”.`); } catch (e) { /* toast already shown */ }
  }

  // ---------- Opponent: brains ----------
  function renderOpponent() {
    const el = $("view-opponent"), b = App.brainEdit;
    if (!b) { el.innerHTML = ""; return; }
    const opts = Object.values(App.brains).sort((x, y) => x.name.localeCompare(y.name)).map((x) => `<option value="${esc(x.id)}" ${x.id === App.brainId ? "selected" : ""}>${esc(x.name)}</option>`).join("");
    let h = `<div class="scroll"><div class="wrap wide">${backbar("Opponent")}<p class="note">How the bot thinks. Each turn it tries every legal action, plays each one out on a scratch copy of the match, scores the result with the weights below, and takes the best. Higher weight means it cares more. It cannot break a rule: it only picks from what the engine allows. Skill and style sliders come with the Teams screen.</p>`;
    h += `<div class="rsbar"><label for="br-pick" class="saved">Brain</label><select id="br-pick">${opts}</select>
      <button class="btn primary" data-act="br-save" ${App.brainDirty ? "" : "disabled"}>Save</button>
      <input type="text" id="br-newname" placeholder="New brain name" aria-label="New brain name">
      <button class="btn" data-act="br-saveas">Save as new brain</button>
      <button class="btn" data-act="br-revert" ${App.brainDirty ? "" : "disabled"}>Revert</button>
      <button class="btn danger" data-act="br-delete" ${Object.keys(App.brains).length > 1 ? "" : "disabled"}>Delete brain</button>
      <span id="br-status" class="${App.brainDirty ? "dirty" : "saved"}">${App.brainDirty ? "Unsaved changes" : ""}</span></div>
      <p class="note">A match uses its own copy of the brain it started with. Changes apply to the next match.</p>`;
    const signed = (group, k) => group === "approach" && /^tempo(First|Second)$/.test(k);   // Brain 8's opening sliders run from -1 to +1
    const ending = (group, k) => group === "victory" && /^(finish|clockWin|draw|clockLoss|finished)$/.test(k);   // Brain 9's victory values may be negative
    const row = (group, k) => { const [label, desc] = BR.BRAIN_LABELS[group + "." + k] || BR.BRAIN_LABELS[k] || [k, ""]; const lo = signed(group, k) ? -1 : ending(group, k) ? -10 : 0; return `<tr><td>${esc(label)}</td><td><input type="number" step="0.05" min="${lo}"${signed(group, k) ? ' max="1"' : ending(group, k) ? ' max="10"' : ""} data-brain="${group}" data-field="${k}" value="${b[group][k]}"></td><td class="desc">${esc(desc)}</td></tr>`; };
    const table = (group, head) => `<div class="tablewrap"><table class="data"><thead><tr><th>${head}</th><th>Value</th><th>What it means</th></tr></thead><tbody>${Object.keys(b[group]).map((k) => row(group, k)).join("")}</tbody></table></div>`;
    if (b.model) {   // Brain 5: one value model (Brief 006)
      h += `<p class="note">${esc(b.name)} plans its whole turn and scores every plan the same way: what it gains, what it risks next turn, and what it leaves for next turn. These weights are that score.</p>`;
      h += table("model", "Weight") + (b.plan5 ? table("plan5", "Planning") : "");
      if (b.lead) h += `<p class="note">The lead (Brain 7): five behaviours, each switched on with 1 and off with 0, then the numbers they use. With all five off it plays exactly like Brain 5.</p>` + table("lead", "Lead");
      if (b.approach) h += `<p class="note">The approach (Brain 8): four behaviours, each switched on with 1 and off with 0, then the numbers they use. The two opening sliders run from -1 (sit back) to +1 (attack). With all four off it plays exactly like Brain 5.</p>` + table("approach", "Approach");
      if (b.victory) h += `<p class="note">Victory values (Brain 9): how much each way a game can end is worth to it. With "Play to finish" at 0 it plays exactly like Brain 8. These are its taste, not the rules.</p>` + table("victory", "Victory");
      if (b.spend) h += `<p class="note">The opening (Brain 9): whether it spends spare Command on its first turn.</p>` + table("spend", "Opening");
      if (b.cav) h += `<p class="note">Cavalry (Brief 012): how it plays mounted units and who it keeps on its flag. Read only with rule sets that have mounted units.</p>` + table("cav", "Cavalry");
      if (b.perFormat && Object.values(b.perFormat).some((o) => Object.keys(o).length)) h += `<p class="note">Per-format values: ${esc(Object.entries(b.perFormat).filter(([, o]) => Object.keys(o).length).map(([f, o]) => `${f}v${f}: ` + Object.entries(o).map(([k, v]) => `${k} ${v}`).join(", ")).join("; "))}. They replace the values above in that format.</p>`;
    } else h += table("weights", "Weight");
    h += `<div class="tablewrap"><table class="data"><thead><tr><th>Setting</th><th>Value</th><th>What it means</th></tr></thead><tbody>${Object.keys(b.settings).map((k) => row("settings", k)).join("")}</tbody></table></div></div></div>`;
    el.innerHTML = h;
  }
  function onBrainInput(e) {
    const t = e.target;
    if (!t.dataset.brain) return;
    const sg = t.dataset.brain === "approach" && /^tempo(First|Second)$/.test(t.dataset.field), en = t.dataset.brain === "victory" && /^(finish|clockWin|draw|clockLoss|finished)$/.test(t.dataset.field);
    const v = parseFloat(t.value), lo = sg ? -1 : en ? -10 : 0, hi = sg ? 1 : en ? 10 : Infinity;   // Brain 8's opening sliders: -1 to +1; Brain 9's victory values: -10 to 10
    if (isNaN(v) || v < lo || v > hi) return;
    App.brainEdit[t.dataset.brain][t.dataset.field] = v; App.brainDirty = true;
    const s = $("br-status"); s.textContent = "Unsaved changes"; s.className = "dirty";
    document.querySelectorAll('[data-act="br-save"],[data-act="br-revert"]').forEach((x) => (x.disabled = false));
  }
  async function saveBrain(asNew) {
    const b = E.clone(App.brainEdit);
    if (asNew) {
      const nm = ($("br-newname").value || "").trim();
      if (!nm) { toast("Type a name for the new brain first."); return; }
      b.name = nm; b.id = nm.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + Date.now().toString(36);
    }
    App.brains[b.id] = b; App.brainId = b.id; App.brainEdit = E.clone(b); App.brainDirty = false;
    renderOpponent();
    try { await Store.saveSet("brains", b); toast(`Saved “${b.name}”.`); } catch (e) { /* toast shown */ }
  }
  function renderSheets() { if (App.view === "units") renderUnits(); if (App.view === "rules") renderRules(); if (App.view === "opponent") renderOpponent(); }

  // ---------- Matches ----------
  /** The record Claude reads: the same fields for the current match and any finished one. */
  function recordText(m, result) {
    return JSON.stringify({ ruleset: m.rs, opts: m.opts, brains: m.brains, started: m.started, game: m.game || null, build: m.build || null, actions: m.actions, botMoves: m.botMoves || [], result: result || null, uiTrail: m === App.match ? TRAIL.slice() : undefined }, null, 1);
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
      h += `<div class="card"><h3>Current match</h3><p class="note">${esc(st.names.N)} (North, ${pl("N")}) vs ${esc(st.names.S)} (South, ${pl("S")}) · ${esc(m.rs.name)}${esc(buildNote(m))}${m.opts.format ? " · " + esc(formatOf(m.opts.format).label) : ""}${m.opts.squadRule && m.opts.squadRule !== "open" ? " · Squad rule " + esc(Squad.label(m.opts.squadRule)) : ""}${m.opts.seed ? ` · seed <span class="num">${esc(m.opts.seed)}</span>` : ""} · started ${new Date(m.started).toLocaleString()} · ${status}</p>
        <div class="actions"><button class="btn" data-act="copy-record">Copy match record for Claude</button>${st.phase === "play" && !isBot(st.toMove) ? `<button class="btn danger" data-act="surrender">${sideName(st.toMove)} surrenders</button>` : ""}</div>
        <textarea id="record" class="copyarea" readonly hidden></textarea></div>`;
      h += `<div><h3>Match log</h3><div class="fulllog lgwrap">${logHtml(st)}</div></div>`;   // Brief 018 §10.6: the same rows
    }
    h += `<div class="card"><h3>Finished matches</h3>`;
    if (!App.matches.length) h += `<p class="note">None saved yet.</p>`;
    else {
      h += `<div class="tablewrap"><table class="data"><thead><tr><th></th><th>Finished</th><th>Rule set</th><th>Result</th><th>Turn</th><th>Pull damage N–S</th><th>Unit cap lost N–S</th></tr></thead><tbody>`;
      for (const x of App.matches) h += `<tr><td><button type="button" class="iconbtn" data-act="copy-finished" data-id="${esc(x.id)}" aria-label="Copy this match's record for Claude" title="Copy match record">${ic("copy", 18)}</button></td><td>${x.finished ? new Date(x.finished).toLocaleDateString() : ""}</td><td>${esc(x.ruleset)}${x.squad && x.squad !== "open" ? " · Squad rule " + esc(Squad.label(x.squad)) : ""}${V.startedOn && V.startedOn(x) ? `<br><span class="muted">${esc(V.startedOn(x))}</span>` : ""}</td><td>${x.how === "abandoned" ? "Abandoned" : x.winner ? esc(x.names ? x.names[x.winner] : sideName(x.winner)) + " (" + sideName(x.winner) + "), " + esc(say(x.how)) : "Draw, " + esc(say(x.how))}</td><td class="num">${x.turn}</td><td class="num">${x.pull ? x.pull.N + "–" + x.pull.S : ""}</td><td class="num">${x.lost ? x.lost.N + "–" + x.lost.S : ""}</td></tr>`;
      h += `</tbody></table></div><textarea id="record-finished" class="copyarea" readonly hidden></textarea>`;
    }
    h += `</div></div></div>`;
    el.innerHTML = h;
  }

  // ---------- Wiring ----------
  function wire() {
    // Brief 039 §4.8: a tap anywhere while beats play finishes them at once, then does what the tap does.
    let tapAt = null;
    document.addEventListener("pointerdown", (e) => { tapAt = [e.clientX, e.clientY]; }, true);
    document.addEventListener("pointerup", (e) => { const a = tapAt; tapAt = null; if (a && Anim.plays.length && App.view === "play" && Math.hypot(e.clientX - a[0], e.clientY - a[1]) <= 8) finishAll(); }, true);
    $("board").addEventListener("click", (e) => { if (App.ui.suppressClick || tapsBlocked()) return; const g = e.target.closest("[data-hex]"); if (g) onBoardTap(g.dataset.hex); });
    $("board").addEventListener("pointerdown", onPointerDown);
    // The trail also notes each press on an action button, so a press that never becomes a click shows up (fourth review).
    $("actions").addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-act]"); if (b && App.view === "play") trail("press " + b.dataset.act + (b.disabled ? " (disabled)" : "")); }, true);
    // The Editor, 23 Nov: a click on the space around the field (not a hex) lets go of the tapped unit.
    $("fieldscroll").addEventListener("click", (e) => {
      if (tapsBlocked() || App.ui.suppressClick || e.target.closest("[data-hex]") || !App.st || App.view !== "play") return;
      const ui = App.ui;
      if (App.st.phase === "deploy") { if (ui.deploySel) { ui.deploySel = null; render(); } return; }
      const keep = ui.sheet && (ui.sheet.kind === "over" || ui.sheet.kind === "rematch");
      if (ui.sel || ui.ghost || ui.armed || (ui.sheet && !keep)) { ui.sel = null; ui.ghost = null; ui.armed = null; ui.spRow = false; if (ui.sheet && !keep) ui.sheet = null; render(); }
    });
    // A finger that starts on one of your units drags it instead of scrolling the field.
    $("board").addEventListener("touchstart", (e) => { if (App.ui.drag) e.preventDefault(); }, { passive: false });
    $("board").addEventListener("touchmove", (e) => { if (App.ui.drag) e.preventDefault(); }, { passive: false });
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", () => { if (App.ui.drag && App.ui.drag.active) { App.ui.drag = null; App.ui.ghost = null; render(); } else App.ui.drag = null; });
    $("fieldscroll").addEventListener("scroll", () => requestAnimationFrame(updateEdges), { passive: true });
    window.addEventListener("resize", () => requestAnimationFrame(() => { if (App.view === "play" && App.st) { applyZoom(); if (!App.ui.anim && (wantOrient().flip !== !!App.ui.flip || wantOrient().rot !== !!App.ui.rot)) render(); } updateEdges(); }));
    // Brief 018 §6: pan and pinch on the field; the wheel zooms about the pointer (desktop).
    $("fieldscroll").addEventListener("pointerdown", gDown);
    window.addEventListener("pointermove", gMove, { passive: false });
    window.addEventListener("pointerup", gUp); window.addEventListener("pointercancel", gUp);
    $("fieldscroll").addEventListener("wheel", gWheel, { passive: false });
    $("hexpill").addEventListener("click", (e) => { e.stopPropagation(); copyHexLine(); });   // Brief 042: only the pill takes the tap
    $("fieldscroll").addEventListener("touchmove", (e) => { if (GS.mode === "pan" || GS.mode === "pinch") e.preventDefault(); }, { passive: false });
    $("zoombtn").dataset.act = "zoom";
    // §2: the first touch or click anywhere after the tag shows sends it up; the touch still does what it does.
    $("namesbtn").innerHTML = ic("grid", 20); $("namesbtn").dataset.act = "names";
    $("edgeTop").dataset.act = "edge-top"; $("edgeBottom").dataset.act = "edge-bottom";
    $("scrim").addEventListener("click", () => { App.ui.sheet = null; App.ui.armed = null; render(); });
    document.body.addEventListener("click", (e) => {
      const s = e.target.closest("[data-seg]"); if (s && !s.disabled) { onSeg(s.dataset.seg, s.dataset.val); return; }
      const b = e.target.closest("[data-act]");
      if (b && b.getAttribute("aria-disabled") === "true" && App.view === "lineup") { if (b.dataset.act === "lineup-next") lineupNext(); return; }   // Brief 030: the reason in the dark pill
      if (b && b.getAttribute("aria-disabled") === "true") { if (b.dataset.why === PICK) pickNote(); else if (b.dataset.why && b.dataset.pill) reasonPill(b.dataset.why); else if (b.dataset.why) toast(b.dataset.why); return; }   // Brief 005: say why
      if (b && !b.disabled) { onAction(b.dataset.act, b); return; }
      const row = e.target.closest("#roster tr[data-uid]");
      if (row && App.st && App.st.phase !== "deploy") { Object.assign(App.ui, { sel: row.dataset.uid, ghost: null, armed: null, sheet: null }); render(); const u = E.unitByUid(App.st, row.dataset.uid); if (u) revealHex(u.hex); }
    });
    $("view-setup").addEventListener("input", onSetupInput);
    $("view-setup").addEventListener("change", onSetupInput);
    $("view-settings").addEventListener("change", onSetupInput);
    $("psheet").addEventListener("input", onPersonaInput);
    $("psheet").addEventListener("change", onPersonaInput);
    $("pscrim").addEventListener("click", () => { App.personaSide = null; renderPersona(); });
    $("view-lineup").addEventListener("change", (e) => { if (e.target.dataset.keeper) { curPick().keeper = e.target.value; renderLineup(); } });
    ["view-units", "view-rules"].forEach((id) => { $(id).addEventListener("input", onSheetInput); $(id).addEventListener("change", (e) => {
      if (e.target.id === "rs-pick") {
        if (App.dirty) { e.target.value = App.editId; toast("Save or revert your changes before switching sets."); return; }
        App.editId = e.target.value; App.edit = E.clone(App.rulesets[App.editId]); Store.local("editId", App.editId); renderSheets(); return;
      }
      if (e.target.tagName === "SELECT") onSheetInput(e);
    }); });
    $("view-opponent").addEventListener("input", onBrainInput);
    $("view-opponent").addEventListener("change", (e) => {
      if (e.target.id !== "br-pick") return;
      if (App.brainDirty) { e.target.value = App.brainId; toast("Save or revert your changes before switching brains."); return; }
      App.brainId = e.target.value; App.brainEdit = E.clone(App.brains[App.brainId]); renderOpponent();
    });
    document.addEventListener("keydown", (e) => {
      if (App.view === "play" && App.st && !App.ui.menu && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey) {   // Brief 018 §6: + and − zoom
        if (e.key === "+" || e.key === "=") { zoomStep(1); return; }
        if (e.key === "-" || e.key === "−" || e.key === "_") { zoomStep(-1); return; }
      }
      if (e.key !== "Escape") return;
      if (App.view === "play" && App.ui.menu) { closeMenu(); return; }
      if (App.view === "setup" && App.personaSide) { App.personaSide = null; renderPersona(); return; }
      if (App.view === "lineup" && App.lineupCard) { const code = App.lineupCard; App.lineupCard = null; renderLineupCard(); const b = document.querySelector(`[data-act="lineup-card"][data-card="${code}"]`); if (b) b.focus(); return; }
      if (App.view === "play" && App.ui.sheet && App.ui.sheet.kind === "rematch") { App.ui.sheet = { kind: "over" }; render(); return; }   // Brief 029: Escape = Cancel
      if (App.view === "play" && App.ui.sheet && App.ui.sheet.kind !== "over") { App.ui.sheet = null; App.ui.armed = null; App.ui.ghost = null; render(); return; }
      if (App.view === "play" && (App.ui.ghost || App.ui.armed)) { App.ui.ghost = null; App.ui.armed = null; render(); }   // Brief 017 §13: Escape cancels a hover preview
    });
    // Options menu: tapping the dim closes it. Lineup card: tapping the dim closes it.
    $("menudim").addEventListener("click", () => closeMenu());
    $("lscrim").addEventListener("click", () => { App.lineupCard = null; renderLineupCard(); });
    // The attack preview's grab handle: drag up opens the key, drag down closes it; a tap toggles it (Brief 009 §3a).
    let keyDrag = null;
    document.addEventListener("pointerdown", (e) => { const h = e.target.closest && !e.target.closest("#sheet .nb") && e.target.closest("#sheet .handle, #sheet .strip"); keyDrag = h ? { y: e.clientY } : null; });
    document.addEventListener("pointerup", (e) => {
      if (!keyDrag) return;
      const dy = e.clientY - keyDrag.y; keyDrag = null;
      if (Math.abs(dy) < 16) return;   // a tap: the click handler toggles
      App.ui.keySwiped = true; setTimeout(() => (App.ui.keySwiped = false), 400);
      const open = dy < 0;
      if (App.ui.keyOpen !== open) { App.ui.keyOpen = open; renderSheet(); }
    });
    window.addEventListener("resize", () => {
      if (App.view !== "play" || !App.st) return;
      const dk = wide() + ":" + logDocked();
      if (App.ui.dockKey !== dk) { App.ui.dockKey = dk; App.ui.logOverlay = false; render(); } else { renderUnitbar(); renderActions(); renderSheet(); }
    });   // phone ↔ desktop (Brief 025)
    window.addEventListener("beforeunload", (e) => { if (App.dirty || App.brainDirty) { e.preventDefault(); e.returnValue = ""; } });
  }

  // ---------- Start-up ----------
  async function boot() {
    wire();
    App.ui.names = !!Store.local("names");
    App.brains = E.clone(BR.DEFAULT_BRAINS); App.brainId = "standard"; App.brainEdit = E.clone(App.brains.standard);
    App.rulesets = { [D.DEFAULT_RULESET.id]: E.clone(D.DEFAULT_RULESET) };
    for (const p of D.PRESETS || []) App.rulesets[p.id] = E.clone(p);
    App.editId = D.DEFAULT_RULESET.id; App.edit = E.clone(D.DEFAULT_RULESET);
    show("home");
    await Store.init();
    Object.assign(App.brains, await Store.sets("brains"));
    App.brainEdit = E.clone(App.brains[App.brainId]);
    const saved = await Store.rulesets();
    if (Object.keys(saved).length) {
      // A saved copy of the default set from before the 7v7 cards keeps its numbers but gains the missing cards.
      for (const id in saved) for (const code in D.DEFAULT_RULESET.cards) if (id === D.DEFAULT_RULESET.id && !saved[id].cards[code]) saved[id].cards[code] = E.clone(D.DEFAULT_RULESET.cards[code]);
      const presets = {}; for (const p of D.PRESETS || []) presets[p.id] = E.clone(p);
      App.rulesets = Object.assign({ [D.DEFAULT_RULESET.id]: E.clone(D.DEFAULT_RULESET) }, presets, saved);
      const want = Store.local("editId");
      App.editId = App.rulesets[want] ? want : D.DEFAULT_RULESET.id;
      App.edit = E.clone(App.rulesets[App.editId]);
    }
    const live = await Store.live();
    if (live && live.rs && Array.isArray(live.actions)) App.live = live;
    if (App.view === "home") renderHome();
    loadMatches();
    const spec = WT.fromQuery(location.search);
    if (spec) startWatch(spec, /[?&]fast=1/.test(location.search));
  }
  // For the build's screenshots only (a "?shots=1" link): lets a test script set up a position. Nothing reads it in play.
  if (/[?&]shots=1/.test(location.search)) { window.GGShots = { App, Think, botTick, updateTurnLine, render, act, show, rebuild, resetUi, onBoardTap, E, D, revealHex, beginDeploy, startMatch, onAction, Store, rematchOf, liveSummary, renderHome, undo, SP_WORDS, spWords, startRematch, setupNext, lineupNext, loadSetup, Squad, WT, settingsItems, Anim, FXD, fxPaint, pos, renderPrefs, selOptions, hexPx, hexLine, zoomStep, zoomTo, renderSettings, renderSetup, onSeg, recordText }; window.GGLogRow = logRow; }
  boot();
})();
