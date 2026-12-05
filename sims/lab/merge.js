// The lab's merge step (Brief 008): adds up the parts' game rows and writes one run folder per job order, as
// results/README.md describes, then rebuilds results/INDEX.md and results/index.csv from the run folders (Brief 016).
// node sims/lab/merge.js --results <results folder> --parts <folder of .jsonl> [--trigger night|day|pull request]
//   [--commit <sha>] [--started <iso>] [--failed "<what failed>"] [--move <done folder>] [--board <board>] <order.json> [...]
// Prints the run folders it wrote, one per line.
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const args = process.argv.slice(2), opt = {}, orders = [];
for (let i = 0; i < args.length; i++) { if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[++i]; else orders.push(args[i]); }
const boardDir = path.resolve(opt.board || path.join(__dirname, "..", "..", "board"));
const V = require(path.join(boardDir, "version.js"));
const { MEASURES, ALWAYS } = require("./measures.js");
const ST = require("./sideturn.js");   // Brief 037-2
const idx = require("./index.js");
const results = path.resolve(opt.results || path.join(__dirname, "..", "..", "results"));

// ---- rows from every part ----
const rows = [];
if (opt.parts && fs.existsSync(opt.parts)) {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((f) => { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".jsonl")) for (const l of fs.readFileSync(p, "utf8").split("\n")) if (l.trim().startsWith("{")) rows.push(JSON.parse(l)); });
  walk(opt.parts);
}

const CORE = ["seed", "version", "rules", "format", "lineup_n", "lineup_s", "brain_n", "brain_s", "first", "winner", "how", "turns", "flag_damage_n", "flag_damage_s", "units_lost_n", "units_lost_s", "replay"];
const csvCell = (v) => { if (v === undefined || v === null) return ""; const s = String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCsv = (cols, list) => cols.join(",") + "\n" + list.map((r) => cols.map((c) => csvCell(r[c])).join(",")).join("\n") + (list.length ? "\n" : "");
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) + "%" : "-");
const nyDate = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** The baseline-table totals for one matchup's rows; tiebreak wins always apart from KOs and draws. */
function outcomes(list) {
  const t = { games: list.length, a_wins: 0, b_wins: 0, a_tiebreak: 0, b_tiebreak: 0, draws: 0, unfinished: 0, errors: 0,
    holder_ko: 0, pull_ko: 0, tko: 0, tiebreak_win: 0, draw: 0, turn_limit: 0, games_with_pull: 0, turn_sum: 0, decisive: 0, first_mover_wins: 0 };
  for (const r of list) {
    if (r.error) { t.errors++; continue; }
    t.turn_sum += r.turns || 0;
    if (r.pulls > 0) t.games_with_pull++;
    if (r.end === "unfinished") { t.unfinished++; continue; }
    if (r.end in t) t[r.end]++;
    if (r.turn_limit) t.turn_limit++;
    if (r.a_result === "win") t.a_wins++; else if (r.a_result === "loss") t.b_wins++; else if (r.a_result === "win_tiebreak") t.a_tiebreak++; else if (r.a_result === "loss_tiebreak") t.b_tiebreak++; else if (r.a_result === "draw") t.draws++;
    if (r.decisive) { t.decisive++; if (r.first_won === 1) t.first_mover_wins++; }
  }
  const n = t.games - t.errors - t.unfinished;
  t.avg_turn = n ? +(t.turn_sum / Math.max(t.games - t.errors, 1)).toFixed(2) : 0;
  t.a_share = n ? +((t.a_wins + t.a_tiebreak + 0.5 * t.draws) / n).toFixed(4) : 0;
  t.a_share_se = n ? +Math.sqrt(0.25 / n).toFixed(4) : 0;
  t.first_mover_share = t.decisive ? +(t.first_mover_wins / t.decisive).toFixed(4) : "";
  return t;
}

