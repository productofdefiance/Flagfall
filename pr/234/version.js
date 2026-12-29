/* Flagfall Arena — version numbers (Brief 003, Brief 007, Brief 031).
   STAMPED WHEN PUBLISHED; NEVER EDIT BY HAND. The repository keeps `game`, `build` and `date` at null: no pull request
   carries a number. tools/stamp-version.js counts the number from the order builds merged into main and writes it into
   the published copy (main: "v3.20.01", Build 26; a pull request's preview: the label "v3.20.01+031", build null).
   An unstamped board shows "dev" where the version goes, so a missed stamp is visible rather than wrong.
   `preview` also stays null here; the play-link workflow sets it (for example "PR #6") on preview copies only.
   `briefs` (Brief 032) is stamped too: the version each brief got when it merged ({ "031": "v3.20.01" }), so a replay
   link labelled "v3.20.01+030" from a build's own lab run counts as the version brief 030 got once it has merged. */
(function (root) {
  const VERSION = { game: "v4.14.00+067", build: null, date: "2026-12-28", files: "2f0fdd0005b3", preview: "PR #234", briefs: {"031":"v3.20.01","032":"v3.20.02","030":"v3.21.00","031-2":"v3.21.00","034":"v3.22.00","036":"v3.22.00","037":"v3.22.00","035":"v3.22.01","037-2":"v3.22.01","036-2":"v3.22.01","037-3":"v3.22.01","033":"v3.23.00","038":"v3.23.00","039":"v3.24.00","040":"v3.25.00","012":"v4.00.00","012-2":"v4.00.01","012-3":"v4.00.02","041":"v4.01.00","044":"v4.01.00","042":"v4.01.01","044-2":"v4.01.01","045":"v4.01.02","043":"v4.02.00","047":"v4.02.00","048":"v4.02.00","046":"v4.03.00","044-3":"v4.03.00","047-2":"v4.03.00","049":"v4.04.00","047-3":"v4.04.00","047-4":"v4.04.00","052":"v4.04.01","050":"v4.05.00","053":"v4.06.00","057":"v4.06.00","056":"v4.06.01","051":"v4.07.00","054":"v4.08.00","058":"v4.08.01","059":"v4.09.00","061":"v4.09.00","060":"v4.10.00","062":"v4.10.01","064":"v4.11.00","063":"v4.11.00","064-2":"v4.11.01","066":"v4.11.02","055":"v4.12.00","065":"v4.12.00","065-2":"v4.12.00","070":"v4.12.00","070-2":"v4.12.00","065-4":"v4.12.00","065-3":"v4.12.00","068":"v4.13.00","071":"v4.13.01","071-2":"v4.13.02","069":"v4.14.00"} };
  /** "Playtest board · v3.09.01 · Build 13 · Rules v3.6" (CLAUDE.md: the version, with the build in small type); a
      preview copy also says which pull request it is; an unstamped board says "dev". */
  VERSION.line = function (newestRules, V) {
    V = V || VERSION;
    return ["Playtest board", V.game || "dev", V.build ? `Build ${V.build}` : null, V.preview ? `Preview of ${V.preview}` : null, newestRules ? `Rules ${newestRules}` : null].filter(Boolean).join(" · ");
  };
  /** What a saved match was started on: its game version, or its build number for matches saved before Build 7
      (never a guessed version). Null when it recorded neither. */
  VERSION.startedOn = function (m) {
    if (!m) return null;
    if (m.game) return m.game;
    return m.build ? `Build ${m.build}` : null;
  };
  /** " · v3.09.01 · Build 13", plus what a match was started on when that differs ("started on Build 6"). */
  VERSION.note = function (m, V) {
    V = V || VERSION;
    const now = [V.game || "dev", V.build ? `Build ${V.build}` : null].filter(Boolean).join(" · ");
    const was = VERSION.startedOn(m);
    return ` · ${now}` + (was && was !== (V.game || `Build ${V.build}`) ? ` (started on ${was})` : "");
  };
  /** The version a label stands for (Brief 032, M10): "v3.20.01+030" is the version brief 030 got once it has merged;
      any other label (a plain version, an unmerged brief's label) stands for itself. */
  VERSION.resolve = function (label, V) {
    V = V || VERSION;
    const m = /^v\d+\.\d{2}\.\d{2}\+(\d{3}(?:-\d+)?)$/.exec(String(label || ""));
    return m && V.briefs && V.briefs[m[1]] ? V.briefs[m[1]] : label;
  };
  /** True when a watch link's version label is not this board's version (the "A different version" warning). */
  VERSION.differs = function (label, V) {
    V = V || VERSION;
    return !!(label && V.game && label !== V.game && VERSION.resolve(label, V) !== V.game);
  };
  if (typeof module !== "undefined") module.exports = VERSION; else root.GGVersion = VERSION;
})(this);
