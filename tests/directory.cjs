// Run directly with Node and a local Chrome installation. All HTTP traffic is intercepted.
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const publishedHTML = execFileSync(process.env.PYTHON || "python", [
  "-B", path.join(__dirname, "../scripts/build_directory.py"), "--stdout"
]);
const origin = "https://143709123.xyz";
const assets = ["/index.html", "/mark.svg", "/directory.css", "/preferences.js", "/directory.js", "/viewer.js"];

async function checkViewer(page, width, published) {
  const at = selector => page.locator(selector);
  const toggle = at("#toggleSidebar");
  const frame = await at("iframe").elementHandle();
  const mobile = width <= 800;
  const layout = await page.evaluate(() => {
    const bar = document.querySelector(".toolbar");
    const bounds = selector => [...bar.querySelectorAll(selector)]
      .map(el => el.getBoundingClientRect()).filter(r => r.width);
    const centers = bounds("svg, img, span, #currentTitle").map(r => r.y + r.height / 2);
    return {
      offset:Math.max(...centers) - Math.min(...centers),
      overflow:bar.scrollWidth > bar.clientWidth,
      target:Math.min(...bounds(".tool").map(r => Math.min(r.width,r.height)))
    };
  });
  assert(layout.offset <= 1 && !layout.overflow && layout.target >= (mobile ? 44 : 40),JSON.stringify(layout));
  const x = (await toggle.boundingBox()).x;
  await toggle.click();
  if (mobile) {
    assert.equal(await at("#sidebar").getAttribute("aria-modal"),"true");
    assert.equal(await at("#workspace[inert], #viewerHeader[inert]").count(),2);
    await page.keyboard.press("Escape");
    assert(await toggle.evaluate(el => el === document.activeElement));
  }
  assert(await at("#sidebar").isHidden());
  assert.equal((await at("iframe").boundingBox()).width,width);
  assert.equal((await toggle.boundingBox()).x,x);
  await toggle.click();
  assert(await frame.evaluate(el => el === document.querySelector("iframe")));
  assert(await at("#siteList [aria-current=page] > svg").isVisible());
  const colors = await at("#siteList a:not([aria-current]) .mini").evaluateAll(items =>
    new Set(items.map(el => getComputedStyle(el).color)).size);
  assert(colors >= 4);
  if (!mobile) {
    assert.equal((await at(".toolbar-start").boundingBox()).width,(await at("#sidebar").boundingBox()).width);
    if (published) {
      const accents = new Set();
      await at(".toolbar .settings").click();
      for (const value of ["jade","violet","amber","blue"]) {
        await at("input[value=" + value + "]").check();
        const background = el => getComputedStyle(el).backgroundColor;
        const color = await at("#external").evaluate(background);
        assert.equal(await at("#siteList [aria-current] .mini").evaluate(background),color);
        accents.add(color);
      }
      assert.equal(accents.size,4);
      await at(".done").click();
      await toggle.click();
      await page.reload();
      await at("#viewerHeader").waitFor();
      assert(await at("#sidebar").isHidden());
      await page.setViewportSize({width:800,height:640});
      await toggle.click();
      await at("#sidebar[aria-modal]").waitFor();
      await page.setViewportSize({width,height:750});
      await at("#sidebar").waitFor({state:"hidden"});
      await toggle.click();
    }
  }
}

