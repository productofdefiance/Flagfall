#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for the status board (Brief 021) and its page (Brief 023, test_page.js), on fixture data, no network. Run: node sims/status/test_board.js */
"use strict";
const B = require("./board.js");

let fails = 0;
const check = (name, ok, extra) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "\n      " + extra}`); if (!ok) fails++; };

const NOW = "2026-11-20T08:40:00Z"; // 3:40 am ET
const facts = {
  now: NOW,
  main: { game: "v3.09.01", build: 13, rules: "v3.6", brain: "Brain 5" },
  nightly: { conclusion: "pass", time: "2026-11-20T08:07:00Z" },
  results: [
    { id: "2026-11-20_study_a", date: "2026-11-20", version: "v3.09.01", kind: "study", answer: "5v5: mirror, 57.0% ended on the turn limit" },
    { id: "2026-11-19_release_r", date: "2026-11-19", version: "v3.09.01", kind: "release", answer: "5v5 57.0% on the turn limit, 7v7 43.7%" },
    { id: "2026-11-17_screen_old", date: "2026-11-17", version: "v3.05.00", kind: "screen", answer: "OLD RESULT, more than a day old" },
    { id: "2026-11-20_study_a", date: "2026-11-20", version: "v3.09.01", kind: "study", answer: "5v5: mirror, 57.0% ended on the turn limit" }
  ],
  flags: [
    { name: "F10", date: "16 Nov", status: "OPEN", issue: "5v5 stalls", fromPr: false },
    { name: "F12", date: "16 Nov", status: "TEST", issue: "First mover", fromPr: false },
    { name: "F20", date: "17 Nov", status: "CLOSED", issue: "closed one", fromPr: false },
    { name: "F39", date: "20 Nov", status: "OPEN", issue: "main's copy of F39", fromPr: false },
    { name: "F39", date: "20 Nov", status: "ASK", issue: "the pull request's copy of F39", fromPr: true, pr: 31, added: false },
    { name: "F019-2", date: "20 Nov", status: "ASK", issue: "a new-style flag from brief 019", fromPr: true, pr: 33, added: true },
    { name: "F019-1", date: "20 Nov", status: "TEST", issue: "another from brief 019", fromPr: true, pr: 33, added: true },
    { name: "F36", date: "19 Nov", status: "DECIDE", issue: "waiting on the Editor", fromPr: false }
  ],
  briefs: [
    { num: "011", slug: "011-special-attacks", waitsOn: [], size: "YY" },
    { num: "014", slug: "014-fields", waitsOn: ["011"], size: "YY" },
    { num: "016", slug: "016-stall-logging", waitsOn: [], size: "ZZ" },
    { num: "017", slug: "017-move-preview", waitsOn: ["016"], size: "YY" },
    { num: "018", slug: "018-turn-cue-zoom", waitsOn: null, size: "YY" },
    { num: "020", slug: "020-victory-values", waitsOn: ["011", "019"], size: "YY" }
  ],
  prs: [
    { number: 31, title: "011 Rules · Special attacks (YY)", state: "open", draft: true, brief: "011", checks: "pass", review: "merge", game: "v3.09.01", size: "YY" },
    { number: 33, title: "019 Bot · Brain 7 (YY)", state: "open", draft: false, brief: "019", checks: "running", review: null, size: "YY", waits: ["016", "018"] },
    { number: 28, title: "v3.09.01 · 016 Lab · Stall logging", state: "merged", mergedAt: "2026-11-19T07:22:24Z", brief: "016" }
  ],
  chats: [
    { file: "2026-11-16-1000-old.md", name: "FF Rules v3.06.00 -", subject: "old rules chat", opened: "2026-11-16 10:00 ET", status: "open", lastChange: "2026-11-16T15:00:00Z" },
    { file: "2026-11-20-0100-bot.md", name: "FF Bot v3.09.01 -", subject: "Brain 7 review", opened: "2026-11-20 01:00 ET", status: "open", lastChange: "2026-11-20T06:00:00Z" },
    { file: "2026-11-18-0900-specials.md", name: "FF Specials", finalName: "FF Specials v3.09.00", subject: "specials", status: "closed", closed: "2026-11-19 20:00 ET", outcome: "brief 011 written", lastChange: "2026-11-20T01:00:00Z" }
  ]
};

const b = B.buildBoard(facts);
const sec = (t) => b.sections.find((s) => s.title.startsWith(t)).lines.map((l) => l.text);
const builds = sec("BUILDS");
const after = (head) => { const i = builds.indexOf(head); const out = []; for (let j = i + 1; j < builds.length && !/^(Building|Ready to start|Waiting|Merged)/.test(builds[j]); j++) out.push(builds[j]); return out; };

console.log(b.text);
check("header is in US Eastern time", b.header === "STATUS · updated 20 Nov 2026, 3:40 am ET", b.header);
check("sections in order: NEEDS YOU first (Brief 044)", b.sections.map((s) => s.title.split(" ")[0]).join(",") === "NEEDS,VERSION,RESULTS,FLAGS,BUILDS,CHATS", b.sections.map((s) => s.title).join(","));
check("VERSION shows main", sec("VERSION")[0] === "On main: v3.09.01 · Build 13 · Rules v3.6 · Brain 5", sec("VERSION")[0]);
// Brief 031: no number in a pull request; the board says what it would be if merged next, and what it waits on.
check("VERSION Building: the size, what it would be if merged next, and waits on", sec("VERSION")[1] === "Building: 011 → YY · would be v3.10.00 if merged next; 019 → YY · would be v3.10.00 if merged next · waits on 016, 018", sec("VERSION")[1]);
check("a brief whose Waits on are all merged is Ready to start", after("Ready to start").includes("017 Move preview"), after("Ready to start").join(" | "));
check("a brief waiting on an unmerged brief is Waiting and names it", after("Waiting").includes("014 Fields ← 011") && after("Waiting").includes("020 Victory values ← 011, 019"), after("Waiting").join(" | "));
check("a missing Waits on row reads 'not stated'", after("Waiting").includes("018 Turn cue zoom ← not stated"), after("Waiting").join(" | "));
check("a Draft pull request is Building", after("Building").some((l) => l.startsWith("011 Special attacks · PR #31 · Draft · checks pass · reviewed: merge")), after("Building").join(" | "));
check("no review label reads 'not reviewed'; a pull request failing waits-on says what it waits on", after("Building").some((l) => l === "019 Brain 7 · PR #33 · Ready · checks running · not reviewed · waits on 016, 018"), after("Building").join(" | "));
check("a building brief is not also Ready or Waiting", !after("Ready to start").concat(after("Waiting")).some((l) => l.startsWith("011")));
check("Merged shows version and date", after("Merged (last 3)")[0] === "016 Stall logging · v3.09.01 · 19 Nov", after("Merged (last 3)").join(" | "));

const flags = sec("FLAGS");
const names = flags.map((l) => l.replace(/^[! ]\s/, "").split(" · ")[0]);
check("flags sort newest first (then by name)", names.join(",") === "F39,F019-2,F019-1,F36,F12,F10", names.join(","));
check("ASK and DECIDE rows carry !", flags.filter((l) => l.startsWith("! ")).length === 3 && flags.find((l) => l.includes("F019-2")).startsWith("! ") && flags.find((l) => l.includes("F36")).startsWith("! "));
check("TEST and OPEN rows carry no !", flags.find((l) => l.includes("F019-1")).startsWith("  ") && flags.find((l) => l.includes("F10")).startsWith("  "));
check("a flag on main and in a pull request appears once, the pull request's copy", flags.filter((l) => / F39 /.test(l + " ")).length === 1 && flags.some((l) => l.includes("the pull request's copy of F39")), flags.join(" | "));
check("closed flags are left out", !flags.some((l) => l.includes("F20")));

const res = sec("RESULTS");
check("nightly checks line", res[0] === "Nightly checks: pass (20 Nov, 3:07 am ET)", res[0]);
check("results older than 24 hours are left out", !res.some((l) => l.includes("OLD RESULT")), res.join(" | "));
check("a result seen twice is listed once, newest first", res.filter((l) => l.startsWith("study")).length === 1 && res[1].startsWith("study v3.09.01") && res[2].startsWith("release v3.09.01"), res.join(" | "));

const chats = sec("CHATS");
check("an open chat file untouched for 3 days reads stale?", chats.includes("FF Rules v3.06.00 - · old rules chat · opened 16 Nov stale?"), chats.join(" | "));
check("a fresh open chat is not stale", chats.includes("FF Bot v3.09.01 - · Brain 7 review · opened 20 Nov"), chats.join(" | "));
check("open chats oldest first", chats.indexOf("FF Rules v3.06.00 - · old rules chat · opened 16 Nov stale?") < chats.indexOf("FF Bot v3.09.01 - · Brain 7 review · opened 20 Nov"));
check("closed chat shows final name, date and outcome", chats.includes("FF Specials v3.09.00 · closed 19 Nov · brief 011 written"), chats.join(" | "));

const bytes = Buffer.byteLength(b.text);
check(`BOARD.md for the fixture is under 4 KB (${bytes} bytes)`, bytes < 4096);

// A clash: an old-style number a pull request added that main has given to another flag shows both.
const clash = B.buildBoard(Object.assign({}, facts, { flags: [
  { name: "F38", date: "20 Nov", status: "ASK", issue: "main's F38", fromPr: false },
  { name: "F38", date: "20 Nov", status: "ASK", issue: "another build's F38", fromPr: true, pr: 33, added: true }
] }));
const cf = clash.sections.find((s) => s.title.startsWith("FLAGS")).lines.map((l) => l.text);
check("a clashing old-style number shows both rows, the pull request's marked", cf.length === 2 && cf.some((l) => l.includes("F38 (PR #33)")), cf.join(" | "));

// Empty sections say none.
const empty = B.buildBoard({ now: NOW, main: { game: "v3.09.01", build: 13 } });
check("empty sections say none", /Building: none/.test(empty.text) && /FLAGS \(open, newest first\)\n {2}none/.test(empty.text) && /Open\n {4}none/.test(empty.text), empty.text);

// A huge board is shortened to stay under the limit.
const many = Object.assign({}, facts, {
  flags: Array.from({ length: 30 }, (_, i) => ({ name: `F${100 + i}`, date: "20 Nov", status: "ASK", issue: "x ".repeat(200), fromPr: false })),
  results: Array.from({ length: 30 }, (_, i) => ({ id: `2026-11-20_r${i}`, date: "2026-11-20", version: "v3.09.01", kind: "screen", answer: "y ".repeat(200) }))
});
const mb = B.buildBoard(many);
check(`a full board still fits in 4 KB (${Buffer.byteLength(mb.text)} bytes)`, Buffer.byteLength(mb.text) < 4096);
const mbl = mb.sections.map((x) => x.lines.map((l) => l.text).join("\n")).join("\n");
check("limits: at most 12 flags and 8 results, then a count", /\+18 older in FLAGS\.md/.test(mbl) && /\+22 more in results\/INDEX\.md/.test(mbl));

// Parsers.
const br = B.parseBrief("# Brief 020 — X\n\n| | |\n|---|---|\n| Game version | Next free **YY** at merge |\n| Waits on | 011, 019 |\n| Order | after |\n");
check("parseBrief reads Waits on and the size", JSON.stringify(br.waitsOn) === '["011","019"]' && br.size === "YY", JSON.stringify(br));
check("parseBrief: Waits on none is an empty list", JSON.stringify(B.parseBrief("| Waits on | none |\n").waitsOn) === "[]");
check("parseBrief: no Waits on row is null (never guessed)", B.parseBrief("| Order | **After 011 merges** |\n").waitsOn === null);
check("parseBrief: X from an old-style header", B.parseBrief("| Game version | **v4.00.00** (X: a big new system) |\n").size === "X");
const pf = B.parseFlags("| # | Date |\n|---|---|\n| F019-1 | 20 Nov | Code | an issue | ASK | next |\n| F7 | 16 Nov | Red team | old | FIXED | done |\n");
check("parseFlags reads new-style and old-style names", pf.length === 2 && pf[0].name === "F019-1" && pf[0].status === "ASK" && pf[1].status === "FIXED");
check("titles: brief number found in build, Draft and old titles; not in docs titles",
  B.briefFromTitle("v3.10.00 · 011 Rules · Special attacks") === "011" && B.briefFromTitle("019 Bot · Brain 7 (YY)") === "019" &&
  B.briefFromTitle("Brief 006: Brain 5") === "006" && B.briefFromTitle("Docs · F42, 1,000 games") === null && B.briefFromTitle("Lab results, 2026-11-20 (day)") === null);
const csv = B.parseCsv('id,answer\na,"x, ""y""\nz"\nb,plain\n');
check("parseCsv handles quotes, commas and newlines", csv.length === 2 && csv[0].answer === 'x, "y"\nz' && csv[1].answer === "plain");
check("changed() ignores the updated time", !B.changed(B.boardJson(b, {}), B.boardJson(B.buildBoard(Object.assign({}, facts, { now: "2026-11-20T08:41:00Z" })), {})));

// ---------- Brief 023: needs sync, the marks, results shares, issue text ----------
check("syncState: a conflicting pull request needs sync", B.syncState(false, []) === "conflict");
check("syncState: behind main only by results/ and studies/ commits does not", B.syncState(true, ["results/INDEX.md", "results/v3.10.00/x/run.json", "studies/done/a.json"]) === null);
check("syncState (Brief 031): behind main by anything else no longer needs sync (versions don't conflict)", B.syncState(true, ["results/INDEX.md", "board/engine.js", "board/version.js", "CHANGELOG.md"]) === null);
check("syncState: mergeable unknown and nothing behind adds nothing", B.syncState(null, []) === null);
const st = (o) => B.buildState(Object.assign({ draft: false, checks: "pass", review: null, sync: null }, o));
check("mark order: Broken beats everything", st({ checks: "fail", sync: "conflict", review: "merge" }) === "broken");
check("mark order: Needs sync beats On hold, Ready to merge and Review", st({ sync: "conflict", review: "hold" }) === "sync" && st({ sync: "behind", review: "merge" }) === "sync" && st({ sync: "behind" }) === "sync");
check("mark order: On hold beats Ready to merge", st({ review: "hold" }) === "hold" && st({ review: "merge" }) === "merge");
check("mark order: Review is not Draft, checks pass, not reviewed", st({}) === "review" && st({ draft: true }) === "running" && st({ checks: "running" }) === "running");
// Brief 031-2: a pull request whose latest release checks failed is Broken, not Ready, until a run passes.
check("031-2: latest release checks failed → Broken, even with checks passing and Ready to merge", st({ release: "fail", review: "merge" }) === "broken");
check("031-2: a passed (or no) release run leaves the state as before", st({ release: "pass" }) === "review" && st({ release: null }) === "review");
{
  const RF = require("../lab/release_files.js");
  const failed = "x\n<!-- release-key: 0123456789abcdef -->\n<!-- release-checks: failed (test_rematch.js) -->", passed = "y\n<!-- release-key: 0123456789abcdef -->\n<!-- release-checks: passed -->";
  check("031-2: the board reads the latest release comment (failed then passed → pass; passed then failed → fail; none → null)",
    RF.latestRelease([failed, "unrelated", passed]) === "pass" && RF.latestRelease([passed, failed]) === "fail" && RF.latestRelease(["hi"]) === null);
  const bb = B.buildBoard(Object.assign({}, facts, { prs: [{ number: 90, title: "030 UI · Rematch (YY)", state: "open", draft: false, brief: "030", checks: "pass", release: "fail", review: null, sync: null }] }));
  const ln = bb.sections.find((x) => x.title.startsWith("BUILDS")).lines.map((l) => l.text).find((t) => /PR #90/.test(t)) || "";
  check("031-2: the board line says the release checks failed", /release checks failed/.test(ln), ln);
  const row = B.boardJson(bb).builds.building.find((x) => x.pr === 90) || {};
  check("031-2: the page's facts mark it Broken with the reason", row.state === "broken" && row.release === "fail", JSON.stringify(row));
}
check("mark order matches the page's order", JSON.stringify(require("./page.js").STATE_ORDER) === '["broken","sync","hold","merge","review","running"]');

const facts23 = Object.assign({}, facts, {
  prs: [
    { number: 36, title: "014 Fields · Fields (YY)", state: "open", draft: false, brief: "014", checks: "pass", review: null, sync: "conflict", game: "v3.12.00" },
    { number: 37, title: "016 Lab · Stall logging (ZZ)", state: "open", draft: false, brief: "016", checks: "fail", review: null, sync: null, game: null },
    { number: 38, title: "017 UI · Move preview (YY)", state: "open", draft: false, brief: "017", checks: "pass", review: "hold", sync: null, game: null },
    { number: 39, title: "018 UI · Turn cue zoom (YY)", state: "open", draft: true, brief: "018", checks: "running", review: null, sync: null, game: null }
  ],
  results: [
    Object.assign({ id: "2026-11-20_release_r", date: "2026-11-20", version: "v3.11.00", kind: "release", answer: "long text" },
      B.resultShares("matchup,a,b,rules,format,games,turn_limit\n5v5,brain5,brain5,v3.7,blitz5,1000,367\n7v7,brain5,brain5,v3.7,std7,1000,414\n")),
    Object.assign({ id: "2026-11-20_study_s", date: "2026-11-20", version: "v3.10.00", kind: "study", answer: "long text" },
      B.resultShares('matchup,a,b,rules,format,games,turn_limit\nx-5v5,"brain7:k=1",brain5,v3.6,blitz5,1000,400\ny-5v5,brain7:k=2,brain5,v3.6,blitz5,1000,420\nx-7v7,brain7:k=1,brain5,v3.6,std7,1000,300\ny-7v7,brain7:k=2,brain5,v3.6,std7,1000,310\n'))
  ],
  flags: [{ name: "F50", date: "20 Nov", status: "ASK", issue: "word ".repeat(120), fromPr: false }]
});
const b23 = B.buildBoard(facts23);
const v = b23.view;
const row = (n) => v.builds.building.find((x) => x.pr === n);
check("a conflicting pull request reads Needs sync", row(36).state === "sync" && row(36).sync === "conflict");
check("BOARD.md: needs sync in place of Ready", b23.text.includes("014 Fields · PR #36 · needs sync · checks pass · not reviewed"), b23.text);
check("failed checks read Broken", row(37).state === "broken");
check("a review: hold label reads On hold", row(38).state === "hold");
check("a Draft reads Running", row(39).state === "running" && row(39).draft === true);
check("a building row carries its play link and what it would be if merged next", row(36).play === "https://productofdefiance.github.io/Flagfall/pr/36/" && row(36).version === null && row(36).next === "v3.10.00", JSON.stringify(row(36)));
const r1 = v.results.find((r) => r.kind === "release"), r2 = v.results.find((r) => r.kind === "study");
check("results: the two shares from the run's own mirror matchups", Math.abs(r1.share5 - 0.367) < 1e-9 && Math.abs(r1.share7 - 0.414) < 1e-9);
check("results: several matchups and no mirror fall back to a line", r2.share5 === null && r2.share7 === null && r2.line === "4 matchups, 4,000 games", JSON.stringify(r2));
check("results: a format's only matchup counts", B.resultShares("matchup,a,b,format,games,turn_limit\nm,brain7,brain5,std7,200,77\n").share7 === 0.385);
check("results: no outcomes table gives no numbers", B.resultShares("").share5 === null && B.resultShares(null).line === null);
check("BOARD.md: results in the short form", b23.text.includes("release v3.11.00 · 5v5 36.7% · 7v7 41.4% on the turn limit · 20 Nov") && b23.text.includes("study v3.10.00 · 4 matchups, 4,000 games · 20 Nov"), b23.text);
check(`a flag's issue text is carried to about 300 characters (${v.flags[0].issue.length})`, v.flags[0].issue.length >= 250 && v.flags[0].issue.length <= 301);
check("tiles: building count and flags waiting on an answer", v.tiles.building === 4 && v.tiles.flagsAsk === 1 && v.tiles.flagsNewest === "F50");
check(`BOARD.md with Brief 023 rows is under 4 KB (${Buffer.byteLength(b23.text)} bytes)`, Buffer.byteLength(b23.text) < 4096);
const j23 = B.boardJson(b23, { prBrief: {} });
check("board.json keeps the board text and adds the structured facts", typeof j23.board === "string" && j23.sections && j23.cache && j23.builds && j23.results && j23.flags && j23.chats && j23.tiles && j23.schema === 2);

