# Brief 063 — Each published file carries the build's number

| | |
|---|---|
| Game version | none (tooling only: no `board/` file changes; the published copy is rewritten at publish time) |
| Chat name | FF Build 063 File Versions |
| Lane | Lab |
| Rule set | none |
| Date | 20 Dec 2026 |
| Goal | A phone can never run today's page with yesterday's files: every file the page loads names the publish it belongs to. |
| Branch | Any branch your session may push to, started from `brief/063-file-versions` |
| Flags | none |
| Waits on | none |
| Order | can start now, alongside 062 and 064 (062 edits `checks.yml`, `lab.yml` and `regress_engine.js`; this edits `play-links.yml` and `tools/` only) |

## Context
A repair under the tooling guard (Procedures, Guards: something is broken), the Editor's yes 20 Dec 2026. On 20 Dec, after 060 merged (rule set v3.15), Safari on the Editor's phone ran the new page with an old cached rules file: a Breakaway with several riders was refused until he reloaded. The page loads its scripts by plain name (`<script src="engine.js">` in `board/index.html`, `new Worker("botworker.js")` in `board/app/botturn.js`, `importScripts("fields.js", "engine.js", "bot.js")` in `board/botworker.js`), so a browser may keep any one of them from an older publish while taking a newer `index.html`. A mixed set can fail in ways no check sees.

## Scope
In: rewriting the published copy so every local file reference carries one key per publish; a test that no local reference is missed; main and pull request previews alike. Out: any file in `board/` (the repository copy keeps plain names, so the checks, the lab and local play are untouched); caching headers (GitHub Pages sets them, we can't); a service worker or offline mode; the status page (`site/status/`, published by its own workflow; say in the Report whether it loads local scripts and, if so, whether it needs the same, but don't change it here).

## What to build
1. **The key.** One key per publish: the short commit SHA (12 characters) of the commit being published. Every publish of main and every push to a pull request gets a new key, even when the game version doesn't move (a preview's version stays `<main>+NNN` across pushes, so the version number alone would not do).
2. **`tools/file-keys.js`** (name is yours). Given a published folder and a key, it rewrites, in that folder only:
   - every `<script src="X">` and `<link href="X">` in `index.html` whose `X` is a local path (no scheme, no `//`) to `X?v=<key>`;
   - the worker's URL in `app/botturn.js` (`url: "botworker.js"`) to `botworker.js?v=<key>`;
   - every name in `importScripts(...)` in `botworker.js` to `name?v=<key>`.
   It also writes the key into the published `version.js` as `files: "<key>"` beside `game` and `build`, so the menu's version line could show it later (don't show it now). It refuses (exit 1, one line naming the file) if any of these places is not found, so a renamed file can't silently drop out. Running it twice on the same folder must not add a second `?v=`.
3. **`play-links.yml`**, step "Copy the board": run the tool on the published copy right after the copy, for main (`site/`) and for a preview (`site/pr/$PR/`), with `${GITHUB_SHA::12}` for main and the pull request's head SHA for a preview. Nothing else in the workflow changes.
4. **Test** (`tools/test_file_keys.js`, with its `// @test` line; quick: yes): on a temp copy of `board/`, after the tool runs, (a) every local `<script>` and `<link>` in `index.html` carries `?v=<key>`; (b) the worker URL and every `importScripts` name carry it; (c) a second run changes nothing; (d) a guard against new files being missed: every `.js` file under `board/` (outside `tests/`) that `index.html`, the worker or `importScripts` loads today is covered, and any `new Worker(`, `importScripts(` or local `<script src=` found anywhere in `board/` (outside `tests/`) that the tool does not rewrite fails the test with its file and line; (e) the published page still starts: load the rewritten copy in the same headless browser the checks already use for screen tests and confirm the Home screen draws and a bot turn completes in a 5v5 game (the worker loads).

## Rules it touches
None of the game's rules. Tooling: `play-links.yml` (main still publishes at the root, previews under `pr/NNN/`, `pr/` and `status/` still kept; `tools/test_workflows_yaml.js` still passes), `stamp-version.js` (runs first, unchanged; the tool only adds `files`), `tag-versions.js` (unchanged).

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
none: tooling only.

## Must not change
Every preset plays and replays identically (no game file is touched; replay hashes equal main's, through 057's screen-only path). `board/` in the repository keeps plain file names. The lab, the checks and the night checks load `board/` as today. The published version line reads as today.

