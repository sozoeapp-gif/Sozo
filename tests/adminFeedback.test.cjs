const { test } = require("node:test");
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

test(
  "Admin feedback in Chrome with isolated responses",
  { timeout: 210000 },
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
      let fixes = [];
      await p.setContent(
        "<h1>Synthetic insurance</h1><h1 style='break-before:page'>Policy details</h1>",
      );
      const pdfContent = (await p.pdf()).toString("base64");
      await p.setContent(
        `<article style="width:560px;padding:32px;font:20px Arial;color:#173553;background:#f5f7fb"><b>SOZO · SYNTHETIC TEST FILE</b><h2>Licence transcription</h2><hr><p>Name &nbsp; Test Driver</p><p>Reference &nbsp; DEMO-DL-001</p><p>Expires &nbsp; 2099-12-31</p><hr><small>For interface testing only · No real identity data</small></article>`,
      );
      const imageContent = (await p.locator("article").screenshot()).toString(
        "base64",
      );
      const previews = {};
      const rcWidth = 3000;
      for (const [id, title, detail, color] of [
        ["rcFront", "Registration · Front", "TEST 001 · Mini truck", "#1f5071"],
        ["rcBack", "Registration · Back", "2999 CC · 750 kg", "#574277"],
        ["policy", "Insurance", "TEST-INS-001 · Test Driver", "#146653"],
        ["reverse", "Licence · Back", "DEMO-DL-001 · Test Driver", "#593827"],
      ]) {
        await p.setContent(
          '<article style="width:540px;padding:42px;font:24px Arial;color:white;background:' +
            color +
            '"><b>SOZO · SAMPLE</b><h2>' +
            title +
            "</h2><hr><p>" +
            detail +
            "</p><small>For interface testing only</small></article>",
        );
        const shot = await p.locator("article").screenshot();
        previews[id] =
          id === "rcFront"
            ? (
                await require("sharp")(shot).resize(rcWidth).jpeg().toBuffer()
              ).toString("base64")
            : shot.toString("base64");
      }
      const applicant = {
        activity: now,
        id: "sample-application",
        name: "Sample driver",
        documents: [
          {
            name: "Driving Licence",
            sides: "single",
            requirement: "required",
            needed: true,
            files: { single: "submitted" },
          },
        ],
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
            sides: "single",
            name: "Driving Licence",
            requirement: "required",
            min_cc: null,
            files: { single: { version: "v2" } },
          },
          {
            id: "insurance",
            sides: "single",
            name: "Insurance",
            requirement: "required",
            min_cc: null,
            files: { single: { version: "pdf1" } },
          },
          {
            id: "permit",
            sides: "single",
            name: "Permit",
            requirement: "conditional",
            min_cc: 3000,
            files: {},
          },
        ],
      };
      let fail = "token",
        enabled = true;
      let online = false;
      // Intercept network traffic only. Catching Chrome's internal PDF viewer
      // requests leaves a blank iframe even though its load event fires.
      await p.route(/^https?:\/\//, async (route) => {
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
          if (operation === "flag") {
            fixes = [
              ...fixes.filter((f) => f.version !== payload.version),
              {
                id: payload.rule,
                side: payload.side,
                version: payload.version,
                reason: payload.reason,
              },
            ];
            return route.fulfill({ json: { ok: true, fixes } });
          }
          if (operation === "decide") {
            outcomes.push(payload);
            fixes = [];
          }
          const result = {
            list: {
              rows: [
                applicant,
                {
                  id: null,
                  name: "New driver",
                  draft: [
                    {
                      name: "Driving Licence",
                      sides: "both",
                      requirement: "required",
                      needed: true,
                      files: { front: "saved" },
                    },
                    {
                      name: "Permit",
                      sides: "single",
                      requirement: "conditional",
                      needed: null,
                      min_cc: 3000,
                      files: {},
                    },
                  ],
                  attempt: null,
                  submitted: null,
                  activity: now,
                  outcome: "not_submitted",
                },
              ],
              allowed,
              as_of: now,
              total: 2,
            },
            detail: {
              history: [
                submission,
                {
                  ...submission,
                  id: "first",
                  fixes: [],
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
                    mime:
                      payload.version === "rcFront"
                        ? "image/jpeg"
                        : "image/png",
                    content: previews[payload.version] ?? imageContent,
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
          admin_directory_page:
            op === "admin_directory_page" &&
            route.request().postDataJSON()?.section === "drivers"
              ? {
                  ...state,
                  rows: state.rows.map((row) => ({ ...row, online })),
                }
              : state,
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
        if (section === "Drivers") {
          const status = p.locator(".driverPresence");
          assert.equal(await status.innerText(), "Offline");
          online = true;
          await p
            .locator(".driverPresence.isOnline")
            .waitFor({ timeout: 12000 });
          assert.equal(await status.innerText(), "Online");
          online = false;
          await p
            .locator(".driverPresence:not(.isOnline)")
            .waitFor({ timeout: 12000 });
          assert.equal(await status.innerText(), "Offline");
          assert.equal(
            await p.getByRole("switch").getAttribute("aria-checked"),
            "true",
          );
        } else assert.equal(await p.locator(".driverPresence").count(), 0);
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
      const unsubmitted = p.getByRole("article", {
        name: "New driver",
        exact: true,
      });
      await unsubmitted.getByText("Not submitted").waitFor();
      await unsubmitted.getByText("Awaiting submission").waitFor();
      assert.equal(
        await unsubmitted.getByRole("button", { name: "Review" }).count(),
        0,
      );
      await unsubmitted.getByRole("button", { name: /New driver/ }).click();
      await p
        .locator(".slotLine")
        .filter({ hasText: "Front" })
        .getByText("Saved in draft")
        .waitFor();
      await p
        .locator(".slotLine")
        .filter({ hasText: "Back" })
        .getByText("Missing")
        .waitFor();
      await p.locator(".verificationGrid").getByText("From 3000 CC").waitFor();
      assert.equal(await p.getByText("Copy for AI").count(), 0);
      const exportButton = p.getByRole("button", {
        name: "Download Documents as PDF",
      });
      assert.equal(await exportButton.count(), 0);
      await btn(/Sample driver/);
      await btn("Extraction prompt");
      const expectedPrompt = await p.getByLabel("AI prompt").inputValue();
      assert.match(
        await p.getByLabel("AI prompt").inputValue(),
        /licence_number/,
      );
      await btn("Close");

      await see("0 of 2 checked");
      const dialog = p.getByRole("region", {
        name: "Documents for Sample driver",
      });
      // Exercise real canvas, PDF.js and ClipboardItem. Only intercept the last
      // OS write so the test cannot replace a developer's clipboard contents.
      await p.evaluate(() => {
        const clipboard = globalThis.navigator.clipboard;
        clipboard.write = async ([item]) => {
          const image = await item.getType("image/png");
          const bitmap = await globalThis.createImageBitmap(image);
          globalThis.testCopy = {
            text: item.types.includes("text/plain")
              ? await (await item.getType("text/plain")).text()
              : null,
            type: image.type,
            width: bitmap.width,
            height: bitmap.height,
          };
          bitmap.close();
        };
        clipboard.writeText = async (text) => {
          globalThis.testCopy = { text };
        };
      });
      await btn("Copy for AI");
      const status = dialog.locator(".copyNotice");
      await status.waitFor({ timeout: 30000 });
      assert.match(
        await status.innerText(),
        /3 pages and the JSON prompt copied as one image/,
      );
      const copied = await p.evaluate(() => globalThis.testCopy);
      assert.equal(copied.type, "image/png");
      assert.equal(
        copied.text,
        null,
        "Plain text hides the image on paste into ChatGPT",
      );
      assert.ok(copied.width >= 2000 && copied.height >= 2000);
      await btn("Copy prompt only");
      await see("JSON prompt copied.");
      assert.deepEqual(await p.evaluate(() => globalThis.testCopy), {
        text: expectedPrompt,
      });
      // Delay one original and simulate a corrupt PDF. A failed export must
      // not download an incomplete set or disable the clipboard workflow.
      await p.evaluate(() => {
        const read = globalThis.Blob.prototype.arrayBuffer;
        globalThis.Blob.prototype.arrayBuffer = function () {
          if (this.type !== "application/pdf") return read.call(this);
          globalThis.Blob.prototype.arrayBuffer = read;
          return new Promise((resolve) => {
            globalThis.failPdf = () => resolve(new ArrayBuffer(0));
          });
        };
      });
      await exportButton.click();
      await p.waitForFunction(() => !!globalThis.failPdf, null, {
        timeout: 30000,
      });
      assert.ok(
        await p.getByRole("button", { name: "Generating PDF…" }).isDisabled(),
      );
      assert.ok(
        await p.getByRole("button", { name: "Copy for AI" }).isEnabled(),
      );
      await p.evaluate(() => globalThis.failPdf());
      await see("Couldn’t generate the PDF for Insurance");

      async function downloadPages(name) {
        const [download] = await Promise.all([
          p.waitForEvent("download", { timeout: 30000 }),
          exportButton.click(),
        ]);
        assert.equal(
          download.suggestedFilename(),
          "application-sample-application-documents.pdf",
        );
        if (process.env.SOZO_PREVIEW_DIR)
          await download.saveAs(
            require("node:path").join(process.env.SOZO_PREVIEW_DIR, name),
          );
        const bytes = require("node:fs").readFileSync(await download.path());
        // Read selectable text from the actual downloaded file using the
        // independent PDF.js reader loaded for the clipboard test.
        return p.evaluate(async (base64) => {
          const reader = globalThis.pdfjsLib;
          const task = reader.getDocument({
            data: Uint8Array.from(globalThis.atob(base64), (c) =>
              c.charCodeAt(0),
            ),
          });
          try {
            const doc = await task.promise;
            const pages = [];
            for (let n = 1; n <= doc.numPages; n++) {
              const page = await doc.getPage(n);
              const content = await page.getTextContent();
              const ops = await page.getOperatorList();
              const images = ops.argsArray.filter(
                (_, i) => ops.fnArray[i] === reader.OPS.paintImageXObject,
              );
              pages.push({
                text: content.items
                  .map((item) => item.str)
                  .join(" ")
                  .replace(/\s+/g, " ")
                  .trim(),
                pixels: images.map(([, width, height]) => [width, height]),
              });
            }
            return pages;
          } finally {
            await task.destroy();
          }
        }, bytes.toString("base64"));
      }
      const pages = await downloadPages("mixed.pdf");
      assert.equal(pages.length, 4);
      assert.equal(pages[0].text, expectedPrompt.replace(/\s+/g, " "));
      assert.equal(pages[1].text, "Driving Licence · Page 1 of 1");
      const original = await require("sharp")(
        Buffer.from(imageContent, "base64"),
      ).metadata();
      assert.deepEqual(pages[1].pixels, [[original.width, original.height]]);
      assert.match(
        pages[2].text,
        /Insurance · Page 1 of 2.*Synthetic insurance/,
      );
      assert.match(pages[3].text, /Insurance · Page 2 of 2.*Policy details/);
      assert.deepEqual(await p.evaluate(() => globalThis.testCopy), {
        text: expectedPrompt,
      });
      await p.evaluate(() => {
        globalThis.navigator.clipboard.write = async () => {
          throw new Error("denied");
        };
      });
      await btn("Copy for AI");
      await see("Allow clipboard access");
      await btn("History (2)");

      const pickReviewOption = (name, label) =>
        dialog
          .getByRole("group", { name, exact: true })
          .getByRole("button", { name: label, exact: true })
          .click();
      await dialog.getByRole("button", { name: /Submission 1/ }).click();
      await see("Replace blurry licence");
      assert.equal(await status.count(), 0);
      assert.equal(await dialog.getByText("Approve driver").count(), 0);
      await btn("History (2)");
      await dialog.getByRole("button", { name: /Submission 2/ }).click();
      const size = p.viewportSize();
      await p.setViewportSize({ width: 390, height: 780 });
      assert.ok(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
      await p.setViewportSize(size);
      await dialog.locator(".fileBoard img").first().waitFor();
      if (process.env.SOZO_PREVIEW_DIR)
        await p.screenshot({
          animations: "disabled",
          path: require("node:path").join(
            process.env.SOZO_PREVIEW_DIR,
            "A07-review.png",
          ),
        });

      await btn("Full screen Driving Licence");
      const viewer = p.getByRole("dialog", { name: "Full screen review" });
      await viewer.getByLabel("Zoom in").click();
      await viewer.getByLabel("Zoom out").click();
      await btn("Next file");
      await btn("Previous file");
      await btn("Close preview");
      const cards = dialog.locator(".fileRail button");
      const active = dialog.locator(".fileBoard article");
      const group = async (name) =>
        dialog
          .getByRole("button", { name: name + " fields", exact: true })
          .click();
      await btn("Rotate image");
      await btn("Zoom in");
      await btn("Reset zoom");
      assert.ok(await dialog.getByText("Approve driver").isDisabled());
      await btn("Enter details");
      const labels = [];
      for (const name of [
        "Driving licence",
        "Registration certificate",
        "Vehicle insurance",
        "Permit",
      ]) {
        await group(name);
        labels.push(
          ...(await dialog.locator(".extractRows label").allTextContents()),
        );
      }
      assert.equal(labels.length, 17);
      assert.doesNotMatch(
        labels.join(" "),
        /Licence categories|Manufacturer|Model|Fuel type/,
      );
      for (const label of [
        "Licence number",
        "Licence expiry",
        "Date of birth",
        "Vehicle type",
        "Body type",
        "Permit number",
        "Permit type",
        "Permit expiry",
      ])
        assert.ok(
          labels.some((s) => s.includes(label)),
          label,
        );
      await group("Driving licence");
      await btn("Discard draft");
      await dialog.getByLabel("Extracted JSON").fill("bad");
      await btn("Validate JSON");
      await see("Invalid JSON.");
      const jsonReply = JSON.stringify({
        driver: {
          name: "Test Driver",
          licence_number: "DEMO-DL-001",
          licence_expiry: "2099-12-31",
          date_of_birth: null,
        },
        vehicle: {
          registration_number: "TEST 001",
          owner_name: "Test Driver",
          vehicle_type: "Mini truck",
          body_type: "Covered",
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
      });
      const paste = async (text) =>
        dialog.getByLabel("Extracted JSON").evaluate((area, reply) => {
          const transfer = new globalThis.DataTransfer();
          transfer.setData("text/plain", reply);
          area.select();
          area.dispatchEvent(
            new globalThis.ClipboardEvent("paste", {
              clipboardData: transfer,
              bubbles: true,
              cancelable: true,
            }),
          );
        }, text);
      // ChatGPT Copy can add hard line breaks and HTML indentation on Windows.
      const clipboardReply = JSON.stringify(JSON.parse(jsonReply), null, 2)
        .replace(/^ /gm, "&#x20;")
        .replaceAll("\n", "\\\r\n");
      await paste(clipboardReply);
      await see("Validation passed");
      if (process.env.SOZO_PREVIEW_DIR) {
        await dialog.locator(".fileBoard img").first().waitFor();
        await p.screenshot({
          animations: "disabled",
          path: require("node:path").join(
            process.env.SOZO_PREVIEW_DIR,
            "A08-manual.png",
          ),
        });
      }

      assert.equal(
        await dialog.getByLabel("Licence number").inputValue(),
        "DEMO-DL-001",
      );
      await active.getByRole("button", { name: "Accept & next" }).click();
      await see("1 of 2 checked");
      await dialog.locator("iframe").waitFor();
      assert.equal(
        await dialog.getByLabel("Policy number").inputValue(),
        "TEST-INS-001",
      );
      await active.getByRole("button", { name: "Accept", exact: true }).click();
      await see("2 of 2 checked");
      assert.ok(await dialog.getByText("Approve driver").isDisabled());
      await group("Registration certificate");
      await dialog.getByLabel("Engine capacity from RC").fill("3000");
      await see("Request Permit for this engine capacity.");
      assert.equal(await dialog.getByText("Save verified details").count(), 0);
      await dialog.getByLabel("Engine capacity from RC").fill("2999");
      await dialog.getByLabel("Registered owner").fill("Other owner");
      await dialog.getByLabel(/I compared/).check();
      assert.ok(await dialog.getByText("Save verified details").isDisabled());
      await dialog.getByLabel(/The owner name differs/).check();
      await dialog.getByLabel("Registered owner").fill("Test Driver");
      assert.ok(await dialog.getByText("Save verified details").isDisabled());
      await dialog.getByLabel(/I compared/).check();
      await btn("Save verified details");
      await see("Details saved.");
      assert.equal(
        await dialog.getByLabel("RC registration number").inputValue(),
        "TEST 001",
      );
      assert.equal(
        await dialog.getByLabel("Engine capacity from RC").inputValue(),
        "2999",
      );
      await btn("Approve driver");
      assert.equal(outcomes.length, 0);
      await btn("Confirm decision");

      await see("Sample driver · Approved");
      await active.getByRole("button", { name: "Needs fix" }).click();
      assert.ok(await dialog.getByText("Save fix").isDisabled());
      await btn("Blurry");
      if (process.env.SOZO_PREVIEW_DIR)
        await p.screenshot({
          animations: "disabled",
          path: require("node:path").join(
            process.env.SOZO_PREVIEW_DIR,
            "A08-fix.png",
          ),
        });
      await btn("Save fix");
      await see("1 of 2 checked");
      await dialog.locator("iframe").waitFor();
      await active.getByRole("button", { name: "Needs fix" }).click();
      await dialog.getByLabel("Reason for driver").fill("New policy needed");
      await btn("Save fix");
      await see("New policy needed");
      await btn("Request correction");
      await see("Please send a sharper photo.");
      await btn("Confirm decision");

      await see("Sample driver · Correction requested");
      await btn("Reject application");
      assert.ok(await dialog.getByText("Review decision").isDisabled());
      await pickReviewOption("Rejection reason", "Expired");
      await see("The document has expired.");
      await pickReviewOption("Affected document or image", "Driving Licence");
      await dialog.getByLabel("Message to driver").fill("x".repeat(180));
      assert.ok(await dialog.getByText("Review decision").isDisabled());
      await dialog
        .getByLabel("Message to driver")
        .fill("Please check the date.");
      if (process.env.SOZO_PREVIEW_DIR) {
        await p.screenshot({
          animations: "disabled",
          path: require("node:path").join(
            process.env.SOZO_PREVIEW_DIR,
            "A07-reason-form.png",
          ),
        });
      }
      await btn("Review decision");
      await dialog
        .getByText(
          "Driving Licence — The document has expired. Please check the date.",
        )
        .waitFor();
      if (process.env.SOZO_PREVIEW_DIR) {
        await p.screenshot({
          animations: "disabled",
          path: require("node:path").join(
            process.env.SOZO_PREVIEW_DIR,
            "A07-rejection.png",
          ),
        });
      }
      await btn("Edit decision");
      await dialog
        .getByLabel("Message to driver")
        .fill("Check the expiry date.");
      assert.equal(await dialog.getByText("Confirm decision").count(), 0);
      await btn("Review decision");
      await btn("Confirm decision");

      await see("Sample driver · Rejected");
      assert.deepEqual(
        outcomes.map((v) => v.outcome),
        ["approved", "correction", "rejected"],
      );
      assert.equal(outcomes[0].revision, 1);
      assert.deepEqual(
        outcomes[1].fixes.map((f) => f.id),
        ["licence", "insurance"],
      );
      assert.equal(
        outcomes[2].reason,
        "Driving Licence — The document has expired. Check the expiry date.",
      );
      await dialog.getByText("Approve driver").waitFor();
      submission.rules = [
        {
          ...submission.rules[0],
          sides: "both",
          files: { front: { version: "v2" }, back: { version: "reverse" } },
        },
        {
          ...submission.rules[0],
          id: "rc",
          name: "Registration Certificate (RC)",
          sides: "both",
          files: { front: { version: "rcFront" }, back: { version: "rcBack" } },
        },
        { ...submission.rules[1], files: { single: { version: "policy" } } },
      ];
      submission.checked = ["v2", "rcFront"];
      submission.fixes = [
        {
          id: "insurance",
          side: "single",
          version: "policy",
          reason: "Replace the expired policy.",
        },
      ];
      applicant.documents = submission.rules.map((rule) => ({
        ...rule,
        needed: true,
        files: Object.fromEntries(
          Object.keys(rule.files).map((side) => [side, "submitted"]),
        ),
      }));
      await p.setViewportSize({ width: 1540, height: 940 });
      await p.getByLabel("Search applications").fill("Sample driver");
      await see("3 of 5 checked");
      await see("5 of 5 submitted");
      if (
        await p
          .getByRole("button", { name: "Dismiss", exact: true })
          .isVisible()
      )
        await btn("Dismiss");
      await dialog.locator(".fileBoard img").nth(4).waitFor();
      await dialog
        .locator(".fileBoard img")
        .evaluateAll((list) => Promise.all(list.map((el) => el.decode())));
      assert.equal(await cards.count(), 5);
      const sides = await downloadPages("sides.pdf");
      assert.equal(sides[3].pixels[0][0], rcWidth);
      assert.deepEqual(
        sides.slice(1).map((page) => page.text),
        [
          "Driving Licence · Front · Page 1 of 1",
          "Driving Licence · Back · Page 1 of 1",
          "Registration Certificate (RC) · Front · Page 1 of 1",
          "Registration Certificate (RC) · Back · Page 1 of 1",
          "Insurance · Page 1 of 1",
        ],
      );
      assert.equal(await dialog.locator(".fileRail .accepted").count(), 2);
      assert.equal(await dialog.locator(".fileRail .flagged").count(), 1);
      await btn("Expand review");
      await dialog.getByRole("button", { name: "Exit focus" }).waitFor();
      await paste(jsonReply);
      await see("Validation passed");
      assert.equal(await cards.first().getAttribute("aria-pressed"), "true");
      await dialog.getByLabel("Name as per licence").fill("Corrected value");
      await cards.first().focus();
      await p.keyboard.press("ArrowRight");
      assert.equal(await cards.nth(1).getAttribute("aria-pressed"), "true");
      assert.equal(
        await dialog.getByLabel("Name as per licence").inputValue(),
        "Corrected value",
      );
      await group("Registration certificate");
      assert.equal(await cards.nth(2).getAttribute("aria-pressed"), "true");
      await cards.nth(3).click();
      assert.equal(
        await dialog.getByLabel("Body type").inputValue(),
        "Covered",
      );
      await dialog.getByLabel("Payload capacity").fill("0");
      await group("Vehicle insurance");
      await dialog.locator(".issueJump").click();
      await dialog.getByLabel("Payload capacity").waitFor();
      assert.equal(
        await dialog.getByLabel("Payload capacity").inputValue(),
        "0",
      );
      await dialog.getByLabel("Payload capacity").fill("750");
      if (process.env.SOZO_PREVIEW_DIR)
        await p.screenshot({
          path: require("node:path").join(
            process.env.SOZO_PREVIEW_DIR,
            "A08-compare.png",
          ),
          animations: "disabled",
        });
      await btn("Exit focus");
      await group("Driving licence");
      assert.equal(
        await dialog.getByLabel("Name as per licence").inputValue(),
        "Corrected value",
      );
      await btn("Discard draft");
      await p.evaluate(() => globalThis.scrollTo(0, 0));
      await p.mouse.move(0, 0);
      if (process.env.SOZO_PREVIEW_DIR)
        await p.screenshot({
          animations: "disabled",
          path: require("node:path").join(
            process.env.SOZO_PREVIEW_DIR,
            "A07-board.png",
          ),
        });
      for (const width of [1540, 1280, 990, 390]) {
        await p.setViewportSize({ width, height: 800 });
        const coords = await cards.evaluateAll((list) =>
          list.map((el) => el.getBoundingClientRect().y),
        );
        if (width >= 1280) assert.equal(new Set(coords).size, 1);
        assert.ok(
          await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        );
      }
      await p.setViewportSize(size);
      await btn("Documents");
      await see("Loading documents…");
      await see("No documents match these filters.");
      assert.equal(await p.locator(".dateFilter").count(), 0);
      assert.equal(
        await p.getByRole("button", { name: "Show all dates" }).count(),
        0,
      );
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
      // Older rules stay visible without a date picker or an implicit month filter.
      rules[0].updated_at = "2020-01-01T00:00:00Z";
      await btn("Refresh");
      await see("Loading documents…");
      await p.getByRole("button", { name: "Edit Test certificate" }).waitFor();
      await p.getByLabel("Document status").selectOption("disabled");
      await see("No documents match these filters.");
      await p.getByLabel("Document status").selectOption("all");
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
      await p.getByRole("button", { name: "Edit Test certificate" }).waitFor();
      assert.equal(await p.locator(".dateFilter").count(), 0);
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
      await p.getByRole("button", { name: "Activity All dates" }).waitFor();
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
