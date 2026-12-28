/* Flagfall Arena — board app (Brief 045): board geometry and drawing the field. */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, SK, $, esc, FXD, UI, sideName, fmt, EPS, P, ic, App, iconKey, iconShape, teamColor } = GGApp;   // core.js
  const { isBot, bothHuman, deployTeam } = GGApp;   // matches.js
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
  /** Brief 066: an enemy with Reload that has attacked this turn can't attack on its next one, which is the turn its
      preview shows. Not status().reloading: during that enemy's own turn it speaks of the turn in play. */
  const cantAttackNext = (st, u) => !!(E.card(st, u).reload && u.attackedThis);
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
  function specialOutline(st, u, from, color, lined, hexes) {
    // Brief 069: an enemy rider's whole next turn covers most of a phone's field, so its double line runs once round the
    // edge of the area (as a Ranged unit's range does), not in every hex.
    if (hexes && ["charge", "breakaway"].includes(E.specialOf(st, u))) {
      const set = new Set(hexes.concat(from)), edge = (inset, w) => `<path class="riderange" d="${outlinePath(set, inset)}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" pointer-events="none"/>`;
      return hexes.length ? edge(1.8, 3) + edge(5.8, 1.2) : "";
    }
    return (hexes || E.rangeHexes(st, u.uid, from, "special")).map((h) => {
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
    const iconsOnly = ui.iconsOnly = GGApp.hexPx() < 50;   // Brief 018 §8: hexes narrower than 50 px show icons only
    const v = viewer(), mine = "var(--move)", theirs = "var(--threat)";
    const enemy = enemyTapped(), ep = enemy ? E.enemyPreview(st, enemy.uid) : null;
    if (ep && ep.moves && ep.moves[enemy.hex]) { ep.moves = Object.assign({}, ep.moves); delete ep.moves[enemy.hex]; }   // Brief 012-2 (F6): never its own hex
    const epIdle = !!enemy && cantAttackNext(st, enemy);   // Brief 066: it can't attack next turn, so no range and no sight marks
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
      else { const p = GGApp.spPick(st, sel, opts, ui.sheet.target); survives = !!(p && p.evade && !p.hits[0].kills); }
      if (t && survives) {
        const ev = E.evadeHexes(st, sel.uid, t.uid);
        for (const h in ev) { const [x, y] = pos(h); out += `<polygon points="${hexPts(x, y, R - 2)}" fill="${mine}" fill-opacity="0.18" stroke="none" pointer-events="none"/>`; }
        if (Object.keys(ev).length) keyNote("evade", `If ${UI.unitName(st, t)} survives, ${UI.unitName(st, sel)} may step to these hexes (Evade).`);
      }
    }
    // Range (section 3), redrawn from the end hex while a move is previewed; the special's range when it can fire.
    let rangeSvg = "", badges = "", routeSvg = "";
    const rangeOf = (u, from, col, spCol, spReady, spHexes) => {
      const ro = rangeOutline(st, u, from, col);
      rangeSvg += ro.svg;
      if (ro.svg) keyNote(u.team === v ? "range" : "enemyRange", `What ${UI.unitName(st, u)} can hit from ${from}.`);
      if (spReady) { const so = specialOutline(st, u, from, spCol, ro.lined, spHexes); if (so) { rangeSvg += so; keyNote(u.team === v ? "special" : "enemySpecial", `${E.specialName(E.specialOf(st, u))}: what ${UI.unitName(st, u)}'s special can hit ${spHexes && ["charge", "breakaway"].includes(E.specialOf(st, u)) ? "next turn, moving first if it needs to" : `from ${from}`}.`); } }
    };
    if (opts && sel && !ui.armed && !(ui.sheet && ui.sheet.kind !== "info") && !opts.evading) {
      const ready = !!(opts.special && opts.special.state === "Charged" && opts.special.fire);
      if (rt) {
        if (E.canAttackAfter(st, sel.uid, rt.end)) rangeOf(sel, rt.end, mine, "var(--specialRange)", ready);
        else { badges += badge(rt.end, "noattack"); keyNote("noattack", `${UI.unitName(st, sel)} can't attack after moving to ${rt.end}.`); }
      } else if (!E.status(st, sel).reloading) rangeOf(sel, sel.hex, mine, "var(--specialRange)", ready);   // Brief 066: no range on its reload turn
    }
    if (ep && !epIdle) rangeOf(enemy, enemy.hex, theirs, "var(--plum)", ep.specialNext, ep.special);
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
        if (e.type === "pursuit" && by) { badges += FXD.pursuitBadge(pos(e.hex), R * AP); keyNote("pursuit", !(e.amount > 0) ? `The braced ${UI.unitName(st, by)} on ${by.hex} pursues ${UI.unitName(st, sel)} as it steps away: ${fmt(st.rs.game.pursuitStamina || 0)} Stamina down next turn.` : `The braced ${UI.unitName(st, by)} on ${by.hex} pursues ${UI.unitName(st, sel)} for ${fmt(e.amount)} as it steps away: Pursued, ${fmt(st.rs.game.pursuitStamina || 0)} Stamina down next turn.`); }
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
      const p = GGApp.spPick(st, sel, opts, ui.sheet.target), t = p && E.unitByUid(st, p.target);
      const ss = t && UI.specialSheet(st, sel, t, p);
      for (const e of (ss && ss.rows[0].pills) || []) if (e.type === "spear") { const by = E.unitByUid(st, e.by); if (by) { badges += badge(by.hex, "spear"); keyNote("spear", `If ${E.specialName(E.specialOf(st, sel))} kills, ${UI.unitName(st, sel)} takes the hex and the braced ${UI.unitName(st, by)} on ${by.hex} deals ${fmt(e.amount)}.`); } }
      // Brief 060 (addition 3, every rule set): a ride (Charge, Breakaway) that would take a set spear, by its own events:
      // the spear badge on the braced spearman, as a move preview shows it. The ride stays legal.
      if (p && (p.kind === "charge" || p.kind === "breakaway")) for (const e of p.events || []) if (e.type === "spear") { const by = E.unitByUid(st, e.by); if (by) { badges += badge(by.hex, "spear"); keyNote("spear", `The braced ${UI.unitName(st, by)} on ${by.hex} deals ${fmt(e.amount)} when ${UI.unitName(st, sel)} arrives on ${e.hex}.`); } }
    }
    out += rangeSvg + routeSvg;
    // Units
    const shown = st.phase === "deploy"
      ? st.units.filter((u) => u.team === dTeam).map((u) => Object.assign({}, u, { hex: ui.placements[u.uid] })).filter((u) => u.hex)
      : E.alive(st);
    let dots = "";   // Brief 066: the reload dots, drawn over every token, ring and sight mark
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
      if (st.phase === "play" && s.reloading) {
        const d = (iconsOnly ? tr : tr - 0.5) * Math.SQRT1_2, op = s.done ? 0.5 : 1;
        dots += `<circle class="reloaddot" data-dot="${u.uid}" data-hex="${u.hex}" cx="${(x + d).toFixed(1)}" cy="${(y - d).toFixed(1)}" r="${iconsOnly ? 8 : 5.5}" fill="var(--attack)" stroke="#fff" stroke-width="${iconsOnly ? 3 : 1.6}" opacity="${op}" data-op="${op}" pointer-events="none"/>`;
        keyNote("reload", u.team === st.toMove ? `${UI.unitName(st, u)} attacked last turn: no attack this turn.` : `${sideName(u.team)}'s ${UI.unitName(st, u)} just attacked: no attack next turn.`);
      }
    }
    if (rt && sel) out += ghostToken(st, sel, rt.end);
    // It can hit you (section 9): four sight marks round each of your units the tapped enemy can hit now.
    if (ep && !epIdle) for (const uid of ep.canHit) {
      const t = E.unitByUid(st, uid), [x, y] = pos(t.hex);
      let m = "";
      for (const deg of [45, 135, 225, 315]) { const a = (deg * Math.PI) / 180, c = Math.cos(a), s2 = Math.sin(a); m += `M${(x + c * (tr + 3)).toFixed(1)} ${(y + s2 * (tr + 3)).toFixed(1)}L${(x + c * (tr + 10)).toFixed(1)} ${(y + s2 * (tr + 10)).toFixed(1)}`; }
      out += `<path d="${m}" stroke="#fff" stroke-width="6.1" stroke-linecap="round" pointer-events="none"/><path d="${m}" stroke="${theirs}" stroke-width="3.6" stroke-linecap="round" pointer-events="none"/>`;
      keyNote("canHit", `${UI.unitName(st, enemy)} can hit ${UI.unitName(st, t)} ${ep.range.includes(t.hex) || !["charge", "breakaway"].includes(E.specialOf(st, enemy)) ? "from where it stands" : `with ${E.specialName(E.specialOf(st, enemy))} next turn`}.`);
    }
    if (opts && ui.drag && ui.drag.active) for (const uid of opts.swaps) { const f = E.unitByUid(st, uid); const [x, y] = pos(f.hex); out += `<circle cx="${x}" cy="${y}" r="${tr + 6}" fill="none" stroke="var(--move)" stroke-width="2.5" stroke-dasharray="5 3" pointer-events="none"/>`; }
    // Firing a special (5c): legal targets ringed as Attack's are; Arc Hit outlines its arc around the chosen target.
    if (opts && ui.armed === "special" && opts.special) {
      const list = GGApp.spTargets(st, sel, opts), chosen = ui.sheet && ui.sheet.kind === "special" ? list.find((x) => GGApp.spKey(x) === ui.sheet.target) : null;
      const arcFor = chosen || (ui.spHover && list.find((x) => GGApp.spKey(x) === ui.spHover));
      if (arcFor && arcFor.arc) for (const h of arcFor.arc) { const [x, y] = pos(h); out += `<polygon points="${hexPts(x, y, R - 1.5)}" fill="none" stroke="var(--keeper)" stroke-width="3" pointer-events="none"/>`; }
      out += GGApp.rideMarks(st, sel, opts, list, chosen);
      for (const p of list) {
        const on = !!chosen && GGApp.spKey(chosen) === GGApp.spKey(p);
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
    out += dots + flagPills + badges;   // the flag pills and badges sit over tokens
    // Brief 039 §3: while an attack, Reach, special or pull is previewed, the attacker's own line, complete and still.
    let aim = "";
    if (opts && sel && ui.sheet) {
      const A = pos(sel.hex), line = UI.lineKind(st.rs, sel.card), t = ui.sheet.target && E.unitByUid(st, ui.sheet.target);
      const at = ui.sheet.kind === "attack" && t && opts.attacks.find((x) => x.target === t.uid);
      if (at && at.trample && at.trample.swap) { aim = FXD.trampleAim(A, pos(t.hex), line, R * AP); keyNote("trample", `If ${UI.unitName(st, t)} survives, it tramples ${UI.unitName(st, sel)} for ${UI.trampleNum(at.trample)} and they swap: you'd stand on ${t.hex}.`); }   // Brief 012: frame 29
      else if (at) aim = FXD.strike({ shape: line, from: A, to: pos(t.hex) }, 1);
      else if (ui.sheet.kind === "special" && t && opts.special) {
        const p = GGApp.spPick(st, sel, opts, t.uid), kind = E.specialOf(st, sel), shp = FXD.SPECIAL_LINE[kind] || "cut";
        const hits = ((p && p.hits) || []).map((h) => E.unitByUid(st, h.uid)).filter((x) => x && x.hex);
        if (p && kind === "charge") aim = FXD.chargeAim(p.path.map(pos), pos(t.hex), p.headOn);
        else if (p && kind === "breakaway") {   // Brief 060: a unit hit from the side gets its lance from the hex its hit comes from
          const hitOn = (p.over || []).map((uid) => E.unitByUid(st, uid)).filter((x) => x && x.hp > 0);
          const fromOf = (x) => { const hp = (p.hitPlan || []).find((y) => y.uid === x.uid && !y.over); return hp ? pos(hp.from) : null; };
          aim = FXD.breakawayAim(p.path.map(pos), hitOn.map((x) => pos(x.hex)), pos(t.hex), R * AP, hitOn.map(fromOf));
        }
        else if (p && shp === "arc") aim = FXD.strike({ shape: "arc", from: A, targets: hits.map((x) => pos(x.hex)), gold: true }, 1);
        else if (p && kind === "skewer") aim = FXD.strike({ shape: "thrust", from: A, to: pos((hits[hits.length - 1] || t).hex), gold: true }, 1);
        else if (p) aim = FXD.strike({ shape: shp, from: A, to: pos(t.hex), gold: true }, 1);
      } else if (ui.sheet.kind === "special" && !t && opts.special && String(ui.sheet.target).charAt(0) === "@") {   // Brief 041: the blade through the centre hex and every unit hit
        const p = GGApp.spPick(st, sel, opts, ui.sheet.target);
        if (p) aim = FXD.strike({ shape: "arc", from: A, targets: [pos(p.centre)].concat(p.hits.map((h) => E.unitByUid(st, h.uid)).filter((x) => x && x.hex).map((x) => pos(x.hex))), gold: true }, 1);
      } else if (ui.sheet.kind === "pull" && opts.pull) aim = FXD.strike({ shape: line, from: A, to: pos(G.FLAG[E.foeOf(sel.team)]) }, 1);
      if (aim) aim = `<g class="fxaim" pointer-events="none">${aim}</g>`;
    }
    svg.innerHTML = `<defs><clipPath id="fieldclip">${clip}</clipPath>
      <pattern id="hatch" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#c62828" stroke-width="1.5" stroke-opacity="0.55"/></pattern></defs>` + out + aim + `<g id="fxlayer" pointer-events="none"></g>`;
    GGApp.fxPaint();   // Brief 039: the beats playing, over the field just drawn
    if (App.lesson) GGApp.lessonMarks(svg);   // Brief 046: Dummy and Go here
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
    if (GGApp.stopSlide) GGApp.stopSlide();   // Brief 056: a reveal ends the turn-start slide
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
    if (sh.kind === "special") { const o = selOptions(), sel = E.unitByUid(st, ui.sel), p = o && o.special && sel && GGApp.spPick(st, sel, o, sh.target); if (p) { for (const hh of p.hits) { const x = E.unitByUid(st, hh.uid); if (x && x.hex) out.push(x.hex); } if (p.path) out.push(...p.path); if (p.centre) out.push(p.centre); } }
    if (sh.kind === "pull" && ui.sel) out.push(fld().FLAG[E.foeOf(E.unitByUid(st, ui.sel).team)]);
    return out;
  }
  /** Put the unit and everything its preview is about in the part of the field above the sheet (phone). The field
      has scroll room below its last row while a sheet is open (fieldRoom), so a unit on the last rows can come up too. */
  function revealAbove(h) {
    const sc = $("fieldscroll"), svg = $("board"), sh = $("sheet");
    if (!svg.clientHeight || window.innerWidth >= 900) return;
    if (GGApp.stopSlide) GGApp.stopSlide();
    GGApp.fieldRoom();
    const k = svg.clientHeight / boardH(), ys = [h, ...previewHexes()].map((x) => pos(x)[1] * k);
    const lo = Math.min(...ys), hi = Math.max(...ys), m = R * k + 8;   // a hex and a little air
    const over = App.lesson ? GGApp.lessonCardOver() : 0;   // Brief 046: the part of the field the lesson card covers
    const vis = sc.clientHeight - (!sh.hidden && sh.parentNode === $("fieldwrap") ? sh.getBoundingClientRect().height : 0) - over;
    let top = hi - lo + 2 * m <= vis ? (lo + hi) / 2 - vis / 2 - over : lo - m - over;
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

  Object.assign(GGApp, { R, H, PAD, fld, boardW, boardH, pos, hexPts, tr, selOptions, spearStopper, isReachShot,
    targetsFor, viewer, enemyTapped, cantAttackNext, previewRoute, badge, pill, routeLine, keyNote, renderBoard, svgOff, ownHalf,
    revealHex, revealAbove, updateEdges });
})();