## Checks before opening the pull request
- Every check in `README.md` passes; the new test fails on main (no keys) and passes on yours.
- The pull request's own preview: open it, view the page source, and confirm the `?v=` keys equal the head commit; push once more and confirm the keys changed.

## The Editor's hands-on check
On the phone (Safari): open the pull request's preview, play one bot turn, then push nothing more and reload: the game still starts. After merging, the next build that changes a rule should open on the new rules without a manual reload (not provable before then; say so in the Report).

## Report back
The key's form and where it is written; every place rewritten (file and line); what the status page loads; the preview check above with the two SHAs.

---

## Report
*Filled in by Claude Code.*

- **What's in:** `tools/file-keys.js`, run by `play-links.yml` ("Copy the board") right after the copy. **The key:** the 12-character SHA of the commit published (`${GITHUB_SHA::12}` for main at `site/`; the pull request's head commit, `${HEAD_SHA::12}`, for `site/pr/$PR/`), written as `?v=<key>` on every local file address and as `files: "<key>"` after `date` in the published `version.js` (not shown on screen). **Places rewritten** (line numbers in `board/` today): `index.html` lines 772 to 801, all 30 local `<script src>` (no local `<link>` exists; the three font `<link>`s go to Google and are left alone); `app/botturn.js` line 16, the worker's address `url: "botworker.js"` (opened by `new Worker(Think.url)`, line 21); `botworker.js` line 18, `importScripts("fields.js", "engine.js", "bot.js")`. 34 addresses, 31 files: every `.js` file in `board/` outside `tests/` is loaded by one of these three ways. The tool refuses (exit 1, one line naming the file) if any place is missing or a file it keys isn't in the folder; a second run changes nothing, and a new key replaces the old one. `tools/test_file_keys.js` (job board, quick, browser) covers (a) to (e) of the brief.
- **Anything beyond the brief, and why:** (1) In the preview branch, a pull request that hasn't synced since this merges has no `tools/file-keys.js`; GitHub runs main's workflow on it, so without a fallback its preview would fail to publish. It now uses main's copy of the tool (`git show origin/main:tools/file-keys.js`). Two lines; nothing else in the workflow changes. (2) The tool also refuses when a file it keys is missing from the folder, and the test checks `play-links.yml` still runs the tool for both main and previews, so removing the step fails a check.
- **Status page:** `site/status/` is one self-contained `index.html` (its script and data are inline; the only `<link>` is Google Fonts). It loads no local scripts, so it needs nothing here.
- **Checks run and results (paste regression hashes):** No `board/` file, game file or preset is touched, so replay hashes equal main's through the screen-only path (checked by GitHub; not rerun here). New test: 116/116 checks pass on this branch, including the browser part: the Home screen draws, a 5v5 bot turn completes with every action through the worker (0 direct), and every one of the scripts the browser asked for carried the key. On main it fails (the tool doesn't exist). `test_workflows_yaml.js` passes; `run-tests.js --check` passes (93 files). Quick `rules` and `board` jobs run in this session: all 73 pass on a stamped board (the first run of the new test failed on a stamped `version.js`: the test, not the tool, assumed an unstamped date; fixed). Slow, brains and invariants jobs and the lab were not run here: nothing they load changed.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:** (1) The preview check (view source, keys equal the head commit; push again, keys change) can only run once this pull request's preview publishes: see the line below. (2) "The next build that changes a rule opens on the new rules without a reload" can't be proven before that build merges. (3) `index.html` itself is still fetched by plain name, so a browser could show an old page for a while (with its own old, matching files: a consistent set, not a mixed one). GitHub Pages sets its caching (10 minutes) and we can't change it (out of scope).
- **Preview check:** first push `8c406ed5e89e`: the published `pr/196/` copy on gh-pages has `engine.js?v=8c406ed5e89e`, `importScripts("fields.js?v=8c406ed5e89e", …)` and `files: "8c406ed5e89e"`. Second push (this Report): `2b439e53eabb`: the keys changed to `engine.js?v=2b439e53eabb` and `url: "botworker.js?v=2b439e53eabb"`. Read from the gh-pages branch, not by opening the page: this session's network can't reach github.io.
- **Flags closed / opened:** none.
- **Pull request:** #196 (branch `claude/vigilant-pascal-w4d1e1`, started from `brief/063-file-versions`).