// The page.
const html = B.renderHtml(b23, j23);
check("the page shows every section and the updated time", ["<h2>Needs you · ", "<h2>Builds</h2>", "<h2>Results</h2>", '<h2 id="chats">Chats · ', "<h2>Open flags · ", '<h2 class="h18">Key</h2>'].every((t) => html.includes(t)) && html.includes("Updated 20 Nov 2026, 3:40 am ET"));
check("the page shows each build's mark", ["Needs sync", "Broken", "On hold", "Building"].every((w) => html.includes(w)));
check("the page escapes text from the repository", (() => {
  const evil = B.buildBoard(Object.assign({}, facts, { flags: [{ name: "F99", date: "20 Nov", status: "ASK", issue: "<img src=x onerror=alert(1)></script>", fromPr: false }] }));
  const h = B.renderHtml(evil, B.boardJson(evil, {}));
  return !h.includes("<img src=x") && !/<\/script>\s*<img/.test(h) && h.split("</script>").length === 3;
})());
// Editor's follow-ups (F023-3, Ready to start group).
const longIssue = "Start of the issue. " + "middle words ".repeat(60) + "END OF ISSUE";
const bx = B.buildBoard(Object.assign({}, facts, { flags: [{ name: "F51", date: "20 Nov", status: "ASK", issue: longIssue, next: "Recommended: **do it**", fromPr: false }] }));
const fx = bx.view.flags[0];
check("board.json carries the whole issue and its next step for the flags shown", fx.issueFull.endsWith("END OF ISSUE") && fx.issue.length <= 301 && fx.next === "Recommended: do it", JSON.stringify(fx).slice(0, 200));
check("parseFlags reads the Resolved in / next step column", B.parseFlags("| F7 | 16 Nov | Code | an issue | ASK | the next step |\n")[0].next === "the next step");
const hx = B.renderHtml(bx, B.boardJson(bx, {}));
const P2 = require("./page.js");
check("an open flag (OPEN or TEST) is one row linking to its row on GitHub; ASK and DECIDE go to Needs you instead", (() => {
  const bo = B.buildBoard(Object.assign({}, facts, { flags: [{ name: "F52", date: "20 Nov", status: "OPEN", issue: "First sentence here. Second one.", fromPr: false, file: "flags/052.md", ref: "main" }] }));
  const h = P2.renderApp(B.boardJson(bo, {}), {});
  return /<a class="frow last" href="https:\/\/github\.com\/productofdefiance\/Flagfall\/blob\/main\/flags\/052\.md#:~:text=F52"[^>]*>[^]*?Heads up[^]*?<span class="fis">First sentence here\.<\/span>/.test(h) && !/data-need="ask"/.test(h);
})());
const hb = P2.renderApp(B.boardJson(b, {}), {});
const grpAt = (t) => hb.indexOf(`<div class="grp"><div class="lab">${t} `);
check("Builds: a Ready to start group between Building and Waiting", grpAt("Building") >= 0 && grpAt("Building") < grpAt("Ready to start") && grpAt("Ready to start") < grpAt("Waiting on another build") && grpAt("Waiting on another build") < grpAt("Merged"));
const waitPart = hb.slice(grpAt("Waiting on another build"), grpAt("Merged")), readyPart = hb.slice(grpAt("Ready to start"), grpAt("Waiting on another build"));
check("ready briefs leave Waiting", readyPart.includes("017 Move preview") && !waitPart.includes("017 Move preview") && waitPart.includes("014 Fields"));
check("Builds (Brief 044): with nothing ready or waiting, one line", P2.renderApp(B.boardJson(B.buildBoard(Object.assign({}, facts, { briefs: [] })), {}), {}).includes("Ready to start: none · Waiting on another build: none"));
check("Builds (Brief 044): no ZZ, YY or X on screen", !/\b(ZZ|YY)\b|· X\b/.test(P2.renderStatus(B.boardJson(b23, {}), {}).replace(/<[^>]+>/g, " ")));
check("the set-up panel says the key expires after 90 days", /90 days/.test(P2.renderApp(B.boardJson(b, {}), { setupOpen: true })));
// Brief 024: the Queue line.
const bq = B.buildBoard(Object.assign({}, facts, { queue: { jobsWaiting: 12, oldestWaitMin: 43, labUsing: 9, checksWaiting: 10 } }));
check("BOARD.md: the Queue line under RESULTS", bq.sections.find((s) => s.title.startsWith("RESULTS")).lines[1].text === "Queue: 12 jobs waiting, oldest 43 min · lab using 9 of 20");
check("the page (Brief 044): the queue in the status line's Lab item, no Heads up pill unless the queue marks heads", (() => {
  const h = require("./page.js").renderApp(B.boardJson(bq, {}), {});
  const lab = h.slice(h.indexOf('<div class="lab">Lab</div>'), h.indexOf('class="card needs"'));
  const heads = require("./page.js").renderApp(B.boardJson(B.buildBoard(Object.assign({}, facts, { queue: { jobsWaiting: 30, oldestWaitMin: 70, labUsing: 20, checksWaiting: 10 } })), {}), {});
  return /12 jobs waiting, oldest 43 min · lab using 9 of 20/.test(lab) && !/Heads up/.test(lab) && /<div class="lab">Lab<\/div><div class="sval"><div class="srow"><span class="pill p-heads">/.test(heads);
})());
const bc = B.buildBoard(Object.assign({}, facts, { queue: { jobsWaiting: 0, labUsing: 0 } }));
check("Queue: clear", bc.text.includes("  Queue: clear\n"));
check("a queue that can't be read says so", B.buildBoard(Object.assign({}, facts, { queue: null })).text.includes("Queue: unknown"));
check("a board built without queue facts (old fixtures) has no Queue line", !b.text.includes("Queue:"));
check(`BOARD.md with the Queue line is under 4 KB (${Buffer.byteLength(mb.text)} bytes, full board)`, Buffer.byteLength(B.buildBoard(Object.assign({}, many, { queue: { jobsWaiting: 99, oldestWaitMin: 999, labUsing: 20 } })).text) < 4096);
const pageChecks = require("./test_page.js").run(check, B, b23, j23);

