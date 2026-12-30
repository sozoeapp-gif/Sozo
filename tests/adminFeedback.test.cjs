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
        "documents.manage",
        "applications.review",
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
      const rules = [];
      const outcomes = [];
      await p.setContent("<h1>Synthetic insurance</h1>");
      const pdfContent = (await p.pdf()).toString("base64");
      await p.setContent(
        `<article style="width:560px;padding:32px;font:20px Arial;color:#173553;background:#f5f7fb"><b>SOZO · SYNTHETIC TEST FILE</b><h2>Licence transcription</h2><hr><p>Name &nbsp; Test Driver</p><p>Reference &nbsp; DEMO-DL-001</p><p>Expires &nbsp; 2099-12-31</p><hr><small>For interface testing only · No real identity data</small></article>`,
      );
      const imageContent = (await p.locator("article").screenshot()).toString(
        "base64",
      );
      const applicant = {
        id: "sample-application",
        name: "Sample driver",
        attempt: 2,
        submitted: now,
        outcome: "pending",
      };
      const submission = {
        ...applicant,
        checked: [],
        rules: [
          {
            id: "licence",
            name: "Driving Licence",
            requirement: "required",
            min_cc: null,
            files: { single: { version: "v2" } },
          },
          {
            id: "insurance",
            name: "Insurance",
            requirement: "required",
            min_cc: null,
            files: { single: { version: "pdf1" } },
          },
          {
            id: "permit",
            name: "Permit",
            requirement: "conditional",
            min_cc: 3000,
            files: {},
          },
        ],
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
        if (op === "admin_driver_review") {
          const { operation, payload } = route.request().postDataJSON();
          if (operation === "import") {
            return route.fulfill({
              json: {
                ok: true,
                extraction: {
                  revision: 1,
                  details: payload.details,
                  mine: true,
                  owner_checked: payload.owner_checked,
                },
              },
            });
          }
          if (operation === "decide") outcomes.push(payload);
          const result = {
            list: { rows: [applicant], allowed, as_of: now, total: 1 },
            detail: {
              history: [
                submission,
                {
                  ...submission,
                  id: "first",
                  attempt: 1,
                  outcome: "correction",
                  reason: "Replace blurry licence",
                  correction: "licence",
                  decided: now,
                },
              ],
            },
            file:
              payload.version === "pdf1"
                ? { mime: "application/pdf", content: pdfContent }
                : {
                    mime: "image/png",
                    content: imageContent,
                  },
            check: { ok: true },
            decide: { ok: true },
          };
          return route.fulfill({ json: result[operation] });
        }
        if (op === "admin_document_rules") {
          const { change } = route.request().postDataJSON();
          if (change) {
            const row = {
              ...change,
              id: "isolated",
              updated_at: now,
              revision: change.revision + 1,
            };
            rules.splice(0, 1, row);
          }
          return route.fulfill({ json: { rows: rules, allowed, as_of: now } });
        }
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
      await btn("Search dashboard");
      const panel = p.getByRole("dialog", { name: "Search dashboard" });
      const field = panel.getByRole("textbox");
      await panel.locator(".searchHit").first().waitFor();
      assert.equal(await panel.locator(".searchGroup").count(), 5);
      await panel
        .getByRole("button", { name: "Search period · This month" })
        .click();
      await panel
        .getByRole("button", { name: "Search period · All dates" })
        .waitFor();
      await panel
        .getByRole("button", { name: "Search period · All dates" })
        .click();
      await panel
        .getByRole("button", { name: "Search period · This month" })
        .waitFor();
      const box = await panel.boundingBox();
      assert.ok(Math.abs(box.width - p.viewportSize().width * 0.8) < 2);
      assert.ok(Math.abs(box.height - p.viewportSize().height * 0.8) < 2);
      await panel
        .getByRole("button", { name: "Roles & permissions", exact: true })
        .click();
      await field.fill("dashboard.view");
      await see("Permission · Dashboard");
      await field.fill("nothing-matches");
      await see("No matches found");
      await field.fill("seco");
      await panel.locator(".searchHit").filter({ hasText: "Second" }).waitFor();
      await field.press("ArrowDown");
      await p.keyboard.press("Enter");
      await p.getByRole("heading", { name: "Second", exact: true }).waitFor();
      await p.keyboard.press("Control+k");
      await panel.getByRole("button", { name: "Drivers", exact: true }).click();
      await field.fill("review");
      await panel.locator(".searchHit").first().click();
      await p.getByRole("switch").waitFor();
      assert.equal(
        await p.getByLabel("Search drivers").inputValue(),
        "review@example.test",
      );
      await p
        .getByRole("button", { name: /Profile created This month/ })
        .waitFor();
      await p.setViewportSize({ width: 390, height: 780 });
      await btn("Search dashboard");
      await panel.locator(".searchHit").first().waitFor();
      assert.ok(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth));
      await p.keyboard.press("Escape");
      await panel.waitFor({ state: "hidden" });
      await p.setViewportSize({ width: 1280, height: 720 });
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
        const toggle = p.getByRole("switch");
        const track = toggle.locator(".switchTrack");
        await track.waitFor();
        assert.equal(
          await track.innerText(),
          action === "Disable" ? "Enabled" : "Disabled",
        );
        assert.ok(
          await track.evaluate((node) => {
            const r = node.getBoundingClientRect(),
              text = node.firstElementChild.getBoundingClientRect();
            return (
              text.left >= r.left &&
              text.right <= r.right &&
              text.top >= r.top &&
              text.bottom <= r.bottom
            );
          }),
        );
        await toggle.click();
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
      assert.ok(
        await p
          .getByRole("dialog")
          .getByRole("switch", { name: /Dashboard/ })
          .isDisabled(),
      );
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
      await btn("Verification");
      await see("Sample driver");
      await btn("Extraction prompt");
      assert.match(
        await p.getByLabel("AI prompt").inputValue(),
        /licence_number/,
      );
      await btn("Close");
      await btn("Review");
      await see("Open and mark each file checked");
      const dialog = p.getByRole("dialog", { name: "Sample driver" });
      assert.ok(await dialog.getByText("Approve driver").isDisabled());
      await dialog.getByLabel("Review history").selectOption("1");
      await see("Replace blurry licence");
      assert.equal(await dialog.getByText("Approve driver").count(), 0);
      await dialog.getByLabel("Review history").selectOption("0");
      await btn(/Driving Licence.*View/);
      await btn("Mark checked");
      await see("1 of 2 checked");
      await btn(/Insurance.*View/);
      await dialog.locator("iframe").waitFor();
      await btn("Mark checked");
      await see("2 of 2 checked");
      assert.ok(await dialog.getByText("Approve driver").isDisabled());
      await btn("Import JSON");
      await btn("View prompt");
      assert.match(
        await dialog.getByLabel("Extraction prompt").inputValue(),
        /licence_number/,
      );
      await dialog.getByLabel("Extracted JSON").fill("bad");
      await btn("Validate JSON");
      await see("Invalid JSON.");
      await dialog.getByLabel("Extracted JSON").fill(
        JSON.stringify({
          driver: {
            name: "Test Driver",
            licence_number: "DEMO-DL-001",
            licence_expiry: "2099-12-31",
            date_of_birth: null,
            categories: null,
          },
          vehicle: {
            registration_number: "TEST 001",
            owner_name: "Test Driver",
            manufacturer: "Example",
            model: "Cargo",
            vehicle_type: "Mini truck",
            body_type: "Covered",
            fuel_type: null,
            engine_cc: 2999,
            payload_kg: 750,
          },
          insurance: {
            registration_number: "test-001",
            policy_number: "TEST-INS-001",
            provider: "Sample Insurance",
            expiry_date: "2099-10-04",
          },
          permit: null,
        }),
      );
      await btn("Validate JSON");
      await see("Validation passed");
      if (process.env.SOZO_PREVIEW_DIR) {
        await dialog.locator("img").waitFor();
        await p.screenshot({
          path: require("node:path").join(
            process.env.SOZO_PREVIEW_DIR,
            "A08-manual.png",
          ),
        });
      }
      await dialog.getByLabel("Submitted document").selectOption("1");
      await dialog.locator("iframe").waitFor();
      await dialog.getByLabel("Engine capacity from RC").fill("3000");
      await see("Request Permit for this engine capacity.");
      assert.ok(await dialog.getByText("Save verified details").isDisabled());
      await dialog.getByLabel("Engine capacity from RC").fill("2999");
      await dialog.getByLabel("Registered owner").fill("Other owner");
      await dialog.getByLabel(/I compared/).check();
      assert.ok(await dialog.getByText("Save verified details").isDisabled());
      await dialog.getByLabel(/The owner name differs/).check();
      await dialog.getByLabel("Registered owner").fill("Test Driver");
      assert.ok(await dialog.getByText("Save verified details").isDisabled());
      await dialog.getByLabel(/I compared/).check();
      await btn("Save verified details");
      await see("Test Driver · TEST 001 · 2999 CC");
      await btn("Approve driver");
      await btn("Review decision");
      assert.equal(outcomes.length, 0);
      await btn("Confirm decision");
      await dialog.waitFor({ state: "hidden" });
      await see("Sample driver · Approved");
      await btn("Review");
      await btn("Request correction");
      await dialog.getByLabel("Document to correct").selectOption("licence");
      assert.ok(await dialog.getByText("Review decision").isDisabled());
      await dialog
        .getByLabel("Message to driver")
        .fill("Upload a clearer licence");
      await btn("Review decision");
      await btn("Confirm decision");
      await dialog.waitFor({ state: "hidden" });
      await see("Sample driver · Correction requested");
      await btn("Review");
      await btn("Reject application");
      await dialog.getByLabel("Message to driver").fill("Document invalid");
      await btn("Review decision");
      await btn("Confirm decision");
      await dialog.waitFor({ state: "hidden" });
      await see("Sample driver · Rejected");
      assert.deepEqual(
        outcomes.map((v) => v.outcome),
        ["approved", "correction", "rejected"],
      );
      assert.equal(outcomes[0].revision, 1);
      assert.equal(outcomes[1].correction, "licence");
      await btn("Documents");
      await see("Loading documents…");
      await see("No documents match these filters.");
      await btn("+ New document");
      await p.getByLabel("Document name").fill("Test certificate");
      await p
        .getByRole("combobox", { name: /^Requirement/ })
        .selectOption("conditional");
      await p.getByLabel(/Required from/).fill("2500");
      await p.getByLabel("Upload sides").selectOption("both");
      await btn("Add document");
      await see("Saving…");
      await see("Test certificate added.");
      assert.equal(rules[0].min_cc, 2500);
      assert.equal(rules[0].sides, "both");
      await btn("Edit Test certificate");
      await p
        .getByRole("combobox", { name: /^Requirement/ })
        .selectOption("optional");
      await btn("Save changes");
      await see("Test certificate updated.");
      assert.equal(rules[0].min_cc, null);
      await p.getByRole("switch", { name: "Enable Test certificate" }).click();
      await p
        .getByRole("switch", {
          name: "Enable Test certificate",
          checked: false,
        })
        .waitFor();
      assert.equal(rules[0].enabled, false);
      await p.getByRole("switch", { name: "Enable Test certificate" }).click();
      await see("Test certificate updated.");
      assert.equal(rules[0].enabled, true);
      await p.emulateMedia({ reducedMotion: "reduce" });
      assert.equal(
        await p
          .locator(".toastOK")
          .evaluate((el) => globalThis.getComputedStyle(el).animationName),
        "none",
      );
      await btn("Search dashboard");
      await panel
        .getByRole("button", { name: "Documents", exact: true })
        .click();
      await field.fill("cert");
      await panel
        .locator(".searchHit")
        .filter({ hasText: "Test certificate" })
        .click();
      assert.equal(
        await p.getByLabel("Search documents").inputValue(),
        "Test certificate",
      );
      await p
        .getByRole("button", { name: "Last updated This month" })
        .waitFor();
      await btn("Search dashboard");
      await panel
        .getByRole("button", { name: "Verification", exact: true })
        .click();
      await panel
        .getByRole("button", { name: "Search period · This month" })
        .click();
      await panel
        .getByRole("button", { name: "Search period · All dates" })
        .waitFor();
      await panel
        .locator(".searchHit")
        .filter({ hasText: "Sample driver" })
        .click();
      await p.getByRole("button", { name: "Submitted All dates" }).waitFor();
      assert.equal(
        await p.getByLabel("Search applications").inputValue(),
        applicant.id,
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
