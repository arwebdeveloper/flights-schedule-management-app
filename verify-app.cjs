const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto("http://127.0.0.1:3000", {
    waitUntil: "networkidle",
    timeout: 60000,
  });

  const title = await page.locator("h1").textContent();
  const buttons = await page.locator("button").count();
  const bodyText = (await page.locator("body").innerText()).slice(0, 500);
  await page.screenshot({ path: "artifacts-desktop.png", fullPage: false });
  await browser.close();

  console.log(JSON.stringify({ title, buttons, bodyText }, null, 2));
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
