const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  reviewIssue,
  slots,
  accepted,
  complete,
  progress,
  identify,
} = require("../apps/driver/documentRules.ts");
const base = {
  sides: "both",
  requirement: "required",
  formats: "either",
  files: {},
};
const valid = { valid: true };
test("D07 blocks missing, partial or incompatible uploads and allows complete submissions", () => {
  const licence = {
    ...base,
    id: "L",
    name: "Licence",
    files: { front: valid, back: valid },
  };
  const other = { ...base, id: "R", name: "RC", requirement: "optional" };
  assert.ok(reviewIssue([], {}));
  assert.ok(reviewIssue([{ ...licence, files: { front: valid } }], {}));
  assert.ok(
    reviewIssue(
      [{ ...licence, files: { front: valid, back: { valid: false } } }],
      {},
    ),
  );
  assert.ok(reviewIssue([licence, { ...other, files: { front: valid } }], {}));
  assert.equal(
    reviewIssue(
      [licence, other, { ...other, requirement: "conditional", min_cc: 3000 }],
      {},
    ),
    "",
  );
});
test("D09 correction needs a new version of the requested document", () => {
  const previous = { single: { valid: true, version: "before" } };
  const info = { correction: "L", previous };
  const file = {
    ...base,
    sides: "single",
    id: "L",
    name: "Licence",
    files: previous,
  };
  assert.match(reviewIssue([file], info), /Replace/);
  assert.equal(
    reviewIssue(
      [{ ...file, files: { single: { valid: true, version: "after" } } }],
      info,
    ),
    "",
  );
});

test("Driver progress counts required documents, not individual images", () => {
  const partial = { ...base, files: { front: valid } };
  const full = { ...base, files: { front: valid, back: valid } };
  assert.deepEqual(slots(base), ["front", "back"]);
  assert.equal(complete(partial), false);
  assert.equal(complete(full), true);
  assert.deepEqual(
    progress([
      partial,
      full,
      { ...base, requirement: "optional" },
      { ...base, requirement: "conditional", min_cc: 3000 },
    ]),
    { done: 1, total: 2 },
  );
  assert.deepEqual(progress([]), { done: 0, total: 0 });
});

test("Driver uses the configured side and ignores incompatible uploads", () => {
  for (const side of ["front", "back", "single"]) {
    const rule = { ...base, sides: side };
    assert.deepEqual(slots(rule), [side]);
    assert.equal(complete({ ...rule, files: { [side]: valid } }), true);
    assert.equal(
      complete({ ...rule, files: { [side]: { valid: false } } }),
      false,
    );
  }
});

test("Driver checks type and size before upload", () => {
  const images = { ...base, formats: "images" };
  const pdf = { ...base, formats: "pdf" };
  assert.deepEqual(accepted(pdf), ["application/pdf"]);
  assert.deepEqual(accepted(images), ["image/jpeg", "image/png"]);
  assert.equal(identify(images, "/9j/2Q=="), "image/jpeg");
  assert.equal(identify(base, "iVBORw0KGgo="), "image/png");
  assert.equal(identify(pdf, "JVBERi0xLjQ="), "application/pdf");
  assert.throws(() => identify(pdf, "/9j/2Q=="));
  assert.throws(() => identify(images, "JVBERi0xLjQ="));
  assert.throws(() => identify(base, ""));
  assert.throws(() => identify(base, "/9j/" + "A".repeat(5592408)));
});
