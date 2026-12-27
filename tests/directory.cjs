// Run directly with Node and a local Chrome installation. All HTTP traffic is intercepted.
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const origin = "https://143709123.xyz";
const assets = ["/index.html", "/mark.svg", "/directory.css", "/preferences.js", "/directory.js", "/viewer.js"];

async function check(browser, width) {
  const context = await browser.newContext({ viewport:{width,height:800}, colorScheme:"light" });
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) {
      const asset = url.pathname === "/" ? "/index.html" : url.pathname;
      if (assets.includes(asset)) return route.fulfill({path:path.join(__dirname,"../docs",asset)});
    }
    if (url.hostname === "api.github.com" || url.pathname === "/repos-data.json") {
      return route.fulfill({status:403,body:"{}"});
    }
    return route.fulfill({contentType:"text/html", body:"<p>Project</p>"});
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const at = selector => page.locator(selector);
  await page.goto(origin);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const card = at(".project[data-repo=ArxivCBF]");
  const popup = page.waitForEvent("popup");
  await card.click();
  await (await popup).close();
  await at(".pin").first().click();
  await at("nav .settings").click();
  for (const value of ["dark", "blue", "sidebar"]) await at("input[value=" + value + "]").check();
  await at(".done").click();
  await page.reload();
  assert.equal(await at("html").getAttribute("data-theme"),"dark");
  assert.equal(await at("html").getAttribute("data-accent"),"blue");
  await card.click();
  await page.frameLocator("iframe").getByText("Project").waitFor();
  assert.equal(context.pages().length,1);
  assert.equal(await at("#sidebar").isVisible(),width > 800);
  if (width <= 800) await at("#toggleSidebar").click();
  assert.equal(await at("#siteList h2").first().textContent(),"收藏");
  await at("#sideSearch").fill("CBF");
  await at("#siteList [data-repo=IEEECBF]").click();
  assert.equal(await at("#external").getAttribute("href"), "https://qianyuan1437.github.io/IEEECBF/");
  await page.goBack();
  await at("#currentTitle").filter({hasText:"arXiv"}).waitFor();
  await page.goForward();
  await at("#currentTitle").filter({hasText:"IEEE"}).waitFor();
  await page.reload();
  await at("#currentTitle").filter({hasText:"IEEE"}).waitFor();
  await at("#home").click();
  await card.waitFor();
  await page.goto(origin + "/#site=https://another.invalid/");
  assert.equal(await at("iframe").count(),0);
  await at("nav .settings").click();
  await at("#reset").click();
  assert(await at("input[value=tab]").isChecked());
  await page.keyboard.press("Escape");
  assert.equal(await at(".pin").first().getAttribute("aria-pressed"),"true");
  await page.emulateMedia({colorScheme:"dark"});
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  assert.deepEqual(errors,[]);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({channel:"chrome"});
  try {
    for (const width of [1280,375,320]) {
      await check(browser,width);
      console.log("Passed",width);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
