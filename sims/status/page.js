/* Status page (Brief 023; Status and Trends tabs redrawn in Brief 044, Approved UI v11): draws the board for the Editor
   from board.json, and runs the Refresh button.
   One file, used twice:
   - by board.js in Node, to draw the page once when the board is built (so it reads even before any script runs);
   - inlined into index.html, where the same code redraws the page when a newer board arrives.
   No libraries, no build step. Every piece of text from the repository is escaped before it is drawn.
   Everything shown is drawn from board.json (the verdicts and the targets included: trends.js works them out from
   sims/status/targets.json), never kept separately.
   The Refresh key (a GitHub token the Editor makes) lives only in this browser's local storage: never in the
   repository, this source, board.json or a log. */
(function (root) {
  "use strict";

  var REPO = "productofdefiance/Flagfall";
  var API = "https://api.github.com/repos/" + REPO;
  var PLAY = "https://productofdefiance.github.io/Flagfall/";
  var KEY_NAME = "flagfall-status-refresh-key";
  var POLL_MS = 10000, POLL_FOR_MS = 180000, AUTO_MS = 300000;
  var PHONE = 720;   // px: below this width the phone layout (frames 02 and 04)

  // ---------- drawing helpers ----------

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  var ICONS = {
    play: '<path d="M7 5l12 7-12 7z"/>',
    refresh: '<path d="M19 12a7 7 0 1 1-2.2-5.1"/><path d="M19 4.5V8h-3.5"/>',
    review: '<rect x="6" y="5" width="12" height="15" rx="2"/><path d="M9.5 5V3.5h5V5"/><path d="M9 11h6"/><path d="M9 15h4"/>',
    tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    ask: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.8a2.3 2.3 0 1 1 3.4 2c-.8.5-1.2 1-1.2 1.8"/><path d="M12 16.6v.2"/>',
    running: '<path d="M7 4h10"/><path d="M7 20h10"/><path d="M8 4c0 4.5 8 3.5 8 8s-8 3.5-8 8"/><path d="M16 4c0 4.5-8 3.5-8 8s8 3.5 8 8"/>',
    sync: '<path d="M19 11a7 7 0 0 0-12.3-4"/><path d="M6.5 3.5V7H10"/><path d="M5 13a7 7 0 0 0 12.3 4"/><path d="M17.5 20.5V17H14"/>',
    heads: '<path d="M12 4 21 19H3z"/><path d="M12 10v4"/><path d="M12 17v.2"/>',
    broken: '<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6"/><path d="M15 9l-6 6"/>',
    merged: '<circle cx="7" cy="6" r="2.2"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="12" r="2.2"/><path d="M7 8.2v7.6"/><path d="M7 10c0 2 4 2 7.8 2"/>',
    doc: '<path d="M7 4h7l4 4v12H7z"/><path d="M14 4v4h4"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>'
  };
  // Each mark: its pill class and icon. Never colour alone: every pill has an icon and a word, and a hidden full label.
  var MARKS = {
    review: { cls: "p-review", icon: "review", stroke: "#f8f9f5" },
    merge: { cls: "p-pass", icon: "tick" },
    pass: { cls: "p-pass", icon: "tick" },
    sync: { cls: "p-sync", icon: "sync" },
    hold: { cls: "p-heads", icon: "heads" },
    heads: { cls: "p-heads", icon: "heads" },
    stale: { cls: "p-heads", icon: "heads" },
    stuck: { cls: "p-heads", icon: "heads" },   // Brief 061: results waiting to merge
    broken: { cls: "p-broken", icon: "broken" },
    running: { cls: "p-running", icon: "running" },
    ask: { cls: "p-ask", icon: "ask" },
    merged: { cls: "p-merged", icon: "merged" },
    questions: { cls: "p-outline", icon: "doc" },
    // Brief 044: the indicator verdicts.
    in: { cls: "p-pass", icon: "tick" }, under: { cls: "p-pass", icon: "tick" },
    above: { cls: "p-heads", icon: "heads" }, below: { cls: "p-heads", icon: "heads" },
    over: { cls: "p-broken", icon: "broken" }
  };
  // The hidden full label each pill word carries for screen readers.
  var FULL = {
    "Review": "Review: a finished build waits for you",
    "Running": "Running: still going, nothing for you to do",
    "Needs an answer": "Needs an answer from you or a design chat",
    "Heads up": "Heads up: worth knowing, nothing to do yet",
    "Stale?": "Stale? This chat has been open a long time",
    "Pass": "Pass: every check passed",
    "Broken": "Broken: something failed",
    "Needs sync": "Needs sync: this build conflicts with main",
    "Ready to merge": "Ready to merge: a review said merge",
    "On hold": "On hold: a review said hold",
    "Being tested": "Being tested: nothing for you to do",
    "Open questions": "Open questions in the Dev Handover",
    "Merged": "Merged: done and on main"
  };
  function svg(name, stroke, size, width) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" class="i' + (size || 13) + '" fill="none" stroke="' + (stroke || "currentColor") +
      '" stroke-width="' + (width || 2.2) + '" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + "</svg>";
  }
  function pill(mark, word, full) {
    var m = MARKS[mark] || MARKS.running;
    return '<span class="pill ' + m.cls + '">' + svg(m.icon, m.stroke || "#1f2421") + '<span aria-hidden="true">' + esc(word) + '</span><span class="vh">' +
      esc(full || FULL[word] || word) + "</span></span>";
  }
  function vpill(v) { return v ? pill(v.state, v.word, v.full) : ""; }
  // The small verdict icon in a table cell (Results): tick, triangle or crossed circle, in its own colour.
  var VICON = { in: ["tick", "#2e7d4f"], under: ["tick", "#2e7d4f"], above: ["heads", "#8a6100"], below: ["heads", "#8a6100"], over: ["broken", "#a3201a"] };
  function vcell(text, state, full) {
    var ic = VICON[state];
    return '<span class="vc">' + (ic ? svg(ic[0], ic[1], 13, 2.4) : "") + esc(text) + (full ? '<span class="vh">, ' + esc(String(full).toLowerCase()) + "</span>" : "") + "</span>";
  }
  function chev(name) { return svg(name || "chevR", "#1f2421", 14); }
  function act(a) {
    if (!a) return "";
    return '<a class="act" href="' + esc(a.href) + '"' + (/^https?:/.test(a.href || "") ? ' target="_blank" rel="noopener"' : "") + ">" + esc(a.text) + chev() + "</a>";
  }
  function pct(x) { return x == null ? "–" : (Math.round(x * 1000) / 10).toFixed(1) + "%"; }
  /** Seconds from milliseconds: 0.73 s, 1.5 s; fixed: always two decimals (0.09 s). The same as trends.js secText. */
  function secText(ms, fixed) {
    if (ms == null || !isFinite(ms)) return "–";
    var s = ms / 1000;
    return (fixed || s < 1 ? s.toFixed(2) : s < 10 ? s.toFixed(1) : String(Math.round(s))) + " s";
  }
  /** Positions as short text: 386, 4,210, 19.3k, 1.93M. */
  function posText(x) {
    if (x == null) return "–";
    if (x < 10000) return Math.round(x).toLocaleString("en-US");
    if (x < 1e6) return (x / 1000).toPrecision(3) + "k";
    return (x / 1e6).toPrecision(3) + "M";
  }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function dayText(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? Number(m[3]) + " " + MON[Number(m[2]) - 1] : ""; }
  function brainName(b) { var m = /^brain\s*(\d+)$/i.exec(String(b || "").trim()); return m ? "Brain " + m[1] : (b || ""); }
  function card(cls, body, attrs) { return '<section class="card' + (cls ? " " + cls : "") + '"' + (attrs || "") + ">" + body + "</section>"; }
  function shead(title, note, id) {
    return '<div class="shead"><h2' + (id ? ' id="' + id + '"' : "") + ">" + esc(title) + "</h2>" + (note ? '<span class="note">' + esc(note) + "</span>" : "") + "</div>";
  }
  function grp(title) { return '<div class="grp"><div class="lab">' + esc(title) + "</div></div>"; }

  // ---------- Status tab (frames 01 and 02) ----------

  var BUILD_PILL = { broken: "Broken", sync: "Needs sync", hold: "On hold", merge: "Ready to merge", review: "Review", running: "Running" };
  var STATE_ORDER = ["broken", "sync", "hold", "merge", "review", "running"];

  /** The status line: On main, Nightly checks, Lab. */
  function renderStatusLine(d) {
    var m = d.main || {}, n = d.nightly || {}, q = d.queue;
    var rest = [m.build ? "Build " + m.build : null, m.rules ? "rule set " + m.rules : null, m.brainName || brainName(m.brain) || null].filter(Boolean).join(" · ");
    var onMain = '<div class="sitem"><div class="lab">On main</div><div class="sval"><span class="big">' + esc(m.game || "?") + "</span>" + (rest ? ' <span class="muted">· ' + esc(rest) + "</span>" : "") +
      (m.broken ? '<div class="sbroke">' + pill("broken", "Broken", "Broken: main is broken") + ' <span>' + esc(m.brokenReason || "Main is broken since " + m.broken + ".") + "</span></div>" : "") + "</div></div>";
    var np = n.state === "pass" ? pill("pass", "Pass", "Pass: every nightly check passed") : n.state === "fail" ? pill("broken", "Broken", "Broken: the nightly checks failed")
      : n.state === "running" ? pill("running", "Running") : n.state === "missed" ? pill("heads", "Heads up", "Heads up: the night checks didn't start tonight") : "";
    var night = '<div class="sitem"><div class="lab">Nightly checks</div><div class="sval"><span class="srow">' + np + '<span class="muted">' + esc(n.timeText || (n.state ? n.state : "No run found")) + "</span></span></div></div>";
    var lab = '<div class="sitem"><div class="lab">Lab</div><div class="sval">' + (q && q.mark === "heads" ? '<div class="srow">' + pill("heads", "Heads up", "Heads up: GitHub's queue is deep") + "</div>" : "") +
      "<div>" + esc(q ? String(q.text || "").replace(/^Queue:\s*(?=\d)/, "").replace(/^Queue:\s*/, "Queue ") : "Queue unknown") + "</div></div></div>";
    return card("sline", '<div class="sgrid3">' + onMain + night + lab + "</div>");
  }

  /** Brief 036 (F027-1): the lab key's expiry, from 30 days before the date. */
  function renderLabKey(d) {
    var k = d.labKey;
    if (!k) return "";
    return '<div class="qrow">' + pill(k.state === "expired" ? "broken" : "heads", k.state === "expired" ? "Lab key expired" : "Renew soon") + "<span>" + esc(k.text) + "</span></div>";
  }

  function needRow(r, last) {
    return '<div class="nrow' + (last ? " last" : "") + '" data-need="' + esc(r.kind) + '"><div class="np">' + pill(r.kind === "merge" ? "merge" : r.kind, r.pill) + "</div>" +
      '<div class="nt"><div class="ntt">' + esc(r.title) + '</div><div class="ntb">' + esc(r.body) + "</div></div>" +
      '<div class="na">' + act(r.action) + "</div></div>";
  }
  /** Needs you: what waits on the Editor, in order, and the Open questions row (always last, never counted). */
  function renderNeeds(d) {
    var nu = d.needsYou || { count: 0, rows: [], last: null };
    var rows = nu.rows || [];
    var h = '<div class="shead"><h2>Needs you · ' + esc(rows.length) + '</h2><span class="note">Clears as you act</span></div><div class="nlist">';
    if (!rows.length) h += '<div class="nrow nothing"><div class="nt"><div class="ntt">Nothing needs you.</div></div></div>';
    rows.forEach(function (r) { h += needRow(r, false); });
    if (nu.last) h += needRow(nu.last, true);
    return card("needs", h + "</div>");
  }

  function buildLine(b) {
    return ["Pull request #" + b.pr, b.draft ? "Draft" : null,
      b.checks === "pass" ? "checks pass" : b.checks === "fail" ? "checks failed" : b.checks === "running" ? "checks running" : "no checks yet",
      b.release === "fail" ? "release checks failed" : null,
      b.version ? "will be " + b.version : b.size === "none" ? "no version" : b.next ? "would be " + b.next + " if merged next" : null,
      b.waitsOn ? "waits on " + b.waitsOn.join(", ") : null,
      b.sync === "conflict" ? "conflicts with main" : null,
      b.review === "hold" ? "review: hold" : null,
      b.inNeeds ? "in Needs you" : null].filter(Boolean).join(" · ");
  }
  function renderBuilds(d) {
    var B = d.builds || {}, bl = B.building || [], wl = B.waiting || [], ml = B.merged || [];
    var h = '<div class="shead"><h2>Builds</h2></div>' + grp("Building · " + bl.length);
    if (!bl.length) h += '<div class="brow last"><div class="muted">Nothing building.</div></div>';
    bl.forEach(function (b, i) {
      h += '<div class="brow' + (i === bl.length - 1 ? " last" : "") + '" data-pr="' + esc(b.pr) + '"><div class="bhead"><span class="nm">' + esc(b.brief + " " + b.name) + "</span>" + pill(b.state, BUILD_PILL[b.state] || "Running") + "</div>" +
        '<div class="bsub">' + esc(buildLine(b)) + "</div>" +
        (b.inNeeds ? "" : '<a class="plink" href="' + esc(PLAY + "pr/" + Number(b.pr) + "/") + '">Play this build</a>') + "</div>";
    });
    var rl = wl.filter(function (w) { return w.ready; }), ww = wl.filter(function (w) { return !w.ready; });
    if (!rl.length && !ww.length) h += '<div class="bnone">Ready to start: none · Waiting on another build: none</div>';
    else {
      h += grp("Ready to start · " + rl.length);
      if (!rl.length) h += '<div class="mrow last"><span class="muted">None</span></div>';
      rl.forEach(function (w, i) { h += '<div class="mrow' + (i === rl.length - 1 ? " last" : "") + '"><span class="b">' + esc(w.brief + " " + w.name) + "</span></div>"; });
      h += grp("Waiting on another build · " + ww.length);
      if (!ww.length) h += '<div class="mrow last"><span class="muted">None</span></div>';
      ww.forEach(function (w, i) {
        h += '<div class="mrow' + (i === ww.length - 1 ? " last" : "") + '"><span class="b">' + esc(w.brief + " " + w.name) + '</span><span class="muted">' + esc(w.waitsOn ? "after " + w.waitsOn.join(", ") : "Waits on not stated") + "</span></div>";
      });
    }
    h += grp("Merged · last " + (B.mergedLimit || 3));
    if (!ml.length) h += '<div class="mrow last"><span class="muted">None</span></div>';
    ml.forEach(function (p, i) {
      h += '<div class="mrow' + (i === ml.length - 1 ? " last" : "") + '"><span><span class="b">' + esc(p.brief + " " + p.name) + "</span>" + (p.date ? ' <span class="muted">· ' + esc(p.date) + "</span>" : "") +
        '</span><span class="ver">' + esc(p.version || "No version") + "</span></div>";
    });
    return card("builds", h);
  }

  function renderResults(d) {
    var r = d.release, h = shead("Results", "Last 24 hours");
    if (!r) h += '<div class="empty">No release run yet.</div>';
    else {
      h += '<div class="rhead"><div><span class="b">Release run ' + esc(r.version) + '</span> <span class="muted">· ' + esc([r.dateText, r.gamesText].filter(Boolean).join(" · ")) + "</span></div>" +
        '<a class="act" href="#trends">Trends' + chev() + "</a></div>";
      h += '<div class="tw"><table class="kt"><thead><tr><th scope="col" class="k1">Key indicator</th>' + r.formats.map(function (f) { return '<th scope="col" class="num">' + esc(f) + "</th>"; }).join("") + "</tr></thead><tbody>";
      r.rows.forEach(function (row) {
        h += '<tr><th scope="row">' + esc(row.name) + "</th>" + row.cells.map(function (c) { return '<td class="num">' + vcell(c.text, c.state, c.full) + "</td>"; }).join("") + "</tr>";
      });
      h += "</tbody></table></div>";
    }
    var o = d.otherRuns || [];
    if (o.length) {
      h += grp("Other runs");
      o.forEach(function (x, i) {
        h += '<div class="orow' + (i === o.length - 1 ? " last" : "") + '"><div class="ohead"><span class="b">' + esc(x.title) + '</span><span class="muted nw">' + esc(x.dateText || "") + "</span></div>" +
          (x.line ? '<div class="ntb">' + esc(x.line) + "</div>" : "") + "</div>";
      });
    }
    return card("results", h);
  }

  var FLAG_MARK = { OPEN: ["heads", "Heads up"], TEST: ["running", "Being tested"] };
  function renderOpenFlags(d) {
    var fs = d.openFlags || [];
    var h = '<div class="shead"><h2>Open flags · ' + esc(fs.length) + '</h2><span class="note">Nothing needed from you · newest first</span></div><div class="flist">';
    if (!fs.length) h += '<div class="empty">No open flags.</div>';
    fs.forEach(function (f, i) {
      var m = FLAG_MARK[f.status] || FLAG_MARK.OPEN;
      h += '<a class="frow' + (i === fs.length - 1 ? " last" : "") + '" href="' + esc(f.href) + '" target="_blank" rel="noopener" data-flag="' + esc(f.name) + '"><span class="fnm">' + esc(f.name) + '</span><span class="fdt">' + esc(f.date) + "</span>" +
        '<span class="fpl">' + pill(m[0], m[1]) + '</span><span class="fis">' + esc(f.issue) + "</span>" + svg("chevR", "#5f6762", 16) + "</a>";
    });
    var more = d.openFlagsMore || 0;
    h += '</div><div class="foot">' + (more ? esc(more + " older open flag" + (more === 1 ? " is" : "s are") + " in FLAGS.md and flags/. ") : "") + "A flag closes itself when the pull request that rules on it goes through.</div>";
    return card("flags", h);
  }

  function renderChats(d, ui) {
    var c = d.chats || {}, op = c.open || [], cl = c.closed || [];
    var h = '<div class="shead"><h2 id="chats">Chats · ' + esc(op.length) + ' open</h2><span class="note">Design chats</span></div>';
    if (!op.length) h += '<div class="crow last"><span class="muted">No open chats.</span></div>';
    op.forEach(function (x, i) {
      h += '<div class="crow' + (i === op.length - 1 ? " last" : "") + '"><div class="bhead"><span class="cnm">' + esc(x.name) + "</span>" + (x.stale ? pill("stale", "Stale?") : "") + "</div>" +
        '<div class="bsub">' + esc([x.subject, x.opened ? "opened " + x.opened : null].filter(Boolean).join(" · ")) + "</div></div>";
    });
    if (cl.length) {
      var open = ui && ui.keep && ui.keep.closedChats;
      h += '<details class="closed" data-keep="closedChats"' + (open ? " open" : "") + '><summary class="cbtn">Closed chats · ' + esc(cl.length) + svg("chevD", "#1f2421", 14) + "</summary>";
      cl.forEach(function (x, i) {
        h += '<div class="crow' + (i === cl.length - 1 ? " last" : "") + '"><div class="bhead"><span class="cnm">' + esc(x.name) + '</span><span class="muted nw">' + esc(x.closed ? "closed " + x.closed : "closed") + "</span></div>" +
          (x.outcome ? '<div class="bsub">' + esc(x.outcome) + "</div>" : "") + "</div>";
      });
      h += "</details>";
    }
    return card("chats", h);
  }

  var KEY = [
    ["review", "Review", "A build is finished. Your move: ask a design chat for a review."],
    ["running", "Running", "A build or run is still going."],
    ["ask", "Needs an answer", "A flag is waiting on you or a design chat."],
    ["heads", "Heads up", "Worth knowing; nothing to do yet."],
    ["stale", "Stale?", "A chat has been open a long time; maybe it should end."],
    ["pass", "Pass", "Every check passed."],
    ["broken", "Broken", "Something failed: main, a build's checks or release checks, or the nightly run.", "broken"],
    ["sync", "Needs sync", "A build conflicts with main. Your move: type “sync” in its Code chat.", "sync"],
    ["merge", "Ready to merge", "A review said merge. Your move: do the hands-on check, then merge.", "merge"]
  ];
  /** Which of the optional marks the page shows: Broken, Needs sync and Ready to merge. */
  function shownMarks(d) {
    var s = {}, bl = (d.builds && d.builds.building) || [];
    bl.forEach(function (b) { s[b.state] = true; });
    if (d.main && d.main.broken) s.broken = true;
    if (d.nightly && d.nightly.state === "fail") s.broken = true;
    return s;
  }
  function renderKey(d) {
    var s = shownMarks(d);
    return card("key", '<h2 class="h18">Key</h2><div class="keyg">' + KEY.filter(function (k) { return !k[3] || s[k[3]]; }).map(function (k) {
      return '<div class="kitem">' + pill(k[0], k[1]) + '<span class="kt2">' + esc(k[2]) + "</span></div>";
    }).join("") + "</div>");
  }

  function renderSetup(ui) {
    var has = !!ui.hasKey;
    return '<section class="card" id="setup"><div class="shead"><h2>One-tap rebuild</h2><div class="note">' + (has ? "A key is saved on this device" : "Not set up on this device") + "</div></div>" +
      '<ol class="steps">' +
      '<li>On GitHub, open <a class="b" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">a new fine-grained token</a> (Settings → Developer settings → Fine-grained tokens → Generate new token).</li>' +
      "<li>Under Repository access pick <b>Only select repositories</b> and choose <b>Flagfall</b>. Under Permissions, set <b>Actions</b> to <b>Read and write</b>. Set Expiration to <b>90 days</b>. Leave everything else as it is, then tap Generate token.</li>" +
      "<li>Copy the token, paste it in the box below and tap Save.</li></ol>" +
      '<input id="keybox" type="password" autocomplete="off" spellcheck="false" placeholder="Paste the token here" aria-label="GitHub token">' +
      '<div class="srow2"><button type="button" class="sbtn" data-act="save">Save</button><button type="button" class="sbtn ghost" data-act="remove">Remove</button><button type="button" class="sbtn ghost" data-act="close">Close</button></div>' +
      (ui.setupNote ? '<div class="sub0" role="status">' + esc(ui.setupNote) + "</div>" : "") +
      '<div class="foot">The key stays on this device, in this browser only. It expires after 90 days (the expiry you set on GitHub); then make a new one the same way. It can only work the jobs that already exist in the repository (start, stop or re-run them); it can\'t change the game, the flags or any setting.</div></section>';
  }

  /** The Status tab. Desktop: status line, Needs you, then Builds and Chats beside Results, then Open flags and Key.
      Phone (one column, by CSS order): status line, Needs you, Results, Builds, Open flags, Chats, Key. */
  function renderStatus(d, ui) {
    return '<div class="sboard">' + renderStatusLine(d) + renderLabKey(d) + renderNeeds(d) +
      '<div class="cols2"><div class="colL">' + renderBuilds(d) + renderChats(d, ui) + '</div><div class="colR">' + renderResults(d) + "</div></div>" +
      renderOpenFlags(d) + renderKey(d) + "</div>";
  }

  // ---------- Trends tab (frames 03 and 04) ----------

  /** The tab switch: Status (the board) and Trends. The choice lives in the page's address (#trends). */
  function renderTabs(tab) {
    return '<nav class="tabs" aria-label="Page"><div class="tin">' +
      '<a href="#status" class="tab' + (tab === "trends" ? "" : " on") + '"' + (tab === "trends" ? "" : ' aria-current="page"') + ">Status</a>" +
      '<a href="#trends" class="tab' + (tab === "trends" ? " on" : "") + '"' + (tab === "trends" ? ' aria-current="page"' : "") + ">Trends</a></div></nav>";
  }
  // One colour, one dash and one dot shape per format (validated as a set on #f8f9f5): never colour alone.
  var LINES = {
    "5v5": { c: "#2f63a3", dash: "", dot: "circle" },
    "7v7": { c: "#c75400", dash: "6 3", dot: "square" },
    "9v9": { c: "#1b8a6b", dash: "2 3", dot: "triangle" },
    "13v13": { c: "#6b4fa0", dash: "8 3 2 3", dot: "diamond" }
  };
  var SPARE = [LINES["5v5"], LINES["7v7"], LINES["9v9"], LINES["13v13"]];
  function lineOf(t, f) { return LINES[f] || SPARE[Math.max(0, t.formats.indexOf(f)) % 4]; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function dot(shape, x, y, r, c, ring) {
    var st = ring ? ' stroke="#f8f9f5" stroke-width="2"' : "";
    if (shape === "square") return '<rect x="' + r1(x - r) + '" y="' + r1(y - r) + '" width="' + r1(2 * r) + '" height="' + r1(2 * r) + '" fill="' + c + '"' + st + "/>";
    if (shape === "triangle") { var k = r * 1.25; return '<path d="M' + r1(x) + " " + r1(y - k) + "L" + r1(x + k) + " " + r1(y + k * 0.8) + "L" + r1(x - k) + " " + r1(y + k * 0.8) + 'Z" fill="' + c + '"' + st + "/>"; }
    if (shape === "diamond") { var q = r * 1.3; return '<path d="M' + r1(x) + " " + r1(y - q) + "L" + r1(x + q) + " " + r1(y) + "L" + r1(x) + " " + r1(y + q) + "L" + r1(x - q) + " " + r1(y) + 'Z" fill="' + c + '"' + st + "/>"; }
    return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '" fill="' + c + '"' + st + "/>";
  }
  function swatch(t, f) {
    var L = lineOf(t, f);
    return '<svg aria-hidden="true" class="sw" width="26" height="12" viewBox="0 0 26 12"><line x1="1" y1="6" x2="25" y2="6" stroke="' + L.c + '" stroke-width="1.8"' + (L.dash ? ' stroke-dasharray="' + L.dash + '"' : "") + "/>" + dot(L.dot, 13, 6, 3.4, L.c) + "</svg>";
  }
  function xVersions(t) { return ((t && t.versions) || []).filter(function (p) { return !p.same; }); }
  function latestOf(t) { var xs = xVersions(t); for (var i = xs.length - 1; i >= 0; i--) if (xs[i].version === t.latest) return xs[i]; return xs[xs.length - 1] || null; }
  function targetsOf(t) { return t.targets || {}; }
  /** The y scale and ticks of each indicator's chart (Brief 044). */
  var SCALE = {
    stalls: { max: 0.7, ticks: [0, 0.2, 0.4, 0.6], label: function (v) { return Math.round(v * 100) + "%"; } },
    fairness: { max: 1, ticks: [0, 0.5, 1], label: function (v) { return Math.round(v * 100) + "%"; } },
    speed: { max: 12000, ticks: [0, 5000, 10000], label: function (v) { return Math.round(v / 1000) + " s"; } }
  };
  function indVal(p, f, k) { var o = p.ind && p.ind[f] && p.ind[f][k]; return o ? o.value : null; }
  function indText(k, v) { return k === "speed" ? secText(v) : pct(v); }
  /** The chart's geometry: desktop 700 × 300 with marker labels; phone 330 × 200 without them. */
  function geom(mode) {
    return mode === "phone" ? { W: 330, H: 200, L: 32, R: 46, T: 12, B: 176, labels: false } : { W: 700, H: 300, L: 40, R: 46, T: 30, B: 276, labels: true };
  }
  function xOf(g, n, i) { return n > 1 ? g.L + i * (g.W - g.L - g.R) / (n - 1) : (g.L + g.W - g.R) / 2; }

  /** One indicator's chart as SVG: zone band, target or ceiling, rule-set and brain markers, the latest column, one line
      per format, format names at the line ends, and the chosen column when sel is a version index. */
  function chartSvg(t, k, mode, sel) {
    var g = geom(mode), xs = xVersions(t), n = xs.length, sc = SCALE[k], spec = targetsOf(t)[k] || {};
    var Y = function (v) { return r1(g.B - (g.B - g.T) * Math.max(0, Math.min(sc.max, v)) / sc.max); };
    var X = function (i) { return r1(xOf(g, n, i)); };
    var step = n > 1 ? (g.W - g.L - g.R) / (n - 1) : (g.W - g.L - g.R);
    var s = '<svg class="ch ch-' + mode + '" viewBox="0 0 ' + g.W + " " + g.H + '" data-w="' + g.W + '" data-l="' + g.L + '" data-r="' + g.R + '" data-n="' + n + '" role="img" aria-label="' +
      esc((spec.name || k) + ", every version, " + t.formats.length + " formats") + '">';
    if (spec.zone) s += '<rect class="zone" x="' + g.L + '" y="' + Y(spec.zone[1]) + '" width="' + (g.W - g.L - g.R) + '" height="' + r1(Y(spec.zone[0]) - Y(spec.zone[1])) + '" fill="#d9ebde"/>';
    sc.ticks.forEach(function (v) {
      s += '<line x1="' + g.L + '" x2="' + (g.W - g.R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#dfe3dc"/><text x="' + (g.L - 5) + '" y="' + r1(Y(v) + 3.5) + '" text-anchor="end" class="ax">' + esc(sc.label(v)) + "</text>";
    });
    // Markers: a new rule set or brain. Desktop labels sit at the top in two staggered rows.
    var lastX = -999, row = 0;
    xs.forEach(function (p, i) {
      if (!i) return;
      var prev = xs[i - 1], lab = [p.rules !== prev.rules ? p.rules : null, p.brain !== prev.brain ? p.brain : null].filter(Boolean).join(" · ");
      if (!lab) return;
      s += '<line class="mk" x1="' + X(i) + '" x2="' + X(i) + '" y1="' + g.T + '" y2="' + g.B + '" stroke="#b8beb6" stroke-dasharray="2 3"/>';
      if (g.labels) { row = X(i) - lastX < 44 ? 1 - row : 0; lastX = X(i); s += '<text class="mkt" x="' + X(i) + '" y="' + (9 + row * 10) + '" text-anchor="middle">' + esc(lab) + "</text>"; }
    });
    if (n) s += '<rect class="latest" x="' + r1(X(n - 1) - 9) + '" y="' + (g.T - 2) + '" width="18" height="' + (g.B - g.T + 4) + '" rx="3" fill="#1f2421" fill-opacity="0.07"/>';
    if (sel != null && sel >= 0 && sel < n) s += '<rect class="selcol" x="' + r1(X(sel) - 9) + '" y="' + (g.T - 2) + '" width="18" height="' + (g.B - g.T + 4) + '" rx="3" fill="#1f2421" fill-opacity="0.1" stroke="#1f2421" stroke-width="1.5"/>';
    if (spec.target != null) s += '<line class="target" x1="' + g.L + '" x2="' + (g.W - g.R) + '" y1="' + Y(spec.target) + '" y2="' + Y(spec.target) + '" stroke="#1f2421" stroke-width="1.2" stroke-dasharray="5 4"/>';
    if (spec.ceiling_ms != null) s += '<line class="ceiling" x1="' + g.L + '" x2="' + (g.W - g.R) + '" y1="' + Y(spec.ceiling_ms) + '" y2="' + Y(spec.ceiling_ms) + '" stroke="#a3201a" stroke-width="1.4"/>';
    // One line per format; a gap where a version has no number.
    var ends = [];
    t.formats.forEach(function (f) {
      var L = lineOf(t, f), d = "", pen = false, last = null, dots = "";
      xs.forEach(function (p, i) {
        var v = p.formats[f] ? indVal(p, f, k) : null;
        if (v == null) { pen = false; return; }
        d += (pen ? " L" : (d ? " M" : "M")) + X(i) + " " + Y(v); pen = true;
        if (i < n - 1) dots += dot(L.dot, X(i), Y(v), 2.6, L.c);
        last = { i: i, y: Y(v) };
      });
      if (!d) return;
      s += '<path class="ln" data-format="' + esc(f) + '" d="' + d + '" fill="none" stroke="' + L.c + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"' + (L.dash ? ' stroke-dasharray="' + L.dash + '"' : "") + "/>" + dots;
      var lv = indVal(xs[n - 1], f, k);
      if (lv != null && xs[n - 1].formats[f]) s += dot(L.dot, X(n - 1), Y(lv), 5, L.c, true);
      ends.push({ f: f, y: last.y });
    });
    // Format names at the right end of their lines, at least 13 px apart.
    ends.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 13) ends[i].y = ends[i - 1].y + 13;
    var over = ends.length ? ends[ends.length - 1].y - (g.B + 4) : 0;
    if (over > 0) ends.forEach(function (e) { e.y -= over; });
    ends.forEach(function (e) { s += '<text class="fnl" x="' + (g.W - g.R + 10) + '" y="' + r1(e.y + 4) + '">' + esc(e.f) + "</text>"; });
    // The axis: first version and the latest (bold).
    s += '<line x1="' + g.L + '" x2="' + (g.W - g.R) + '" y1="' + g.B + '" y2="' + g.B + '" stroke="#b8beb6"/>';
    if (n) {
      s += '<text class="ax" x="' + g.L + '" y="' + (g.B + 19) + '">' + esc(xs[0].version) + "</text>";
      if (n > 1) s += '<text class="ax axl" x="' + X(n - 1) + '" y="' + (g.B + 19) + '" text-anchor="' + (mode === "phone" ? "end" : "middle") + '">' + esc(xs[n - 1].version) + "</text>";
    }
    // Hit areas: each version's full column (width and height), never a single dot.
    xs.forEach(function (p, i) { s += '<rect class="hit" data-i="' + i + '" x="' + r1(X(i) - step / 2) + '" y="0" width="' + r1(step) + '" height="' + g.H + '" fill="transparent"><title>' + esc(p.version) + "</title></rect>"; });
    return s + "</svg>";
  }

  /** The hover card for version index sel of an indicator's chart. */
  function hoverCard(t, k, sel) {
    var xs = xVersions(t), p = xs[sel];
    if (!p) return "";
    var g = geom("desktop"), xp = xOf(g, xs.length, sel) / g.W * 100;
    var side = xp > 50 ? "right:calc(" + r1(100 - xp) + "% + 16px)" : "left:calc(" + r1(xp) + "% + 16px)";
    var ch = [p.change && p.change.rules, p.change && p.change.brain].filter(Boolean).join(" · ");
    var rows = t.formats.filter(function (f) { return p.formats[f] && indVal(p, f, k) != null; })
      .sort(function (a, b) { return indVal(p, b, k) - indVal(p, a, k); });
    var games = t.formats.map(function (f) { return p.formats[f] ? p.formats[f].games : null; }).filter(function (x) { return x != null; });
    var gt = games.length && games.every(function (x) { return x === games[0]; }) ? games[0].toLocaleString("en-US") + " games per format" : games.reduce(function (a, b) { return a + b; }, 0).toLocaleString("en-US") + " games";
    var h = '<div class="hcard" style="' + side + '" data-version="' + esc(p.version) + '" role="status"><div class="hch"><span class="hcv">' + esc(p.version) + '</span><span class="muted">' +
      esc([dayText(p.date), p.rules ? "rule set " + p.rules : null, p.brain].filter(Boolean).join(" · ")) + "</span></div>" +
      (ch ? '<div class="hcn">New here: ' + esc(ch) + "</div>" : "") + '<div class="hcr">';
    rows.forEach(function (f) {
      var o = p.ind[f][k];
      h += '<div class="hrow">' + swatch(t, f) + '<span class="hf">' + esc(f) + '</span><span class="hv">' + esc(indText(k, o.value)) + "</span>" + vpill(o.verdict) + "</div>";
    });
    if (!rows.length) h += '<div class="muted">No number at this version.</div>';
    h += '</div><div class="hcf"><span class="muted">' + esc(gt) + "</span>" + (p.url ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">Open this run</a>' : "") + "</div>" +
      '<div class="hct"><span class="hd">Follows the pointer across versions.</span><span class="hp">Tap another version to move the card; tap the same one to close.</span></div></div>';
    return h;
  }
  /** What goes inside a chart's box: both drawings (desktop and phone; CSS shows one) and the card for sel. */
  function chartInner(t, k, sel) {
    return '<div class="cin">' + chartSvg(t, k, "desktop", sel) + chartSvg(t, k, "phone", sel) + (sel != null ? hoverCard(t, k, sel) : "") + "</div>";
  }
  /** The keyboard on a chart: arrows move the chosen column, Home and End jump, Esc closes. Returns the new choice. */
  function chartKey(sel, key, n) {
    if (!n) return null;
    if (key === "Escape" || key === "Esc") return null;
    if (key === "ArrowLeft") return sel == null ? n - 1 : Math.max(0, sel - 1);
    if (key === "ArrowRight") return sel == null ? n - 1 : Math.min(n - 1, sel + 1);
    if (key === "Home") return 0;
    if (key === "End") return n - 1;
    return sel;
  }

  function renderTrendTop(t) {
    var p = latestOf(t);
    var games = t.formats.map(function (f) { return p.formats[f] ? p.formats[f].games : null; }).filter(function (x) { return x != null; });
    var gt = games.length && games.every(function (x) { return x === games[0]; }) ? games[0].toLocaleString("en-US") + " bot games per format" : null;
    var runs = t.latestStretchRuns || 1;
    var key = '<div class="tkey">' +
      '<span class="tk"><svg aria-hidden="true" width="22" height="12"><rect width="22" height="12" fill="#d9ebde"/></svg>Good zone</span>' +
      '<span class="tk"><svg aria-hidden="true" width="22" height="12"><line x1="0" x2="22" y1="6" y2="6" stroke="#1f2421" stroke-width="1.2" stroke-dasharray="5 4"/></svg>Target</span>' +
      '<span class="tk"><svg aria-hidden="true" width="22" height="12"><line x1="0" x2="22" y1="6" y2="6" stroke="#a3201a" stroke-width="1.4"/></svg>Ceiling</span>' +
      '<span class="tk"><svg aria-hidden="true" width="14" height="14"><circle cx="7" cy="7" r="5" fill="#1f2421" stroke="#f8f9f5" stroke-width="2"/></svg>This version</span>' +
      '<span class="tk"><svg aria-hidden="true" width="10" height="14"><line x1="5" x2="5" y1="0" y2="14" stroke="#b8beb6" stroke-dasharray="2 3"/></svg>New rule set or brain</span></div>';
    return card("ttop", '<div class="ttrow"><div><h2>Latest · ' + esc(p.version) + '</h2><div class="muted tsub">' +
      esc([dayText(p.date), p.build ? "Build " + p.build : null, p.rules ? "rule set " + p.rules : null, p.brain, gt].filter(Boolean).join(" · ")) + "</div></div>" + key + "</div>" +
      '<p class="tnote">One dot per version, from its release run. A verdict judges the average of the versions on the same rule set and brain, so one lucky run doesn’t flip it; this stretch has ' +
      esc(runs) + " run" + (runs === 1 ? "" : "s") + " so far.</p>");
  }
  function pctRange(z) { return Math.round(z[0] * 100) + "–" + Math.round(z[1] * 100) + "%"; }
  function renderIndicator(t, k, ui) {
    var spec = targetsOf(t)[k] || {}, p = latestOf(t);
    var pairs = spec.zone ? [["Target", Math.round(spec.target * 100) + "%"], ["Good zone", pctRange(spec.zone)]]
      : [["Ceiling", Math.round(spec.ceiling_ms / 1000) + " s"], ["Median turn", "under " + Math.round(spec.median_ceiling_ms / 1000) + " s"]];
    var h = '<div class="ipanel"><h2>' + esc(spec.name || k) + '</h2><p class="iwhat">' + esc(spec.what || "") + '</p><div class="ipairs">' +
      pairs.map(function (x) { return '<div><div class="lab">' + esc(x[0]) + '</div><div class="ipv">' + esc(x[1]) + "</div></div>"; }).join("") + "</div>" +
      '<div class="ilatest"><div class="lab">' + esc(p.version) + '</div><div class="irows">';
    t.formats.forEach(function (f) {
      var o = p.ind && p.ind[f] && p.ind[f][k];
      if (!o || !p.formats[f]) return;
      h += '<div class="irow" data-format="' + esc(f) + '">' + swatch(t, f) + '<span class="if">' + esc(f) + '</span><div class="iv"><div class="ivn">' + esc(indText(k, o.value)) + "</div>" +
        (k === "speed" ? '<div class="ivm">median ' + esc(secText(o.median, true)) + "</div>" : "") + '</div><span class="ip">' + vpill(o.verdict) + "</span></div>";
    });
    h += "</div></div></div>";
    var sel = ui && ui.sel ? ui.sel[k] : null;
    h += '<div class="cwrap" data-ind="' + esc(k) + '" tabindex="0" role="group" aria-label="' + esc((spec.name || k) + " chart: point at a version, or use the arrow keys; Esc closes the card") + '">' +
      chartInner(t, k, sel == null ? null : sel) + "</div>";
    return card("icard", '<div class="irow2">' + h + "</div>", ' data-ind="' + esc(k) + '"');
  }

  /** Minor data points: plain tables for one version, picked in a select (the latest release version by default). */
  var MINOR = [
    { title: "How games end", rows: [
      ["tiebreak", "Tiebreak wins", "Won on flag damage at the turn limit", "pct"], ["draw", "Draws", "Level at the turn limit", "pct"],
      ["holder_ko", "Holder KO", "Won by beating the holder down on its flag", "pct"], ["pull_ko", "Pull KO", "Won by pulling an empty flag down", "pct"],
      ["tko", "TKO", "Won by removing every enemy unit", "pct"]] },
    { title: "How games play", rows: [
      ["pull", "Games with a pull", "At least one pull on an empty flag", "pct"], ["avg_turn", "Average turn", "Turn a game ends on, of the limit", "turn"],
      ["first_contact", "First contact", "Turn two enemy units first stand side by side", "one"]] },
    { title: "Flag holder (per side)", rows: [
      ["holder_left", "Left its flag", "Holder stepped off its flag at least once", "pct"], ["holder_lost_after", "Lost after leaving", "Of those sides, share that lost", "pct"],
      ["holder_fell_off", "Flag fell while it was off", "Of those sides, flag fell before it came back", "pct"]] },
    { title: "Bot turn", rows: [
      ["ms_p95", "95th percentile", "Seconds on the lab machine", "sec"], ["pos_median", "Positions, median", "Positions scored per turn (any machine)", "pos"],
      ["pos_p95", "Positions, 95th", "", "pos"], ["pos_worst", "Positions, slowest", "", "pos"]] }
  ];
  function minorVal(x, row) {
    var v = x ? x[row[0]] : null;
    if (v == null) return "–";
    if (row[3] === "pct") return esc(pct(v));
    if (row[3] === "turn") return esc((Math.round(v * 10) / 10).toFixed(1)) + (x.turn_cap ? '<span class="cap"> / ' + esc(x.turn_cap) + "</span>" : "");
    if (row[3] === "one") return esc((Math.round(v * 10) / 10).toFixed(1));
    if (row[3] === "sec") return esc(secText(v, true));
    return esc(posText(v));
  }
  function renderMinor(t, ui) {
    var xs = xVersions(t), want = ui && ui.minorV, p = null;
    for (var i = 0; i < xs.length; i++) if (xs[i].version === want) p = xs[i];
    p = p || latestOf(t);
    var latest = latestOf(t);
    var opts = xs.slice().reverse().map(function (q) {
      return '<option value="' + esc(q.version) + '"' + (q === p ? " selected" : "") + ">" + esc(q.version + (q === latest ? " · latest" : "")) + "</option>";
    }).join("");
    var h = '<div class="mhead"><div><h2>Minor data points</h2><p class="mnote">Context, no targets. Pick a version to see an older run.<span class="ph"> Tap a row for what it counts.</span></p></div>' +
      '<label class="vpick"><span class="vh">Version</span><select data-act="minor">' + opts + "</select>" + svg("chevD", "#1f2421", 14) + "</label></div>";
    var open = (ui && ui.minorOpen) || {};
    MINOR.forEach(function (gp) {
      h += '<div class="mgrp"><h3 class="mgt">' + esc(gp.title) + '</h3><div class="tw"><table class="mt"><thead><tr><th scope="col">Measure</th>' +
        t.formats.map(function (f) { return '<th scope="col" class="num">' + esc(f) + "</th>"; }).join("") + "</tr></thead><tbody>";
      gp.rows.forEach(function (row) {
        h += '<tr data-row="' + esc(row[0]) + '"' + (row[2] ? ' data-desc="1"' : "") + (open[row[0]] ? ' class="open"' : "") + '><th scope="row"><div class="mn2">' + esc(row[1]) + "</div>" +
          (row[2] ? '<div class="md">' + esc(row[2]) + "</div>" : "") + "</th>" +
          t.formats.map(function (f) { return '<td class="num">' + minorVal(p.formats[f], row) + "</td>"; }).join("") + "</tr>";
      });
      h += "</tbody></table></div></div>";
    });
    var since = t.since || {};
    h += '<div class="foot">Flag holder numbers start at ' + esc(since.holder_left || "a later version") + "; bot-turn spreads at " + esc(since.pos_median || "a later version") +
      "; a dash where a version has no number." + (p.url ? ' <a href="' + esc(p.url) + '" target="_blank" rel="noopener">Open this release run</a>' : "") + "</div>";
    return card("minor", h, ' id="minor"');
  }

  /** The Trends tab: the top strip, the three indicator cards and the minor data points. */
  function renderTrends(d, ui) {
    var t = d.trends;
    if (!t || !t.versions || !xVersions(t).length || !t.targets) {
      return card("", shead("Trends", "No release runs yet") + '<div class="empty">No release runs found in results/ yet.</div>');
    }
    return renderTrendTop(t) + ["stalls", "fairness", "speed"].map(function (k) { return renderIndicator(t, k, ui); }).join("") + renderMinor(t, ui);
  }

  /** The whole page body for a board (the board.json object). ui: { button, note, setupOpen, hasKey, setupNote, tab, sel,
      minorV, minorOpen, keep }. */
  function renderApp(d, ui) {
    ui = ui || {};
    var head = '<header class="top"><div class="hin"><div><h1>Flagfall status</h1><div class="upd">Updated ' + esc(d.updatedText || "") + "</div></div>" +
      '<div class="hr"><div class="btns"><a class="btn light" href="' + PLAY + '">' + svg("play", null, 16) + "Play latest build</a>" +
      '<button type="button" class="btn dark" data-act="refresh"' + (ui.button ? " disabled" : "") + ">" + svg("refresh", null, 16) + esc(ui.button || "Refresh") + "</button></div>" +
      '<div class="hlinks">' + (ui.note ? '<span role="status">' + esc(ui.note) + "</span> " : "") +
      '<a href="#setup" data-act="setup">' + (ui.hasKey ? "Refresh settings" : "Set up one-tap rebuild") + "</a></div></div></div></header>";
    if (ui.tab === "trends") return head + renderTabs("trends") + '<main class="mn">' + (ui.setupOpen ? renderSetup(ui) : "") + renderTrends(d, ui) + "</main>";
    return head + renderTabs("status") + '<main class="mn">' + (ui.setupOpen ? renderSetup(ui) : "") + renderStatus(d, ui) + "</main>";
  }

  var CSS = [
    "body{margin:0;background:#e9ece6}a{color:#1f2421}a:hover{color:#5f6762}",
    "#app{background:#e9ece6;color:#1f2421;font-family:'IBM Plex Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.45;min-height:100vh}",
    ".i13{width:13px;height:13px;flex:none;display:block}.i14{width:14px;height:14px;flex:none;display:block}.i16{width:16px;height:16px;flex:none;display:block}",
    ".vh{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
    ".top{background:#1f2421;color:#f8f9f5;padding:24px 16px 0}.hin{max-width:1080px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px 16px}",
    "h1{margin:0;font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:34px;line-height:1.1;letter-spacing:.06em;text-transform:uppercase}",
    ".upd{font-size:13px;color:#d5d9d2;margin-top:2px}.btns{display:flex;flex-wrap:wrap;gap:10px}",
    ".btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;box-sizing:border-box;padding:0 16px;border-radius:10px;font-family:inherit;font-weight:600;font-size:15px;text-decoration:none;border:1.5px solid #f8f9f5}",
    ".btn.light{background:#f8f9f5;color:#1f2421}.btn.dark{background:transparent;color:#f8f9f5;cursor:pointer}.btn.dark[disabled]{opacity:.8;cursor:progress}",
    ".hlinks{font-size:12px;color:#d5d9d2;margin-top:8px}.hlinks a{color:#d5d9d2}.hlinks a:hover{color:#f8f9f5}",
    ".tabs{background:#1f2421;padding:16px 16px 0}.tin{max-width:1080px;margin:0 auto;display:flex;gap:4px}",
    ".tab{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;color:#d5d9d2;text-decoration:none;font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:16px;letter-spacing:.08em;text-transform:uppercase;border-bottom:3px solid transparent}",
    ".tab:hover{color:#f8f9f5}.tab.on{color:#f8f9f5;border-bottom-color:#f8f9f5}.tab:focus-visible{outline:2px solid #f8f9f5;outline-offset:-4px}",
    ".mn{max-width:1080px;margin:0 auto;padding:16px 16px 40px;display:flex;flex-direction:column;gap:16px;box-sizing:content-box}",
    ".card{background:#f8f9f5;border:1px solid #b8beb6;border-radius:10px;padding:16px;min-width:0}",
    ".lab,.grp .lab,th,.mgt{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:12px;line-height:1.2;letter-spacing:.1em;text-transform:uppercase;color:#5f6762}",
    "h2{margin:0;font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:22px;line-height:1.1;letter-spacing:.04em;text-transform:uppercase;color:#1f2421}h2.h18{font-size:18px}",
    ".shead{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap}.note{font-size:13px;color:#5f6762}",
    ".muted{color:#5f6762}.b{font-weight:600}.nw{white-space:nowrap}.num{text-align:right}",
    ".pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px 3px 7px;border-radius:999px;color:#1f2421;font-size:12px;font-weight:600;white-space:nowrap;line-height:16px;border:1px solid;position:relative}",
    ".p-review{background:#1f2421;border-color:#1f2421;color:#f8f9f5}.p-pass{background:#cfe8da;border-color:#cfe8da}.p-sync{background:#e4dbf3;border-color:#e4dbf3}",
    ".p-heads{background:#f3dfa2;border-color:#f3dfa2}.p-broken{background:#f6cfc6;border-color:#f6cfc6}.p-running{background:#e3e6df;border-color:#e3e6df}",
    ".p-ask{background:#d6e3f2;border-color:#d6e3f2}.p-merged{background:#f8f9f5;border-color:#b8beb6}.p-outline{background:transparent;border-color:#b8beb6}",
    ".act{display:inline-flex;align-items:center;gap:4px;min-height:32px;color:#1f2421;font-weight:600;font-size:13px}",
    ".grp{margin-top:14px;padding-bottom:6px;border-bottom:1px solid #b8beb6}",
    ".qrow{background:#f8f9f5;border:1px solid #b8beb6;border-radius:10px;padding:10px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px}",
    ".empty{padding:10px 0 4px;font-size:14px;color:#5f6762}.foot{font-size:12px;color:#5f6762;padding-top:10px}",
    // Status tab
    ".sboard{display:flex;flex-direction:column;gap:16px}.cols2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.colL,.colR{display:flex;flex-direction:column;gap:16px;min-width:0}",
    ".sgrid3{display:grid;grid-template-columns:1.25fr 1fr 1.35fr;gap:24px;align-items:start}.sitem{min-width:0}.sval{margin-top:4px;font-size:14px;line-height:1.4}",
    ".big{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:24px;line-height:1.1}.srow{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px}.sbroke{margin-top:6px;font-size:13px}",
    ".card.needs{background:#fff;border:2px solid #1f2421;border-radius:12px;padding:16px 18px 6px}.nlist{margin-top:6px}",
    ".nrow{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid #dfe3dc;flex-wrap:wrap}.nrow.last,.nrow.nothing{border-bottom:0}.np{flex:0 0 auto;padding-top:1px}",
    ".nt{flex:1 1 240px;min-width:0}.ntt{font-weight:600;font-size:15px}.ntb{font-size:13px;color:#5f6762;margin-top:2px;line-height:1.45;overflow-wrap:anywhere}.na{flex:0 0 auto}",
    ".brow{padding:11px 0;border-bottom:1px solid #dfe3dc}.brow.last,.mrow.last,.crow.last,.orow.last,.frow.last{border-bottom:0}",
    ".bhead{display:flex;justify-content:space-between;align-items:center;gap:10px}.nm{font-weight:600;font-size:15px}.cnm{font-weight:600;font-size:14px}.bsub{font-size:13px;color:#5f6762;margin-top:2px}",
    ".plink{font-size:13px;color:#1f2421}.bnone{font-size:13px;color:#5f6762;padding:10px 0 0}",
    ".mrow{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #dfe3dc;font-size:14px}.ver{font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".crow{padding:10px 0;border-bottom:1px solid #dfe3dc}",
    ".closed summary{list-style:none}.closed summary::-webkit-details-marker{display:none}.closed[open] .cbtn svg{transform:rotate(180deg)}",
    ".cbtn{display:inline-flex;align-items:center;gap:6px;min-height:44px;box-sizing:border-box;margin-top:6px;padding:0 12px;border-radius:10px;border:1px solid #b8beb6;font-weight:600;font-size:13px;cursor:pointer}",
    ".rhead{margin-top:12px;display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}.rhead .muted{font-size:13px}",
    ".tw{overflow-x:auto;margin-top:6px}table{width:100%;border-collapse:collapse;font-size:14px}",
    ".kt th[scope=col]{text-align:right;padding:0 0 6px 4px;border-bottom:1px solid #b8beb6;width:18%}.kt th.k1{text-align:left;padding-left:0;width:28%}",
    ".kt th[scope=row]{text-align:left;font:600 14px 'IBM Plex Sans',system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#1f2421;padding:9px 4px 9px 0;border-bottom:1px solid #dfe3dc}",
    ".kt td{padding:9px 0 9px 4px;border-bottom:1px solid #dfe3dc;white-space:nowrap;font-variant-numeric:tabular-nums}.kt tr:last-child th,.kt tr:last-child td{border-bottom:0}",
    ".vc{display:inline-flex;align-items:center;gap:4px;justify-content:flex-end}",
    ".orow{padding:10px 0;border-bottom:1px solid #dfe3dc}.ohead{display:flex;justify-content:space-between;gap:10px;font-size:14px}.ohead .muted{font-size:13px}",
    ".flist{margin-top:6px}.frow{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #dfe3dc;color:#1f2421;text-decoration:none;flex-wrap:wrap}",
    ".frow:hover .fis{text-decoration:underline}.fnm{flex:0 0 auto;font-weight:700;font-size:14px;width:62px}.fdt{flex:0 0 auto;font-size:13px;color:#5f6762;width:52px}.fpl{flex:0 0 auto}",
    ".fis{flex:1 1 200px;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".keyg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 20px;margin-top:10px}.kitem{display:flex;flex-direction:column;gap:4px;align-items:flex-start}.kt2{font-size:12px;color:#5f6762;line-height:1.4}",
    ".steps{margin:12px 0;padding-left:20px;line-height:1.5}.steps li{margin-bottom:6px}.sub0{font-size:12px;color:#5f6762}",
    "#keybox{width:100%;box-sizing:border-box;min-height:44px;padding:0 12px;border:1px solid #b8beb6;border-radius:10px;font:inherit;background:#fff}",
    ".srow2{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0}.sbtn{min-height:44px;padding:0 16px;border-radius:10px;border:1.5px solid #1f2421;background:#1f2421;color:#f8f9f5;font:inherit;font-weight:600;cursor:pointer}.sbtn.ghost{background:transparent;color:#1f2421}",
    // Trends tab
    ".ttrow{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}.tsub{font-size:13px;margin-top:4px}",
    ".tkey{display:flex;flex-wrap:wrap;gap:6px 16px;max-width:520px}.tk{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#5f6762;white-space:nowrap}.tk svg{display:block}",
    ".tnote{margin:12px 0 0;font-size:13px;color:#5f6762;max-width:760px}",
    ".irow2{display:flex;gap:24px;align-items:flex-start}.ipanel{flex:0 0 300px;box-sizing:border-box;padding-right:24px;border-right:1px solid #dfe3dc}",
    ".iwhat{margin:6px 0 0;font-size:13px;line-height:1.45;color:#5f6762}.ipairs{display:flex;gap:24px;margin-top:12px}.ipv{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:22px;line-height:1.15;margin-top:2px}",
    ".ilatest{margin-top:14px}.irows{margin-top:6px}.irow{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid #dfe3dc}.sw{flex:none;display:block}",
    ".if{width:44px;font-weight:600;font-size:14px}.iv{width:96px;text-align:right;white-space:nowrap}.ivn{font-weight:600;font-size:15px;font-variant-numeric:tabular-nums}.ivm{font-size:12px;color:#5f6762}.ip{margin-left:auto}",
    ".cwrap{flex:1 1 auto;min-width:0;position:relative;border-radius:6px}.cwrap:focus-visible{outline:2px solid #1f2421;outline-offset:4px}.cin{position:relative}",
    ".ch{display:block;width:100%;height:auto;overflow:visible;font-family:'IBM Plex Sans',system-ui,sans-serif;touch-action:pan-y}.ch-phone{display:none}",
    ".ch .ax{font-size:10px;fill:#5f6762}.ch .axl{font-weight:700;fill:#1f2421}.ch .mkt{font-size:9px;font-weight:600;fill:#1f2421}.ch .fnl{font-size:12px;font-weight:600;fill:#1f2421}.ch .hit{cursor:pointer}",
    ".hcard{position:absolute;top:28px;width:276px;box-sizing:border-box;background:#fff;border:1.5px solid #1f2421;border-radius:10px;padding:10px 12px;box-shadow:0 6px 18px rgba(31,36,33,.18);z-index:2}",
    ".hch{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.hcv{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;font-size:18px}.hch .muted{font-size:12px}.hcn{font-size:12px;font-weight:600;margin-top:2px}",
    ".hcr{margin-top:6px}.hrow{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #dfe3dc}.hf{width:44px;font-weight:600;font-size:13px}.hv{flex:1;font-weight:600;font-size:14px;font-variant-numeric:tabular-nums}",
    ".hcf{display:flex;justify-content:space-between;gap:8px;align-items:baseline;border-top:1px solid #dfe3dc;padding-top:8px;margin-top:2px;font-size:12px}.hcf a{font-weight:600}",
    ".hct{font-size:12px;color:#5f6762;margin-top:6px}.hct .hp{display:none}",
    ".mhead{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}.mnote{margin:4px 0 0;font-size:13px;color:#5f6762}.mnote .ph{display:none}",
    ".vpick{position:relative;display:inline-flex;align-items:center}.vpick select{appearance:none;-webkit-appearance:none;min-height:44px;padding:0 38px 0 14px;border:1px solid #b8beb6;border-radius:10px;background:#fff;font:600 14px 'IBM Plex Sans',system-ui,sans-serif;color:#1f2421;cursor:pointer}.vpick svg{position:absolute;right:14px;pointer-events:none}",
    ".mgrp{margin-top:18px}.mgt{margin:0 0 4px;font-size:14px;color:#1f2421}",
    ".mt{table-layout:fixed}.mt th[scope=col]{width:12%}.mt th[scope=col]:first-child{width:52%}",
    ".mt th[scope=col]{padding:0 0 6px 4px;border-bottom:1px solid #b8beb6;text-align:right}.mt th[scope=col]:first-child{text-align:left;padding-left:0}",
    ".mt th[scope=row]{text-align:left;font:600 14px 'IBM Plex Sans',system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#1f2421;padding:8px 4px 8px 0;border-bottom:1px solid #dfe3dc;vertical-align:top}",
    ".mt .md{font-weight:400;font-size:12px;color:#5f6762;margin-top:1px}.mt td{padding:8px 0 8px 4px;border-bottom:1px solid #dfe3dc;vertical-align:top;white-space:nowrap;font-variant-numeric:tabular-nums}.mt tr:last-child th,.mt tr:last-child td{border-bottom:0}",
    // Phone (frames 02 and 04): one column, the Status cards in their phone order.
    "@media (max-width:" + PHONE + "px){",
    ".top{padding:16px 16px 0}h1{font-size:30px}.mn{padding:16px 12px 32px}.card{padding:14px}",
    ".sboard{gap:16px}.cols2,.colL,.colR{display:contents}",
    ".sline{order:1}.qrow{order:1}.needs{order:2}.results{order:3}.builds{order:4}.flags{order:5}.chats{order:6}.key{order:7}",
    ".sgrid3{grid-template-columns:1fr;gap:12px}.keyg{grid-template-columns:repeat(2,minmax(0,1fr))}",
    ".nt{flex-basis:100%}.na{flex-basis:100%}",
    ".kt{font-size:13px}.kt th.k1{width:auto}.kt th[scope=col]{width:auto}.vc{gap:2px}",
    ".fis{flex-basis:calc(100% - 30px)}",
    ".irow2{flex-direction:column;gap:16px}.ipanel{flex:none;width:100%;padding-right:0;border-right:0}.cwrap{width:100%}",
    ".ch-desktop{display:none}.ch-phone{display:block}",
    ".hcard{position:static;width:auto;margin-top:12px;box-shadow:none}.hct .hd{display:none}.hct .hp{display:inline}",
    ".mt{font-size:13px}.mt th[scope=col]{width:16.5%}.mt th[scope=col]:first-child{width:34%}.mt th[scope=row]{overflow-wrap:anywhere}.mt .md{display:none}.mt tr.open .md{display:block}.mt tr[data-desc]{cursor:pointer}.mt .cap{display:none}.mnote .ph{display:inline}",
    "}"
  ].join("\n");

  // ---------- reading and rebuilding (no screen code here: the browser part passes callbacks) ----------

  function getKey(storage) { try { return (storage && storage.getItem(KEY_NAME)) || ""; } catch (e) { return ""; } }
  function setKey(storage, v) { try { if (v) storage.setItem(KEY_NAME, v); else storage.removeItem(KEY_NAME); return true; } catch (e) { return false; } }

  /** The newest board: the status branch through GitHub's API first (fresh), then the published copy. null if neither. */
  function readBoard(fetchFn, key, now) {
    var h = { Accept: "application/vnd.github.raw+json" };
    if (key) h.Authorization = "Bearer " + key;
    var t = (now ? now() : Date.now());
    function json(r) { if (!r || !r.ok) throw new Error("bad"); return r.json(); }
    function pages() {
      return fetchFn("board.json?t=" + t, { cache: "no-store" }).then(json).catch(function () { return null; });
    }
    return fetchFn(API + "/contents/board.json?ref=status&t=" + t, { headers: h, cache: "no-store" }).then(json)
      .then(function (j) { return j && j.updated ? j : pages(); })
      .catch(pages);
  }
  /** Start the status board workflow on main. Resolves { ok, status }. */
  function dispatch(fetchFn, key) {
    return fetchFn(API + "/actions/workflows/status-board.yml/dispatches", {
      method: "POST",
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ ref: "main" })
    }).then(function (r) { return { ok: r.status === 204 || r.ok, status: r.status }; }, function () { return { ok: false, status: 0 }; });
  }
  function newer(j, shown) { return !!(j && j.updated && (!shown || String(j.updated) > String(shown))); }

  /** One tap on Refresh. env: { fetch, storage, shown() → the board's updated time on screen, onBoard(j), onButton(text|null),
      onNote(text), wait(ms) → Promise, now() → ms }. Resolves "read" | "rebuilt" | "timeout" | "badkey". */
  function refresh(env) {
    var key = getKey(env.storage);
    var wait = env.wait || function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var now = env.now || Date.now;
    function reread() {
      return readBoard(env.fetch, key, now).then(function (j) { if (newer(j, env.shown())) env.onBoard(j); });
    }
    if (!key) {
      env.onButton("Refreshing…"); env.onNote("");
      return reread().then(function () { env.onButton(null); return "read"; });
    }
    env.onButton("Rebuilding…"); env.onNote("");
    var before = env.shown();
    return dispatch(env.fetch, key).then(function (r) {
      if (!r.ok) {
        var bad = r.status === 401 || r.status === 403 || r.status === 404;
        key = "";  // fall back to re-reading without the key
        return reread().then(function () {
          env.onButton(null);
          env.onNote(bad ? "That key didn't work (wrong or expired). Showing the latest published board." : "Couldn't start a rebuild. Showing the latest published board.");
          return "badkey";
        });
      }
      var start = now();
      function poll() {
        return wait(POLL_MS).then(function () { return readBoard(env.fetch, key, now); }).then(function (j) {
          if (newer(j, before) && newer(j, env.shown())) { env.onBoard(j); env.onButton(null); return "rebuilt"; }
          if (now() - start >= POLL_FOR_MS) { env.onButton(null); env.onNote("Still building. Try again in a minute."); return "timeout"; }
          return poll();
        });
      }
      return poll();
    });
  }

  // ---------- the browser part ----------

  function boot() {
    var app = document.getElementById("app");
    var dataEl = document.getElementById("board-data");
    var data;
    try { data = JSON.parse(dataEl.textContent); } catch (e) { return; }
    var storage = null;
    try { storage = window.localStorage; } catch (e) { storage = null; }
    // Brief 037: the tab comes from the page's address, so a link to #trends opens the Trends tab.
    function tabOf() { return String(window.location.hash || "") === "#trends" ? "trends" : "status"; }
    var ui = { button: null, note: "", setupOpen: false, setupNote: "", hasKey: !!getKey(storage), keep: {}, tab: tabOf(), sel: {}, minorV: null, minorOpen: {} };
    window.addEventListener("hashchange", function () {
      var t = tabOf();
      if (t !== ui.tab) { ui.tab = t; draw(); if (window.scrollTo) window.scrollTo(0, 0); }
      else if (String(window.location.hash) === "#chats") { var c = document.getElementById("chats"); if (c && c.scrollIntoView) c.scrollIntoView(); }
    });
    // Remember which folding parts are open (Closed chats), so a redraw (a newer board, every 5 minutes) doesn't close them.
    document.addEventListener("toggle", function (ev) {
      var el = ev.target;
      if (el && el.getAttribute && el.getAttribute("data-keep")) ui.keep[el.getAttribute("data-keep")] = el.open;
    }, true);
    // Brief 044: the indicator charts. The pointer picks the nearest version column (the whole column is the hit
    // area); on a phone a tap picks it and a tap on the same column closes the card. Only the chart's box is redrawn,
    // so keyboard focus stays on it.
    function phone() { return !!(window.matchMedia && window.matchMedia("(max-width: " + PHONE + "px)").matches); }
    function setSel(wrap, k, i) {
      if (ui.sel[k] === i) return;
      ui.sel[k] = i;
      wrap.innerHTML = chartInner(data.trends, k, i);
    }
    function colAt(wrap, ev) {
      var sv = null, list = wrap.querySelectorAll("svg.ch");
      for (var j = 0; j < list.length; j++) { var r0 = list[j].getBoundingClientRect(); if (r0.width > 0) { sv = list[j]; break; } }
      if (!sv) return null;
      var r = sv.getBoundingClientRect(), W = Number(sv.getAttribute("data-w")), L = Number(sv.getAttribute("data-l")), R = Number(sv.getAttribute("data-r")), n = Number(sv.getAttribute("data-n"));
      if (!n || ev.clientY < r.top || ev.clientY > r.bottom) return null;
      var x = (ev.clientX - r.left) / r.width * W, step = n > 1 ? (W - L - R) / (n - 1) : 1;
      return Math.max(0, Math.min(n - 1, Math.round((x - L) / step)));
    }
    function wrapOf(ev) { var w = ev.target && ev.target.closest ? ev.target.closest(".cwrap") : null; return w && data.trends ? w : null; }
    document.addEventListener("pointermove", function (ev) {
      if (ev.pointerType === "touch" || phone()) return;
      var w = wrapOf(ev);
      if (!w || (ev.target.closest && ev.target.closest(".hcard"))) return;
      var i = colAt(w, ev);
      if (i != null) setSel(w, w.getAttribute("data-ind"), i);
    });
    document.addEventListener("pointerout", function (ev) {
      if (ev.pointerType === "touch" || phone()) return;
      var w = wrapOf(ev);
      if (w && !(ev.relatedTarget && w.contains(ev.relatedTarget))) setSel(w, w.getAttribute("data-ind"), null);
    });
    document.addEventListener("keydown", function (ev) {
      var w = ev.target && ev.target.classList && ev.target.classList.contains("cwrap") ? ev.target : null;
      if (!w || !data.trends) return;
      var k = w.getAttribute("data-ind"), n = xVersions(data.trends).length, cur = ui.sel[k] == null ? null : ui.sel[k];
      var next = chartKey(cur, ev.key, n);
      if (next !== cur || ev.key === "Escape") { ev.preventDefault(); setSel(w, k, next); }
    });
    document.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t && t.getAttribute && t.getAttribute("data-act") === "minor") {
        ui.minorV = t.value;
        var box = document.getElementById("minor");
        if (box && data.trends) { box.outerHTML = renderMinor(data.trends, ui); var s = document.querySelector("#minor select"); if (s) s.focus(); }
      }
    });
    var lastRead = Date.now(), busy = false;
    function draw() {
      var box = document.getElementById("keybox"), typed = box ? box.value : "";
      app.innerHTML = renderApp(data, ui);
      var nb = document.getElementById("keybox");
      if (nb && typed) nb.value = typed;
    }
    function show(j) { data = j; draw(); }
    function shown() { return data.updated; }
    document.addEventListener("click", function (ev) {
      // A tap on a phone chart picks a version; a tap on the same one closes the card.
      var w = wrapOf(ev);
      if (w && phone() && !(ev.target.closest && ev.target.closest(".hcard"))) {
        var k = w.getAttribute("data-ind"), i = colAt(w, ev);
        if (i != null) setSel(w, k, ui.sel[k] === i ? null : i);
        return;
      }
      // A tap on a minor data row on a phone shows what it counts.
      var tr = ev.target && ev.target.closest ? ev.target.closest("tr[data-desc]") : null;
      if (tr && phone()) { var key = tr.getAttribute("data-row"); ui.minorOpen[key] = !ui.minorOpen[key]; tr.className = ui.minorOpen[key] ? "open" : ""; return; }
      var t = ev.target && ev.target.closest ? ev.target.closest("[data-act]") : null;
      if (!t) return;
      var act = t.getAttribute("data-act");
      if (act === "refresh") {
        if (busy) return;
        busy = true;
        refresh({ fetch: window.fetch.bind(window), storage: storage, shown: shown, onBoard: show,
          onButton: function (b) { ui.button = b; draw(); }, onNote: function (n) { ui.note = n; draw(); } })
          .then(function () { busy = false; lastRead = Date.now(); }, function () { busy = false; ui.button = null; draw(); });
      } else if (act === "setup") {
        ev.preventDefault(); ui.setupOpen = !ui.setupOpen; ui.setupNote = ""; draw();
        if (ui.setupOpen) window.scrollTo(0, 0);
      } else if (act === "close") { ui.setupOpen = false; draw(); }
      else if (act === "save") {
        var v = (document.getElementById("keybox").value || "").trim();
        if (!v) { ui.setupNote = "Paste the token first."; draw(); return; }
        ui.setupNote = setKey(storage, v) ? "Saved. Refresh now rebuilds the board." : "This browser won't keep it (private mode?).";
        document.getElementById("keybox").value = "";
        ui.hasKey = !!getKey(storage); draw();
      } else if (act === "remove") {
        setKey(storage, ""); ui.hasKey = false; ui.setupNote = "Removed from this device."; draw();
      }
    });
    function auto() {
      if (busy || document.visibilityState !== "visible") return;
      lastRead = Date.now();
      readBoard(window.fetch.bind(window), getKey(storage)).then(function (j) { if (newer(j, shown())) show(j); });
    }
    setInterval(auto, AUTO_MS);
    document.addEventListener("visibilitychange", function () { if (Date.now() - lastRead >= AUTO_MS) auto(); });
    draw();
  }

  var api = { renderApp: renderApp, renderTrends: renderTrends, renderStatus: renderStatus, renderMinor: renderMinor, chartSvg: chartSvg, chartInner: chartInner, hoverCard: hoverCard, chartKey: chartKey,
    xVersions: xVersions, secText: secText, renderTabs: renderTabs, PHONE: PHONE, refresh: refresh, readBoard: readBoard, dispatch: dispatch, newer: newer, getKey: getKey, setKey: setKey,
    esc: esc, CSS: CSS, KEY_NAME: KEY_NAME, API: API, STATE_ORDER: STATE_ORDER, POLL_MS: POLL_MS, POLL_FOR_MS: POLL_FOR_MS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else {
    root.FlagfallStatus = api;
    if (typeof document !== "undefined" && document.getElementById) boot();
  }
})(this);