function writeRun(order, list) {
  const now = new Date(), started = opt.started ? new Date(opt.started) : now;
  // Brief 031 (amendment 7, H5): no unstamped results, no build-<n> fallback.
  if (!V.game) { console.error("board/version.js is not stamped: run tools/stamp-version.js first. Results are never filed without a version."); process.exit(1); }
  const version = V.game, kind = order.kind;
  const base = `${nyDate(started)}_${kind}_${order.id}`;
  const vdir = path.join(results, version);
  fs.mkdirSync(vdir, { recursive: true });
  let name = base, k = 2;
  while (fs.existsSync(path.join(vdir, name))) name = `${base}-${k++}`;
  const dir = path.join(vdir, name);
  fs.mkdirSync(path.join(dir, "tables"), { recursive: true });

  // games.csv: core columns first, then every other column any row has (new measures add columns, never rename)
  const extra = []; for (const r of list) for (const c of Object.keys(r)) if (!CORE.includes(c) && !extra.includes(c)) extra.push(c);
  const csv = toCsv(CORE.concat(extra), list);
  if (csv.length > 5e6) fs.writeFileSync(path.join(dir, "games.csv.gz"), zlib.gzipSync(csv)); else fs.writeFileSync(path.join(dir, "games.csv"), csv);

  // tables: outcomes per matchup, and each measure's number columns added up per matchup
  const mus = (order.matchups || []).map((mu) => ({ mu, list: list.filter((r) => r.matchup === mu.name) }));
  const out = mus.map(({ mu, list: l }) => Object.assign({ matchup: mu.name, a: mu.a, b: mu.b, rules: mu.rules, format: mu.format, lineups: mu.mix_a || mu.mix_b ? `${mu.mix_a || mu.mix || "mixed"} v ${mu.mix_b || mu.mix || "mixed"}` : mu.mix || "mixed" }, outcomes(l)));
  const ocols = ["matchup", "a", "b", "rules", "format", "lineups", "games", "a_wins", "b_wins", "a_tiebreak", "b_tiebreak", "draws", "unfinished", "errors", "holder_ko", "pull_ko", "tko", "tiebreak_win", "draw", "turn_limit", "games_with_pull", "avg_turn", "decisive", "first_mover_share", "a_share", "a_share_se"];
  fs.writeFileSync(path.join(dir, "tables", "outcomes.csv"), toCsv(ocols, out));
  const measureNames = [...new Set(list.flatMap((r) => Object.keys(r)))];
  for (const mname of Object.keys(MEASURES)) {
    if (ALWAYS.includes(mname) && mname === "outcome") continue;
    const cols = MEASURES[mname].columns.filter((c) => measureNames.includes(c) && !/_hist$/.test(c));   // histograms: their own table
    if (!cols.length) continue;
    const tab = mus.map(({ mu, list: l }) => { const t = { matchup: mu.name, games: l.length }; for (const c of cols) { const nums = l.map((r) => r[c]).filter((v) => typeof v === "number"); if (nums.length) t[c] = +nums.reduce((a, b) => a + b, 0).toFixed(3); else { const cnt = {}; for (const r of l) if (r[c] !== undefined && r[c] !== "") cnt[r[c]] = (cnt[r[c]] || 0) + 1; t[c] = Object.entries(cnt).map(([v, n]) => `${v}:${n}`).join(" "); } } if (mname === "timing") { t.bot_ms_max_turn = Math.max(0, ...l.map((r) => r.bot_ms_max_turn || 0)); if (cols.includes("bot_positions_max_turn")) t.bot_positions_max_turn = Math.max(0, ...l.map((r) => r.bot_positions_max_turn || 0)); /* F037-2-2: the worst, not the sum (tables filed before Brief 037-2 hold the sum) */ } return t; });
    if (mname === "stall") { fs.writeFileSync(path.join(dir, "tables", "stall.csv"), stallTable(mus, cols)); continue; }
    fs.writeFileSync(path.join(dir, "tables", mname + ".csv"), toCsv(["matchup", "games"].concat(cols), tab));
  }

  // Brief 037-2: every bot side-turn, per matchup: median, 95th percentile and worst, in positions and in milliseconds.
  if (measureNames.includes("bot_pos_hist") || measureNames.includes("bot_ms_hist")) fs.writeFileSync(path.join(dir, "tables", "sideturn.csv"), sideturnTable(mus));

  // run.json: the facts. Core fields, then anything else the order carried under `extra`.
  const coreOrder = ["id", "kind", "brief", "question", "tags", "matchups", "measures", "answer", "flags", "seed_name", "topic"];
  const extraFields = {}; for (const k of Object.keys(order)) if (!coreOrder.includes(k)) extraFields[k] = order[k];
  const run = { id: name, kind, version, build: V.build, commit: opt.commit || null, brief: order.brief || null, question: order.question,
    tags: order.tags || [], trigger: opt.trigger || "day", started: started.toISOString(), finished: now.toISOString(),
    games: list.length, seed_from: `tests/rng.js lab:${order.seed_name || order.id}:<matchup>, game number + seed_from`,
    scripts: ["sims/lab/play.js", "sims/lab/merge.js"], settings: { matchups: order.matchups, measures: order.measures || [] },
    failed: opt.failed || null, extra: Object.assign(extraFields, order.extra || {}) };
  fs.writeFileSync(path.join(dir, "run.json"), JSON.stringify(run, null, 1) + "\n");

  if (opt.hashes && fs.existsSync(opt.hashes)) fs.copyFileSync(opt.hashes, path.join(dir, "tables", "hashes.txt"));
  // SUMMARY.md: question, answer, key table, likely or proven, flags, replays. One screen.
  const errors = list.filter((r) => r.error), unknown = [...new Set(list.flatMap((r) => (r.unknown_measures || "").split(" ").filter(Boolean)))];
  const failed = opt.failed || (!list.length ? "no games were played" : errors.length ? `${errors.length} games stopped with an error (first: ${errors[0].error})` : null);
  const answer = failed ? `Failed: ${failed}.` : order.answer || autoAnswer(out);
  run.answer = answer;   // Brief 016: the index is rebuilt from run.json, so the answer lives here too
  fs.writeFileSync(path.join(dir, "run.json"), JSON.stringify(run, null, 1) + "\n");
  let s = `# ${order.id}\n\n**Question:** ${order.question}\n\n**Answer:** ${answer}\n\n`;
  s += `**Key table** (${version}, ${list.length} games; tiebreak wins counted apart from KOs and draws)\n\n`;
  s += "| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n";
  for (const t of out) s += `| ${t.matchup}: ${t.a} v ${t.b}, ${t.format}, ${t.lineups} | ${t.games} | ${t.a_wins} | ${t.b_wins} | ${t.a_tiebreak} | ${t.b_tiebreak} | ${t.draws} | ${pct(t.holder_ko, t.games)} | ${pct(t.pull_ko, t.games)} | ${pct(t.tko, t.games)} | ${pct(t.turn_limit, t.games)} | ${pct(t.games_with_pull, t.games)} | ${t.avg_turn} | ${t.first_mover_share === "" ? "-" : pct(t.first_mover_share, 1)} |\n`;
  if (opt.checks && fs.existsSync(opt.checks)) {
    // the checks that ran with it (release and nightly runs): one "name=outcome" per line
    const cl = fs.readFileSync(opt.checks, "utf8").split("\n").filter(Boolean).map((l) => l.split("="));
    fs.writeFileSync(path.join(dir, "tables", "checks.csv"), "check,outcome\n" + cl.map(([a, b]) => `${csvCell(a)},${csvCell(b)}`).join("\n") + "\n");
    const bad = cl.filter(([, o]) => o !== "success");
    if (!cl.length) bad.push(["no check ran"]);   // Brief 031-2: no check at all is not a pass
    // Brief 038: an expected check that never reported (the lab wrote "no_result" for it) is named as such.
    s += `\n**Checks:** ${bad.length ? `FAILED: ${bad.map(([a, o]) => (o === "no_result" ? `${a} (no result: cancelled or timed out)` : a)).join(", ")}` : `all ${cl.length} passed`} (\`tables/checks.csv\`${fs.existsSync(path.join(dir, "tables", "hashes.txt")) ? ", hashes in `tables/hashes.txt`" : ""}).\n`;
  }
  const sl = stallLines(mus);
  if (sl) s += `\n${sl}`;
  const hl = sortieLines(mus);   // Brief 040
  if (hl) s += `\n${hl}`;
  s += `\n**Likely or proven:** ${likely(out)}\n\n`;
  s += `**Flags raised:** ${order.flags && order.flags.length ? order.flags.join(", ") : "none"}${unknown.length ? `. Unknown measures skipped: ${unknown.join(", ")} (add them to sims/lab/measures.js)` : ""}\n\n`;
  s += `**Replay the odd games:** each row of \`games.csv\` has a \`replay\` link that opens that game on the board.\n${oddGames(list)}`;
  fs.writeFileSync(path.join(dir, "SUMMARY.md"), s);

  idx.rebuild(results);   // Brief 016 (F35): rebuilt from the run folders, never a line added, so results PRs can't jam
  return dir;
}
/** Brief 016: the stall table per matchup. Number columns: their total and their average over the games they apply to
    (blank cells left out); `limit_decided_by`: a count of each value. */
