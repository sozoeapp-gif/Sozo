const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

test(
  "Admin keeps the open view on tab return and still enforces revoked access",
  { timeout: 90000 },
  async () => {
    const browser = await chromium.launch({
      channel: "chrome",
      headless: true,
    });
    try {
      const page = await browser.newPage({ serviceWorkers: "block" });
      page.setDefaultTimeout(15000);
      const origin = "http://localhost:8093";
      let permission = true;
      let checks = 0;
      let loads = 0;
      const dashboard = {
        allowed: ["dashboard.view", "customers.view"],
        as_of: new Date().toISOString(),
        counts: { customers: 0, drivers: 0, admins: 0, roles: 0 },
        rows: [],
        total: 0,
      };
      await page.route(/^https?:\/\//, async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin === origin) return route.continue();
        if (!url.host.endsWith(".supabase.co")) return route.abort();
        if (request.method() === "OPTIONS")
          return route.fulfill({ status: 204 });
        const op = url.pathname.split("/").pop();
        if (op === "token")
          return route.fulfill({
            json: {
              access_token: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vIn0.bW9jaw",
              refresh_token: "mock",
              token_type: "bearer",
              expires_in: 3600,
              user: { id: "demo", email: "review@example.test" },
            },
          });
        if (op === "has_admin_permission") {
          checks++;
          await new Promise((resolve) => setTimeout(resolve, 200));
          return route.fulfill({ json: permission });
        }
        if (
          (op === "admin_directory_page" || op === "admin_directory") &&
          request.postDataJSON()?.section === "overview"
        )
          loads++;
        return route.fulfill({ json: dashboard });
      });
      await page.goto(origin, {
        waitUntil: "domcontentloaded",
        timeout: 40000,
      });
      await page
        .locator("#email")
        .fill("review@example.test", { timeout: 30000 });
      await page.locator("#password").fill("only-an-isolated-test");
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await page
        .getByRole("button", { name: "Refresh", exact: true })
        .waitFor();
      await page.locator("header small").waitFor({ state: "attached" });
      await page.getByRole("button", { name: "Search dashboard" }).click();
      const field = page
        .getByRole("dialog", { name: "Search dashboard" })
        .getByRole("textbox");
      await field.fill("unfinished search");
      const root = await page.locator(".desk").elementHandle();
      const initialLoads = loads;
      async function returnToAdmin() {
        const response = page.waitForResponse(
          (r) =>
            r.url().endsWith("/rpc/has_admin_permission") &&
            r.request().method() === "POST",
        );
        await page.evaluate(() => {
          // Browsers send both events. Let Supabase restore the real test session.
          globalThis.document.dispatchEvent(
            new globalThis.Event("visibilitychange", { bubbles: true }),
          );
          globalThis.dispatchEvent(new globalThis.Event("focus"));
        });
        await (await response).finished();
      }
      const before = checks;
      await returnToAdmin();
      assert.ok(
        await root.evaluate((el) => el.isConnected),
        "Returning to Admin unmounted the dashboard",
      );
      assert.equal(await field.inputValue(), "unfinished search");
      assert.equal(
        checks,
        before + 1,
        "Only one permission request per return",
      );
      assert.equal(loads, initialLoads);
      permission = false;
      await returnToAdmin();
      await page
        .getByText("This account doesn’t have dashboard access.")
        .waitFor();
      assert.equal(await page.locator(".desk").count(), 0);
    } finally {
      await browser.close();
    }
  },
);
