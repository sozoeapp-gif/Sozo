const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  readImport,
  validateImport,
  ownerMismatch,
  extractionPrompt,
} = require("../apps/admin/extraction.ts");
const data = {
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
};
const draft = () => readImport(JSON.stringify(data));
const check = (d, rules = []) => validateImport(d, rules, "2027-01-01");
test("The prompt supplies the exact import shape without sample personal data", () => {
  const schema = JSON.parse(
    extractionPrompt.slice(extractionPrompt.indexOf("{")),
  );
  assert.ok(
    Object.keys(check(readImport(JSON.stringify(schema))).issues).length,
  );
  assert.equal(extractionPrompt.includes("Test Driver"), false);
});
test("Accept fenced JSON and normalize numbers and absent permit", () => {
  const x = readImport("```json\n" + JSON.stringify(data) + "\n```");
  assert.deepEqual(check(x), { issues: {}, details: data });
  assert.equal(ownerMismatch(x), false);
  x.vehicle.owner_name = "Other";
  assert.equal(ownerMismatch(x), true);
});
test("Malformed, extra, oversized and nested data cannot be pasted", () => {
  for (const raw of [
    "{",
    "null",
    "[]",
    "0",
    " ".repeat(20001),
    JSON.stringify({ ...data, notes: "extra" }),
    JSON.stringify({ ...data, driver: { name: ["text"] } }),
    JSON.stringify({ ...data, insurance: { address: "extra" } }),
  ])
    assert.throws(() => readImport(raw));
});
test("Validate dates, required identifiers, engine, payload and registration", () => {
  for (const [section, key, v] of [
    ["driver", "licence_expiry", "2026-12-31"],
    ["driver", "date_of_birth", "2027-01-01"],
    ["insurance", "expiry_date", "2028-02-30"],
    ["vehicle", "engine_cc", "0"],
    ["vehicle", "payload_kg", "1.3"],
    ["insurance", "registration_number", "MISMATCH"],
    ["driver", "licence_number", "---"],
    ["driver", "name", "unknown"],
  ]) {
    const x = draft();
    x[section][key] = v;
    assert.ok(check(x).issues[section + "." + key], key);
  }
});
test("CC threshold is inclusive and supplied permits must be complete", () => {
  const x = draft();
  const rule = {
    name: "Permit",
    min_cc: 3000,
    requirement: "conditional",
    files: {},
  };
  assert.deepEqual(check(x, [rule]).issues, {});
  x.vehicle.engine_cc = "3000";
  assert.ok(check(x, [rule]).issues.capacity);
  rule.files.single = {};
  assert.ok(check(x, [rule]).issues.permit);
  x.permit.permit_type = "Local";
  assert.ok(check(x, [rule]).issues["permit.permit_number"]);
});