// Brief 031: a merged build shows the number it got (counted, never typed in a title).
const b31 = B.buildBoard(Object.assign({}, facts, { prs: [{ number: 70, title: "031 Lab · Version at merge (ZZ)", state: "merged", mergedAt: "2026-11-28T07:22:24Z", brief: "031", version: "v3.20.01" }] }));
check("Merged shows the counted version", b31.sections.find((x) => x.title === "BUILDS").lines.some((l) => l.text === "031 Version at merge · v3.20.01 · 28 Nov"), b31.text);
check("size none reads no version", B.buildBoard(Object.assign({}, facts, { prs: [{ number: 71, title: "032 Lab · Tooling (none)", state: "open", brief: "032", size: "none", checks: "pass" }] })).sections.find((x) => x.title === "VERSION").lines[1].text === "Building: 032 → none · no version");

// Brief 031 amendments: main broken (M6), a follow-up's title (A4), old-way briefs count as merged (B1).
const bBroken = B.buildBoard(Object.assign({}, facts, { mainBroken: { since: "040" } }));
const verSec = (bb) => bb.sections.find((x) => x.title === "VERSION");
check("main broken since <brief> shows under VERSION", verSec(bBroken).lines.some((l) => l.text === "! main broken since 040"), verSec(bBroken).lines.map((l) => l.text).join(" | "));
check("and on the page's status line, with a Broken pill and the reason", /<div class="sbroke"><span class="pill p-broken">[^]*?The checks fail on main since 040\./.test(B.renderHtml(bBroken, B.boardJson(bBroken, {}))));
check("a follow-up's title reads NNN-2", B.briefFromTitle("025-2 UI · Strength fix (ZZ)") === "025-2" && B.nameFromTitle("025-2 UI · Strength fix (ZZ)") === "Strength fix");
const bOld = B.buildBoard(Object.assign({}, facts, { mergedBriefs: ["019"] }));
check("a brief merged the old way (BASE.json) counts as merged for Waiting", !bOld.sections.find((x) => x.title === "BUILDS").lines.some((l) => /020 Victory values ← .*019/.test(l.text)), bOld.text);

