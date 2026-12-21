// Brief 064's screenshots at 393 × 665, 2× pixels: the game menu with Rematch (your turn and the bot's), the confirm,
// the Lineup footer with Mirror, and the bot box after Mirror.   node sims/shots_064.js   → briefs/img/064/build/
"use strict";
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const out = path.join(__dirname, "..", "briefs", "img", "064", "build");
fs.mkdirSync(out, { recursive: true });
const url = "file://" + path.join(__dirname, "..", "board", "index.html") + "?shots=1";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 393, height: 665 }, deviceScaleFactor: 2, hasTouch: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const click = (sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
  const shoot = async (name) => { await page.waitForTimeout(200); await page.screenshot({ path: path.join(out, name + ".png") }); console.log(name); };
  const load = async () => { await page.goto(url); await page.waitForFunction(() => window.GGShots && document.querySelector('[data-act="new"]')); await page.waitForTimeout(150); };
  await load(); await page.evaluate(() => localStorage.clear()); await load();
  const fresh = async () => { await page.evaluate(() => { const G = window.GGShots; G.App.match = null; G.App.st = null; G.Store.clearLive(); G.show("home"); }); await click('[data-act="new"]'); await page.evaluate(() => { window.GGShots.App.setup.seed = "R28X-AJDH-DUP5"; window.GGShots.App.setup.first = "N"; window.GGShots.show("setup"); }); };

  // Lineup with Mirror (7v7, Open, you on North against the bot)
  await fresh();
  await page.evaluate(() => localStorage.setItem("gg.picks", JSON.stringify({ "std7:N": { keeper: null, counts: { HM: 1, LM: 2, HR: 1, LR: 1, HA: 1, LA: 1 } } })));
  await click('[data-act="setup-next"]');
  await shoot("01-lineup-footer-mirror");
  await click('[data-act="lineup-mirror"]');
  await page.evaluate(() => { const b = document.querySelector(".bp-blk"); if (b) b.scrollIntoView({ block: "end" }); });
  await shoot("02-bot-box-after-mirror");
  // Start, deploy as the bot would, play: the menu on your turn
  await click('[data-act="lineup-next"]'); await page.waitForTimeout(150);
  await page.evaluate(() => {
    const G = window.GGShots, A = G.App, Bot = window.GGBot, B = window.GGBrain.DEFAULT_BRAINS.brain5, rnd = G.E.seededRandom("shots");
    for (const id in A.brains) if (A.brains[id].settings) A.brains[id].settings.pauseMs = 0;
    for (const t of [A.st.first, A.st.first === "N" ? "S" : "N"]) if (A.st.phase === "deploy" && !A.st.deployed[t]) G.act({ type: "deploy", team: t, placements: Bot.deploy(A.st, t, B, rnd) });
    document.getElementById("cover").hidden = true; A.ui.cover = null; G.render();
  });
  await page.waitForFunction(() => { const s = window.GGShots.App.st; return s.phase === "play" && s.toMove === "N"; }, null, { timeout: 20000 });
  await page.waitForTimeout(400);
  await page.evaluate(() => window.GGShots.onAction("options", null));
  await shoot("03-menu-your-turn");
  // The confirm
  await page.evaluate(() => window.GGShots.onAction("menu-rematch", null));
  await page.waitForTimeout(100);
  await shoot("04-rematch-sheet-mid-game");
  await click('#sheet [data-act="rm-go"]');
  await shoot("05-confirm");
  await click('#dialog [data-dlg="cancel"]'); await click('#sheet [data-act="rm-cancel"]');
  // The bot's turn: the bot plays on under the menu, as it always has; for the picture it is paused (a dummy timer)
  await page.evaluate(() => { const G = window.GGShots; G.App.bot.timer = -1; G.act({ type: "end" }); G.onAction("options", null); });
  await shoot("06-menu-bot-turn");
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
