const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { animation } = require("../apps/launchAnimation.ts");

test(
  "The launch canvas holds Sozo, then opens onto the app through the final o",
  { timeout: 120000 },
  async () => {
    const browser = await chromium.launch({
      channel: "chrome",
      headless: true,
    });
    try {
      for (const [app, color, size] of [
        ["customer", "#40BB4B", { width: 320, height: 568 }],
        ["driver", "#FF7C25", { width: 430, height: 932 }],
      ]) {
        assert.equal(
          require("../apps/" + app + "/app.json").expo.splash.backgroundColor,
          color,
        );
        const page = await browser.newPage({
          viewport: size,
          reducedMotion: "no-preference",
        });
        await page.evaluate(() => {
          const messages = [];
          globalThis.ReactNativeWebView = {
            postMessage: (message) => messages.push(message),
          };
          let tick;
          globalThis.requestAnimationFrame = (callback) => {
            tick = callback;
            return 1;
          };
          globalThis.runFrame = (now) => {
            const next = tick;
            tick = undefined;
            next?.(now);
            return messages;
          };
        });
        await page.setContent(animation(color));
        const step = (ms) => page.evaluate((ms) => globalThis.runFrame(ms), ms);
        assert.deepEqual(await step(0), []);
        assert.deepEqual(await step(16), ["painted"]);
        await step(32);
        for (const t of [900, 1600, 2770, 3200, 3650, 4200, 4850])
          await step(t);
        assert.deepEqual(await step(5100), ["painted", "finished"]);
        assert.deepEqual(await step(15000), ["painted", "finished"]);
        const start = await page.evaluate(() => {
          const t = globalThis.performance.now();
          globalThis.enterSozo(840);
          return t;
        });
        const sample = () =>
          page.evaluate(() => {
            const canvas = globalThis.document.querySelector("canvas");
            const { width, height } = canvas;
            const ctx = canvas.getContext("2d");
            const pixel = (x, y) =>
              Array.from(ctx.getImageData(x, y, 1, 1).data);
            return {
              corner: pixel(1, 1),
              middle: pixel(width / 2, height / 2)[3],
              bottom: pixel(width - 2, height - 2)[3],
            };
          });
        const first = await sample();
        assert.equal(first.middle, 255);
        assert.deepEqual(first.corner, [
          ...color
            .slice(1)
            .match(/../g)
            .map((v) => parseInt(v, 16)),
          255,
        ]);
        await step(start + 440);
        const partial = await sample();
        assert.equal(partial.middle, 0);
        assert.equal(partial.bottom, 255);
        assert.deepEqual(await step(start + 1000), [
          "painted",
          "finished",
          "revealed",
        ]);
        assert.deepEqual(await sample(), {
          corner: [0, 0, 0, 0],
          middle: 0,
          bottom: 0,
        });
        await page.close();
      }
      const still = await browser.newPage({ reducedMotion: "reduce" });
      await still.evaluate(() => {
        globalThis.events = [];
        globalThis.ReactNativeWebView = {
          postMessage: (message) => globalThis.events.push(message),
        };
      });
      await still.setContent(animation("#40BB4B"));
      await still.waitForFunction(() => globalThis.events.length >= 2);
      assert.deepEqual(await still.evaluate(() => globalThis.events), [
        "painted",
        "still",
      ]);
      await still.close();
    } finally {
      await browser.close();
    }
  },
);
