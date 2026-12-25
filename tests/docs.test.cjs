const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("local Markdown links point to existing files or directories", () => {
  const root = path.resolve(__dirname, "..");
  const broken = [];
  const excluded = new Set([
    "private",
    "research",
    "uploads",
    "Reference Folder",
  ]);
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      if (dir === root && excluded.has(entry.name)) continue;
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(file);
      if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
      const source = fs.readFileSync(file, "utf8");
      for (const [, href] of source.matchAll(/\]\(([^)#\n]+)(?:#[^)]*)?\)/g)) {
        if (/^(https?:|mailto:)/i.test(href)) continue;
        const target = path.resolve(dir, decodeURI(href));
        if (!fs.existsSync(target))
          broken.push(path.relative(root, file) + " -> " + href);
      }
    }
  }
  visit(root);
  assert.deepEqual(broken, []);
});
