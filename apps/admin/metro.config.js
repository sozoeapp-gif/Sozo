const fs = require("node:fs");
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

// Keep PDF.js and its worker local in both Expo dev and exported web builds.
// Native modules are served unmodified, outside Metro's JS transformation.
const root = path.dirname(require.resolve("pdfjs-dist/package.json"));
const output = path.join(__dirname, "public/pdfjs");
fs.mkdirSync(output, { recursive: true });
for (const asset of [
  "build/pdf.min.mjs",
  "build/pdf.worker.min.mjs",
  "cmaps",
  "standard_fonts",
  "wasm",
  "iccs",
  "LICENSE",
]) {
  fs.cpSync(path.join(root, asset), path.join(output, asset), {
    recursive: true,
  });
}

module.exports = getDefaultConfig(__dirname);