/** tables/sideturn.csv (Brief 037-2): per matchup, the side-turns the bots played and their median, 95th percentile and
    worst, in positions scored and in milliseconds. Median and 95th from the per-game histograms (within 2.2%,
    sims/lab/sideturn.js); worst exact (the timing measure's maximum). Blank where the run has no such data. */
function sideturnTable(mus) {
  const cols = ["matchup", "games", "side_turns", "pos_median", "pos_p95", "pos_worst", "ms_median", "ms_p95", "ms_worst"];
  const rows = mus.map(({ mu, list: l }) => {
    const ok = l.filter((r) => !r.error);
    const pos = ST.sum(ok.map((r) => r.bot_pos_hist || "")), ms = ST.sum(ok.map((r) => r.bot_ms_hist || ""));
    const q = (m, p, round) => { const v = ST.quantile(m, p); return v == null ? "" : round ? Math.round(v) : +v.toFixed(1); };
    const worst = (c) => { const v = ok.map((r) => r[c]).filter((x) => typeof x === "number"); return v.length ? Math.max(...v) : ""; };
    return { matchup: mu.name, games: l.length, side_turns: ok.reduce((a, r) => a + (Number(r.bot_turns) || 0), 0),
      pos_median: q(pos, 0.5, true), pos_p95: q(pos, 0.95, true), pos_worst: ST.count(pos) ? worst("bot_positions_max_turn") : "",
      ms_median: q(ms, 0.5), ms_p95: q(ms, 0.95), ms_worst: ST.count(ms) ? worst("bot_ms_max_turn") : "" };
  });
  return toCsv(cols, rows);
}

