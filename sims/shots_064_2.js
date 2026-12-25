// Brief 064-2's screenshots at 393 × 665, 2× pixels: your Lineup screen's bot box (the bot's own squad, Pick and
// Mirror), the box after Mirror (Edit and Reset), and the bot's Pick lineup screen (Reset · Mirror · Done).
// node sims/shots_064_2.js   → briefs/img/064-2/build/
"use strict";
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const out = path.join(__dirname, "..", "briefs", "img", "064-2", "build");
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const url = "file://" + path.join(__dirname, "..", "board", "index.html") + "?shots=1";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, deviceScaleFactor: 2, hasTouch: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const click = (sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
  const shoot = async (name) => { await page.waitForTimeout(200); await page.screenshot({ path: path.join(out, name + ".png") }); console.log(name); };
  const toBox = () => page.evaluate(() => { const s = document.querySelector("#view-lineup .scroll"); s.scrollTop = s.scrollHeight; });
  const load = async () => { await page.goto(url); await page.waitForFunction(() => window.GGShots && document.querySelector('[data-act="new"]')); await page.waitForTimeout(150); };
  await load(); await page.evaluate(() => localStorage.clear()); await load();
  // 7v7, Open, you on South against the bot on North (the Editor's set-up)
  await page.evaluate(() => localStorage.setItem("gg.picks", JSON.stringify({ "std7:S": { keeper: null, counts: { HM: 1, LM: 2, HR: 1, LR: 1, HA: 1, LA: 1 } } })));
  await click('[data-act="new"]');
  await page.evaluate(() => { const G = window.GGShots, s = G.App.setup; s.seed = "R28X-AJDH-DUP5"; s.first = "N"; s.players.N.type = "bot"; s.players.S.type = "human"; G.show("setup"); });
  await click('[data-act="setup-next"]');
  await page.evaluate(() => { document.getElementById("cover").hidden = true; });
  await toBox(); await shoot("01-box-bot-own-squad");
  await page.evaluate(() => { const G = window.GGShots; G.App.mirrorAt = 0; });
  await click('[data-act="botpick-mirror"]'); await toBox();
  await shoot("02-box-after-mirror");
  await click('.bp-blk');
  await shoot("03-bot-screen-clear-mirror-done");
  // 13v13, the Editor's own case (three rows of chips)
  await page.evaluate(() => { const G = window.GGShots; G.App.match = null; G.App.st = null; G.Store.clearLive(); G.show("home"); });
  await click('[data-act="new"]');
  await page.evaluate(() => { const G = window.GGShots, s = G.App.setup; s.seed = "R28X-AJDH-DUP5"; s.first = "N"; s.format = "grand13"; s.players.N.type = "bot"; s.players.S.type = "human"; G.show("setup"); });
  await page.evaluate(() => { const b = document.querySelector('[data-seg="format"][data-val$="13"]'); if (b) b.click(); });
  await click('[data-act="setup-next"]');
  await page.evaluate(() => { document.getElementById("cover").hidden = true; });
  await toBox(); await shoot("04-box-13v13");
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
