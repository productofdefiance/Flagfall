# Results

Every simulation run lands here, one folder per run, all in the same shape. The design chat reads these; the Editor reads the summaries when he wants to. Start with `INDEX.md` (newest first) or `index.csv` (the same list for scripts).

## The layout
```
results/
  README.md       this file
  INDEX.md        one line per run, newest first, written automatically
  index.csv       the same list: id, date, version, kind, brief, tags, question, answer, path (more columns may follow)
  nightly.csv     quiet nights ("no change, passed"), which have no run folder (Brief 016)
  v3.05.02/       runs grouped under the game version they tested
    2026-11-18_screen_lab-dry-run/
  pre-v3.05.00/   the studies from before the lab (data/sim_study6–10), moved as they were; see its README
```

## Folder names
`YYYY-MM-DD_kind_short-topic`:
- the date it ran, in New York time;
- the kind (below);
- the topic: the job order's `id`, lowercase with hyphens.

A second run of the same thing on the same day gets `-2`, then `-3`. The version folder is the board's game version when the run started, as stamped by `tools/stamp-version.js` (Brief 031): main's counted number, or a pull request's label `<version>+NNN` (for example `v3.20.01+029`, the version being main's at the last commit the branch contains), which never changes, so nothing needs refiling. The lab refuses to file results from an unstamped board. A build's branch never carries `INDEX.md` or `index.csv`: main's are rebuilt by the next results pull request.

## Kinds
An open list: to add a kind, add a line here. No code refuses a kind it doesn't know.

| Kind | What it is |
|---|---|
| `screen` | A quick daytime look, up to about 200 games per side. Not enough to rule on (F23). |
| `study` | A big run answering one question from a brief, usually overnight, 1,000+ games per side. |
| `release` | A version's final exam: the baseline table at 1,000 games per format, newest rule set, default brain mirror. One per version that changed a game file (Brief 031). |
| `same` | A version on `main` whose games are the same as a filed release run (same game key, no new rules or brain): one line in `results/same.csv` and the index, `same games as <that version>`, linking to its run (Brief 031). |
| `nightly` | The health check on `main`. When `main` hasn't changed since the last passing night, only an INDEX line ("no change, passed"). |
| `experiment` | Anything else, including tests of the lab itself. |

## Files in every run folder
- **`SUMMARY.md`**: read first. Always in this order: the question; the answer in one line; the key table; likely or proven; flags raised; how to replay the odd games. One screen at most. Tiebreak wins are always counted apart from KOs and draws.
- **`run.json`**: the facts. Core fields: `id`, `kind`, `version`, `build`, `commit`, `brief`, `question`, `tags`, `trigger` (night, day or pull request), `started`, `finished`, `games`, `seed_from`, `scripts`, `settings` (the matchups and measures). Anything else goes under `extra`. New fields are allowed; nothing breaks on a field it doesn't know.
- **`games.csv`**: one row per game. Core columns, always first and never renamed or removed: `seed`, `version`, `rules`, `format`, `lineup_n`, `lineup_s`, `brain_n`, `brain_s`, `first`, `winner`, `how`, `turns`, `flag_damage_n`, `flag_damage_s`, `units_lost_n`, `units_lost_s`, `replay`. Every measure adds its own columns after them. Over about 5 MB it is saved gzipped as `games.csv.gz`.
- **`tables/`**: the totals behind the summary, as CSV. `outcomes.csv` (the baseline table per matchup) is always there; each measure adds its own table.

What's kept: all of the above, in the repository, for good. Turn-by-turn logs aren't kept: the seed rebuilds any game.

### Column meanings
- `flag_damage_n` is the damage North did to South's flag (hits on South's holder count, as the tiebreak counts them, F20); `units_lost_n` is North's unit cap (UC) lost.
- `winner` is N, S, `draw` or `unfinished`; `how` is the engine's own words ("KO", "TKO", "turn limit, more pull damage", ...).
- `replay` opens that game on the live board, set up and playing, including a brain's changed settings (Brief 019). Since Brief 012 it also carries a squad rule, each side's own lineup and any rule switches turned off or numbers changed for the run, so every row replays (older rows that read "not replayable" stay as they were).
- `squad` (Brief 012): the squad rule the matchup played under, when not Open.
- `a_side` is the side brain A played. `a_result` is `win`, `loss`, `win_tiebreak`, `loss_tiebreak`, `draw` from A's side.
- The measures and their columns are listed in `sims/lab/measures.js`, each with a line saying what it counts.
- `bot_pos_hist` and `bot_ms_hist` (Brief 037-2, part of `timing`): every bot side-turn of the game, in positions scored and in milliseconds, as a small histogram (`sims/lab/sideturn.js`: "index:count" pairs, 16 buckets per doubling, `z` for 0). Added after the old timing columns, which are unchanged. Runs before Brief 037-2 don't have them.
- `tables/sideturn.csv` (Brief 037-2): per matchup, the side-turns the bots played and their median, 95th percentile and worst, in positions (the same on any machine) and milliseconds (the machine that ran it). Median and 95th from the histograms, within 2.2%; worst exact.

