#!/usr/bin/env node
/**
 * validate.js
 *
 * Placeholder: validate catalogue and collection JSON against project schemas,
 * and detect duplicate resource / collection IDs.
 *
 * Intended future behaviour:
 * - Load schema/resource.schema.json and schema/collection.schema.json
 * - Validate every file under catalogue/ and collections/
 * - Ensure IDs are unique across the catalogue
 * - Exit non-zero on validation failure
 *
 * Usage: node scripts/validate.js
 */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CATALOGUE_DIR = path.join(ROOT, "catalogue");
const COLLECTIONS_DIR = path.join(ROOT, "collections");

function listJsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listJsonFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      results.push(full);
    }
  }
  return results;
}

function parseJson(file) {
  const raw = fs.readFileSync(file, "utf8");
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${path.relative(ROOT, file)}: ${err.message}`);
  }
}

function main() {
  console.log("Flowtelic Research Library — validate (placeholder)");
  console.log("TODO: enforce JSON Schema, formatting, and full duplicate detection.\n");

  const catalogueFiles = listJsonFiles(CATALOGUE_DIR);
  const collectionFiles = listJsonFiles(COLLECTIONS_DIR);
  const ids = new Map();
  let errors = 0;

  for (const file of catalogueFiles) {
    const data = parseJson(file);
    if (!Array.isArray(data)) {
      console.error(`FAIL: ${path.relative(ROOT, file)} must be a JSON array`);
      errors += 1;
      continue;
    }
    console.log(`OK (parse): ${path.relative(ROOT, file)} (${data.length} resources)`);
    for (const resource of data) {
      if (!resource || typeof resource.id !== "string") {
        console.error(`FAIL: resource missing id in ${path.relative(ROOT, file)}`);
        errors += 1;
        continue;
      }
      if (ids.has(resource.id)) {
        console.error(
          `FAIL: duplicate id "${resource.id}" in ${path.relative(ROOT, file)} and ${ids.get(resource.id)}`
        );
        errors += 1;
      } else {
        ids.set(resource.id, path.relative(ROOT, file));
      }
    }
  }

  for (const file of collectionFiles) {
    const data = parseJson(file);
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      console.error(`FAIL: ${path.relative(ROOT, file)} must be a JSON object`);
      errors += 1;
      continue;
    }
    console.log(`OK (parse): ${path.relative(ROOT, file)}`);
  }

  if (errors > 0) {
    console.error(`\nValidation finished with ${errors} error(s).`);
    process.exit(1);
  }

  console.log("\nPlaceholder validation passed (JSON parse + basic catalogue ID uniqueness).");
  console.log("Schema validation is not yet enforced.");
  process.exit(0);
}

main();
