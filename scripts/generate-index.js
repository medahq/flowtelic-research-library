#!/usr/bin/env node
/**
 * generate-index.js
 *
 * Placeholder: build machine-consumable indexes and export artefacts.
 *
 * Intended future behaviour:
 * - Merge catalogue/*.json into a single catalogue index
 * - Emit search-oriented indexes (e.g. by id, doi, keyword, category)
 * - Write generated artefacts to downloads/ (JSON, CSV, optional ZIP metadata bundles)
 * - Never copy raw research PDFs into downloads/
 * - Detect duplicate resources (id, doi, isbn) during index build
 * - Optionally verify checksums for mirrored artefacts
 *
 * Usage: node scripts/generate-index.js
 */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CATALOGUE_DIR = path.join(ROOT, "catalogue");
const DOWNLOADS_DIR = path.join(ROOT, "downloads");

function listCatalogueFiles() {
  if (!fs.existsSync(CATALOGUE_DIR)) return [];
  return fs
    .readdirSync(CATALOGUE_DIR)
    .filter((name) => name.endsWith(".json"))
    .map((name) => path.join(CATALOGUE_DIR, name));
}

function main() {
  console.log("Flowtelic Research Library — generate-index (placeholder)");
  console.log("TODO: emit merged JSON/CSV/search indexes under downloads/.\n");

  const categories = [];
  let total = 0;

  for (const file of listCatalogueFiles()) {
    const name = path.basename(file, ".json");
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    const count = Array.isArray(data) ? data.length : 0;
    categories.push({ category: name, count });
    total += count;
  }

  console.log("Catalogue summary:");
  for (const row of categories) {
    console.log(`  - ${row.category}: ${row.count}`);
  }
  console.log(`  total resources: ${total}`);
  console.log(`\nDownloads directory: ${path.relative(ROOT, DOWNLOADS_DIR)}`);
  console.log("No artefacts written (placeholder).");
  process.exit(0);
}

main();
