// Opt-in live check. Run after publishing the directory and the child sites.
// The existing directory.cjs suite stays offline and deterministic.
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const assert = require("node:assert/strict");

const base = "https://143709123.xyz/";
const projects = ["VideoRotator", "OpenSpeak", "KeyboardLock", "PubPaper", "osssync",
  "TechNews", "ArmTool", "ArmPos-Show", "IEEECBF", "Dayloom", "Q2A2Control",
  "modern-control-interview-qa", "embodied-interview-qa-learning", "moveit-jazzy-guide"];

async function checkProject(context, repo) {
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  try {
    await page.goto(base + "#site=" + repo, {waitUntil:"domcontentloaded"});
    const site = page.frameLocator("#frameHost iframe");
    await site.locator("body").waitFor();
    const links = site.locator("a[href]");
    await links.first().waitFor({state:"attached"});
    const unsafe = await links.evaluateAll(nodes => nodes.filter(a =>
      /^https?:$/.test(a.protocol) && a.origin !== location.origin &&
      !(a.target === "_top" && a.href === "https://143709123.xyz/") &&
      (a.target !== "_blank" || !(a.relList.contains("noopener") || a.relList.contains("noreferrer")))
    ).map(a => a.href));
    assert.deepEqual(unsafe, [], repo + ": external links must not replace the project iframe");

    if (["VideoRotator","OpenSpeak","KeyboardLock"].includes(repo)) {
      const url = "https://github.com/QianYuan1437/" + repo + "/releases";
      const anchor = site.locator('a[href="' + url + '"]').first();
      const before = await anchor.evaluate(a => a.ownerDocument.URL);
      const [popup] = await Promise.all([context.waitForEvent("page", {timeout:30000}),anchor.click()]);
      try {
        await popup.waitForURL(url, {waitUntil:"domcontentloaded",timeout:30000});
        assert.match(await popup.title(), /Releases/);
        assert.equal(await popup.evaluate(() => window.opener === null), true);
        assert.equal(await anchor.evaluate(a => a.ownerDocument.URL), before);
      } finally { await popup.close(); }
    }
    console.log(repo, "passed");
  } finally { await page.close(); }
}

(async () => {
  // Playwright normally hides classic Windows scrollbar tracks in headless mode.
  const browser = await chromium.launch({
    channel:process.env.BROWSER_CHANNEL || "chrome", ignoreDefaultArgs:["--hide-scrollbars"]
  });
  try {
    const context = await browser.newContext({locale:"zh-CN"});
    for (const repo of projects) await checkProject(context,repo);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
