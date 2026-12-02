import { chromium } from "playwright";
import assert from "node:assert/strict";

const base = (process.env.TEST_URL || "http://localhost:5173").replace(/\/$/, "");
const cases = [
  ["", "programme-trailer-vf.mp4", 1920, 1080, 64.75, "fr"],
  ["", "programme-trailer-veng.mp4", 1920, 1080, 64.75, "en"],
  ["maestro", "maestro-teaser.mp4", 1920, 1080, 20.308],
  ["signal", "signal-teaser.mp4", 1920, 1080, 55],
  ["la-fee-des-roberts", "boob-fairy-trailer.mp4", 2048, 1152, 59.208],
  ["tuna-tartare", "tuna-tartare-trailer.mp4", 1920, 1080, 60.667],
  ["jeanne-jean-jean", "jeanne-jean-jean-trailer.mp4", 3840, 2160, 41.833],
  ["2-love", "2-love-trailer.mp4", 1998, 1080, 44.76],
];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  headless: true,
  args: ["--no-sandbox", "--autoplay-policy=document-user-activation-required"],
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: "localhost,127.0.0.1" } } : {}),
});
const context = await browser.newContext();
let emailRequests = 0;
await context.route("https://formsubmit.co/**", async (route) => {
  emailRequests++;
  await route.abort();
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  for (const [slug, filename, width, height, duration, lang = "fr"] of cases) {
    const response = await page.goto(base + (slug ? "/programme/" : "/"), { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200, `Page failed: ${slug || "home"}`);
    await page.getByRole("button", { name: lang.toUpperCase(), exact: true }).click();
    if (slug) await page.locator(`.film-card[href$="/programme/${slug}"]`).click();
    const video = page.locator(slug ? ".film-video video" : ".home-trailer video");
    await page.waitForFunction(() => {
      const element = document.querySelector(".film-video video, .home-trailer video");
      if (element?.error) throw new Error(`Video error ${element.error.code}: ${element.error.message}`);
      return element?.readyState >= 1;
    }, null, { timeout: 60000 });
    assert.ok(new URL(await video.evaluate(element => element.currentSrc), base).pathname.endsWith(`/videos/${filename}`));
    const metadata = await video.evaluate((element) => ({ width: element.videoWidth, height: element.videoHeight, duration: element.duration }));
    assert.deepEqual([metadata.width, metadata.height], [width, height], `Resolution changed: ${filename}`);
    assert.ok(Math.abs(metadata.duration - duration) < 0.1, `Duration changed: ${filename}`);
    assert.equal(await video.getAttribute("controls"), "");
    await page.waitForFunction((muted) => {
      const element = document.querySelector(".film-video video, .home-trailer video");
      return !element.paused && element.muted === muted && element.currentTime > 0.25;
    }, !slug, { timeout: 60000 });
    await video.evaluate((element) => element.pause());
    for (const fraction of [0.5, 0.95]) {
      await video.evaluate((element, fraction) => { element.currentTime = element.duration * fraction; }, fraction);
      await page.waitForFunction((fraction) => {
        const element = document.querySelector(".film-video video, .home-trailer video");
        if (element.error) throw new Error(element.error.message);
        return !element.seeking && element.readyState >= 2 && Math.abs(element.currentTime - element.duration * fraction) < 0.15;
      }, fraction, { timeout: 60000 });
    }
    console.log(`${filename}: ${metadata.width}×${metadata.height}, ${slug ? "one-click playback with sound" : "muted autoplay"} and middle/end seeking passed`);
  }
  for (const mobile of [false, true]) {
    const directContext = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : {});
    await directContext.route("https://formsubmit.co/**", async route => { emailRequests++; await route.abort(); });
    const directPage = await directContext.newPage();
    await directPage.goto(base + "/programme/maestro/");
    await directPage.waitForFunction(() => document.querySelector("video")?.readyState >= 1);
    assert.ok(await directPage.locator("video").evaluate(element => element.paused));
    await directPage.getByRole("button", { name: "Lire : Teaser de Maestro", exact: true }).click();
    await directPage.waitForFunction(() => {
      const element = document.querySelector("video");
      return !element.paused && !element.muted && element.currentTime > .25;
    });
    assert.equal(await directPage.locator(".video-start").count(), 0);
    await directPage.goto(base + "/");
    for (const lang of ["fr", "en", "fr"]) {
      if (lang === "en" || await directPage.locator("html").getAttribute("lang") === "en") {
        await directPage.getByRole("button", { name: lang.toUpperCase(), exact: true }).click();
      }
      const expected = lang === "fr" ? "programme-trailer-vf.mp4" : "programme-trailer-veng.mp4";
      await directPage.waitForFunction((filename) => {
        const element = document.querySelector(".home-trailer video");
        return element?.currentSrc.includes(filename) && element.muted && !element.paused && element.currentTime > .25;
      }, expected);
      await directPage.locator(".home-trailer-expand").click();
      await directPage.waitForFunction(() => document.fullscreenElement?.matches(".home-trailer video"));
      await directPage.evaluate(() => document.exitFullscreen());
    }
    console.log(`${mobile ? "Mobile" : "Desktop"}: direct-page play button, both homepage autoplay versions and fullscreen passed`);
    await directContext.close();
  }
  assert.equal(emailRequests, 0, "No FormSubmit requests may be made");
  assert.deepEqual(errors, []);
  console.log(`Both V4 homepage trailers and all six original-resolution film videos work at ${base}; zero FormSubmit requests.`);
} finally {
  await browser.close();
}