// ---------- Brief 044 ----------
check("044: a flag dated the ISO way (2026-12-11) reads 11 Dec in BOARD.md's FLAGS, as in Needs you", (() => {
  const bi = B.buildBoard(Object.assign({}, facts, { flags: [{ name: "F012-2-1", date: "2026-12-11", status: "ASK", issue: "iso dated", fromPr: false, file: "flags/012-2.md", ref: "main" }] }));
  const fl = bi.sections.find((s) => s.title.startsWith("FLAGS")).lines.map((l) => l.text).join("\n");
  return /F012-2-1 · ASK · 11 Dec · iso dated/.test(fl) && !/2026-12-11/.test(bi.text);
})());
// 1. The 012 / 012-2 / 012-3 label mix-up: for-each-ref lists 012-2 before 012.
{
  const P0 = "refs/statusboard/brief/";
  const files = { "012-2-cavalry-follow-ups": ["briefs/012-cavalry.md", "briefs/012-2-cavalry-follow-ups.md"], "012-cavalry": ["briefs/012-cavalry.md"], "012-3-ride-trace": ["briefs/012-cavalry.md", "briefs/012-2-cavalry-follow-ups.md", "briefs/012-3-ride-trace.md"] };
  const refs = ["012-2-cavalry-follow-ups", "012-3-ride-trace", "012-cavalry"].map((x) => P0 + x);
  const ls = (ref) => files[ref.slice(P0.length)];
  const show = (ref, f) => `# ${f}\n\n| | |\n|---|---|\n| Game version | ${/012-2/.test(f) ? "ZZ" : /012-3/.test(f) ? "none" : "X"} |\n| Waits on | ${/012-cav/.test(f) ? "none" : "012"} |\n`;
  const bs = B.briefsFromRefs(refs, P0, ls, show);
  const by = Object.fromEntries(bs.map((x) => [x.num, x]));
  check("044: three branches, three briefs: 012, 012-2 and 012-3", bs.length === 3 && by["012"] && by["012-2"] && by["012-3"], JSON.stringify(bs));
  check("044: each named from its own branch (012 Cavalry, 012-2 Cavalry follow ups, 012-3 Ride trace)", by["012"].slug === "012-cavalry" && B.nameFromSlug(by["012"].slug) === "Cavalry" &&
    B.nameFromSlug(by["012-2"].slug) === "Cavalry follow ups" && B.nameFromSlug(by["012-3"].slug) === "Ride trace", bs.map((x) => `${x.num}=${B.nameFromSlug(x.slug)}`).join(", "));
  check("044: each reads its own brief file (012 X, 012-2 ZZ, 012-3 none)", by["012"].size === "X" && by["012-2"].size === "ZZ" && by["012-3"].size === "none", bs.map((x) => `${x.num}=${x.size}`).join(", "));
  check("044: brief numbers from names: 012-cavalry → 012, 012-2-cavalry → 012-2, briefs/012-2-x.md is not 012's", B.briefNumOf("012-cavalry") === "012" && B.briefNumOf("012-2-cavalry-follow-ups") === "012-2" &&
    !B.briefFileOf("briefs/012-2-cavalry-follow-ups.md", "012") && B.briefFileOf("briefs/012-cavalry.md", "012") && B.briefNumOf("main") === null);
  check("044: the brief a pull request added: briefs/012-2-….md is 012-2", B.addedBrief(["README.md", "briefs/012-2-cavalry-follow-ups.md"]) === "012-2" && B.addedBrief(["briefs/012-cavalry.md"]) === "012" && B.addedBrief(["briefs/TEMPLATE.md"]) === null);
  const merged3 = B.buildBoard(Object.assign({}, facts, { briefs: bs, prs: [
    { number: 120, title: "012 Rules · Cavalry (X)", state: "merged", mergedAt: "2026-12-10T07:00:00Z", brief: "012" },
    { number: 121, title: "012-2 Rules · Cavalry follow-ups (ZZ)", state: "merged", mergedAt: "2026-12-11T07:00:00Z", brief: "012-2" },
    { number: 122, title: "012-3 UI · Rides trace their route (ZZ)", state: "merged", mergedAt: "2026-12-11T09:00:00Z", brief: "012-3" }] }));
  const ml = merged3.view.builds.merged.map((x) => `${x.brief} ${x.name}`);
  check("044: Merged lists 012-3, 012-2 and 012 under their own names", ml.join(" | ") === "012-3 Ride trace | 012-2 Cavalry follow ups | 012 Cavalry", ml.join(" | "));
}
// 2. F038-2: main broken by the checks, by the release checks, or both; both passing is not broken.
{
  const idx = [{ id: "2026-12-11_release_release-v4-00-01", kind: "release", path: "v4.00.01/a" }, { id: "2026-12-12_release_release-v4-01-00", kind: "release", path: "v4.01.00/b" }, { id: "2026-12-12_nightly_health", kind: "nightly", path: "v4.01.00/n" }];
  const csv = (bad) => `check,outcome\nregression hashes,success\ntest_rules.js,${bad ? "failure" : "success"}\n`;
  const rel = (bad) => B.latestReleaseChecks(idx, (f) => (f === "results/v4.01.00/b/tables/checks.csv" ? csv(bad) : f === "results/v4.00.01/a/tables/checks.csv" ? csv(true) : null));
  check("F038-2: the newest release run (by version) is the one read; a passing one is not broken", rel(false).version === "v4.01.00" && rel(false).passed === true && B.brokenState(null, null) === null);
  check("F038-2: a release run without a checks file (before Brief 038) is never read as broken", B.latestReleaseChecks(idx, () => null) === null);
  const onlyChecks = B.brokenState({ since: "040", run: "https://x/runs/1" }, null), onlyRel = B.brokenState(null, rel(true)), both = B.brokenState({ since: "040", run: "https://x/runs/1" }, rel(true));
  check("F038-2: the checks failed → broken, the reason says the checks", onlyChecks.kind === "checks" && /checks fail on main since 040/.test(onlyChecks.reason) && onlyChecks.href === "https://x/runs/1");
  check("F038-2: the release checks failed → broken, the reason names the version and the check", onlyRel.kind === "release" && /v4\.01\.00's release run failed its release checks: test_rules\.js/.test(onlyRel.reason) && /results\/v4\.01\.00\/b$/.test(onlyRel.href), JSON.stringify(onlyRel));
  check("F038-2: both → broken, both reasons", both.kind === "both" && /checks fail/.test(both.reason) && /release checks/.test(both.reason));
  const bRel = B.buildBoard(Object.assign({}, facts, { mainBroken: onlyRel }));
  check("F038-2: drives BOARD.md, the status line's Broken pill and Needs you row 1", /! main broken since v4\.01\.00 \(release checks failed\)/.test(bRel.text) && bRel.view.main.brokenKind === "release" &&
    bRel.view.needsYou.rows[0].kind === "broken" && bRel.view.needsYou.rows[0].title === "Main is broken" && /release checks/.test(require("./page.js").renderApp(B.boardJson(bRel, {}), {}).split('class="card needs"')[0]));
}
// 2b. Brief 048 (F044-4): a release run on main that failed or was cancelled before filing its results shows as Broken,
// read from the lab workflow's runs (no folder in results/); a later pass clears it.
{
  const hist = [
    { game: "v4.01.00", brief: "041", bump: "YY", sha: "s41" }, { game: "v4.01.00", brief: "044", bump: "none", sha: "s44" },
    { game: "v4.01.01", brief: "042", bump: "ZZ", sha: "s42" }, { game: "v4.02.00", brief: "043", bump: "YY", sha: "s43" }];
  const idx = [{ id: "2026-12-12_release_release-v4-01-00", version: "v4.01.00", kind: "release", path: "v4.01.00/b" },
    { id: "2026-12-13_same-v4.01.01", version: "v4.01.01", kind: "same", path: "v4.01.00/b" }];
  const labRun = (id, conclusion, at, extra) => Object.assign({ id, status: "completed", conclusion, event: "push", head_sha: "s43", created_at: at, html_url: `https://github.com/x/actions/runs/${id}` }, extra || {});
  const all = () => true;
  const passed = { version: "v4.01.00", passed: true, failed: [], href: "https://x/tree/main/results/v4.01.00/b" };

  // Release passed: the newest lab run on main succeeded → not broken.
  const okRuns = [labRun(7, "success", "2026-12-13T10:00:00Z"), labRun(6, "failure", "2026-12-13T09:00:00Z")];
  check("F044-4: release passed (the newest lab run on main succeeded) → not broken", B.releaseRunFailed(okRuns, hist, idx, all) === null && B.brokenState(null, B.releaseBroken(passed, null)) === null);

  // Release failed before filing: v4.02.00 has no folder and main's newest lab run failed.
  const failRuns = [labRun(8, "failure", "2026-12-13T11:00:00Z"), labRun(7, "success", "2026-12-13T10:00:00Z"), labRun(9, "failure", "2026-12-13T12:00:00Z", { event: "pull_request" })];
  const f = B.releaseRunFailed(failRuns, hist, idx, all);
  check("F044-4: failed before filing → the unfiled version and a link to the failed run (pull request runs never count)", f && f.version === "v4.02.00" && f.prefiled && !f.cancelled && f.href === "https://github.com/x/actions/runs/8", JSON.stringify(f));
  const bf = B.brokenState(null, B.releaseBroken(passed, f));
  check("F044-4: …shown with 044's Broken row: kind release, the reason and the run link", bf && bf.kind === "release" && bf.since === "v4.02.00" &&
    /v4\.02\.00's release run failed before filing its results\./.test(bf.reason) && bf.href === "https://github.com/x/actions/runs/8" && bf.linkText === "Open the failed run", JSON.stringify(bf));
  const bb = B.buildBoard(Object.assign({}, facts, { mainBroken: bf }));
  check("F044-4: …drives BOARD.md, the Broken pill and Needs you row 1", /! main broken since v4\.02\.00 \(release run failed\)/.test(bb.text) && bb.view.main.brokenKind === "release" &&
    bb.view.needsYou.rows[0].kind === "broken" && /before filing/.test(bb.view.needsYou.rows[0].body) && bb.view.needsYou.rows[0].action.href === "https://github.com/x/actions/runs/8", bb.text.split("\n").filter((l) => /broken/.test(l)).join(" | "));
  const both = B.brokenState({ since: "043", run: "https://x/runs/1" }, f);
  check("F044-4: with failing checks too → both, both reasons, the checks link first", both.kind === "both" && /checks fail/.test(both.reason) && /before filing/.test(both.reason) &&
    /checks and release run\)/.test(B.buildBoard(Object.assign({}, facts, { mainBroken: both })).text));

  // Brief 061 (replaces 048's "cancelled before filing → broken"): a cancelled lab run didn't run. It never reads as
  // failed checks, so it can't make main Broken; a skipped run (never started) isn't read either.
  const c = B.releaseRunFailed([labRun(10, "cancelled", "2026-12-13T13:00:00Z"), labRun(11, "skipped", "2026-12-13T14:00:00Z", { event: "workflow_run" })], hist, idx, all);
  check("061: a lab run cancelled before it finished counts as didn't run: main is not Broken", c === null && B.brokenState(null, B.releaseBroken(passed, c)) === null, JSON.stringify(c));
  // The 15 Dec case, from its run (49525931083): GitHub dropped it from the lab-main queue when a newer start arrived,
  // so it ended cancelled with no job ever started, while the run before it was still playing.
  const dropped = { id: 49525931083, status: "completed", conclusion: "cancelled", event: "push", head_sha: "s43", created_at: "2026-12-15T11:07:45Z", run_started_at: "2026-12-15T11:07:45Z",
    updated_at: "2026-12-15T11:15:31Z", run_attempt: 1, html_url: "https://github.com/productofdefiance/Flagfall/actions/runs/49525931083" };
  const playing = labRun(49505477978, null, "2026-12-15T09:14:12Z", { status: "in_progress" });
  check("061: the 15 Dec dropped run (cancelled, no job started) is not Broken", B.releaseRunFailed([dropped, playing, labRun(49397067997, "success", "2026-12-14T21:27:25Z")], hist, idx, all) === null);
  check("061: a cancelled run never hides an earlier real failure (that failure still reads Broken)", (() => { const x = B.releaseRunFailed([dropped].concat(failRuns), hist, idx, all); return x && x.version === "v4.02.00" && x.href === "https://github.com/x/actions/runs/8"; })());
  check("061: a failing checks run on main still reads Broken", (() => { const x = B.brokenState({ since: "043", run: "https://x/runs/1" }, null); return x && x.kind === "checks" && /checks fail on main since 043/.test(x.reason) &&
    B.buildBoard(Object.assign({}, facts, { mainBroken: x })).view.needsYou.rows[0].title === "Main is broken"; })());

  // A later pass clears it: a newer lab run succeeds, or the version's run reaches results/ and passed.
  const later = [labRun(12, "success", "2026-12-13T15:00:00Z"), ...failRuns];
  check("F044-4: a later lab run that passes clears it", B.releaseRunFailed(later, hist, idx, all) === null);
  const filedNow = idx.concat([{ id: "2026-12-13_release_release-v4-02-00", version: "v4.02.00", kind: "release", path: "v4.02.00/c" }]);
  check("F044-4: the version's folder reaching results/ clears it (its own checks then decide, as in 044)", B.releaseRunFailed(failRuns, hist, filedNow, all) === null);
  check("F044-4: a filed pass for the same or a newer version clears it", B.releaseBroken({ version: "v4.02.00", passed: true }, f) === null && B.releaseBroken({ version: "v4.03.00", passed: true }, f) === null);
  check("F044-4: an older filed failure stays out of the way of a newer failed run; a newer filed failure wins", B.releaseBroken({ version: "v4.01.00", passed: false, failed: ["x"] }, f) === f &&
    B.releaseBroken({ version: "v4.03.00", passed: false, failed: ["x"] }, f).version === "v4.03.00");

  // Not a release run: a failed lab run when every version is filed, or one that started before the unfiled version merged.
  const allFiled = filedNow;
  check("F044-4: a failed lab run with every version filed (a study, not a release) is not a release failure", B.releaseRunFailed(failRuns, hist, allFiled, all) === null);
  check("F044-4: a failed run that started before the unfiled version merged is not that version's release run", B.releaseRunFailed(failRuns, hist, idx, (a) => a !== "s43") === null);
}
// 3. Needs you: order, count, the empty state.
{
  const nf = Object.assign({}, facts, {
    now: "2026-12-12T12:00:00Z",
    mainBroken: { since: "041", run: "https://github.com/x/actions/runs/9" },
    prs: [
      { number: 129, title: "043 Bot · Cavalry tuning (YY)", state: "open", draft: true, brief: "043", checks: "pass", review: null },
      { number: 127, title: "042 UI · Hex size readout (ZZ)", state: "open", draft: false, brief: "042", checks: "pass", review: null },
      { number: 126, title: "040 UI · Old thing (ZZ)", state: "open", draft: false, brief: "040", checks: "pass", review: "merge" }],
    flags: [
      { name: "F012-2-1", date: "2026-12-11", status: "ASK", issue: "The engine lists a rider's own hex as a move it then refuses. Hidden on screen.", fromPr: false, file: "flags/012-2.md", ref: "main" },
      { name: "F043-1", date: "12 Dec", status: "DECIDE", issue: "The Breakaway probe's Stamina loss breaks the floor check: a 3-Stamina unit can reach 0.", fromPr: true, pr: 129, added: true, file: "flags/043.md", ref: "claude/x" },
      { name: "F041-1", date: "11 Dec", status: "OPEN", issue: "At 5v5 more stalls.", fromPr: false, file: "flags/041.md", ref: "main" }],
    chats: [
      { file: "a.md", name: "FF Rules v3.25.00 -", subject: "x", opened: "2026-12-06 10:00 ET", status: "open", lastChange: "2026-12-06T15:00:00Z" },
      { file: "b.md", name: "FF UI v3.17.00 -", subject: "y", opened: "2026-11-24 10:00 ET", status: "open", lastChange: "2026-11-24T15:00:00Z" },
      { file: "c.md", name: "FF UI v4.00.01 - Status board", subject: "z", opened: "2026-12-11 10:00 ET", status: "open", lastChange: "2026-12-12T09:00:00Z" }]
  });
  const nb = B.buildBoard(nf), rows = nb.view.needsYou.rows;
  check("Needs you: rows in order (broken, review, merge, flags newest first, stale chats) and counted", rows.map((r) => r.kind).join(",") === "broken,review,merge,ask,ask,stale" && nb.view.needsYou.count === 6, rows.map((r) => r.kind + ":" + r.title).join(" | "));
  check("Needs you: a review row names the build, says the move and plays it", rows[1].title === "Review 042 Hex size readout" && rows[1].body === "Your move: play it, then type “review” in a design chat." && rows[1].action.text === "Play this build" && rows[1].action.href === "https://productofdefiance.github.io/Flagfall/pr/127/");
  check("Needs you: review: merge → hands-on check, the action is the pull request", rows[2].title === "Hands-on check, then merge 040 Old thing" && /\/pull\/126$/.test(rows[2].action.href));
  check("Needs you: flags newest first, the first sentence, a link to the row on GitHub", rows[3].title === "F043-1 · 12 Dec" && rows[4].title === "F012-2-1 · 11 Dec" && rows[4].body === "The engine lists a rider's own hex as a move it then refuses." &&
    rows[3].action.text === "Read the flag" && rows[3].action.href === "https://github.com/productofdefiance/Flagfall/blob/claude/x/flags/043.md#:~:text=F043%2D1", rows.map((r) => r.title + " " + (r.action && r.action.href)).join(" | "));
  check("Needs you: stale chats as one row, oldest first, with the move", rows[5].title === "2 chats look stale" && rows[5].body === "FF UI v3.17.00 (opened 24 Nov) and FF Rules v3.25.00 (opened 6 Dec). Your move: say “end” in each, or carry on there." && rows[5].action.href === "#chats", rows[5].body);
  check("Needs you: OPEN flags stay out (they are Open flags)", !rows.some((r) => /F041-1/.test(r.title)) && nb.view.openFlags.map((f) => f.name).join() === "F041-1");
  check("Needs you: the issue is cut at 160 characters", B.firstSentence("word ".repeat(80) + ".", 160).length <= 161);
  const ph = require("./page.js").renderApp(B.boardJson(nb, {}), {});
  check("the page: Needs you · 6, Open questions last and not counted, linked to the Roadmap", /<h2>Needs you · 6<\/h2>/.test(ph) && (ph.match(/data-need=/g) || []).length === 7 &&
    /data-need="questions"[^]*?Roadmap, Open questions/.test(ph) && ph.indexOf('data-need="questions"') > ph.indexOf('data-need="stale"') && ph.includes("https://claude.ai/artifact/KhpffTCgS7PbfDPo5UMmct#159e39c5-a970"));
  check("the page: a build in Needs you says so and loses its own Play link; one that isn't keeps it", (() => {
    const rowOf = (n) => (ph.split(`data-pr="${n}">`)[1] || "").split('<div class="brow')[0].split('<div class="grp')[0];
    return /in Needs you/.test(rowOf(127)) && !/Play this build/.test(rowOf(127)) && /Play this build/.test(rowOf(129)) && !/in Needs you/.test(rowOf(129));
  })());
  check("BOARD.md: NEEDS YOU first, the same rows in the same order", nb.sections[0].title === "NEEDS YOU · 6" && /^1\. Main is broken/.test(nb.sections[0].lines[0].text) && /^2\. Review 042/.test(nb.sections[0].lines[1].text) &&
    /^6\. 2 chats look stale/.test(nb.sections[0].lines[5].text) && /Dev Handover/.test(nb.sections[0].lines[6].text), nb.sections[0].lines.map((l) => l.text).join(" | "));
  const none0 = B.buildBoard({ now: NOW, main: { game: "v3.09.01" } });
  check("Needs you, empty: · 0 and one line", none0.view.needsYou.count === 0 && /<h2>Needs you · 0<\/h2>[^]*Nothing needs you\./.test(require("./page.js").renderApp(B.boardJson(none0, {}), {})) && /NEEDS YOU · 0\n {2}Nothing needs you\./.test(none0.text));
  // A crowded board: NEEDS YOU first and whole, the rest cut from the bottom, under 4,096 bytes.
  const crowd = B.buildBoard(Object.assign({}, nf, {
    flags: nf.flags.concat(Array.from({ length: 8 }, (_, i) => ({ name: `F2${i}`, date: "10 Dec", status: "ASK", issue: "Long ask text. " + "z ".repeat(150), fromPr: false, file: "FLAGS.md", ref: "main" })))
      .concat(Array.from({ length: 30 }, (_, i) => ({ name: `F3${i}`, date: "1 Dec", status: "OPEN", issue: "q ".repeat(200), fromPr: false }))),
    results: Array.from({ length: 30 }, (_, i) => ({ id: `2026-12-12_r${i}`, date: "2026-12-12", version: "v4.01.00", kind: "screen", answer: "y ".repeat(200) })),
    briefs: Array.from({ length: 20 }, (_, i) => ({ num: String(500 + i), slug: `${500 + i}-a-long-brief-name-for-the-test`, waitsOn: ["499"], size: "YY" }))
  }));
  const cn = crowd.text.split("\n\n");
  check(`a crowded BOARD.md stays under 4,096 bytes (${Buffer.byteLength(crowd.text)}), NEEDS YOU first with all its rows, cut from the bottom`,
    Buffer.byteLength(crowd.text) <= 4096 && /^NEEDS YOU · 14\n/.test(cn[1]) && (cn[1].match(/^ {2}\d+\. /gm) || []).length === 14 && /cut to fit/.test(crowd.text) && !/^CHATS/m.test(crowd.text), cn[1].slice(0, 200));
  check("an absurd board (30 asks) still fits: NEEDS YOU first with its full count, every row kept or folded into \"+N more\"", (() => {
    const m = /^NEEDS YOU · (\d+)\n([^]*?)\n\n|^NEEDS YOU · (\d+)\n([^]*)$/m.exec(mb.text.split("\n\n").slice(1).join("\n\n") + "\n\n");
    const n = Number(m[1]), body = m[2], kept = (body.match(/^ {2}\d+\. /gm) || []).length, more = Number((/\+(\d+) more on the status page/.exec(body) || [0, 0])[1]);
    return Buffer.byteLength(mb.text) <= 4096 && n >= 30 && kept + more === n && mb.text.split("\n\n")[1].startsWith("NEEDS YOU");
  })());
}
// 4. The status line and the Results card.
{
  const TRm = require("./trends.js");
  // Brief 044-3: results/ pinned at v4.01.00 (pinned.js), so a newer release run filed later can't change the text checked here.
  const tr = TRm.gather(require("./pinned.js").statusReader(require("path").join(__dirname, "..", "..")), require("../../tools/stamp-version.js").countAt(require("path").join(__dirname, "..", ".."), "HEAD", "HEAD").history);
  const lid = tr.versions.find((p) => p.version === tr.latest).id;
  const rb = B.buildBoard(Object.assign({}, facts, { now: "2026-12-30T12:00:00Z", trends: tr, main: { game: "v4.01.00", build: 37, rules: "v3.12", brain: "brain11" }, results: [
    { id: lid, date: lid.slice(0, 10), version: tr.latest, kind: "release", answer: "x" },
    { id: "2026-12-30_nightly_health", date: "2026-12-30", kind: "nightly", answer: "passed" },
    { id: "2026-12-30_screen_s", date: "2026-12-30", kind: "screen", brief: "041", answer: "Arc Hit on an empty centre, 4,800 games: 5v5 ends on the turn limit more often. Filed as F041-1. More words." },
    { id: "2026-12-30_same-v9.00.01", date: "2026-12-30", version: "v9.00.01", kind: "same", answer: "same games as v9.00.00 (same game key)" },
    { id: "2026-12-30_release_release-v8-00-00", date: "2026-12-30", kind: "release", answer: "y" },
    { id: "2026-12-30_study_q", date: "2026-12-30", kind: "study", question: "Does a much longer question than seventy characters get cut short on the Status tab nicely?", answer: "Yes. And more." }] }));
  const ph = require("./page.js").renderApp(B.boardJson(rb, {}), {});
  check("status line: the version big, then Build · rule set · Brain N (brain11 → Brain 11)", /<span class="big">v4\.01\.00<\/span> <span class="muted">· Build 37 · rule set v3\.12 · Brain 11<\/span>/.test(ph));
  check("Results: the latest release run, shown with its date even when older than 24 hours, and a Trends link", rb.view.release && rb.view.release.version === tr.latest && rb.view.release.recent === false &&
    /Release run v4\.01\.00<\/span> <span class="muted">· 12 Dec · 1,000 games per format/.test(ph) && /<a class="act" href="#trends">Trends/.test(ph));
  check("Results: 3 indicator rows × 4 formats, each cell an icon, a value and its hidden verdict", rb.view.release.rows.map((r) => r.name).join() === "Stalls,Fairness,Bot speed" && rb.view.release.rows.every((r) => r.cells.length === 4) &&
    /<th scope="row">Stalls<\/th><td class="num"><span class="vc"><svg[^>]*stroke="#8a6100"[^]*?31\.9%<span class="vh">, above the good zone<\/span>/.test(ph) && /0\.73 s<span class="vh">, under the ceiling/.test(ph));
  const titles = rb.view.otherRuns.map((r) => r.title), run = (t) => rb.view.otherRuns.find((r) => r.title === t || r.title.startsWith(t)) || {};
  check("Other runs: no nightly, no latest release; a screen, a same-games run, a study cut short, and earlier releases on one row (last)", titles.includes("041 test screen") && titles.includes("Same games as v9.00.00") &&
    titles.some((x) => /^Does a much longer question/.test(x) && x.length <= 71) && titles[titles.length - 1] === "Earlier release runs" && titles.length === 4 && !titles.some((x) => /nightly|Release v4/i.test(x)), titles.join(" | "));
  check("Other runs: one line each from the answer's first sentence; same games in plain words", run("041 test screen").line === "Arc Hit on an empty centre, 4,800 games: 5v5 ends on the turn limit more often." &&
    run("Same games").line === "v9.00.01 changed no game, so the lab reused v9.00.00’s release games." && run("Earlier release runs").line === "v8.00.00, on Trends." && run("Does a much").line === "Yes.", rb.view.otherRuns.map((r) => r.line).join(" | "));
  const plainKey = require("./page.js").renderApp(B.boardJson(B.buildBoard(Object.assign({}, facts, { prs: [] })), {}), {}).split('class="card key"')[1];
  check("Key: Broken, Needs sync and Ready to merge only when the page shows them", !/Ready to merge|Needs sync|Broken/.test(plainKey) && /Review[^]*Running[^]*Needs an answer[^]*Heads up[^]*Stale\?[^]*Pass/.test(plainKey) && /Ready to merge/.test(require("./page.js").renderApp(B.boardJson(B.buildBoard(Object.assign({}, facts, { prs: [{ number: 5, title: "x", state: "open", brief: "050", checks: "pass", review: "merge" }] })), {}), {}).split('class="card key"')[1]));
  check("Chats: open ones only, closed ones behind a 'Closed chats · N' button", /<details class="closed" data-keep="closedChats"><summary class="cbtn">Closed chats · 1/.test(require("./page.js").renderApp(B.boardJson(b, {}), {})));
}

// ---------- Brief 044-3 (F048-2), Brief 061: a results delivery that never merges ----------
// Brief 061: open past STUCK_HOURS it is its own Needs you row, "Results waiting to merge"; main is not Broken.
{
  const now = "2026-12-14T12:00:00Z";
  const dl = (h, o) => Object.assign({ number: 148, state: "open", headRef: "lab/20261213-131615-49101182685", createdAt: new Date(Date.parse(now) - h * 3600e3).toISOString(), versions: ["v4.02.00"], checks: "fail" }, o);
  check("044-3: a delivery open 5 h is not stuck", B.stuckDelivery([dl(5)], now) === null && B.stuckRow(B.stuckDelivery([dl(5)], now)) === null);
  const s7 = B.stuckDelivery([dl(7)], now);
  check("061: a delivery open 7 h is stuck, and is not a broken main (brokenState ignores it)", s7 && s7.number === 148 && B.brokenState(null, null, s7) === null, JSON.stringify(s7));
  check("044-3: merged or closed, it goes", B.stuckDelivery([dl(23, { state: "merged" })], now) === null && B.stuckDelivery([dl(23, { state: "closed" })], now) === null);
  check("044-3: only lab/** deliveries count (a build's pull request open for days doesn't)", B.stuckDelivery([dl(50, { headRef: "claude/x" })], now) === null);
  check("044-3: the checks in words (failed, still running, passed but not merged); no version → the lab's results", B.stuckText(B.stuckDelivery([dl(9, { checks: "running" })], now)) === "v4.02.00's results are waiting to merge in #148 (open 9 h): their checks are still running." &&
    B.stuckText(B.stuckDelivery([dl(9, { checks: "pass", versions: [] })], now)) === "The lab's results are waiting to merge in #148 (open 9 h): their checks passed, but it hasn't merged.");
  check("044-3: two stuck: the oldest is named, the other counted", (() => { const st = B.stuckDelivery([dl(8, { number: 150 }), dl(30)], now); return st.number === 148 && st.hours === 30 && / 1 more delivery is waiting too\.$/.test(B.stuckText(st)); })());
  check("044-3: release versions from a delivery's files (release folders only)", B.deliveryVersions(["results/INDEX.md", "results/v4.02.00/2026-12-13_release_release-v4-02-00/run.json", "results/v4.02.00/2026-12-13_screen_x/run.json", "results/v4.01.01/2026-12-12_release_release-v4-01-01/SUMMARY.md"]).join() === "v4.01.01,v4.02.00");
  // The other causes keep their wording; a stuck delivery adds nothing to them.
  const ck = { since: "043", run: "https://example.test/run" }, rel = { version: "v4.01.00", passed: false, failed: ["avg turn"], href: "h" };
  check("061: brokenState reads the same with or without a stuck delivery (checks, release, both)", [[ck, null], [null, rel], [ck, rel]].every(([a, b]) => JSON.stringify(B.brokenState(a, b, s7)) === JSON.stringify(B.brokenState(a, b))));
  check("061: checks and release run read as before", B.brokenState(ck, rel).reason === "The checks fail on main since 043. v4.01.00's release run failed its release checks: avg turn.");
  // Shown as its own row: BOARD.md's VERSION line, Needs you, the page. Never "main broken".
  const sb = B.buildBoard(Object.assign({}, facts, { now, mainBroken: null, stuckDelivery: s7 }));
  const vl = sb.sections.find((x) => x.title.startsWith("VERSION")).lines.map((l) => l.text);
  check("061: BOARD.md: '! results waiting to merge: …', and no 'main broken'", vl.includes("! results waiting to merge: v4.02.00's results are waiting to merge in #148 (open 7 h): their checks failed.") && !/main broken/.test(sb.text), vl.join(" | "));
  const r0 = sb.view.needsYou.rows[0];
  check("061: Needs you: its own row 'Results waiting to merge', with the pull request's link; no 'Main is broken' row", r0.kind === "stuck" && r0.title === "Results waiting to merge" && r0.pill === "Heads up" &&
    r0.action.href === "https://github.com/productofdefiance/Flagfall/pull/148" && /waiting to merge in #148/.test(r0.body) && !sb.view.needsYou.rows.some((r) => r.kind === "broken") && !sb.view.main.broken, JSON.stringify(r0));
  const sh = require("./page.js").renderApp(B.boardJson(sb, {}), {});
  check("061: the page: the row with a Heads up pill, no Broken on the status line", /data-need="stuck"[^]*?p-heads[^]*?Results waiting to merge/.test(sh) && !/class="sbroke"/.test(sh));
  const sb2 = B.buildBoard(Object.assign({}, facts, { now, mainBroken: B.brokenState(ck, null), stuckDelivery: s7 }));
  check("061: beside a real broken main: Main is broken first, then Results waiting to merge", sb2.view.needsYou.rows[0].kind === "broken" && sb2.view.needsYou.rows[1].kind === "stuck" &&
    sb2.sections.find((x) => x.title.startsWith("VERSION")).lines.some((l) => l.text === "! main broken since 043"), sb2.view.needsYou.rows.map((r) => r.kind).join());
}

pageChecks.catch((e) => check("page checks ran", false, e && e.stack)).then(() => {
  console.log(fails ? `\n${fails} check(s) failed.` : "\nAll status board checks passed.");
  process.exit(fails ? 1 : 0);
});
