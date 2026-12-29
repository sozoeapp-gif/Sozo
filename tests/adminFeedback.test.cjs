const { test } = require("node:test");
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

test(
  "Admin feedback in Chrome with isolated responses",
  { timeout: 120000 },
  async () => {
    const browser = await chromium.launch({
      channel: "chrome",
      headless: true,
    });
    try {
      const p = await browser.newPage({ serviceWorkers: "block" });
      p.setDefaultTimeout(5500);
      p.on("pageerror", (e) => console.log(e.message.slice(0, 120)));
      const now = new Date().toISOString();
      const allowed = [
        "dashboard.view",
        "roles.manage",
        "admins.view",
        "customers.view",
        "drivers.view",
      ];
      const role = {
        key: "review",
        label: "Review",
        members: 0,
        permissions: ["dashboard.view"],
      };
      const state = {
        allowed,
        as_of: now,
        owner: true,
        roles: [role, { ...role, key: "extra", label: "Second" }],
        member: { keys: ["review"], self: false },
        permissions: [{ key: "dashboard.view", label: "Dashboard" }],
        counts: { customers: 1, drivers: 1, admins: 1, roles: 1 },
        role_keys: ["review"],
        rows: [
          {
            name: "review@example.test",
            status: "Active",
            access_ref: "demo",
            created_at: now,
            last_seen: now,
            roles: ["Review"],
          },
        ],
        total: 1,
      };
      let fail = "token",
        enabled = true;
      await p.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (url.origin === "http://localhost:8093") return route.continue();
        if (!url.host.endsWith(".supabase.co")) return route.abort();
        const op = url.pathname.split("/").pop();
        if (route.request().method() === "OPTIONS")
          return route.fulfill({ status: 204 });
        await new Promise((r) => setTimeout(r, 320));
        if (fail === op) {
          fail = "";
          return route.fulfill({
            status: 400,
            json: { message: "Test error", code: "test" },
          });
        }
        if (op === "logout") return route.fulfill({ status: 204 });
        if (op === "set_directory_access") {
          enabled = !enabled;
          state.rows[0].status = enabled ? "Active" : "Disabled";
        }
        const replies = {
          token: {
            access_token: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vIn0.bW9jaw",
            refresh_token: "mock",
            token_type: "bearer",
            expires_in: 3600,
            user: { id: "demo", email: "review@example.test" },
          },
          has_admin_permission: true,
          admin_directory: state,
          admin_directory_page: state,
          admin_access_state: state,
          set_directory_access: enabled,
          manage_admin_access: "review",
          "create-dashboard-user": { message: "User created." },
        };
        return route.fulfill({ json: replies[op] ?? {} });
      });
      const btn = (name) =>
        p
          .getByRole("button", { name, exact: typeof name === "string" })
          .first()
          .click();
      const see = async (text) => {
        await p
          .waitForFunction(
            (value) => globalThis.document.body.innerText.includes(value),
            text,
            { timeout: 5500 },
          )
          .catch(async (e) => {
            console.log((await p.locator("body").innerText()).slice(-350));
            throw e;
          });
        console.log("Verified", text);
      };
      await p.goto("http://localhost:8093", {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });
      await p.locator("#email").fill("review@example.test", { timeout: 30000 });
      await p.locator("#password").fill("only-an-isolated-test");
      await btn("Sign in");
      await see("Signing in…");
      await see("Check your email and password.");
      await btn("Sign in");
      await see("Checking your account…");
      await see("Loading dashboard…");
      await see("Signed in.");
      await btn("Refresh");
      await see("Page refreshed.");
      for (const section of ["Customers", "Drivers", "Administrators"]) {
        await btn(section);
        await see("Loading " + section.toLowerCase() + "…");
        await p.getByRole("switch").waitFor();
        await p.getByLabel("Filter by access").selectOption("enabled");
        await p.locator(".loadPanel").waitFor();
        await p.getByRole("switch").waitFor();
      }
      fail = "admin_directory_page";
      await btn("Refresh");
      await btn("Try again");
      await p.getByRole("switch").waitFor();
      await p.getByLabel("Filter by access").selectOption("all");
      await p.locator(".loadPanel").waitFor();
      for (const action of ["Disable", "Enable"]) {
        await p.getByRole("switch").click();
        await btn(action + " access");
        await see(action.slice(0, -1) + "ing…");
        await see(action + "d dashboard access for review@example.test.");
      }
      fail = "set_directory_access";
      await p.getByRole("switch").click();
      await btn("Disable access");
      await see(
        "Refresh the table to check the current access before retrying.",
      );
      await btn("Cancel");
      await btn("+ New user");
      await see("Loading access…");
      await p.getByLabel("Email address").fill("new@example.test");
      await p.locator('input[name="password"]').fill("fake-test-password");
      await p.getByRole("checkbox").first().check();
      await btn("Create user");
      await btn("Confirm");
      await see("Creating user…");
      await see("User created.");
      await btn("Manage");
      await p.getByRole("checkbox").last().check();
      await btn("Save roles");
      await btn("Confirm");
      await see("Saving changes…");
      await see("Roles saved.");
      await btn("Roles & permissions");
      await see("Loading roles and permissions…");
      await btn(/^Members/);
      await see("Loading members…");
      await btn("Compare roles");
      await see("Comparing roles…");
      await btn("Back to role");
      await btn(/New role/);
      await p.getByPlaceholder("Role name").fill("Example");
      await btn("Create role");
      await btn("Confirm");
      await see("Creating role…");
      await see("Role created.");
      await btn("Edit role");
      await p.getByPlaceholder("Role name").fill("Edited");
      await btn("Save changes");
      await btn("Confirm");
      await see("Saving changes…");
      await see("Role updated.");
      await btn("Edit role");
      await btn("Delete role");
      await btn("Confirm");
      await see("Deleting role…");
      await see("Role deleted.");
      await p.emulateMedia({ reducedMotion: "reduce" });
      assert.equal(
        await p
          .locator(".toastOK")
          .evaluate((el) => globalThis.getComputedStyle(el).animationName),
        "none",
      );
      await p.evaluate(() => {
        globalThis.seen = [];
        new globalThis.MutationObserver(() =>
          globalThis.seen.push(
            globalThis.document.body.textContent.includes("Signing out…"),
          ),
        ).observe(globalThis.document.body, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      });
      await btn("Sign out");

      await see("Signed out.");
      assert.ok(await p.evaluate(() => globalThis.seen.includes(true)));
    } finally {
      await browser.close();
    }
  },
);
