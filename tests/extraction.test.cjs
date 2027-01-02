const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  readImport,
  savedDraft,
  validateImport,
  ownerMismatch,
  extractionPrompt,
  documentGroup,
} = require("../apps/admin/extraction.ts");
const data = {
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
};
const draft = () => readImport(JSON.stringify(data));
test("Review links document sides to fields without guessing from order", () => {
  for (const [file, expected] of [
    ["Driving Licence · Front", "driver"],
    ["Driver's License · Back", "driver"],
    ["Registration Certificate (RC) · Back", "vehicle"],
    ["RC · Front", "vehicle"],
    ["Vehicle insurance", "insurance"],
    ["Permit", "permit"],
    ["Vehicle photo", undefined],
  ])
    assert.equal(documentGroup(file), expected, file);
});
const check = (d, rules = []) => validateImport(d, rules, "2027-01-01");
test("The prompt supplies the exact import shape without sample personal data", () => {
  const schema = JSON.parse(
    extractionPrompt.slice(extractionPrompt.indexOf("{")),
  );
  assert.ok(
    Object.keys(check(readImport(JSON.stringify(schema))).issues).length,
  );
  assert.equal(extractionPrompt.includes("Test Driver"), false);
  for (const section of Object.keys(data)) {
    assert.deepEqual(
      Object.keys(schema[section]).sort(),
      Object.keys(
        data[section] ?? {
          permit_number: null,
          permit_type: null,
          expiry_date: null,
        },
      ).sort(),
    );
  }
});
test("Older stored details open without retired fields, while fresh imports stay strict", () => {
  const legacy = {
    ...data,
    driver: { ...data.driver, categories: "LMV" },
    vehicle: {
      ...data.vehicle,
      manufacturer: "Example",
      model: "Cargo",
      fuel_type: "Diesel",
    },
  };
  assert.deepEqual(check(savedDraft(legacy)), { issues: {}, details: data });
  assert.equal(legacy.vehicle.model, "Cargo");
  assert.throws(() => readImport(JSON.stringify(legacy)));
});
test("Accept fenced JSON and normalize numbers and absent permit", () => {
  const x = readImport("```json\n" + JSON.stringify(data) + "\n```");
  assert.deepEqual(check(x), { issues: {}, details: data });
  assert.equal(ownerMismatch(x), false);
  x.vehicle.owner_name = "Other";
  assert.equal(ownerMismatch(x), true);
});
test("ChatGPT Copy preserves JSON values through Markdown line breaks and indentation", () => {
  const sample = {
    ...data,
    driver: { ...data.driver, name: 'A "Demo" &#x20; B\\C' },
  };
  const json = JSON.stringify(sample, null, 2);
  for (const newline of ["\n", "\r\n"]) {
    const copied = json
      .replace(/^ /gm, "&#x20;")
      .replaceAll("\n", "\\" + newline);
    assert.deepEqual(readImport(copied), readImport(json));
    assert.throws(() => readImport("Response follows" + newline + copied));
    assert.throws(() => readImport(copied.replace("2999", "2,999")));
  }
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
    ["vehicle", "body_type", ""],
    ["vehicle", "vehicle_type", ""],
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
