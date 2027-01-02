const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const customerAccent = "rgb(64, 187, 75)";
const driverAccent = "rgb(255, 124, 37)";
const customerDeep = "rgb(32, 120, 59)";
const driverDeep = "rgb(175, 69, 10)";
const background = (control) =>
  control.evaluate((el) => globalThis.getComputedStyle(el).backgroundColor);
async function checkWhiteLabel(page, label) {
  const text = page.getByText(label, { exact: true });
  assert.equal(
    await text.evaluate((el) => globalThis.getComputedStyle(el).color),
    "rgb(255, 255, 255)",
    label,
  );
}
async function checkPageArt(page, customer) {
  const art = page
    .getByTestId(customer ? "customer-garden" : "driver-confetti")
    .filter({ visible: true })
    .first();
  await art.waitFor();
  assert.equal(await art.getAttribute("aria-hidden"), "true");
  assert.equal(
    await art.evaluate((el) => globalThis.getComputedStyle(el).pointerEvents),
    "none",
  );
  assert.ok((await art.locator("svg path").count()) > 0);
  assert.ok((await art.locator("svg circle").count()) > 0);
}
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
        await page.goto(
          "http://localhost:" +
            (8091 + i) +
            (i === 2 ? "/?preview=dashboard" : "/?preview=home"),
          {
            timeout: 80000,
            waitUntil: "domcontentloaded",
          },
        );
        await page
          .getByText(["Where to?", "You’re offline", "Admin sign in"][i], {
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
    await checkPageArt(c, true);
    await checkPageArt(d, false);
    assert.equal(
      await background(c.getByRole("button", { name: "Find a carrier" })),
      customerAccent,
    );
    assert.equal(await background(d.getByRole("switch")), driverAccent);
    await checkWhiteLabel(c, "Find a carrier");
    await checkWhiteLabel(d, "Swipe to go online");
    await checkWhiteLabel(d, "₹1,450 today");
    for (const [page, labels] of [
      [c, ["Home", "Orders", "Account"]],
      [d, ["Work", "Listings", "Jobs", "Earnings", "Account"]],
    ]) {
      const bar = page.getByRole("tablist");
      const tabs = bar.getByRole("tab");
      await bar.waitFor();
      assert.deepEqual(await tabs.allTextContents(), labels);
      for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        const box = await bar.boundingBox();
        assert.ok(box.height <= 58 && box.width <= 392);
        assert.ok(Math.abs(box.x + box.width / 2 - width / 2) < 2);
        for (const tab of await tabs.all()) {
          const bounds = await tab.boundingBox();
          assert.ok(bounds.width >= 48 && bounds.height >= 48);
          assert.ok(
            await tab.evaluate((el) =>
              Array.from(el.querySelectorAll("div")).every(
                (child) => child.scrollWidth <= child.clientWidth + 1,
              ),
            ),
          );
        }
      }
      await page.setViewportSize({ width: 390, height: 844 });
      const highlight = bar.getByTestId("tab-highlight");
      const glass = bar.getByTestId("dock-blur");
      assert.match(
        await glass.evaluate(
          (el) => globalThis.getComputedStyle(el).backdropFilter,
        ),
        /blur\(/,
      );
      assert.equal(await background(bar), "rgba(0, 0, 0, 0)");
      assert.equal(await background(glass), "rgba(0, 0, 0, 0)");
      assert.equal(
        await background(highlight),
        page === c ? "rgba(32, 120, 59, 0.94)" : "rgba(175, 69, 10, 0.94)",
      );
      assert.equal(
        await highlight.locator("path").first().getAttribute("stroke"),
        "#FFFFFF",
      );
      assert.equal(await highlight.getAttribute("aria-hidden"), "true");
      const aligned = () =>
        page.waitForFunction(() => {
          const rect = (selector) =>
            document.querySelector(selector)?.getBoundingClientRect();
          const pill = rect('[data-testid="tab-highlight"]');
          const tab = rect('[role="tab"][aria-selected="true"]');
          return (
            pill &&
            tab &&
            Math.abs(pill.x - tab.x) < 1 &&
            Math.abs(pill.width - tab.width) < 1
          );
        });
      await aligned();
      const glassBox = await glass.boundingBox();
      const barBox = await bar.boundingBox();
      assert.ok(
        glassBox.width >= barBox.width - 3 &&
          glassBox.height >= barBox.height - 3,
      );
      // Sample the shape and the selected artwork separately. The mask
      // stretches, but the icons inside it must stay put at their normal size.
      await highlight.evaluate((pill) => {
        const start = performance.now();
        const icon = pill.querySelector("svg");
        globalThis.tabMotion = [];
        function sample() {
          const { x, width } = pill.getBoundingClientRect();
          const box = icon.getBoundingClientRect();
          globalThis.tabMotion.push({
            x,
            width,
            iconX: box.x,
            iconWidth: box.width,
          });
          if (performance.now() - start < 1500)
            globalThis.requestAnimationFrame(sample);
        }
        sample();
      });
      for (const index of [1, 0]) {
        await tabs.nth(index).click();
        await bar
          .getByRole("tab", { selected: true, name: labels[index] })
          .waitFor();
        await aligned();
      }
      const samples = await page.evaluate(() => globalThis.tabMotion);
      const origin = samples[0];
      assert.ok(
        samples.some(
          (frame) =>
            frame.width > origin.width * 1.15 &&
            frame.x > origin.x + 1 &&
            frame.x < origin.x + origin.width - 1,
        ),
        "The leading edge should pull ahead of the trailing edge",
      );
      for (const frame of samples) {
        assert.ok(frame.width <= origin.width * 1.5 + 1);
        assert.ok(Math.abs(frame.iconWidth - origin.iconWidth) < 1);
        assert.ok(Math.abs(frame.iconX - origin.iconX) < 1);
      }
      // The signed-out preview has no Account destination. Reverse the
      // longest available jump (Orders or Earnings) while still stretched.
      await tabs.nth(labels.length - 2).click();
      await page.waitForFunction((width) => {
        const pill = document.querySelector('[data-testid="tab-highlight"]');
        return pill.getBoundingClientRect().width > width * 1.12;
      }, origin.width);
      await tabs.first().click();
      await aligned();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await tabs.nth(1).click();
      const selected = await tabs.nth(1).boundingBox();
      assert.ok(Math.abs((await highlight.boundingBox()).x - selected.x) < 1);
      assert.ok(
        Math.abs((await highlight.boundingBox()).width - selected.width) < 1,
      );
      await page.setViewportSize({ width: 320, height: 844 });
      await aligned();
      await tabs.first().click();
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await aligned();
      // A short screen must still let the last action clear the floating bar.
      await page.setViewportSize({ width: 390, height: 450 });
      const lastAction = page.getByRole("button").last();
      await lastAction.evaluate((el) => el.scrollIntoView({ block: "start" }));
      const lastBox = await lastAction.boundingBox();
      assert.ok(lastBox.y + lastBox.height < (await bar.boundingBox()).y);
      await page.setViewportSize({ width: 390, height: 844 });
      await page
        .getByText(page === c ? "Where to?" : "You’re offline", { exact: true })
        .first()
        .evaluate((el) => el.scrollIntoView({ block: "end" }));
    }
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
    const availability = d.getByRole("switch");
    async function swipe(from, to) {
      const box = await availability.boundingBox();
      const y = box.y + box.height / 2;
      await d.mouse.move(box.x + box.width * from, y);
      await d.mouse.down();
      await d.mouse.move(box.x + box.width * to, y, { steps: 20 });
      await d.mouse.up();
    }
    await swipe(0.08, 0.38);
    await d.getByText("You’re offline", { exact: true }).waitFor();
    await swipe(0.08, 0.92);
    await d.getByText("You’re online", { exact: true }).waitFor();
    await checkWhiteLabel(d, "Swipe to go offline");
    await swipe(0.92, 0.08);
    await d.getByText("You’re offline", { exact: true }).waitFor();
    assert.equal(await a.locator(".desk").count(), 0);
    await a.getByLabel("Email", { exact: true }).waitFor();
    await click(a, "Show");
    assert.equal(await a.locator("#password").getAttribute("type"), "text");
    await click(a, "Hide");
    assert.equal(await a.locator("#password").getAttribute("type"), "password");
    for (const width of [1440, 1024, 768, 390, 320]) {
      await a.setViewportSize({ width, height: 640 });
      await a.waitForTimeout(120);
      assert.ok(
        await a.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector(".adminLogin").scrollWidth <= innerWidth,
        ),
        "Overflow at " + width,
      );
    }
  } finally {
    await browser.close();
  }
});

