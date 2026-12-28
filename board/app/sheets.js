/* Flagfall Arena — board app (Brief 045): the sheet (attack preview, pull, unit card, result) and the phone's sheet.
   */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, $, esc, FXD, UI, say, sideName, fmt, ic, formatOf, App, iconKey, tokenInline, teamColor } = GGApp;   // core.js
  const { isBot, brainOf } = GGApp;   // matches.js
  const { hexPts, selOptions, enemyTapped, previewRoute, pill } = GGApp;   // field.js
  const { spPick } = GGApp;   // ride.js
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
      ${row("ob-d", (sg) => cell(sg, sg.kills ? "kill" : "", "", `−${fmt(sg.shown)}`))}${killPills(st, u, t, segs, n)}${steadyBox(segs, n)}</div>`;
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
  /** Brief 046: under steady dice (lessons), a gold box round the outcome every roll lands: the normal result. Nothing
      without the flag. */
  function steadyBox(segs, n) {
    const st = App.st;
    if (!st || !st.steadyDice) return "";
    const k = E.dieCases(st).findIndex((c) => c[0] === E.normalDie(st));
    let at = 0;
    for (const sg of segs) {
      if (k >= at && k < at + sg.slots) return `<div class="ob-steady" aria-hidden="true" style="left:calc(${((100 * at) / n).toFixed(3)}% - 10px);width:calc(${((100 * sg.slots) / n).toFixed(3)}% + 20px)"></div>`;
      at += sg.slots;
    }
    return "";
  }
  function outcomes5(segs, n, aria) {
    const cell = (sg, cls, style, html) => `<div class="${cls}" style="grid-column:span ${sg.slots};${style}">${html}</div>`;
    const row = (rowCls, fn) => `<div class="ob-row ${rowCls}" style="grid-template-columns:repeat(${n}, minmax(0, 1fr))">${segs.map(fn).join("")}</div>`;
    return `<div class="ob" role="img" aria-label="${esc(aria)}">
      ${row("ob-p", (sg) => cell(sg, "", "", UI.pct1(sg.p)))}
      ${row("ob-bar", (sg, i) => cell(sg, (i === 0 ? "first " : "") + (i === segs.length - 1 ? "last" : ""), `background:${sg.kills ? "var(--attack)" : `rgba(31,36,33,${sg.opacity.toFixed(3)})`}`, ""))}
      ${row("ob-d", (sg) => cell(sg, sg.kills ? "kill" : "", "", `−${fmt(sg.shown)}`))}${steadyBox(segs, n)}</div>`;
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
        ${opt.side ? `<div class="uc-side" style="color:${col}">${esc(opt.side)}</div>` : ""}<div class="uc-name">${esc(opt.name || c.name)}</div><div class="uc-type">${esc(UI.cardTypeLine(c, rs))}</div></div>
        <button type="button" class="iconbtn" data-act="${opt.closeAct || "sheet-close"}" aria-label="Close unit card">${ic("close", 22)}</button></div>`;
    const stats = opt.stats.map(([label, v]) => `<div><b class="num">${esc(String(v))}</b><span>${esc(label)}</span></div>`).join("");
    // Special (Brief 011, 5e): in a match the name carries a status chip; the Lineup card shows none.
    const spChip = (st) => (st === "Warming up" ? `<span class="spchip warm"><i></i>Warming up</span>` : st === "Used" ? `<span class="spchip used">Used</span>` : st ? `<span class="spchip">${st === "Charged" ? "Charged" : "Unused"}</span>` : "");
    const secs = UI.cardSections(rs, code).map((s) => `<div class="uc-sec"><div class="uc-sh">${esc(s.head.toUpperCase())}<span>${esc(s.sub)}</span></div>
      ${s.items.map((i) => `<div class="uc-ab"><div class="uc-an${i.special ? " sp" : ""}">${esc(i.name)}${i.cost ? `<span class="cost">Cost</span>` : ""}${i.special ? spChip(opt.special) : ""}</div><div class="uc-at">${esc(i.text)}</div></div>`).join("")}${s.note ? `<div class="uc-note">${esc(s.note)}</div>` : ""}</div>`).join("");
    return `<div class="grab" aria-hidden="true"></div>${head}${opt.status || ""}<div class="uc-stats">${stats}</div>${secs}`;
  }
  /* The key (section 10): only what is on the field now, each row drawn like its mark, one line saying why it is there. */
  const KEY_NAMES = { moves: "Move hexes", evade: "Evade", enemyMoves: "Enemy moves", reload: "Reloading", range: "Range", enemyRange: "Enemy range", special: "Special range",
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
      case "reload": g = `<circle cx="13" cy="15" r="9" fill="var(--muted)"/><circle cx="19.4" cy="8.6" r="4.6" fill="var(--attack)" stroke="#fff" stroke-width="1.6"/>`; break;   // Brief 066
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
      const status = `<div class="uc-status">${GGApp.hpLine(s.hp, s.maxHp, x.team, 90)}${x.hp > 0 ? GGApp.stamSquares(x, mine ? s.stamNow : s.stamNext, 0) : ""}${chips.join("")}</div>`;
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

  Object.assign(GGApp, { wide, unitCardHtml, renderSheet, fieldRoom });
})();
