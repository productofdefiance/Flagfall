// @test job=board quick=yes release=yes night=no browser
/* Status page in a headless browser (Brief 044, Approved UI v11): both tabs at 393 px (phone) and 1280 px (desktop)
   load with no script error and no horizontal scroll; the pointer picks a version column and shows the hover card; the
   arrow keys move it and Esc closes it; on a phone a tap puts the card under the chart and a second tap closes it.
   Built from test_board.js's fixture and the real release runs in results/. No network.
   node sims/status/test_page_browser.js   (needs Playwright with Chromium, as board/tests/test_phone.js does) */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = require("playwright");
const B = require("./board.js");
const TR = require("./trends.js");

const TOP = path.join(__dirname, "..", "..");
let fails = 0;
const check = (name, ok, extra) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "\n      " + extra}`); if (!ok) fails++; };

let history = [];
try { history = require("../../tools/stamp-version.js").countAt(TOP, "HEAD", "HEAD").history; } catch (e) { history = []; }
const trends = TR.gather(require("./pinned.js").statusReader(TOP), history);   // Brief 044-3: pinned at v4.01.00
const facts = {
  now: "2026-12-12T12:05:00Z",
  main: { game: "v4.01.00", build: 37, rules: "v3.12", brain: "brain11" },
  nightly: { conclusion: "pass", time: "2026-12-12T01:24:00Z" },
  queue: { jobsWaiting: 4, oldestWaitMin: 55, labUsing: 17, checksWaiting: 0 },
  trends,
  results: [{ id: "2026-12-12_screen_s", date: "2026-12-12", kind: "screen", brief: "041", answer: "Arc Hit on an empty centre, 4,800 games: 5v5 ends on the turn limit more often. Filed as F041-1." }],
  flags: [
    { name: "F043-1", date: "12 Dec", status: "ASK", issue: "The Breakaway probe's Stamina loss breaks the standing floor check: a 3-Stamina unit can reach 0 before the floor.", fromPr: false, file: "flags/043.md", ref: "main" },
    { name: "F041-1", date: "11 Dec", status: "OPEN", issue: "At 5v5, rule set v3.12 ends on the turn limit more often than v3.11, a long line that has to be cut with an ellipsis on a narrow phone screen.", fromPr: false, file: "flags/041.md", ref: "main" },
    { name: "F020-5", date: "23 Nov", status: "TEST", issue: "Late in the game neither side guards its flag.", fromPr: false }],
  briefs: [{ num: "044", slug: "044-status-board", waitsOn: [], size: "none" }],
  prs: [
    { number: 127, title: "042 UI · Hex size readout (ZZ)", state: "open", draft: false, brief: "042", checks: "pass", review: null, size: "ZZ" },
    { number: 129, title: "043 Bot · Cavalry tuning (YY)", state: "open", draft: true, brief: "043", checks: "pass", review: null, size: "YY" },
    { number: 125, title: "012-2 Rules · Cavalry follow-ups (ZZ)", state: "merged", mergedAt: "2026-12-11T07:00:00Z", brief: "012-2", version: "v4.00.01" }],
  chats: [
    { file: "a.md", name: "FF UI v3.17.00 -", subject: "Review of brief 026, specials flow", opened: "2026-11-24 10:00 ET", status: "open", lastChange: "2026-11-24T15:00:00Z" },
    { file: "b.md", name: "FF UI v4.00.01 - Status board", subject: "Status page redesign", opened: "2026-12-11 10:00 ET", status: "open", lastChange: "2026-12-12T09:00:00Z" },
    { file: "c.md", name: "FF Bot v4.01.00", status: "closed", closed: "2026-12-12 09:00 ET", outcome: "brief 043 written", lastChange: "2026-12-12T09:00:00Z" }]
};
const board = B.buildBoard(facts);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "status-page-"));
const file = path.join(dir, "index.html");
fs.writeFileSync(file, B.renderHtml(board, B.boardJson(board, {})));

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [w, label] of [[1280, "desktop"], [393, "phone"]]) {
      for (const tab of ["status", "trends"]) {
        const page = await browser.newPage({ viewport: { width: w, height: 900 } });
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => { if (m.type() === "error" && !/fonts\.googleapis|ERR_|Failed to load resource/.test(m.text())) errors.push(m.text()); });
        await page.goto("file://" + file + (tab === "trends" ? "#trends" : ""));
        await page.waitForTimeout(150);
        const sw = await page.evaluate(() => document.documentElement.scrollWidth);
        check(`${tab} tab at ${w} px (${label}): no script error, no horizontal scroll (${sw} px wide)`, !errors.length && sw <= w, errors.join(" | "));
        if (tab === "status") {
          const order = await page.evaluate(() => ["sline", "needs", "results", "builds", "flags", "chats", "key"].map((c) => {
            const el = document.querySelector(".card." + c); return el ? [c, Math.round(el.getBoundingClientRect().top), Math.round(el.getBoundingClientRect().left)] : [c, -1, -1];
          }));
          const top = Object.fromEntries(order.map((x) => [x[0], x[1]])), left = Object.fromEntries(order.map((x) => [x[0], x[2]]));
          if (label === "phone") {
            const seq = ["sline", "needs", "results", "builds", "flags", "chats", "key"];
            check("phone order: status line, Needs you, Results, Builds, Open flags, Chats, Key", seq.every((c, i) => !i || top[seq[i - 1]] < top[c]), JSON.stringify(order));
          } else {
            check("desktop order: status line, Needs you, then Builds and Chats (left) beside Results (right), then Open flags and Key",
              top.sline < top.needs && top.needs < top.builds && Math.abs(top.builds - top.results) < 2 && left.results > left.builds && top.builds < top.chats && left.chats === left.builds &&
              top.flags > top.chats && top.key > top.flags, JSON.stringify(order));
            const width = await page.evaluate(() => Math.round(document.querySelector(".mn").getBoundingClientRect().width));
            check(`desktop: the page is at most 1080 px wide plus its padding (${width})`, width <= 1112);
          }
        } else if (label === "desktop") {
          const box = await page.locator('.cwrap[data-ind="fairness"] svg.ch-desktop').boundingBox();
          await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.6);
          const v1 = await page.locator('.cwrap[data-ind="fairness"] .hcard').getAttribute("data-version").catch(() => null);
          await page.mouse.move(box.x + box.width * 0.5, box.y + 4);   // the same column, its top: the whole column is the hit area
          const v1b = await page.locator('.cwrap[data-ind="fairness"] .hcard').getAttribute("data-version").catch(() => null);
          check("desktop: the pointer picks a version column and shows its card (anywhere in the column)", !!v1 && v1 === v1b, `${v1} / ${v1b}`);
          await page.focus('.cwrap[data-ind="stalls"]');
          await page.keyboard.press("ArrowLeft");
          const a = await page.locator('.cwrap[data-ind="stalls"] .hcard').getAttribute("data-version");
          await page.keyboard.press("ArrowLeft");
          const b = await page.locator('.cwrap[data-ind="stalls"] .hcard').getAttribute("data-version");
          const focus = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-ind"));
          check("desktop: the arrow keys move the card version by version, and the chart keeps the focus", a === trends.latest && b !== a && TR.verCmp(b, a) < 0 && focus === "stalls", `${a} → ${b}, focus ${focus}`);
          await page.keyboard.press("Escape");
          check("desktop: Esc closes the card", (await page.locator('.cwrap[data-ind="stalls"] .hcard').count()) === 0);
          await page.selectOption("#minor select", "v3.15.00");
          check("desktop: the picker shows an older version's run", (await page.locator("#minor select").inputValue()) === "v3.15.00" && /release-v3-15-00/.test(await page.locator("#minor .foot a").getAttribute("href")));
        } else {
          const wrap = page.locator('.cwrap[data-ind="fairness"]');
          await wrap.scrollIntoViewIfNeeded();
          const box = await page.locator('.cwrap[data-ind="fairness"] svg.ch-phone').boundingBox();
          check(`phone: the chart is full width and about 200 px tall (${Math.round(box.width)} × ${Math.round(box.height)})`, box.width > 300 && box.height > 180 && box.height < 220);
          await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.5);
          const card = page.locator('.cwrap[data-ind="fairness"] .hcard');
          const v = await card.getAttribute("data-version").catch(() => null);
          const cb = await card.boundingBox().catch(() => null);
          check("phone: a tap picks a version and the card appears under the chart", !!v && cb && cb.y >= box.y + box.height - 1, `${v} ${JSON.stringify(cb)}`);
          check("phone: the card's last line says how to move or close it", /Tap another version to move the card; tap the same one to close\./.test(await card.innerText()));
          await page.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.5);
          check("phone: a tap on the same version closes the card", (await card.count()) === 0);
          const labels = await page.locator('.cwrap[data-ind="stalls"] svg.ch-phone .mkt').count();
          check("phone: no marker labels on the charts", labels === 0);
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(fails ? `\n${fails} check(s) failed` : "\nAll status page browser checks passed");
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log("FAIL  the browser checks ran\n      " + (e && e.stack)); process.exit(1); });
