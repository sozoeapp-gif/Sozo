const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const ts = require("typescript");
const vm = require("node:vm");
const api = {};
vm.runInNewContext(
  ts.transpileModule(readFileSync("apps/admin/dateRange.ts", "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
  { exports: api, Date },
);
const { bounds, preset, PAGE_SIZE } = api;
test("Calendar presets use local days and include today", () => {
  const today = new Date(2027, 0, 1, 19, 37);
  assert.equal(PAGE_SIZE, 50);
  assert.equal(preset("Today", today).from, "2027-01-01");
  assert.equal(preset("Yesterday", today).to, "2026-12-31");
  assert.equal(preset("Last 7 days", today).from, "2026-12-26");
  assert.equal(preset("Last 30 days", today).from, "2026-12-03");
  assert.equal(preset("This month", new Date(2028, 1, 29)).from, "2028-02-01");
  assert.equal(bounds(preset("All dates")).start_at, null);
  assert.equal(bounds(preset("All dates")).end_before, null);
});
test("This month includes the full calendar month in local time and updates sort before paging", () => {
  for (const [year, month, days] of [
    [2028, 1, 29],
    [2027, 1, 28],
    [2026, 11, 31],
  ]) {
    const range = preset("This month", new Date(year, month, 13));
    assert.equal(range.to.slice(-2), String(days));
    const b = bounds(range);
    assert.equal(b.start_at, new Date(year, month, 1).toISOString());
    assert.equal(b.end_before, new Date(year, month + 1, 1).toISOString());
    assert.ok(api.matchesDate(b.start_at, b.start_at, b.end_before));
    assert.ok(!api.matchesDate(b.end_before, b.start_at, b.end_before));
  }
  const rows = Array.from({ length: 51 }, (_, i) => ({
    name: String(i),
    position: i,
    updated_at: new Date(2026, 0, 1, 0, i).toISOString(),
  }));
  assert.equal(rows.sort(api.latestDocument)[0].name, "50");
});
test("Date bounds include the final local day even across clock changes", () => {
  const before = process.env.TZ;
  try {
    process.env.TZ = "America/New_York";
    const span = bounds({
      label: "Custom",
      from: "2026-03-08",
      to: "2026-03-08",
    });
    assert.equal(span.start_at, "2026-03-08T05:00:00.000Z");
    assert.equal(span.end_before, "2026-03-09T04:00:00.000Z");
    process.env.TZ = "Asia/Kolkata";
    assert.equal(
      bounds({ label: "Custom", from: "2028-02-28", to: "2028-02-29" })
        .end_before,
      "2028-02-29T18:30:00.000Z",
    );
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
});
test("Missing, impossible or reversed dates are rejected", () => {
  for (const from of ["", "2026-02-29", "2026-03-03"])
    assert.throws(() => bounds({ label: "Custom", from, to: "2026-03-02" }));
});

test("Access filters count across pages and preserve search and date bounds", async () => {
  const rows = Array.from({ length: 103 }, (_, i) => ({
    name: String(i),
    status: i % 2 ? "Active" : i === 0 ? "Revoked" : "Disabled",
  }));
  const directory = {};
  const supabase = {
    rpc(method, args) {
      assert.equal(method, "admin_directory_page");
      assert.equal(args.search_text, "test");
      assert.equal(args.start_at, "start");
      assert.equal(args.end_before, "end");
      const index = (args.page_number - 1) * PAGE_SIZE;
      return {
        abortSignal: async () => ({
          data: {
            rows: rows.slice(index, index + PAGE_SIZE),
            total: rows.length,
          },
          error: null,
        }),
      };
    },
  };
  vm.runInNewContext(
    ts.transpileModule(readFileSync("apps/admin/directoryPage.ts", "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    {
      exports: directory,
      require: (name) => (name === "./client" ? { supabase } : api),
    },
  );
  for (const section of ["admins", "customers", "drivers"]) {
    for (const [filter, count, first] of [
      ["enabled", 51, "101"],
      ["disabled", 52, "100"],
      ["all", 103, "50"],
    ]) {
      const { data } = await directory.loadAccounts(
        section,
        "test",
        2,
        "start",
        "end",
        new AbortController().signal,
        filter,
      );
      assert.equal(data.total, count);
      assert.equal(data.rows[0].name, first);
      assert.equal(data.rows.length, Math.min(50, count - 50));
    }
  }
});
