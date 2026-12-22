import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  await mkdir("test-results", { recursive: true });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.setDefaultTimeout(5000);
  await page.goto(process.env.DEMO_URL || "http://127.0.0.1:8539/", {
    waitUntil: "networkidle",
  });
  for (const width of [1340, 390, 320, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator("header").count(), 1);
    await page.locator("tbody tr").last().scrollIntoViewIfNeeded();
    assert.ok(
      await page.evaluate(
        () =>
          window.scrollY > 0 &&
          document.querySelector("header").getBoundingClientRect().bottom < 0,
      ),
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.setViewportSize({
      width,
      height: await page.evaluate(() => document.documentElement.scrollHeight),
    });
    await page.screenshot({ path: "test-results/" + width + ".png" });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert.equal(await page.locator("tbody tr").count(), 10);
    assert.equal(
      await page.evaluate(
        () =>
          document.querySelector("table").scrollWidth <=
          document.querySelector("[role=tabpanel]").clientWidth + 1,
      ),
      true,
      String(width),
    );
  }
  for (const width of [390, 1340]) {
    await page.setViewportSize({ width, height: 900 });
    await page.getByText("Реквизиты", { exact: true }).click();
    await page.getByText("buyer@example.com").waitFor();
    await page.keyboard.press("Escape");
    for (const step of [2, 3, 0, 1, 2]) {
      await page.getByRole("combobox").click();
      await page.getByRole("option").nth(step).click();
      await page.waitForTimeout(120);
      assert.equal(await page.locator("tbody tr").count(), 10);
      const link = page.getByRole("link", { name: /Скачать/ });
      if (step >= 2) {
        const downloading = page.waitForEvent("download");
        await link.click();
        const download = await downloading;
        const filename = step === 2 ? "invoice-demo.pdf" : "invoice-final.pdf";
        assert.equal(download.suggestedFilename(), filename);
        assert.deepEqual(
          await readFile(await download.path()),
          await readFile("public/invoices/" + filename),
        );
      } else assert.equal(await link.count(), 0);
      await page.getByRole("tab", { name: /В подборе/ }).click();
      assert.equal(await page.locator("tbody tr").count(), [10, 6, 1, 0][step]);
    }
    await page.getByRole("tab", { name: /Все/ }).click();
  }
  assert.deepEqual(errors, []);
  console.log("Проверены пять ширин, реквизиты, сценарии, фильтры и оба PDF");
} finally {
  await browser.close();
}
