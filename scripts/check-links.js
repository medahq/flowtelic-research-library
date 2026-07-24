#!/usr/bin/env node
/**
 * check-links.js
 *
 * Placeholder: check HTTP(S) links in catalogue resources for availability.
 *
 * Intended future behaviour:
 * - Collect repository, homepage, pdf_url, license_url, mirror_url fields
 * - Perform HEAD/GET requests with timeouts, retries, and polite rate limits
 * - Report broken or redirected links
 * - Optionally update last_verified guidance for maintainers
 *
 * Usage: node scripts/check-links.js
 */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CATALOGUE_DIR = path.join(ROOT, "catalogue");

const LINK_FIELDS = [
  "license_url",
  "repository",
  "homepage",
  "pdf_url",
  "mirror_url",
];

function listCatalogueFiles() {
  if (!fs.existsSync(CATALOGUE_DIR)) return [];
  return fs
    .readdirSync(CATALOGUE_DIR)
    .filter((name) => name.endsWith(".json"))
    .map((name) => path.join(CATALOGUE_DIR, name));
}

function main() {
  console.log("Flowtelic Research Library — check-links (placeholder)");
  console.log("TODO: implement HTTP link checking with rate limiting.\n");

  let linkCount = 0;
  for (const file of listCatalogueFiles()) {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!Array.isArray(data)) continue;
    for (const resource of data) {
      for (const field of LINK_FIELDS) {
        if (resource[field]) linkCount += 1;
      }
    }
  }

  console.log(`Discovered ${linkCount} link field(s) across catalogue entries.`);
  console.log("No network requests were made (placeholder).");
  process.exit(0);
}

main();
