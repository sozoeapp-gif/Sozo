const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
test("Sozo entry screens", { timeout: 120000 }, async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const pages = await Promise.all(
      ["customer", "driver", "admin"].map(async (role, i) => {
        const page = await browser.newPage({
          viewport:
            i === 2
              ? { width: 1440, height: 960 }
              : { width: 390, height: 844 },
        });
        page.setDefaultTimeout(15000);
        page.on("pageerror", (e) => console.log(role, e.message.slice(0, 300)));
        await page.goto("http://localhost:" + (8091 + i), {
          timeout: 80000,
          waitUntil: "domcontentloaded",
        });
        await page
          .getByText(["Where to?", "You’re offline", "Operations"][i], {
            exact: true,
          })
          .first()
          .waitFor({ timeout: 60000 });
        if (process.env.TEMP)
          await page.screenshot({
            path: process.env.TEMP + "/entry-" + role + ".png",
          });
        return page;
      }),
    );
    const [c, d, a] = pages;
    const click = (p, label) =>
      p.getByText(label, { exact: true }).first().click();
    await click(c, "Find a carrier");
    await click(c, "Hill Park");
    await click(c, "Drop-off location");
    await click(c, "Elm St");
    await click(c, "Find a carrier");
    await c.getByText("Hill Park → Elm St").waitFor();
    await c.getByLabel("Close", { exact: true }).click();
    await click(c, "Post a load");
    await c.getByText("Preview only.", { exact: false }).waitFor();
    await click(d, "Go online");
    await click(d, "Go offline");
    await a.getByRole("searchbox").fill("J020");
    assert.equal(await a.locator("tbody tr").count(), 1);
    await a.getByLabel("Track J020").click();
    await a.locator("dialog").waitFor();
    await a.keyboard.press("Escape");
    await a.getByRole("searchbox").fill("not found");
    await click(a, "Clear search");
    assert.equal(await a.locator("tbody tr").count(), 5);
    await a.setViewportSize({ width: 390, height: 844 });
    for (const width of [1440, 1024, 768, 390, 320]) {
      await a.setViewportSize({ width, height: 640 });
      await a.waitForTimeout(120);
      assert.ok(
        await a.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector(".desk").scrollWidth <= innerWidth,
        ),
        "Overflow at " + width,
      );
    }
    await a.getByText("J028 · Route exception").click();
    await a.locator("dialog").waitFor();
  } finally {
    await browser.close();
  }
});