test(
  "S01 signed-out Customer and Driver navigation",
  { timeout: 150000 },
  async () => {
    const browser = await chromium.launch({
      channel: "chrome",
      headless: true,
    });
    try {
      for (const [port, title] of [
        [8091, "Send a load"],
        [8092, "Drive with Sozo"],
      ]) {
        const page = await browser.newPage({ reducedMotion: "reduce" });
        page.setDefaultTimeout(15000);
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        const url = "http://localhost:" + port;
        const start = page.getByRole("button", { name: "Get started" });
        const google = page.getByRole("button", {
          name: "Continue with Google",
        });
        const back = page.getByRole("button", { name: "Back", exact: true });
        await page.addInitScript(() =>
          globalThis.localStorage.setItem("session", "{invalid"),
        );
        await page.goto(url, { waitUntil: "domcontentloaded" });
        await page
          .getByText(title, { exact: true })
          .waitFor({ timeout: 45000 });
        const primary = port === 8091 ? customerAccent : driverAccent;
        await checkPageArt(page, port === 8091);
        assert.equal(await background(start), primary);
        await checkWhiteLabel(page, "Get started");
        assert.equal(
          await start.locator("path").getAttribute("stroke"),
          "#FFFFFF",
        );
        for (const [width, height] of [
          [390, 844],
          [320, 568],
          [430, 932],
          [844, 390],
        ]) {
          await page.setViewportSize({ width, height });
          await start.scrollIntoViewIfNeeded();
          const box = await start.boundingBox();
          assert.ok(
            box.x >= 0 &&
              box.x + box.width <= width &&
              box.height >= 48 &&
              box.y + box.height <= height + 1,
            JSON.stringify(box),
          );
        }
        await start.evaluate((el) => {
          el.click();
          el.click();
        });
        await google.waitFor();
        await checkPageArt(page, port === 8091);
        assert.equal(await background(google), primary);
        await checkWhiteLabel(page, "Continue with Google");
        assert.ok(await google.isEnabled());
        await page.goBack();
        await start.waitFor();
        await page.context().setOffline(true);
        await start.press("Enter");
        await back.click();
        await start.waitFor();
        await page.context().setOffline(false);
        await page.goto(url + "/private/orders?token=expired");
        await start.waitFor();
        assert.equal(
          await page.getByText(/Where to\?|You’re offline/).count(),
          0,
        );
        await page.goto(url + "/sign-in");
        for (const [width, height] of [
          [320, 568],
          [390, 844],
          [844, 390],
        ]) {
          await page.setViewportSize({ width, height });
          await google.scrollIntoViewIfNeeded();
          const box = await google.boundingBox();
          assert.ok(
            box.x >= 0 && box.x + box.width <= width && box.height >= 48,
          );
          await page
            .getByText("Privacy Policy", { exact: true })
            .scrollIntoViewIfNeeded();
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
        }
        // Block external navigation. Exercise the real SDK's popup-blocked path
        // with local settings, and the missing-config path on clean CI machines.
        await page.evaluate(() => {
          globalThis.open = () => null;
        });
        await google.click();
        await page
          .getByText(/Allow pop-ups|Google sign-in is unavailable/)
          .waitFor();
        await page.getByRole("heading", { name: "Sign-in failed" }).waitFor();
        const retry = page.getByRole("button", { name: "Retry", exact: true });
        await retry.waitFor();
        assert.ok(await retry.isEnabled());
        assert.equal(await background(retry), primary);
        await checkWhiteLabel(page, "Retry");
        await back.click();
        await google.waitFor();
        assert.ok(await google.isEnabled());
        await back.click();
        await start.waitFor();
        await page.setViewportSize({ width: 320, height: 568 });
        await page.goto(url + "/account-help");
        const button = (name) =>
          page.getByRole("button", { name, exact: true });
        await button("Recover account").click();
        assert.equal(await background(button("Back to sign-in")), primary);
        await checkPageArt(page, port === 8091);
        await checkWhiteLabel(page, "Back to sign-in");
        await button("Get help").click();
        const support = button("Email support");
        assert.equal(
          await background(support),
          port === 8091 ? customerDeep : driverDeep,
        );
        await checkWhiteLabel(page, "Email support");
        for (const action of [support, button("Back to sign-in")]) {
          await action.scrollIntoViewIfNeeded();
          const box = await action.boundingBox();
          assert.ok(box.height >= 48 && box.x >= 0 && box.x + box.width <= 320);
        }
        assert.deepEqual(errors, []);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  },
);