async function check(browser, width, published) {
  const context = await browser.newContext({ viewport:{width,height:width === 320 ? 560 : 750}, colorScheme:"light", hasTouch:width < 500 });
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) {
      const asset = url.pathname === "/" ? "/index.html" : url.pathname;
      // An old /directory.css could stay in the browser up to four hours.
      // A deployed document must work even if all those cached assets are stale.
      if (published && asset === "/index.html") {
        return route.fulfill({body:publishedHTML, contentType:"text/html; charset=utf-8"});
      }
      if (published && asset !== "/mark.svg") return route.fulfill({body:"",status:410});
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
  await at("button[data-view=list]").click();
  await at("#search").fill("OSS 同步");
  assert.equal(await at(".project").count(),1);
  assert.equal(await at(".project").getAttribute("href"),"/software/oss-sync/");
  await at("[data-tab=机器人]").click();
  assert.equal(await at(".project").count(),0);
  await page.reload();
  assert.equal(await at("#search").inputValue(),"OSS 同步");
  assert.equal(await at("#results").getAttribute("data-view"),"list");
  await at("#empty button").click();
  assert.equal(await at(".project[data-repo=ArxivCBF]").count(),0);
  await at("button[data-view=grid]").click();
  const card = at(".project[data-repo=PubPaper]");
  const popup = page.waitForEvent("popup");
  await card.click();
  await (await popup).close();
  await at(".pin").first().click();
  await at("nav .settings").click();
  const geometry = await page.evaluate(() => {
    const center = el => {
      const rect = el.getBoundingClientRect();
      return rect.y + rect.height / 2;
    };
    const centers = selector => [...document.querySelectorAll(selector)].map(center);
    const offset = selector => Math.max(...centers(selector)) - Math.min(...centers(selector));
    const dialog = document.querySelector("#preferences");
    return {
      close:offset(".heading h2, .heading button"),
      menu:offset("nav a, nav .settings svg, nav .settings span"),
      arrows:document.querySelector("nav").textContent.includes("↗"),
      fields:getComputedStyle(dialog.querySelector("fieldset")).borderTopWidth,
      overflow:dialog.scrollWidth > dialog.clientWidth || dialog.scrollHeight > dialog.clientHeight,
      previews:document.querySelectorAll(".themes .preview").length
    };
  });
  assert(geometry.close <= 1 && geometry.menu <= 1, JSON.stringify(geometry));
  assert.equal(geometry.arrows,false);
  assert.equal(geometry.fields,"0px");
  assert.equal(geometry.overflow,false);
  assert.equal(geometry.previews,3);
  await at("input[value=system]").focus();
  await page.keyboard.press("ArrowRight");
  assert(await at("input[value=light]").isChecked());
  for (const value of ["dark", "blue", "sidebar"]) await at("input[value=" + value + "]").check();
  await at(".done").click();
  await page.reload();
  assert.equal(await at("html").getAttribute("data-theme"),"dark");
  assert.equal(await at("html").getAttribute("data-accent"),"blue");
  await card.click();
  await page.frameLocator("iframe").getByText("Project").waitFor();
  assert.equal(context.pages().length,1);
  assert.equal(await at("#sidebar").isVisible(),width > 800);
  await checkViewer(page,width,published);
  assert.equal(await at("#siteList h2").first().textContent(),"收藏");
  await at("#sideSearch").fill("CBF");
  await at("#siteList [data-repo=IEEECBF]").click();
  assert.equal(await at("#external").getAttribute("href"), "https://qianyuan1437.github.io/IEEECBF/");
  await page.goBack();
  await at("#currentTitle").filter({hasText:"PubPaper"}).waitFor();
  await page.goForward();
  await at("#currentTitle").filter({hasText:"CBF"}).waitFor();
  await page.reload();
  await at("#currentTitle").filter({hasText:"CBF"}).waitFor();
  await at("#home").click();
  await card.waitFor();
  await page.goto(origin + "/#site=https://another.invalid/");
  assert.equal(await at("iframe").count(),0);
  await at("nav .settings").click();
  await at("#reset").click();
  assert(await at("input[value=tab]").isChecked());
  await page.keyboard.press("Escape");
  assert(await at("nav .settings").evaluate(el => el === document.activeElement));
  assert.equal(await at(".pin").first().getAttribute("aria-pressed"),"true");
  await page.emulateMedia({colorScheme:"dark"});
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  await page.evaluate(() => localStorage.setItem("qy:favorites:1",JSON.stringify(["ArxivCBF"])));
  await page.goto(origin + "/#site=ArxivCBF");
  await page.reload();
  assert.equal(await at("#external").getAttribute("href"),"https://qianyuan1437.github.io/IEEECBF/");
  await at("#home").click();
  await at("[data-tab=收藏]").click();
  assert.equal(await at(".project").getAttribute("data-repo"),"IEEECBF");
  await at(".pin").click();
  assert(await at("#empty button").evaluate(el=>el===document.activeElement));
  assert.deepEqual(errors,[]);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({channel:"chrome"});
  try {
    for (const width of [1210,375,320]) {
      await check(browser,width,false);
      await check(browser,width,true);
      console.log("Passed source + deployment",width);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
