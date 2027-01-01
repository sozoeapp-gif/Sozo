const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  reviewIssue,
  fileLocked,
  fileIssues,
  slots,
  accepted,
  complete,
  progress,
  identify,
  submittedRows,
  outcomes,
} = require("../apps/driver/documentRules.ts");
const base = {
  sides: "both",
  requirement: "required",
  formats: "either",
  files: {},
};
const valid = { valid: true };
test("Account shows submission status without inferring rejected files", () => {
  const rules = [
    {
      ...base,
      id: "L",
      name: "Licence",
      files: {
        front: { version: "a", mime: "image/png" },
        back: { version: "b", mime: "application/pdf" },
      },
    },
    { ...base, id: "P", name: "Permit", requirement: "optional" },
  ];
  const rows = submittedRows({ rules, outcome: "pending" });
  assert.deepEqual(
    rows.map((r) => [r.name, r.status, r.version, r.mime]),
    [
      ["Licence · Front", "Under review", "a", "image/png"],
      ["Licence · Back", "Under review", "b", "application/pdf"],
    ],
  );
  assert.equal(
    submittedRows({ rules, outcome: "approved" })[0].status,
    "Approved",
  );
  assert.equal(outcomes.rejected, "Rejected");
  const rejected = submittedRows({
    rules,
    outcome: "rejected",
    reason: "Duplicate application",
  });
  assert.ok(rejected.every((r) => r.status === "Submitted" && !r.reason));
});

test("Account keeps correction reasons on the affected sides, including missing files", () => {
  const rules = [
    {
      ...base,
      id: "L",
      name: "Licence",
      files: { front: { version: "a" }, back: { version: "b" } },
    },
    { ...base, id: "P", name: "Permit", sides: "single" },
  ];
  const rows = submittedRows({
    rules,
    outcome: "correction",
    fixes: [
      { id: "L", side: "back", reason: "Too dark" },
      { id: "P", side: "single", reason: "Please add a permit" },
    ],
  });
  assert.deepEqual(
    rows.map((r) => [r.name, r.status, r.reason, r.version]),
    [
      ["Licence · Front", "No changes requested", null, "a"],
      ["Licence · Back", "Needs a fix", "Too dark", "b"],
      ["Permit", "Needs a fix", "Please add a permit", undefined],
    ],
  );
  const legacy = submittedRows({
    rules,
    outcome: "correction",
    correction: "L",
    reason: "Expired",
  });
  assert.equal(legacy.length, 2);
  assert.ok(legacy.every((r) => r.status === "Document flagged" && !r.reason));
});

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

test("D09 locks accepted sides until every requested replacement is valid", () => {
  const r = {
    ...base,
    id: "L",
    name: "Licence",
    sides: "both",
    files: {
      front: { valid: true, version: "a" },
      back: { valid: true, version: "b" },
    },
  };
  const v = {
    ...base,
    id: "R",
    name: "RC",
    sides: "single",
    files: { single: { valid: true, version: "c" } },
  };
  const info = {
    fixes: [
      { id: "L", side: "front", version: "a", reason: "Blur" },
      { id: "R", side: "single", version: "c", reason: "Expired" },
    ],
    frozen: ["L", "R"],
  };
  assert.equal(fileLocked(r, "back", info), true);
  assert.equal(fileLocked(r, "front", info), false);
  assert.deepEqual(progress([r, v], info), { done: 0, total: 2 });
  assert.match(reviewIssue([r, v], info), /front/);
  r.files.front.version = "next";
  assert.ok(fileIssues(r, info)[0].resolved);
  assert.match(reviewIssue([r, v], info), /RC/);
  v.files.single.version = "updated";
  assert.equal(reviewIssue([r, v], info), "");
  v.files.single.valid = false;
  assert.match(reviewIssue([r, v], info), /RC/);
});
