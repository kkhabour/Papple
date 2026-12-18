import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
mkdirSync("images", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text().slice(0, 200));
  });
  for (const [width, height, theme, name] of [
    [1440, 930, "dark", "Components"],
    [390, 844, "light", "Components"],
    [1440, 930, "dark", "Button"],
    [390, 844, "light", "Button"],
    [1440, 930, "light", "Button"],
  ]) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto(
      "http://localhost:" + (process.env.DOCS_PORT || 4820) + "/#/" + name,
    );
    await page.evaluate((t) => {
      localStorage.pappleTheme = t;
    }, theme);
    await page.reload();
    await page
      .waitForSelector(name === "Components" ? ".tile .pp-btn" : ".sample", {
        timeout: 8000,
      })
      .catch(() => console.log("No preview"));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(420);
    console.log(
      width,
      theme,
      await page.title(),
      await page.evaluate(() => document.documentElement.scrollWidth),
    );
    await page.screenshot({
      path: "images/" + name + "-" + width + "-" + theme + ".png",
    });
  }
} finally {
  await browser.close();
}