function stallTable(mus, cols) {
  const head = ["matchup", "games"], rowsOut = [];
  for (const c of cols) { if (c === "limit_decided_by") head.push(c); else head.push(c, c + "_avg", c + "_games"); }
  for (const { mu, list: l } of mus) {
    const t = { matchup: mu.name, games: l.length };
    for (const c of cols) {
      if (c === "limit_decided_by") { const cnt = {}; for (const r of l) if (r[c]) cnt[r[c]] = (cnt[r[c]] || 0) + 1; t[c] = Object.entries(cnt).map(([v, n]) => `${v}:${n}`).join(" "); continue; }
      const nums = l.map((r) => r[c]).filter((v) => typeof v === "number");
      t[c] = +nums.reduce((a, b) => a + b, 0).toFixed(3); t[c + "_games"] = nums.length; t[c + "_avg"] = nums.length ? +(t[c] / nums.length).toFixed(3) : "";
    }
    rowsOut.push(t);
  }
  return toCsv(head, rowsOut);
}
/** Brief 016: three stall lines under the key table, per matchup. The 5-side-turn cut is a starting point, not a definition. */
function stallLines(mus) {
  const avg = (l, c) => { const v = l.map((r) => r[c]).filter((x) => typeof x === "number"); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : "-"; };
  const lines = [];
  for (const { mu, list: l } of mus) {
    if (!l.some((r) => "quiet_end" in r)) continue;
    const tl = l.filter((r) => r.turn_limit === 1 || /^turn limit/.test(r.how || ""));
    const long = tl.filter((r) => typeof r.damage_quiet_end === "number" && r.damage_quiet_end >= 5).length;
    lines.push(`- ${mu.name}: first attack on turn ${avg(l, "first_attack_turn")} and last damage on turn ${avg(l, "last_damage_turn")} on average (turn-limit games: ${avg(tl, "first_attack_turn")} and ${avg(tl, "last_damage_turn")}). Turn-limit games end with ${avg(tl, "quiet_end")} side-turns without an attack or pull on average. ${pct(long, tl.length)} of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).`);
  }
  return lines.length ? `**Stalls** (\`tables/stall.csv\`):\n${lines.join("\n")}\n` : "";
}
/** Brief 040: holder sorties per matchup and brain (the holder_sorties measure): how often each side's holder left its
    own flag, split join / threatened / free, and how often the flag then lost HP or fell before it came back. */
