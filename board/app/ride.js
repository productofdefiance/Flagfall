/* Flagfall Arena — board app (Brief 045): Charge and Breakaway, aimed on the field (Brief 012). */
(function () {
  "use strict";
  const GGApp = window.GGApp;
  const { E, esc, UI, fmt, Store, App } = GGApp;   // core.js
  const { R, pos, hexPts, tr, selOptions, badge, routeLine, keyNote, revealAbove } = GGApp;   // field.js
  // ---------- Brief 012: Charge and Breakaway, aimed on the field (decision E) ----------
  /** The ride being aimed for the selected unit while its special is armed: Charge's end hex ({ from }) or Breakaway's
      taps so far ({ taps: hexes ridden over or waypoints, strike: the last enemy tapped }). Null otherwise. */
  function rideNow() {
    const ui = App.ui, st = App.st, sel = ui.sel && E.unitByUid(st, ui.sel), k = sel && E.specialOf(st, sel);
    if (ui.armed !== "special" || !sel || (k !== "charge" && k !== "breakaway")) return null;
    if (!ui.ride || ui.ride.uid !== sel.uid) ui.ride = k === "charge" ? { uid: sel.uid, kind: k, from: null } : { uid: sel.uid, kind: k, seq: [], taps: [], strike: null };
    return ui.ride;
  }
  /** Breakaway's taps are kept in the order tapped (`seq`: { hex, uid } for an enemy, { hex, uid: null } for an empty
      hex); `taps` and `strike` are read from `seq`, never kept apart from it. Undo takes off the last tap.
      Up to v3.14 (Brief 012-2) the ride follows the taps: the last one, if an enemy, is the strike. With the weave
      (v3.15 on, Brief 071) the ride is the one weaveSolve finds, so the strike may be another of the enemies tapped;
      null while no strike is legal yet (an enemy to be hit on the way only) or after an empty hex. */
  function setRideSeq(r, seq) {
    const st = App.st, last = seq[seq.length - 1];
    r.seq = seq;
    if (st.rs.switches.breakawayWeave) {
      const sel = E.unitByUid(st, r.uid), ride = !last ? null : last.uid ? weaveSolve(st, sel, seq) : weaveNext(st, sel, seq);
      r.strike = last && last.uid && ride ? ride.strike : null;
      r.taps = ride ? ride.taps : seq.map((x) => x.hex);
      return;
    }
    r.strike = last && last.uid ? last.uid : null;
    r.taps = (r.strike ? seq.slice(0, -1) : seq).map((x) => x.hex);
  }
  // ---------- Brief 071: the weave's targets in any order (v3.15 on) ----------
  /** The orders the taps may be ridden in, best first. A tapped hex keeps its place; enemies tapped in a row, with no hex
      between them, may swap; but an enemy with an empty hex next to it tapped right after it stays just before that hex,
      which chooses the side it is hit from (Brief 060). First the order tapped; then the last tap still last, the others
      swapped; then another enemy last, the most recently tapped first; within each, the fewest swaps from the order
      tapped. Each order is a list of indexes into `seq`. */
  function weaveOrders(st, seq) {
    const G = E.fieldOf(st), n = seq.length;
    let orders = [[]];
    for (let a = 0; a < n;) {
      let b = a;
      while (b < n && seq[b].uid) b++;
      const pinned = b < n && b > a && G.dist(seq[b].hex, seq[b - 1].hex) === 1, free = [], tail = [];
      for (let i = a; i < (pinned ? b - 1 : b); i++) free.push(i);
      if (pinned) tail.push(b - 1);
      if (b < n) tail.push(b);
      const perms = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x) => perms(xs.filter((y) => y !== x)).map((p) => [x].concat(p))));
      const ps = perms(free);   // in the taps' own order, so equal swaps keep it (the sort below is stable)
      orders = orders.flatMap((o) => ps.map((p) => o.concat(p, tail)));
      a = b + 1;
    }
    const swaps = (o) => { let k = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (o[i] > o[j]) k++; return k; };
    return orders.map((o) => ({ o, k: swaps(o) })).sort((x, y) => (y.o[n - 1] - x.o[n - 1]) || (x.k - y.k)).map((x) => x.o);
  }
  /** Rides already worked out for the match as it stands, by their taps: every ring, the sheet and the tap itself ask. */
  function weaveMemo(st, sel, key, work) {
    const now = st.actions.length + "|" + sel.uid;
    if (weaveMemo.st !== st || weaveMemo.now !== now || weaveMemo.map.size > 5000) { weaveMemo.st = st; weaveMemo.now = now; weaveMemo.map = new Map(); }
    if (!weaveMemo.map.has(key)) weaveMemo.map.set(key, work());
    return weaveMemo.map.get(key);
  }
  const seqKey = (seq) => seq.map((x) => x.hex).join(".");
  const tooMany = (st, seq) => seq.filter((x) => x.uid).length > (st.rs.game.breakawayMaxTargets || 3);
  /** The ride that hits every enemy in `seq` (its last tap an enemy): { taps, strike } for the first order that
      works, or null. */
  function weaveSolve(st, sel, seq) {
    if (tooMany(st, seq)) return null;
    return weaveMemo(st, sel, seqKey(seq), () => {
      for (const o of weaveOrders(st, seq)) {
        const hexes = o.map((i) => seq[i].hex), strike = seq[o[o.length - 1]].uid; hexes.pop();
        const plan = E.breakawayPlan(st, sel, hexes, E.unitByUid(st, strike));
        if (!plan.why && !plan.removed) return { taps: hexes, strike };
      }
      return null;
    });
  }
  /** The ride with one more enemy tapped after `seq` (the first that gives one), or null: whether the taps lead anywhere. */
  function weaveNext(st, sel, seq) {
    if (seq.filter((x) => x.uid).length >= (st.rs.game.breakawayMaxTargets || 3)) return null;
    return weaveMemo(st, sel, seqKey(seq) + "+", () => {
      for (const t of E.alive(st)) {
        if (t.team === sel.team || seq.some((x) => x.hex === t.hex)) continue;
        const ride = weaveSolve(st, sel, seq.concat([{ hex: t.hex, uid: t.uid }]));
        if (ride) return ride;
      }
      return null;
    });
  }
  /** Why `t` can't join the taps, in the words for the order tapped. */
  function weaveWhy(st, sel, seq, t) {
    const taps = seq.map((x) => x.hex), last = seq[seq.length - 1];
    if (taps.includes(t.hex)) return `${UI.unitName(st, t)} is already hit on the way`;
    const plan = E.breakawayPlan(st, sel, taps, t);
    // The one-hex rule (Brief 060 item 3): refused only because two hits would share a hex, or one would come from the landing.
    if (plan.why && last && last.uid) { const loose = E.breakawayPlan(st, sel, taps, t, { relaxOneHex: true }); if (!loose.why && !loose.removed) return `No hex left to hit ${UI.unitName(st, E.unitByUid(st, last.uid))} from`; }
    return plan.why || (plan.removed ? `${UI.unitName(st, sel)} would be removed on the way` : null);
  }
  /** Breakaway up to v3.14: the engine's preview of striking `t` after the taps so far (the current strike, if another
      enemy is tapped, is ridden over instead). Null when the engine refuses it; `why` gets its reason. */
  function breakPreview(st, sel, r, t, why) {
    if (r.strike === t.uid) return E.ridePreview(st, sel, t, { taps: r.taps });
    const s0 = r.strike && E.unitByUid(st, r.strike), taps = s0 ? r.taps.concat([s0.hex]) : r.taps;
    if (taps.includes(t.hex)) { if (why) why.text = `${UI.unitName(st, t)} is already ridden over`; return null; }
    const plan = E.breakawayPlan(st, sel, taps, t);
    if (plan.why || plan.removed) { if (why) why.text = plan.why || `${UI.unitName(st, sel)} would be removed on the way`; return null; }
    return E.ridePreview(st, sel, t, { taps, plan });
  }
  /** With the weave: the strike's preview, and a ring for every enemy that can join the taps in some order. A ring is
      not a preview (`ring: true`): tapping it works out the ride, whose strike may be another enemy. */
  function weaveTargets(st, sel, r) {
    const out = [];
    for (const t of E.alive(st)) {
      if (t.team === sel.team) continue;
      if (t.uid === r.strike) out.push(E.ridePreview(st, sel, t, { taps: r.taps }));
      else if (!r.seq.some((x) => x.hex === t.hex) && weaveSolve(st, sel, r.seq.concat([{ hex: t.hex, uid: t.uid }]))) out.push({ target: t.uid, ring: true });
    }
    return out.filter(Boolean);
  }
  /** The special's targets as the screen shows them now, each the engine's own preview: Charge with an end hex picked,
      that ride's targets; Breakaway with taps made, the strike and the enemies that can still be tapped; otherwise
      E.options' list. */
  function spTargets(st, sel, o) {
    if (!o || !o.special) return [];
    const r = rideNow();
    if (r && r.kind === "charge" && r.from) {
      const ride = (o.special.rides || []).find((x) => x.from === r.from);
      return ride ? ride.targets.map((tg) => E.ridePreview(st, sel, E.unitByUid(st, tg.target), { from: r.from, ride })).filter(Boolean) : [];
    }
    if (r && r.kind === "breakaway" && (r.taps.length || r.strike)) {
      const key = st.actions.length + "|" + sel.uid + "|" + seqKey(r.seq) + "|" + r.strike;
      if (spTargets.key === key && spTargets.st === st) return spTargets.list;   // Brief 060: the same match only (a new one can repeat the key)
      const list = st.rs.switches.breakawayWeave ? weaveTargets(st, sel, r) : E.alive(st).filter((t) => t.team !== sel.team).map((t) => breakPreview(st, sel, r, t)).filter(Boolean);
      spTargets.key = key; spTargets.list = list; spTargets.st = st;
      return list;
    }
    return o.special.centres && o.special.centres.length ? o.special.targets.concat(o.special.centres) : o.special.targets;   // Brief 041: Arc Hit's hex centres
  }
  /** Brief 041: a special preview's key on the sheet: its target unit's uid, or "@<hex>" for an Arc Hit centred on a hex
      (empty or a friend's: never the friend as a target). */
  const spKey = (p) => (p && p.centre && !p.target ? "@" + p.centre : p && p.target);
  /** Every choice the special row counts (enemy targets and hex centres), for "one choice: its sheet at once". */
  const spChoices = (o) => (o && o.special ? o.special.targets.concat(o.special.centres || []) : []);
  /** Breakaway: where the next tap can reach after the taps so far, the strike counted as one (the engine's
      breakawayReach); with the weave, after them in any order the next tap would allow. */
  function breakReach(st, sel, r) {
    if (st.rs.switches.breakawayWeave) return weaveMemo(st, sel, seqKey(r.seq) + "~", () => {
      const out = new Set(), last = r.seq[r.seq.length - 1], G = E.fieldOf(st);
      for (const o of weaveOrders(st, r.seq)) for (const h of E.breakawayReach(st, sel, o.map((i) => r.seq[i].hex))) {
        // an empty hex next to the last enemy tapped chooses the side it is hit from: only the orders that end on it
        if (last && last.uid && o[o.length - 1] !== r.seq.length - 1 && G.dist(h, last.hex) === 1 && !E.alive(st).some((u) => u.hex === h)) continue;
        out.add(h);
      }
      return [...out];
    });
    const s0 = r.strike && E.unitByUid(st, r.strike), taps = s0 ? r.taps.concat([s0.hex]) : r.taps;
    const key = st.actions.length + "|" + sel.uid + "|" + taps.join(".");
    if (breakReach.key !== key || breakReach.st !== st) { breakReach.key = key; breakReach.st = st; breakReach.list = E.breakawayReach(st, sel, taps); }
    return breakReach.list;
  }
  /** The preview for the special sheet's target. */
  const spPick = (st, sel, o, target) => spTargets(st, sel, o).find((x) => spKey(x) === target && !x.ring) || null;
  /** A tap on the field while Charge or Breakaway is armed (decision E). Charge: a lit end hex picks the ride (its
      targets light up), an unlit line gives its reason; a target picks the best ride to it if none is picked. Breakaway:
      an enemy becomes the strike and the strike before it is ridden over, or with the weave the ride is worked out again
      in whatever order hits them all; an empty hex is a waypoint; the engine refuses or allows each tap. Returns true when the tap was the ride's. */
  function rideTap(st, sel, o, hex, here) {
    const r = rideNow(), ui = App.ui;
    if (!r) return false;
    const open = (target) => { ui.sheet = target ? GGApp.specialSheet(target) : null; ui.ghost = null; GGApp.render(); if (target) revealAbove(sel.hex); return true; };
    if (r.kind === "charge") {
      if (here && here.team !== sel.team) {
        const p = spTargets(st, sel, o).find((x) => x.target === here.uid);
        if (p) { r.from = p.from; return open(here.uid); }
        if (r.from) { GGApp.reasonPill(`${UI.unitName(st, here)} isn't next to ${r.from}`); return true; }
        return false;
      }
      const rd = (o.special.rides || []).find((x) => x.from === hex);
      if (rd && (!here || here.uid === sel.uid)) {
        if (!rd.targets.length) { GGApp.reasonPill(rd.why || "No enemy to strike from there"); return true; }
        r.from = hex;
        return open(rd.targets.length === 1 ? rd.targets[0].target : null);
      }
      return false;
    }
    const weave = !!st.rs.switches.breakawayWeave;
    if (here && here.team !== sel.team) {
      if (weave) {
        if (r.strike === here.uid) return open(here.uid);
        const seq = r.seq.concat([{ hex: here.hex, uid: here.uid }]), tapped = r.seq.some((x) => x.hex === here.hex);
        // Brief 060: an enemy no order can hit yet is still taken, as a hit on the way (veiled, no sheet), when one more
        // enemy tapped would make a ride.
        if (tapped || !(weaveSolve(st, sel, seq) || weaveNext(st, sel, seq))) { GGApp.reasonPill(weaveWhy(st, sel, r.seq, here) || "Not a strike it can reach"); return true; }
        setRideSeq(r, seq);
        return open(r.strike);
      }
      const why = {}, p = breakPreview(st, sel, r, here, why);
      if (!p) { GGApp.reasonPill(why.text || "Not a strike it can reach"); return true; }
      if (r.strike !== here.uid) setRideSeq(r, r.seq.concat([{ hex: here.hex, uid: here.uid }]));   // the strike before it is now ridden over
      return open(here.uid);
    }
    if (!here) {
      // An empty hex comes after every tap before it (Laws 6.17: in order): a strike tapped before it is ridden over.
      const seq = r.seq.concat([{ hex, uid: null }]), taps = seq.map((x) => x.hex);
      const any = weave ? weaveNext(st, sel, seq) : E.alive(st).some((t) => t.team !== sel.team && !taps.includes(t.hex) && (() => { const pl = E.breakawayPlan(st, sel, taps, t); return !pl.why && !pl.removed; })());
      if (!any) { GGApp.reasonPill(`No strike after ${hex}`); return true; }
      setRideSeq(r, seq); return open(null);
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
    if (!r.taps.length && !r.strike) keyNote("breakaway", st.rs.switches.breakawayWeave ? "Breakaway: tap enemies to hit on the way, by riding over them or from the side; the last one is the strike; tap an empty hex to ride through it." : `Breakaway: tap enemies to ride over (Light or Heavy foot units, not next to a live spear), the last one is the strike; tap an empty hex to ride through it.`);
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

  Object.assign(GGApp, { rideNow, setRideSeq, spTargets, spKey, spChoices, spPick, breakReach, rideTap, rideMarks, spAction,
    attackSheet });
})();
