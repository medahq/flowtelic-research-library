#!/usr/bin/env node
/**
 * verify-licenses.js
 *
 * Placeholder: verify licence metadata consistency and redistributability rules.
 *
 * Intended future behaviour:
 * - Require license (and prefer license_url) on every resource
 * - Normalise known licence identifiers (CC, CC0, public domain, SPDX)
 * - Flag redistributable=true without a clearly permissive licence
 * - Flag redistributable=false for licences that clearly allow redistribution (warning)
 * - Cross-check mirrors/ contents against redistributable flags
 *
 * Usage: node scripts/verify-licenses.js
 */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CATALOGUE_DIR = path.join(ROOT, "catalogue");

function listCatalogueFiles() {
  if (!fs.existsSync(CATALOGUE_DIR)) return [];
  return fs
    .readdirSync(CATALOGUE_DIR)
    .filter((name) => name.endsWith(".json"))
    .map((name) => path.join(CATALOGUE_DIR, name));
}

function main() {
  console.log("Flowtelic Research Library — verify-licenses (placeholder)");
  console.log("TODO: implement licence identifier checks and redistributable consistency.\n");

  let missingLicense = 0;
  let redistributableCount = 0;
  let total = 0;

  for (const file of listCatalogueFiles()) {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!Array.isArray(data)) continue;
    for (const resource of data) {
      total += 1;
      if (!resource.license) missingLicense += 1;
      if (resource.redistributable === true) redistributableCount += 1;
    }
  }

  console.log(`Resources scanned: ${total}`);
  console.log(`Missing license field: ${missingLicense}`);
  console.log(`Marked redistributable: ${redistributableCount}`);
  console.log("\nNo licence policy enforcement yet (placeholder).");
  process.exit(0);
}

main();