function sortieLines(mus) {
  const sum = (l, c) => l.reduce((a, r) => a + (typeof r[c] === "number" ? r[c] : 0), 0);
  const lines = [];
  for (const { mu, list: l } of mus) {
    if (!l.some((r) => "hs_a_join" in r)) continue;
    const side = (w) => ["join", "threat", "free"].map((k) => `${k === "threat" ? "threatened" : k} ${sum(l, `hs_${w}_${k}`)} (hit ${sum(l, `hs_${w}_${k}_hit`)}, fell ${sum(l, `hs_${w}_${k}_fell`)})`).join(", ");
    lines.push(`- ${mu.name}: A (${mu.a}): ${side("a")}. B (${mu.b}): ${side("b")}.`);
  }
  return lines.length ? `**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):\n${lines.join("\n")}\n` : "";
}
function autoAnswer(out) {
  // Many matchups (a sweep): one line for the whole run; the per-matchup numbers are in tables/outcomes.csv.
  if (out.length > 6) {
    const vs = out.filter((t) => t.a !== t.b && t.games), mir = out.filter((t) => t.a === t.b && t.games);
    const best = vs.slice().sort((x, y) => y.a_share - x.a_share)[0], worst = vs.slice().sort((x, y) => x.a_share - y.a_share)[0];
    const games = out.reduce((n, t) => n + t.games, 0);
    return `${out.length} matchups, ${games} games (per-matchup numbers in tables/outcomes.csv).` +
      (vs.length ? ` A's share of games ranged from ${pct(worst.a_share, 1)} (${worst.matchup}) to ${pct(best.a_share, 1)} (${best.matchup}).` : "") +
      (mir.length ? ` Mirrors ended on the turn limit in ${pct(mir.reduce((n, t) => n + t.turn_limit, 0), mir.reduce((n, t) => n + t.games, 0))} of games.` : "");
  }
  return out.map((t) => t.a === t.b
    ? `${t.matchup}: mirror, ${pct(t.turn_limit, t.games)} ended on the turn limit, A/B ${t.a_wins + t.a_tiebreak}–${t.b_wins + t.b_tiebreak}`
    : `${t.matchup}: ${t.a} took ${pct(t.a_share, 1)} of games against ${t.b} (decisive ${t.a_wins}–${t.b_wins}, tiebreak ${t.a_tiebreak}–${t.b_tiebreak}, draws ${t.draws})`).join("; ") + ".";
}
function likely(out) {
  return out.map((t) => {
    if (!t.games) return `${t.matchup}: no games.`;
    const z = t.a_share_se ? (t.a_share - 0.5) / t.a_share_se : 0;
    if (t.a === t.b) return `${t.matchup}: a mirror, so the A/B split is a check on noise (${z >= 0 ? "+" : ""}${z.toFixed(1)} standard errors from even).`;
    return `${t.matchup}: ${Math.abs(z) >= 2 ? `a real difference at this sample, ${z.toFixed(1)} standard errors from even` : `within noise (${z.toFixed(1)} standard errors; F23 asks for 2+ at 1,000+ games before ruling)`}.`;
  }).join(" ") + " Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.";
}
function oddGames(list) {
  const lines = [], link = (r, why) => `- ${why}: seed ${r.seed} (${r.matchup}, game ${r.game}) ${/^http/.test(r.replay || "") ? `[watch](${r.replay})` : r.replay || ""}`;
  for (const r of list.filter((r) => r.error).slice(0, 3)) lines.push(link(r, "error: " + r.error));
  for (const r of list.filter((r) => r.end === "unfinished").slice(0, 3)) lines.push(link(r, "never finished"));
  for (const r of list.filter((r) => r.safety_stops > 0).slice(0, 2)) lines.push(link(r, `safety stop ${r.safety_stops}×`));
  const ok = list.filter((r) => !r.error && r.turns);
  if (ok.length) { const lo = ok.reduce((a, b) => (b.turns < a.turns ? b : a)), hi = ok.reduce((a, b) => (b.turns > a.turns ? b : a)); lines.push(link(lo, `shortest game (${lo.turns} turns, ${lo.how})`)); if (hi !== lo) lines.push(link(hi, `longest game (${hi.turns} turns, ${hi.how})`)); }
  return lines.join("\n") + "\n";
}

const written = [];
for (const file of orders) {
  const order = JSON.parse(fs.readFileSync(file, "utf8"));
  const list = rows.filter((r) => r.order === order.id);
  // Brief 036: a job order with no game played is never filed or moved, whatever the cause: it stays queued for the
  // next run (a run folder of 0 games and an order in studies/done/ would lose it, as on #41).
  if (!list.length) { process.stderr.write(`${order.id}: no game played, so nothing filed and the job order stays in the queue.\n`); continue; }
  written.push(writeRun(order, list));
  if (opt.move) { fs.mkdirSync(opt.move, { recursive: true }); fs.renameSync(file, path.join(opt.move, path.basename(file))); }
}
console.log(written.join("\n"));