## How a run is made
1. A **job order** (a small JSON file) goes in `studies/queue/`. The design chat writes them in briefs; Code writes them during a build.
2. The **lab** (`.github/workflows/lab.yml`) plays it on GitHub: every night after `main`'s night checks, on demand ("Run workflow"), or in a pull request that adds a job order. It splits the games over up to 20 machines, merges them, writes the run folder and the INDEX line, and moves the job order to `studies/done/`.
3. On `main`, the results reach `main` through an automatic pull request that may only change `results/` and `studies/`, and merges itself once the checks pass. Its head branch is `lab/…`: it runs `checks` (once, its own run, when the lab's key is in use) and the status board, and no play link, night checks or lab run (Brief 027).

### A job order
```json
{
  "id": "brain6-vs-brain5",
  "kind": "study",
  "brief": "007",
  "question": "Does Brain 6 beat Brain 5 in at least three of the four formats?",
  "tags": ["brain6", "brain5"],
  "measures": ["evade", "clock", "light"],
  "matchups": [
    { "name": "balanced-7", "a": "brain6", "b": "brain5", "rules": "v3.4", "format": "std7", "mix": "mixed", "games": 1000 },
    { "name": "light-5", "a": "brain6", "b": "brain5", "rules": "v3.4", "format": "blitz5", "mix": "light", "games": 1000 }
  ]
}
```
- `a`, `b`: brain ids on the board. `id:key=value,...` changes a setting for a sweep. Since Brief 019 the watch link carries the change (`n=brain7:stormLead=1`), so those games replay on the board too.
- `format`: the board's format id (`blitz5`, `std7`; `s9`, `s13` with a rule set that has mounted units). `mix`: the Teams screen's mix for both sides (`mixed` = the balanced lineup, `light`, `heavy`, `open` = the brain's own squad, `random`, `default`); `mix_a` / `mix_b` set one side. Where the rule set names default lineups for the size (`lineups: { 9: [...], 13: [...] }`, v3.11 on), `default`, `open` and `mixed` all field them; elsewhere `default` is `mixed` (Brief 012).
- `squad` (Brief 012): a squad rule for both sides (`open`, `light`, `heavy`, `foot`, `cavalry`, `random`); the bots pick inside it. `lineup_a` / `lineup_b`: brain A's or B's own lineup as a card list (`["HC", "LC", "HM", ...]` or `"HC LC HM ..."`), checked by `board/squad.js` before the run starts.
- `switches_off` (Brief 015) and `set` (Brief 011): a sim-only copy of the rule set, with switches turned off (`["flagBlocksLine"]`) or numbers changed (`{ "specials.arrowStorm.mult": 1.5 }`). Since Brief 012 the replay link carries them (`off=`, `set=`), so these games replay on the board too.
- Brain A plays each side and each move order equally, unless the matchup sets `a_side` or `first`.
- `games` per matchup; `seed_from` (default 0) shifts the seeds; `seed_as` (Brief 019) deals a matchup the seeds of another matchup name, so many matchups in one order can play the same deals. Seeds come from `tests/rng.js` (`lab:<order id>:<matchup name>`, game number), so the same order always plays the same games.
- `measures`: names from `sims/lab/measures.js`, for the whole order or per matchup. `outcome` and `timing` are always collected. An unknown name is skipped and the summary says so.
- Optional: `answer` (the one-line answer, if already known), `flags`, `seed_name`, and anything else (kept in `run.json` under `extra`).

## Adding to the structure
Extend, never rename:
- a new **kind**: a line in the table above;
- a new **measure**: an entry in `sims/lab/measures.js` (its columns join `games.csv` and it gets its own table);
- a new **field** in `run.json` or a new **column** in `index.csv`: just write it; readers ignore what they don't know.
- New formats (9v9), units (Cavalry), specials and brains need no change here: they're values in the core columns.

## The index is rebuilt, never edited (Brief 016, F35)
`INDEX.md` and `index.csv` are rebuilt from every run folder's `run.json` (and `nightly.csv`) each time the lab files a run: newest date first, then the run that finished last. Two results pull requests can then never leave a conflict that stays: when one falls behind `main`, the `results refresh` workflow (hourly, and on pushes to `main`) merges `main` into it and rebuilds both files (`node sims/lab/index.js --rebuild`). Don't edit either file by hand.

## The Editor's own games (Brief 016)
`node sims/lab/record.js <record.json> [more.json ...] --out <file.csv>` runs copied match records (Matches → **Copy match record for Claude**) through the same measures as lab games: one row per match, the same columns, stall columns included. A record whose moves don't replay to the result it saved is skipped and named, never guessed. `sims/moments/` reads one match closely (Brief 065).

Human match records are private (Brief 065): keep them, and the csv made from them, outside this repository.
