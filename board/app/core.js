/* Flagfall Arena — board app: screens, drawing, taps, data sheets and storage, in one file per screen area under
   board/app/ (Brief 045). This file is the shared start: the constants and helpers every file uses, the skin, line icons,
   storage, formats, the App state, unit-type icons, navigation and the dialog. It creates window.GGApp, the namespace the
   other files share: each reads what it needs from it at its top and puts what others call on it at its end.
   Rules live in engine.js, numbers in the rule set (data.js / saved sets), looks in skin.js, the bot in bot.js + brain.js.
   Screens: Home → New game (Game settings behind it) → Lineup (one per human side) → Play (Brief 030). Data screens:
   Unit data, Rules, Opponent, Matches. */
(function () {
  "use strict";
  const GGApp = (window.GGApp = {});   // Brief 045: what the board's files share (the board page only)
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
  P.sliders = FXD.ICONS.placeholderSliders; P.skip = FXD.ICONS.placeholderSkip; P.pursuit = FXD.ICONS.pursuit;   // Brief 039 §11: placeholders, easy to replace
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
      if (match.watch || match.lesson) return Promise.resolve();   // a watched sim game (Brief 008) or a lesson (Brief 046) never replaces your own live match
      if (match === App.match && App.st && App.st.phase === "over") return Promise.resolve();   // Brief 029: a finished match is never the live one
      match.updated = new Date().toISOString();
      this.local("live", match);
      return this.write("live/current", { match }).catch(() => {});
    },
    /** Brief 029: a match that ends is no longer the live match, on this device and in the database. */
    clearLive() {
      App.live = null;
      this.local("live", null);
      this.local("placed", null);   // Brief 071: its unconfirmed placements go with it
      return this.write("live/current", { match: null }).catch(() => {});
    },
    summary(match, st, how, winner) {
      return { id: match.id, started: match.started, finished: new Date().toISOString(), ruleset: match.rs.name, game: match.game || null, build: match.build || null, format: match.opts.format || null,
        names: match.opts.names, winner, how, turn: st.turn, seed: match.opts.seed || null, squad: match.opts.squadRule || "open",
        pull: { N: st.pole.S, S: st.pole.N }, lost: { N: E.beingsLost(st, "N"), S: E.beingsLost(st, "S") } };
    },
    saveFinished(match, st) {
      if (match.watch || match.lesson) return Promise.resolve();   // Brief 046: lessons leave no record
      const s = this.summary(match, st, st.result.how, st.result.winner);
      const loc = this.local("matches") || {}; loc[match.id] = s; this.local("matches", loc);
      this.local("record." + match.id, match);   // the full match, for Copy on the Matches screen (Build 3 on)
      if (GGApp.primerMatchEnded) GGApp.primerMatchEnded(match.id);   // Brief 054: Your first match's row is done when it ends
      return this.write("matches/" + match.id, Object.assign({}, s, { match })).catch(() => {});
    },
    saveAbandoned(match, st) {
      if (match.lesson) return Promise.resolve();   // Brief 046: lessons leave no record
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
  const beingsOf = (rs, pick) => (noKeeper(rs) || !pick.keeper ? 0 : rs.cards[pick.keeper] ? E.ucOf(rs, rs.cards[pick.keeper]) : 1) + Object.keys(pick.counts).reduce((s, c) => s + (pick.counts[c] || 0) * (rs.cards[c] ? E.ucOf(rs, rs.cards[c]) : 1), 0);   // Brief 055: UC through ucOf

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
  const VIEWS = ["home", "setup", "settings", "lineup", "play", "units", "rules", "opponent", "match", "prefs", "learn", "chapter"];
  function show(v) {
    if (v !== "play" && App.lesson) GGApp.leaveLesson();   // Brief 046: leaving a lesson discards it
    if (v === "play" && !App.st) v = "home";   // nothing to play (a lesson left from a data screen)
    if (v !== "play" && GGApp.rematchHeld()) App.ui.sheet = null;   // Brief 071: leaving the match closes the rematch sheet over it (the Lineup screen's back arrow brings its own copy back)
    if (GGApp.Think.pending && !GGApp.ticketLive(GGApp.Think.pending)) GGApp.stopWorker();   // Brief 034: leaving a match stops the bot's thinking
    if (App.view === "setup" && v !== "setup") { const sc = $("view-setup").querySelector(".scroll"); App.setupScroll = sc ? sc.scrollTop : 0; }   // Brief 030: kept when you come back
    if (v !== "setup" && App.personaSide) { App.personaSide = null; GGApp.renderPersona(); }
    App.view = v;
    if (v !== "chapter" && GGApp.renderFirstSheet) { App.firstSheet = null; GGApp.renderFirstSheet(); }   // Brief 054: the first match's sheet closes on leaving
    if (v !== "lineup" && App.lineupCard) { App.lineupCard = null; GGApp.renderLineupCard(); }
    if (v !== "play" && App.ui.menu) { App.ui.menu = false; GGApp.renderMenu(); }
    VIEWS.forEach((x) => ($("view-" + x).hidden = x !== v));
    if (v !== "play" && App.bot.timer) { clearTimeout(App.bot.timer); App.bot.timer = null; }
    if (v !== "play") { document.body.classList.remove("turned"); App.ui.rot = false; App.ui.orientSet = false; }   // Brief 018: only the play screen turns
    if (v === "home") GGApp.renderHome();
    else if (v === "setup") GGApp.renderSetup();
    else if (v === "settings") GGApp.renderSettings();
    else if (v === "lineup") GGApp.renderLineup();
    else if (v === "units") GGApp.renderUnits();
    else if (v === "rules") GGApp.renderRules();
    else if (v === "opponent") GGApp.renderOpponent();
    else if (v === "match") GGApp.renderMatchView();
    else if (v === "prefs") GGApp.renderPrefs();
    else if (v === "learn") GGApp.renderLearn();
    else if (v === "chapter") GGApp.renderChapter();
    else if (v === "play") GGApp.render();
    if (v !== "play") { const sc = $("view-" + v).querySelector(".scroll"); if (sc) sc.scrollTop = v === "setup" ? App.setupScroll || 0 : 0; }
  }
  /* Brief 056: every screen redraws from scratch (so it is always drawn from the state), but a redraw of a screen that
     is already showing must not move it. paintView puts the new HTML in and gives the new .scroll element the old one's
     scroll position (the browser clamps it if the new content is shorter), and gives focus back to the control that had
     it when the new content has the same control. Scroll is set only on entering a screen, by show(). Every render that
     replaces a view's .scroll element goes through here. */
  const FOCUS_KEYS = ["id", "data-act", "data-card", "data-field", "data-seg", "data-val", "data-to", "data-id", "data-uid", "data-top", "data-game", "data-switch", "data-side", "data-team"];
  function focusSel(el) {
    const a = document.activeElement;
    if (!a || a === document.body || !el.contains(a)) return null;
    const parts = FOCUS_KEYS.filter((k) => a.hasAttribute(k)).map((k) => `[${k}="${CSS.escape(a.getAttribute(k))}"]`);
    if (!parts.length) return null;
    const sel = { css: a.tagName.toLowerCase() + parts.join(""), keys: FOCUS_KEYS.filter((k) => a.hasAttribute(k)) };
    if (typeof a.selectionStart === "number") { try { sel.range = [a.selectionStart, a.selectionEnd]; } catch (e) { /* not a text box */ } }
    return sel;
  }
  function paintView(el, html) {
    const old = el.querySelector(".scroll"), top = old ? old.scrollTop : 0, left = old ? old.scrollLeft : 0, f = focusSel(el);
    el.innerHTML = html;
    const sc = el.querySelector(".scroll");
    if (sc && old) { sc.scrollTop = top; sc.scrollLeft = left; }
    if (f) {
      // the same control: the same attributes that named it, and no extra ones of those (so a "+" is not taken for a "−" of another card)
      const to = [...el.querySelectorAll(f.css)].find((x) => FOCUS_KEYS.every((k) => x.hasAttribute(k) === f.keys.includes(k)));
      if (to) {
        to.focus({ preventScroll: true });
        if (f.range && typeof to.setSelectionRange === "function") { try { to.setSelectionRange(f.range[0], f.range[1]); } catch (e) { /* not a text box */ } }
      }
    }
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

  Object.assign(GGApp, { E, D, SK, Bot, BR, Squad, V, $, esc, FXD, UI, say, sideName, fmt, EPS, LIGHT, P, ic,
    pickNote, toast, Store, WT, FORMATS, formatOf, noKeeper, toLineup, beingsOf, App, resetUi, Anim, iconKey,
    iconShape, iconInline, tokenInline, teamColor, statLine, show, paintView, backbar, dialog, confirmBox });
})();
